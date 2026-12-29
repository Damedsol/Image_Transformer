# ADR-0008 — Native `.githooks` migration (Husky retirement)

- **Status:** Accepted (2026-12-29)
- **Supersedes:** Husky + lint-staged hook chain (`core.hooksPath=.husky/_`, `prepare: husky`, `.lintstagedrc`)

## Context

The repo depended on `husky` and `lint-staged` from the pnpm catalog to run a full `pnpm type-check` plus staged-only Biome/Oxlint formatting on every commit. The canonical stack template (`web-stack-core/references/githooks.md`) uses native zero-dependency `.githooks/` scripts (git + node only), a fast staged-only pre-commit that re-adds formatted files to the index, and a heavy pre-push with mandatory gitleaks, dependency audit, and one unified JS/TS typecheck gate. Explicit user direction: **no GitHub CI/CD workflows or Renovate** in this change.

## Decision

1. Activate `core.hooksPath=.githooks` via `sh .githooks/setup.sh` (`prepare` delegates to it; the script skips cleanly outside a git work tree for Docker layers).
2. `pre-commit`: staged-only `biome format --write --no-errors-on-unmatched` and `oxlint --fix`, re-adding each touched file with `git add --`; optional `gitleaks protect --staged --redact` when installed.
3. `pre-push`: `gitleaks` mandatory (exit 1 when absent), `gitleaks detect`, `pnpm exec node -v`, unified `pnpm qa` (type-check + lint + format:check + test), `pnpm audit --prod`, and SQLFluff/Squawk only on new/changed `*.sql` migrations from `git diff --name-only --diff-filter=ACM "$SQL_DIFF_BASE" HEAD` (`SQL_DIFF_BASE` defaults to `origin/develop`).
4. `commit-msg`: preserve `pnpm exec commitlint --edit <file>` literally.
5. Remove `husky` and `lint-staged` from catalog, root manifest and lockfile; remove `.husky/` and `.lintstagedrc`; ignore `.githooks` in `.ls-lint.json`.
6. Add `.gitleaksignore` with **exact commit:file:rule fingerprints** for two historical placeholder findings (`API_KEY_EXAMPLE` in deleted `backend/.env.production`, commits `a4759a31` and `94c5e438`), so `gitleaks detect` scans full history with 0 leaks instead of weakening the gate. Never add blanket allowlists.

## Consequences

- No new runtime dependencies; two dev dependencies removed, smaller lockfile.
- Typecheck no longer runs on every commit (moved to the single `pnpm qa` pre-push gate); pre-commit stays under 5s.
- Secret scanning is a hard push gate; developers must install `gitleaks` locally. No warn-and-continue fallback.
- SQL tools are required only when SQL migrations change; applied migrations are never reformatted.
- GitHub CI/CD intentionally untouched; gates live in local git hooks only.
