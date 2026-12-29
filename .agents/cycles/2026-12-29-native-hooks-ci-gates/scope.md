# Scope — Native hooks migration

## Request

Migrate Image Transformer from Husky/lint-staged to canonical native `.githooks/` templates: mandatory gitleaks and dependency audit in pre-push, SQLFluff/Squawk scoped to new SQL migrations on the diff, one unified JS/TS typecheck gate. **Explicit user correction (2026-12-29): no GitHub CI/CD additions** — no workflows, no Renovate, no GitHub Actions changes.

## Evidence (read-only)

- Linear task `In Progress`, assigned; acceptance criteria updated to hooks-only (CI/Renovate criterion removed by user order).
- Branch `feature/native-hooks-migration` from `develop` (no tracker identifier).
- Canonical template: `web-stack-core/references/githooks.md`.
- Current state: `.husky/pre-commit` (full `pnpm type-check` + `pnpm lint-staged`), `.husky/commit-msg` (`pnpm commitlint --edit`), `.lintstagedrc`, `prepare: husky`, `core.hooksPath=.husky/_`; no `.githooks/`.
- Repo gates: `pnpm qa` = `type-check` + `lint` + `format:check` + `test`; `pnpm audit --prod`; no SQL migrations directory; no `.env.example`.
- Local tools: `gitleaks`, `sqlfluff`, `squawk` absent. Host caveat O-1: verify with pinned Node 24.24.0 + pnpm 12.31.0 binaries in PATH.
- `.ls-lint.json` ignores `.github` and `.husky` but not `.githooks`; dot-directory name fails `kebab-case`, so `.githooks` must be added to `ignore`.

## In scope

- Replace Husky/lint-staged with native `.githooks` (`setup.sh`, `pre-commit`, `pre-push`, `commit-msg`), preserving existing commitlint gate.
- Mandatory gitleaks + `pnpm audit --prod` in pre-push; unified JS/TS typecheck gate via `pnpm qa`.
- SQL diff gate in pre-push: `sqlfluff lint` on new migrations + `squawk` on diff, clean skip when no SQL changed.
- ADR/docs alignment and guard tests; verification of all declared gates.

## Out of scope

- GitHub CI/CD workflows, Renovate, GitHub Actions SHA pinning, Volta/toolchain pins, application dependency updates, push, merge, commit without H3.
