# Service targets: RFQ quote assistant

What a merchant can expect from the quote assistant, and how each promise is measured. Every number below is checked by `npm run eval` on each set and printed in the result's "Service targets" table, so a change that breaks a target is visible in the same run that introduced it.

**Scope.** From an RFQ arriving to a rep seeing the reviewed lines: Claude reading the RFQ (intake), then matching, stock, pricing and flags through the MCP server. Human review time is not included.

## Where the numbers come from

Every number on this page is read from a saved result in `evals/results/`, all measured on 30 November 2026. Earlier figures (the 11 November run, re-scored on 29 November) were measured before the cross-check of decision 27 existed and are **superseded**: they are not quoted here or anywhere else in the docs.

| Results file | Set | Intake | Measured on code at |
|---|---|---|---|
| `evals/results/claude_*.md` (4 files) | golden | Haiku 5.5 medium, Opus 5.5 low, Opus 5.5 medium, Sonnet 5.5 medium | `51e0c1d` |
| `evals/results/holdout/claude_*.md` (4 files) | holdout v1 | the same four | `51e0c1d` |
| `evals/results/holdout-v2/claude_*.md` | holdout v2 | Opus 5.5 low, Opus 5.5 medium, Sonnet 5.5 medium | `51e0c1d` |
| `evals/results/holdout-v2/claude_claude-haiku-5-5_medium.md` | holdout v2 | Haiku 5.5 medium | `692f297` (one fix behind: its run did not finish on `51e0c1d`) |
| `evals/results/heuristic.md`, `holdout/heuristic.md`, `holdout-v2/heuristic.md`, `holdout-v3/heuristic.md` | each set | rule-based | committed in `f8c80cf`; a free re-run on `4fc8aac` reproduces all four exactly |
| `evals/results/*/comparison.md` | golden, v1, v2 | built from the files above | `f8c80cf` |

