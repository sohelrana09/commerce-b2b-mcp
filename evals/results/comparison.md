## Intake settings compared

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| **claude-haiku-5-5:medium** | 0 | 100.0% | 92.4% | 100.0% | 62.5% | 68.2% | 1/1 | $0.0027 | 38.5 (71.1) | yes |
| claude-sonnet-5-5:medium | 0 | 100.0% | 92.4% | 100.0% | 63.8% | 68.9% | 1/1 | $0.0488 | 34.1 (49.0) | yes |
| claude-opus-5-5:low | 0 | 100.0% | 91.0% | 100.0% | 63.8% | 68.9% | 1/1 | $0.1011 | 32.6 (49.3) | yes |
| claude-opus-5-5:medium | 0 | 100.0% | 91.7% | 100.0% | 65.2% | 69.5% | 1/1 | $0.1123 | 36.1 (58.1) | yes |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**Pick: claude-haiku-5-5:medium**, $0.0027 and 38.5s per RFQ.
