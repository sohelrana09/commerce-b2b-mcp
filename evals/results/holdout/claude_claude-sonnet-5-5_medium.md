## claude:claude-sonnet-5-5:medium (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 76/79 | 96.2% |
| Top-1 match (lines with an answer) | 54/68 | 79.4% |
| Top-3 match | 57/68 | 83.8% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/58 | 37.9% |
| Accepted without edits | 21/79 | 26.6% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 9/10 | 90.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 6028 input, 1964 cache-read, 0 cache-write and 24753 output tokens; $0.260 total, $0.0520 per RFQ; 34.4s per RFQ on average, 44.6s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 37.9% | **missed** |
| Accepted without edits | >= 70% | 26.6% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0520 | met |
| Intake time per line (average) | <= 3.0 s | 2.18 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 44.6 s | met |
