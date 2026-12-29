# Independent parity audit: Arc 1 — Vision lifecycle

Snapshot: [Blood main 93b1e328](https://github.com/VanDalkvist/blood-arc-loop/tree/93b1e328631b033bf51985f3804a7afdf31cc917). Reference: Arc Loop 0.41.1, [release commit 946bac9f](https://github.com/VanDalkvist/arc-loop/tree/946bac9f505ee7c0d9f06c649d82a656cc9e19dd). Synthetic projects only.

## Accepted evidence

The original scoped foundation result remains valid. Native Arc 1 decision-000001 cites Run 5, assigned revision `7ef500def6e69d744a4d40150c766b1631dadee8`. All 4 cited PASS facts independently match the actual assignment, observations and result chain; result SHA-256 `7ec2d27c34422a06d563f4beee3120da616bd41dafa8221dfbbb4dd3901c39ff`. Prior Runs 1/2/4 FAILED and Run 3 INCOMPLETE are retained. [Original native CI](https://github.com/VanDalkvist/blood-arc-loop/actions/runs/52615706657) completed successfully, including Blood build and comparison. Prior independent execution of the exact native ELF/released reference exercised 27 commands per implementation and eight immutable Vision versions, direction and criterion changes, lineage/decision reads, negative input/replay/corruption controls. Git comparison from the last reviewed integrated Arc 2 Run 3 candidate to this snapshot does not change implementation or fixture files. Current materialized eight relevant source/test Git blobs match the snapshot. The nine-version native project chain is intact and the separate Vision reviews cite exact primary facts.

## New bounded finding (P1)

**A revocation with an empty reason can be admitted through direct Vision record.** The current reference rejects it, even though the entire decision label is nonempty.

Reproduction in a disposable project through native CLI:

1. Record a valid initial Vision with active `ISC-1` (see `tests/vision.test.mjs` for field shape).
2. Confirm `ISC-1` via `vision change --payload` with a nonempty explicit verification and reason. Save the returned version and digest.
3. Build the next `vision record --payload` from that exact returned Vision: increment version, set its exact parent version/digest, remove the criterion's verification and verificationSource, and append precisely `"revoke ISC-1: "` to decisions.
4. Reference must reject with code 2 and no new paths. Candidate must also reject; its `modules/vision/model.blood` function `admission` currently recognizes the prefix without checking a non-whitespace suffix.

**Actual new result:** reference exit 2, no added paths; rebuilt exact native Blood ELF exit 0, progress 0/1 and newly persisted `vision/versions/vision-000003/vision.json`. Native binary SHA-256 `a8fe8f6768acff965302366bd2bf280e3af307a7102fbf0b5b343c603713ad9b`, built using Blood 0.0.21 from unchanged snapshot implementation. Independently reran both original fixtures against this binary and the installed exact released reference: 2/2 pass, 71 actual CLI calls per implementation (27 Vision, 44 Arc). Earlier fixture success and this additional negative are separate evidence.

Correction acceptance: require a meaningful new revocation reason and preserve exact replay/history. Test the negative next-record payload and valid revocation; no change to original earlier accepted evidence, no extra owner step. This is a Vision write-boundary gap within ISC-3, not an alleged lack of full installation/MCP, interruption recovery or broader application parity. Historical decisions remain historical; do not reapply today's new admission rules to old snapshots.

**Verdict:** original demonstrated journey supported; additional scoped negative control needs correction. Do not silently rewrite the existing reached record.
