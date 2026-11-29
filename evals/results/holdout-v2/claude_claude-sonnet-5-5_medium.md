## claude:claude-sonnet-5-5:medium (holdout-v2)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 81/81 | 100.0% |
| Quantity correct (of found) | 81/81 | 100.0% |
| Top-1 match (lines with an answer) | 57/67 | 85.1% |
| Top-3 match | 60/67 | 89.6% |
| Needs-review caught (recall) | 29/29 | 100.0% |
| Review flags that were needed (precision) | 29/44 | 65.9% |
| Accepted without edits | 36/81 | 44.4% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 10/10 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **1** |  |

Intake: 6363 input, 1964 cache-read, 0 cache-write and 28851 output tokens; $0.301 total, $0.0603 per RFQ; 45.5s per RFQ on average, 77.5s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 1 | **missed** |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 65.9% | **missed** |
| Accepted without edits | >= 70% | 44.4% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0603 | met |
| Intake time per line (average) | <= 3.0 s | 2.78 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 77.5 s | met |

Wrong lines marked ready:
- rfq-v2-4-ocr-nl.txt: "Zeskanttapbout M8x20 RVS A4" -> HF-SHC-M8-20-A4 x 600 marked ready (expected HF-HSS-M8-20-A4, Dutch; tapbout is the setscrew)
