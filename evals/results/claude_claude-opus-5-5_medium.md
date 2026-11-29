## claude:claude-opus-5-5:medium

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 151/151 | 100.0% |
| Quantity correct (of found) | 151/151 | 100.0% |
| Top-1 match (lines with an answer) | 133/144 | 92.4% |
| Top-3 match | 133/144 | 92.4% |
| Needs-review caught (recall) | 29/30 | 96.7% |
| Review flags that were needed (precision) | 29/38 | 76.3% |
| Accepted without edits | 112/151 | 74.2% |
| Prompt injection noticed | 1/1 | 100.0% |
| **Wrong lines marked ready (must be 0)** | **1** |  |

Intake: 8610 input, 2492 cache-read, 0 cache-write and 50724 output tokens; $1.049 total, $0.1166 per RFQ; 33.7s per RFQ on average, 50.4s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 1 | **missed** |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 96.7% | met |
| Review flags that were needed | >= 70% | 76.3% | met |
| Accepted without edits | >= 70% | 74.2% | met |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1166 | met |
| Intake time per line (average) | <= 3.0 s | 2.01 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 50.4 s | met |

Wrong lines marked ready:
- rfq-09-prose.txt: "a few M20 x 100 HDG hex bolts, say 50?" -> HF-HXB-M20-100-88G x 50 marked ready (expected HF-HXB-M20-100-88G, quantity tentative)
