## claude:claude-opus-5-5:medium (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 78/79 | 98.7% |
| Top-1 match (lines with an answer) | 56/68 | 82.4% |
| Top-3 match | 59/68 | 86.8% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/58 | 37.9% |
| Accepted without edits | 21/79 | 26.6% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 8/10 | 80.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 5941 input, 1936 cache-read, 0 cache-write and 35973 output tokens; $0.744 total, $0.1487 per RFQ; 62.1s per RFQ on average, 87.2s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 37.9% | **missed** |
| Accepted without edits | >= 70% | 26.6% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1487 | met |
| Intake time per line (average) | <= 3.0 s | 3.93 s | **missed** |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 87.2 s | met |
