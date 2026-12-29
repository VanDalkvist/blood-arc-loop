# Experiment: can Blood replace Arc Loop's record parser?

The job is to make an informed engineering migration choice as part of Arc Loop's iterative product work. First answer the compatibility question; speed is only relevant for a candidate that preserves the observable contract. The existing parser is part of evidence integrity. A mismatch at this seam changes whether a record is considered valid, before any schema decode.

## Baseline (preliminary, observed 2026-12-29)

Arc Loop 0.41.1 (official source tag), Node 24.24.0. Actual source-level parser/serializer/digest executed over 17 synthetic cases: 7 accepted, 10 rejected. No performance measured. See fixtures with exact SHA-256 or error codes. Integer-key ordering, numeric rounding, non-finite numeric serialization, escaped surrogate strings, invalid UTF-8 and Unicode normalization must retain the reference behavior. The native Blood documentation describes accepting duplicates and last-wins retrieval; the prototype characterizes that behavior to resolve a first compatibility question.

## Prediction

A raw native Blood `Value.parse` substitution is rejected if it accepts a repeated decoded name at any depth. A later candidate can add only the minimum explicit duplicate rejection, then test every fixture and only then compare costs (same workload, warmed repetitions, compiler/runtime versions and same IO scope). The Node canonical bytes/digest remain authoritative at this stage because a JSON validation slice is the deliberate intervention boundary.

## Current limitations

The local cloud runner lacks Blood and Clang; the official Linux compiler checksum fetch timed out. Use the private repo's one bounded official-toolchain CI probe. No claim about candidate runtime behavior until its result is observed.
