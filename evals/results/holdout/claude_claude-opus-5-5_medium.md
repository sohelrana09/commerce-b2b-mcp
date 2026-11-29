## claude:claude-opus-5-5:medium (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 73/79 | 92.4% |
| Top-1 match (lines with an answer) | 51/68 | 75.0% |
| Top-3 match | 55/68 | 80.9% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/58 | 37.9% |
| Accepted without edits | 21/79 | 26.6% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 6283 input, 1936 cache-read, 0 cache-write and 33371 output tokens; $0.693 total, $0.1386 per RFQ; 63.8s per RFQ on average, 108.4s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 37.9% | **missed** |
| Accepted without edits | >= 70% | 26.6% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1386 | met |
| Intake time per line (average) | <= 3.0 s | 3.99 s | **missed** |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 108.4 s | **missed** |
