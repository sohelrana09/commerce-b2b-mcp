import type { RfqConfig } from "../../config.js";
import { ClaudeExtractor } from "./claude.js";
import { FallbackExtractor } from "./fallback.js";
import { HeuristicExtractor } from "./heuristic.js";
import type { Extractor } from "./schema.js";

/**
 * The intake step the settings ask for. Both have no tools (ADR 13); only "claude" costs money. Claude intake falls
 * back to the rule-based intake on an outage or a cut-off answer unless `fallback` is "off" (ADR 26).
 */
export function extractorFromConfig(rfq: Pick<RfqConfig, "extractor" | "model" | "effort"> & { fallback?: RfqConfig["fallback"] }): Extractor {
  if (rfq.extractor === "heuristic") return new HeuristicExtractor();
  const claude = new ClaudeExtractor({ ...(rfq.model ? { model: rfq.model } : {}), ...(rfq.effort ? { effort: rfq.effort } : {}) });
  return rfq.fallback === "off" ? claude : new FallbackExtractor(claude);
}
