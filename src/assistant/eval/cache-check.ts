/**
 * Does the frozen intake system prompt get cached? (ADR 15)
 *
 *   npm run cache-check -- --model claude-haiku-5-5      # paid: two small requests, a fraction of a cent on Haiku
 *
 * Counts the prompt's tokens first (free), then sends the real intake request twice in a row for a one-line RFQ and
 * prints the cache fields exactly as the response reports them, so a missing field shows as missing, not as 0. If
 * ANTHROPIC_BASE_URL is set, it says so (not its value): a gateway can strip `cache_control` or the usage fields.
 */
import { parseArgs } from "node:util";
import Anthropic from "@anthropic-ai/sdk";
import { EFFORTS, EXTRACTION_SYSTEM, intakeRequest, type Effort } from "../extract/claude.js";
import { usageCost } from "../pricing.js";

const { values } = parseArgs({ options: { model: { type: "string", default: "claude-haiku-5-5" }, effort: { type: "string", default: "low" } } });
const model = values.model!;
const effort = values.effort as Effort;
if (!EFFORTS.includes(effort)) throw new Error(`--effort must be one of ${EFFORTS.join(", ")}.`);

const client = new Anthropic();
console.log(`model ${model}, effort ${effort}; ANTHROPIC_BASE_URL ${process.env.ANTHROPIC_BASE_URL ? "is set: requests go through it" : "is not set"}`);

const counted = await client.messages.countTokens({ model, system: [{ type: "text", text: EXTRACTION_SYSTEM }], messages: [{ role: "user", content: "x" }] });
console.log(`system prompt plus a one-character message: ${counted.input_tokens} tokens (the cacheable prefix must reach the model's minimum)`);

const doc = { kind: "text" as const, name: "cache-check.txt", text: "1. M8x30 A4 hex setscrew - 100 off" };
let usd = 0;
for (const attempt of [1, 2]) {
  const r = await client.beta.messages.parse(intakeRequest(model, effort, doc), { maxRetries: 0 });
  const u = r.usage as unknown as Record<string, unknown>;
  const pick = (k: string) => (k in u ? JSON.stringify(u[k]) : "(field absent)");
  console.log(
    `request ${attempt}: input ${pick("input_tokens")}, cache_creation_input_tokens ${pick("cache_creation_input_tokens")}, ` +
      `cache_creation ${pick("cache_creation")}, cache_read_input_tokens ${pick("cache_read_input_tokens")}, output ${pick("output_tokens")}`,
  );
  usd += usageCost({ model: r.model, input_tokens: r.usage.input_tokens, output_tokens: r.usage.output_tokens, cache_read_input_tokens: r.usage.cache_read_input_tokens ?? 0, cache_creation_input_tokens: r.usage.cache_creation_input_tokens ?? 0, ms: 0 }) ?? 0;
}
console.log(`cost of the two requests: about $${usd.toFixed(4)}`);
console.log("Cached as intended: request 1 writes (cache_creation > 0) and request 2 reads about the same number (cache_read > 0).");
