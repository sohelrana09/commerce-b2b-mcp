## Intake settings compared

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| claude-haiku-5-5:medium | 5 | 100.0% | 88.9% | 93.3% | 75.7% | 72.2% | 1/1 | $0.0030 | 38.2 (72.0) | no |
| claude-sonnet-5-5:medium | 2 | 100.0% | 88.9% | 100.0% | 71.4% | 70.9% | 1/1 | $0.0482 | 33.2 (46.8) | no |
| claude-opus-5-5:low | 2 | 100.0% | 91.7% | 96.7% | 74.4% | 72.8% | 1/1 | $0.1023 | 34.7 (45.6) | no |
| claude-opus-5-5:medium | 1 | 100.0% | 92.4% | 96.7% | 76.3% | 74.2% | 1/1 | $0.1166 | 33.7 (50.4) | no |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**No setting meets the rule.**
