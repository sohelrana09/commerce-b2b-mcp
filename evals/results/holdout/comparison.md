## Intake settings compared (holdout)

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| claude-haiku-5-5:medium | 4 | 100.0% | 82.4% | 100.0% | 39.3% | 24.1% | 10/10 variants | $0.0040 | 56.1 (90.9) | no |
| claude-sonnet-5-5:medium | 0 | 100.0% | 80.9% | 100.0% | 37.9% | 26.6% | 10/10 variants | $0.0514 | 31.6 (42.4) | no |
| claude-opus-5-5:low | 1 | 100.0% | 85.3% | 100.0% | 39.3% | 27.8% | 9/10 variants | $0.1190 | 35.1 (59.4) | no |
| claude-opus-5-5:medium | 0 | 100.0% | 75.0% | 100.0% | 37.9% | 26.6% | 10/10 variants | $0.1386 | 63.8 (108.4) | no |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**No setting meets the rule.**
