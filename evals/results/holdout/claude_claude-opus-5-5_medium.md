## claude:claude-opus-5-5:medium (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 78/79 | 98.7% |
| Top-1 match (lines with an answer) | 60/68 | 88.2% |
| Top-3 match | 62/68 | 91.2% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/57 | 38.6% |
| Accepted without edits | 22/79 | 27.8% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 5799 input, 2420 cache-read, 0 cache-write and 32441 output tokens; $0.672 total, $0.1345 per RFQ; 42.8s per RFQ on average, 68.7s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 38.6% | **missed** |
| Accepted without edits | >= 70% | 27.8% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1345 | met |
| Intake time per line (average) | <= 3.0 s | 2.71 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 68.7 s | met |
