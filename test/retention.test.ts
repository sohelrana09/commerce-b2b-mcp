import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createAuditSink, type AuditEntry } from "../src/audit.js";
import { loadAuditRotation, loadConfig, loadRunRetention } from "../src/config.js";
import type { QuoteReview } from "../src/assistant/pipeline.js";
import { isExpired, stampRun, sweepRuns } from "../src/assistant/runs.js";

const DAY = 86_400_000;
const review = { document: "rfq.txt", extractor: "heuristic", extraction: {}, lines: [], totals: {} } as unknown as QuoteReview;
const dir = () => mkdtempSync(join(tmpdir(), "retention-"));

describe("run file expiry", () => {
  it("is off by default and validated when set", () => {
    expect(loadRunRetention({})).toBeUndefined();
    expect(loadRunRetention({ COMMERCE_RUN_RETENTION_DAYS: "30" })).toBe(30);
    expect(() => loadRunRetention({ COMMERCE_RUN_RETENTION_DAYS: "0" })).toThrow(/whole number from 1/);
    expect(stampRun(review, undefined, ["x.md"])).toBe(review);
  });

  it("deletes expired run files and their review sheets, and nothing it did not stamp", () => {
    const d = dir();
    const now = Date.parse("2026-11-29T12:00:00Z");
    const sheet = join(d, "review.md");
    writeFileSync(sheet, "# RFQ review: `R1`\n");
    const notASheet = join(d, "notes.md");
    writeFileSync(notASheet, "my own notes\n");
    writeFileSync(join(d, "old.run.json"), JSON.stringify(stampRun(review, 7, [sheet, notASheet], now - 8 * DAY)));
    writeFileSync(join(d, "fresh.run.json"), JSON.stringify(stampRun(review, 7, [], now - 2 * DAY)));
    writeFileSync(join(d, "unstamped.run.json"), JSON.stringify(review)); // written before expiry was turned on
    writeFileSync(join(d, "broken.run.json"), "{not json");
    expect(sweepRuns(d, now)).toBe(1);
    expect(readdirSync(d).sort()).toEqual(["broken.run.json", "fresh.run.json", "notes.md", "unstamped.run.json"]);
    expect(isExpired(JSON.parse(readFileSync(join(d, "fresh.run.json"), "utf8")), now + 6 * DAY)).toBe(true);
  });
});

describe("audit log rotation", () => {
  const entry = (ts: string): AuditEntry => ({ ts, caller: "a@b.example", company_id: null, tool: "x", input: { q: "y".repeat(200) }, outcome: "ok", result_bytes: 0, duration_ms: 0 });

  it("is off by default, needs a file, and checks its settings", () => {
    expect(loadAuditRotation({})).toBeUndefined();
    expect(loadAuditRotation({ COMMERCE_AUDIT_LOG: "a.jsonl", COMMERCE_AUDIT_MAX_MB: "50" })).toEqual({ maxBytes: 50 * 1024 * 1024, keep: 7 });
    expect(() => loadAuditRotation({ COMMERCE_AUDIT_MAX_MB: "50" })).toThrow(/needs COMMERCE_AUDIT_LOG/);
    expect(() => loadAuditRotation({ COMMERCE_AUDIT_LOG: "a.jsonl", COMMERCE_AUDIT_KEEP: "3" })).toThrow(/needs COMMERCE_AUDIT_MAX_MB/);
    expect(loadConfig({ COMMERCE_AUDIT_LOG: "a.jsonl", COMMERCE_AUDIT_MAX_AGE_DAYS: "1" }).auditRotation).toEqual({ maxAgeDays: 1, keep: 7 });
  });

  it("starts a new file past the size limit and keeps only the newest rotated files, owner-only", () => {
    const log = join(dir(), "audit.jsonl");
    const sink = createAuditSink(log, "full", { maxBytes: 1000, keep: 2 });
    for (let i = 0; i < 20; i++) sink.write(entry(new Date(0).toISOString()));
    expect(existsSync(`${log}.1`)).toBe(true);
    expect(existsSync(`${log}.2`)).toBe(true);
    expect(existsSync(`${log}.3`)).toBe(false);
    for (const f of [log, `${log}.1`, `${log}.2`]) {
      expect(statSync(f).size).toBeLessThanOrEqual(1000);
      expect(statSync(f).mode & 0o777).toBe(0o600);
    }
  });

  it("starts a new file once its first entry is older than the age limit", () => {
    const log = join(dir(), "audit.jsonl");
    let now = Date.parse("2026-11-01T00:00:00Z");
    const sink = createAuditSink(log, "full", { maxAgeDays: 1, keep: 7 }, () => now);
    sink.write(entry(new Date(now).toISOString()));
    now += DAY / 2;
    sink.write(entry(new Date(now).toISOString()));
    expect(existsSync(`${log}.1`)).toBe(false);
    now += DAY;
    sink.write(entry(new Date(now).toISOString()));
    expect(readFileSync(`${log}.1`, "utf8").trim().split("\n")).toHaveLength(2);
    expect(readFileSync(log, "utf8").trim().split("\n")).toHaveLength(1);
  });
});
