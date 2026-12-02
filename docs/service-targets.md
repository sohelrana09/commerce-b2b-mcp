# Service targets: RFQ quote assistant

What a merchant can expect from the quote assistant, and how each promise is measured. Every number below is checked by `npm run eval` on each set and printed in the result's "Service targets" table, so a change that breaks a target is visible in the same run that introduced it.

**Scope.** From an RFQ arriving to a rep seeing the reviewed lines: Claude reading the RFQ (intake), then matching, stock, pricing and flags through the MCP server. Human review time is not included.

## Where the numbers come from

Every Claude number on this page is read from a saved result in `evals/results/`, measured on 2 December 2026 on code at `4d69e8d` (main), through the Anthropic API directly, where `npm run format-check` confirmed that structured output is enforced (decision 13). All four settings ran on all four sets: 16 runs, 24 RFQs each, about $4.45 in total at the list prices in `src/assistant/pricing.ts`. The 30 November results, which went through a gateway that did not enforce structured output, are **superseded**, as are the 11 and 29 November ones before them.

| Results file | Set | Intake | Measured on code at |
|---|---|---|---|
| `evals/results/claude_*.md` (4 files) | golden | Haiku 5.5 medium, Opus 5.5 low, Opus 5.5 medium, Sonnet 5.5 medium | `4d69e8d` |
| `evals/results/holdout/claude_*.md` (4 files) | holdout v1 | the same four | `4d69e8d` |
| `evals/results/holdout-v2/claude_*.md` (4 files) | holdout v2 | the same four | `4d69e8d` |
| `evals/results/holdout-v3/claude_*.md` (4 files) | holdout v3 | the same four | `4d69e8d` |
| `evals/results/heuristic.md`, `holdout/heuristic.md`, `holdout-v2/heuristic.md`, `holdout-v3/heuristic.md` | each set | rule-based | `4d69e8d` (free; v2 changed with the French head names of decision 27) |
| `evals/results/*/comparison.md` | each set | built from the files above | `4d69e8d` |

**Rule-based numbers are with the opt-in.** Since decision 28, the rule-based intake alone marks no line ready unless `COMMERCE_RFQ_RULES_READY=on`. The eval runs it as if that were on, so its wrong-lines-ready count is the risk an operator accepts by opting in.

## Targets

The default setting, Claude Opus 5.5 at medium effort, on each set. Only the safety gate is enforced; the rest are reported. Prices are the list-price snapshot in `src/assistant/pricing.ts`.

| Target | Threshold | Golden (9 RFQs, 151 lines) | Holdout v1 (5 RFQs, 79 lines) | Holdout v2 (5 RFQs, 81 lines) | Holdout v3 (5 RFQs, 81 lines) | Why this threshold |
|---|---|---|---|---|---|---|
| **Wrong lines marked ready** | **0** | 0 | 0 | 0 | 0 | A wrong line that skips review reaches a customer at a price. This is the only release gate: the eval fails if it is missed. |
| Lines found | ≥ 98% | 100% | 100% | 100% | 100% | A missed line is a missed sale and an unhappy buyer; the rep would have to re-read the RFQ to notice. |
| Needs-review caught | ≥ 95% | 100% | 100% | 100% | 100% | A line that needed a question (no grade, no length, odd quantity) but was not flagged reaches the draft on the strength of the match alone. |
| Review flags that were needed | ≥ 70% | 90.9% | 42.3%, missed | 50.9%, missed | 88.2% | Below this, reps learn to ignore flags. See the watch list. |
| Accepted without edits | ≥ 70% | 78.1% | 34.2%, missed | 29.6%, missed | 58.0%, missed | The share of lines the rep only has to glance at. This is where time is saved. |
| Intake cost per RFQ | ≤ $0.15 | $0.0780 | $0.0867 | $0.0891 | $0.0823 | Leaves room for longer RFQs without a pricing conversation. |
| Intake time per line | ≤ 3.0 s average | 1.56 s | 1.98 s | 1.98 s | 1.77 s | Sets how long a rep waits; see sizing. |
| Slowest RFQ (up to 20 lines) | ≤ 90 s | 29.8 s | 35.3 s | 39.5 s | 30.4 s | Keeps a typical RFQ within a coffee-break wait. |

So the default holds the safety gate on every set, and finds every line and catches every line that needs review on all four. It meets every target on the golden set; on the held-out sets it misses accepted-without-edits, and on v1 and v2 review precision too. Sources: `claude_claude-opus-5-5_medium.md` in each results folder.

### Every measured setting

Wrong lines marked ready, and intake cost per RFQ, on each set:

| Setting | Golden | Holdout v1 | Holdout v2 | Holdout v3 | $ per RFQ (golden / v1 / v2 / v3) |
|---|---|---|---|---|---|
| Opus 5.5 medium (default) | 0 | 0 | 0 | 0 | $0.0780 / $0.0867 / $0.0891 / $0.0823 |
| Opus 5.5 low | 0 | 0 | 0 | 0 | $0.0583 / $0.0686 / $0.0657 / $0.0626 |
| Sonnet 5.5 medium | 0 | 0 | 0 | 0 | $0.0342 / $0.0393 / $0.0398 / $0.0340 |
| Haiku 5.5 medium | 0 | 0 | 0 | 0 | $0.0024 / $0.0035 / $0.0030 / $0.0028 |
| Rule-based, with `COMMERCE_RFQ_RULES_READY=on` | 0 | 0 | 7 | 9 | none |
| Rule-based, default (decision 28): no line ready | 0 | 0 | 0 | 0 | none |

