## claude:claude-opus-5-5:low

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 151/151 | 100.0% |
| Top-1 match (lines with an answer) | 132/144 | 91.7% |
| Top-3 match | 132/144 | 91.7% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/40 | 75.0% |
| Accepted without edits | 111/151 | 73.5% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 9312 input, 3388 cache-read, 0 cache-write and 45563 output tokens; $0.949 total, $0.1055 per RFQ; 34.1s per RFQ on average, 40.0s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 75.0% | met |
| Accepted without edits | >= 70% | 73.5% | met |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1055 | met |
| Intake time per line (average) | <= 3.0 s | 2.03 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 40.0 s | met |
