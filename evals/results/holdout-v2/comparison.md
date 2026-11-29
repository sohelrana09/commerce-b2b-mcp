## Intake settings compared (holdout-v2)

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| claude-haiku-5-5:medium | 1 | 100.0% | 86.6% | 100.0% | 52.7% | 30.9% | 9/10 variants | $0.0036 | 46.9 (70.4) | no |
| claude-sonnet-5-5:medium | 2 | 100.0% | 80.6% | 100.0% | 59.2% | 37.0% | 9/10 variants | $0.0811 | 56.9 (77.2) | no |
| claude-opus-5-5:low | 1 | 100.0% | 86.6% | 100.0% | 51.8% | 29.6% | 9/10 variants | $0.1037 | 33.5 (45.2) | no |
| claude-opus-5-5:medium | 1 | 100.0% | 88.1% | 96.6% | 51.9% | 32.1% | 10/10 variants | $0.1504 | 54.1 (84.5) | no |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**No setting meets the rule.**
