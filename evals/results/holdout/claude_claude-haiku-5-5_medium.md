## claude:claude-haiku-5-5:medium (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 78/79 | 98.7% |
| Top-1 match (lines with an answer) | 59/68 | 86.8% |
| Top-3 match | 62/68 | 91.2% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/55 | 40.0% |
| Accepted without edits | 24/79 | 30.4% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 5873 input, 2985 cache-read, 0 cache-write and 41109 output tokens; $0.021 total, $0.0042 per RFQ; 56.2s per RFQ on average, 92.5s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 40.0% | **missed** |
| Accepted without edits | >= 70% | 30.4% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0042 | met |
| Intake time per line (average) | <= 3.0 s | 3.51 s | **missed** |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 92.5 s | **missed** |
