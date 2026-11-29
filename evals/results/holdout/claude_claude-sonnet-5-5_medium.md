## claude:claude-sonnet-5-5:medium (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 77/79 | 97.5% |
| Top-1 match (lines with an answer) | 52/68 | 76.5% |
| Top-3 match | 54/68 | 79.4% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/59 | 37.3% |
| Accepted without edits | 20/79 | 25.3% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 5911 input, 2455 cache-read, 0 cache-write and 38301 output tokens; $0.395 total, $0.0790 per RFQ; 53.9s per RFQ on average, 85.8s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 37.3% | **missed** |
| Accepted without edits | >= 70% | 25.3% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0790 | met |
| Intake time per line (average) | <= 3.0 s | 3.41 s | **missed** |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 85.8 s | met |
