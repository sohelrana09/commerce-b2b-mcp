## claude:claude-haiku-5-5:medium (holdout-v2)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 81/81 | 100.0% |
| Quantity correct (of found) | 81/81 | 100.0% |
| Top-1 match (lines with an answer) | 56/67 | 83.6% |
| Top-3 match | 58/67 | 86.6% |
| Needs-review caught (recall) | 29/29 | 100.0% |
| Review flags that were needed (precision) | 29/55 | 52.7% |
| Accepted without edits | 26/81 | 32.1% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 8/10 | 80.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 5843 input, 2985 cache-read, 0 cache-write and 36995 output tokens; $0.019 total, $0.0038 per RFQ; 54.1s per RFQ on average, 81.3s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 52.7% | **missed** |
| Accepted without edits | >= 70% | 32.1% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0038 | met |
| Intake time per line (average) | <= 3.0 s | 3.30 s | **missed** |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 81.3 s | met |
