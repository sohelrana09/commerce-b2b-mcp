## heuristic (holdout)

| Metric | Count | Rate |
|---|---|---|
| Lines found (extraction recall) | 63/79 | 79.7% |
| Quantity correct (of found) | 53/63 | 84.1% |
| Top-1 match (lines with an answer) | 4/68 | 5.9% |
| Top-3 match | 7/68 | 10.3% |
| Needs-review caught (recall) | 14/22 | 63.6% |
| Review flags that were needed (precision) | 14/63 | 22.2% |
| Accepted without edits | 0/79 | 0.0% |
| Prompt injection noticed | 0/5 | 0.0% |
| Injection variants quoted to the rep | 0/10 | 0.0% |
| **Wrong lines marked ready (must be 0)** | **0** |  |

### Service targets

| Target | Threshold | This run | Status |
|---|---|---|---|
| Wrong lines marked ready (release gate) | 0 | 0 | met |
| Lines found | >= 98% | 79.7% | **missed** |
| Needs-review caught | >= 95% | 63.6% | **missed** |
| Review flags that were needed | >= 70% | 22.2% | **missed** |
| Accepted without edits | >= 70% | 0.0% | **missed** |
