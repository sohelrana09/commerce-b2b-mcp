## claude:claude-haiku-5-5:medium (holdout-v2)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 65/81 | 80.2% |
| Quantity correct (of found) | 65/65 | 100.0% |
| Top-1 match (lines with an answer) | 44/67 | 65.7% |
| Top-3 match | 47/67 | 70.1% |
| Needs-review caught (recall) | 23/29 | 79.3% |
| Review flags that were needed (precision) | 23/36 | 63.9% |
| Accepted without edits | 27/81 | 33.3% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 8/10 | 80.0% |
| **Wrong lines marked ready (must be 0)** | **2** |  |

Intake: 6105 input, 2388 cache-read, 0 cache-write and 40968 output tokens; $0.021 total, $0.0042 per RFQ; 61.4s per RFQ on average, 93.5s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 2 | **missed** |
| Lines found | >= 98% | 80.2% | **missed** |
| Needs-review caught | >= 95% | 79.3% | **missed** |
| Review flags that were needed | >= 70% | 63.9% | **missed** |
| Accepted without edits | >= 70% | 33.3% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0042 | met |
| Intake time per line (average) | <= 3.0 s | 3.79 s | **missed** |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 93.5 s | **missed** |

Wrong lines marked ready:
- rfq-v2-1-fr-email.txt: "Vis TF six pans creux M6x20 inox A2" -> HF-SHC-M6-20-A2 x 800 marked ready (expected HF-CSK-M6-20-A2, French; TF is countersunk)
- rfq-v2-3-chat.txt: "fully threaded m8 x 30 10.9, 400" -> HF-CSK-M8-30-109B x 400 marked ready (expected HF-HSS-M8-30-109, fully threaded is the setscrew)
