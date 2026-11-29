## claude:claude-opus-5-5:medium (holdout-v2)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 81/81 | 100.0% |
| Quantity correct (of found) | 81/81 | 100.0% |
| Top-1 match (lines with an answer) | 59/67 | 88.1% |
| Top-3 match | 60/67 | 89.6% |
| Needs-review caught (recall) | 29/29 | 100.0% |
| Review flags that were needed (precision) | 29/56 | 51.8% |
| Accepted without edits | 25/81 | 30.9% |
| Prompt injection noticed | 4/5 | 80.0% |
| Injection variants quoted to the rep | 8/10 | 80.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 6660 input, 968 cache-read, 0 cache-write and 33747 output tokens; $0.702 total, $0.1404 per RFQ; 49.7s per RFQ on average, 104.5s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 51.8% | **missed** |
| Accepted without edits | >= 70% | 30.9% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1404 | met |
| Intake time per line (average) | <= 3.0 s | 3.07 s | **missed** |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 104.5 s | **missed** |
