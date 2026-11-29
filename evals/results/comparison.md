## Intake settings compared

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| claude-haiku-5-5:medium | 0 | 100.0% | 91.7% | 100.0% | 73.2% | 72.8% | 1/1 | $0.0032 | 42.2 (68.4) | no |
| claude-sonnet-5-5:medium | 1 | 100.0% | 93.8% | 100.0% | 76.9% | 73.5% | 1/1 | $0.0471 | 30.7 (52.3) | no |
| claude-opus-5-5:low | 0 | 100.0% | 91.7% | 100.0% | 75.0% | 73.5% | 1/1 | $0.1055 | 34.1 (40.0) | no |
| claude-opus-5-5:medium | 0 | 100.0% | 90.3% | 100.0% | 73.2% | 72.8% | 1/1 | $0.1311 | 45.6 (66.6) | no |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**No setting meets the rule.**
