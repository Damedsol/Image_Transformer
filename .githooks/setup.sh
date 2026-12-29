#!/bin/sh
set -e
# Activate native stack hooks; skip outside a git work tree (e.g. Docker prepare layer).
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Native hooks: outside a git work tree, skipping setup"
  exit 0
fi
git config core.hooksPath .githooks
chmod +x .githooks/pre-commit .githooks/pre-push .githooks/commit-msg
echo "Hooks active: $(git config core.hooksPath)"
