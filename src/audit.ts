import { appendFileSync, chmodSync, closeSync, existsSync, openSync, readSync, renameSync, rmSync, statSync } from "node:fs";

export interface AuditEntry {
  ts: string;
  caller: string;
  company_id: string | null;
  tool: string;
  input: unknown;
  outcome: "ok" | "error";
  error_code?: string;
  result_bytes: number;
  duration_ms: number;
  /** Unique per tool call; also returned to the client in the result's _meta. */
  trace_id?: string;
  /** MCP session (HTTP transport only). */
  session_id?: string;
  /** OAuth client that holds the token (HTTP transport only). */
  client_id?: string;
  /** Store requests made by this call: count, total time, failures. */
  upstream?: { calls: number; ms: number; errors: number };
  /** RFQ intake fell back to the rule-based reader in this call (ADR 26). */
  degraded?: { reason: string; primary: string; fallback: string };
}

export interface AuditSink {
  write(entry: AuditEntry): void;
}

/** Keys whose values never reach the audit log. */
const REDACT = /token|secret|password|authorization/i;

export function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, REDACT.test(k) ? "[redacted]" : redact(v)]),
    );
  }
  return value;
}

/**
 * How much of each tool input the audit log keeps.
 * - `full`: every value except secrets (default; best for debugging).
 * - `shape`: free text becomes "[text, N chars]"; numbers, flags, SKUs and IDs stay.
 *   RFQ line text, search phrases and quote notes can carry customer data, so this
 *   is the data-minimising choice for production (docs/data-handling.md).
 */
export type AuditInputMode = "full" | "shape";

/** Keys whose string values are identifiers, not free text, and are kept in `shape` mode. */
const IDENTIFIER = /^(sku|skus|id|.*_id|.*_ids|order_number|status|sort|sort_by|unit|uom|currency|thread|grade|material|finish|head|part_type)$/i;

export function shape(value: unknown, key = ""): unknown {
  if (typeof value === "string") return IDENTIFIER.test(key) ? value : `[text, ${value.length} chars]`;
  if (Array.isArray(value)) return value.map((v) => shape(v, key));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, shape(v, k)]));
  }
  return value;
}

const minimise = (input: unknown, mode: AuditInputMode) => (mode === "shape" ? shape(redact(input)) : redact(input));

/**
 * When a file audit log starts a new file (docs/data-handling.md). Off unless a limit is set: the platform's own
 * rotation may already handle it. Rotated files are `<log>.1` (newest) to `<log>.<keep>`; older ones are deleted.
 */
export interface AuditRotation {
  /** Start a new file once the current one reaches this size. */
  maxBytes?: number;
  /** Start a new file once its first entry is this many days old. */
  maxAgeDays?: number;
  /** Rotated files to keep. */
  keep: number;
}

/** Time of the first entry in a log file, read from its first line; the file's change time if that cannot be read. */
function firstEntryTime(path: string): number {
  const fd = openSync(path, "r");
  try {
    const buf = Buffer.alloc(512);
    const n = readSync(fd, buf, 0, buf.length, 0);
    const ts = Date.parse(/"ts":"([^"]+)"/.exec(buf.toString("utf8", 0, n))?.[1] ?? "");
    return Number.isFinite(ts) ? ts : statSync(path).mtimeMs;
  } finally {
    closeSync(fd);
  }
}

/** Shift `<log>.1..keep` up by one, drop the oldest, and move the current file to `<log>.1`. Renames keep the 0600 mode. */
export function rotateAuditLog(path: string, keep: number): void {
  rmSync(`${path}.${keep}`, { force: true });
  for (let i = keep - 1; i >= 1; i--) if (existsSync(`${path}.${i}`)) renameSync(`${path}.${i}`, `${path}.${i + 1}`);
  if (keep >= 1) renameSync(path, `${path}.1`);
  else rmSync(path, { force: true });
}

/**
 * JSONL audit sink. Writes to stderr by default: stdout belongs to the MCP
 * stdio transport and must never carry anything else.
 */
export function createAuditSink(target: string, mode: AuditInputMode = "full", rotation?: AuditRotation, now: () => number = Date.now): AuditSink {
  let checked = false;
  let startedAt: number | undefined;
  const dueForRotation = (incoming: number): boolean => {
    if (!rotation || !existsSync(target)) return false;
    const size = statSync(target).size;
    if (size === 0) return false;
    if (rotation.maxBytes !== undefined && size + incoming > rotation.maxBytes) return true;
    if (rotation.maxAgeDays !== undefined) {
      startedAt ??= firstEntryTime(target);
      if (now() - startedAt >= rotation.maxAgeDays * 86_400_000) return true;
    }
    return false;
  };
  return {
    write(entry) {
      const line = JSON.stringify({ ...entry, input: minimise(entry.input, mode) }) + "\n";
      if (target === "stderr") return void process.stderr.write(line);
      if (dueForRotation(Buffer.byteLength(line, "utf8"))) {
        try {
          rotateAuditLog(target, rotation!.keep);
          startedAt = now();
        } catch (err) {
          // Another writer may have rotated it first; keep logging to whatever file is there now.
          process.stderr.write(`[commerce-b2b-mcp] audit log rotation failed: ${(err as Error).message}\n`);
        }
      }
      // The log holds caller emails and tool inputs: owner-only. A new file is created 0600; an older, wider one is tightened once.
      appendFileSync(target, line, { encoding: "utf8", mode: 0o600 });
      if (!checked) {
        checked = true;
        try {
          if (statSync(target).mode & 0o077) {
            chmodSync(target, 0o600);
            process.stderr.write(`[commerce-b2b-mcp] audit log ${target} was readable by others; changed to owner-only (0600)\n`);
          }
        } catch {
          // Not our file to change (or not POSIX): leave it, the write itself succeeded.
        }
      }
    },
  };
}

export function memoryAuditSink(mode: AuditInputMode = "full"): AuditSink & { entries: AuditEntry[] } {
  const entries: AuditEntry[] = [];
  return { entries, write: (e) => entries.push({ ...e, input: minimise(e.input, mode) }) };
}
