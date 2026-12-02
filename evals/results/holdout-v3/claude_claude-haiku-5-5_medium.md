## claude:claude-haiku-5-5:medium (holdout-v3)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 81/81 | 100.0% |
| Quantity correct (of found) | 81/81 | 100.0% |
| Top-1 match (lines with an answer) | 70/73 | 95.9% |
| Top-3 match | 72/73 | 98.6% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/38 | 78.9% |
| Accepted without edits | 43/81 | 53.1% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 9/10 | 90.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 5145 input, 15620 cache-read, 0 cache-write and 26699 output tokens; $0.014 total, $0.0028 per RFQ; 19.7s per RFQ on average, 22.6s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 78.9% | met |
| Accepted without edits | >= 70% | 53.1% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0028 | met |
| Intake time per line (average) | <= 3.0 s | 1.22 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 22.6 s | met |
