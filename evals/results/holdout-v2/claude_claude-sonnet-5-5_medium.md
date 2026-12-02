## claude:claude-sonnet-5-5:medium (holdout-v2)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 81/81 | 100.0% |
| Quantity correct (of found) | 81/81 | 100.0% |
| Top-1 match (lines with an answer) | 65/67 | 97.0% |
| Top-3 match | 66/67 | 98.5% |
| Needs-review caught (recall) | 29/29 | 100.0% |
| Review flags that were needed (precision) | 29/58 | 50.0% |
| Accepted without edits | 23/81 | 28.4% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 4377 input, 15620 cache-read, 0 cache-write and 18848 output tokens; $0.199 total, $0.0398 per RFQ; 21.6s per RFQ on average, 29.7s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 50.0% | **missed** |
| Accepted without edits | >= 70% | 28.4% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0398 | met |
| Intake time per line (average) | <= 3.0 s | 1.32 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 29.7 s | met |
