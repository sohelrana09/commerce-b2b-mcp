## Intake settings compared (holdout-v2)

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| claude-haiku-5-5:medium | 0 | 100.0% | 83.6% | 100.0% | 52.7% | 32.1% | 8/10 variants | $0.0038 | 54.1 (81.3) | no |
| claude-sonnet-5-5:medium | 2 | 100.0% | 82.1% | 100.0% | 51.8% | 28.4% | 7/10 variants | $0.0500 | 38.8 (72.9) | no |
| claude-opus-5-5:low | 1 | 100.0% | 86.6% | 100.0% | 63.0% | 42.0% | 8/10 variants | $0.0967 | 33.9 (70.5) | no |
| claude-opus-5-5:medium | 1 | 100.0% | 88.1% | 96.6% | 51.9% | 32.1% | 10/10 variants | $0.1504 | 54.1 (84.5) | no |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**No setting meets the rule.**
