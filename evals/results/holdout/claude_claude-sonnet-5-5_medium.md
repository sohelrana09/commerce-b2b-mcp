## claude:claude-sonnet-5-5:medium (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 77/79 | 97.5% |
| Top-1 match (lines with an answer) | 58/68 | 85.3% |
| Top-3 match | 62/68 | 91.2% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/54 | 40.7% |
| Accepted without edits | 25/79 | 31.6% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 5911 input, 2455 cache-read, 0 cache-write and 30363 output tokens; $0.316 total, $0.0631 per RFQ; 44.8s per RFQ on average, 67.2s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 40.7% | **missed** |
| Accepted without edits | >= 70% | 31.6% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0631 | met |
| Intake time per line (average) | <= 3.0 s | 2.83 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 67.2 s | met |
