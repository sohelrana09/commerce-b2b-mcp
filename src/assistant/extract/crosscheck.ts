import { parseFastenerText } from "../../normalize.js";
import { quantityOf, splitRows, TENTATIVE } from "./heuristic.js";
import type { ExtractedLine, RfqDocument } from "./schema.js";

/**
 * A second, rule-based reading of one line's own text (ADR 27).
 *
 * The matcher trusts the fields intake returns, so a confident misreading ("304" read as A4, "csk" as socket cap,
 * "2 boxes of 100" as 20 boxes) matched a real part exactly and was marked ready. This re-reads `raw_text` with the
 * rule-based parser and lists every field where both readings name a value and the values differ. It never fills a
 * field and never changes the match: a disagreement only sends the line to a rep.
 *
 * Fields the rules cannot read (ISO numbers, "L40", "1.4401") give no second opinion, so a misreading there is not
 * caught here.
 */
export function crossCheck(line: ExtractedLine, doc?: RfqDocument): string[] {
  const source = doc?.kind === "text" ? doc.text : undefined;
  // The check reads intake's own copy of the line, so that copy must be the customer's words: a model that misreads
  // "M8" as "M6" can write "M6" into raw_text as well. Compared on letters and digits only, so spacing, punctuation,
  // CSV quoting and invisible characters do not count. A PDF has no text here to compare with.
  if (source !== undefined && !squash(source).includes(squash(line.raw_text))) {
    return ["the line's text, which does not appear in the RFQ as written, so intake's reading cannot be checked against it"];
  }
  const body = line.raw_text.replace(REF, "");
  const p = parseFastenerText(body);
  const out: string[] = [];
  const differ = (field: string, rules: string | number | undefined | null, intake: string | number | null) => {
    if (rules === undefined || rules === null || intake === null) return;
    if (String(rules).toLowerCase() !== String(intake).toLowerCase()) out.push(`${field} (rules: ${rules}, intake: ${intake})`);
  };

  differ("thread", p.thread, line.thread);
  differ("length", p.length_mm, line.length_mm);
  if (p.material) differ("material", p.material, line.material);
  else if (p.stainless_any && line.material && !line.material.startsWith("stainless")) out.push(`material (rules: stainless, intake: ${line.material})`);
  differ("head", p.head, line.head);
  const boltish = (t: string | null | undefined) => t === "bolt" || t === "screw";
  if (!(boltish(p.part_type) && boltish(line.part_type))) differ("part type", p.part_type, line.part_type);
  differ("grade", p.grade, line.grade);
  differ("finish", p.finish, line.finish);

  // The quantity is read from the whole row that holds the line, as the rule-based intake splits rows: in a CSV or a
  // table, intake's raw_text is often the description cell alone, and the quantity is in another column.
  const row = rowOf(line.raw_text, doc);
  const q = quantityOf(row);
  // Only an explicit quantity ("2 boxes of 100", "qty 500", "2k", "100 off") is a second opinion. A dotted number
  // ("1.000") or the last number on the line taken as a guess may be read either way, so it contradicts nothing.
  if (q && !q.unclear && !q.guessed) {
    const rules = eachCount(q.quantity, q.unit, q.units_per_pack);
    const intake = eachCount(line.quantity, line.unit, line.units_per_pack);
    if (rules !== null && intake !== null && rules !== intake) out.push(`quantity (rules: ${rules} each, intake: ${intake} each)`);
  }
  // A per-hundred or per-thousand unit multiplies the count, so intake must have read it from the text: the line's
  // own words, or a whole C or M cell in its table row. A paragraph's row can hold another item's "5 C", so in running
  // text only the line itself counts.
  if ((line.unit === "hundred" || line.unit === "thousand") && !SCALE_WORD.test(body.toLowerCase()) && !SCALE_CELL.test(row.toLowerCase())) {
    out.push(`unit (intake: ${line.unit}, but the line does not say per hundred or per thousand)`);
  }
  if (TENTATIVE.test(row) && !line.uncertain) out.push(`quantity is tentative ("${row.match(TENTATIVE)![0]}") but intake read it as firm`);
  return out;
}

function eachCount(quantity: number, unit: ExtractedLine["unit"], perPack: number | null): number | null {
  if (unit === "each") return quantity;
  if (unit === "hundred") return quantity * 100;
  if (unit === "thousand") return quantity * 1000;
  if ((unit === "box" || unit === "pack" || unit === "bag") && perPack) return quantity * perPack;
  return null;
}

const squash = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

// "5 C" is per hundred; "1 m" after a number is metres, so only a whole M cell in a table means per thousand.
const SCALE_WORD = /\d\s?c\b|\bper\s?(?:100|1000|1,000|c|m|hundred|thousand)\b|\/\s?(?:100|1000|c|m)\b|hundred|thousand|\d\s?k\b|\bmille?\b/;
const SCALE_CELL = /\s-\s[cm](?:\s-|\s*$)/;

const REF = /^\s*\d{1,3}\s*[.)\]:-]\s+/;

/**
 * The table row (a CSV row, or a "|" table line) that contains `raw`, without its line number; `raw` itself when the
 * line is running text or no single row holds it. A paragraph is not a row: it can hold other items' quantities.
 */
function rowOf(raw: string, doc?: RfqDocument): string {
  const body = raw.replace(REF, "");
  if (doc?.kind !== "text") return body;
  const want = squash(raw);
  const csv = /\.csv$/i.test(doc.name);
  const rows = splitRows(doc);
  const lines = doc.text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const i = rows.findIndex((r, n) => (csv || lines[n]!.startsWith("|")) && squash(r).includes(want));
  return i >= 0 ? rows[i]!.replace(REF, "") : body;
}
