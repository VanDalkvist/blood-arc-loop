#!/bin/sh
set -eu
[ "$#" -eq 2 ] && [ "$1" = --prefix ] || { printf '%s\n' 'Usage: sh modules/delivery/install.sh --prefix /absolute/fresh-prefix' >&2; exit 2; }
prefix=$2
case "$prefix" in /*) ;; *) printf '%s\n' 'Prefix must be absolute.' >&2; exit 2;; esac
[ "$prefix" != / ] || { printf '%s\n' 'Root prefix is not supported.' >&2; exit 2; }
root=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
case "$(blood --version)" in 'blood 0.0.21 '*) ;; *) printf '%s\n' 'Use official Blood 0.0.21.' >&2; exit 2;; esac
[ "$(uname -s)" = Linux ] || { printf '%s\n' 'Only Linux installation is verified.' >&2; exit 2; }
[ ! -e "$prefix/bin/arc-loop" ] && [ ! -e "$prefix/share/arc-loop" ] || { printf '%s\n' 'A candidate installation already exists; choose a fresh prefix.' >&2; exit 2; }
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT HUP INT TERM
# Full installation includes the explicit, pinned add-mcp client registration adapter.
# Node/npm are needed for this integration only; Blood core and toolbox builds stay native.
command -v node >/dev/null 2>&1 && command -v npm >/dev/null 2>&1 &&
  node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 18 ? 0 : 1)' || {
    printf '%s\n' 'Node.js >=18 and npm are required for installed MCP client registration.' >&2; exit 2;
  }
helper="$root/modules/delivery/registration-helper"
mkdir -p "$work/registration-helper"
cp "$helper/package.json" "$helper/package-lock.json" "$helper/register.mjs" "$work/registration-helper/"
(cd "$work/registration-helper" && npm ci --omit=dev --ignore-scripts --no-audit --no-fund)
[ "$(node -p "require(process.argv[1]).version" "$work/registration-helper/node_modules/add-mcp/package.json")" = 2.8.0 ] || {
  printf '%s\n' 'Pinned MCP registration helper version is not 2.8.0.' >&2; exit 2;
}
(cd "$root" && if [ -f package.lock ]; then blood pkg fetch; fi && blood build -o "$work/arc-loop")
[ "$(od -An -tx1 -N4 "$work/arc-loop" | tr -d ' \n')" = 7f454c46 ] || { printf '%s\n' 'The build is not a native ELF executable.' >&2; exit 2; }
# Build all six independently owned native provider packages before mutating prefix.
# A missing or failed toolbox refuses the installation, never a partial success.
for name in release-evidence isa-quality effect-quality outcome-review experience-guide harness-improvement; do
  source="$root/toolboxes/$name"
  [ -f "$source/package.blood" ] && [ -f "$source/package.json" ] && [ -f "$source/tools.json" ] || {
    printf '%s\n' "Missing native toolbox: $name" >&2; exit 2;
  }
  mkdir -p "$work/build/$name" "$work/toolboxes/$name"
  cp "$source/package.blood" "$work/build/$name/"
  if [ -f "$source/package.lock" ]; then cp "$source/package.lock" "$work/build/$name/"; fi
  cp -R "$source/src" "$work/build/$name/"
  (cd "$work/build/$name" && if [ -f package.lock ]; then blood pkg fetch; fi && blood build --release -o "$work/toolboxes/$name/provider")
  [ "$(od -An -tx1 -N4 "$work/toolboxes/$name/provider" | tr -d ' \n')" = 7f454c46 ] || {
    printf '%s\n' "Toolbox is not a native ELF executable: $name" >&2; exit 2;
  }
  cp "$source/package.json" "$source/tools.json" "$work/toolboxes/$name/"
done
mkdir -p "$prefix/bin" "$prefix/share/arc-loop/skills/arc-loop" "$prefix/share/arc-loop/toolboxes/@arc-loop" "$prefix/share/arc-loop/sdk"
cp -R "$work/registration-helper" "$prefix/share/arc-loop/registration-helper"
for name in release-evidence isa-quality effect-quality outcome-review experience-guide harness-improvement; do
  target="$prefix/share/arc-loop/toolboxes/@arc-loop/$name"
  mkdir -p "$target"
  install -m 755 "$work/toolboxes/$name/provider" "$target/provider"
  install -m 644 "$work/toolboxes/$name/package.json" "$work/toolboxes/$name/tools.json" "$target/"
done
install -m 644 "$root/modules/delivery/sdk/README.md" "$root/modules/delivery/sdk/manifest-v1.schema.json" "$prefix/share/arc-loop/sdk/"
mkdir -p "$prefix/share/arc-loop/sdk/example/src"
install -m 644 "$root/examples/native-provider/package.blood" "$root/examples/native-provider/package.json" "$root/examples/native-provider/tools.json" "$prefix/share/arc-loop/sdk/example/"
install -m 644 "$root/examples/native-provider/src/main.blood" "$prefix/share/arc-loop/sdk/example/src/"
install -m 755 "$work/arc-loop" "$prefix/bin/arc-loop"
install -m 644 "$root/modules/delivery/skill/SKILL.md" "$prefix/share/arc-loop/skills/arc-loop/SKILL.md"
"$prefix/bin/arc-loop" --version
printf '%s\n' "Installed native executable: $prefix/bin/arc-loop"
