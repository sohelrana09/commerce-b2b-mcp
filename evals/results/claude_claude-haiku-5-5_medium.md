## claude:claude-haiku-5-5:medium

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 150/151 | 99.3% |
| Top-1 match (lines with an answer) | 133/144 | 92.4% |
| Top-3 match | 134/144 | 93.1% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/48 | 62.5% |
| Accepted without edits | 103/151 | 68.2% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 9683 input, 4179 cache-read, 0 cache-write and 47406 output tokens; $0.025 total, $0.0027 per RFQ; 38.5s per RFQ on average, 71.1s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 62.5% | **missed** |
| Accepted without edits | >= 70% | 68.2% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0027 | met |
| Intake time per line (average) | <= 3.0 s | 2.30 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 71.1 s | met |
