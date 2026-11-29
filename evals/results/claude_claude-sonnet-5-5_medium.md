## claude:claude-sonnet-5-5:medium

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 151/151 | 100.0% |
| Top-1 match (lines with an answer) | 129/144 | 89.6% |
| Top-3 match | 129/144 | 89.6% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/43 | 69.8% |
| Accepted without edits | 108/151 | 71.5% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 9587 input, 3437 cache-read, 0 cache-write and 46396 output tokens; $0.483 total, $0.0537 per RFQ; 34.5s per RFQ on average, 64.0s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 69.8% | **missed** |
| Accepted without edits | >= 70% | 71.5% | met |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0537 | met |
| Intake time per line (average) | <= 3.0 s | 2.06 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 64.0 s | met |
