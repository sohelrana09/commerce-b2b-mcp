import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import type { QuoteReview } from "./pipeline.js";

/**
 * Optional expiry for the run files `rfq-quote review` writes (docs/data-handling.md). They hold extracted customer
 * text and prices, and used to stay until someone deleted them. With COMMERCE_RUN_RETENTION_DAYS set, each run file
 * carries `expires_at` and the `--out` review sheet it was written with. Only files stamped this way are ever deleted,
 * so turning expiry on cannot remove a file this tool did not write with a lifetime.
 */
export type RunFile = QuoteReview & { expires_at?: string; outputs?: string[] };

export const RUN_SUFFIX = ".run.json";
const SHEET_HEADING = "# RFQ review:";

export function stampRun(review: QuoteReview, days: number | undefined, outputs: string[], now = Date.now()): RunFile {
  if (days === undefined) return review;
  return { ...review, expires_at: new Date(now + days * 86_400_000).toISOString(), outputs: outputs.map((o) => resolve(o)) };
}

export function isExpired(run: { expires_at?: unknown }, now = Date.now()): boolean {
  if (typeof run.expires_at !== "string") return false;
  const t = Date.parse(run.expires_at);
  return Number.isFinite(t) && t <= now;
}

/** A review sheet is deleted with its run file only if it still is one: its first line is the sheet heading. */
function isSheet(path: string): boolean {
  if (!existsSync(path)) return false;
  const fd = openSync(path, "r");
  try {
    const buf = Buffer.alloc(SHEET_HEADING.length);
    readSync(fd, buf, 0, buf.length, 0);
    return buf.toString("utf8") === SHEET_HEADING;
  } finally {
    closeSync(fd);
  }
}

/** Delete one run file and the review sheets recorded with it. */
export function deleteRun(path: string, run: { outputs?: unknown }): void {
  if (Array.isArray(run.outputs)) for (const o of run.outputs) if (typeof o === "string" && isSheet(o)) rmSync(o, { force: true });
  rmSync(path, { force: true });
}

/** Delete expired run files in one folder (not its subfolders). Returns how many were deleted. */
export function sweepRuns(dir: string, now = Date.now()): number {
  let n = 0;
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch {
    return 0;
  }
  for (const name of names) {
    if (!name.endsWith(RUN_SUFFIX)) continue;
    const path = join(dir, name);
    let run: unknown;
    try {
      run = JSON.parse(readFileSync(path, "utf8"));
    } catch {
      continue; // not ours, or being written: leave it
    }
    if (run && typeof run === "object" && isExpired(run as { expires_at?: unknown }, now)) {
      deleteRun(path, run as { outputs?: unknown });
      n++;
    }
  }
  return n;
}
