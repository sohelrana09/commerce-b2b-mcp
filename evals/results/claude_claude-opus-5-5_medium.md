## claude:claude-opus-5-5:medium

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 151/151 | 100.0% |
| Top-1 match (lines with an answer) | 144/144 | 100.0% |
| Top-3 match | 144/144 | 100.0% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/33 | 90.9% |
| Accepted without edits | 118/151 | 78.1% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 4918 input, 24992 cache-read, 3124 cache-write and 33087 output tokens; $0.702 total, $0.0780 per RFQ; 26.2s per RFQ on average, 29.8s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 90.9% | met |
| Accepted without edits | >= 70% | 78.1% | met |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0780 | met |
| Intake time per line (average) | <= 3.0 s | 1.56 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 29.8 s | met |
