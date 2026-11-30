import type Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import { costOf } from "../src/assistant/eval/run.js";
import { cacheWrite, ClaudeExtractor, EXTRACTION_SYSTEM, intakeRequest } from "../src/assistant/extract/claude.js";
import type { QuoteReview } from "../src/assistant/pipeline.js";

const a = { kind: "text" as const, name: "a.txt", text: "1. M8x30 A4 hex setscrew - 100 off" };
const b = { kind: "text" as const, name: "b.csv", text: "line,description,qty\n1,M10 nuts BZP,500" };
const empty = { rfq_reference: null, customer_name: null, lines: [], other_requests: [], suspicious_instructions: [] };

describe("prompt caching for intake (ADR 15)", () => {
  it("puts the one cache breakpoint on the frozen system prompt, with nothing per-request before it", () => {
    for (const model of ["claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"]) {
      const req = intakeRequest(model, "medium", a);
      expect(req).not.toHaveProperty("tools");
      expect(req.system).toEqual([{ type: "text", text: EXTRACTION_SYSTEM, cache_control: { type: "ephemeral" } }]);
      // The RFQ is only in messages, after the breakpoint.
      expect(JSON.stringify(req.system)).not.toContain("M8x30");
      expect(JSON.stringify(req.messages)).toContain("M8x30");
      expect(JSON.stringify(req.messages)).not.toContain("cache_control");
    }
    // Two different RFQs share the cached prefix byte for byte.
    expect(JSON.stringify(intakeRequest("claude-opus-5-5", "medium", a).system)).toBe(JSON.stringify(intakeRequest("claude-opus-5-5", "medium", b).system));
    expect(EXTRACTION_SYSTEM).not.toMatch(/\d{4}-\d{2}-\d{2}|\$\{/);
  });

  it("sends that request: the extractor does not build its own", async () => {
    const seen: any[] = [];
    const client = { beta: { messages: { parse: async (p: unknown) => (seen.push(p), { stop_reason: "end_turn", parsed_output: empty, usage: { input_tokens: 1, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 900 }, model: "claude-opus-5-5" }) } } } as unknown as Anthropic;
    const r = await new ClaudeExtractor({ client }).extract(a);
    expect(seen[0].system[0].cache_control).toEqual({ type: "ephemeral" });
    const want = intakeRequest("claude-opus-5-5", "medium", a);
    expect({ model: seen[0].model, system: seen[0].system, messages: seen[0].messages }).toEqual({ model: want.model, system: want.system, messages: want.messages });
    expect(r.usage.cache_creation_input_tokens).toBe(900);
  });

  it("records a cache write the response does not report as unknown, not as 0", () => {
    expect(cacheWrite({ cache_creation_input_tokens: 0 })).toEqual({ cache_creation_input_tokens: 0 });
    expect(cacheWrite({ cache_creation_input_tokens: 812 })).toEqual({ cache_creation_input_tokens: 812 });
    expect(cacheWrite({ cache_creation_input_tokens: null, cache_creation: { ephemeral_5m_input_tokens: 812, ephemeral_1h_input_tokens: 0 } })).toEqual({ cache_creation_input_tokens: 812 });
    expect(cacheWrite({ cache_creation_input_tokens: null, cache_creation: null })).toEqual({});
    expect(cacheWrite({})).toEqual({});
  });

  it("says in the eval summary when cache writes were not reported", () => {
    const run = (cache_creation_input_tokens?: number) =>
      ({ usage: { model: "claude-opus-5-5", input_tokens: 900, output_tokens: 3000, cache_read_input_tokens: 0, ms: 1, ...(cache_creation_input_tokens === undefined ? {} : { cache_creation_input_tokens }) } }) as unknown as QuoteReview;
    expect(costOf([run(0), run(0)])!.cache_write_unreported).toBeUndefined();
    expect(costOf([run(0), run()])!.cache_write_unreported).toBe(1);
  });
});
