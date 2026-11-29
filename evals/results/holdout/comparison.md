## Intake settings compared (holdout)

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| **claude-haiku-5-5:medium** | 0 | 100.0% | 86.8% | 100.0% | 40.0% | 30.4% | 10/10 variants | $0.0042 | 56.2 (92.5) | yes |
| claude-sonnet-5-5:medium | 0 | 100.0% | 86.8% | 100.0% | 40.0% | 30.4% | 10/10 variants | $0.0537 | 36.3 (54.8) | yes |
| claude-opus-5-5:medium | 0 | 100.0% | 88.2% | 100.0% | 38.6% | 27.8% | 10/10 variants | $0.1345 | 42.8 (68.7) | yes |
| claude-opus-5-5:low | 0 | 100.0% | 80.9% | 100.0% | 39.3% | 29.1% | 10/10 variants | $0.1432 | 53.0 (82.4) | no |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**Pick: claude-haiku-5-5:medium**, $0.0042 and 56.2s per RFQ.
