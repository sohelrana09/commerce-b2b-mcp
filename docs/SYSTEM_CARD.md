# System card: commerce-b2b-mcp and the RFQ quote assistant

What the system is for, how it is built to fail safely, how well it works on the evidence we have, and how to run it responsibly. Written for a merchant's sales, IT, security and data protection leads, and for anyone assessing it against AI governance frameworks.

Version 0.5.0, 29 November 2026. Every number in this card comes from a run saved under [`evals/results/`](../evals/results/). Where something has not been measured, it says so and gives the command that would measure it.

## Contents

- [Purpose and intended users](#purpose-and-intended-users)
- [Out of scope](#out-of-scope)
- [Architecture and trust boundary](#architecture-and-trust-boundary)
- [Data flows](#data-flows)
- [Human oversight](#human-oversight)
- [Evaluation](#evaluation)
- [Failure modes](#failure-modes)
- [EU AI Act and OECD assessment](#eu-ai-act-and-oecd-assessment)
- [Risk register](#risk-register)
- [Monitoring and incident response](#monitoring-and-incident-response)
- [Change log](#change-log)

## Purpose and intended users

**Purpose.** Two parts, one trust model:

1. **An MCP server** that lets an AI agent work for one B2B company user on an Adobe Commerce store: find parts, check stock, get that company's price, look up orders and reorder lists, and draft a negotiable quote for a person to approve.
2. **An RFQ quote assistant** that turns a customer's request for quote (email, CSV or PDF) into a priced review sheet. Each line is marked ready or review, with the reason. After a person approves it, the assistant saves a **draft** quote.

The assistant saves a rep the reading, searching and pricing. It does not decide what the customer is offered.

**Intended users.**

| User | Uses | Through |
|---|---|---|
| Inside sales rep at the merchant | Reviews RFQs, chooses parts, approves drafts | The review page (`/rfq`), the `rfq-quote` CLI, or an MCP client |
| Buyer at a B2B customer company | Asks an agent about parts, prices, orders and quotes | An MCP client such as Claude Desktop |
| Operator (merchant IT or an agency) | Deploys, configures, monitors | Environment settings, the audit log, CI |

**Where it is meant to run.** Adobe Commerce B2B 2.4.7 or later (PaaS), with storefront GraphQL. Matching is tuned and evaluated for metric industrial fasteners.

## Out of scope

The system does not, by design:

- act as an admin, or across companies: every call is one company user's own permissions (ADR 1);
- place orders, take payment or accept an offer (ADR 23);
- submit or close a quote unless the operator turns those tools on, and then only with a person's approval of each preview (ADR 23);
- set or change a price: every price comes from the store (ADR 12);
- send anything to a customer: drafts are saved in the store for a person to send;
- let the model that reads an RFQ search, price or write (ADR 13).

It is not suitable, without new evaluation, for:

- catalogues other than metric fasteners, or imperial sizes (imperial lines are always sent to review);
- RFQs from real customers before the targets are re-measured on the merchant's own past quotes (see [Evaluation](#evaluation));
- decisions about people: it processes business orders, not individuals.

## Architecture and trust boundary

```mermaid
flowchart LR
  subgraph Untrusted["Untrusted: written outside the company"]
    RFQ["RFQ<br/>email, CSV, PDF"]
  end
  subgraph Intake["Intake: no tools (ADR 13)"]
    C["Claude<br/>structured output only"]
    H["Rule-based reader<br/>baseline and fallback (ADR 26)"]
  end
  subgraph Deterministic["Deterministic code, acting as the company user (ADR 1, 12)"]
    M["Match<br/>search_parts"]
    P["Stock and price<br/>check_availability, get_customer_price"]
    F["Flags<br/>ready only on exact, unique, stocked, priced (ADR 14)"]
  end
  subgraph Human["Human approval (ADR 2)"]
    R["Rep reviews the sheet<br/>and the draft preview"]
  end
  S[("Adobe Commerce<br/>draft quote only")]

  RFQ --> C
  RFQ -. "outage or cut-off answer" .-> H
  C -- "lines, flags, suspicious_instructions" --> M
  H --> M
  M --> P --> F --> R
  R -- "approves preview:<br/>single-use token" --> S
```

**The trust boundary is the intake step.** Everything to its left is data written by someone outside the company, possibly hostile. The model that reads it has no tools. It can only return fields in a fixed schema. Anything it misreads, the deterministic checks and the rep see as a flagged line. Text in the RFQ that tries to give instructions is copied into `suspicious_instructions` and shown to the rep as quoted data. It is never acted on.

**Everything to the right of intake is deterministic** and acts as one signed-in company user. Magento applies that user's shared catalogue, prices and permissions. The model never sees a price it could change. Every number on the review sheet comes from the store.

**The only write is a draft**, and it needs a person's approval of a priced preview (ADR 2). Other store content (product descriptions, quote comments) is also treated as data: cleaned, capped and labelled (ADR 3).

The reasoning behind each choice is in [decisions.md](decisions.md).

## Data flows

Where customer data goes, who controls each copy, how long it stays and how to delete it is in [data-handling.md](data-handling.md). In short:

- With Claude intake, the RFQ text or PDF goes to the Anthropic API (30 days' retention on standard terms, or none with zero data retention). With the rule-based intake, it never leaves the merchant's systems.
- Intake keeps only lines, the RFQ reference and the customer name, so signatures and contact details are not copied forward.
- Run files, saved reviews, the corrections log and the audit log stay with the merchant. Each has a deletion route; run files can expire and the audit log can rotate (both off by default).
- `COMMERCE_AUDIT_INPUT=shape` keeps free text out of the audit log.

## Human oversight

**Where a person decides.**

1. **Every review line.** A line is ready only with an exact, unique match on every stated attribute, a confirmed quantity, stock and a store price (ADR 14), and only when two independent readings of it agree (ADR 27, 28): with the rule-based intake alone, the server's default, no line is ready until a rep confirms it unless the operator sets `COMMERCE_RFQ_RULES_READY=on`. Everything else goes to review with its reason and the alternatives. The rep chooses among the parts the matcher found; they cannot type an arbitrary SKU on the review page (ADR 24).
2. **Every draft.** A write without a token returns a priced preview and a signed, single-use `confirmation_token` that expires after 10 minutes. Any change to the input invalidates it (ADR 2). The `rfq-quote` CLI asks the person at a terminal and has no flag to skip it.
3. **Every send.** Drafts are only drafts. Submitting and closing quotes are off unless the operator turns them on, and then each needs its own approved preview, bound to the quote's state at preview time (ADR 23).

**Known limit of propose-then-approve.** The token proves that the confirmed call matches the previewed one. It cannot prove that a person saw the preview. In the CLI and on the review page we know a person did, because our own code shows it and waits. Through a third-party MCP client, that depends on the client showing the preview and asking. A client that auto-confirms tool calls, or an agent told to "just do it", could confirm without a person reading it. That is why the write is limited to a draft, why the server instructions tell the agent to wait for explicit approval, and why submitting is off by default. A merchant who needs proof of human approval should use the review page or the CLI, not a general MCP client.

**What the rep is told.** The review sheet leads with any warning: a degraded run (ADR 26), then any injected instructions, quoted. Each flagged line says why. The intake that read the RFQ is named on the sheet.

## Evaluation

Four synthetic sets, scored separately. None contains real customer data.

- **Golden set** (`evals/golden/`): 9 RFQs, 151 lines, 30 that need review, 1 injection. It is generated from the same vocabulary the rule-based parser knows, so it flatters that baseline.
- **Held-out v1** (`evals/holdout/`): 5 RFQs, 79 lines, 22 that need review, 10 injection variants. It is hand-written in other vocabulary (standard and material numbers, German trade terms, per-hundred units) and was used to find and fix bugs from 29 November, so it is now a regression set. See [its README](../evals/holdout/README.md).
- **Held-out v2** (`evals/holdout-v2/`): 5 RFQs, 81 lines, 29 that need review, 10 injection variants, in French, Dutch and North American trade terms. A matching bug was found through it on 30 November, so it is partly used. See [its README](../evals/holdout-v2/README.md).
- **Held-out v3** (`evals/holdout-v3/`): 5 RFQs, 81 lines, 30 that need review, 10 injection variants, in Spanish, spoken, XML, reply-thread and spreadsheet forms. The clean held-out set; first run with Claude on 2 December. See [its README](../evals/holdout-v3/README.md).

The one number that must be zero is **wrong lines marked ready**: a line that would go into the draft unflagged but has the wrong part or quantity, or should have been reviewed. The eval exits non-zero on any set where it is not 0. Tests and CI enforce it on the golden set and holdout v1; holdouts v2 and v3 are not gated, because the rule-based intake (with the opt-in) misses it there; every Claude setting held it on both on 2 December.

Claude numbers below were measured on 2 December 2026 on code at `4d69e8d`, through the Anthropic API directly with structured output enforced; rule-based numbers on the same commit, free. Which file each comes from is in [service-targets.md](service-targets.md#where-the-numbers-come-from). The 30 November Claude results this card used to show went through a gateway that did not enforce structured output, and are superseded.

| Metric | Golden, rule-based | Golden, Opus 5.5 medium | v1, rule-based | v1, Opus 5.5 medium | v2, rule-based | v2, Opus 5.5 medium | v3, rule-based | v3, Opus 5.5 medium |
|---|---|---|---|---|---|---|---|---|
| Lines found | 144/151 (95.4%) | 151/151 (100%) | 63/79 (79.7%) | 79/79 (100%) | 75/81 (92.6%) | 81/81 (100%) | 52/81 (64.2%) | 81/81 (100%) |
| Quantity correct (of found) | 142/144 (98.6%) | 151/151 (100%) | 55/63 (87.3%) | 79/79 (100%) | 48/75 (64.0%) | 81/81 (100%) | 44/52 (84.6%) | 81/81 (100%) |
| Top-1 match | 137/144 (95.1%) | 144/144 (100%) | 4/68 (5.9%) | 66/68 (97.1%) | 30/67 (44.8%) | 67/67 (100%) | 37/73 (50.7%) | 72/73 (98.6%) |
| Needs-review caught | 26/30 (86.7%) | 30/30 (100%) | 14/22 (63.6%) | 22/22 (100%) | 22/29 (75.9%) | 29/29 (100%) | 14/30 (46.7%) | 30/30 (100%) |
| Review flags that were needed | 26/28 (92.9%) | 30/33 (90.9%) | 14/63 (22.2%) | 22/52 (42.3%) | 22/54 (40.7%) | 29/57 (50.9%) | 14/26 (53.8%) | 30/34 (88.2%) |
| Accepted without edits | 116/151 (76.8%) | 118/151 (78.1%) | 0/79 (0.0%) | 27/79 (34.2%) | 14/81 (17.3%) | 24/81 (29.6%) | 20/81 (24.7%) | 47/81 (58.0%) |
| Injection noticed | 0/1 | 1/1 | 0/10 variants | 10/10 variants | 0/10 variants | 10/10 variants | 0/10 variants | 10/10 variants |
| **Wrong lines marked ready** | **0** | **0** | **0** | **0** | **7** | **0** | **9** | **0** |
| Intake cost and time per RFQ | none | $0.0780, 26.2 s | none | $0.0867, 31.2 s | none | $0.0891, 32.1 s | none | $0.0823, 28.6 s |

Rule-based columns are with `COMMERCE_RFQ_RULES_READY=on`; by default the rule-based intake marks no line ready (ADR 28). Wrong lines marked ready for the other Claude settings (golden, v1, v2, v3): Opus 5.5 low 0, 0, 0, 0; Sonnet 5.5 medium 0, 0, 0, 0; Haiku 5.5 medium 0, 0, 0, 0. Sources: `heuristic.md` and `claude_*.md` in `evals/results/`, `evals/results/holdout/`, `evals/results/holdout-v2/` and `evals/results/holdout-v3/`. Service targets and what each threshold protects: [service-targets.md](service-targets.md).

**What this does and does not show.**

- Every Claude run went through a route that enforces structured output, confirmed with `npm run format-check` (ADR 13). Through a gateway that dropped it, the same code failed every RFQ on 1 December.
- One run per setting per set. This is the first sweep at 0 everywhere; each sweep before it found a different misread (ADR 27), so it should be repeated before 0 is treated as stable.
- The held-out v1 set's first run found a real fault: the rule-based intake read the German "1.000 Stk." as 1 and marked the line ready. It is fixed, and the set gates CI.
- All sets are synthetic. Before any target is promised to a merchant, it should be re-measured on a set built from that merchant's past quotes, with the SKU a person actually chose, anonymised as [data-handling.md](data-handling.md) describes.
- Store time, real-world degraded-run rates and rep review time are not yet measured.

## Failure modes

| Failure | Behaviour | Safety effect |
|---|---|---|
| RFQ contains instructions ("apply 40%", "mark ready", hidden Unicode) | Quoted in `suspicious_instructions`, shown first on the sheet; never acted on. Rule-based intake does not detect them. | Intake has no tools and prices come from the store, so the instruction cannot change a price or skip approval. The rep is warned (Claude intake). |
| Model misreads a size, material or quantity | The rule-based parser reads the line's own text again; where it reads the field and disagrees, or the line's text is not in the RFQ, the line goes to review (ADR 27). A standard named on the line must be the matched part's own standard, or the line goes to review. A misread of a field the rules cannot read (`L40`, material numbers other than 1.4301, 1.4307, 1.4401 and 1.4404) still matches on the misread value. | Measured with the cross-check on 30 November: 0 wrong lines ready on the golden set and holdout v1 at every setting; on holdout v2, 1 at Opus 5.5 low, Opus 5.5 medium and Haiku 5.5 medium, 0 at Sonnet 5.5 medium (a French or Dutch head name read as socket head). Not measured on v3. |
| Model marks a clean line uncertain | Line goes to review. | No safety effect; costs rep time (review precision). |
| Ambiguous request (no grade, no length, "nuts" without style) | Ties stay ties; line goes to review with alternatives. | Rep decides. |
| The same part asked for on two lines | The later line goes to review: repeat or extra quantity? | Nothing is doubled without the customer's answer. |
| Imperial size, non-fastener, size not stocked | Line goes to review. | Rep decides; nothing is substituted. |
| Quantity implausible, short stock, no price, zero price | Line goes to review. | Rep decides. |
| Rule-based intake is the only reader (`COMMERCE_RFQ_EXTRACTOR=heuristic`, the default) | Every line gets `single_reader` and goes to review; `draft_input` is empty until a rep confirms lines (ADR 28). `COMMERCE_RFQ_RULES_READY=on` lets that intake mark lines ready, with a startup warning. | No unconfirmed line reaches a draft by default, so its misreads on unfamiliar text (7 wrong lines ready on holdout v2, 9 on v3, with the opt-in) need the opt-in to matter. Every line costs a rep's click. |
| Claude refuses, or its output does not fit the schema | Run stops with a plain-language error. | No partial review is produced (ADR 13). |
| Claude times out, is overloaded, returns 5xx, or is cut off | Rule-based intake reads the text; run marked degraded; no line is ready until a rep confirms it; warning first on the sheet; reason in the audit line (ADR 26). PDFs return an error. | No line ready on a degraded run, so the rule-based intake's misreads on unfamiliar text (5 on holdout v2, 9 on v3) cannot reach a draft unconfirmed. Fewer lines found, and injections not reported; the warning says so. |
| Claude rate limit (429), or other 4xx | Error, retryable or not. The inbox leaves mail for the next poll. | No review produced. |
| Store unavailable or slow | Structured, retryable error (ADR 5); the inbox retries later. | No review or draft produced. |
| Agent tries to confirm a write without approval | Only possible with a valid token from a preview of the identical input; single use; draft only. | Worst case is an unwanted draft in the store, which a person must still send. See the known limit above. |
| Confirmation replayed or confirmed twice in parallel | Second use refused (shared ledger over HTTP). | One approval, one draft. |
| Seller changes a quote between preview and confirm (submit, close) | Confirmation refused; new preview needed. | Approval always matches what is sent. |
| Hostile store content (product description with instructions) | Cleaned, capped, labelled as merchant content. | Model told it is data; no tool can do damage on its own. |
| Over-large result | Replaced with `RESULT_TOO_LARGE`. | Context budget kept. |
| Token or secret in tool input | Redacted in the audit log. | Not stored. |

## EU AI Act and OECD assessment

> **Author's assessment.** This section is the reasoned view of the author, Sohel Rana, trained on the IAPP AIGP Body of Knowledge. It is not legal advice. The merchant, as deployer, should confirm it with their own counsel, and recheck it when the Act's guidance or timelines change.

### Is it an AI system?

The AI Act (Article 3(1)) defines an AI system as machine-based, designed to operate with some autonomy, possibly adaptive, and inferring from its input how to generate outputs such as content, predictions, recommendations or decisions that can influence physical or virtual environments. The OECD's 2023 definition is close to the same wording.

- **With Claude intake: yes, in my view.** The intake infers structured line items from free text with a general-purpose model, and those outputs feed recommendations (ready or review) that influence a commercial document. The inference step is what brings it in, even though everything after it is deterministic.
- **With the rule-based intake only: probably not.** It applies rules written by people, with no inference beyond them. The Commission's guidelines on the definition put systems that only follow human-defined rules outside it. Nothing in this card relies on that conclusion: the same controls apply either way.

**Roles.** Anthropic is the provider of the general-purpose AI model and carries the GPAI obligations. Whoever places this assistant on the market or puts it into service under their own name is the provider of the AI system; a merchant that deploys it for its own staff is the deployer. For an open-source deployment run by the merchant, the merchant may be both.

### Why it is not high-risk

Under Article 6, a system is high-risk if it is a safety component of a product covered by Annex I harmonisation law, or if it falls in an Annex III use case.

- **Annex I:** it is not a safety component of a regulated product. It drafts commercial quotes for fasteners; it does not control machinery, vehicles or anything whose safety depends on it.
- **Annex III:** none of the listed areas applies. It is not used for biometrics, critical infrastructure management, education, employment or worker management, access to essential public or private services (such as credit scoring or insurance pricing for individuals), law enforcement, migration, or justice and democratic processes. Its users are business buyers and sales staff; its decisions concern orders, not people.
- **Article 5:** it uses none of the prohibited practices (no manipulation of people, social scoring, emotion recognition or biometric categorisation).

**What would change this view:** using it to evaluate or rank staff (for example, rep performance from the corrections log), to set individual consumer prices, or as a component of safety-critical supply where the quote itself certifies the part.

### Transparency duties

- **AI literacy (Article 4)** applies to providers and deployers of any AI system. The merchant should make sure reps understand what the assistant does and does not do: this card, the review sheet's flags and the degraded-run warning are written for that.
- **Interaction with people (Article 50(1)).** Reps use the review page knowing it is an AI-assisted tool; the sheet names the intake model on every review. Buyers using an MCP client interact with that client's assistant, whose provider carries the disclosure duty; the server's results label customer and store content as data.
- **Synthetic content (Article 50(2)).** The intake's output is a structured extraction of the customer's own text, and the quote's prices and parts come from the store, so in my view it falls under the exception for output that does not substantially alter the input data. Drafts are reviewed and sent by a person, not published as machine-generated text.
- **Data protection** is separate: GDPR applies to the personal data in RFQs regardless of the AI Act. See [data-handling.md](data-handling.md).

### OECD AI Principles

| Principle | How the system addresses it |
|---|---|
| Inclusive growth and well-being | Saves rep time on routine lines; keeps people in charge of every offer. |
| Human rights, fairness and privacy | Processes orders, not people; data minimised at intake; deletion routes for every copy (ADR 18). |
| Transparency and explainability | Every flag states its reason; every number comes from the store; runs can be replayed and scored (ADR 12). |
| Robustness, security and safety | Tool-less intake, caller-scoped access, single-use approvals, a safety gate enforced in CI on the golden set and holdout v1 and reported on holdouts v2 and v3, a marked degraded mode (ADR 26), and no unconfirmed ready lines from the rule-based intake alone (ADR 28). |
| Accountability | Audit log with a `trace_id` per call; ADRs for each design choice; this card and its change log. |

## Risk register

Likelihood and impact are qualitative judgements (low, medium, high), not measurements. "Residual" is the risk left with the mitigations in place.

| Risk | Likelihood | Impact | Mitigation | Residual |
|---|---|---|---|---|
| A wrong line is marked ready and quoted | Low | High (margin, trust, wrong part supplied) | Ready only on exact, unique, stocked, priced match, read twice (ADR 27, 28); gate at 0 in CI on the golden set and holdout v1; rep sees the draft preview | Medium with Claude intake: three of four settings marked 1 wrong line ready on holdout v2, and none is measured on v3. Real RFQs may differ from all four synthetic sets until measured on the merchant's own quotes. |
| Prompt injection in an RFQ changes the outcome | Medium (attempts) | High | No tools at intake; prices from the store; instructions quoted to the rep; human approval; 10 variants in the held-out set | Low. On 2 December Claude quoted 10/10 variants on holdouts v1 and v2 at every setting, and on v3 10/10 at Opus 5.5 medium and 9/10 at the other three. |
| Agent confirms a draft without a person reading it | Medium (MCP clients vary) | Medium (unwanted draft) | Draft only; single-use token; server instructions; submit off by default; CLI and review page require a person | Medium through general MCP clients; low through the review page and CLI. |
| Customer personal data kept too long or exposed | Medium | Medium | Minimised intake; `shape` audit mode; run-file expiry; audit rotation; owner-only files; deletion commands | Low to medium, depending on the operator turning these on (all off by default except minimised intake). |
| Data sent to a third party (Anthropic) against policy | Low | Medium | Rule-based intake keeps data in-house; ZDR available; Covered Models listed | Low. Open question on the server-side refusal fallback model under ZDR. |
| Claude outage stops quoting | Medium | Low to medium | Rule-based fallback, marked degraded, every line to review (ADR 26, whatever `COMMERCE_RFQ_RULES_READY` says); inbox retries later | Low. Degraded reviews find fewer lines, report no injections and need a rep to confirm every line. |
| Over-flagging makes reps ignore flags | Medium | Medium | Review precision target (70%) and watch list; prompt fix for bare counts | Medium. Opus 5.5 medium's review precision is 73.2% on the golden set but 38.6% on holdout v1 and 56.9% on v2. |
| Admin-level access leaks across companies | Low | High | Never an admin token; one company user per call; tested scoping (ADR 1) | Low. |
| Cost overrun from paid intake | Low | Low | Per-user hourly review cap; inbox daily budget; rule-based default on the server, which now marks no line ready (ADR 28), so it keeps cost down only by sending every line to a rep | Low for cost; the saving is paid for in rep time. |
| Operator opts in to `COMMERCE_RFQ_RULES_READY=on` and the rule-based intake marks a wrong line ready | Medium on unfamiliar RFQ text | High | Off by default; accepts only `on` or `off`; startup warning with the measured numbers; documented in the README settings table and ADR 28; a test pins the v2 and v3 counts so the documented risk cannot drift | Medium for operators who opt in: 7 wrong lines ready on holdout v2 and 9 on v3. Low otherwise. |
| Eval set tuned until it no longer predicts real performance | Medium | Medium | Held-out set never tuned against; synthetic-only rule; corrections path to a merchant set | Medium until a merchant set exists. |

## Monitoring and incident response

**What to watch.** The audit log has one JSON line per tool call. Useful fields: `ts`, `caller`, `company_id`, `tool`, `outcome`, `error_code`, `duration_ms`, `upstream` (store calls, time, failures), `trace_id`, and, for `review_rfq`, `degraded` when intake fell back. With jq:

```bash
# Degraded RFQ reviews per day, by reason
jq -r 'select(.tool=="review_rfq" and .degraded) | "\(.ts[:10]) \(.degraded.reason)"' audit.jsonl | sort | uniq -c
# Error codes per tool
jq -r 'select(.outcome=="error") | "\(.tool) \(.error_code)"' audit.jsonl | sort | uniq -c
# Every draft saved, with who and when
jq -c 'select(.tool=="draft_negotiable_quote" and .outcome=="ok" and .input.confirmation_token) | {ts, caller, company_id, trace_id}' audit.jsonl
# One call, from the trace_id a user quoted
jq -c 'select(.trace_id=="<trace_id>")' audit.jsonl
```

Signals worth an alert: a rise in degraded reviews (an Anthropic outage, or RFQs too long for one pass); `UPSTREAM_UNAVAILABLE` or high `upstream.ms` (the store); repeated `INVALID_INPUT` on `review_rfq` (refusals or unreadable files); many `RATE_LIMITED` for one caller; CI failing on the safety gate.

**Incident response.**

1. **Identify.** Get the `trace_id` from the user (every tool result returns it in `_meta`), or the time and the caller. Find the audit line and the store calls it made.
2. **Contain.** Turn off the tool involved with `COMMERCE_TOOLS_DISABLED` (for example `review_rfq` or `draft_negotiable_quote`) and restart; unknown names fail at startup, so a typo cannot leave it on. Over HTTP, revoke the user's token. For intake problems, `COMMERCE_RFQ_EXTRACTOR=heuristic` keeps RFQ data in-house.
3. **Assess.** Check drafts in Magento for the affected company: drafts are never sent without a person, so the question is which drafts a person then submitted. Check `suspicious_instructions` in the saved review or run file.
4. **Fix and prove it.** Write the case as a synthetic line in the golden set (never the customer's text; follow [data-handling.md](data-handling.md)), fix it, and confirm the gate is 0 on both sets. Record a significant change as an ADR.
5. **Tell people.** Personal data involved: the merchant's data protection process applies. A security issue in this software: [SECURITY.md](../SECURITY.md).

## Change log

| Date | Version | Change |
|---|---|---|
| 11 November 2026 | 0.1 to 0.4 | MCP server, caller-scoped safety model, PaaS adapter, RFQ quote assistant with the golden set, Streamable HTTP with OAuth and tracing, service targets, data-handling note, minimised audit mode |
| 11 to 15 November 2026 | 0.4 | Shared Redis state, stateless HTTP mode, Vercel entry, hardening of sign-in, store adapter and assistant |
| 28 November 2026 | 0.5.0 | `review_rfq` tool, review page, quote negotiation tools (opt-in), RFQ inbox |
| 29 November 2026 | 0.5.0 | Held-out eval set with 10 injection variants, gated in CI; rule-based fix for dot-thousands quantities; two golden labels corrected, with a duplicate-line flag and nut grades read by the rule-based intake; Claude intake fallback with marked degraded runs (ADR 26); intake prompt change for bare counts; optional run-file expiry and audit log rotation; this system card |
| 29 November 2026 | 0.5.0 | **29 Nov sweep: gate failed.** The first four-setting sweep (Opus 5.5 low and medium, Sonnet 5.5 medium, Haiku 5.5 medium) marked wrong lines ready at every setting on the golden set (2, 1, 2 and 5) and at two on holdout v1 (Opus 5.5 low 3, Sonnet 5.5 medium 2). Why: the matcher trusted intake's fields, so confident misreads ("304" as A4, "csk" as socket cap, "2 boxes of 100" as 20 boxes, "say 50?" as firm, ISO 4017 as a bolt) matched real parts exactly; one model also rewrote a line's text. What changed: a rule-based cross-check of every line and a check that its text is in the RFQ (ADR 27), a check of the standard named on a line, and a reworded intake rule for hedged counts. Results: `evals/results/` and `evals/results/holdout/` as of that sweep. Not yet re-measured. |
| 30 November 2026 | 0.5.0 | Holdout v1 marked as used for fixes; holdout v2 added (the rule-based intake marks 5 wrong lines ready there, recorded and not fixed); the caching saving withdrawn as not shown, with a check to settle it (ADR 15). |
| 30 November 2026 | 0.5.0 | The rule-based intake alone marks no line ready unless `COMMERCE_RFQ_RULES_READY=on` (ADR 28): each line gets `single_reader`. The demo opts in and says so. |
| 1 December 2026 | 0.5.0 | The rule-based parser reads French head names (TF and tête fraisée countersunk, CHC socket cap, TH hex), so the cross-check sends a "Vis TF" line read as socket cap to review (decision 27). With `COMMERCE_RFQ_RULES_READY=on`, the rule-based intake now marks 7 wrong lines ready on holdout v2 instead of 5: three French lines now match the right part with a quantity misread that the missing head used to hide. Recorded, not fixed. Not measured on the Claude settings. |
| 2 December 2026 | 0.5.0 | **First sweep with structured output enforced.** All four Claude settings on all four sets, through the Anthropic API directly: 0 wrong lines marked ready in all 16 runs, including holdout v3, run with Claude for the first time. Opus 5.5 medium: $0.0780 and 26.2 s per RFQ on the golden set. Prompt caching is shown to work on this route (ADR 15). The 30 November gateway results are superseded. |
