import Anthropic from "@anthropic-ai/sdk";
import { markDegraded } from "../../trace.js";
import { IntakeStop } from "./claude.js";
import { HeuristicExtractor } from "./heuristic.js";
import type { Degraded, Extractor, ExtractorResult, RfqDocument } from "./schema.js";

const TOLD: Record<Degraded["reason"], string> = {
  timeout: "Claude intake timed out",
  unavailable: "Claude intake was unavailable (a server error or overload, after retries)",
  truncated: "Claude intake's answer was cut off because the RFQ is too long for one pass",
};

/**
 * Which failures of Claude intake are worth a degraded run (ADR 26). An outage or a cut-off answer says nothing about
 * the RFQ, so the rule-based intake can still read it. A refusal, a 4xx (a bad or oversized document) or an answer
 * that does not fit the schema says something about this RFQ, so the run stops, as ADR 13 has it. So does a 429:
 * the account's own limit, which a retry later fixes and a second reader does not.
 */
export function degradedReason(err: unknown): Degraded["reason"] | null {
  if (err instanceof IntakeStop) return err.kind === "truncated" ? "truncated" : null;
  if (err instanceof Anthropic.APIConnectionTimeoutError) return "timeout";
  if (err instanceof Anthropic.APIConnectionError) return "unavailable";
  if (err instanceof Anthropic.APIError && typeof err.status === "number" && err.status >= 500) return "unavailable";
  return null;
}

/**
 * Claude intake with the rule-based intake behind it. The fallback has no tools either (ADR 13), finds fewer lines and
 * reports no injected instructions, so the run is marked degraded: the review shows a warning first, the current
 * trace (and so the tool call's audit line) records the reason, and stderr gets one line without any RFQ text.
 */
export class FallbackExtractor implements Extractor {
  readonly name: string;

  constructor(
    private readonly primary: Extractor,
    private readonly fallback: Extractor = new HeuristicExtractor(),
  ) {
    this.name = primary.name;
  }

  async extract(doc: RfqDocument): Promise<ExtractorResult> {
    try {
      return await this.primary.extract(doc);
    } catch (err) {
      const reason = degradedReason(err);
      // The rule-based intake reads text only, so a PDF has nothing to fall back to.
      if (!reason || doc.kind !== "text") throw err;
      const result = await this.fallback.extract(doc);
      const degraded: Degraded = {
        degraded: true,
        reason,
        primary: this.primary.name,
        message:
          `${TOLD[reason]}, so the rule-based intake read this RFQ instead. It finds fewer lines and does not check for ` +
          "instructions aimed at the assistant, so no line is marked ready: confirm each one against the original RFQ, " +
          "or review it again later.",
      };
      markDegraded({ reason, primary: this.primary.name, fallback: this.fallback.name });
      process.stderr.write(`[commerce-b2b-mcp] RFQ intake degraded (${reason}): ${this.primary.name} failed, read by ${this.fallback.name}\n`);
      return { extraction: result.extraction, degraded, extractor: this.fallback.name };
    }
  }
}
