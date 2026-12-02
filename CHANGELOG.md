# Changelog

Notable changes to commerce-b2b-mcp, newest first. Each version is a [GitHub release](https://github.com/sohelrana09/commerce-b2b-mcp/releases) and a git tag. Day-to-day detail is in the [system card's change log](docs/SYSTEM_CARD.md) and the [architecture decisions](docs/decisions.md).

## [0.5.0](https://github.com/sohelrana09/commerce-b2b-mcp/releases/tag/v0.5.0): 2 December 2026

The first tagged release of commerce-b2b-mcp: an open-source MCP server that lets an AI agent work as a B2B buyer's or sales rep's assistant on Adobe Commerce, scoped to one signed-in company user, with an RFQ quote assistant that turns a customer's request for quote into a reviewed draft.

It is a reference build, ready for a pilot on a real store with a person approving every output. It is not yet proven on real RFQs; see "Known limits" below.

### Try it

No store and no API key needed, and nothing is saved. Node 20 or later:

```bash
npx -y github:sohelrana09/commerce-b2b-mcp#v0.5.0 demo
```

Or with Docker: `docker build -t commerce-b2b-mcp https://github.com/sohelrana09/commerce-b2b-mcp.git#v0.5.0 && docker run --rm commerce-b2b-mcp demo`.

### What's in it

- **Fourteen B2B tools:** company context and credit, attribute-aware part search, product detail, MSI availability, company price, orders, order status, requisition lists, draft negotiable quotes, RFQ review, and quote negotiation (list, read, and opt-in submit and close).
- **Caller-scoped, never admin.** Every store call acts as one signed-in company user, so Adobe Commerce applies that company's shared catalog, prices and permissions (ADR 1).
- **Propose, then approve.** Every write returns a preview and a signed, single-use confirmation token. By default the only write saves a draft quote.
- **RFQ quote assistant.** Claude reads the RFQ with no tools; code matches, checks stock and prices each line; a rule-based second reading must agree before a line is ready; everything else goes to a rep with the reason. Also available as the `review_rfq` tool, a review page for reps at `/rfq`, and an IMAP inbox that reviews RFQs into that page's queue.
- **Local or hosted.** stdio, or Streamable HTTP with OAuth where each access token is one company user; one instance or several sharing an encrypted Redis store; a stateless mode for serverless. Every call is audited and traced.
- **Verified** on Adobe Commerce 2.4.8-p5 with B2B 1.5.2-p3 (PaaS, 2.4.7 or later with B2B).

### Eval results

Measured on 2 December 2026 through the Anthropic API, with structured output enforced. Four test sets: the golden set (9 RFQs, 151 lines) and three held-out sets written in vocabulary nothing was tuned to (15 RFQs, 241 lines). Totals across all four sets, 392 lines:

| Setting | Lines read | Lines needing a person, caught | Right part ranked first | Wrong lines marked ready (must be 0) | Cost per RFQ |
|---|---|---|---|---|---|
| Opus 5.5 medium (default) | 392/392 | 111/111 | 349/352 | **0** | $0.078 |
| Opus 5.5 low | 392/392 | 111/111 | 351/352 | **0** | $0.058 |
| Sonnet 5.5 medium | 392/392 | 111/111 | 349/352 | **0** | $0.034 |
| Haiku 5.5 medium | 390/392 | 111/111 | 337/352 | **0** | $0.002 |
| Rule-based reader (free baseline) | 334/392 | 76/111 | 208/352 | 16, with the opt-in; 0 by default | none |

"Wrong lines marked ready" counts lines that would go into a draft quote unflagged with the wrong part or quantity. It is the release gate, so 0 is the result to look for: every Claude setting held it on every set. The free rule-based reader shows why the model is there: it misses lines and, on unfamiliar text, marks wrong ones ready, so by default it marks nothing ready on its own. "Right part ranked first" counts lines that have a correct part in the catalogue. Cost is per RFQ on the golden set at list prices; the default takes about 26 seconds per RFQ. Per-set results and the thresholds: [service targets](https://github.com/sohelrana09/commerce-b2b-mcp/blob/v0.5.0/docs/service-targets.md).

### Known limits

- All four eval sets are synthetic, and this is one clean sweep; each earlier sweep found a different misread.
- On unfamiliar text, many flagged lines did not need a rep (42–51% of flags needed on holdouts v1 and v2, against a 70% target).
- The quote negotiation calls follow the storefront GraphQL schema but are not yet checked against a live store.
- Adobe Commerce as a Cloud Service (ACCS) is not supported yet.
- Run-file expiry and audit rotation are off by default ([data handling](https://github.com/sohelrana09/commerce-b2b-mcp/blob/v0.5.0/docs/data-handling.md#gaps)).

What's next is in the [roadmap](https://github.com/sohelrana09/commerce-b2b-mcp/blob/v0.5.0/README.md#roadmap). Design decisions are in [docs/decisions.md](https://github.com/sohelrana09/commerce-b2b-mcp/blob/v0.5.0/docs/decisions.md), and what the assistant does and doesn't do is in the [system card](https://github.com/sohelrana09/commerce-b2b-mcp/blob/v0.5.0/docs/SYSTEM_CARD.md).
