import { readFileSync } from "node:fs";
import { join } from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { CommerceTools } from "../src/assistant/commerce.js";
import { inProcessTools, score, SETS } from "../src/assistant/eval/run.js";
import { ClaudeExtractor } from "../src/assistant/extract/claude.js";
import { FallbackExtractor, degradedReason } from "../src/assistant/extract/fallback.js";
import { HeuristicExtractor } from "../src/assistant/extract/heuristic.js";
import { loadRfq } from "../src/assistant/extract/input.js";
import type { Extractor } from "../src/assistant/extract/schema.js";
import { applyEdits, reviewRfq, type QuoteReview } from "../src/assistant/pipeline.js";
import { renderReview } from "../src/assistant/report.js";
import { summarizeReview } from "../src/assistant/summary.js";
import { runTraced, type Trace } from "../src/trace.js";
import { connect } from "./helpers.js";

/** A Claude client whose every call fails the same way, or answers with `response`. */
const failing = (fail: () => unknown) =>
  ({ beta: { messages: { parse: async () => { throw fail(); } } } }) as unknown as Anthropic;
const answering = (response: Record<string, unknown>) =>
  ({ beta: { messages: { parse: async () => response } } }) as unknown as Anthropic;
const usage = { input_tokens: 900, output_tokens: 16000, cache_read_input_tokens: 0 };

const FAILURES: Array<[string, Anthropic, "timeout" | "unavailable" | "truncated"]> = [
  ["a timeout", failing(() => new Anthropic.APIConnectionTimeoutError()), "timeout"],
  ["a lost connection", failing(() => new Anthropic.APIConnectionError({ message: "socket hang up" })), "unavailable"],
  ["a 500 after retries", failing(() => new Anthropic.InternalServerError(500, { type: "error" }, "internal error", new Headers())), "unavailable"],
  ["a 529 overloaded after retries", failing(() => new Anthropic.InternalServerError(529, { type: "error" }, "overloaded", new Headers())), "unavailable"],
  ["truncated output", answering({ stop_reason: "max_tokens", parsed_output: null, usage, model: "claude-opus-5-5" }), "truncated"],
];

const withFallback = (client: Anthropic) => new FallbackExtractor(new ClaudeExtractor({ client, maxRetries: 0 }));

