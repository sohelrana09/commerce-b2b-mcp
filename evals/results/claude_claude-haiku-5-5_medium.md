## claude:claude-haiku-5-5:medium

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 149/151 | 98.7% |
| Quantity correct (of found) | 149/149 | 100.0% |
| Top-1 match (lines with an answer) | 142/144 | 98.6% |
| Top-3 match | 142/144 | 98.6% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/44 | 68.2% |
| Accepted without edits | 105/151 | 69.5% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 4918 input, 28116 cache-read, 0 cache-write and 42049 output tokens; $0.022 total, $0.0024 per RFQ; 16.3s per RFQ on average, 18.6s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 98.7% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 68.2% | **missed** |
| Accepted without edits | >= 70% | 69.5% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0024 | met |
| Intake time per line (average) | <= 3.0 s | 0.98 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 18.6 s | met |
