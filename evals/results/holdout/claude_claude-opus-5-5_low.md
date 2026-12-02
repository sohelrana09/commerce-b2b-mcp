## claude:claude-opus-5-5:low (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 79/79 | 100.0% |
| Top-1 match (lines with an answer) | 68/68 | 100.0% |
| Top-3 match | 68/68 | 100.0% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/62 | 35.5% |
| Accepted without edits | 17/79 | 21.5% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 4150 input, 15620 cache-read, 0 cache-write and 16174 output tokens; $0.343 total, $0.0686 per RFQ; 22.9s per RFQ on average, 27.7s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 35.5% | **missed** |
| Accepted without edits | >= 70% | 21.5% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0686 | met |
| Intake time per line (average) | <= 3.0 s | 1.45 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 27.7 s | met |
