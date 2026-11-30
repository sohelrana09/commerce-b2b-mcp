## Intake settings compared

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| **claude-haiku-5-5:medium** | 0 | 100.0% | 91.7% | 100.0% | 71.4% | 72.2% | 1/1 | $0.0029 | 34.1 (57.5) | yes |
| claude-sonnet-5-5:medium | 0 | 100.0% | 89.6% | 100.0% | 69.8% | 71.5% | 1/1 | $0.0537 | 34.5 (64.0) | no |
| claude-opus-5-5:low | 0 | 100.0% | 91.7% | 100.0% | 75.0% | 73.5% | 1/1 | $0.1066 | 32.3 (42.3) | yes |
| claude-opus-5-5:medium | 0 | 100.0% | 93.1% | 100.0% | 73.2% | 72.8% | 1/1 | $0.1344 | 41.4 (69.4) | yes |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**Pick: claude-haiku-5-5:medium**, $0.0029 and 34.1s per RFQ.
