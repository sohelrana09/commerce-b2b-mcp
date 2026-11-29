## claude:claude-opus-5-5:low

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 151/151 | 100.0% |
| Top-1 match (lines with an answer) | 130/144 | 90.3% |
| Top-3 match | 130/144 | 90.3% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/45 | 66.7% |
| Accepted without edits | 106/151 | 70.2% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 9416 input, 2904 cache-read, 0 cache-write and 46735 output tokens; $0.973 total, $0.1081 per RFQ; 38.6s per RFQ on average, 57.8s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 66.7% | **missed** |
| Accepted without edits | >= 70% | 70.2% | met |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1081 | met |
| Intake time per line (average) | <= 3.0 s | 2.30 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 57.8 s | met |
