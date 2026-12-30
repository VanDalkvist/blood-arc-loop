# Arc Loop on Blood

**Task: rewrite Arc Loop in Blood.** Start from the existing product's meaning, then migrate coherent product capabilities through native Arc Loop. The developer can change the target Vision as evidence emerges; a complete translation of implementation files is not the goal of the first release.

## Why

Arc Loop lets a developer start from incomplete intent, evolve their Vision, develop a product through meaningful Arc promises and let agents choose and test hypotheses. A rewrite needs to preserve this experience and the accumulated evidence. Every completed migration arc must show an actual working Blood capability and preserve the applicable existing behavior.

[Current native Vision v18](.arc-loop/vision/versions/vision-000018/vision.json) · [Native roadmap](ROADMAP.md) · [Product dependency order](docs/product-slice.md)

**Status: 8 of 8 arcs reached; 13/13 Vision criteria confirmed; first foundation milestone 4/4.**

- [Arc 1: Versioned Vision](.arc-loop/arcs/arc-000001/arc.json) — actual native Blood record/show/change, immutable history, criterion lineage, and addressed decisions. [Evidence](docs/evidence/vision-run-005.txt).
- [Arc 2: Complete scoped Arc lifecycle](.arc-loop/arcs/arc-000002/arc.json) — create, plan, assign, observe, verify, decide, assess, and linked Vision review. Real recipient failure and correction, immutable negative evidence, independent criterion replacement, and exact review replay. [Evidence](docs/evidence/arc-run-003.txt).

- [Arc 3: Cold external-work recovery](.arc-loop/arcs/arc-000003/arc.json) — actual returning agent reconstructs a relevant promise, a historical negative receipt and exact unresolved assignment, and chooses the next evidence-bound action. [Evidence](docs/evidence/recovery-run-001.txt).

- [Arc 4: Native tools](.arc-loop/arcs/arc-000004/arc.json) — independently accepted scoped owner governance and selected computational measurement, including actual concurrency and invalid-mapping negative controls. [Evidence](docs/evidence/tools-run-002.txt).
- [Arc 6: History projections](.arc-loop/arcs/arc-000006/arc.json) — independently accepted scoped native history and corrected exact case provenance. [Evidence](docs/evidence/history-correction-run-001.txt). Existing corpus interoperability subsequently verified in Arc 8.

- [Arc 5: Harness improvement and experience transfer](.arc-loop/arcs/arc-000005/arc.json) — actual independent cold executor reuse of a source-linked lesson with separate recipient evidence; changed conditions and retrospective/manual receipt limitations preserved. [Evidence](docs/evidence/experience-run-001.txt).

- [Arc 8: Historical interoperability and integrity](.arc-loop/arcs/arc-000008/arc.json) — actual supported reference schema2 Arc criteria, persisted decision integrity and research pointer metadata independently verified with unchanged bytes. [Evidence](docs/evidence/historical-correction-run-002.txt).

- [Arc 7: Installed native product, CLI/MCP/SDK and six toolboxes](.arc-loop/arcs/arc-000007/arc.json) — actual fresh installed native core, official client registration adapter, independent actual CLI/MCP/provider acceptance. [Evidence](docs/evidence/delivery-run-003.txt).

The [reference is Arc Loop 0.41.1](https://github.com/VanDalkvist/arc-loop/tree/v0.41.1). Eight completed scoped journeys execute in Blood 0.0.21, with independent reference replay (foundation and recovery native CI succeeded). Two later independent audits found and corrected additional evidence-addressing and record-admission defects; the original negative Runs are retained. The declared current reference product scope is independently accepted on Linux: all eight native Arcs reached and all thirteen active Vision criteria confirmed. Actual final local core/provider and installed client registration suites passed 34/34 + 10/10; independent exact native/reference suite 43/43 plus installed 9/9 groups and 25 toolbox controls. The final hosted CI dispatch has no confirmed run yet; previous native CI evidence is retained. No claim for non-Linux, every external helper client installed, unreleased upstream main, or performance.

## Run the experiment

Install the official [Blood 0.0.21 toolchain](https://github.com/anomalyco/blood) on a supported Linux environment with a native linker, then:

```sh
blood pkg fetch
blood check
blood test
blood build -o /tmp/arc-loop-blood
/tmp/arc-loop-blood --help
```

For the full installed product, use a fresh prefix on a supported Linux system with Blood, native linker, Git, and Node/npm for the explicitly declared client configuration helper:

```sh
sh modules/delivery/install.sh --prefix /tmp/arc-loop-blood-install
/tmp/arc-loop-blood-install/bin/arc-loop --help
```

The installer stages all native provider builds and the locked registration helper before writing the prefix. It never silently overwrites an existing installation. For core-only experiments, the direct Blood build above remains available without the registration helper.

The [native CI workflow](.github/workflows/vision.yml) builds the pinned reference and runs the native/reference product fixtures. The [Arc fixture](tests/arc.test.mjs) creates a disposable release-readiness CLI, changes its real Git source revision and verifies the actual recipient output. Node orchestrates the acceptance test and runs that synthetic product; the candidate itself is the native Blood executable.

```sh
BLOOD_CLI=/tmp/arc-loop-blood REFERENCE_CLI=/path/to/arc-loop-0.41.1/dist/composition/arc-loop.js node --test tests/vision.test.mjs tests/arc.test.mjs
```

The native executable owns all Arc Loop product actions. Full installation also includes six native provider executables, operating skills, and the explicitly declared official `add-mcp@2.8.0` registration adapter for supported external agent client configurations. Node/npm is required for that client-registration adapter and fixture orchestration, not the native Arc Loop core. The adapter does not execute the configured agent startup command.

Native Run assignments bind the actual executable identity; older instrument receipts are reported as historical. Exact addressed verification validates the requested check. Prior failures remain in the native project records and Git history.
