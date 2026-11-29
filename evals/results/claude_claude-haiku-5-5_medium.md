## claude:claude-haiku-5-5:medium

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 151/151 | 100.0% |
| Top-1 match (lines with an answer) | 132/144 | 91.7% |
| Top-3 match | 132/144 | 91.7% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/41 | 73.2% |
| Accepted without edits | 110/151 | 72.8% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 9715 input, 4179 cache-read, 0 cache-write and 54916 output tokens; $0.028 total, $0.0032 per RFQ; 42.2s per RFQ on average, 68.4s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 73.2% | met |
| Accepted without edits | >= 70% | 72.8% | met |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0032 | met |
| Intake time per line (average) | <= 3.0 s | 2.51 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 68.4 s | met |
