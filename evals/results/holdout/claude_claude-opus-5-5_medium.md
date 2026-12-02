## claude:claude-opus-5-5:medium (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 79/79 | 100.0% |
| Top-1 match (lines with an answer) | 66/68 | 97.1% |
| Top-3 match | 68/68 | 100.0% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/52 | 42.3% |
| Accepted without edits | 27/79 | 34.2% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 4150 input, 15620 cache-read, 0 cache-write and 20698 output tokens; $0.434 total, $0.0867 per RFQ; 31.2s per RFQ on average, 35.3s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 42.3% | **missed** |
| Accepted without edits | >= 70% | 34.2% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0867 | met |
| Intake time per line (average) | <= 3.0 s | 1.98 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 35.3 s | met |
