## Intake settings compared

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| **claude-haiku-5-5:medium** | 0 | 98.7% | 98.6% | 100.0% | 68.2% | 69.5% | 1/1 | $0.0024 | 16.3 (18.6) | yes |
| claude-sonnet-5-5:medium | 0 | 100.0% | 100.0% | 100.0% | 88.2% | 77.5% | 1/1 | $0.0342 | 16.7 (22.6) | yes |
| claude-opus-5-5:low | 0 | 100.0% | 100.0% | 100.0% | 90.9% | 78.1% | 1/1 | $0.0583 | 19.2 (22.5) | yes |
| claude-opus-5-5:medium | 0 | 100.0% | 100.0% | 100.0% | 90.9% | 78.1% | 1/1 | $0.0780 | 26.2 (29.8) | yes |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**Pick: claude-haiku-5-5:medium**, $0.0024 and 16.3s per RFQ.
