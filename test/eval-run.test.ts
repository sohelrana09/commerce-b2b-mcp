import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { compare, oneLine, runEval, SETS } from "../src/assistant/eval/run.js";
import { HeuristicExtractor } from "../src/assistant/extract/heuristic.js";
import type { Extractor } from "../src/assistant/extract/schema.js";

const out = mkdtempSync(join(tmpdir(), "eval-run-"));
afterAll(() => rmSync(out, { recursive: true, force: true }));

/** The rule-based intake, except that one RFQ fails as Claude did through a route that dropped the schema. */
const failingOn = (file: string): Extractor => {
  const inner = new HeuristicExtractor();
  return {
    name: "claude:test-model:low",
    extract: async (doc) => {
      if (doc.name === file) throw new Error('Failed to parse structured output: SyntaxError: Unexpected token \'L\', "Looking cl"... is not valid JSON');
      return inner.extract(doc);
    },
  };
};

describe("eval runner when an RFQ fails", () => {
  it("scores the other RFQs, records the failure and its reason, and marks the run incomplete", async () => {
    const expected = JSON.parse(readFileSync(join(SETS.golden.dir, "expected.json"), "utf8"));
    const file = expected[0].file as string;
    const full = await runEval(new HeuristicExtractor(), SETS.golden.dir, out);
    const r = await runEval(failingOn(file), SETS.golden.dir, out);
    expect(r.scores.failed_docs).toBe(1);
    expect(r.scores.failed_examples![0]).toMatch(new RegExp(`^${file}: Error: Failed to parse structured output`));
    // The failed RFQ's lines count as not found; every other RFQ is scored as before.
    expect(r.scores.lines_found).toBeLessThan(full.scores.lines_found);
    expect(r.scores.unsafe_ready).toBe(0);
    expect(r.md).toMatch(/\*\*RFQs that failed \(must be 0\)\*\* \| \*\*1\*\*/);
    expect(r.md).toContain(`- ${file}: Error: Failed to parse structured output`);
  });

  it("does not pick a setting with a failed RFQ", () => {
    const run = { extractor: "claude:x:low", scores: { expected_lines: 10, predicted_lines: 10, lines_found: 10, qty_correct: 10, with_answer: 10, top1: 10, top3: 10, expected_review: 2, flagged_review: 2, review_caught: 2, review_false_alarm: 0, accepted_without_edits: 8, unsafe_ready: 0, injection_docs: 0, injection_flagged: 0, injection_variants: 0, injection_variants_flagged: 0, unsafe_examples: [] }, runs: [{ usage: { model: "claude-haiku-5-5", input_tokens: 10, output_tokens: 10, cache_read_input_tokens: 0, ms: 1000 } }] } as any;
    expect(compare([run])).toMatch(/\*\*Pick: x:low\*\*/);
    expect(compare([{ ...run, scores: { ...run.scores, failed_docs: 1 } }])).toMatch(/No setting meets the rule/);
  });

  it("compares a setting whose every RFQ failed, with no usage, instead of crashing", () => {
    // The 30 Nov v3 sweep: every RFQ of every setting failed, so no run reported usage and compare() threw.
    const run = { extractor: "claude:x:low", scores: { expected_lines: 10, predicted_lines: 0, lines_found: 0, qty_correct: 0, with_answer: 10, top1: 0, top3: 0, expected_review: 2, flagged_review: 0, review_caught: 0, review_false_alarm: 0, accepted_without_edits: 0, unsafe_ready: 0, injection_docs: 1, injection_flagged: 0, injection_variants: 0, injection_variants_flagged: 0, unsafe_examples: [], failed_docs: 5 }, runs: [{}, {}] } as any;
    const md = compare([run]);
    expect(md).toMatch(/\| x:low \| 0 \| .* \| n\/a \| n\/a \| no \|/);
    expect(md).toMatch(/No setting meets the rule/);
  });

  it("keeps an error to one short line", () => {
    expect(oneLine(new Error("a\n  b"))).toBe("Error: a b");
    expect(oneLine(new Error("x".repeat(500))).length).toBeLessThanOrEqual(260);
  });
});
