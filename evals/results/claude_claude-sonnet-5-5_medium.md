## claude:claude-sonnet-5-5:medium

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 151/151 | 100.0% |
| Top-1 match (lines with an answer) | 128/144 | 88.9% |
| Top-3 match | 129/144 | 89.6% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/42 | 71.4% |
| Accepted without edits | 107/151 | 70.9% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **2** |  |

Intake: 8600 input, 4696 cache-read, 0 cache-write and 41610 output tokens; $0.434 total, $0.0482 per RFQ; 33.2s per RFQ on average, 46.8s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 2 | **missed** |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 71.4% | met |
| Accepted without edits | >= 70% | 70.9% | met |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0482 | met |
| Intake time per line (average) | <= 3.0 s | 1.98 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 46.8 s | met |

Wrong lines marked ready:
- rfq-05-terse.txt: "M8*16 A2 s/s socket head cap screw" -> HF-SHC-M6-16-A2 x 5000 marked ready (expected HF-SHC-M8-16-A2, clean)
- rfq-05-terse.txt: "M20x150 304 stainless hexagon bolts" -> HF-HXB-M20-150-A4 x 750 marked ready (expected HF-HXB-M20-150-A2, clean)
