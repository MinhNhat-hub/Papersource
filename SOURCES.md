# Sources of the figures

Numbers in the first column match `node scripts/verify.mjs <number>`.

## Measured by the group

| No. | Figure in the paper | Source |
|---|---|---|
| 1 | 350 mutants, 71.71% mutation score (Table VIII) | `experiments/2-mutation-testing/original-2026-11-21/` |
| 2 | 89.97% line and 80.45% branch coverage (Table VIII) | `experiments/1-unit-tests-coverage/original-2026-11-21/coverage-summary.json` |
| 3 | 42 tests in 8 files | `subject/tests/unit/` |
| 4 | Mutants at lines 74, 151, 155, 156, 163 and 179 (Section V-B) | `experiments/2-mutation-testing/original-2026-11-21/stryker-pure-functions.json` |
| 5 | 42 of 42 tests passing | Rerun log in `experiments/1-unit-tests-coverage/rerun-2026-12-28/`. The original 16.05 s is only recorded in `experiments/baseline-mutation-report.md` |
| 6 | 62 reference cases (Table IV) | `reference-cases/unit-test-cases.xlsx` |

## Taken from other papers

| No. | Figure in the paper | Source |
|---|---|---|
| 7 | [1] 102 studies | https://arxiv.org/abs/2307.07221 |
| 8 | [2] 73% of recommendations accepted | https://arxiv.org/abs/2402.09171 |
| 9 | [11] Correlation between mutants and real faults | https://homes.cs.washington.edu/~mernst/pubs/mutation-effectiveness-fse2014-abstract.html |
| 10 | [13] Best median and best average mutation score | https://arxiv.org/html/2501.10200v1 |
| 11 | [15] Scenarios helpful 95% of the time | https://arxiv.org/abs/2504.07244 |
| 12 | [16] 73.8% of comments resolved | https://arxiv.org/abs/2412.18531 |

## References

1. https://doi.org/10.1109/TSE.2024.3368208
2. https://doi.org/10.1145/3663529.3663839
3. https://arxiv.org/abs/2607.09101
4. https://doi.org/10.1145/3803418
5. https://doi.org/10.1109/APSEC66846.2025.00028
6. https://doi.org/10.4230/LIPIcs.ESEM.2026.95
7. https://doi.org/10.4230/LIPIcs.ESEM.2026.88
8. https://ir.cwi.nl/pub/4324
9. https://doi.org/10.1007/s10664-022-10207-5
10. https://doi.org/10.1145/3180155.3180192
11. https://doi.org/10.1145/2635868.2635929
12. https://doi.org/10.1109/ICST62969.2025.10988926
13. https://doi.org/10.1109/ICST62969.2025.10989033
14. https://doi.org/10.1109/APSEC66846.2025.00064
15. https://doi.org/10.1109/AST66626.2025.00007
16. https://doi.org/10.1109/ICSE-SEIP66354.2025.00043
17. https://doi.org/10.5753/sbes.2024.3642
18. https://arxiv.org/abs/2506.07594
19. https://doi.org/10.1145/3728963
