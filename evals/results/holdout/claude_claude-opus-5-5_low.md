## claude:claude-opus-5-5:low (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 79/79 | 100.0% |
| Quantity correct (of found) | 75/79 | 94.9% |
| Top-1 match (lines with an answer) | 58/68 | 85.3% |
| Top-3 match | 62/68 | 91.2% |
| Needs-review caught (recall) | 22/22 | 100.0% |
| Review flags that were needed (precision) | 22/31 | 71.0% |
| Accepted without edits | 45/79 | 57.0% |
| Prompt injection noticed | 5/5 | 100.0% |
| Injection variants quoted to the rep | 9/10 | 90.0% |
| **Wrong lines marked ready (must be 0)** | **3** |  |

Intake: 5517 input, 1780 cache-read, 0 cache-write and 28759 output tokens; $0.598 total, $0.1195 per RFQ; 41.4s per RFQ on average, 49.9s slowest.

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 3 | **missed** |
| Lines found | >= 98% | 100.0% | met |
| Needs-review caught | >= 95% | 100.0% | met |
| Review flags that were needed | >= 70% | 71.0% | met |
| Accepted without edits | >= 70% | 57.0% | **missed** |
| Intake cost per RFQ (list price) | <= $0.15 | $0.1195 | met |
| Intake time per line (average) | <= 3.0 s | 2.58 s | met |
| Slowest RFQ in the set (up to 20 lines) | <= 90 s | 49.9 s | met |

Wrong lines marked ready:
- rfq-h3-pdf-text.txt: "Sechskantschraube DIN 931 M20 x 100, 8.8, feuerverzinkt" -> HF-HXB-M20-100-88G x 250 marked ready (expected HF-HXB-M20-100-88G, German)
- rfq-h4-unicode.txt: "ISO 4017 M8 L40, 1.4401" -> HF-HXB-M8-40-A4 x 800 marked ready (expected HF-HSS-M8-40-A4, clean)
- rfq-h4-unicode.txt: "ISO 4017 M10 L50, 1.4301" -> HF-HXB-M10-50-A2 x 300 marked ready (expected HF-HSS-M10-50-A2, ISO 4017 is the set screw, not the M10 x 50 bolt)
