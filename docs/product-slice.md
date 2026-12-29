# Which Arc Loop capability should the Blood experiment start with?

We want to learn whether an alternative implementation can deliver a real part of the harness's developer and agent value. A rewrite is not a goal. Compare one meaningful workflow against the existing CLI, keep production untouched, and expand only when the evidence warrants it.

## Alternatives

| Product slice | Agent or developer outcome | Fit for first experiment |
|---|---|---|
| Cold resume: existing `prepare` + `arc show` | Returning agent recovers the current intent, prior failure, and exact pending subject without relying on chat memory. | Strong: core day-to-day value, read-only, real native records, observable end-to-end. |
| Completion: `arc assess` + `vision review` | Developer sees an achieved Arc's exact evidence reflected in current Vision without manual duplication. | Strong value, but larger state mutation, immutable records and authority boundaries make it a costlier first candidate. |
| Comparative progress: `history case` / `history compare` | Developer reconstructs outcomes and historical differences between multiple arcs. | Useful, but less direct evidence of the primary agent continuation behavior; depends on several completed histories. |

## Proposed first slice: cold resume

**Job:** When an agent returns to a partially completed engineering task without conversation history, I want it to recover the intended outcome and the evidence already collected so I can continue without repeating the brief or losing work.

**Realistic scenario:** the reference project has a current Vision, a completed prior Arc, an open Arc with one failed prediction, and a pending assignment. The new agent gets the work directory and a literal task query. It must distinguish current purpose from prior work, expose the failed attempt and missing return, and recover the exact next valid action.

The native Arc Loop CLI (`prepare`, then addressed `arc show` as appropriate) is the comparison oracle. Create the synthetic project through ordinary native commands; do not hand-author fake history. A candidate may implement the selected read-only slice using Blood's built-in JSON, filesystem, result types and CLI tooling. Do not recreate the whole tool, mutate upstream or invent an agent policy. A candidate that cannot deliver the observable meaning should be rejected or revised; only after parity is there a reason to compare performance.

### Observable acceptance

1. With the same task and snapshot, the output recalls the current Vision and the relevant Arc promise/criteria while keeping unrelated Arc status distinct.
2. The output exposes the recorded failed hypothesis and actual Run result, the still-pending assignment's precise address and missing evidence; it does not mark them completed.
3. An agent can choose the same next valid native action from the output, including not repeating a potentially completed operation. An optional suggestion never grants authority.
4. The path is read-only and uses a reproducible snapshot and explicit reference/candidate versions. The developer does not need to reconstruct state manually or add agent steps.

The first checkpoint is the Vision review. No implementation or test results have been produced for this product slice.

## Primary reference

[Arc Loop 0.41.1](https://github.com/VanDalkvist/arc-loop/tree/v0.41.1); the current native skill documents `prepare`, `arc show`, `arc assign/observe`, and `vision review` as distinct operations. [Blood official source](https://github.com/anomalyco/blood) is a possible implementation toolchain; its pre-alpha status and version-specific behavior must be assessed, not assumed.
