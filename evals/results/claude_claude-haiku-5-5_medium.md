## claude:claude-haiku-5-5:medium

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 150/151 | 99.3% |
| Top-1 match (lines with an answer) | 132/144 | 91.7% |
| Top-3 match | 132/144 | 91.7% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/42 | 71.4% |
| Accepted without edits | 109/151 | 72.2% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 9391 input, 4776 cache-read, 0 cache-write and 49671 output tokens; $0.026 total, $0.0029 per RFQ; 34.1s per RFQ on average, 57.5s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 71.4% | met |
| Accepted without edits | >= 70% | 72.2% | met |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0029 | met |
| Intake time per line (average) | <= 3.0 s | 2.04 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 57.5 s | met |
