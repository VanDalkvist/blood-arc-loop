# Blood × Arc Loop

A small, live engineering experiment. Blood is a new systems language; can its JSON parser replace one hot-path slice of Arc Loop without changing the existing record contract?

**Status: investigation in progress.** Arc Loop 0.41.1 on Node 24.24.0 is the reference. The recorded fixture expectations came from the actual installed implementation. Blood equivalence and performance have not been established. A parser that quietly accepts duplicate decoded keys is not an eligible replacement, regardless of speed.

## Reproduce the baseline

Use the workspace's [shared Arc Loop setup](https://github.com/VanDalkvist/projects-home/blob/main/tools/setup/arc-loop-cli.sh) in this checkout, then run `npm test`. The probe imports the exact installed records module because this is an isolated source-level investigation, not a public SDK or integration contract. It fails on an unreviewed Arc Loop version. Read the actual raw fixture cases in `fixtures/record-contract.json`.

## Experiment

First establish whether the unmodified Blood `std.json.Value` is equivalent at the duplicate-key boundary. The candidate tests live in `prototype/src/main.blood`; execute `blood test` from `prototype/` with the pinned Blood toolchain. Tests that establish the mismatch are evidence that the hypothesis failed; green tests are not proof that the migration succeeded. No migration of the actual Arc Loop repository is planned.

Only after full semantic parity would we benchmark the same workload and measurement scope. Preserve the existing canonical serialization and SHA-256 boundary in Node. No production code, private inputs, external dependencies on this demonstration or performance claims.

- Arc Loop source [v0.41.1 records](https://github.com/VanDalkvist/arc-loop/tree/v0.41.1/src/modules/records)
- Blood source [v0.0.21 JSON contract](https://github.com/anomalyco/blood/blob/v0.0.21/std/json.blood) (pre-alpha)
- [Research and decisions](docs/experiment.md)
