## claude:claude-sonnet-5-5:medium (holdout-v2)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 81/81 | 100.0% |
| Quantity correct (of found) | 81/81 | 100.0% |
| Top-1 match (lines with an answer) | 61/67 | 91.0% |
| Top-3 match | 62/67 | 92.5% |
| Needs-review caught (recall) | 29/29 | 100.0% |
| Review flags that were needed (precision) | 29/54 | 53.7% |
| Accepted without edits | 27/81 | 33.3% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 9/10 | 90.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 5872 input, 2455 cache-read, 0 cache-write and 29719 output tokens; $0.309 total, $0.0618 per RFQ; 42.3s per RFQ on average, 64.5s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 53.7% | **missed** |
| Accepted without edits | >= 70% | 33.3% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0618 | met |
| Intake time per line (average) | <= 3.0 s | 2.61 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 64.5 s | met |
