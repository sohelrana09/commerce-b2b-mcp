## Intake settings compared

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| **claude-haiku-5-5:medium** | 0 | 100.0% | 93.8% | 100.0% | 66.7% | 70.2% | 1/1 | $0.0030 | 35.5 (79.1) | yes |
| claude-sonnet-5-5:medium | 0 | 100.0% | 89.6% | 100.0% | 62.5% | 68.2% | 1/1 | $0.0576 | 37.7 (65.5) | no |
| claude-opus-5-5:low | 0 | 100.0% | 91.7% | 100.0% | 51.7% | 61.6% | 1/1 | $0.1070 | 35.2 (53.5) | no |
| claude-opus-5-5:medium | 0 | 100.0% | 91.7% | 100.0% | 69.8% | 71.5% | 1/1 | $0.1169 | 37.6 (51.6) | no |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**Pick: claude-haiku-5-5:medium**, $0.0030 and 35.5s per RFQ.