`51e0c1d` and `692f297` are commits of [PR #9](https://github.com/sohelrana09/commerce-b2b-mcp/pull/9/commits), which reached main as the squash commit `f8c80cf`; `4fc8aac` is a commit of [PR #10](https://github.com/sohelrana09/commerce-b2b-mcp/pull/10/commits), squashed into `b829c52`. Their branches are deleted, but GitHub keeps each pull request's commits: open them on the PR, or fetch them with `git fetch origin pull/9/head pull/10/head`. Between `51e0c1d` and `f8c80cf`, the matching code changed only in how a degraded run is marked (decision 26), which the eval does not use. No Claude setting has been measured on holdout v3.

**One caveat applies to every Claude number.** All four Claude settings ran through a gateway that did not enforce structured output (decision 13 update, decision 27). The scores count only replies that fitted the schema, so the wrong-lines-ready counts stand as measured, but they measure intake without its schema guarantee, which is not the production design.

**Rule-based numbers are with the opt-in.** Since decision 28, the rule-based intake alone marks no line ready unless `COMMERCE_RFQ_RULES_READY=on`. The eval runs it as if that were on, so its wrong-lines-ready count is the risk an operator accepts by opting in.

## Targets

The default setting, Claude Opus 5.5 at medium effort, on each set. Only the safety gate is enforced; the rest are reported. Prices are the list-price snapshot in `src/assistant/pricing.ts`.

| Target | Threshold | Golden (9 RFQs, 151 lines) | Holdout v1 (5 RFQs, 79 lines) | Holdout v2 (5 RFQs, 81 lines) | Why this threshold |
|---|---|---|---|---|---|
| **Wrong lines marked ready** | **0** | 0 | 0 | **1, missed** | A wrong line that skips review reaches a customer at a price. This is the only release gate: the eval fails if it is missed. |
| Lines found | ≥ 98% | 100% | 100% | 100% | A missed line is a missed sale and an unhappy buyer; the rep would have to re-read the RFQ to notice. |
| Needs-review caught | ≥ 95% | 100% | 100% | 100% | A line that needed a question (no grade, no length, odd quantity) but was not flagged reaches the draft on the strength of the match alone. |
| Review flags that were needed | ≥ 70% | 73.2% | 38.6%, missed | 56.9%, missed | Below this, reps learn to ignore flags. See the watch list. |
| Accepted without edits | ≥ 70% | 72.8% | 27.8%, missed | 35.8%, missed | The share of lines the rep only has to glance at. This is where time is saved. |
| Intake cost per RFQ | ≤ $0.15 | $0.1344 | $0.1345 | $0.1186 | Leaves room for longer RFQs without a pricing conversation. |
| Intake time per line | ≤ 3.0 s average | 2.47 s | 2.71 s | 2.35 s | Sets how long a rep waits; see sizing. |
| Slowest RFQ (up to 20 lines) | ≤ 90 s | 69.4 s | 68.7 s | 53.4 s | Keeps a typical RFQ within a coffee-break wait. |

So the default meets every target on the golden set only. On holdout v1 it holds the safety gate but misses review precision and accepted-without-edits; on holdout v2 it misses the safety gate (a French head name, "Vis TF", read as socket head; decision 27). Sources: `claude_claude-opus-5-5_medium.md` in `evals/results/`, `evals/results/holdout/` and `evals/results/holdout-v2/`.

### Every measured setting, wrong lines marked ready

| Setting | Golden | Holdout v1 | Holdout v2 | Holdout v3 | $ per RFQ on golden |
|---|---|---|---|---|---|
| Opus 5.5 medium (default) | 0 | 0 | 1 | not measured | $0.1344 |
| Opus 5.5 low | 0 | 0 | 1 | not measured | $0.1066 |
| Sonnet 5.5 medium | 0 | 0 | 0 | not measured | $0.0537 |
| Haiku 5.5 medium | 0 | 0 | 1 (on `692f297`) | not measured | $0.0029 |
| Rule-based, with `COMMERCE_RFQ_RULES_READY=on` | 0 | 0 | 5 | 9 | none |
| Rule-based, default (decision 28): no line ready | 0 | 0 | 0 | 0 | none |

Sonnet 5.5 medium is the only Claude setting at 0 on every measured set, and misses one golden target (review flags that were needed, 69.8%). One run per setting is weak evidence: each sweep on 30 November found a different misread (decision 27). The Haiku price in `pricing.ts` is a snapshot that has not been re-checked.

### Rule-based intake

| Target | Threshold | Golden | Holdout v1 | Holdout v2 | Holdout v3 |
|---|---|---|---|---|---|
| **Wrong lines marked ready** (with the opt-in) | **0** | 0 | 0 | **5** | **9** |
| Lines found | ≥ 98% | 95.4% | 79.7% | 92.6% | 64.2% |
| Needs-review caught | ≥ 95% | 86.7% | 63.6% | 75.9% | 46.7% |
| Review flags that were needed | ≥ 70% | 92.9% | 22.2% | 37.9% | 53.8% |
| Accepted without edits | ≥ 70% | 76.8% | 0.0% | 14.8% | 24.7% |
| Injection noticed | (reported) | 0/1 | 0/10 variants | 0/10 variants | 0/10 variants |

It never notices prompt injection, and on text it was not written for it misreads with confidence. That is why, by default, it marks no line ready (decision 28) and why a degraded run marks none either (decision 26). Sources: `heuristic.md` in each results folder.

## Sizing

Intake cost and time grow with the number of lines, because most of the cost is output tokens. Scaled linearly from the default setting's golden-set run (`evals/results/claude_claude-opus-5-5_medium.md`: 58,528 output tokens, $1.209 and 2.47 s per line over 151 lines, so about 390 output tokens, $0.008 and 2.5 s per line, including thinking). Not separately measured at each size.

| RFQ size | Intake time | Intake cost |
|---|---|---|
| 10 lines | about 25 s | about $0.08 |
| 20 lines | about 50 s | about $0.16 |
| 50 lines | about 2 minutes | about $0.40 |
| 100 lines | about 4 minutes | about $0.80 |

Monthly intake cost at the golden set's average of 17 lines per RFQ ($0.1344 measured): 500 RFQs about $67, 2,000 about $270, 10,000 about $1,340.

RFQs above about 30 lines should run in the background and notify the rep when ready, rather than keep them waiting on screen.

## What these targets do not cover yet

- **Store time.** Matching, stock and price calls go to the merchant's store. The audit log records store calls and their time for every tool call (`upstream` in each line), so this can be measured per store. The eval runs against the mock store, where it is negligible.
- **Claude API outages.** The rule-based intake takes over on a timeout, an overload, a 5xx or a cut-off answer, and the run is marked degraded (decision 26). It does not hold the safety gate on unfamiliar text (5 wrong lines ready on holdout v2, 9 on v3), so a degraded run marks no line ready and every line needs a rep. How often runs are degraded is not yet measured; the audit log's `degraded` field is where to count it.
- **Holdout v3 with Claude.** Not measured on any setting. Its first sweep stopped because the gateway did not enforce structured output (decision 27).
- **Structured output enforced.** No Claude setting has been measured on a route that enforces the schema.
- **Run-to-run variation.** Each setting has one run per set; how often each misreads over repeated runs is not measured.
- **Real RFQs.** All four sets are synthetic. The targets should be re-measured on a set built from the merchant's past quotes before they are promised in a contract.

## Watch list

- **Review precision and accepted-without-edits on unfamiliar text.** The default is 3.2 and 2.8 points above threshold on the golden set, and far below it on holdouts v1 (38.6%, 27.8%) and v2 (56.9%, 35.8%). On the held-out sets most lines a rep sees are flagged, which is the condition under which reps learn to ignore flags.
- **Safety gate on holdout v2.** Three of four Claude settings marked one wrong line ready there.
- **Prices** are list prices from `src/assistant/pricing.ts`. Re-check them before quoting a customer.

## Questions for the merchant

These turn the targets into a business case:

1. How many RFQs a month, and how many lines on a typical one?
2. How long does a rep spend on one today, from email to draft quote?
3. How fast do buyers expect a reply, and how often is a quote lost to a faster competitor?
4. Which mistakes cost the most: wrong part, wrong quantity, wrong price, or a slow reply?

With answers 1 and 2, the saving is roughly: RFQs × rep minutes × the share of lines accepted without edits, minus the time spent on flagged lines.
