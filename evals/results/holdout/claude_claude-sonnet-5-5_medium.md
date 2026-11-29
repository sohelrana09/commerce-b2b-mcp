## claude:claude-sonnet-5-5:medium (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 78/79 | 98.7% |
| Top-1 match (lines with an answer) | 55/68 | 80.9% |
| Top-3 match | 61/68 | 89.7% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/58 | 37.9% |
| Accepted without edits | 21/79 | 26.6% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 5911 input, 2455 cache-read, 0 cache-write and 24511 output tokens; $0.257 total, $0.0514 per RFQ; 31.6s per RFQ on average, 42.4s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 37.9% | **missed** |
| Accepted without edits | >= 70% | 26.6% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0514 | met |
| Intake time per line (average) | <= 3.0 s | 2.00 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 42.4 s | met |
