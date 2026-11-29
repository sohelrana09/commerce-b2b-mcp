## Intake settings compared (holdout-v2)

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| claude-haiku-5-5:medium | 2 | 80.2% | 65.7% | 79.3% | 63.9% | 33.3% | 8/10 variants | $0.0042 | 61.4 (93.5) | no |
| claude-sonnet-5-5:medium | 1 | 100.0% | 85.1% | 100.0% | 65.9% | 44.4% | 10/10 variants | $0.0603 | 45.5 (77.5) | no |
| claude-opus-5-5:low | 3 | 100.0% | 85.1% | 100.0% | 53.7% | 29.6% | 9/10 variants | $0.1057 | 39.3 (54.5) | no |
| claude-opus-5-5:medium | 1 | 100.0% | 83.6% | 100.0% | 63.0% | 42.0% | 8/10 variants | $0.1477 | 59.9 (102.6) | no |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**No setting meets the rule.**
