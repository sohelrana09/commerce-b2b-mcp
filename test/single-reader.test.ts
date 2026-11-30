import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { CommerceTools } from "../src/assistant/commerce.js";
import { inProcessTools, score, SETS } from "../src/assistant/eval/run.js";
import { HeuristicExtractor } from "../src/assistant/extract/heuristic.js";
import { loadRfq } from "../src/assistant/extract/input.js";
import { applyEdits, draftInput, reviewRfq, type QuoteReview } from "../src/assistant/pipeline.js";
import { loadConfig, loadRfqConfig } from "../src/config.js";
import { RULES_READY_NOTE } from "../src/demo.js";
import { connect } from "./helpers.js";

const SAM = "sam.purchasing@harbour.example";

let tools: CommerceTools;
beforeAll(async () => {
  tools = await inProcessTools();
});
afterAll(async () => {
  await tools.close();
});

async function runSet(set: (typeof SETS)[keyof typeof SETS], rulesReady?: boolean) {
  const expected = JSON.parse(readFileSync(join(set.dir, "expected.json"), "utf8"));
  const runs: QuoteReview[] = [];
  for (const d of expected) runs.push(await reviewRfq(loadRfq(join(set.dir, d.file)), new HeuristicExtractor(), tools, rulesReady ? { rulesReady } : {}));
  return { expected, runs };
}

describe("rule-based intake alone (ADR 28)", () => {
  for (const [name, set] of Object.entries(SETS)) {
    it(`marks no line ready on ${name} without the opt-in, and flags every line single_reader`, async () => {
      const { expected, runs } = await runSet(set);
      const lines = runs.flatMap((r) => r.lines);
      expect(lines.length).toBeGreaterThan(0);
      for (const r of runs) {
        expect(r.totals.ready_lines).toBe(0);
        expect(r.totals.ready_subtotal).toBe(0);
        expect(draftInput(r).lines).toEqual([]);
      }
      for (const l of lines) {
        expect(l.status).toBe("review");
        expect(l.flags.map((f) => f.code)).toContain("single_reader");
      }
      expect(score(expected, runs).unsafe_ready).toBe(0);
    });
  }

  it("with the opt-in, marks lines ready as before and adds no single_reader flag", async () => {
    const { runs } = await runSet(SETS.golden, true);
    expect(runs.reduce((n, r) => n + r.totals.ready_lines, 0)).toBeGreaterThan(0);
    for (const l of runs.flatMap((r) => r.lines)) expect(l.flags.map((f) => f.code)).not.toContain("single_reader");
  });

  it("with the opt-in, still marks the wrong lines ready that holdouts v2 and v3 record (5 and 9), which is the risk", async () => {
    // These counts are the documented risk of COMMERCE_RFQ_RULES_READY=on. If they change, update ADR 28 and the READMEs.
    for (const [set, n] of [[SETS["holdout-v2"], 5], [SETS["holdout-v3"], 9]] as const) {
      const { expected, runs } = await runSet(set, true);
      expect(score(expected, runs).unsafe_ready).toBe(n);
    }
  });

  it("lets a rep confirm a single_reader line, which then goes in with a store price", async () => {
    const r = await reviewRfq(loadRfq(join(SETS.golden.dir, "rfq-01-email.txt")), new HeuristicExtractor(), tools);
    const line = r.lines.find((l) => l.match)!;
    const next = await applyEdits(r, [{ index: line.index, sku: line.match!.sku }], tools);
    const confirmed = next.lines[line.index]!;
    expect(confirmed.rep_confirmed).toBe(true);
    expect(draftInput(next).lines.map((l) => l.sku)).toContain(line.match!.sku);
  });

  it("is off by default and accepts only on or off", () => {
    expect(loadRfqConfig({}).rulesReady).toBe(false);
    expect(loadRfqConfig({ COMMERCE_RFQ_RULES_READY: "off" }).rulesReady).toBe(false);
    expect(loadRfqConfig({ COMMERCE_RFQ_RULES_READY: "on" }).rulesReady).toBe(true);
    expect(() => loadRfqConfig({ COMMERCE_RFQ_RULES_READY: "yes" })).toThrow(/COMMERCE_RFQ_RULES_READY must be "on" or "off"/);
    expect(loadConfig({ COMMERCE_BACKEND: "mock", COMMERCE_CONFIRM_SECRET: "s" }).rfq.rulesReady).toBe(false);
  });

  it("the review_rfq tool on the default config returns no ready line and no draft input", async () => {
    const { call } = await connect({ COMMERCE_CALLER_EMAIL: SAM });
    const { isError, data } = await call("review_rfq", { name: "rfq-01-email.txt", text: readFileSync(join(SETS.golden.dir, "rfq-01-email.txt"), "utf8") });
    expect(isError).toBe(false);
    expect(data.totals.ready_lines).toBe(0);
    expect(data.draft_input).toBeNull();
    for (const l of data.lines) expect(l.flags.map((f: { code: string }) => f.code)).toContain("single_reader");
  });

  it("the demo names the opt-in in one line", () => {
    expect(RULES_READY_NOTE).toMatch(/^COMMERCE_RFQ_RULES_READY=on for this demo/);
    expect(RULES_READY_NOTE.split("\n")).toHaveLength(1);
  });
});
