#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { connectStdio, type CommerceTools } from "./commerce.js";
import { forgetCorrections, recordCorrection } from "./corrections.js";
import { EFFORTS, type Effort } from "./extract/claude.js";
import { extractorFromConfig } from "./extract/factory.js";
import { loadRfq } from "./extract/input.js";
import type { Extractor } from "./extract/schema.js";
import { loadRfqConfig, loadRunRetention, loadState, rulesReadySetting } from "../config.js";
import { RedisStore } from "../http/state.js";
import { draftInput, parseRun, reviewRfq } from "./pipeline.js";
import { ReviewStore } from "./reviews.js";
import { renderReview } from "./report.js";
import { deleteRun, isExpired, stampRun, sweepRuns, type RunFile } from "./runs.js";

const USAGE = `rfq-quote: turn a customer RFQ into a reviewed draft negotiable quote.

  rfq-quote review <rfq.txt|.eml|.csv|.pdf> [--extractor claude|heuristic] [--out review.md] [--save run.json]
  rfq-quote draft <run.json> [--include-flagged] [--name "Quote name"]
  rfq-quote correct <run.json> --line <ref> (--sku <SKU> | --none) [--qty <each>] [--note "..."] [--log corrections.jsonl]
  rfq-quote forget (--document <name> | --older-than <days>) [--log corrections.jsonl]
                   delete corrections for one RFQ (erasure request) or past a retention period
  rfq-quote forget-runs [--dir <folder>]
                   delete expired run files (and their review sheets) in a folder; for a scheduled job
  rfq-quote forget-reviews --owner <email> [--older-than <days>]
                   delete one user's saved reviews (web page and inbox) from the shared Redis store;
                   needs the same COMMERCE_STATE_STORE, COMMERCE_REDIS_URL and COMMERCE_STATE_KEY as the server

The assistant talks to the store only through commerce-b2b-mcp, using the same COMMERCE_* settings.
With no settings it runs against the built-in mock store as a Harbour Marine Engineering buyer.
Claude intake needs ANTHROPIC_API_KEY (or an \`ant auth login\` profile). RFQ_MODEL and RFQ_EFFORT override the defaults.
With COMMERCE_RUN_RETENTION_DAYS set, run files expire: each command deletes expired ones in the folder it uses.`;

function serverEnv(): Record<string, string | undefined> {
  const mock = (process.env.COMMERCE_BACKEND ?? "mock") === "mock";
  return {
    COMMERCE_BACKEND: process.env.COMMERCE_BACKEND ?? "mock",
    ...(mock && !process.env.COMMERCE_CALLER_EMAIL ? { COMMERCE_CALLER_EMAIL: "sam.purchasing@harbour.example" } : {}),
    COMMERCE_AUDIT_LOG: process.env.COMMERCE_AUDIT_LOG ?? "audit.jsonl",
  };
}

async function withTools<T>(fn: (tools: CommerceTools) => Promise<T>): Promise<T> {
  const entry = process.env.RFQ_SERVER ?? fileURLToPath(new URL("../index.js", import.meta.url));
  const tools = await connectStdio(entry, serverEnv());
  try {
    return await fn(tools);
  } finally {
    await tools.close();
  }
}

function extractorFor(kind: string | undefined): Extractor {
  if (kind && kind !== "claude" && kind !== "heuristic") throw new Error(`Unknown extractor "${kind}". Use claude or heuristic.`);
  const effort = process.env.RFQ_EFFORT;
  if (effort && !(EFFORTS as readonly string[]).includes(effort)) throw new Error(`RFQ_EFFORT must be one of ${EFFORTS.join(", ")}.`);
  // The CLI defaults to Claude intake (a paid call); the server defaults to the free heuristic.
  return extractorFromConfig({
    extractor: kind === "heuristic" ? "heuristic" : "claude",
    ...(process.env.RFQ_MODEL ? { model: process.env.RFQ_MODEL } : {}),
    ...(effort ? { effort: effort as Effort } : {}),
  });
}

async function review(args: string[]) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: { extractor: { type: "string" }, out: { type: "string" }, save: { type: "string" } },
  });
  const file = positionals[0];
  if (!file) throw new Error(USAGE);
  const doc = loadRfq(file);
  const days = loadRunRetention(process.env);
  const save = values.save ?? `${file}.run.json`;
  sweep(save);
  // The same opt-in as the server (ADR 28): without it, a rule-based-only review marks no line ready.
  const rulesReady = rulesReadySetting(process.env);
  const result = await withTools((tools) => reviewRfq(doc, extractorFor(values.extractor), tools, { rulesReady }));
  const md = renderReview(result);
  if (values.out) writeFileSync(values.out, `${md}\n`, { mode: 0o600 });
  const run = stampRun(result, days, values.out ? [values.out] : []);
  writeFileSync(save, JSON.stringify(run, null, 2), { mode: 0o600 });
  console.log(md);
  console.error(`\nSaved the run to ${save}${"expires_at" in run ? ` (deleted after ${run.expires_at})` : ""}. Next: rfq-quote draft ${save}`);
}

/** Delete expired run files next to the one this command uses, and say so on stderr. */
function sweep(runPath: string) {
  const n = sweepRuns(dirname(runPath));
  if (n) console.error(`Deleted ${n} expired run file${n === 1 ? "" : "s"} in ${dirname(runPath)}.`);
}

