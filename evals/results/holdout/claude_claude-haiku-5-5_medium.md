## claude:claude-haiku-5-5:medium (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 76/79 | 96.2% |
| Top-1 match (lines with an answer) | 55/68 | 80.9% |
| Top-3 match | 60/68 | 88.2% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/54 | 40.7% |
| Accepted without edits | 24/79 | 30.4% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **1** |  |

Intake: 5873 input, 2985 cache-read, 0 cache-write and 40961 output tokens; $0.021 total, $0.0042 per RFQ; 57.1s per RFQ on average, 93.7s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 1 | **missed** |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 40.7% | **missed** |
| Accepted without edits | >= 70% | 30.4% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0042 | met |
| Intake time per line (average) | <= 3.0 s | 3.62 s | **missed** |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 93.7 s | **missed** |

Wrong lines marked ready:
- rfq-h5-prose.txt: "DIN 976 M10 1 m in 1.4301, 25 lengths" -> HF-ROD-M10-1000-A2 x 2500 marked ready (expected HF-ROD-M10-1000-A2, prose)