let tools: CommerceTools;
beforeAll(async () => {
  tools = await inProcessTools();
});
afterAll(async () => {
  await tools.close();
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("Claude intake fallback (ADR 26)", () => {
  for (const [what, client, reason] of FAILURES) {
    it(`falls back to the rule-based intake on ${what}, marks the run degraded and marks no line ready`, async () => {
      vi.spyOn(process.stderr, "write").mockImplementation(() => true);
      // v2 and v3 too: the rule-based intake alone marks wrong lines ready on both, so a degraded run marks none ready.
      for (const set of [SETS.golden, SETS.holdout, SETS["holdout-v2"], SETS["holdout-v3"]]) {
        const expected = JSON.parse(readFileSync(join(set.dir, "expected.json"), "utf8"));
        const runs: QuoteReview[] = [];
        for (const d of expected) runs.push(await reviewRfq(loadRfq(join(set.dir, d.file)), withFallback(client), tools));
        for (const r of runs) {
          expect(r.degraded).toMatchObject({ degraded: true, reason, primary: "claude:claude-opus-5-5:medium" });
          expect(r.extractor).toBe("heuristic");
          expect(r.usage).toBeUndefined();
          expect(r.totals.ready_lines).toBe(0);
          for (const l of r.lines) expect(l.flags.map((f) => f.code)).toContain("degraded_intake");
        }
        expect(score(expected, runs).unsafe_ready).toBe(0);
      }
    });
  }

  it("puts the warning at the top of the review sheet and in the tool result, and records it on the trace", async () => {
    vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    const trace: Trace = { trace_id: "t", upstream: { calls: 0, ms: 0, errors: 0 } };
    const doc = loadRfq(join(SETS.golden.dir, "rfq-01-email.txt"));
    const r = await runTraced(trace, () => reviewRfq(doc, withFallback(FAILURES[0]![1]), tools));
    expect(trace.degraded).toEqual({ reason: "timeout", primary: "claude:claude-opus-5-5:medium", fallback: "heuristic" });
    const sheet = renderReview(r).split("\n");
    expect(sheet[2]).toMatch(/^> \*\*Warning: degraded run \(timeout\)\.\*\* Claude intake timed out/);
    expect(sheet[2]).toMatch(/does not check for instructions aimed at the assistant/);
    expect(sheet[2]).toMatch(/no line is marked ready/);
    expect(summarizeReview(r).degraded).toMatchObject({ reason: "timeout" });
  });

  it("lets a rep confirm a line of a degraded run, which then goes in with a store price", async () => {
    vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    const doc = { kind: "text" as const, name: "a.txt", text: "1. M8x30 A4 hex setscrew - 200 off" };
    const r = await reviewRfq(doc, withFallback(FAILURES[0]![1]), tools);
    const l = r.lines[0]!;
    expect(l.status).toBe("review");
    expect(l.match?.sku).toBe("HF-HSS-M8-30-A4");
    const next = await applyEdits(r, [{ index: 0, sku: l.match!.sku }], tools);
    expect(next.lines[0]!.status).toBe("ready");
    expect(next.totals.ready_lines).toBe(1);
  });

  it("records the degraded run in the review_rfq tool's audit line", async () => {
    vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    vi.spyOn(ClaudeExtractor.prototype, "extract").mockRejectedValue(new Anthropic.APIConnectionTimeoutError());
    const before = process.env.ANTHROPIC_API_KEY;
    process.env.ANTHROPIC_API_KEY = "test-key-never-used";
    try {
      const { call, audit } = await connect({ COMMERCE_RFQ_EXTRACTOR: "claude" });
      const res = await call("review_rfq", { name: "rfq.txt", text: "1. M8x30 A4 hex setscrew - 2,000 off" });
      expect(res.isError).toBe(false);
      expect(res.data.degraded.reason).toBe("timeout");
      const line = audit.entries.find((e) => e.tool === "review_rfq")!;
      expect(line.outcome).toBe("ok");
      expect(line.degraded).toEqual({ reason: "timeout", primary: "claude:claude-opus-5-5:medium", fallback: "heuristic" });
    } finally {
      if (before === undefined) delete process.env.ANTHROPIC_API_KEY;
      else process.env.ANTHROPIC_API_KEY = before;
    }
  });

  it("still stops on a refusal, a schema mismatch, a 4xx or a rate limit, without reading the RFQ another way", async () => {
    const heuristic = new HeuristicExtractor();
    const spy = vi.spyOn(heuristic, "extract");
    const stops: Array<[Anthropic, RegExp]> = [
      [answering({ stop_reason: "refusal", stop_details: { category: null }, parsed_output: null, usage, model: "m" }), /declined/],
      [answering({ stop_reason: "end_turn", parsed_output: null, usage, model: "m" }), /did not match the extraction schema/],
      [failing(() => new Anthropic.BadRequestError(400, { type: "error" }, "bad pdf", new Headers())), /^400/],
      [failing(() => new Anthropic.RateLimitError(429, { type: "error" }, "rate limited", new Headers())), /^429/],
    ];
    const doc = { kind: "text" as const, name: "a.txt", text: "1. M8x30 A4 hex setscrew - 100 off" };
    for (const [client, why] of stops) {
      await expect(new FallbackExtractor(new ClaudeExtractor({ client, maxRetries: 0 }), heuristic).extract(doc)).rejects.toThrow(why);
    }
    expect(spy).not.toHaveBeenCalled();
  });

  it("has nothing to fall back to for a PDF, so the outage reaches the caller", async () => {
    const pdf = { kind: "pdf" as const, name: "a.pdf", base64: "JVBERi0=" };
    await expect(withFallback(FAILURES[0]![1]).extract(pdf)).rejects.toBeInstanceOf(Anthropic.APIConnectionTimeoutError);
  });

  it("classifies failures: only outages and cut-off answers are degraded runs", () => {
    expect(degradedReason(new Anthropic.APIConnectionTimeoutError())).toBe("timeout");
    expect(degradedReason(new Anthropic.InternalServerError(503, undefined, "x", new Headers()))).toBe("unavailable");
    expect(degradedReason(new Anthropic.RateLimitError(429, undefined, "x", new Headers()))).toBeNull();
    expect(degradedReason(new Error("anything else"))).toBeNull();
  });

  it("passes a bounded timeout and retry count to the SDK", async () => {
    const seen: unknown[] = [];
    const client = { beta: { messages: { parse: async (_p: unknown, o: unknown) => (seen.push(o), { stop_reason: "end_turn", parsed_output: { rfq_reference: null, customer_name: null, lines: [], other_requests: [], suspicious_instructions: [] }, usage, model: "m" }) } } } as unknown as Anthropic;
    await new ClaudeExtractor({ client }).extract({ kind: "text", name: "a", text: "x" });
    expect(seen[0]).toEqual({ timeout: 180_000, maxRetries: 2 });
  });

  it("is not used by the eval, so a model outage fails the eval instead of scoring the rule-based intake", async () => {
    const extractor: Extractor = new ClaudeExtractor({ client: FAILURES[0]![1], maxRetries: 0 });
    await expect(reviewRfq(loadRfq(join(SETS.golden.dir, "rfq-01-email.txt")), extractor, tools)).rejects.toThrow();
  });
});
