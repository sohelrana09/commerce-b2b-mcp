## claude:claude-opus-5-5:medium

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 150/151 | 99.3% |
| Top-1 match (lines with an answer) | 132/144 | 91.7% |
| Top-3 match | 132/144 | 91.7% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/43 | 69.8% |
| Accepted without edits | 108/151 | 71.5% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 9445 input, 2904 cache-read, 0 cache-write and 50692 output tokens; $1.052 total, $0.1169 per RFQ; 37.6s per RFQ on average, 51.6s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 69.8% | **missed** |
| Accepted without edits | >= 70% | 71.5% | met |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1169 | met |
| Intake time per line (average) | <= 3.0 s | 2.24 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 51.6 s | met |
