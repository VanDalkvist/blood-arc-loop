# Rewrite Arc Loop on Blood, through product arcs

## Origin and scope

The initial intention was to rewrite Arc Loop in Blood. [Vision v1](../.arc-loop/vision/versions/vision-000001/vision.json) explored development continuity. [Vision v2](../.arc-loop/vision/versions/vision-000002/vision.json) clarified the wider direction: a genuine Blood implementation of the actual product, and nine unconfirmed conditions. [Vision v3](../.arc-loop/vision/versions/vision-000003/vision.json) corrects the order: first the basic product lifecycle itself, then recovery of work the lifecycle has recorded. The conditions and prior decisions remain unchanged.

**Reference:** Arc Loop 0.41.1 at `99829d16b4115b3d5a0a3b240bfb08e063fcb6d3`. Its [native Vision v46](https://github.com/VanDalkvist/arc-loop/blob/99829d16b4115b3d5a0a3b240bfb08e063fcb6d3/.arc-loop/vision/versions/vision-000046/vision.json) defines the product outcomes, and [the native skill](https://github.com/VanDalkvist/arc-loop/blob/99829d16b4115b3d5a0a3b240bfb08e063fcb6d3/src/skills/arc-loop/SKILL.md) describes the actual agent workflow. Confirmations on that implementation constrain preservation where relevant; they do not carry over to the Blood rewrite.

## Product order

| Arc proposal | What becomes possible for the developer or agent | Dependencies and Vision contribution |
|---|---|---|
| **1. From intention to measured result** (first) | An agent can use a running Blood Arc Loop to develop one actual product change: record Vision and Arc, choose a question and falsifiable prediction, assign/observe Runs, and assess the intended result separately. | Independent initial core workflow. Local ISC-5, ISC-9 for the scoped native path. Upstream ISC-1, 2, 3, 14, 22, 28, 42, 43, 45, 59 confirmed; 4, 21, 53 remain open. |
| **2. Recover and continue** | Another agent returns to the recorded project, recognizes the relevant current purpose and Arc, finds the failed attempt and pending exact assignment, and continues without the developer re-explaining anything. | Needs existing lifecycle/history from Arc 1. Local ISC-1–4, preserve ISC-5/9. Upstream ISC-12, 14, 17, 18, 30, 43, 52 confirmed; 16 remains open. |
| **3. Evolve Vision and understand progress** | The developer sees which exact parts of Vision were implemented, changes direction while retaining earlier promises, and can trace historical changes to the facts that justify them. | Needs recorded result and historical decisions; recovery continuity remains. Local ISC-6, 8. Upstream ISC-14, 27, 37, 57, 58, 59 confirmed; 26, 29, 35 remain open. |
| **4. Apply the project's own means of work** | The agent discovers and uses an available project-owned guide, sensor or gate at the right moment, can retain and reuse learning, and keeps historical observations readable when tools change. | Needs the stable working product workflow to extend. Local ISC-7, preserve all affected criteria. Upstream ISC-8, 9, 10, 23, 39, 50, 51, 52, 55, 56 confirmed; 5, 25, 46–49, 53, 54, 60 remain open. |

ISC-9 remains a cross-cutting condition: a claimed Blood capability must actually execute through a Blood implementation, through the agreed agent interface, without silent use of the original TypeScript implementation or extra owner bookkeeping. Preserve earlier outcomes when future work can disturb them, and confirm only the exact affected current criterion. The table is a first prioritization, not proof of the complete product.

## First Arc proposal: from intention to measured result

**Ideal state of this Arc.** A developer gives an agent a desired product outcome. The agent can conduct exactly one complete, honest development arc through the Blood implementation: fix the current intention and the promised outcome in native records; choose a concrete question and predict what will prove or refute it; assign and observe a Run; distinguish negative evidence from an achieved outcome; correct the attempt when the evidence warrants it; and make an assessment based on the observed product result. The developer can inspect that decision and the primary evidence.

**Concrete evaluation scenario.** A small isolated developer CLI has a real product change: a user can get a machine-readable JSON report with all required fields. First reproduce a genuine negative result (for example one required field is missing) with a small deterministic test; then make a justified correction and run the test on the changed product. The example uses real execution/receipts on a synthetic fixture, not invented test output. The reference Arc Loop 0.41.1 runs the same native scenario as the comparison oracle. The Blood implementation must itself supply the actual recorded development workflow. The candidate owns only this first working vertical product slice, not all existing commands or full parity.

**Loop question:** Can an agent use the first native Blood implementation to achieve the same intended product outcome, with a reproducible question, hypothesis, actual negative and positive evidence, and a justified assessment, without manually reconstructing records?

**Turn hypothesis:** Blood's available standard mechanisms plus a minimal product-native implementation can support the complete single-Arc lifecycle. **Alternative:** the implementation cannot preserve the distinctions between intention, prediction, actual observation, and justified outcome, or requires manual compensation / calls to the old implementation to proceed. **Falsifier:** a recorded result can't be traced to the exact promised check and actual evidence, a failed/insufficient Run can be accepted as reached, the negative result is lost, or the agent needs manual state bookkeeping or hidden reference execution.

### Observable Run checks (proposal)

1. Before work, the agent can record a versioned Vision, distinct Arc promise and measurable local criteria, then a Loop question and Turn prediction with a falsifier; read back the exact declared intention. No fabricated evidence.
2. A real negative test result is assigned and observed through native Blood with an exact address and a durable primary source. The failed Run remains recognizable; it cannot establish a reached Arc.
3. A real correction yields actual positive product observations in a new Run/Turn as warranted; the earlier negative record is still accessible and unchanged.
4. A justified evidence-grounded assessment cites every required PASS for the promised outcome, and cannot use a standalone successful command, missing observation or inconclusive result as a substitute. The developer can inspect the resulting decision and follow its sources.
5. The same candidate workflow runs through actual native Blood on the chosen environment, without delegating the claimed business workflow to the original Node Arc Loop. No manual creation/editing of native records. CLI/MCP scope and any unverified capability are reported explicitly.

The Arc is only reached when its actual product outcome is demonstrated. If a candidate test fails, preserve that negative observation, revise the approach where warranted, and keep the affected criteria unconfirmed. Do not equate language/compiler success with product success. Vision review, robust interrupted recovery and project tools belong to later arcs; the first capability does not claim their completion.

**Status:** Vision v3 is recorded, no native arcs created, no new product implementation begun. The real production Arc Loop remains untouched. Full Blood delivery, parity and performance are unverified.
