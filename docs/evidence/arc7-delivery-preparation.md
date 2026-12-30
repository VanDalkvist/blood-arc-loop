# Arc 7 — delivery preparation, reference and partial native probes

Native Arc7 Loop1 Turn1 is recorded at main `48d08f6caa206f187b6a43acef70ca8c24f386f3`. Arc7 remains open. This is a staged implementation/evidence checkpoint, not an integrated candidate acceptance or installation release. No production deployment, package publication, live agent configuration or private data. All test inputs are synthetic.

## Exact reference

Arc Loop v0.41.1 release `946bac9f505ee7c0d9f06c649d82a656cc9e19dd`; Blood official v0.0.21 (`blood 0.0.21 (#ecd70744, store vintage #84dcf744)`). Reference sources: [CLI composition](https://github.com/VanDalkvist/arc-loop/blob/v0.41.1/src/composition/arc-loop.ts), [shipped toolboxes](https://github.com/VanDalkvist/arc-loop/tree/v0.41.1/src/tools), [operating skill](https://github.com/VanDalkvist/arc-loop/blob/v0.41.1/src/skills/arc-loop/SKILL.md), [Blood official v0.0.21](https://github.com/anomalyco/blood/tree/v0.0.21). Workspace policies MAIN-001, Development-first, MOD-001 and NATIVE-001 at Projects Home `fa04639695ea728502d756f7badcff917393b4c8`.

`modules/delivery/reference-inventory.mjs` directly exercised the pinned reference binary in a disposable HOME and project, with installed reference package dependencies. Actual 31 core CLI schemas:

| Group | Operations | Candidate integrated behavior |
|---|---|---|
| Root | root, prepare | Open; owner shared composition/recovery |
| Arc | assess, assign, check, create, decide, list, observe, plan, show, verify | Native Arc1/2 earlier scoped evidence; integrated exact interface and missing selectors/check open |
| History | case, compare, runs, vision | Open; Arc6 |
| Memory | add, archive, list, show | Open; Arc5 |
| Tools | add, archive, disable, enable, list, remove; dynamic call with individual schema | Open; Arc4, owner-only management not in agent MCP |
| Vision | change, compare, record, review, show | Native Arc1/2 earlier scoped evidence; current integrated interface open |
| Integration | completions, skills add/list, mcp add/doctor | Partial native staging only; exact final open |
| Global | help, version, llms/llms-full, schema, mcp, filter-output, format toon/json/yaml/md/jsonl, full-output, token-count/limit/offset | Reference actually exposed; five output formats probed; integrated candidate open |

Reference default five selected tools are release evidence and ISA quality; duplicate tools add refuses `TOOL_ID_ALREADY_CONNECTED`. Discovery-first attached the remaining six tools. Reference MCP `tools/list` returned 35 actual names: 24 business agent operations (Arc10, History4, Memory4, Prepare1, Vision5) and 11 actual dynamic calls. Owner-only connection mutations, root shell presentation and setup integrations are not agent MCP calls. Dynamic disable invalidates a prior MCP listing. Reference `skills add --schema` does **not** show a schema; it invokes sync, and `mcp add --schema` attempts registration. Initial read-only attempts encountered EROFS and installed nothing. Actual registration probes then used explicit disposable HOME/project and correct options only.

## Shipped toolbox actual reference cases

`modules/delivery/toolbox-cases.mjs` passed 25 actual reference cases covering all 11 tools in one disposable project, including invalid input, lesson candidate selection, actual empty report FAIL + pending Run in outcome-review, exact repeated delivery and stale MCP refusal/re-enable. Earlier fixture failures corrected against actual public reference schemas/tests: ready mechanism makes create-local `not-indicated` (not `contradicted`), disable/enable expects package argument plus `--tool` rather than ID alone. The fixture never executes a fake candidate provider. Positive release and Effect provider cases require additional real transport/diagnostics and remain open.

| Package (exact reference version) | Tool / role | Reference observed | Candidate |
|---|---|---|---|
| release-evidence 0.2.2 | semver-change-guide / Guide | compatible fix 1.2.3→1.2.4; incomplete work no release; invalid input, disable/re-enable | Open |
| release-evidence 0.2.2 | git-release-observation / computational Sensor | unavailable without valid remote; invalid commit refused | Positive exact tag re-read, manifest/ancestry + native provider open |
| release-evidence 0.2.2 | git-release-claim / computational Gate | hold without valid remote; invalid commit refused | Positive eligibility on exact observed remote, no publication/Arc authority, open |
| isa-quality 0.1.0 | isa-draft-guide / Guide | independent observable criteria, no verdict | Open |
| isa-quality 0.1.0 | isa-draft-review / inferential Sensor | missing probe fields anchored to criterion; invalid input refused | Open |
| effect-quality 0.2.2 | effect-file-diagnostics / computational Sensor | missing official tool unavailable; outside path refused | Positive official diagnostics, exact measurement/coverage contract open |
| outcome-review 0.1.1 | outcome-review / inferential Sensor | actual failed and pending native Runs distinct, no outcome claim | Open |
| experience-guide 0.1.1 | experience-guide / Guide | actual source-linked lesson candidate, no applied lesson or transfer verdict | Open |
| harness-improvement 0.2.1 | harness-change-guide / Guide | absent vs late protection, justified options and incomplete required boundary | Open |
| harness-improvement 0.2.1 | harness-repetition-sensor / inferential Sensor | same-address repeat delivery not new independent case | Open |
| harness-improvement 0.2.1 | repeated-work-guide / Guide | ready command excludes unnecessary creation; absent cost incomplete | Open |

All descriptors and exact CLI/MCP schemas are collected dynamically from the pinned running reference, not a second runtime registry. The generated snapshot files were lost in an executor restart; the tested generator and case source were reconstructed and saved privately for exact replay. Do not claim a retained generated snapshot or integrated candidate verification.

## Actual staged native proof before executor reset

Blood native `check` and focused pure Amp config and structured MCP mapping tests passed in isolated stage. A temporary stage-only CLI bridge called native delivery helpers and existing native Arc show; it was not committed to shared product dispatch. `modules/delivery/install.sh` built a genuine x86-64 ELF, installed only into explicit disposable prefix. In a separate synthetic HOME/project: skills list false, add, list true; installed skill exact SHA256 `43989c538ac2f00005f8c0e99db98e1eb8c61d98170b3cec1a408ff158c80fc7`. Native Amp local registration produced `.amp/settings.json` with `amp.mcpServers.arc-loop.command=arc-loop`, args `["--mcp"]`, matching actual reference direct registration. Native MCP stdio initialized and listed only actual supported stage Arc show; actual Arc show MCP result deep-equal to CLI; unknown argument and owner `tools_disable` refused. This is a narrow transport proof, not integrated all-operation parity.

Additional actual reference registration observations in isolated HOME: Claude Code local `.mcp.json`, global `~/.claude.json`; Cursor local `.cursor/mcp.json`, global `~/.cursor/mcp.json`; all use `mcpServers.arc-loop` with command and args. Reference Codex global registration failed in this environment; no configuration created. Native current staged helper implements Amp only; others and arbitrary overrides, skill depth other than 1, completions, actual doctor and final linked dispatcher remain open. No live agent registration.

The executor disconnected and volatile `/tmp` vanished. Source reconstructed from exact visible command content and compiler corrections. Registration/install and MCP source restored privately and await revalidation; prior execution is not proof of recovered or integrated source. No native Arc7 reached decision until exact integrated candidate, independent reviewer and all four criteria are satisfied.

## Native preparation continued after toolchain restoration

These are scoped real executions, not a final Arc7 assessment. The integrated dispatcher draft was compiled in an isolated copy using official Blood 0.0.21. Native registration and actual stdio doctor checkpoint `f2a8d0f9a17a8f3fa71aaf6b7605152c2181073e`: Blood check, 7/7 tests, native ELF build; local/global Claude Code and Cursor, local Amp config in a fresh HOME/project. First local Claude registration refused relative path; corrected to explicit project-relative path and replay succeeded. `mcp doctor --json` started the actual executable and performed initialize/list over stdio (24 actual core tools, later 31 with seven selected owned tools). Codex, other integrations, custom overrides, completion commands and complete output-format parity remain open.

| Native package | Exact result observed in isolated native host |
|---|---|
| ISA quality | Native guide and inferential review both active; actual example and criterion-specific missing probe fields; no verdict. Source staged `001987ad4ba46da76e76617f35f43620dd82311c`. |
| Outcome review | Native inferential sensor active; reads actual native Arc created in current disposable project, and unit control preserves adverse/pending separate. Same source checkpoint. |
| Release evidence | Native SemVer guide from official Blood semver package; actual 1.2.3→1.2.4 patch, same CLI and actual dynamic stdio MCP content. Native Git observation public reference 0.41.1: exact tag 946bac9…, fetched main 3f181ee…, release manifest 0.41.1/arc-loop, ancestor true, independent post-fetch tag read exact. Initial isolated network unavailable; corrected transport-only proxy/cert allowlist. Unconfigured actual Gate returns hold. Source `7acf4d3ae1e0b5f649141203805dbb07ed9d619d` plus native remote `fda64fb6e30179506009b45203584969af582669`. |
| Effect quality | Actual configured official packages Effect 4.2.1 / TypeScript 5.9.3 / @effect/language-service 0.87.5; one clean and one configured NodeNext floatingEffect error (code 3, line 2 column 1, exact relative file). Direct official diagnostic CLI returned matching result, native adapter observed exit 1 and one error. Actual missing file initially failed generically, fixed and replay unavailable; outside path refuses. Measurement contract exact target and counts verified by native test. Source `113245386d690fe3842e93c86fe8e7e4ac0d3d48` plus source correction `e32d0a194dafe0fac71390ef61bd197671eaacd8`. Ancestor package resolution and strict pre-capture output bound remain open. |

Four independent native package manifests use stable native version 0.1.0 and host-required envelope; exact upstream versions in the preceding table remain reference identities. Native executable SHA/revision fingerprints distinguish the implementation from the upstream package. Manifest checkpoint `78bd18cc07cc0c62191823db81a37f3e08c95ec7`. All four native packages were attached in one disposable project, seven exact named tools active, actual provider outputs and live dynamic MCP call observed. No legacy Node Arc Loop runtime was called; the Effect provider explicitly calls the project's official installed diagnostics executable, as the upstream contract requires. Remaining Arc5 boxes, full installed bundle, complete command/integration/output parity, independent exact release acceptance and all Arc7 native criteria remain open.

## Restored, isolated installed integration

The executor reset; all source checkpoints were preserved in private Git objects. The isolated candidate combines exact main da1c7c84, Arc4 host 932e71118eb5985a4b03d4a83837242413a3d88f, Arc5 ac04ba7b5d884bf3605d121baac32430aa15805a, delivery 76d744b25306ad63657c792ee7beafb745ba9b57, root dependency lock 4fd8ab96d14ab53a663965a5a0934199794c45be, SDK 3d2351db81d8149a4ca73824a0d5b51b487881ca and bb343034fb5b3ac49d35fd48bc3af4f275b4eed7, temporary tested CLI routing 8fd0d300c34b77d68f67a0211f1bf683f0eb4039. This is not a main release. Native check and 11/11 tests passed after exact official dependency fetch. The first clean installer attempt failed on unavailable semver lock cache; corrected root and standalone lock fetch in installer 04c8dcfd5f8eaf9813b4650a4d42519c72d5e611. Replay built root plus all six provider ELFs into a fresh Linux prefix. CLI SHA256 216dbfd9dce80f6fc6cd0751b5f1b0aa655d98422d07d40c232eafba61b54140.

Actual installed observations:
- Fresh project disclosed exactly five first-party default tools, without creating registry; explicit selection of remaining four packages yielded all eleven actual role/execution identities; actual stdio MCP doctor returned 35 tools (24 core and 11 dynamic).
- Installed SDK manifest v1 was Draft 2020-12 valid, all six actual descriptors validated; installed standalone developer source compiled independently to an ELF, preflight did not register, explicit owner attach and actual native CLI call returned advice-only task/question.
- Direct installed Effect call missing file returned unavailable/file-not-found, without fabricated versions. Selecting its measurement contract in a real Turn then requesting absent target refused; an existing TypeScript file without installed official diagnostics produced a saved check INCONCLUSIVE, Run INCOMPLETE with actual response project-package-unavailable, exact target before/after hashes and selected contract fingerprint. No green.
- Actual installed CLI `git-release-observation` public reference read 02:56:51–02:57:29 UTC, tag 946bac9f505ee7c0d9f06c649d82a656cc9e19dd, fetched main 94ed980a92352a2a4a6cc9beddc6a6871f2d9e9a, release manifest arc-loop 0.41.1, ancestor true, independent post-fetch tag recheck exact. Actual installed stdio MCP `git-release-claim` performed a fresh read 02:57:29–02:58:03 UTC with same exact tag and actual fetched main, returned eligible. Neither operation published or implied Arc acceptance. Missing origin controls hold/unavailable.
- Black-box toolbox driver first failed materially: outcome-review did not read real native Run observations because the ArcView is nested. Corrected provider-only source 9e9f072598dda6610bc319d27c0c600d820c9102 to consume native turn.plan, run.assignment and receipt.observations.checks. Fresh copied installed prefix with corrected ELF reran all 25 actual toolbox cases successfully, including real adverse and pending Runs kept separate, invalid inputs, Guide choices, same-return repetition, lesson candidate, disabled stale MCP refused/re-enabled. This does not pretend the original candidate passed. All other provider binaries identical in replay.
- Native structured failure renderer c1e68e588f0ec31e39e910cd48a8cf23d090be69 added separately, actual Blood check and 12/12 native tests passed. Exact shared CLI error routing, current full output schemas, complete owner integrations and final independently verified main installation remain open.

The installed-case acceptance source covers these observations without product fallback. A final exact integrated candidate must replay actual behavior and receive independent review before any Arc7 reached claim.
