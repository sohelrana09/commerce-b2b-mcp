## claude:claude-sonnet-5-5:medium

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 149/151 | 98.7% |
| Top-1 match (lines with an answer) | 131/144 | 91.0% |
| Top-3 match | 131/144 | 91.0% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/46 | 65.2% |
| Accepted without edits | 105/151 | 69.5% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 10082 input, 2455 cache-read, 0 cache-write and 39337 output tokens; $0.414 total, $0.0460 per RFQ; 27.2s per RFQ on average, 34.6s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 65.2% | **missed** |
| Accepted without edits | >= 70% | 69.5% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0460 | met |
| Intake time per line (average) | <= 3.0 s | 1.62 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 34.6 s | met |
