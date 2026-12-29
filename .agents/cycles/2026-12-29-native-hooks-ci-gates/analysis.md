# Analysis — Native hooks migration

## Current hook chain

`git config core.hooksPath` = `.husky/_`. `.husky/pre-commit` runs full `pnpm type-check` (both workspaces) then `pnpm lint-staged` with `.lintstagedrc`: `oxlint --fix` + `biome format --write --no-errors-on-unmatched` on `*.{js,jsx,ts,tsx,mjs}`; `biome format --write --no-errors-on-unmatched` on `*.{css,json,html}` and `*.md`. `.husky/commit-msg` runs `pnpm commitlint --edit ${1}`. Dependencies `husky` and `lint-staged` come from `pnpm-workspace.yaml` catalog.

## Canonical target (web-stack-core/references/githooks.md)

- `.githooks/setup.sh` sets `core.hooksPath=.githooks`, chmods hooks, prints active path, and exits 0 outside a git tree (Docker `prepare` layer has no `.git`).
- `pre-commit`: staged-only fast formatting and linting (<5s), re-adding each touched file to the index (`git add --`), no type-aware checks; `gitleaks protect --staged --redact` if installed (warn only; hard gate in pre-push).
- `pre-push`: `gitleaks` mandatory (exit 1 if absent), `gitleaks detect --source . --redact`, `pnpm exec node -v`, unified `pnpm qa`, `pnpm audit --prod`; SQL diff gate (only when `git diff --name-only <base> -- '*.sql'` returns new migrations) running `sqlfluff lint` on new files and `squawk` on the diff.
- `commit-msg`: keep `pnpm exec commitlint --edit <file>` so existing commitlint config and Conventional Commits are preserved literally.

## Compatibility and risks

- Removing `husky` + `lint-staged` from catalog and root `devDependencies` requires `pnpm install` regeneration (no new runtime deps).
- `.ls-lint.json` must ignore `.githooks` (same as `.husky`, `.github`).
- Host lacks `gitleaks`; download official `gitleaks_8.30.1_linux_x64.tar.gz` into scratch to verify the secret gate locally without adding a repo dependency.
- `pnpm audit --prod` currently exits 0 (178 prod deps from previous cycle); verify fresh during build.
- No SQL migrations exist in the repo; SQL gate must stay dormant and non-vacuous (guard asserts the diff-scoping logic exists).
- Host caveat O-1: verify gates with pinned Node 24.24.0 + pnpm 12.31.0 binaries in PATH; do not claim the broken Volta pnpm shim is fixed.
