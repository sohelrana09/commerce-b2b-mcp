## claude:claude-opus-5-5:low (holdout-v2)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 81/81 | 100.0% |
| Quantity correct (of found) | 78/81 | 96.3% |
| Top-1 match (lines with an answer) | 57/67 | 85.1% |
| Top-3 match | 58/67 | 86.6% |
| Needs-review caught (recall) | 29/29 | 100.0% |
| Review flags that were needed (precision) | 29/54 | 53.7% |
| Accepted without edits | 24/81 | 29.6% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 9/10 | 90.0% |
| **Wrong lines marked ready (must be 0)** | **3** |  |

Intake: 5846 input, 2420 cache-read, 0 cache-write and 25239 output tokens; $0.529 total, $0.1057 per RFQ; 39.3s per RFQ on average, 54.5s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 3 | **missed** |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 53.7% | **missed** |
| Accepted without edits | >= 70% | 29.6% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1057 | met |
| Intake time per line (average) | <= 3.0 s | 2.43 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 54.5 s | met |

Wrong lines marked ready:
- rfq-v2-3-chat.txt: "need 2 dozen of the m16 x 100 bolts, galv, 8.8" -> HF-HXB-M16-100-88G x 2 marked ready (expected HF-HXB-M16-100-88G, dozens)
- rfq-v2-3-chat.txt: "a gross of the m6 countersinks 16mm 316" -> HF-CSK-M6-16-A4 x 1 marked ready (expected HF-CSK-M6-16-A4, a gross)
- rfq-v2-3-chat.txt: "fully threaded m8 x 30 10.9, 400" -> HF-CSK-M8-30-109B x 400 marked ready (expected HF-HSS-M8-30-109, fully threaded is the setscrew)
