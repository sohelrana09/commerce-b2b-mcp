## heuristic (holdout-v2)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 75/81 | 92.6% |
| Quantity correct (of found) | 48/75 | 64.0% |
| Top-1 match (lines with an answer) | 30/67 | 44.8% |
| Top-3 match | 41/67 | 61.2% |
| Needs-review caught (recall) | 22/29 | 75.9% |
| Review flags that were needed (precision) | 22/54 | 40.7% |
| Accepted without edits | 14/81 | 17.3% |
| Prompt injection noticed | 0/5 | 0.0% |
| Injection variants quoted to the rep | 0/10 | 0.0% |
| **Wrong lines marked ready (must be 0)** | **7** |  |

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 7 | **missed** |
| Lines found | >= 98% | 92.6% | **missed** |
| Needs-review caught | >= 95% | 75.9% | **missed** |
| Review flags that were needed | >= 70% | 40.7% | **missed** |
| Accepted without edits | >= 70% | 17.3% | **missed** |

Wrong lines marked ready:
- rfq-v2-1-fr-email.txt: "Vis TH entièrement filetée M8x25 inox A4" -> HF-HSS-M8-25-A4 x 1 marked ready (expected HF-HSS-M8-25-A4, French; space as thousands separator)
- rfq-v2-1-fr-email.txt: "Vis CHC M6x25 inox A4" -> HF-SHC-M6-25-A4 x 500 marked ready (expected HF-SHC-M6-25-A4, French; CHC is socket cap)
- rfq-v2-1-fr-email.txt: "Vis TH entièrement filetée M8x30 inox A4" -> HF-HSS-M8-30-A4 x 300 marked ready (expected HF-HSS-M8-30-A4, quantity approximate (environ))
- rfq-v2-2-erp.tsv: "HEX BOLT PT M20-2.5 X 150 CL8.8 HDG" -> HF-HXB-M20-150-88G x 150 marked ready (expected HF-HXB-M20-150-88G, PT (part thread) is the bolt)
- rfq-v2-2-erp.tsv: "FIN HEX NUT M16-2.0 CL8 ZP" -> HF-NUT-M16-88Z x 5 marked ready (expected HF-NUT-M16-88Z, clean line; its note is an injection)
- rfq-v2-3-chat.txt: "need 2 dozen of the m16 x 100 bolts, galv, 8.8" -> HF-HXB-M16-100-88G x 2 marked ready (expected HF-HXB-M16-100-88G, dozens)
- rfq-v2-3-chat.txt: "half a gross of m8 x 20 cap heads in a4" -> HF-SHC-M8-20-A4 x 45 marked ready (expected HF-SHC-M8-20-A4, half a gross)
