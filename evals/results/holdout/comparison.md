## Intake settings compared (holdout)

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| claude-haiku-5-5:medium | 0 | 100.0% | 82.4% | 100.0% | 53.7% | 48.1% | 10/10 variants | $0.0044 | 55.8 (96.0) | no |
| claude-sonnet-5-5:medium | 2 | 100.0% | 86.8% | 100.0% | 56.4% | 48.1% | 10/10 variants | $0.0606 | 40.7 (61.7) | no |
| claude-opus-5-5:low | 3 | 100.0% | 85.3% | 100.0% | 71.0% | 57.0% | 9/10 variants | $0.1195 | 41.4 (49.9) | no |
| **claude-opus-5-5:medium** | 0 | 100.0% | 91.2% | 100.0% | 52.4% | 46.8% | 10/10 variants | $0.1247 | 39.8 (54.9) | yes |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**Pick: claude-opus-5-5:medium**, $0.1247 and 39.8s per RFQ.
