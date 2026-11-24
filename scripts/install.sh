#!/bin/sh
# Copy a plugin's skills (or one skill) to a skills folder.
#   sh scripts/install.sh <plugin>[/<skill>] [--claude | --project <path> | --to <dir>]
# Default target: ~/.copilot/skills. Existing copies of the same skills are replaced.
set -e
HERE=$(cd "$(dirname "$0")/.." && pwd)
SPEC=$1
[ -n "$SPEC" ] || { echo "usage: sh scripts/install.sh <plugin>[/<skill>] [--claude | --project <path> | --to <dir>]"; ls "$HERE/plugins"; exit 1; }
shift
DEST="$HOME/.copilot/skills"
while [ $# -gt 0 ]; do
  case "$1" in
    --claude) DEST="$HOME/.claude/skills" ;;
    --project) DEST="$2/.github/skills"; shift ;;
    --to) DEST=$2; shift ;;
    *) echo "unknown option: $1"; exit 1 ;;
  esac
  shift
done
PLUGIN=${SPEC%%/*}
SKILL=""
[ "$PLUGIN" = "$SPEC" ] || SKILL=${SPEC#*/}
SRC="$HERE/plugins/$PLUGIN/skills"
[ -d "$SRC" ] || { echo "no plugin '$PLUGIN'. Available:"; ls "$HERE/plugins"; exit 1; }
mkdir -p "$DEST"
for dir in "$SRC"/*/; do
  name=$(basename "$dir")
  [ -z "$SKILL" ] || [ "$SKILL" = "$name" ] || continue
  rm -rf "${DEST:?}/$name"
  cp -R "$dir" "$DEST/$name"
  echo "installed $name -> $DEST/$name"
done
