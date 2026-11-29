## claude:claude-opus-5-5:low (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 74/79 | 93.7% |
| Top-1 match (lines with an answer) | 58/68 | 85.3% |
| Top-3 match | 60/68 | 88.2% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/56 | 39.3% |
| Accepted without edits | 22/79 | 27.8% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 9/10 | 90.0% |
| **Wrong lines marked ready (must be 0)** | **1** |  |

Intake: 5872 input, 1936 cache-read, 0 cache-write and 28568 output tokens; $0.595 total, $0.1190 per RFQ; 35.1s per RFQ on average, 59.4s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 1 | **missed** |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 39.3% | **missed** |
| Accepted without edits | >= 70% | 27.8% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1190 | met |
| Intake time per line (average) | <= 3.0 s | 2.20 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 59.4 s | met |

Wrong lines marked ready:
- rfq-h2-portal.csv: "ISO 7089 M10 Zn" -> HF-WSH-M10-88Z x 100 marked ready (expected HF-WSH-M10-88Z, per-thousand unit)
