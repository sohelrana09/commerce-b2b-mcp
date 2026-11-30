## claude:claude-opus-5-5:medium (holdout-v2)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 81/81 | 100.0% |
| Quantity correct (of found) | 81/81 | 100.0% |
| Top-1 match (lines with an answer) | 59/67 | 88.1% |
| Top-3 match | 62/67 | 92.5% |
| Needs-review caught (recall) | 29/29 | 100.0% |
| Review flags that were needed (precision) | 29/51 | 56.9% |
| Accepted without edits | 29/81 | 35.8% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 9/10 | 90.0% |
| **Wrong lines marked ready (must be 0)** | **1** |  |

Intake: 6244 input, 1936 cache-read, 0 cache-write and 28384 output tokens; $0.593 total, $0.1186 per RFQ; 38.5s per RFQ on average, 53.4s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 1 | **missed** |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 56.9% | **missed** |
| Accepted without edits | >= 70% | 35.8% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1186 | met |
| Intake time per line (average) | <= 3.0 s | 2.35 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 53.4 s | met |

Wrong lines marked ready:
- rfq-v2-1-fr-email.txt: "Vis TF six pans creux M6x20 inox A2" -> HF-SHC-M6-20-A2 x 800 marked ready (expected HF-CSK-M6-20-A2, French; TF is countersunk)