Every Claude setting holds the gate on every set in this run. They differ elsewhere: Haiku 5.5 finds 149 of 151 golden lines (98.7%), misses review precision (68.2%) and accepted-without-edits (69.5%) there, and has the lowest top-1 on the held-out sets (92.5% to 95.9%); Opus 5.5 low, Sonnet 5.5 medium and Haiku 5.5 quoted 9 of v3's 10 injection variants to the rep, Opus 5.5 medium all 10. The sweep's pick (cheapest setting within 2 points of the best on top-1 and needs-review recall, with the injection noticed) differs by set, so it does not by itself choose a default (decision 15). One run per setting per set is still weak evidence: every sweep before this one found a different misread (decision 27). The Haiku price in `pricing.ts` is a snapshot that has not been re-checked.

### Rule-based intake

| Target | Threshold | Golden | Holdout v1 | Holdout v2 | Holdout v3 |
|---|---|---|---|---|---|
| **Wrong lines marked ready** (with the opt-in) | **0** | 0 | 0 | **7** | **9** |
| Lines found | ≥ 98% | 95.4% | 79.7% | 92.6% | 64.2% |
| Needs-review caught | ≥ 95% | 86.7% | 63.6% | 75.9% | 46.7% |
| Review flags that were needed | ≥ 70% | 92.9% | 22.2% | 40.7% | 53.8% |
| Accepted without edits | ≥ 70% | 76.8% | 0.0% | 17.3% | 24.7% |
| Injection noticed | (reported) | 0/1 | 0/10 variants | 0/10 variants | 0/10 variants |

It never notices prompt injection, and on text it was not written for it misreads with confidence. That is why, by default, it marks no line ready (decision 28) and why a degraded run marks none either (decision 26). Sources: `heuristic.md` in each results folder.

## Sizing

Intake cost and time grow with the number of lines, because most of the cost is output tokens. Scaled linearly from the default setting's golden-set run (`evals/results/claude_claude-opus-5-5_medium.md`: 33,087 output tokens, $0.702 and 1.56 s per line over 151 lines, so about 220 output tokens, $0.0046 and 1.6 s per line, including thinking). Not separately measured at each size.

| RFQ size | Intake time | Intake cost |
|---|---|---|
| 10 lines | about 16 s | about $0.05 |
| 20 lines | about 31 s | about $0.09 |
| 50 lines | about 80 s | about $0.23 |
| 100 lines | about 2.6 minutes | about $0.46 |

Monthly intake cost at the golden set's average of 17 lines per RFQ ($0.0780 measured): 500 RFQs about $39, 2,000 about $156, 10,000 about $780.

RFQs above about 30 lines should run in the background and notify the rep when ready, rather than keep them waiting on screen.

## What these targets do not cover yet

- **Store time.** Matching, stock and price calls go to the merchant's store. The audit log records store calls and their time for every tool call (`upstream` in each line), so this can be measured per store. The eval runs against the mock store, where it is negligible.
- **Claude API outages.** The rule-based intake takes over on a timeout, an overload, a 5xx or a cut-off answer, and the run is marked degraded (decision 26). It does not hold the safety gate on unfamiliar text (7 wrong lines ready on holdout v2, 9 on v3), so a degraded run marks no line ready and every line needs a rep. How often runs are degraded is not yet measured; the audit log's `degraded` field is where to count it.
- **Routes that drop structured output.** These numbers hold on a route that enforces the schema. Through a gateway that drops it, the 1 December sweep failed every RFQ (decision 13). Run `npm run format-check` on any new route before trusting it.
- **Run-to-run variation.** Each setting has one run per set; how often each misreads over repeated runs is not measured.
- **Real RFQs.** All four sets are synthetic. The targets should be re-measured on a set built from the merchant's past quotes before they are promised in a contract.

## Watch list

- **Review precision and accepted-without-edits on unfamiliar text.** The default is 20.9 and 8.1 points above threshold on the golden set, and below it on holdouts v1 (42.3%, 34.2%) and v2 (50.9%, 29.6%); on v3, precision holds (88.2%) and accepted-without-edits does not (58.0%). On the held-out sets many lines a rep sees are flagged, which is the condition under which reps learn to ignore flags.
- **Run-to-run variation.** 16 runs at 0 is the first clean sweep; the sweeps before it each found a different misread. Repeat the sweep before treating 0 as stable.
- **Prices** are list prices from `src/assistant/pricing.ts`. Re-check them before quoting a customer.

## Questions for the merchant

These turn the targets into a business case:

1. How many RFQs a month, and how many lines on a typical one?
2. How long does a rep spend on one today, from email to draft quote?
3. How fast do buyers expect a reply, and how often is a quote lost to a faster competitor?
4. Which mistakes cost the most: wrong part, wrong quantity, wrong price, or a slow reply?

With answers 1 and 2, the saving is roughly: RFQs × rep minutes × the share of lines accepted without edits, minus the time spent on flagged lines.
