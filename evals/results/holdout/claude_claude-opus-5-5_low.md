## claude:claude-opus-5-5:low (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 76/79 | 96.2% |
| Top-1 match (lines with an answer) | 56/68 | 82.4% |
| Top-3 match | 61/68 | 89.7% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/56 | 39.3% |
| Accepted without edits | 23/79 | 29.1% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 9/10 | 90.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 5872 input, 1936 cache-read, 0 cache-write and 28859 output tokens; $0.601 total, $0.1202 per RFQ; 40.4s per RFQ on average, 58.1s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 39.3% | **missed** |
| Accepted without edits | >= 70% | 29.1% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1202 | met |
| Intake time per line (average) | <= 3.0 s | 2.50 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 58.1 s | met |
