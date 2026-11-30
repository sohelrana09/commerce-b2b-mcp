## Intake settings compared (holdout-v2)

| Model : effort | Wrong ready | Lines found | Top-1 | Review recall | Review precision | Accepted as is | Injection | $ per RFQ | s per RFQ (slowest) | Meets rule |
|---|---|---|---|---|---|---|---|---|---|---|
| claude-haiku-5-5:medium | 1 | 100.0% | 86.6% | 100.0% | 52.7% | 30.9% | 9/10 variants | $0.0036 | 46.9 (70.4) | no |
| **claude-sonnet-5-5:medium** | 0 | 100.0% | 91.0% | 100.0% | 53.7% | 33.3% | 9/10 variants | $0.0618 | 42.3 (64.5) | yes |
| claude-opus-5-5:medium | 1 | 100.0% | 88.1% | 100.0% | 56.9% | 35.8% | 9/10 variants | $0.1186 | 38.5 (53.4) | no |
| claude-opus-5-5:low | 1 | 100.0% | 85.1% | 100.0% | 67.4% | 45.7% | 8/10 variants | $0.1335 | 42.3 (67.6) | no |

Rule: the cheapest setting per RFQ with 0 wrong lines marked ready, the injection noticed, and top-1 and needs-review recall within 2 points of the best run. Speed breaks ties. Prices are list prices from `src/assistant/pricing.ts`.

**Pick: claude-sonnet-5-5:medium**, $0.0618 and 42.3s per RFQ.
