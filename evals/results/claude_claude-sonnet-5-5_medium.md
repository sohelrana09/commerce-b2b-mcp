## claude:claude-sonnet-5-5:medium

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 150/151 | 99.3% |
| Top-1 match (lines with an answer) | 129/144 | 89.6% |
| Top-3 match | 130/144 | 90.3% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/48 | 62.5% |
| Accepted without edits | 103/151 | 68.2% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 9587 input, 3437 cache-read, 0 cache-write and 49886 output tokens; $0.518 total, $0.0576 per RFQ; 37.7s per RFQ on average, 65.5s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 62.5% | **missed** |
| Accepted without edits | >= 70% | 68.2% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0576 | met |
| Intake time per line (average) | <= 3.0 s | 2.25 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 65.5 s | met |