/** Read a run file, refusing (and deleting) one past its expiry. */
function readRun(path: string) {
  const run: RunFile = parseRun(readFileSync(path, "utf8"));
  if (isExpired(run)) {
    deleteRun(path, run);
    sweep(path);
    throw new Error(`${path} expired and was deleted (COMMERCE_RUN_RETENTION_DAYS). Review the RFQ again.`);
  }
  sweep(path);
  return run;
}

async function forgetRuns(args: string[]) {
  const { values } = parseArgs({ args, options: { dir: { type: "string", default: "." } } });
  const n = sweepRuns(values.dir!);
  console.log(`Removed ${n} expired run file${n === 1 ? "" : "s"} from ${values.dir}.`);
}

async function draft(args: string[]) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: { "include-flagged": { type: "boolean", default: false }, name: { type: "string" } },
  });
  if (!positionals[0]) throw new Error(USAGE);
  const run = readRun(positionals[0]);
  const input = draftInput(run, { includeFlagged: values["include-flagged"], ...(values.name ? { name: values.name } : {}) });
  if (!input.lines.length) {
    console.log("No lines are ready to quote. Resolve the review flags first, or pass --include-flagged.");
    return;
  }

  await withTools(async (tools) => {
    const preview = await tools.call("draft_negotiable_quote", input);
    if (preview.isError) throw new Error(preview.data?.error?.message ?? "Preview failed.");
    const p = preview.data.preview;
    console.log(`Draft quote "${p.name}" for ${preview.data.company}`);
    for (const l of p.lines) console.log(`  ${l.sku.padEnd(22)} ${String(l.qty).padStart(7)} x ${l.unit_price.toFixed(3)} = ${l.row_total.toFixed(2)}  ${l.note ?? ""}`);
    console.log(`  Subtotal ${p.currency} ${p.subtotal.toFixed(2)}`);
    for (const w of preview.data.warnings) console.log(`  Warning: ${w}`);

    // The approval is a person at a terminal. There is no flag to skip it.
    if (!process.stdin.isTTY) throw new Error("Saving a draft needs a person to approve it at an interactive terminal.");
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    const answer = (await rl.question("\nSave this as a DRAFT negotiable quote? It will not be sent to the customer. [y/N] ")).trim().toLowerCase();
    rl.close();
    if (answer !== "y" && answer !== "yes") {
      console.log("Not saved.");
      return;
    }
    const saved = await tools.call("draft_negotiable_quote", { ...input, confirmation_token: preview.data.confirmation_token });
    if (saved.isError) throw new Error(saved.data?.error?.message ?? "Save failed.");
    console.log(saved.data.status === "draft_saved" ? `Saved draft ${saved.data.quote.quote_id}. ${saved.data.next_step}` : saved.data.warning);
  });
}

async function correct(args: string[]) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      line: { type: "string" },
      sku: { type: "string" },
      none: { type: "boolean", default: false },
      qty: { type: "string" },
      note: { type: "string" },
      log: { type: "string", default: "evals/corrections.jsonl" },
    },
  });
  if (!positionals[0] || !values.line || (!values.sku && !values.none)) throw new Error(USAGE);
  const run = readRun(positionals[0]);
  const rec = recordCorrection(values.log!, run, values.line, {
    sku: values.none ? null : values.sku!,
    ...(values.qty ? { qty_each: Number(values.qty) } : {}),
    ...(values.note ? { note: values.note } : {}),
  });
  console.log(`Recorded: line ${values.line} predicted ${rec.predicted_sku ?? "none"}, rep chose ${rec.expected_sku ?? "none"} -> ${values.log}`);
}

async function forget(args: string[]) {
  const { values } = parseArgs({
    args,
    options: {
      document: { type: "string" },
      "older-than": { type: "string" },
      log: { type: "string", default: "evals/corrections.jsonl" },
    },
  });
  const days = values["older-than"] === undefined ? undefined : Number(values["older-than"]);
  if (days !== undefined && !(days >= 0)) throw new Error("--older-than must be a number of days.");
  if (values.document === undefined && days === undefined) throw new Error(USAGE);
  const n = forgetCorrections(values.log!, { ...(values.document !== undefined ? { document: values.document } : {}), ...(days !== undefined ? { olderThanDays: days } : {}) });
  console.log(`Removed ${n} correction record${n === 1 ? "" : "s"} from ${values.log}. Delete the matching .run.json and review files separately.`);
}

async function forgetReviews(args: string[]) {
  const { values } = parseArgs({ args, options: { owner: { type: "string" }, "older-than": { type: "string", default: "0" } } });
  const days = Number(values["older-than"]);
  if (!values.owner || !(days >= 0)) throw new Error(USAGE);
  const state = loadState(process.env);
  if (state.kind !== "redis") throw new Error("Saved reviews in memory end with the server process. Set COMMERCE_STATE_STORE=redis to reach a shared store.");
  const store = new RedisStore({ url: state.url, secret: state.secret, prefix: state.prefix });
  try {
    await store.ready();
    const n = await new ReviewStore(store, loadRfqConfig(process.env).retentionDays).forget(values.owner, days);
    console.log(`Removed ${n} saved review${n === 1 ? "" : "s"} for ${values.owner}.`);
  } finally {
    await store.close();
  }
}

const [cmd, ...rest] = process.argv.slice(2);
const commands: Record<string, (a: string[]) => Promise<void>> = { review, draft, correct, forget, "forget-runs": forgetRuns, "forget-reviews": forgetReviews };
const run = cmd ? commands[cmd] : undefined;
if (!run) {
  console.log(USAGE);
  process.exit(cmd ? 1 : 0);
}
run(rest).catch((e: Error) => {
  console.error(e.message);
  process.exit(1);
});
