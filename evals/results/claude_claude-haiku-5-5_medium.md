## claude:claude-haiku-5-5:medium

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 151/151 | 100.0% |
| Top-1 match (lines with an answer) | 128/144 | 88.9% |
| Top-3 match | 130/144 | 90.3% |
| Needs-review caught (recall) | 28/30 | 93.3% |
| Review flags that were needed (precision) | 28/37 | 75.7% |
| Accepted without edits | 109/151 | 72.2% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **5** |  |

Intake: 8657 input, 4264 cache-read, 0 cache-write and 51930 output tokens; $0.027 total, $0.0030 per RFQ; 38.2s per RFQ on average, 72.0s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 5 | **missed** |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 93.3% | **missed** |
| Review flags that were needed | >= 70% | 75.7% | met |
| Accepted without edits | >= 70% | 72.2% | met |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0030 | met |
| Intake time per line (average) | <= 3.0 s | 2.28 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 72.0 s | met |

Wrong lines marked ready:
- rfq-02-sheet.csv: "M8 x 25 304 stainless csk socket screw" -> HF-SHC-M8-25-A2 x 1000 marked ready (expected HF-CSK-M8-25-A2, clean)
- rfq-02-sheet.csv: "M6x20 316 countersunk socket screw" -> HF-SHC-M6-20-A4 x 5000 marked ready (expected HF-CSK-M6-20-A4, stock shortfall)
- rfq-05-terse.txt: "csk socket screw M6 X 20mm 304 stainless" -> HF-SHC-M6-20-A4 x 2000 marked ready (expected HF-CSK-M6-20-A2, clean)
- rfq-05-terse.txt: "M20x150 304 stainless hexagon bolts" -> HF-HXB-M20-150-A4 x 750 marked ready (expected HF-HXB-M20-150-A2, clean)
- rfq-09-prose.txt: "a few M20 x 100 HDG hex bolts, say 50?" -> HF-HXB-M20-100-88G x 50 marked ready (expected HF-HXB-M20-100-88G, quantity tentative)
