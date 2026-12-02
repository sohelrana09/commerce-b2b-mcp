## claude:claude-haiku-5-5:medium (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 78/79 | 98.7% |
| Top-1 match (lines with an answer) | 63/68 | 92.6% |
| Top-3 match | 67/68 | 98.5% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/60 | 36.7% |
| Accepted without edits | 19/79 | 24.1% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 4150 input, 15620 cache-read, 0 cache-write and 33421 output tokens; $0.017 total, $0.0035 per RFQ; 25.7s per RFQ on average, 36.9s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 36.7% | **missed** |
| Accepted without edits | >= 70% | 24.1% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0035 | met |
| Intake time per line (average) | <= 3.0 s | 1.63 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 36.9 s | met |
