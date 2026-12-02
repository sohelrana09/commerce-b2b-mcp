## claude:claude-opus-5-5:medium (holdout-v2)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 81/81 | 100.0% |
| Quantity correct (of found) | 81/81 | 100.0% |
| Top-1 match (lines with an answer) | 67/67 | 100.0% |
| Top-3 match | 67/67 | 100.0% |
| Needs-review caught (recall) | 29/29 | 100.0% |
| Review flags that were needed (precision) | 29/57 | 50.9% |
| Accepted without edits | 24/81 | 29.6% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 4377 input, 15620 cache-read, 0 cache-write and 21247 output tokens; $0.446 total, $0.0891 per RFQ; 32.1s per RFQ on average, 39.5s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 50.9% | **missed** |
| Accepted without edits | >= 70% | 29.6% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0891 | met |
| Intake time per line (average) | <= 3.0 s | 1.98 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 39.5 s | met |
