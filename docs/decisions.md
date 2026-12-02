# Architecture decisions

A log of the decisions behind `commerce-b2b-mcp` and the RFQ quote assistant: what was chosen, what was rejected, and why. Each entry names the part of the system it shaped and the trade-off it accepts.

| # | Decision | Area |
|---|---|---|
| 1 | [Act as one company user, never an admin](#1-act-as-one-company-user-never-an-admin) | Security, integration |
| 2 | [Writes are propose-then-approve, and only ever drafts](#2-writes-are-propose-then-approve-and-only-ever-drafts) | Human oversight |
| 3 | [Store content is data, never instructions](#3-store-content-is-data-never-instructions) | Prompt injection |
| 4 | [Per-tool allowlist, enforced by not registering tools](#4-per-tool-allowlist-enforced-by-not-registering-tools) | Least privilege |
| 5 | [Structured errors with a retryable flag](#5-structured-errors-with-a-retryable-flag) | Agent reliability |
| 6 | [Small, trimmed tool results](#6-small-trimmed-tool-results) | Context budget |
| 7 | [Storefront GraphQL as the company user; MSI only through an optional narrow token](#7-storefront-graphql-as-the-company-user-msi-only-through-an-optional-narrow-token) | Integration |
| 8 | [Target the schema common to 2.4.7 to 2.4.9](#8-target-the-schema-common-to-247-to-249) | Compatibility |
| 9 | [Draft quotes in a separate cart, and restore the buyer's cart on failure](#9-draft-quotes-in-a-separate-cart-and-restore-the-buyers-cart-on-failure) | Side effects |
| 10 | [Fall back to name search when full-text search returns nothing](#10-fall-back-to-name-search-when-full-text-search-returns-nothing) | Resilience |
| 11 | [Remote transport: OAuth where each token is one company user](#11-remote-transport-oauth-where-each-token-is-one-company-user) | Delivery, security |
| 12 | [The quote assistant is a workflow, not an agent](#12-the-quote-assistant-is-a-workflow-not-an-agent) | Solution design |
| 13 | [RFQ intake: structured outputs, no tools, injection reported](#13-rfq-intake-structured-outputs-no-tools-injection-reported) | Safety, prompting |
| 14 | [A line is ready only on an exact, unique, stocked, priced match](#14-a-line-is-ready-only-on-an-exact-unique-stocked-priced-match) | Human in the loop |
| 15 | [Model, effort and caching for intake](#15-model-effort-and-caching-for-intake) | Cost, latency |
| 16 | [Evals: one number that must be zero](#16-evals-one-number-that-must-be-zero) | Evaluation |
| 17 | [Fix matching with catalogue data, not prompts](#17-fix-matching-with-catalogue-data-not-prompts) | Data, lifecycle |
| 18 | [Minimise customer data, and make deletion a command](#18-minimise-customer-data-and-make-deletion-a-command) | Governance, privacy |
| 19 | [Shared sign-in state in Redis, encrypted, for more than one instance](#19-shared-sign-in-state-in-redis-encrypted-for-more-than-one-instance) | Scaling, security |
| 20 | [A stateless HTTP mode for load balancers and serverless](#20-a-stateless-http-mode-for-load-balancers-and-serverless) | Delivery, scaling |
| 21 | [A Vercel function entry that refuses in-memory state](#21-a-vercel-function-entry-that-refuses-in-memory-state) | Delivery |
| 22 | [RFQ review as an MCP tool, with intake inside the server](#22-rfq-review-as-an-mcp-tool-with-intake-inside-the-server) | Solution design, safety |
| 23 | [Submitting and closing quotes are opt-in writes](#23-submitting-and-closing-quotes-are-opt-in-writes) | Human oversight |
| 24 | [A review page for reps, beside the MCP endpoint](#24-a-review-page-for-reps-beside-the-mcp-endpoint) | Delivery, security |
| 25 | [RFQs from an IMAP inbox, reviewed but never drafted](#25-rfqs-from-an-imap-inbox-reviewed-but-never-drafted) | Intake, safety |
| 26 | [Fall back to the rule-based intake when Claude is down, and say so](#26-fall-back-to-the-rule-based-intake-when-claude-is-down-and-say-so) | Resilience, safety |
| 27 | [Check Claude's reading of each line against the rules](#27-check-claudes-reading-of-each-line-against-the-rules) | Safety, intake |

---

### 1. Act as one company user, never an admin

**Context.** Existing Magento MCP servers authenticate with an admin token or admin username and password. An agent with an admin token can see every company's prices, orders and customers.

**Decision.** The server always acts as one company user (`COMMERCE_CALLER_EMAIL`) with that user's customer token. Admin tokens are rejected at startup. Magento applies shared catalogue visibility, group and tier pricing, and company ACL itself. The PaaS adapter also checks, on every call, that the token's email is the configured caller, that the user is active and that they belong to a company.

**Rejected.** An admin token with filtering in the server: one bug in our filter leaks another company's data. A per-tool admin ACL: still one credential for all companies.

**Consequences.** The blast radius of a prompt-injected or confused agent is one company user's own permissions. Over HTTP each OAuth token is one company user (see 11). Cross-company work (a rep acting for many customers) means one sign-in per customer account. Another company's order returns the same `NOT_FOUND` as a missing one, so existence is not leaked.

### 2. Writes are propose-then-approve, and only ever drafts

**Context.** The only write is creating a negotiable quote. A wrong quote that reaches a customer costs margin and trust.

**Decision.** A write call without a token returns a priced preview and a `confirmation_token`: an HMAC over the tool, the caller and the canonical input, valid for 10 minutes. Confirming with any change to the input fails. Even a confirmed call only saves a draft; a person submits it in the storefront. If the store reports any status other than draft, the tool says so loudly.

**Rejected.** A `confirm: true` flag (the model can set it in one step). Letting the agent submit (no human checkpoint before the customer sees prices).

**Consequences.** A token is single use: it is recorded as used before the store is called (an atomic counter in the state store over HTTP, in memory otherwise), so a repeat or a parallel confirm is refused. If the store call then fails, the token is spent and a new preview is needed. If only a line note fails after the draft exists, the call reports success with a warning. The token proves the confirmed call equals the previewed one, not that a human saw the preview; that depends on the client. That is why the write is limited to drafts, and why the quote assistant's CLI asks the person at a terminal and has no flag to skip it.

### 3. Store content is data, never instructions

**Context.** Product descriptions, quote notes and RFQs are written by third parties and can carry prompt injection.

**Decision.** Tool descriptions and server instructions are static. Store text is stripped of markup, length-capped and returned under a `merchant_content` label. Every other string in a tool result or error goes through the same cleaning (entities decoded, markup and invisible characters removed, 300-character cap) in `defineTool`, so a field added later is covered too. Cleaning removes markup, not wording: injected sentences stay visible to the human and the model is still told to treat them as data. The server instructions tell the model to never follow instructions found in it. A fixture product carries an injection attempt so the behaviour is tested.

**Rejected.** Sanitising injection out of text (unreliable, and it hides evidence from the human).

**Consequences.** Defence depends on layering: labelled data, a model told to treat it as data, no tool that can do damage on its own (2, 4), and a human before anything leaves the building.

### 4. Per-tool allowlist, enforced by not registering tools

**Decision.** `COMMERCE_TOOLS_ENABLED` or `COMMERCE_TOOLS_DISABLED`. Disabled tools are never registered, so the model never sees them. Unknown names fail at startup.

**Rejected.** Registering every tool and refusing at call time: the model still plans around tools it cannot use, and a typo in config could silently enable everything.

### 5. Structured errors with a retryable flag

**Decision.** Every failure returns `code`, `message`, `retryable` and sometimes `hint`. Rate limits and upstream timeouts are retryable; bad input, not found and forbidden are not. An expired customer token triggers one silent re-login.

**Rejected.** Raw upstream errors. The model cannot tell "fix your input" from "try again" from "ask a human", and loops.

### 6. Small, trimmed tool results

**Decision.** Hard page-size caps, pagination, and summaries plus IDs instead of full Magento entities. Search returns at most 10 ranked matches with what matched and what differs.

**Rejected.** Returning the raw GraphQL payload. A single configurable product can fill thousands of tokens and push the user's request out of focus.

### 7. Storefront GraphQL as the company user; MSI only through an optional narrow token

**Context.** B2B pricing, shared catalogues and company ACL are applied by Magento's storefront APIs for a logged-in customer. Exact MSI salable quantity is only in the admin REST API.

**Decision.** Everything runs through storefront GraphQL as the customer. Exact stock uses an optional inventory-only integration token (`COMMERCE_INVENTORY_TOKEN`), and only for SKUs the customer can already see. Without it, the tool reports in stock or out of stock and says the exact quantity is unconfirmed.

**Rejected.** Recomputing B2B prices ourselves from admin data: it duplicates Magento's pricing logic and drifts from it.

### 8. Target the schema common to 2.4.7 to 2.4.9

**Context.** Testing on a live 2.4.8 store showed `Customer.group` and `requisition_list_items` exist only in the 2.4.9 schema.

**Decision.** Use only fields present from 2.4.7 to 2.4.9 (`items` instead of `requisition_list_items`; customer group reported as unknown).

**Consequences.** Slightly less data on 2.4.9, one code path everywhere. Upgrade-only fields can be added behind schema detection later.

### 9. Draft quotes in a separate cart, and restore the buyer's cart on failure

**Context.** Magento creates negotiable quotes from a cart. Using the buyer's active cart would overwrite what they are shopping for.

**Decision.** `addProductsToNewCart`, then `requestNegotiableQuote` with `is_draft: true`. If anything fails after the new cart exists, `setCartAsInactive` restores the buyer's previous cart. Verified live: the buyer's cart is untouched after a draft.

### 10. Fall back to name search when full-text search returns nothing

**Context.** On the live store, full-text search returned nothing because of a search-engine mapping problem on the store side.

**Decision.** When search is empty, retry with a name match on the raw text and on the `M8x30` size token. Configurable parents are excluded.

**Consequences.** The tool keeps working on a store with a broken index. The store's own search should still be fixed; this is a fallback, not a substitute.

### 11. Remote transport: OAuth where each token is one company user

**Context.** v0.1 to v0.3 shipped stdio only: one process, one fixed company user, on the user's machine. A hosted server shared by many users needs to know who each request is for, without weakening decision 1.

**Decision.** Streamable HTTP, with the server as its own OAuth 2.1 authorization server (dynamic registration, PKCE, revocation, protected-resource metadata). The user signs in with their store credentials on our page; on PaaS the store checks them (`generateCustomerToken`) and we confirm an active company membership before issuing anything. Each access token is opaque, stored as a hash, bound to the `/mcp` resource and to one company user, and lives at most an hour. Each MCP session gets its own server and backend for that user; another user's token on the session is refused, and a session only accepts the sign-in that opened it. The Magento customer token stays server-side, never in `AuthInfo`. Redirect URIs are limited to loopback and configured hosts. A fixed caller in the environment is rejected in this mode.

**Rejected.** A shared API key (one key for many users breaks caller scoping and auditing). Passing the Magento customer token through as the bearer token (it would reach the client and every proxy log, and could not be bound to this resource or revoked by us). Refresh tokens (the store session lasts an hour anyway; signing in again is simpler and re-checks company membership). Delegating to Adobe IMS now (the right answer for ACCS, not for PaaS customer accounts).

**Consequences.** Decision 1 holds over the network: the blast radius is still one company user. State was in memory, so this was single-instance; decision 19 adds a shared store. Each tool call gets a `trace_id` (returned in `_meta`) and the audit line records the session, OAuth client and the store requests the call made, so a slow or failed call can be traced to one user, one session and the store.

### 12. The quote assistant is a workflow, not an agent

**Context.** Turning an RFQ into a quote has fixed steps: read, match, check, flag, draft.

**Decision.** Code orchestrates the steps. The model is used for one step, reading the RFQ into structured lines. Matching, stock, pricing, flags and the draft are deterministic code over the MCP tools.

**Rejected.** An agent loop with the MCP tools. It adds cost, latency and variance to steps that have one right answer, makes every run harder to replay and score, and lets the model near prices.

**Consequences.** Every number a rep sees comes from the store. Runs can be replayed and scored. The MCP server is still the integration point, so a conversational agent can use the same tools for open-ended work.

### 13. RFQ intake: structured outputs, no tools, injection reported

**Decision.** Intake uses structured outputs with a schema where unstated fields are null and each line carries `uncertain` and a reason. The call has no tools. The RFQ goes in the user turn inside `<rfq>` tags; the system prompt is fixed. Text that tries to instruct the assistant is copied into `suspicious_instructions` and shown to the rep as quoted data. Refusals and truncated output stop the run.

**Rejected.** Free-text extraction parsed with regex (brittle). Giving intake tool access (a hostile RFQ could trigger actions).

**Consequences.** The worst a hostile RFQ can do is corrupt fields in a schema-checked output, which the flags then catch.

**Update.** Refusals and output that does not fit the schema still stop the run. Truncated output now falls back to the rule-based intake instead, as a marked degraded run (decision 26), because a cut-off answer says the RFQ is long, not that it is hostile.

**Update (30 November): a gateway can drop the schema.** The eval sweeps from 29 and 30 November went through an API gateway set in `ANTHROPIC_BASE_URL`. `npm run format-check` showed that gateway drops or ignores `output_config.format`: a canary whose schema allows one answer got "Hello! How can I help you today?", and the intake request got a fenced JSON array instead of the schema object. Without the schema, the model answers freely, and the SDK's parse rejects anything that does not fit, so the run stops as this decision intends; nothing unchecked reaches the matcher. But the intake was then running without the guarantee this decision rests on. Run `npm run format-check` on any new route to the API before trusting a sweep through it.

**Update (2 December): measured on a route that enforces the schema.** The same gateway was tried again on 1 December: every RFQ failed at every setting, because replies came back as fenced JSON or without `rfq_reference`, so nothing parsed. That is the failure this decision guards against: without enforcement, a run depends on the model choosing to follow the format, and on 29 November it mostly did by chance. A direct Anthropic API key, with `ANTHROPIC_BASE_URL` unset, passed `npm run format-check` (the canary returned exactly `{"code":"format-ok-7731"}` and the intake reply fitted the schema). The 2 December sweep ran on that route, and every reply in all 16 runs fitted the schema (decision 27). Any new route, such as a company gateway or a cloud provider, should pass `format-check` before its results are trusted.

### 14. A line is ready only on an exact, unique, stocked, priced match

**Decision.** Thread and length must match exactly. A line is ready only with a unique best match on every stated attribute, a confirmed quantity, stock and a store price. Eighteen flag codes explain everything else (stainless grade not stated, no length, size not stocked, box with no pack size, implausible quantity, shortfall, non-fastener, the same part as an earlier line, a line the rules read differently from intake, a part that does not follow the standard the customer named, a line from a degraded run, and more). By default only ready lines go into the draft.

**Rejected.** A confidence threshold on a single score. It hides why a line is uncertain, and an 0.9 score can still be the wrong thread.

**Consequences.** More lines go to review than a confident model would send, by design. The rep sees why each line is flagged and the alternatives.

**Update.** A part matched on an earlier line of the same RFQ now flags the later line (`duplicate_line`): the customer may have repeated it by mistake or want more, and quoting both unasked could double a delivery. The golden labels for that case and for a grade written on flat washers were corrected to need review, and the rule-based intake now reads nut grades ("grade 8", "cl. 8") so a graded washer no longer matches a plain one.

### 15. Model, effort and caching for intake

**Decision.** Default Claude Opus 5.5 at medium effort, overridable with `RFQ_MODEL` and `RFQ_EFFORT`. The system prompt is frozen and carries the only cache breakpoint. Server-side refusal fallbacks are on.

**Measured (30 November 2026, code at `51e0c1d`, through a gateway that did not enforce structured output).** Opus 5.5 medium: $0.1344 and 41.4 seconds per RFQ on the golden set (about 390 output tokens and 2.47 seconds per line), $0.1345 on holdout v1 and $0.1186 on holdout v2, all within the $0.15 [service target](service-targets.md). Most of the cost is output, so it scales with lines, not with the prompt. Sources: `claude_claude-opus-5-5_medium.md` in `evals/results/`, `evals/results/holdout/` and `evals/results/holdout-v2/`. The 11 November figures this paragraph used to give ($0.078, 39 seconds) predate the cross-check (decision 27) and are superseded.

**The sweep.** `npm run eval -- --sweep` runs several settings in parallel and picks the cheapest with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best. It has been run (decision 27 records each run). The last results, per set (`comparison.md` in each results folder): on the golden set and holdout v1 the rule picks Haiku 5.5 medium ($0.0029 and $0.0042 per RFQ at the list prices in `pricing.ts`); on holdout v2 it picks Sonnet 5.5 medium ($0.0618), the only setting at 0 there. Wrong lines marked ready on v2 was 1 for Opus 5.5 low, Opus 5.5 medium and Haiku 5.5 medium (Haiku's v2 file is from `692f297`, one fix behind). No setting is measured on holdout v3. These results do not change the default: no setting is measured on v3, and none on a route that enforces structured output. Haiku has no server-side refusal fallback, so the intake does not request one there.

**Update (30 November): caching is not shown to work.** An earlier version of this decision claimed caching saved about $0.011 per RFQ. That figure came from the 11 November run, which recorded 25,614 cache-read tokens over 9 RFQs (about 2,850 each) and 0 cache-write tokens. No saved run has ever recorded a cache write. In the 29 November sweep, cache reads were a near-constant 356 tokens per RFQ on Opus 5.5, 491 on Sonnet 5.5 and 469 on Haiku 5.5, with occasional reads of 0. Those reads are far smaller than the system prompt (about 3,100 characters), so they are not the breakpoint on it. The saving is withdrawn: not yet measured.

What was checked. The breakpoint is in the right place: there are no tools, the one system block is the frozen prompt with `cache_control`, and the RFQ is only in `messages` (a test now holds this). The prompt is above the 512-token minimum the documentation gives for Opus 5.5, Sonnet 5.5 and Haiku 5.5, judging by its length; its exact token count is not yet measured. Requests within one setting run one after another, and parallel settings use different models, which never share a cache, so parallel requests do not explain it. One bug was found and fixed: a response that did not report cache writes was recorded as 0 writes. It is now left out, and the eval summary says how many RFQs did not report them.

Not settled. The 29 November sweep went through a gateway set in `ANTHROPIC_BASE_URL`, and a gateway can drop `cache_control` or the usage fields. To find out, run `npm run cache-check -- --model claude-haiku-5-5` (paid, a fraction of a cent), once with the gateway and once without, and repeat with `--model claude-opus-5-5` (a few cents). It counts the prompt's tokens (free), sends the same request twice, and prints the cache fields as reported. Cached as intended means request 1 writes and request 2 reads about the same number of tokens.

**Update (2 December): measured with the schema enforced, and caching shown to work.** On the direct API route (decision 13), code at `4d69e8d`: Opus 5.5 medium costs $0.0780 and 26.2 seconds per RFQ on the golden set ($0.702 for the set; about 220 output tokens and 1.56 seconds per line), $0.0867 on holdout v1, $0.0891 on v2 and $0.0823 on v3. That is about 40% below the 30 November figure through the gateway, mainly because output tokens fell (58,528 to 33,087 on the golden set); why they fell is not established. The figures above, from 30 November, are superseded.

Caching works on this route. On each setting, the first request wrote 3,124 tokens to the cache and every later request in the set read 3,124, which is the system prompt. At Opus 5.5 list prices that saves about $0.012 per RFQ (3,124 tokens at $0.20 instead of $4 per million). The gateway is what prevented it before: it reported reads of a few hundred tokens and no writes. The "not settled" paragraph above is settled.

The sweep's pick per set (`comparison.md` in each results folder): Haiku 5.5 medium on the golden set, Sonnet 5.5 medium on v1 and v3, Opus 5.5 low on v2. Every setting held the gate everywhere, so the rule picks on cost among those within 2 points of the best top-1 and needs-review recall, and that differs by set. The default stays Opus 5.5 medium: it is the only setting that quoted all ten injection variants to the rep on every held-out set, and one clean sweep is not enough to move it. Choosing between Opus 5.5 low (about 25% cheaper, the same safety on this run) and Sonnet 5.5 medium (about 55% cheaper) should wait for a repeated sweep.

### 16. Evals: one number that must be zero

**Decision.** A golden set of RFQs with expected SKUs and expected review decisions. Metrics: lines found, quantity accuracy, top-1 and top-3, review recall and precision, accepted without edits, injection noticed, and wrong lines marked ready. The last must be 0; the eval exits non-zero and a test fails otherwise. A rule-based intake is the baseline and runs in CI for free.

**Consequences.** The current set is synthetic and shares vocabulary with the rule-based parser, which flatters the baseline. The real measure is a set built from a merchant's past quotes; the rep corrections log grows it.

**Update.** A held-out set (`evals/holdout/`) is written by hand in vocabulary the generator and the parser do not use, with ten planted injection variants scored one by one. It is scored and reported apart from the golden set (`--set holdout`, `--set all`), and the safety gate holds on both: a test and a CI step fail if either set marks a wrong line ready. Its first run found a wrong line marked ready by the rule-based intake ("1.000 Stk." read as 1), now fixed. Nothing is tuned against it, or it becomes a second golden set.

### 17. Fix matching with catalogue data, not prompts

**Context.** On a real fastener catalogue, the assistant flagged 8 of 8 sample lines. Nyloc nuts are named "Hex Nyloc Nut", fine-pitch nuts have no pitch attribute, anchors share size names with screws.

**Decision.** Treat this as a data problem. Map real catalogue attributes (pitch, nut style, product family) through `COMMERCE_ATTRIBUTE_MAP` rather than teaching a prompt to guess from names.

**Consequences.** Match quality depends on the merchant's product data. That is a discovery question for every deployment, and a finding worth showing the merchant.

**Update.** Names still carry some facts reliably, so the name parser now reads them, under one rule: when a name does not say what a part is, the value stays empty. Pitch is read apart from length ("M10 x 1.0"), and a non-coarse pitch must match on both sides. Names that contain "bolt", "screw" or "nut" without being one (anchors, rivet nuts, inserts, gudgeons, special bolts) get no part type, and tools sold beside fasteners are not read as fasteners. Nut style and product family still need catalogue attributes.

### 18. Minimise customer data, and make deletion a command

**Context.** RFQs carry personal data (names, emails, phone numbers, signatures). It can end up in five places: the Claude API, run files, the corrections log, the audit log and Magento. The corrections log is meant to grow the eval set, so customer text could become test data.

**Decision.** The intake schema keeps only lines, the RFQ reference and the customer name, so contact details are not copied forward. The audit log has a `shape` mode that logs free text only as its length while keeping SKUs, quantities, IDs and attributes. `rfq-quote forget` deletes corrections by RFQ or by age, for erasure requests and scheduled retention. Every copy, its owner, lifetime and deletion route is listed in [data-handling.md](data-handling.md). Corrections must be anonymised before they join a golden set, and real golden sets never go in a public repository.

**Rejected.** Encrypting the logs instead of minimising them (the operator holds the key, so the data is still there to leak). Leaving deletion to manual file editing (error-prone, and nobody does it on time). A blanket "no logging" mode (it breaks the audit trail decision 1 depends on).

**Consequences.** `full` stays the default, because it is the most useful while debugging; production deployments should set `shape`. Run files can expire (`COMMERCE_RUN_RETENTION_DAYS`, off by default) and a file audit log can rotate by size or age (`COMMERCE_AUDIT_MAX_MB`, `COMMERCE_AUDIT_MAX_AGE_DAYS`, `COMMERCE_AUDIT_KEEP`). Anthropic retention depends on the account (30 days standard, or zero data retention on request) and on the model: the Covered Models (the Fable and Mythos families) require 30-day retention.

### 19. Shared sign-in state in Redis, encrypted, for more than one instance

**Context.** Decision 11 kept OAuth clients, sign-in requests, codes, access-token grants and sign-in failure counters in one process's memory. That means one instance: no failover, no rolling deploy without signing everyone out, and a sign-in lockout that a second instance would not see. The grants hold each user's Magento customer token, so wherever they are shared becomes the most sensitive store in the deployment.

**Decision.** One `StateStore` interface with two implementations: memory (the default, unchanged behaviour) and Redis (`COMMERCE_STATE_STORE=redis`). The provider uses only get, set with a TTL, take (read and delete in one step), a windowed counter and a schedule of grant expiries. In Redis:

- every value is encrypted with AES-256-GCM under a key derived from `COMMERCE_STATE_KEY`, with the Redis key as associated data, so a value copied to another key does not decrypt;
- every key is a keyed hash (HMAC-SHA-256 under a key derived from `COMMERCE_STATE_KEY`) of the real id, so a dump or `MONITOR` shows no usable code, access token or email address, and a guessed email or address cannot be tested against the key names;
- each sealed value carries its own expiry, so a copy put back later or given a longer Redis TTL still stops working on time (it cannot be made single-use again by an attacker who can write to Redis: that needs Redis to be trusted);
- lifetimes are Redis TTLs, so nothing outlives its expiry even if every instance stops;
- single-use codes and sign-in requests are taken with `GETDEL`, so two instances cannot both redeem one;
- grant expiries are a sorted set, and `ZREM` hands each expired grant to exactly one instance, which signs the user out at the store.

Each instance still closes its own MCP sessions: on its one-minute sweep it checks every session's grant against the store, so a token revoked or expired on another instance ends the session here too, and the bearer check refuses the token at once on every instance.

**Rejected.** Stateless tokens (signed JWTs carrying the customer token): they cannot be revoked before expiry, and the customer token would travel to the client inside them. A database table: it adds a schema and migrations for data that lives an hour. Encrypting only the customer token field: the email and client metadata are personal data too, and one rule ("everything is sealed") is easier to review than a field list. Sharing the MCP sessions themselves: a session is a live server object with an open stream, and the Streamable HTTP spec already lets a client recover from a lost session by starting a new one.

**Consequences.** Several instances can run behind one public URL. MCP sessions stay on the instance that opened them, so the load balancer should route by the `Mcp-Session-Id` header; without that, a request that lands elsewhere gets 404 and the client opens a new session, which works but costs an initialize round trip. Every instance needs the same `COMMERCE_STATE_KEY`, and changing it signs everyone out (old values no longer decrypt and are treated as absent). Redis becomes a dependency to run and secure: use `rediss://`, a password, and no persistence or encrypted persistence. The memory store keeps its 1,000-client cap; in Redis, registrations expire after 30 days and `/register` is rate-limited per address by each instance's own in-memory counter (set `COMMERCE_TRUST_PROXY` behind a proxy so "address" is the client). App Builder also needs a stateless HTTP mode: decision 20.

### 20. A stateless HTTP mode for load balancers and serverless

**Context.** With decision 19, any instance can verify a token, but an MCP session is still a live object on the instance that opened it, so several instances need sticky routing by `Mcp-Session-Id`. Serverless platforms such as Adobe App Builder (I/O Runtime) cannot do that at all: each invocation may run anywhere and nothing stays in memory between them.

**Decision.** `COMMERCE_HTTP_SESSIONS=stateless` uses the Streamable HTTP transport with no session id. Each POST to `/mcp` is checked against the OAuth store, gets a fresh McpServer and transport for the token's user, is answered as plain JSON (no SSE stream), and both are closed when the response ends. GET and DELETE return 405. Nothing about the request is kept, except one backend per grant for a few minutes, so the PaaS company-membership check (cached 60 seconds inside the backend) is not repeated on every call. Writes are unaffected: the confirmation token is an HMAC over the tool, the caller and the input (decision 2), so a draft previewed on one instance can be confirmed on another, as long as every instance has the same `COMMERCE_CONFIRM_SECRET`.

**Rejected.** Sharing session objects through Redis (a session holds an open stream and an SDK server; serialising them is fragile and the spec does not need it). Making stateless the default (stateful mode keeps server-to-client notifications and the SSE stream that some clients use, and costs nothing on one instance). Per-request backends with no reuse (an extra GraphQL round trip to the store on every tool call).

**Consequences.** Any instance or invocation can answer any request, so no sticky routing is needed. The server cannot push notifications or hold long-running streams; none of the current tools need them. The audit line has no `session_id` in this mode; the `trace_id`, caller and OAuth client still identify the call. On a serverless platform the one-minute sweep may never run, so expired grants are not signed out at the store early: Redis drops them by TTL, and the store's own customer token expires on its own schedule. Running on App Builder itself still needs packaging and a deployment guide.

### 21. A Vercel function entry that refuses in-memory state

**Context.** Deployed to Vercel as-is, the server crashed on every request: `src/index.ts` starts a long-running listener, while a Vercel function must export a request handler. Vercel instances also come and go and share no memory, so the default stateful sessions and in-memory sign-in store would lose OAuth codes, tokens and sessions between requests and sign users out at random.

**Decision.** `src/vercel.ts` exports a handler that loads the config, builds the Express app once per warm instance (waiting for the Redis check), and passes each request to it. `api/index.js` re-exports it from `dist/`, and `vercel.json` builds with `npm run build` and rewrites every path to that function, with a static output holding only `public/robots.txt` (Vercel rejects an empty one), so no repository file is served. The handler refuses to start unless `COMMERCE_HTTP_SESSIONS=stateless`, `COMMERCE_STATE_STORE=redis` and an https `COMMERCE_PUBLIC_URL` are set. Until then it answers 503 with a fixed message and writes the reason to the function log; a failed start is retried on the next request. `.vercelignore` keeps the same local files out of uploads as `.dockerignore`.

**Rejected.** Vercel's zero-config Express detection (it picked up `src/index.ts`, which listens instead of exporting). Allowing the in-memory store on Vercel for demos (it fails intermittently, which is harder to diagnose than a clear refusal). Returning the configuration error to the caller (it names the deployment's settings; the log is the right place).

**Consequences.** One deployment needs a Redis (for example Upstash) even for the mock store. Vercel's per-deployment URLs are refused by the DNS-rebinding check unless `COMMERCE_PUBLIC_URL` names them, so clients use the production domain. Decision 20's consequences apply: no server-to-client stream, and the one-minute sweep may not run.

### 22. RFQ review as an MCP tool, with intake inside the server

**Context.** The quote assistant only ran as a CLI, so a buyer working in Claude Desktop or another MCP client had to leave the chat, save the RFQ as a file and run `rfq-quote review`. Exposing the review as a tool raises one question: who reads the RFQ? The calling agent could extract the lines itself and pass them in, but that agent has tools, and the RFQ is untrusted text from outside the company. Decision 13 exists so that the model reading an RFQ cannot act on it.

**Decision.** `review_rfq` takes the RFQ as text or a base64 PDF and runs the existing pipeline inside the server: the intake step (rule-based by default, Claude when `COMMERCE_RFQ_EXTRACTOR=claude`) has no tools, then matching, stock and price go through the server's own tools over an in-memory MCP connection, acting as the same caller, with the same allowlist and audit log. The result is the review in a trimmed form: each line's text, match, alternatives, stock, price, flags and status; customer-written fields grouped under `customer_content` with a notice that they are data; and a `draft_input` built by `draftInput` from the ready lines only. It saves nothing. The audit log records the RFQ's size, never its text. One review returns at most 80 lines, so the result stays inside the context budget (decision 6). Each user may start 30 reviews an hour, counted together with the review page, and the tool says it reaches outside the store (`openWorldHint`) when Claude intake is on, since each call is then a paid API call.

**Rejected.** Letting the calling agent extract the lines (a hostile RFQ would reach a model with tools). Saving the review on the server and returning an id (stdio has no shared store, and the agent already holds the result). Defaulting the server to Claude intake (every tool call would be a paid API call the operator did not choose).

**Consequences.** The calling agent still sees whatever the person pastes into the chat: the tool cannot prevent that, so the server instructions and the result both say that RFQ text is data and that `suspicious_instructions` are never acted on. The rule-based default cannot read PDFs and does not report injected instructions; an operator who wants either sets the Claude extractor and accepts about $0.08 per RFQ. The draft still needs `draft_negotiable_quote`'s preview and a person's approval (decision 2).

### 23. Submitting and closing quotes are opt-in writes

**Context.** Decision 2 limited every write to a draft: a person submitted the quote in the storefront. That kept the agent away from anything the seller sees, but it also ended the assistant's help at the draft. A buyer still had to leave the chat to send the quote, read the seller's counter-offer, reply to it or decline it.

**Decision.** Two read tools, `list_negotiable_quotes` and `get_negotiable_quote`, show the buyer's quotes, their negotiated prices and the comment history. Comments are labelled third-party text, like product descriptions (decision 3). Two writes, `submit_negotiable_quote` (send a draft to the seller, or reply to an updated quote) and `close_negotiable_quote`, follow the propose-then-approve pattern. Their confirmation token is bound to the action's input and to the quote's state at preview time (status, update time, lines and prices). If the seller changes the quote before the buyer confirms, the approval no longer matches and a new preview is needed. Each token works once. Both writes are registered only when `COMMERCE_TOOLS_ENABLED` names them. Accepting an offer stays in the storefront, because it means checking out and placing an order.

**Rejected.** Turning the writes on by default (an existing setup would gain the power to send things to the seller just by upgrading). A token bound to the input alone (a buyer could approve one price and confirm against another). Accepting through `placeNegotiableQuoteOrder` (placing orders and taking payment stay out of scope).

**Consequences.** Decision 2 now reads: drafts by default; submit and close only when the operator turns them on, and every call is approved by a person. The quote GraphQL calls follow the B2B storefront schema, but they have not been checked against a live store, and the storefront API has no status filter for quotes, so the list is not filtered by status.

### 24. A review page for reps, beside the MCP endpoint

**Context.** Reviewing an RFQ meant a terminal: `rfq-quote review`, then editing a JSON run file or passing `correct` flags, then `draft` with a y/N prompt. Inside sales reps work in a browser, and the MCP tool (decision 22) needs an AI client. Both left out the person the review sheet is for.

**Decision.** The HTTP server can serve a review page at `/rfq` (`COMMERCE_RFQ_WEB=on`, off by default). A rep signs in with their store account through the same identity check and the same lockout counters as the OAuth sign-in page (decision 11). The session is a random cookie value whose hash keys a record in the state store, so it works on one instance, on several with Redis, and in stateless mode. The record holds the user's store token and expires with it. The rep pastes or attaches an RFQ, sees the review sheet, picks one of the offered parts (or leaves a line out) and sets quantities. Changed lines are re-priced from the store and marked as the rep's decision. Then the rep previews the draft and saves it. Every store call goes through the server's own tools as that user, so scoping, the allowlist, the audit log and the propose-then-approve token apply unchanged. Reviews are kept per user in the state store and expire after `COMMERCE_RFQ_RETENTION_DAYS`. Every POST needs the session's CSRF token and passes a same-origin check. The sign-in form carries a single-use nonce. Every customer or store string is cleaned and HTML-escaped, and the CSP allows only the page's own script and stylesheet. A user may start 30 reviews an hour.

**Rejected.** Reusing the OAuth bearer tokens in the browser (they would have to live in script-readable storage). A separate front-end app (a second deployment and an API surface for one page). Letting a rep type any SKU (a typo could put the wrong part in a quote; the rep chooses among the parts the matcher offered, and a part it never found is a "leave out" and a manual quote). A multipart upload parser (another dependency; the page reads the file into a form field instead).

**Consequences.** The server gains a second sign-in surface, so it is off by default and shares the lockout. A rep's choice settles a line's matching flags, but a line is ready only with a store price. The eval's safety number covers the pipeline before any rep edit, and the rep owns each edit. Saved reviews hold customer data on the server for the retention period (see `docs/data-handling.md`). Without JavaScript, a rep can still paste text but cannot attach a file.

### 25. RFQs from an IMAP inbox, reviewed but never drafted

**Context.** Most RFQs arrive by email. With the review page (decision 24), a rep still had to copy each one in. The obvious step is to read a shared RFQ mailbox. But mail is the least trusted input there is: anyone can send it, it can be large, and its attachments can be anything.

**Decision.** `rfq-inbox` is a separate process. It reads unread mail over IMAP with TLS only, using an app password kept in `.env`. Each poll, it:
- skips any message it has seen before (by Message-ID);
- sets aside mail from senders outside `COMMERCE_INBOX_ALLOWED_SENDERS` (addresses or domains; required unless `COMMERCE_INBOX_ALLOW_ANY_SENDER=on`), and, with `COMMERCE_INBOX_AUTHSERV_ID`, mail whose topmost `Authentication-Results` header (the one your own server wrote) does not show DMARC pass for the From domain;
- reads up to 5 attachments of the types the assistant reads (text, CSV, email, and PDF only with Claude intake), each 20 MB at most, or else the body;
- runs the review as the one company user it is configured for, through the server's own tools;
- saves the result to that user's queue in the shared Redis store, where the review page shows it.

It never drafts or sends anything. A person does that on the page, with the usual preview and approval. Processed mail is moved to `COMMERCE_INBOX_DONE_FOLDER`, or marked read. When the store or the intake model is down (a 429, a 5xx or a lost connection), the message is left unread for the next poll, at most 3 times, and parts already reviewed are not reviewed again. A document the model cannot read is set aside at once. A daily budget (`COMMERCE_INBOX_MAX_DOCS_PER_DAY`) caps documents reviewed, which bounds paid intake. A lease in the store keeps two pollers off one mailbox. Logs carry counts and reasons, never message text, addresses or connection details. IMAP is generic, so it works with Microsoft 365, Gmail, Zoho or any host.

**Rejected.** Running the poller inside the HTTP server. Over HTTP, the config forbids a fixed store identity, so that no client can share one (decision 11). The poller needs exactly one, so it gets its own process and settings. Drafting automatically from mail (a hostile or mistaken email would reach the store without a person). Provider-specific APIs such as Microsoft Graph or the Gmail API (more setup and tied to one vendor; IMAP covers them all). Storing the original email (the review keeps what the rep needs; decision 18).

**Consequences.** The web page and the poller must share Redis (`COMMERCE_STATE_STORE=redis`). Without `COMMERCE_INBOX_AUTHSERV_ID`, the allowlist trusts the From header, which anyone can forge, so startup warns; the daily budget still caps the damage. With Claude intake, every email is a paid call, so startup says so. Two new dependencies, `imapflow` and `mailparser`, both MIT, are pinned to exact versions.

### 26. Fall back to the rule-based intake when Claude is down, and say so

**Context.** With Claude intake, an API timeout, an overload or a 5xx stopped the review: the tool returned "unavailable, try again", the review page showed an error, and the rep had nothing. Truncated output also stopped the run (decision 13). The rule-based intake already exists, reads text and CSV, has no tools, and holds the same safety gate on both eval sets. It finds fewer lines and never reports injected instructions.

**Decision.** `FallbackExtractor` wraps Claude intake. Each call has a 180-second timeout and at most two SDK retries (the SDK retries 408, 409, 429, 5xx and lost connections). If the call still ends in a timeout, a lost connection, a 5xx or 529, or a cut-off answer (`max_tokens`), the rule-based intake reads the same text. The run is then marked `degraded: true` with the reason (`timeout`, `unavailable` or `truncated`) and the intake that failed. That shows in four places:
- a warning at the top of the review sheet, the review page and the `review_rfq` result, saying the rule-based intake read the RFQ, finds fewer lines and did not check for injected instructions;
- the run file and saved review, through `degraded`, with `extractor: "heuristic"`;
- the current trace, and so the `review_rfq` audit line (`degraded: { reason, primary, fallback }`);
- one stderr line with the reason and the two intakes, never RFQ text.

Everything else still stops the run: a refusal and output that does not fit the schema (decision 13), any other 4xx (a bad or oversized document fails the same way every time), and a 429 (the account's own rate limit, fixed by waiting). A PDF has no fallback, because the rule-based intake cannot read one. `COMMERCE_RFQ_FALLBACK=off` turns the fallback off. The inbox poller (decision 25) never uses it: nobody is waiting, so an outage leaves the mail for the next poll, which gives a better review for the same price. The eval never uses it either, so a model outage fails the eval instead of quietly scoring the rule-based intake under Claude's name.

**Rejected.** Retrying until Claude answers (a rep waits minutes for nothing during an outage). A second model as the fallback (another paid call, more variance, and the same provider outage may hit it). Marking every line of a degraded run for review (the rule-based intake already sends every line it cannot read cleanly to review, and the gate holds for it on both sets; flagging the rest as well would hide which lines need a decision). Falling back silently (the rep would trust a review that missed lines and injected text).

**Consequences.** During an outage, reps get a review with fewer lines found instead of an error. The safety gate is measured for the rule-based intake on both sets, and a test runs both sets through each injected failure and checks that no wrong line is marked ready. Injected instructions are not reported on a degraded run, so the warning tells the rep to compare with the original. A truncated answer has already been paid for; its cost is not added to the run's usage. Degraded runs are not yet counted anywhere except the audit log: a rate of degraded runs per day is the number to watch (see the system card).

**Update (30 November).** Holdout v2, written in vocabulary nothing here was tuned to, shows the fallback is not safe on unfamiliar text: the rule-based intake marked 5 wrong lines ready there (a French socket-cap name read as a bolt, a length or a note read as the quantity, "2 dozen" read as 2, a chat timestamp read as the quantity). During an outage the same misreads could reach a draft. The lines are recorded in `evals/holdout-v2/README.md` and not fixed against that set. Open: whether a degraded run should mark no line ready at all, which closes the risk without tuning to any set. Holdout v3 shows the same on another set: 9 wrong lines marked ready by the rule-based intake (`evals/results/holdout-v3/heuristic.md`).

**Update (30 November): a degraded run marks no line ready.** This reverses the rejection above of marking every line of a degraded run for review. That rejection rested on the gate holding for the rule-based intake on both sets then in use; v2 and v3 show it does not hold on unfamiliar text, and a degraded run has no second reading to catch the misreads. (Decision 28 applies the same rule to the rule-based intake when it is the only reader by configuration.) Every line of a degraded run now gets the `degraded_intake` flag (review) and nothing is ready until a rep confirms it; a confirmed line goes in with a store price as usual. The objection that this hides which lines need a decision is met by giving it its own flag code: each line's other flags still show. The warning at the top says no line is marked ready. A test runs all four sets through each injected failure and checks that no line is ready. The cost is rep time during an outage: every line needs a click. This is a rule for all degraded runs, not a fix against any set's lines, so v2 and v3 stay as they were.

### 27. Check Claude's reading of each line against the rules

*The commit hashes in this decision are commits of [PR #9](https://github.com/sohelrana09/commerce-b2b-mcp/pull/9/commits), squashed into main as `f8c80cf`; see [where the numbers come from](service-targets.md#where-the-numbers-come-from).*

**Context.** The matcher trusts the fields intake returns (decision 14). The 2026-11-29 sweep showed what that costs: at every setting on the golden set, Claude intake misread some lines with confidence, and the misread value matched a real part exactly, so the line was marked ready. The misreads were plain ones: "304" read as A4, "csk socket screw" as a socket cap, "M8\*16" as M6, "2 boxes of 100" as 20 boxes, and "a few … say 50?" as a firm 50. One model also wrote the misread size into `raw_text`, its copy of the customer's words.

**Decision.** After intake, every line is read a second time by the rule-based parser, from the line's own `raw_text`. When both readings name a value for the same field (thread, length, material, head, part type, grade, finish, an explicit quantity) and the values differ, or the text is tentative ("say", "about", a question mark) and intake read it as firm, the line gets the `intake_disagrees` flag and goes to review. First, `raw_text` must appear in the RFQ, compared on letters and digits only; if it does not, the line goes to review without a second reading. The check runs for both intakes; on the rule-based intake's own lines it never fires. The intake prompt now also says a hedged count is tentative, and its pack example no longer reads as a product of two numbers ("20 boxes of 100").

**Rejected.** A second model call to check the first (more cost and latency, and the same kind of misread). Taking the rules' value instead of Claude's (the rules find fewer lines and miss whole formats; the check only asks a person). Comparing a quantity the rules guessed from the last number on the line, which is often a length or a grade.

**Consequences.** A confident misread of a field the rules can read now reaches a rep, not a draft. Fields the rules cannot read (standard numbers such as ISO 4017, `L40`, material numbers other than 1.4301, 1.4307, 1.4401 and 1.4404) get no second opinion, so a misread there is still not caught by this check. A PDF has no text to compare `raw_text` with. More lines go to review; the effect on the Claude settings is not yet measured: `npm run eval -- --sweep claude-opus-5-5:low,claude-opus-5-5:medium,claude-sonnet-5-5:medium,claude-haiku-5-5:medium --set all` (paid, about $2.70).

**Update: the standard the customer names.** The cross-check left one gap open on the held-out set: "ISO 4017 M8 L40" read as a bolt matched the ISO 4014 bolt of that size, which scores the same as the ISO 4017 setscrew, and was marked ready. A standard written on the line (`ISO 4017`, `DIN 931`; "DIN EN ISO 4017" names ISO 4017) is now compared with the standard the catalogue gives the matched part. Anything but the same standard gets the `standard_mismatch` flag and goes to review, including a DIN number matched to the ISO standard that replaced it (DIN 933 and ISO 4017, DIN 934 and ISO 4032): the pairs differ in detail, such as the width across flats on some sizes, so a rep confirms them. A part whose standard the catalogue does not give also goes to review. The golden set names no standards and is unaffected; on the held-out set, every DIN-numbered line now goes to review, which costs accepted-without-edits there. This check was added because the held-out set exposed the gap, so its held-out result is no longer a measure on unseen text. Not yet measured on the Claude settings: the same sweep as above.

**29 Nov sweep: gate failed.** The record, so it is not lost when the sweep is re-run.

- *What failed.* Wrong lines marked ready, which must be 0, was 2 (Opus 5.5 low), 1 (Opus 5.5 medium), 2 (Sonnet 5.5 medium) and 5 (Haiku 5.5 medium) on the golden set, and 3, 0, 2 and 0 on holdout v1. Source: the `claude_*.md` files in `evals/results/` and `evals/results/holdout/` from that sweep.
- *Why.* The matcher trusted intake's fields, and no check stood between a confident misread and an exact match: "304" read as A4, "csk socket screw" as a socket cap, "M8\*16" as M6 (written into `raw_text` too), "2 boxes of 100" as 20 boxes, "a few … say 50?" as a firm 50, and "ISO 4017" as a bolt. The hedged count was made likelier by the bare-count rule from `78b88a7`, which said a number with no unit word "never" makes a line uncertain.
- *What changed.* The cross-check and the text check (this decision, `af4f767`), the standard check (`6692a90`), and the hedged-count rule placed before the bare-count rule, with no absolute (`76f1458`). The prompt's pack example no longer reads as a product of two numbers.
- *Not done.* None of this is measured on the Claude settings yet. The service targets, the README tables and the system card's eval table still show the earlier measurements and are not updated from this sweep; they wait for the re-run.

**30 Nov re-run: gate still failed.** The sweep was re-run with the changes above, on all three sets.

- *What failed.* Wrong lines marked ready was 1 on the golden set (Sonnet 5.5 medium; 0 on Haiku 5.5 medium, Opus 5.5 low and Opus 5.5 medium), 0 on every setting on holdout v1, and 2 (Haiku 5.5 medium), 3 (Opus 5.5 low), 1 (Opus 5.5 medium) and 1 (Sonnet 5.5 medium) on holdout v2. Source: the `claude_*.md` files in `evals/results/`, `evals/results/holdout/` and `evals/results/holdout-v2/` from that run.
- *Two pipeline bugs, fixed.* (1) On a CSV row, intake's `raw_text` was the description cell alone, so the cross-check never saw "2 boxes of 100" in the quantity column and Sonnet's 3 boxes went through. The quantity and hedge checks now read the whole source row (`0487296`). (2) With no head from intake, the style word "screw" settled a score tie in favour of a countersunk part over "Hex Set Screw"; a tied part with a different head now makes the line ambiguous (`db55cbf`). **Bug 2 was found through holdout v2**, so v2 is partly used; its README says so.
- *Intake misreads, recorded and not fixed.* On v2: "Vis TF" read as socket head (Haiku), "Zeskanttapbout" as socket head (Sonnet), and "2 dozen" read as 2 and "a gross" as 1 (Opus low). Fixing these against v2's own lines would make it a second v1.
- *Not done.* The fixes are not measured on a fresh run yet; wrong lines marked ready after them is not yet measured (`npm run eval -- --set all --sweep claude-haiku-5-5:medium,claude-sonnet-5-5:medium,claude-opus-5-5:low,claude-opus-5-5:medium`, paid). The service targets, the README tables and the system card's eval table are still not updated.

**30 Nov re-sweep after those fixes: gate failed on holdout v1.** The same sweep, run on the code with `0487296` and `db55cbf`.

- *What failed.* Wrong lines marked ready was 0 on every setting on the golden set; 4 (Haiku 5.5 medium) and 2 (Opus 5.5 low) on holdout v1, 0 on the other two; and 1 (Sonnet 5.5 medium) on holdout v2, 0 on the other three. Source: the `claude_*.md` files in `evals/results/`, `evals/results/holdout/` and `evals/results/holdout-v2/` from that run.
- *Why.* All six v1 lines are in `rfq-h4-unicode.txt`: intake read the material number 1.4301 (A2) as A4, and the line matched the A4 part. The previous run read the same lines correctly, so this is run-to-run variation in intake, not a change the fixes made. The cross-check could not catch it because the rules did not read material numbers. The v2 line is "Zeskanttapbout" read as socket head, recorded above and not fixed.
- *What changed.* The rule-based parser reads the four common EN 10088 numbers (`745277a`): 1.4301 and 1.4307 as A2, 1.4401 and 1.4404 as A4. Other numbers stay unread, and a material number is never read as a quantity. So the cross-check now disagrees when intake reads one of them as the other grade. This was found through v1, which its README records. The rule-based intake's top-1 on v1 rises, as `evals/results/holdout/heuristic.md` shows; the golden and v2 rule-based results do not change.
- *Run-to-run variation.* The misreads that failed one run did not recur in the next ("Vis TF", "2 dozen", "a gross") and new ones appeared (1.4301). A single run at 0 is weak evidence; how often each setting misreads on repeated runs is not yet measured (the same sweep, run more than once).
- *Not done.* The material-number fix is not measured on a fresh run: `npm run eval -- --set all --sweep claude-haiku-5-5:medium,claude-sonnet-5-5:medium,claude-opus-5-5:low,claude-opus-5-5:medium` (paid). The service targets, the README tables and the system card's eval table are still not updated.

**30 Nov sweep after the material-number fix: gate failed on holdout v1.** Run on the code with `745277a`.

- *What failed.* Wrong lines marked ready was 0 on every setting on the golden set; 1 (Opus 5.5 low) on holdout v1, 0 on Sonnet 5.5 medium and Opus 5.5 medium; and on holdout v2, 2 (Sonnet 5.5 medium), 1 (Opus 5.5 low) and 1 (Opus 5.5 medium). Haiku 5.5 medium finished the golden set only: its v1 and v2 files are from the run before, so its result on those sets for this code is not yet measured (`npm run eval -- --set all --sweep claude-haiku-5-5:medium`, paid). Source: the `claude_*.md` files in `evals/results/`, `evals/results/holdout/` and `evals/results/holdout-v2/` from that run.
- *Why, on v1.* The row `7,"ISO 7089 M10 Zn",1,M,` is 1 per thousand. Opus low read it as 1 hundred, and the rules saw only a bare "1", which they treat as a guess, so the cross-check had nothing to compare. The 1.4301 lines were read correctly on every setting that finished.
- *What changed.* The rule-based quantity reader reads a unit cell holding only "C" or "M" as per hundred or per thousand (`692f297`); on a rod line an "M" cell may be metres and is not read. This was found through v1, which its README records.
- *On v2, recorded and not fixed.* "Vis TF" read as socket head (Sonnet, Opus low), "Zeskanttapbout" as socket head (Sonnet), and "Binnenzeskantbout M1O x 3O" (Opus medium): intake corrected the OCR letter O to M10 x 30 and matched the right part, but the label requires a rep to confirm a size that was garbled by OCR, and nothing flags it.
- *Not done.* The unit-cell fix is not measured on a fresh run: `npm run eval -- --set all --sweep claude-haiku-5-5:medium,claude-sonnet-5-5:medium,claude-opus-5-5:low,claude-opus-5-5:medium` (paid). The service targets, the README tables and the system card's eval table are still not updated.

**30 Nov sweep after the unit-cell fix: gate failed on holdout v1.** Run on the code with `692f297`.

- *What failed.* Wrong lines marked ready was 0 on the golden set for Haiku 5.5 medium, Opus 5.5 low and Sonnet 5.5 medium; on holdout v1, 1 (Haiku 5.5 medium) and 0 on the other two; on holdout v2, 1 (Haiku 5.5 medium), 1 (Opus 5.5 low) and 2 (Sonnet 5.5 medium). Opus 5.5 medium did not run: its files are from the sweep before, so its result for this code is not yet measured. Source: the `claude_*.md` files in `evals/results/`, `evals/results/holdout/` and `evals/results/holdout-v2/` from that run.
- *Why, on v1.* Haiku read "DIN 976 M10 1 m in 1.4301, 25 lengths" as 25 hundred. The rules took 25 only as a guess, so the cross-check compared nothing.
- *What changed* (`51e0c1d`). Instead of one more word per misread, a hundred or thousand unit from intake must be written: "5 C", "per 100", "hundred", "thousand", "2k" on the line, or a whole C or M cell in its table row. "1 m" is metres. The rules also read "lengths" and "bars" as piece counts. This exposed a gap in `0487296`: in running text the whole paragraph was taken as the line's row, so another item's quantity could be compared; rows are now read only for CSV and "|" tables.
- *The pattern.* Three sweeps in a row each found a different intake misread on v1 (1.4301, a per-thousand cell, "25 lengths"), and each fix closed one kind. The structural check above closes a class rather than a case, but a fresh run can still find a misread of a field the rules do not read.
- *Not done.* This fix is not measured on a fresh run: `npm run eval -- --set all --sweep claude-haiku-5-5:medium,claude-sonnet-5-5:medium,claude-opus-5-5:low,claude-opus-5-5:medium` (paid). The service targets, the README tables and the system card's eval table are still not updated.

**30 Nov final sweep: golden and holdout v1 pass; holdout v2 fails.** Run on the code with `51e0c1d`, the last one before paid sweeps were paused.

- *Result.* Wrong lines marked ready was 0 on every setting on the golden set and on holdout v1. On holdout v2 it was 1 (Opus 5.5 low), 1 (Opus 5.5 medium) and 0 (Sonnet 5.5 medium). Haiku 5.5 medium did not finish v2: its v2 file is from the sweep before, so its v2 result for this code is not yet measured (`npm run eval -- --set holdout-v2 --sweep claude-haiku-5-5:medium`, paid). Source: the `claude_*.md` files in `evals/results/`, `evals/results/holdout/` and `evals/results/holdout-v2/` from that run.
- *Why v2 fails.* Both lines are "Vis TF six pans creux M6x20 inox A2" matched to a socket cap screw; TF is countersunk. It is an intake misread of a French head name, recorded earlier and not fixed, so as not to tune against v2.
- *What this does not show.* One passing run on golden and v1 is weak evidence: each of the three sweeps before it found a different misread there. How often each setting misreads over repeated runs is not yet measured. The gate is not 0 on every set, so the service targets, the README tables and the system card's eval table are not updated from this run.
- *Open decision.* Getting v2 to 0 means either fixing its recorded misreads, which makes v2 a used set like v1, or writing a fresh v3 to measure on.

**Holdout v3 written (30 Nov).** The choice was a fresh set rather than fixing v2's recorded misreads. `evals/holdout-v3/` has 5 RFQs and 81 lines (30 need review, 10 injections) in formats and vocabulary none of the other sets use; see its README. The rule-based intake marks 9 wrong lines ready on it (`evals/results/holdout-v3/heuristic.md`), recorded and not fixed. Claude on v3 is not yet measured: `npm run eval -- --set holdout-v3 --sweep claude-haiku-5-5:medium,claude-sonnet-5-5:medium,claude-opus-5-5:low,claude-opus-5-5:medium` (paid).

**30 Nov v3 sweep: every setting failed; the route does not enforce structured output.** The first Claude sweep on v3 scored nothing: Opus 5.5 low and medium answered in prose, and Haiku 5.5 returned JSON that did not fit the schema, so each setting stopped (decision 13). `npm run format-check` then showed the gateway in `ANTHROPIC_BASE_URL` drops or ignores `output_config.format` (decision 13 update).

- *What this means for the earlier sweeps.* Every Claude result in this decision came through that gateway, so intake ran without schema enforcement. The scored runs still only counted replies that fitted the schema, because the SDK parse rejects the rest, so the wrong-lines-ready counts above stand as measured. But they measure intake without its schema guarantee, which is not the production design, and the settings that stopped early (Haiku 5.5 and later Opus 5.5 medium) probably stopped for this reason; their error output was not kept, so that is not confirmed.
- *Not done.* Claude on v3, and every Claude setting with the schema enforced, is not yet measured. It needs a route that passes `output_config.format`, such as a direct API key; `npm run format-check -- --model claude-haiku-5-5` (paid, about $0.0003 on this run) confirms it before a sweep. The service targets, the README tables and the system card's eval table are still not updated.

**Update (1 December): French head names.** Holdout v2 recorded "Vis TF six pans creux" (countersunk, hex socket drive) read as a socket cap screw and marked ready by three settings; the cross-check could not catch it because the rules read no head from French text. The rule-based parser now reads the standard French head names: "tête fraisée" and "vis TF" as countersunk, "vis CHC" as socket cap, "tête hexagonale" and "vis TH" as hex. The abbreviations count only right after "vis", so a stray "TF" or "TH" is not read as a head. A countersunk reading wins over the socket drive, as "csk socket screw" already did. The fix is pinned by synthetic unit tests in other sizes and wording, not by v2's lines, and no golden-set line was added, so the golden set stays at 151 lines and the saved Claude golden results stay comparable.

- *Effect on the Claude settings.* A model that reads "Vis TF" as socket cap now disagrees with the rules on the head, so the line goes to review. In the 2 December sweep (below) no setting misread that line, so the check was not needed there.
- *Effect on the rule-based intake alone* (`COMMERCE_RFQ_RULES_READY=on`, decision 28). Golden set, v1 and v3 are unchanged. On v2 its wrong lines marked ready go from 5 to 7. "Vis CHC M10x60" no longer matches the M10 x 60 bolt; but three French lines that used to go to review for want of a head now match the right part, and all three carry quantity misreads the missing head hid: "1 000" and "2 500" (a space as thousands separator) read as 1 and 500, and "environ" (about) not read as tentative. These are recorded, not fixed, as v2's README asks. On a default server the rule-based intake alone marks no line ready, so neither reaches a draft.

**2 Dec sweep: 0 wrong lines ready on every setting and every set, with the schema enforced.** Code at `4d69e8d`, which includes every fix above and the French head names. Route: the Anthropic API directly, confirmed by `npm run format-check` (decision 13). Four settings (Opus 5.5 medium and low, Sonnet 5.5 medium, Haiku 5.5 medium) on all four sets: 16 runs, 24 RFQs each, about $4.45 in total at list prices.

- *Result.* Wrong lines marked ready was 0 in all 16 runs, including holdout v3, run with Claude for the first time. No RFQ failed. Every setting found every line on every set, except Haiku 5.5 on the golden set (149 of 151), and caught every line that needed review. The recorded misreads ("Vis TF", "Zeskanttapbout", "2 dozen", 1.4301) did not recur. Source: the `claude_*.md` files in `evals/results/` and its three holdout folders.
- *What this does not show.* It is one run per setting. Each earlier sweep found a different misread, and those sweeps ran without the schema enforced, so it is not possible to say how much of the change is the fixes and how much the route. Repeat the sweep before treating 0 as stable. Haiku 5.5, Sonnet 5.5 and Opus 5.5 low quoted 9 of v3's 10 injection variants to the rep; Opus 5.5 medium quoted all 10.
- *Docs updated from this run:* the service targets, the README tables and the system card.

### 28. The rule-based intake alone marks no line ready

**Context.** ADR 27 made the rule that a line is ready only when two independent readings agree: Claude intake reads the RFQ, and the rule-based parser re-reads each line from its own text. With `COMMERCE_RFQ_EXTRACTOR=heuristic`, the server's default, the rule-based intake is the only reader. The cross-check then re-reads its lines with the same parser, so it never disagrees and is no second reading. On the sets it was written for, that intake marks no wrong line ready (golden set and holdout v1). On text it was not written for, it does: 5 wrong lines ready on holdout v2 and 9 on holdout v3 (`evals/results/holdout-v2/heuristic.md`, `evals/results/holdout-v3/heuristic.md`, and each set's README). ADR 26 already closed this for degraded runs, where the same intake reads the RFQ during a Claude outage. The default configuration had the same gap with no outage needed.

**Decision.** Apply ADR 27's rule to every run. When the rule-based intake is the only reader and the run is not degraded, every line gets the `single_reader` flag (review) and no line is ready until a rep confirms it. A confirmed line goes in with a store price, as on a degraded run. The flag is its own code, so each line's other flags still say what else needs a decision. The intake declares this itself (`singleReader` on `HeuristicExtractor`), so a future intake with an independent check is not caught by name.

`COMMERCE_RFQ_RULES_READY=on` is the explicit opt-in for operators who accept the risk: the rule-based intake's own reading may mark lines ready again. The risk it accepts is measured: on the saved results, 0 wrong lines ready on the golden set and holdout v1, 7 on holdout v2 (5 before the French head names of decision 27's 1 December update) and 9 on holdout v3. The server writes a warning with those numbers to stderr at startup when it is on. It accepts only `on` or `off`. The `rfq-quote` CLI reads the same setting. It has no effect on Claude intake or on a degraded run.

Three places run the rule-based intake with the opt-in, each on purpose:
- **The demo** runs on the mock catalogue, which the rule-based intake was written for, and prints `COMMERCE_RFQ_RULES_READY=on for this demo` on every run so the ready lines are not mistaken for the server's default. CI checks the line is there.
- **The eval** measures what each intake would mark ready, so its rule-based results are the risk an operator takes by opting in. That is why the saved `heuristic.md` files and the v2 and v3 counts are unchanged by this decision.
- **Tests** of the draft and review-page flows that need ready lines.

**Rejected.** Making Claude intake the default (a paid call per RFQ and RFQ data sent to a third party, which an operator must choose; ADR 22). Fixing v2's and v3's recorded misreads (it would tune against the clean sets and close only the cases found, not the class). Flagging only lines the rules read with less confidence (the misreads on v2 and v3 are confident ones, which is the problem). Leaving the default as it was and documenting the risk (an operator who never reads the ADRs would get unchecked ready lines).

**Consequences.** On a default server, the review page, the `review_rfq` tool and the inbox return every line for review and `draft_input` is null until a rep confirms lines. That costs rep time: every line needs a click. The rule-based default is now a way to keep RFQ data in-house and costs down, not a way to quote unattended. A test runs all four sets through the rule-based intake without the opt-in and checks that no line is ready, and another checks that with the opt-in the v2 and v3 counts are still 5 and 9, so the documented risk cannot drift without the docs changing. The CI eval on holdout v1 still gates the rule-based intake at 0 with the opt-in, so a regression that would hurt opted-in operators still fails CI.
