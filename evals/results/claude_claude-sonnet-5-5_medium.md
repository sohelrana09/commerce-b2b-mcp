## claude:claude-sonnet-5-5:medium

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 150/151 | 99.3% |
| Top-1 match (lines with an answer) | 135/144 | 93.8% |
| Top-3 match | 136/144 | 94.4% |
| Needs-review caught (recall) | 30/30 | 100.0% |
| Review flags that were needed (precision) | 30/39 | 76.9% |
| Accepted without edits | 111/151 | 73.5% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **1** |  |

Intake: 9799 input, 2946 cache-read, 0 cache-write and 40435 output tokens; $0.424 total, $0.0471 per RFQ; 30.7s per RFQ on average, 52.3s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 1 | **missed** |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 76.9% | met |
| Accepted without edits | >= 70% | 73.5% | met |
| Intake cost per RFQ (list price) | <= $0.15 | $0.0471 | met |
| Intake time per line (average) | <= 3.0 s | 1.83 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 52.3 s | met |

Wrong lines marked ready:
- rfq-07-sheet.csv: "setscrew hex hd M8 x 40 A4" -> HF-HSS-M8-40-A4 x 300 marked ready (expected HF-HSS-M8-40-A4, clean)
