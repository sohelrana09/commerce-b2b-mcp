## Intake settings compared

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| **claude-haiku-5-5:medium** | 0 | 100.0% | 91.0% | 100.0% | 68.2% | 70.9% | 1/1 | $0.0029 | 34.2 (56.2) | yes |
| claude-sonnet-5-5:medium | 0 | 100.0% | 91.0% | 100.0% | 65.2% | 69.5% | 1/1 | $0.0460 | 27.2 (34.6) | yes |
| claude-opus-5-5:low | 0 | 100.0% | 90.3% | 100.0% | 66.7% | 70.2% | 1/1 | $0.1081 | 38.6 (57.8) | yes |
| claude-opus-5-5:medium | 0 | 100.0% | 91.7% | 100.0% | 69.8% | 71.5% | 1/1 | $0.1169 | 37.6 (51.6) | yes |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**Pick: claude-haiku-5-5:medium**, $0.0029 and 34.2s per RFQ.
