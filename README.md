# Blood × Arc Loop

A small, live engineering experiment. Blood is a new systems language; can its JSON parser replace one slice of Arc Loop without changing the existing record contract?

**Result: reject the direct substitution.** The actual Arc Loop 0.41.1 reference passed 17/17 frozen cases. Blood 0.0.21 ran three native characterization tests: it accepted plain, escaped and nested duplicate keys that Arc Loop rejected. The unmodified parser is therefore ineligible. No throughput benchmark or migration was attempted.

## See the decision

[Experiment, side-by-side cases and native receipts](docs/experiment.md) · [Arc 1](.arc-loop/arcs/arc-000001/arc.json) · [Failed Run](.arc-loop/arcs/arc-000001/loops/loop-000001/turns/turn-000001/runs/run-000001/result.json) · [actual Blood CI](https://github.com/VanDalkvist/blood-arc-loop/actions/runs/52605674838)

## Reproduce the baseline

Use the workspace's [shared Arc Loop setup](https://github.com/VanDalkvist/projects-home/blob/main/tools/setup/arc-loop-cli.sh) in this checkout, then run `npm test` with the historical Arc Loop 0.41.1 instrument. The probe imports the exact installed records module because this is an isolated source-level investigation, not a public SDK or integration contract. It fails on an unreviewed newer version. Read the actual raw fixture cases in `fixtures/record-contract.json`.

## Reproduce the candidate characterization

From `prototype/`, run `blood test` with the pinned Blood 0.0.21 toolchain (or use the repository's manually triggered workflow). These tests assert the observed mismatch; green tests establish the reason for rejecting the replacement. They are not migration tests. Source-level reference: [Arc Loop v0.41.1](https://github.com/VanDalkvist/arc-loop/tree/v0.41.1/src/modules/records) · [Blood v0.0.21 JSON contract](https://github.com/anomalyco/blood/blob/v0.0.21/std/json.blood).

Only after full semantic parity would we benchmark the same workload and measurement scope. The existing canonical serialization and SHA-256 boundary in Node is unchanged. The production Arc Loop repository is untouched.

## The bigger engineering question

A whole-product migration would only be useful if developers and agents can continue a project with the same Vision, Arc promises, frozen predictions, assignments, Run observations, and decisions; recover unfinished work after an interruption; preserve negative receipts and prior confirmations; and reach the same next action without extra manual bookkeeping. The parser experiment above tests exactly one necessary constraint and refutes one implementation choice. It says nothing about the feasibility of a Blood-based Arc Loop product overall.

**Proposed next experiment (not implemented):** compare a bounded read-only `prepare` candidate with the existing Arc Loop CLI on one synthetic but complete project: one reached Arc, one open Arc with a rejected Turn, one pending assigned Run and a current Vision. Can an agent returning cold recover the relevant promise, unresolved evidence, and available next action with the same meaning and no additional human step? Preserve strict record errors, source addresses, and existing receipts; then measure the same real command only after behavioral equivalence. Use native Blood tools where sufficient; keep the existing production CLI unchanged. This is a more product-level migration question than parser throughput.
