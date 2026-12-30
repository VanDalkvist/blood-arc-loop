# Native provider SDK v1

The public provider boundary is a versioned JSON manifest and native executable ABI, not a JavaScript loader. See [manifest-v1.schema.json](manifest-v1.schema.json) for the editor-facing descriptor envelope. The installed host additionally checks unique tool IDs, its closed input schema profile, paths, executable identity and selected fingerprints. Passing the editor schema is not a successful preflight.

A project-local package under `.arc-loop/tools/<package>` declares `package.json` with exactly name, a numeric three-component version, and exports mapping `./arc-loop-tools` to a relative descriptor member. An installed first-party package may be selected from the distribution resources; project-local packages take precedence. No arbitrary remote code is downloaded or run by discovery.

The provider is a native ELF executable. The host starts it directly with three argv values:

1. Operation from the descriptor.
2. JSON payload validated against the declared input schema.
3. JSON context: projectDir and owner-approved settings; a scoped read-only Arc snapshot for a Sensor that requests `arc`, or lesson headings for a Guide, with explicit optional read errors.

Write exactly one JSON result to stdout. Exit nonzero on handler failure. Do not write diagnostic logs to stdout. A Gate has no read ports and its response does not itself authorize a product decision. The owner selects trusted code; this is not an OS process sandbox.

A computational Sensor may declare a measurement contract with `contract`, `criterion`, `entry`, `input`, and `interpret`. The input operation receives `{target,revision,source}` with an empty context, and returns the payload. The interpret operation receives the exact response and `{target,revision}`; returns `{outcome,observed,coverage?}`, where outcome is PASS, FAIL or INCONCLUSIVE. PASS/FAIL require exact coverage `{target,revision}`. Both recipe operations must be pure. The host records exact response and before/after target identity before interpretation; changed target, missing coverage or unavailable historical contract cannot become a fresh green result.

Use `arc-loop tools preflight <package>` to inspect the installed provider; it does not execute handlers. The owner may then `arc-loop tools add <package>`, inspect `tools list`, and call a selected tool through CLI or stdio MCP. Changing a provider's bytes invalidates existing active discovery until explicitly reattached. Native input schema support is the closed profile in `modules/tools/schema.blood` and `pattern.blood`; unsupported keywords fail before invocation. This distribution does not claim JS SDK binary compatibility or all JSON Schema 2020-12 evaluation keywords.

The installed `example/` is a standalone Blood package with no Arc Loop source dependency. In a disposable project, copy its package source into `.arc-loop/tools/example-guide`, run `blood build --release -o provider` in that directory, then run `arc-loop tools preflight example-guide`, `arc-loop tools add example-guide` and `arc-loop tools call example-guide --payload '{"task":"Show a report"}'`. Preflight never runs it; explicit owner attachment selects it.
