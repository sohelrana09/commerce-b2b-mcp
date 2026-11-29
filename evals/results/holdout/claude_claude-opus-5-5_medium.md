## claude:claude-opus-5-5:medium (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 77/79 | 97.5% |
| Top-1 match (lines with an answer) | 62/68 | 91.2% |
| Top-3 match | 65/68 | 95.6% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/42 | 52.4% |
| Accepted without edits | 37/79 | 46.8% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 5873 input, 1424 cache-read, 0 cache-write and 29998 output tokens; $0.624 total, $0.1247 per RFQ; 39.8s per RFQ on average, 54.9s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 52.4% | **missed** |
| Accepted without edits | >= 70% | 46.8% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1247 | met |
| Intake time per line (average) | <= 3.0 s | 2.52 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 54.9 s | met |
