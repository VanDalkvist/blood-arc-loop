# Experiment: can Blood replace Arc Loop's record parser?

The job is to make an informed engineering migration choice as part of Arc Loop's iterative product work. First answer the compatibility question; speed is only relevant for a candidate that preserves the observable contract. The existing parser is part of evidence integrity. A mismatch at this seam changes whether a record is considered valid, before any schema decode.

## 1. Baseline

Arc Loop 0.41.1 (official source tag), Node 24.24.0. Actual source-level parser/serializer/digest executed over 17 synthetic cases: 7 accepted, 10 rejected, **all 17 matched the expected contracts**. [Primary test receipt](evidence/reference-0.41.1.txt) · [fixtures](../fixtures/record-contract.json) · [test adapter](../modules/record-contract/contract.test.mjs).

Integer-key ordering, numeric rounding, non-finite numeric serialization, escaped surrogate strings, invalid UTF-8 and Unicode normalization are also part of reference behavior. No latency or throughput metric is collected.

## 2. First prediction and result

The unmodified native Blood `Value.parse` substitution is rejected if it accepts a repeated decoded name at any depth. Native Blood 0.0.21 (#ecd70744) ran 3/3 tests PASS asserting the observation below. The exact deployed candidate source is [here](../prototype/src/main.blood); [primary native CI log](evidence/blood-0.0.21.txt), [GitHub run](https://github.com/VanDalkvist/blood-arc-loop/actions/runs/52605674838). The checkout at `11edd8c` has the same candidate and fixture source blobs as assigned revision `7064f6c`.

| Input | Arc Loop reference | Blood native parser |
|---|---|---|
| `{"a":1,"a":2}` | Rejects: DUPLICATE_KEY | Accepts: a = 2 |
| `{"a":1,"\u0061":2}` | Rejects: DUPLICATE_KEY | Accepts: a = 2 |
| `{"a":{"x":1,"x":2}}` | Rejects: DUPLICATE_KEY | Accepts: a.x = 2 |

**Compatibility hypothesis: failed.** The program executed the intended tests successfully, but their results violate the acceptance criterion. See [native Run result](../.arc-loop/arcs/arc-000001/loops/loop-000001/turns/turn-000001/runs/run-000001/result.json) and [observations](../.arc-loop/arcs/arc-000001/loops/loop-000001/turns/turn-000001/runs/run-000001/observations.json).

## 3. Decision

Do not adopt unmodified `Value.parse` as a drop-in replacement. Preserve the reference implementation and immutable negative evidence. A subsequent candidate might explicitly detect duplicate decoded keys at each object scope. It would still have to preserve all other reference behavior before benchmarking, including numeric/Unicode/invalid-input behavior, and handle any runtime depth limit. The current experiment does not establish that such a candidate is viable or faster.

**What we learned:** the next valuable question is how to obtain semantic equivalence, rather than how to translate or optimize the whole product. Research ends here for the direct substitution decision. Production Arc Loop and its evidence format are unchanged.

## Bigger product boundary (proposed, unimplemented)

The broader migration question is whether the agent can still use Arc Loop as a development harness: reopen an interrupted project, orient from current Vision, find the relevant Arc and incomplete Run, inspect prior negative evidence and confirmation, and continue with the same meaning and no additional manual work. A realistic bounded next experiment is the read-only `prepare` workflow on a synthetic complete project with a reached Arc, an open Arc, a failed prediction, and a pending assignment. Compare the candidate and the current CLI on the same fixtures, including malformed records and unavailable evidence, and compare meaning before performance. This document contains no implementation or evidence for that future experiment.
