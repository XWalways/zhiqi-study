#!/usr/bin/env bash
set -euo pipefail

REPO_SKILL="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)"
test -r "$REPO_SKILL/SKILL.md"
TARGETS=(
  "$HOME/.agents/skills/interview-updater"
  "$HOME/.gemini/config/skills/interview-updater"
  "$HOME/.codex/skills/interview-updater"
)

for target in "${TARGETS[@]}"; do
  if [ ! -L "$target" ] && [ -e "$target" ]; then
    echo "ERROR: $target exists and is not a symlink." >&2
    exit 1
  fi
done

for target in "${TARGETS[@]}"; do
  mkdir -p "$(dirname -- "$target")"
  if [ ! -L "$target" ] || [ "$(readlink "$target")" != "$REPO_SKILL" ]; then
    ln -sfn "$REPO_SKILL" "$target"
  fi
  test -r "$target/SKILL.md"
  echo "Linked: $target -> $REPO_SKILL"
done
