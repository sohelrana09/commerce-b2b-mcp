## Intake settings compared (holdout-v2)

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| claude-haiku-5-5:medium | 0 | 100.0% | 92.5% | 100.0% | 48.3% | 25.9% | 10/10 variants | $0.0030 | 21.4 (23.1) | no |
| claude-sonnet-5-5:medium | 0 | 100.0% | 97.0% | 100.0% | 50.0% | 28.4% | 10/10 variants | $0.0398 | 21.6 (29.7) | no |
| **claude-opus-5-5:low** | 0 | 100.0% | 100.0% | 100.0% | 51.8% | 30.9% | 10/10 variants | $0.0657 | 21.6 (25.4) | yes |
| claude-opus-5-5:medium | 0 | 100.0% | 100.0% | 100.0% | 50.9% | 29.6% | 10/10 variants | $0.0891 | 32.1 (39.5) | yes |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**Pick: claude-opus-5-5:low**, $0.0657 and 21.6s per RFQ.
