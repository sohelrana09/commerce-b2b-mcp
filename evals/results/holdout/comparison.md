## Intake settings compared (holdout)

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| claude-haiku-5-5:medium | 0 | 100.0% | 76.5% | 100.0% | 38.6% | 27.8% | 10/10 variants | $0.0045 | 64.7 (103.7) | no |
| **claude-sonnet-5-5:medium** | 0 | 100.0% | 85.3% | 100.0% | 40.7% | 31.6% | 10/10 variants | $0.0631 | 44.8 (67.2) | yes |
| claude-opus-5-5:low | 0 | 100.0% | 82.4% | 100.0% | 39.3% | 29.1% | 9/10 variants | $0.1202 | 40.4 (58.1) | no |
| claude-opus-5-5:medium | 0 | 100.0% | 82.4% | 100.0% | 37.9% | 26.6% | 8/10 variants | $0.1487 | 62.1 (87.2) | no |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**Pick: claude-sonnet-5-5:medium**, $0.0631 and 44.8s per RFQ.
