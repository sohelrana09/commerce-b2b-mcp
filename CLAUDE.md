# commerce-b2b-mcp

MCP server for Adobe Commerce B2B (company users, negotiable quotes) plus an RFQ quote assistant that turns a customer RFQ into a reviewed draft quote. TypeScript, Node 20+, ESM.

## Commands

| Command | What it does | Cost |
|---|---|---|
| `npm test` | Vitest suite, including the golden-set safety gate | Free |
| `npm run typecheck` | `tsc --noEmit` | Free |
| `npm run build` | Compile to `dist/` | Free |
| `npm run dev` | Run the server from source (stdio, mock store) | Free |
| `npm run eval` | Golden-set eval with the rule-based intake | Free |
| `npm run eval -- --compare` | Rebuild `evals/results/comparison.md` from saved results | Free |
| `npm run eval -- --set holdout` | Held-out v1 (`--set holdout-v2` / `holdout-v3` for v2 / v3; `--set all`: every set, reported separately) | Free; paid with `--extractor claude` |
| `npm run eval -- --rescore` | Re-score saved Claude runs against current labels | Free |
| `npm run eval -- --extractor claude` | Golden-set eval with Claude intake | **Paid API calls** |
| `npm run eval -- --sweep ...` | Several Claude settings in parallel | **Paid, several times over** |
| `npm run cache-check -- --model <id>` | Two small intake requests; prints whether the system prompt is cached (ADR 15) | **Paid** (fractions of a cent on Haiku) |
| `npm run format-check -- --model <id>` | Two small requests; prints whether structured output is enforced on the way to the model (ADR 13) | **Paid** (fractions of a cent on Haiku) |
| `rfq-quote review <file>` | Defaults to Claude intake; pass `--extractor heuristic` for free | **Paid by default** |

Before finishing any change: `npm run typecheck && npm test`. CI runs both on Node 20, 22, 24 and 26.

## Layout

- `src/index.ts`: entry point; picks stdio or HTTP from `COMMERCE_TRANSPORT`.
- `src/config.ts`: every `COMMERCE_*` setting is parsed and validated here. Add new settings here, not with ad-hoc `process.env` reads.
- `src/server.ts`, `src/tools/`: MCP tools. Each tool is declared with `defineTool` in `src/tools/define.ts`, which audits, traces and maps errors for it.
- `src/backend/`: `mock/` (in-memory store and fixtures) and `paas/` (GraphQL client for a real store, acting as one company user).
- `src/http/`: Streamable HTTP transport, OAuth provider, sign-in page, session handling; `web.ts` is the RFQ review page at `/rfq` (ADR 24), `throttle.ts` the shared sign-in lockout.
- `src/inbox/`: `rfq-inbox`, which reviews RFQ emails from an IMAP mailbox into the review page's queue (ADR 25). It never drafts.
- `src/audit.ts`, `src/trace.ts`: audit log and per-call tracing.
- `src/assistant/`: the RFQ quote assistant (intake extractors, pipeline, CLI, corrections, eval, pricing); `summary.ts` runs it inside the server, `reviews.ts` stores saved reviews.
- `evals/golden/`: synthetic golden set. `evals/holdout/`: held-out v1, used to fix bugs on 29 Nov, so now a regression set. `evals/holdout-v2/`: held-out v2, partly used since 30 Nov (a matching bug was found through it). `evals/holdout-v3/`: the clean held-out set; never tune against v2 or v3. `evals/results/` (and `results/holdout/`): committed Markdown summaries (JSON is ignored).
- `docs/decisions.md`: architecture decisions (ADRs). `docs/service-targets.md`, `docs/data-handling.md`: what the assistant promises and how it handles data.

## Rules

These protect real customer data and the merchant's store. They are not style preferences.

- **Caller-scoped access only.** Every store call acts as one signed-in company user (ADR 1). Never add an admin token or an integration token, not even for a script or a test.
- **Credentials stay in ignored files** (store, Anthropic and mailbox credentials alike): `.env`, `.env.*` (except `.env.example`), `.mcp.json`, `scripts/`. Never print, log or commit a token, password or API key. Any audit field whose key contains token, secret, password or authorization must stay redacted.
- **No client names, store URLs or customer data in committed files.** Test data is synthetic (Harbour Marine Engineering in the mock store). Before committing, check the staged diff for anything that names a real merchant or a real person.
- **No paid API runs without the person's go-ahead**: that covers `--extractor claude`, `--sweep` and `rfq-quote review` without `--extractor heuristic`. Say what will run and the rough cost first (about $0.08 per RFQ, $0.70 per golden-set run at Opus 5.5 medium, and about $4.45 for the four-setting sweep on every set, measured 2 Dec; see `docs/service-targets.md`).
- **The safety gate stays at zero.** "Wrong lines marked ready" must be 0 on every set; tests and CI enforce it on the golden set and holdout v1. Holdouts v2 and v3 are not gated yet: the rule-based intake marks 7 and 9 wrong lines ready there (their READMEs). Never loosen a flag rule or a threshold in `src/assistant/eval/targets.ts` to make a run pass. If a change moves another target, update `docs/service-targets.md` in the same change.
- **The golden set is synthetic.** Never copy a real RFQ or a rep correction into `evals/golden/` without the anonymising steps in `docs/data-handling.md`.
- **Intake has no tools.** The model reads the RFQ and returns structured fields; it never searches, prices or writes (ADR 13). Keep it that way.
- **stdout is the MCP protocol channel** in stdio mode. Diagnostics go to stderr.

## Conventions

- Errors reach the client as `ToolError` (`src/errors.ts`) with a plain-language message and a retryable flag (ADR 5); never leak raw GraphQL errors or stack traces.
- A new tool needs: a zod input schema with descriptions, a test in `test/tools.test.ts` against the mock store, and, if it writes, the propose-then-approve confirmation token used by the quote tools (ADR 2).
- A significant design choice gets an ADR in `docs/decisions.md` (context, decision, consequences).
- Prices in `src/assistant/pricing.ts` are a list-price snapshot; when you change them, re-run `--compare` and update `docs/service-targets.md`.
- Commit messages: imperative subject, a body that says why. One logical change per commit.
