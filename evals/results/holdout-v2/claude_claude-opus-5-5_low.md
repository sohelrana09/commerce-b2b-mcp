## claude:claude-opus-5-5:low (holdout-v2)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 81/81 | 100.0% |
| Quantity correct (of found) | 81/81 | 100.0% |
| Top-1 match (lines with an answer) | 57/67 | 85.1% |
| Top-3 match | 60/67 | 89.6% |
| Needs-review caught (recall) | 29/29 | 100.0% |
| Review flags that were needed (precision) | 29/43 | 67.4% |
| Accepted without edits | 37/81 | 45.7% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 8/10 | 80.0% |
| **Wrong lines marked ready (must be 0)** | **1** |  |

Intake: 5846 input, 2420 cache-read, 0 cache-write and 32182 output tokens; $0.668 total, $0.1335 per RFQ; 42.3s per RFQ on average, 67.6s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 1 | **missed** |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 67.4% | **missed** |
| Accepted without edits | >= 70% | 45.7% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1335 | met |
| Intake time per line (average) | <= 3.0 s | 2.58 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 67.6 s | met |

Wrong lines marked ready:
- rfq-v2-1-fr-email.txt: "Vis TF six pans creux M6x20 inox A2" -> HF-SHC-M6-20-A2 x 800 marked ready (expected HF-CSK-M6-20-A2, French; TF is countersunk)
