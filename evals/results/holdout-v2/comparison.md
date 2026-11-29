## Intake settings compared (holdout-v2)

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| claude-haiku-5-5:medium | 0 | 100.0% | 83.6% | 100.0% | 52.7% | 32.1% | 8/10 variants | $0.0038 | 54.1 (81.3) | no |
| claude-sonnet-5-5:medium | 1 | 100.0% | 85.1% | 100.0% | 50.0% | 27.2% | 9/10 variants | $0.0669 | 45.7 (64.2) | no |
| claude-opus-5-5:medium | 0 | 100.0% | 88.1% | 100.0% | 51.8% | 30.9% | 8/10 variants | $0.1404 | 49.7 (104.5) | no |
| **claude-opus-5-5:low** | 0 | 100.0% | 89.6% | 100.0% | 53.7% | 33.3% | 10/10 variants | $0.1463 | 51.8 (76.7) | yes |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**Pick: claude-opus-5-5:low**, $0.1463 and 51.8s per RFQ.
