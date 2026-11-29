## claude:claude-haiku-5-5:medium (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 77/79 | 97.5% |
| Top-1 match (lines with an answer) | 52/68 | 76.5% |
| Top-3 match | 58/68 | 85.3% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/57 | 38.6% |
| Accepted without edits | 22/79 | 27.8% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 5873 input, 2985 cache-read, 0 cache-write and 43740 output tokens; $0.022 total, $0.0045 per RFQ; 64.7s per RFQ on average, 103.7s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 38.6% | **missed** |
| Accepted without edits | >= 70% | 27.8% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0045 | met |
| Intake time per line (average) | <= 3.0 s | 4.10 s | **missed** |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 103.7 s | **missed** |
