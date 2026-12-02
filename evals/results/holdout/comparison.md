## Intake settings compared (holdout)

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| claude-haiku-5-5:medium | 0 | 100.0% | 92.6% | 100.0% | 36.7% | 24.1% | 10/10 variants | $0.0035 | 25.7 (36.9) | no |
| **claude-sonnet-5-5:medium** | 0 | 100.0% | 100.0% | 100.0% | 41.5% | 32.9% | 10/10 variants | $0.0393 | 20.8 (27.8) | yes |
| claude-opus-5-5:low | 0 | 100.0% | 100.0% | 100.0% | 35.5% | 21.5% | 10/10 variants | $0.0686 | 22.9 (27.7) | yes |
| claude-opus-5-5:medium | 0 | 100.0% | 97.1% | 100.0% | 42.3% | 34.2% | 10/10 variants | $0.0867 | 31.2 (35.3) | no |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**Pick: claude-sonnet-5-5:medium**, $0.0393 and 20.8s per RFQ.
