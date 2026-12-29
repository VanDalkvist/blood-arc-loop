# Whole-product parity: bounded scope audit

## Exact reference and candidate

- Current upstream main [94ed980a](https://github.com/VanDalkvist/arc-loop/tree/94ed980a92352a2a4a6cc9beddc6a6871f2d9e9a) declares package **0.41.1**. The actually executed released reference was [v0.41.1 / 946bac9f](https://github.com/VanDalkvist/arc-loop/tree/946bac9f505ee7c0d9f06c649d82a656cc9e19dd). The main comparison includes minor runtime source changes in artifact-store (Effect Cause and native fs binding simplification), review input (error-schema cleanup) and arc-research (validate Arc IDs in schema), plus native records and documentation. No new public command was identified by this diff. Do not equate release executable with an independently rebuilt current main.
- Main's Vision v47 adds **open** ISC-61 (evolution-testing evidence: frozen controls, independent unlike/near-match controls, negative results, calibrated meaning). It is a testing obligation rather than a demonstrated new CLI operation. No upstream confirmation transfers into Blood.
- Blood snapshot `ac720307ec68884f6580dad9e0bddde2eab4e701`, native assignment revision `69b7b91d345a3c1bc564625baef762f89347bbdb` (current corrected integration), actual native ELF SHA-256 `5a75b239957180c64bbfd9990a4d90795c9f75cd65e1ff991aae8cd07f72165a`. Five relevant local source blobs match exact Git. Snapshot Roadmap: three reached arcs (1–3), four open (4–7), Vision v13 8/13 confirmed. This is not a new whole-product judgement; separate ongoing acceptance remains independent.

## Prioritized material gaps

| Priority | Observed product difference | Existing or new scope |
|---|---|---|
| P0 | Existing current-reference Arc with schema 2 cannot be read as an Arc in Blood (actual `arc show` refusal), despite some read-only history working. | Native historical artifact interoperability and integrity corrective Arc; a distinct outcome from new-project delivery. |
| P1 | Malformed persisted Run decision with unchanged result digest is treated as valid by Blood `arc show`; reference refuses. | Same bounded record interoperability/integrity corrective scope, not a second generic architecture rewrite. |
| P1 | Project-owned Arc research pointers silently disappear from Blood `arc show`. Reference exposes resolved/missing/unsafe file pointers and decision/lesson/need provenance without reading referenced documents. | Actual existing reference capability: include in Arc 7 capability-by-capability acceptance, with core implementation as needed. |
| Open as planned | Alternate safe selector forms, installation/register/doctor, complete discoverable CLI/MCP and formatting/completions, shipped SDK toolboxes. | Existing Arc 7 criteria; do not create duplicate arcs or count command-name availability as behavior. |
| In progress as planned | Provider contract and selected measurement integrity, ordinary experience transfer, history case provenance. | Existing Arc 4–6 assigned corrections/acceptance; do not reclassify as newly uncovered. |

### P0: preserve real historical evidence, not just newly generated current records

Reference current main still contains historical schema-2 Arc records, including arcs 1, 2 and 7. A pinned local snapshot of original Arc 1 retained exact current upstream Git blobs: `arc.json` d0a673e86e7f6848dfc35f47f671ae738aed4627, `arcCriteria.json` f3dc94af65831bd3a5eaff5ae4e1e01f588a437a, `assessments/decision-000001/arcAssessment.json` 69008ebacd15502d64c5dd446264dbf6abc12ec4. On that same read-only original project snapshot:

- Release reference: `arc show arc-000001 --format json` succeeds, reached, three criteria, origin `separately-bound-to-turn`.
- Blood: `arc show arc-000001` fails with exit 2 `INVALID_IO_OR_DATA`. Current native ArcRecord admits only schema 4 with embedded criteria. This is **data** interoperability with records still used by the current product, not a request to carry old implementation code or add compatibility aliases.
- Boundaries: both paths read `history runs --arcs arc-000001` as 2 runs/2 verified/integrity ok; both read `vision show vision-000001` as 8/15. The deficiency is not a blanket failure of all historical data.

Acceptance proposal: freeze representative actual reference historical records with separately declared and turn-bound criteria, current v4 records and valid/invalid linked proof; read unchanged using native show/list/recovery/history/decision and Vision links, report actual criterion origin and missing state. No manual rewrite/backfill, no hidden old runtime. Validate representative native existing records and reject corrupted ones. A failed parse is not a successful migration. Any supported historical format must be evidence-backed rather than inferred from file counts.

### P1: persisted decision read integrity

In a disposable synthetic project, create Arc, plan, assigned Run, observed PASS and actual `arc decide` using reference. Both native paths can read the original. Independently change exactly one field in the persisted Run decision (retain original result digest): `decisionId=decision-000999`, `runId=run-000999`, `schemaVersion=999`, or empty `decision` text. Run `arc show <arc>` each time. Reference rejects each (exit 2); tested Blood returns exit 0 and exposes each invalid record. This is separate from previously fixed assessment schema and check-ID guards. Native `modules/arc/show.blood` currently checks only matching result digest when reading Run decisions. Validate address, schema and required contents before reporting; keep historical valid-shaped records readable, and test exact read/replay without mutation.

### P1: project-owned research links

In a disposable project with a genuine Arc and Vision, create project-owned `arc-loop.research.json` schema 1 with Arc-keyed items:
- `{title:"Relevant research",path:"docs/research.md"}` (existing file)
- same shape with missing file
- `{title:"Unsafe pointer",path:"../outside.md"}`
- `{title:"Prior design",decision:"vision-000001/decisions/0",need:"ISC-1"}`.

Actual reference `arc show <arc>` yields `research.status=ready`, ready existing path, missing `FILE_NOT_FOUND`, invalid `OUTSIDE_PROJECT`, ready addressed decision with need unconfirmed. Byte hashes unchanged. Blood succeeds but omits research entirely. Relevant upstream source `src/modules/arc-research/index.ts`, called by `src/modules/cli/arc.ts`; the current main further validates Arc keys. Integrate exact declared pointer, lesson and decision/need state read-only into existing Arc show acceptance; no filesystem traversal outside project, no reading documents merely because linked, no proof of application.

## Deliberate exclusions and boundaries

The actual reference `prepare --query` filters Arc ID, outcome and local criteria, not Loop question. Actual reference `arc list --query` separately covers questions; candidate existing source also searches them. No invented difference. Existing alternate selector, output and MCP delivery acceptance already belongs Arc 7. A removed internal TypeScript implementation dependency or a changed source LOC count is not product parity. Do not certify any untested command because it is listed in help, or any consumer truth from a structurally valid receipt.

No candidate code, native assessment, or production record was changed by this audit. Findings concern exact scoped actual read controls. Pending separate independent acceptance must continue for open Arc 4–7 and the additional corrective scope.
