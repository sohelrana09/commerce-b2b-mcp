## Intake settings compared (holdout)

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| claude-haiku-5-5:medium | 4 | 100.0% | 82.4% | 100.0% | 39.3% | 24.1% | 10/10 variants | $0.0040 | 56.1 (90.9) | no |
| claude-sonnet-5-5:medium | 0 | 100.0% | 79.4% | 100.0% | 37.9% | 26.6% | 9/10 variants | $0.0520 | 34.4 (44.6) | no |
| claude-opus-5-5:low | 2 | 100.0% | 77.9% | 100.0% | 38.6% | 25.3% | 9/10 variants | $0.0919 | 32.5 (43.1) | no |
| claude-opus-5-5:medium | 0 | 100.0% | 76.5% | 100.0% | 40.0% | 30.4% | 10/10 variants | $0.1243 | 39.5 (60.9) | no |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**No setting meets the rule.**
