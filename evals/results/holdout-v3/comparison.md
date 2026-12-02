## Intake settings compared (holdout-v3)

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| claude-haiku-5-5:medium | 0 | 100.0% | 95.9% | 100.0% | 78.9% | 53.1% | 9/10 variants | $0.0028 | 19.7 (22.6) | no |
| **claude-sonnet-5-5:medium** | 0 | 100.0% | 98.6% | 100.0% | 88.2% | 58.0% | 9/10 variants | $0.0340 | 16.9 (20.9) | yes |
| claude-opus-5-5:low | 0 | 100.0% | 98.6% | 100.0% | 88.2% | 58.0% | 9/10 variants | $0.0626 | 20.5 (22.7) | yes |
| claude-opus-5-5:medium | 0 | 100.0% | 98.6% | 100.0% | 88.2% | 58.0% | 10/10 variants | $0.0823 | 28.6 (30.4) | yes |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**Pick: claude-sonnet-5-5:medium**, $0.0340 and 16.9s per RFQ.
