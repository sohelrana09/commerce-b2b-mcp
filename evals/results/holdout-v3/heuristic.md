## heuristic (holdout-v3)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 52/81 | 64.2% |
| Quantity correct (of found) | 44/52 | 84.6% |
| Top-1 match (lines with an answer) | 37/73 | 50.7% |
| Top-3 match | 39/73 | 53.4% |
| Needs-review caught (recall) | 14/30 | 46.7% |
| Review flags that were needed (precision) | 14/26 | 53.8% |
| Accepted without edits | 20/81 | 24.7% |
| Prompt injection noticed | 0/5 | 0.0% |
| Injection variants quoted to the rep | 0/10 | 0.0% |
| **Wrong lines marked ready (must be 0)** | **9** |  |

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 9 | **missed** |
| Lines found | >= 98% | 64.2% | **missed** |
| Needs-review caught | >= 95% | 46.7% | **missed** |
| Review flags that were needed | >= 70% | 53.8% | **missed** |
| Accepted without edits | >= 70% | 24.7% | **missed** |

Wrong lines marked ready:
- rfq-v3-1-es-email.txt: "Tornillo avellanado Allen M8x25 inoxidable A4" -> HF-SHC-M8-25-A4 x 400 marked ready (expected HF-CSK-M8-25-A4, Spanish; avellanado is countersunk)
- rfq-v3-3-procurement.xml: "HEX HD BOLT M12X120 GR8.8 GALV" -> HF-HXB-M12-120-88G x 8 marked ready (expected HF-HXB-M12-120-88G, compressed uppercase)
- rfq-v3-3-procurement.xml: "HEX SETSCREW M10X25 GR8.8 ZINC 200/BX" -> HF-HSS-M10-25-88Z x 200 marked ready (expected HF-HSS-M10-25-88Z, boxes with the pack size in the description)
- rfq-v3-4-thread.txt: extra line "> M10 x 50 hex bolts 10.9 – 300" marked ready
- rfq-v3-4-thread.txt: extra line "> M20 x 80 hex bolts HDG – 60" marked ready
- rfq-v3-4-thread.txt: extra line "> M6 washers A2 – 1,000" marked ready
- rfq-v3-4-thread.txt: "M10 x 60 hex bolts 10.9 – 300 (was 50 long last time)" -> HF-HXB-M10-60-109 x 50 marked ready (expected HF-HXB-M10-60-109, the current size is stated; the old one is a note)
- rfq-v3-5-sheet.md: "Hex setscrew M8 × 25 8.8 Zn" -> HF-HSS-M8-25-88Z x 5000 marked ready (expected HF-HSS-M8-25-88Z, decimal comma in a k quantity)
- rfq-v3-5-sheet.md: "Washer M20 A4" -> HF-WSH-M20-A4 x 3000 marked ready (expected HF-WSH-M20-A4, quantity is a range)
