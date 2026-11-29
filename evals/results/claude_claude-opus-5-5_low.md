## claude:claude-opus-5-5:low

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 148/151 | 98.0% |
| Top-1 match (lines with an answer) | 131/144 | 91.0% |
| Top-3 match | 132/144 | 91.7% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/47 | 63.8% |
| Accepted without edits | 104/151 | 68.9% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

Intake: 9606 input, 2420 cache-read, 0 cache-write and 43569 output tokens; $0.910 total, $0.1011 per RFQ; 32.6s per RFQ on average, 49.3s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 63.8% | **missed** |
| Accepted without edits | >= 70% | 68.9% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1011 | met |
| Intake time per line (average) | <= 3.0 s | 1.94 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 49.3 s | met |
