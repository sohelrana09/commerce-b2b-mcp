## claude:claude-opus-5-5:medium (holdout-v3)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 81/81 | 100.0% |
| Quantity correct (of found) | 81/81 | 100.0% |
| Top-1 match (lines with an answer) | 72/73 | 98.6% |
| Top-3 match | 73/73 | 100.0% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/34 | 88.2% |
| Accepted without edits | 47/81 | 58.0% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 5145 input, 15620 cache-read, 0 cache-write and 19394 output tokens; $0.412 total, $0.0823 per RFQ; 28.6s per RFQ on average, 30.4s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 88.2% | met |
| Accepted without edits | >= 70% | 58.0% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0823 | met |
| Intake time per line (average) | <= 3.0 s | 1.77 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 30.4 s | met |
