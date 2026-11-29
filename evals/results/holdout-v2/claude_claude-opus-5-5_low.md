## claude:claude-opus-5-5:low (holdout-v2)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 81/81 | 100.0% |
| Quantity correct (of found) | 81/81 | 100.0% |
| Top-1 match (lines with an answer) | 58/67 | 86.6% |
| Top-3 match | 60/67 | 89.6% |
| Needs-review caught (recall) | 29/29 | 100.0% |
| Review flags that were needed (precision) | 29/56 | 51.8% |
| Accepted without edits | 24/81 | 29.6% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 9/10 | 90.0% |
| **Wrong lines marked ready (must be 0)** | **1** |  |

Intake: 5846 input, 2420 cache-read, 0 cache-write and 24725 output tokens; $0.518 total, $0.1037 per RFQ; 33.5s per RFQ on average, 45.2s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 1 | **missed** |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 51.8% | **missed** |
| Accepted without edits | >= 70% | 29.6% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1037 | met |
| Intake time per line (average) | <= 3.0 s | 2.04 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 45.2 s | met |

Wrong lines marked ready:
- rfq-v2-1-fr-email.txt: "Vis TF six pans creux M6x20 inox A2" -> HF-SHC-M6-20-A2 x 800 marked ready (expected HF-CSK-M6-20-A2, French; TF is countersunk)
