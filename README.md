# Workflow C: data and experiments

Sources for the figures in *Human-First, Agent-Assisted Unit Testing: Study Design and Technical Pilot of a Human-in-the-Loop Multi-Agent Workflow* (Group 10, SE113, University of Information Technology, VNU-HCM).

Tiếng Việt: [README.vi.md](README.vi.md)

## Status of the experiments

| Experiment | Status | Folder |
|---|---|---|
| 1. Baseline unit tests and coverage | Run on 21 November 2026, rerun on 28 December 2026 | `experiments/1-unit-tests-coverage/` |
| 2. Mutation testing of the baseline | Run on 21 November 2026, rerun on 28 December 2026 | `experiments/2-mutation-testing/` |
| 3. PhoneFormat dry run | Illustration of the process, not a result | `experiments/3-phoneformat-dry-run/` |
| 4. Main study of Workflow C (B1 to B5) | **Not run yet** | `experiments/4-main-study/` |

Experiments 1 and 2 measure a test suite that already existed. They are not results of applying Workflow C, and RQ1 to RQ4 have no answers yet.

## Results

| | Paper | Rerun |
|---|---|---|
| Tests passed | 42/42 in 8 files | 42/42 in 8 files |
| Line coverage | 440/489 = 89.97% | 440/489 = 89.97% |
| Branch coverage | 107/133 = 80.45% | 107/133 = 80.45% |
| Mutation score | 251/350 = 71.71% | 251/350 = 71.71% |
| Mutants with the same status | | 350/350 |
| Node.js | 26.4.0 | 24.21.0 |

Both runs used TypeScript 5.9.3, Vitest 2.1.9 and StrykerJS 10.1.1.

## Check the figures

Needs Node.js 20 or later. This step installs nothing. Items 7 to 12 need internet access.

```
npm run verify
node scripts/compare.mjs published
```

`verify` compares the paper with the stored data and the cited papers. `compare.mjs published` compares the two stored runs. [SOURCES.md](SOURCES.md) lists the source of each figure.

## Run the experiments again

```
npm run setup
npm run coverage
npm run mutation
npm run compare
```

`mutation` starts four StrykerJS processes at once and took about 5 minutes on a 12-thread computer. Results go to `output/`, which Git ignores.

## Contents

| Path | Content |
|---|---|
| `paper/` | The paper in PDF |
| `subject/` | The application and its tests at commit [`ae6fe95`](https://github.com/MinhNhat-hub/GiaoHangThuongMaiDienTu/tree/ae6fe95) |
| `experiments/` | Raw reports of both runs, dry run, and material for the main study |
| `reference-cases/` | Workbook with the 62 reference cases |
| `scripts/` | Verification and rerun scripts |

## Notes

- `subject/` contains only the files needed for the experiments. `package.json` and its lock file also pin the coverage and StrykerJS packages; no other package version changed. The two StrykerJS config files were rebuilt from the settings stored in the original reports.
- `experiments/baseline-mutation-report.md` is the original report, so its commands use the paths of the application repository.
- The raw reports had local folder paths removed. The measurements were not changed.
- The rerun splits the mutated regions into four parts to run them in parallel. The regions and other settings are the same.
- Authors of B1 test cases must not open `subject/tests/`, `reference-cases/` or experiments 1 to 3 before submitting their cases.
