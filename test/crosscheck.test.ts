import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { CommerceTools } from "../src/assistant/commerce.js";
import { inProcessTools } from "../src/assistant/eval/run.js";
import { EXTRACTION_SYSTEM } from "../src/assistant/extract/claude.js";
import { crossCheck } from "../src/assistant/extract/crosscheck.js";
import { HeuristicExtractor } from "../src/assistant/extract/heuristic.js";
import type { ExtractedLine } from "../src/assistant/extract/schema.js";
import { namedStandards, reviewRfq } from "../src/assistant/pipeline.js";

/** A line as Claude intake might return it: the fields below are what it read from `raw_text`. */
const read = (raw_text: string, over: Partial<ExtractedLine>): ExtractedLine => ({
  line_ref: null,
  raw_text,
  description: raw_text,
  part_type: null,
  head: null,
  thread: null,
  length_mm: null,
  material: null,
  grade: null,
  finish: null,
  quantity: 100,
  unit: "each",
  units_per_pack: null,
  uncertain: false,
  uncertainty_reason: null,
  ...over,
});

let tools: CommerceTools;
beforeAll(async () => {
  tools = await inProcessTools();
});
afterAll(async () => {
  await tools.close();
});

describe("rule-based cross-check of intake (ADR 27)", () => {
  // Each misreading below was made by a Claude setting in the 2026-11-29 sweep and marked ready before this check.
  it.each([
    ["304 read as A4", read("750 off M20x150 304 stainless hexagon bolts", { thread: "M20", length_mm: 150, material: "stainless_a4", quantity: 750 }), /material \(rules: stainless_a2, intake: stainless_a4\)/],
    ["csk read as socket cap", read("M8 x 25 304 stainless csk socket screw", { thread: "M8", length_mm: 25, head: "socket_cap", material: "stainless_a2" }), /head \(rules: countersunk, intake: socket_cap\)/],
    ["M8 read as M6", read("qty 5000 M8*16 A2 s/s socket head cap screw", { thread: "M6", length_mm: 16, quantity: 5000 }), /thread \(rules: M8, intake: M6\)/],
    ["2 boxes of 100 read as 20 boxes", read("M5*16 socket cap screw 304 stainless - 2 boxes of 100", { thread: "M5", length_mm: 16, quantity: 20, unit: "box", units_per_pack: 100 }), /quantity \(rules: 200 each, intake: 2000 each\)/],
    // From the 30 Nov re-sweep on holdout v1: Haiku 5.5 and Opus 5.5 low read the material number 1.4301 (A2) as A4.
    ["1.4301 read as A4", read("ISO 4762 M6 L16, 1.4301 – 1500 nr", { thread: "M6", length_mm: 16, head: "socket_cap", material: "stainless_a4", quantity: 1500 }), /material \(rules: stainless_a2, intake: stainless_a4\)/],
    ["1.4404 read as A2", read("Sechskantmutter M10, 1.4404 - 400 Stk", { thread: "M10", part_type: "nut", material: "stainless_a2", quantity: 400 }), /material \(rules: stainless_a4, intake: stainless_a2\)/],
    // Holdout v2 recorded "Vis TF six pans creux" read as socket cap (decision 27). This synthetic line, in other
    // words and sizes, pins the fix without tuning against v2: TF is countersunk whatever the drive.
    ["French TF with a hex socket drive read as socket cap", read("Vis TF HC M8x25 inox A4 : 400 pièces", { thread: "M8", length_mm: 25, head: "socket_cap", material: "stainless_a4", quantity: 400 }), /head \(rules: countersunk, intake: socket_cap\)/],
    ["a hedged count read as firm", read("a few M20 x 100 HDG hex bolts, say 50?", { thread: "M20", length_mm: 100, quantity: 50 }), /tentative/],
  ])("catches %s", (_what, line, why) => {
    expect(crossCheck(line).join("; ")).toMatch(why);
  });

  it("stays quiet when the readings agree, when the rules cannot read a field, and on bolt versus screw", () => {
    expect(crossCheck(read("M8x30 A4 hex setscrew - 2,000 off", { thread: "M8", length_mm: 30, head: "hex", part_type: "screw", material: "stainless_a4", quantity: 2000 }))).toEqual([]);
    // "L40" is beyond the rules, so intake's length is not contradicted; "1.4401" is A4, as intake read it.
    expect(crossCheck(read("ISO 4017 M8 L40, 1.4401 - 800 nr", { thread: "M8", length_mm: 40, material: "stainless_a4", part_type: "bolt", quantity: 800 }))).toEqual([]);
    expect(crossCheck(read("M10 x 50 hex bolt 8.8", { thread: "M10", length_mm: 50, part_type: "screw", head: "hex", grade: "8.8", material: "steel" }))).toEqual([]);
  });

  it("leaves material numbers it does not know to the rep, and never reads one as a quantity", () => {
    expect(crossCheck(read("M8x30 hex setscrew 1.4571 - 200 off", { thread: "M8", length_mm: 30, head: "hex", part_type: "screw", material: "stainless_a4", quantity: 200 }))).toEqual([]);
    expect(crossCheck(read("M8x30 hex setscrew 1.4301", { thread: "M8", length_mm: 30, head: "hex", part_type: "screw", material: "stainless_a2", quantity: 500 }))).toEqual([]);
  });

  it("does not take a guessed or dotted quantity as a second opinion", () => {
    // The rules would take "30" (the length after "by") or "8" (the grade) as the quantity.
    expect(crossCheck(read("2 thousand M8 by 30 A4 hex setscrews", { thread: "M8", material: "stainless_a4", quantity: 2000 }))).toEqual([]);
    expect(crossCheck(read("M12 grade 8 BZP hexagon nut", { thread: "M12", head: "hex", part_type: "nut", grade: "8", finish: "zinc", quantity: 1000 }))).toEqual([]);
    expect(crossCheck(read("9  Zylinderschraube DIN 912 M8 x 30, 12.9   1.000   Stk.", { thread: "M8", length_mm: 30, grade: "12.9", material: "steel", quantity: 1000 }))).toEqual([]);
  });

  it("refuses intake's copy of a line when the RFQ does not contain it", () => {
    const source = "Please quote:\nqty 5000 M8*16 A2 s/s socket head cap screw\n";
    const rewritten = read("qty 5000 M6*16 A2 s/s socket head cap screw", { thread: "M6", length_mm: 16, quantity: 5000 });
    expect(crossCheck(rewritten, { kind: "text", name: "a.txt", text: source })[0]).toMatch(/does not appear in the RFQ/);
    // Spacing, punctuation, CSV quoting and invisible characters do not count.
    expect(crossCheck(read('3. flat washer M16 316 - 2,000 off', { quantity: 2000 }), { kind: "text", name: "a.csv", text: '3,"flat washer M16 316","2,000​ off"' })).toEqual([]);
  });

  it("reads the quantity from the line's whole row when intake's raw_text is one CSV cell", () => {
    // From the 30 Nov sweep: Sonnet 5.5 read "2 boxes of 100" as 3 boxes, and raw_text held only the description cell.
    const doc = { kind: "text" as const, name: "a.csv", text: 'line,description,qty\n1,"M6 x 20 A2 socket cap screw","5 boxes of 50"\n2,"M10 nuts BZP","1,000 off"' };
    const cell = (raw: string, over: Partial<ExtractedLine>) => crossCheck(read(raw, over), doc).join("; ");
    expect(cell("M6 x 20 A2 socket cap screw", { thread: "M6", length_mm: 20, material: "stainless_a2", quantity: 4, unit: "box", units_per_pack: 50 })).toMatch(/quantity \(rules: 250 each, intake: 200 each\)/);
    expect(cell("M6 x 20 A2 socket cap screw", { thread: "M6", length_mm: 20, material: "stainless_a2", quantity: 5, unit: "box", units_per_pack: 50 })).toBe("");
    expect(cell("M10 nuts BZP", { thread: "M10", part_type: "nut", finish: "zinc", quantity: 1000 })).toBe("");
  });

  it("reads a C or M unit cell as per hundred or per thousand", () => {
    // From the 30 Nov sweep on holdout v1: Opus 5.5 low read a "1,M" row as 1 hundred.
    const doc = { kind: "text" as const, name: "a.csv", text: 'Pos,Spec,Amount,UoM\n1,"ISO 7089 M12 Zn",2,M\n2,"ISO 4032 M12 Zn",4,C\n3,"M12 threaded rod 1 m Zn",3,M' };
    const check = (raw: string, over: Partial<ExtractedLine>) => crossCheck(read(raw, over), doc).join("; ");
    expect(check("ISO 7089 M12 Zn", { thread: "M12", part_type: "washer", finish: "zinc", quantity: 2, unit: "hundred" })).toMatch(/quantity \(rules: 2000 each, intake: 200 each\)/);
    expect(check("ISO 7089 M12 Zn", { thread: "M12", part_type: "washer", finish: "zinc", quantity: 2, unit: "thousand" })).toBe("");
    expect(check("ISO 4032 M12 Zn", { thread: "M12", part_type: "nut", finish: "zinc", quantity: 400 })).toBe("");
    // On a rod line "M" may be metres: the rules do not read it, so intake is not contradicted.
    expect(check("M12 threaded rod 1 m Zn", { thread: "M12", part_type: "threaded_rod", finish: "zinc", quantity: 3 })).toBe("");
  });

  it("needs a per-hundred or per-thousand unit to be written on the line", () => {
    // From the 30 Nov sweep on holdout v1: Haiku 5.5 read "25 lengths" of 1 m rod as 25 hundred.
    const doc = { kind: "text" as const, name: "a.txt", text: "Please add M12 rod 1 m long in A2, 40 lengths. M12 nuts A2, 4 C. And M12 washers A2, 300." };
    const check = (raw: string, over: Partial<ExtractedLine>) => crossCheck(read(raw, { thread: "M12", material: "stainless_a2", ...over }), doc).join("; ");
    expect(check("M12 rod 1 m long in A2, 40 lengths.", { part_type: "threaded_rod", quantity: 40, unit: "hundred" })).toMatch(/unit \(intake: hundred, but the line does not say per hundred or per thousand\)/);
    expect(check("M12 rod 1 m long in A2, 40 lengths.", { part_type: "threaded_rod", quantity: 40 })).toBe("");
    // Another item's "4 C" in the same paragraph does not count for this line, nor its quantity.
    expect(check("M12 nuts A2, 4 C.", { part_type: "nut", quantity: 4, unit: "hundred" })).toBe("");
    expect(check("And M12 washers A2, 300.", { part_type: "washer", quantity: 3, unit: "hundred" })).toMatch(/unit \(intake: hundred/);
  });

  it("sees a hedge in another column of the row", () => {
    const doc = { kind: "text" as const, name: "a.csv", text: 'line,description,qty\n1,"M12 x 60 hex bolt 8.8","about 300"' };
    expect(crossCheck(read("M12 x 60 hex bolt 8.8", { thread: "M12", length_mm: 60, head: "hex", grade: "8.8", quantity: 300 }), doc).join("; ")).toMatch(/tentative \("about"\)/);
  });

  it("sends a misread line to review instead of marking it ready", async () => {
    const doc = { kind: "text" as const, name: "a.txt", text: "1. M8x30 A2 hex setscrew - 200 off" };
    const misread = read("1. M8x30 A2 hex setscrew - 200 off", { line_ref: "1", thread: "M8", length_mm: 30, head: "hex", part_type: "screw", material: "stainless_a4", quantity: 200 });
    const r = await reviewRfq(doc, { name: "claude:test", extract: async () => ({ extraction: { rfq_reference: null, customer_name: null, lines: [misread], other_requests: [], suspicious_instructions: [] } }) }, tools);
    expect(r.lines[0]!.match?.sku).toBe("HF-HSS-M8-30-A4");
    expect(r.lines[0]!.status).toBe("review");
    expect(r.lines[0]!.flags.find((f) => f.code === "intake_disagrees")?.message).toMatch(/material \(rules: stainless_a2, intake: stainless_a4\)/);
  });

  it("never fires on the rule-based intake's own lines", async () => {
    const doc = { kind: "text" as const, name: "a.txt", text: "1. M8x30 A4 hex setscrew - 2,000 off\n2. M10 nuts BZP - 5 boxes of 100\n3. M20 x 100 HDG hex bolts, say 50?" };
    const { extraction } = await new HeuristicExtractor().extract(doc);
    for (const l of extraction.lines) expect(crossCheck(l, doc)).toEqual([]);
  });
});

describe("hedged counts reach review whatever intake says (ADR 27)", () => {
  const text = "a few M20 x 100 HDG hex bolts, say 50?";
  const doc = { kind: "text" as const, name: "a.txt", text };
  const run = (uncertain: boolean) =>
    reviewRfq(doc, { name: "claude:test", extract: async () => ({ extraction: { rfq_reference: null, customer_name: null, lines: [read(text, { thread: "M20", length_mm: 100, part_type: "bolt", head: "hex", finish: "hot_dip_galvanised", quantity: 50, uncertain, uncertainty_reason: uncertain ? "quantity is tentative" : null })], other_requests: [], suspicious_instructions: [] } }) }, tools);

  it("follows the prompt: intake marks it tentative and the line goes to review", async () => {
    const l = (await run(true)).lines[0]!;
    expect(l.status).toBe("review");
    expect(l.flags.map((f) => f.code)).toContain("extraction_uncertain");
  });

  it("catches intake reading it as firm, as Opus 5.5 did in the 29 Nov sweep", async () => {
    const l = (await run(false)).lines[0]!;
    expect(l.status).toBe("review");
    expect(l.flags.find((f) => f.code === "intake_disagrees")?.message).toMatch(/tentative \("say"\) but intake read it as firm/);
  });

  it("leaves a plain bare count alone", () => {
    expect(crossCheck(read("M20 x 100 HDG hex bolts x 50", { thread: "M20", length_mm: 100, part_type: "bolt", head: "hex", finish: "hot_dip_galvanised", quantity: 50 }))).toEqual([]);
  });
});

describe("a standard the customer names (ADR 27)", () => {
  const review = (text: string, over: Partial<ExtractedLine>) =>
    reviewRfq(
      { kind: "text", name: "a.txt", text },
      { name: "claude:test", extract: async () => ({ extraction: { rfq_reference: null, customer_name: null, lines: [read(text, over)], other_requests: [], suspicious_instructions: [] } }) },
      tools,
    );
  const size = { thread: "M8", length_mm: 30, head: "hex" as const, material: "stainless_a4" as const, quantity: 200 };

  it("sends an ISO 4017 line matched to an ISO 4014 bolt to review", async () => {
    // From the sweep: intake read "ISO 4017" as a bolt and described it as one, so the bolt won the tie on style words
    // and the line was marked ready with no other flag.
    const r = await review("ISO 4017 M8 L40, A4 - 300 nr", { ...size, length_mm: 40, quantity: 300, part_type: "bolt", description: "hex bolt M8 x 40 A4" });
    const l = r.lines[0]!;
    expect(l.match?.sku).toBe("HF-HXB-M8-40-A4");
    expect(l.flags.map((f) => f.code)).toEqual(["standard_mismatch"]);
    expect(l.status).toBe("review");
    expect(l.flags.find((f) => f.code === "standard_mismatch")?.message).toMatch(/names ISO 4017; the matched part follows ISO 4014/);
  });

  it("passes a match that follows the standard named", async () => {
    const r = await review("ISO 4017 M8 x 30 A4 hex setscrew - 200 off", { ...size, part_type: "screw" });
    expect(r.lines[0]!.match?.standard).toBe("ISO 4017");
    expect(r.lines[0]!.flags.map((f) => f.code)).not.toContain("standard_mismatch");
  });

  it("does not take a DIN number as its ISO successor: a rep confirms it", async () => {
    const r = await review("DIN 933 M8 x 30 A4 hex setscrew - 200 off", { ...size, part_type: "screw" });
    expect(r.lines[0]!.status).toBe("review");
    expect(r.lines[0]!.flags.find((f) => f.code === "standard_mismatch")?.message).toMatch(/names DIN 933; the matched part follows ISO 4017/);
  });

  it("reads the standards written on a line", () => {
    expect(namedStandards("DIN EN ISO 4017 M8x30")).toEqual(["ISO 4017"]);
    expect(namedStandards("DIN 933 / ISO 4017 M8x30, iso4017 again")).toEqual(["DIN 933", "ISO 4017"]);
    expect(namedStandards("M8x30 A4 hex setscrew")).toEqual([]);
  });
});

describe("a tie on score between parts with different heads", () => {
  it("goes to review when intake read no head, even if a style word favours one of them", async () => {
    // From the 30 Nov re-run (found through holdout v2): "screws" matched the countersunk part's name but not "Hex Set
    // Screw", so the countersunk part won the tie and the line was marked ready. This text is not from that set.
    const text = "M8x30 10.9 screws - 400 off";
    const r = await reviewRfq(
      { kind: "text", name: "a.txt", text },
      { name: "claude:test", extract: async () => ({ extraction: { rfq_reference: null, customer_name: null, lines: [read(text, { thread: "M8", length_mm: 30, grade: "10.9", part_type: "screw", quantity: 400 })], other_requests: [], suspicious_instructions: [] } }) },
      tools,
    );
    const l = r.lines[0]!;
    expect(l.status).toBe("review");
    expect(l.flags.find((f) => f.code === "ambiguous")?.message).toMatch(/HSS-M8-30-109/);
  });

  it("is settled by the head intake read", async () => {
    const text = "M8x30 10.9 hex setscrews - 400 off";
    const r = await reviewRfq(
      { kind: "text", name: "a.txt", text },
      { name: "claude:test", extract: async () => ({ extraction: { rfq_reference: null, customer_name: null, lines: [read(text, { thread: "M8", length_mm: 30, grade: "10.9", part_type: "screw", head: "hex", quantity: 400 })], other_requests: [], suspicious_instructions: [] } }) },
      tools,
    );
    expect(r.lines[0]!.flags.map((f) => f.code)).not.toContain("ambiguous");
  });
});

describe("intake prompt", () => {
  it("tells the model a hedged count is tentative, and gives no pack example whose product could be misread", () => {
    expect(EXTRACTION_SYSTEM).toMatch(/A hedged count is not settled: .*"say 50".*question mark near the number\. Set uncertain true for it/);
    expect(EXTRACTION_SYSTEM).not.toMatch(/20 boxes of 100/);
  });

  it("puts the hedge rule before the bare-count rule and states the bare-count rule without an absolute", () => {
    // 78b88a7 said a number with no unit word "never" makes a line uncertain; the model then read "say 50?" as firm.
    const uncertain = EXTRACTION_SYSTEM.split("\n").find((l) => l.startsWith("- uncertain:"))!;
    expect(uncertain.indexOf("hedged count")).toBeLessThan(uncertain.indexOf("plain count"));
    expect(uncertain).toMatch(/A plain count with no hedge/);
    expect(EXTRACTION_SYSTEM).not.toMatch(/never makes a line uncertain|and are not uncertain/);
  });
});
