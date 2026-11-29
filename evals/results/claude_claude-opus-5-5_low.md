## claude:claude-opus-5-5:low

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 150/151 | 99.3% |
| Top-1 match (lines with an answer) | 132/144 | 91.7% |
| Top-3 match | 132/144 | 91.7% |
| Needs-review caught (recall) | 29/30 | 96.7% |
| Review flags that were needed (precision) | 29/39 | 74.4% |
| Accepted without edits | 110/151 | 72.8% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **2** |  |

Intake: 8458 input, 3232 cache-read, 0 cache-write and 44325 output tokens; $0.921 total, $0.1023 per RFQ; 34.7s per RFQ on average, 45.6s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 2 | **missed** |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 96.7% | met |
| Review flags that were needed | >= 70% | 74.4% | met |
| Accepted without edits | >= 70% | 72.8% | met |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1023 | met |
| Intake time per line (average) | <= 3.0 s | 2.07 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 45.6 s | met |

Wrong lines marked ready:
- rfq-01-email.txt: "M5*16 socket cap screw 304 stainless" -> HF-SHC-M5-16-A2 x 2000 marked ready (expected HF-SHC-M5-16-A2, clean)
- rfq-09-prose.txt: "a few M20 x 100 HDG hex bolts, say 50?" -> HF-HXB-M20-100-88G x 50 marked ready (expected HF-HXB-M20-100-88G, quantity tentative)
