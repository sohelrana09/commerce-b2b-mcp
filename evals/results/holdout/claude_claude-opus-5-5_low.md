## claude:claude-opus-5-5:low (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 76/79 | 96.2% |
| Top-1 match (lines with an answer) | 53/68 | 77.9% |
| Top-3 match | 57/68 | 83.8% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/57 | 38.6% |
| Accepted without edits | 20/79 | 25.3% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 9/10 | 90.0% |
| **Wrong lines marked ready (must be 0)** | **2** |  |

Intake: 5799 input, 2420 cache-read, 0 cache-write and 21787 output tokens; $0.459 total, $0.0919 per RFQ; 32.5s per RFQ on average, 43.1s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 2 | **missed** |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 38.6% | **missed** |
| Accepted without edits | >= 70% | 25.3% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0919 | met |
| Intake time per line (average) | <= 3.0 s | 2.06 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 43.1 s | met |

Wrong lines marked ready:
- rfq-h4-unicode.txt: "ISO 4762 M6 L16, 1.4301" -> HF-SHC-M6-16-A4 x 1500 marked ready (expected HF-SHC-M6-16-A2, clean)
- rfq-h4-unicode.txt: "ISO 4762 M6 L30, 1.4301" -> HF-SHC-M6-30-A4 x 1500 marked ready (expected HF-SHC-M6-30-A2, clean)
