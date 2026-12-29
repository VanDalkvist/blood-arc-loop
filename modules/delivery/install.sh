#!/bin/sh
set -eu
[ "$#" -eq 2 ] && [ "$1" = --prefix ] || { printf '%s\n' 'Usage: sh modules/delivery/install.sh --prefix /absolute/fresh-prefix' >&2; exit 2; }
prefix=$2
case "$prefix" in /*) ;; *) printf '%s\n' 'Prefix must be absolute.' >&2; exit 2;; esac
[ "$prefix" != / ] || { printf '%s\n' 'Root prefix is not supported.' >&2; exit 2; }
root=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
case "$(blood --version)" in 'blood 0.0.21 '*) ;; *) printf '%s\n' 'Use official Blood 0.0.21.' >&2; exit 2;; esac
[ "$(uname -s)" = Linux ] || { printf '%s\n' 'Only Linux installation is verified.' >&2; exit 2; }
[ ! -e "$prefix/bin/arc-loop" ] && [ ! -e "$prefix/share/arc-loop/skills/arc-loop/SKILL.md" ] || { printf '%s\n' 'A candidate installation already exists; choose a fresh prefix.' >&2; exit 2; }
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT HUP INT TERM
(cd "$root" && blood build -o "$work/arc-loop")
[ "$(od -An -tx1 -N4 "$work/arc-loop" | tr -d ' \n')" = 7f454c46 ] || { printf '%s\n' 'The build is not a native ELF executable.' >&2; exit 2; }
mkdir -p "$prefix/bin" "$prefix/share/arc-loop/skills/arc-loop"
install -m 755 "$work/arc-loop" "$prefix/bin/arc-loop"
install -m 644 "$root/modules/delivery/skill/SKILL.md" "$prefix/share/arc-loop/skills/arc-loop/SKILL.md"
"$prefix/bin/arc-loop" --version
printf '%s\n' "Installed native executable: $prefix/bin/arc-loop"
