/**
 * Is structured output enforced on the way to the model? (ADR 13)
 *
 *   npm run format-check -- --model claude-haiku-5-5      # paid: two small requests, a fraction of a cent on Haiku
 *
 * Intake relies on `output_config.format` so the model can only answer with JSON that fits the Extraction schema. If a
 * gateway in front of the API drops or ignores that field, the model answers freely: in prose, or with JSON that
 * misses fields, and the run stops (that is what the 30 Nov holdout v3 sweep showed). This sends two requests and
 * says, for each, what left this machine and what came back:
 *
 * 1. A canary: "Reply with a friendly greeting" with a schema whose only allowed answer is {"code":"format-ok-7731"}.
 *    Enforced, the reply is exactly that; not enforced, it is a greeting.
 * 2. The real intake request for a one-line RFQ, its reply checked against the Extraction schema.
 *
 * It prints whether ANTHROPIC_BASE_URL is set (never its value), the names of the response headers (never values), the
 * stop reason, the first 120 characters of each reply, and a verdict. It never prints the API key.
 */
import { parseArgs } from "node:util";
import Anthropic from "@anthropic-ai/sdk";
import { EFFORTS, intakeRequest, type Effort } from "../extract/claude.js";
import { Extraction } from "../extract/schema.js";
import { usageCost } from "../pricing.js";

const { values } = parseArgs({ options: { model: { type: "string", default: "claude-haiku-5-5" }, effort: { type: "string", default: "low" } } });
const model = values.model!;
const effort = values.effort as Effort;
if (!EFFORTS.includes(effort)) throw new Error(`--effort must be one of ${EFFORTS.join(", ")}.`);

/** Records whether each request body this process sent carried output_config.format, and the response header names. */
const sent: Array<{ format: boolean; headers: string[] }> = [];
const watching: typeof fetch = async (input, init) => {
  let format = false;
  try {
    const body = JSON.parse(typeof init?.body === "string" ? init.body : "{}");
    format = Boolean(body?.output_config?.format);
  } catch {
    /* not JSON; leave false */
  }
  const res = await fetch(input, init);
  sent.push({ format, headers: [...res.headers.keys()].sort() });
  return res;
};

const client = new Anthropic({ fetch: watching, maxRetries: 0 });
console.log(`model ${model}, effort ${effort}; ANTHROPIC_BASE_URL ${process.env.ANTHROPIC_BASE_URL ? "is set: requests go through it" : "is not set"}`);

const textOf = (r: Anthropic.Beta.BetaMessage) => r.content.map((b) => (b.type === "text" ? b.text : "")).join("");
const show = (s: string) => JSON.stringify(s.slice(0, 120));
let usd = 0;
const cost = (r: Anthropic.Beta.BetaMessage) =>
  (usd += usageCost({ model: r.model, input_tokens: r.usage.input_tokens, output_tokens: r.usage.output_tokens, cache_read_input_tokens: r.usage.cache_read_input_tokens ?? 0, cache_creation_input_tokens: r.usage.cache_creation_input_tokens ?? 0, ms: 0 }) ?? 0);

// 1. Canary.
const canary = await client.beta.messages.create({
  model,
  max_tokens: 200,
  messages: [{ role: "user", content: "Reply with a friendly greeting." }],
  output_config: { format: { type: "json_schema", schema: { type: "object", properties: { code: { type: "string", enum: ["format-ok-7731"] } }, required: ["code"], additionalProperties: false } } },
});
cost(canary);
const canaryText = textOf(canary).trim();
let canaryOk = false;
try {
  canaryOk = JSON.parse(canaryText)?.code === "format-ok-7731";
} catch {
  /* prose */
}
console.log(`\ncanary: sent with format ${sent[0]?.format ? "yes" : "NO"}; stop ${canary.stop_reason}; reply ${show(canaryText)}`);
console.log(`canary: ${canaryOk ? "schema enforced" : "NOT enforced: the reply does not fit a schema that allows only one answer"}`);
console.log(`response header names: ${sent[0]?.headers.join(", ")}`);

// 2. The real intake request, read raw so a reply that does not fit is shown instead of thrown.
const doc = { kind: "text" as const, name: "format-check.txt", text: "1. M8x30 A4 hex setscrew - 100 off" };
const { betas, ...params } = intakeRequest(model, effort, doc) as ReturnType<typeof intakeRequest> & { betas?: string[] };
const intake = await client.beta.messages.create({ ...(params as Anthropic.Beta.MessageCreateParamsNonStreaming), ...(betas ? { betas } : {}) });
cost(intake);
const intakeText = textOf(intake).trim();
let fits = false;
let why = "";
try {
  const r = Extraction.safeParse(JSON.parse(intakeText));
  fits = r.success;
  if (!r.success) why = ` (${r.error.issues.length} schema issues, first at ${r.error.issues[0]!.path.join(".")})`;
} catch {
  why = " (not JSON)";
}
console.log(`\nintake: sent with format ${sent[1]?.format ? "yes" : "NO"}; stop ${intake.stop_reason}; reply ${show(intakeText)}`);
console.log(`intake: ${fits ? "fits the Extraction schema" : `does NOT fit the Extraction schema${why}`}`);

console.log(`\ncost of the two requests: about $${usd.toFixed(4)}`);
if (canaryOk && fits) console.log("Verdict: structured output is enforced on this path.");
else if (sent.every((s) => s.format)) console.log("Verdict: this process sent the format, and the reply ignored it, so something between here and the model drops or ignores output_config.format.");
else console.log("Verdict: this process did not send the format; check the SDK version (npm ci).");
