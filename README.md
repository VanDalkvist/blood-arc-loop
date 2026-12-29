# Blood × Arc Loop

A living experiment about developing and evolving a real agent harness with an unfamiliar implementation language.

## Proposed product slice: cold resume

A developer asks an agent to resume an interrupted task. The conversation is gone; the project retains its current Vision, Arc promises, predictions, assigned Runs and observations. The agent can recover the relevant work, understand what failed and what remains pending, and choose a valid continuation without asking the developer to reconstruct the context.

Blood is a candidate implementation of a bounded read-only Arc Loop preparation/recovery workflow. The existing Arc Loop CLI remains the behavioral reference. We will compare the same project snapshot and scenario before deciding whether the Blood approach is viable.

**Status: Vision for review.** No new implementation, feasibility or performance claim. The active project does not contain the previous parser experiment; its historical evidence remains in Git.

Read [the product slice and alternatives](docs/product-slice.md) and the [native Vision](.arc-loop/vision/versions/vision-000001/vision.json).
