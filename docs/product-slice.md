# Rewrite Arc Loop on Blood, through product arcs

## Origin and scope

The initial intention was to rewrite Arc Loop in Blood. The first Vision framed an experiment around development continuity. Owner feedback clarified that the whole intended product is the Blood-based harness; recovery is one valuable slice of it. [Vision v2](../.arc-loop/vision/versions/vision-000002/vision.json) records the broader direction, carries the four original conditions forward unchanged, and adds five new unconfirmed product conditions. [Vision v1](../.arc-loop/vision/versions/vision-000001/vision.json) remains readable with its original digest and decisions.

**Product reference:** existing Arc Loop 0.41.1 at `99829d16b4115b3d5a0a3b240bfb08e063fcb6d3`. Its [native Vision v46](https://github.com/VanDalkvist/arc-loop/blob/99829d16b4115b3d5a0a3b240bfb08e063fcb6d3/.arc-loop/vision/versions/vision-000046/vision.json) describes the actual product outcomes, and [the native skill](https://github.com/VanDalkvist/arc-loop/blob/99829d16b4115b3d5a0a3b240bfb08e063fcb6d3/src/skills/arc-loop/SKILL.md) describes the operating path. The current CLI/MCP supports orientation, Arc creation/planning/assignment/observation/assessment, Vision history/review, discovery and application of project tools, project memory and read-only history projections. Confirmed upstream ISC are historical evidence for the existing implementation only. Their guarantees are preservation obligations wherever affected by a new capability; the Blood rewrite begins unconfirmed.

## Proposed product arcs

These are candidates for the owner to review; no Arc records or new implementation have been started.

| Product arc | What changes for the developer or agent | Local ISC | Actual product reference |
|---|---|---|---|
| **1. Recover and continue** (proposed first) | An interrupted agent returns to an existing project, locates the relevant current intention/Arc, sees failed work and the exact still-pending measurement, and chooses the justified next action without the developer re-explaining anything. | 1–4; native-delivery boundary 9 | Upstream ISC-12, 14, 17, 18, 30, 43 and 52 (confirmed); 16 remains open. |
| **2. Work from intent to measured result** | The developer specifies an intended outcome; the Blood harness lets the agent form a distinct promise, choose a question and falsifiable prediction, record real negative and positive observations, and assess only sufficient evidence. | 5; preservation 2, 6, 9 as affected | Upstream ISC-1, 2, 3, 14, 22, 28, 42, 43, 45, 59 (confirmed); 4, 21, 53 remain open. |
| **3. Evolve Vision and understand progress** | The developer sees which exact parts of Vision were implemented, changes direction while retaining earlier promises, and can trace historical differences to the facts that justify them. | 6, 8; native-delivery boundary 9 | Upstream ISC-14, 27, 37, 57, 58, 59 (confirmed); 26, 29, 35 remain open. |
| **4. Apply the project's own means of work** | The agent discovers and uses an available project-owned guide, sensor or gate at the right moment, can retain and reuse learning, and keeps historical observations readable when tools change. | 7; preservation 8, 9 as affected | Upstream ISC-8, 9, 10, 23, 39, 50, 51, 52, 55, 56 (confirmed); 5, 25, 46–49, 53, 54, 60 remain open. |

ISC-9 is a cross-cutting condition: a claimed Blood capability must actually execute in the Blood implementation, through the agreed agent interface, without silent use of the original TypeScript implementation or extra owner bookkeeping. Preserve earlier outcomes when future work can disturb them, and confirm only the exact affected current criterion. The table is a first prioritization, not proof of the complete product or a task checklist to run indiscriminately.

## First arc to play out: Recover and continue

**Product outcome.** A returning agent carrying out a real engineering change can start working with the Blood implementation, find the actual unfinished work and decide the next action using the project records without depending on the prior conversation. The developer's original brief survives changing the harness implementation.

**Realistic input.** Create one synthetic project through ordinary native Arc Loop commands. It has a versioned Vision, a completed prior Arc, an open Arc with a previous failed prediction and a pending assigned Run. Give an independent cold agent the same literal task and project snapshot on each path. The current Arc Loop's `prepare` and addressed `arc show` are concrete reference operations, but the promise is the developer/agent experience, not a requirement to duplicate the reference's internal structure.

**Question to answer during the arc:** can a native Blood representation of the selected recovery experience let a returning agent continue the same actual work with the same known evidence and explicit unknowns? Start with official Blood facilities; decide design and scope after checking the real native capabilities. Reject an approach if it makes a false completion or repeats a potentially completed operation. Do not copy the whole old implementation just to imitate command names.

**What would demonstrate the arc:** the cold agent recognizes the same current Vision and relevant promise, reports the prior failed hypothesis and its evidence and exact pending assignment, chooses the same justified continuation with no additional human step, and preserves the original project snapshot. Primary candidate execution and reference evidence are retained. The next arcs build other capabilities rather than treating this one as the complete rewrite.

**Why first:** it makes a useful part of the future Blood harness executable without introducing a second write path or rewriting the evidence protocol prematurely. It addresses a real day-to-day developer need, works from actual Arc Loop artifacts, and gives a strong falsifiable comparison. It is not a benchmark, parser demo or substitute for the wider product.

## Boundaries

Blood's compiler/library capability, exact agent interface, delivery constraints and performance remain unverified. The product reference's existing open criteria are not silently converted into reached claims. Only after a capability meets its observed product promise may the developer evaluate benefits of a Blood implementation. The actual production Arc Loop repository is untouched.
