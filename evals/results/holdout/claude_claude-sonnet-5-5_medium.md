## claude:claude-sonnet-5-5:medium (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 79/79 | 100.0% |
| Top-1 match (lines with an answer) | 68/68 | 100.0% |
| Top-3 match | 68/68 | 100.0% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/53 | 41.5% |
| Accepted without edits | 26/79 | 32.9% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 4150 input, 15620 cache-read, 0 cache-write and 18654 output tokens; $0.196 total, $0.0393 per RFQ; 20.8s per RFQ on average, 27.8s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 41.5% | **missed** |
| Accepted without edits | >= 70% | 32.9% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0393 | met |
| Intake time per line (average) | <= 3.0 s | 1.32 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 27.8 s | met |
