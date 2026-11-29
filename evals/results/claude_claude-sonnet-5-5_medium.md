## claude:claude-sonnet-5-5:medium

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 150/151 | 99.3% |
| Top-1 match (lines with an answer) | 133/144 | 92.4% |
| Top-3 match | 133/144 | 92.4% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/47 | 63.8% |
| Accepted without edits | 104/151 | 68.9% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 9815 input, 2946 cache-read, 0 cache-write and 41926 output tokens; $0.439 total, $0.0488 per RFQ; 34.1s per RFQ on average, 49.0s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 63.8% | **missed** |
| Accepted without edits | >= 70% | 68.9% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0488 | met |
| Intake time per line (average) | <= 3.0 s | 2.03 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 49.0 s | met |
