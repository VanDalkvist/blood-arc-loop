# Arc Loop on Blood

**Task: rewrite Arc Loop in Blood.** Start from the existing product's meaning, then migrate coherent product capabilities through native Arc Loop. The developer can change the target Vision as evidence emerges; a complete translation of implementation files is not the goal of the first release.

## Why

Arc Loop lets a developer start from incomplete intent, evolve their Vision, develop a product through meaningful Arc promises and let agents choose and test hypotheses. A rewrite needs to preserve this experience and the accumulated evidence. Every completed migration arc must show an actual working Blood capability and preserve the applicable existing behavior.

[Current native Vision v16](.arc-loop/vision/versions/vision-000016/vision.json) · [Native roadmap](ROADMAP.md) · [Product dependency order](docs/product-slice.md)

**Status: 7 of 8 arcs reached; 11/13 Vision criteria confirmed; first foundation milestone 4/4.**

- [Arc 1: Versioned Vision](.arc-loop/arcs/arc-000001/arc.json) — actual native Blood record/show/change, immutable history, criterion lineage, and addressed decisions. [Evidence](docs/evidence/vision-run-005.txt).
- [Arc 2: Complete scoped Arc lifecycle](.arc-loop/arcs/arc-000002/arc.json) — create, plan, assign, observe, verify, decide, assess, and linked Vision review. Real recipient failure and correction, immutable negative evidence, independent criterion replacement, and exact review replay. [Evidence](docs/evidence/arc-run-003.txt).

- [Arc 3: Cold external-work recovery](.arc-loop/arcs/arc-000003/arc.json) — actual returning agent reconstructs a relevant promise, a historical negative receipt and exact unresolved assignment, and chooses the next evidence-bound action. [Evidence](docs/evidence/recovery-run-001.txt).

- [Arc 4: Native tools](.arc-loop/arcs/arc-000004/arc.json) — independently accepted scoped owner governance and selected computational measurement, including actual concurrency and invalid-mapping negative controls. [Evidence](docs/evidence/tools-run-002.txt).
- [Arc 6: History projections](.arc-loop/arcs/arc-000006/arc.json) — independently accepted scoped native history and corrected exact case provenance. [Evidence](docs/evidence/history-correction-run-001.txt). Existing corpus interoperability subsequently verified in Arc 8.

- [Arc 5: Harness improvement and experience transfer](.arc-loop/arcs/arc-000005/arc.json) — actual independent cold executor reuse of a source-linked lesson with separate recipient evidence; changed conditions and retrospective/manual receipt limitations preserved. [Evidence](docs/evidence/experience-run-001.txt).

- [Arc 8: Historical interoperability and integrity](.arc-loop/arcs/arc-000008/arc.json) — actual supported reference schema2 Arc criteria, persisted decision integrity and research pointer metadata independently verified with unchanged bytes. [Evidence](docs/evidence/historical-correction-run-002.txt).

The [reference is Arc Loop 0.41.1](https://github.com/VanDalkvist/arc-loop/tree/v0.41.1). Seven completed scoped journeys execute in Blood 0.0.21, with independent reference replay (foundation and recovery native CI succeeded). Two later independent audits found and corrected additional evidence-addressing and record-admission defects; the original negative Runs are retained. The project tools, memory, history and delivery modules are in active development; their partial implementations and exploratory tests do not close their arcs. Scoped Linux addressed CLI only; additional recovery modes, project tools, alternate selectors, analytics, agent installation/skill, MCP, and shipped toolboxes remain open. No full parity or performance claim.

## Run the experiment

Install the official [Blood 0.0.21 toolchain](https://github.com/anomalyco/blood) on a supported Linux environment with a native linker, then:

```sh
blood check
blood test
blood build -o /tmp/arc-loop-blood
/tmp/arc-loop-blood --help
```

The [native CI workflow](.github/workflows/vision.yml) builds the pinned reference and reproduces both actual journeys. The [Arc fixture](tests/arc.test.mjs) creates a disposable release-readiness CLI, changes its real Git source revision and verifies the actual recipient output. Node orchestrates the acceptance test and runs that synthetic product; the candidate itself is the native Blood executable.

```sh
BLOOD_CLI=/tmp/arc-loop-blood REFERENCE_CLI=/path/to/arc-loop-0.41.1/dist/composition/arc-loop.js node --test tests/vision.test.mjs tests/arc.test.mjs
```

Native Run assignments bind the actual executable identity; older instrument receipts are reported as historical. Exact addressed verification validates the requested check. Prior failures remain in the native project records and Git history.
