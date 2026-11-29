## claude:claude-opus-5-5:low (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 78/79 | 98.7% |
| Quantity correct (of found) | 75/78 | 96.2% |
| Top-1 match (lines with an answer) | 56/68 | 82.4% |
| Top-3 match | 62/68 | 91.2% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/54 | 40.7% |
| Accepted without edits | 24/79 | 30.4% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 8/10 | 80.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 5799 input, 2420 cache-read, 0 cache-write and 36877 output tokens; $0.761 total, $0.1522 per RFQ; 50.5s per RFQ on average, 89.0s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 98.7% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 40.7% | **missed** |
| Accepted without edits | >= 70% | 30.4% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1522 | **missed** |
| Intake time per line (average) | <= 3.0 s | 3.24 s | **missed** |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 89.0 s | met |
