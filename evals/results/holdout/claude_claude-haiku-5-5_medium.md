## claude:claude-haiku-5-5:medium (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 76/79 | 96.2% |
| Top-1 match (lines with an answer) | 56/68 | 82.4% |
| Top-3 match | 60/68 | 88.2% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/41 | 53.7% |
| Accepted without edits | 38/79 | 48.1% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 5589 input, 2345 cache-read, 0 cache-write and 43087 output tokens; $0.022 total, $0.0044 per RFQ; 55.8s per RFQ on average, 96.0s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 53.7% | **missed** |
| Accepted without edits | >= 70% | 48.1% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0044 | met |
| Intake time per line (average) | <= 3.0 s | 3.53 s | **missed** |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 96.0 s | **missed** |
