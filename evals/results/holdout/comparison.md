## Intake settings compared (holdout)

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| claude-haiku-5-5:medium | 1 | 100.0% | 80.9% | 100.0% | 40.7% | 30.4% | 10/10 variants | $0.0042 | 57.1 (93.7) | no |
| claude-sonnet-5-5:medium | 0 | 100.0% | 76.5% | 100.0% | 37.3% | 25.3% | 10/10 variants | $0.0790 | 53.9 (85.8) | no |
| claude-opus-5-5:medium | 0 | 100.0% | 75.0% | 100.0% | 37.9% | 26.6% | 10/10 variants | $0.1386 | 63.8 (108.4) | no |
| **claude-opus-5-5:low** | 0 | 98.7% | 82.4% | 100.0% | 40.7% | 30.4% | 8/10 variants | $0.1522 | 50.5 (89.0) | yes |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**Pick: claude-opus-5-5:low**, $0.1522 and 50.5s per RFQ.
