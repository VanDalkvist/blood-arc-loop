# Native project tools

An owner attaches an explicitly installed native provider package from
`.arc-loop/tools/<package>`. The package manifest names and versions it and
exports `./arc-loop-tools`, a JSON descriptor catalog. Each descriptor declares
the tool identity, independent role and execution axes, purpose, input schema,
optional decision moments, and an exact executable member/export. The manifest's
optional `$schema` is editor metadata only; the host never resolves it.

Discovery and preflight do not run handlers. The owner chooses active,
disabled, removed or archived connections in `arc-loop.tools.json`. Every
invocation revalidates the package and exact binding before executing its native
ELF executable using direct argv: operation name, JSON payload, JSON context.
A provider is trusted code selected by the owner; this is not a process sandbox.
The native input-schema profile is closed: primitive and recursive object/array
types, known required properties, boolean additional properties, bounds, enum,
const, annotation text, simple local definitions, and the anchored ASCII pattern
subset documented in pattern.blood. Unsupported keywords or patterns fail before
handler invocation. Other upstream Effect/JSON Schema features and JavaScript
provider execution are not claimed here.

The SDK's optional read-only project context is a native snapshot: only sensors
with a scoped `arc` payload receive the read-only Arc projection; only guides
receive the lesson index, optionally by moment. Explicit read errors remain
unknown, not empty proof. Gate and guide results do not authorize advancement or
write product decisions automatically.

A computational sensor may declare a pure measurement contract. The fingerprint
binds contract id, criterion, input/interpret names and exact native executable
bytes, not the entry path alias. Provider revision separately binds packaging.
The host captures actual response and target bytes before/after, then persists
the receipt before interpretation. Coverage must match the assigned target and
revision. Changed or unreadable target or missing coverage is inconclusive; an
unavailable current compatible contract cannot reinterpret an immutable historical
response. Contract purity is a declared obligation of owner-reviewed native
code, not an operating-system sandbox.
