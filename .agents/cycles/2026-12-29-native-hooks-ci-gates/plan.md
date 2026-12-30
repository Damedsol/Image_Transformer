# Plan — Native hooks migration (H1 approved, narrowed by user)

> Historical approval: APROBADO (H1 already recorded in `.agents/HISTORY.md`; marker restored for the structure gate on 2026-12-30).

## Intention

Adopt the canonical zero-dependency `.githooks/` chain with mandatory secret/dependency gates and unified typecheck; retire Husky/lint-staged. **No GitHub CI/CD, workflows or Renovate** per explicit user correction.

## Files

- Create: `.githooks/setup.sh`, `.githooks/pre-commit`, `.githooks/pre-push`, `.githooks/commit-msg`, `.agents/adr/ADR-008-native-hooks-migration.md`, `backend/src/__tests__/hooksConfig.test.ts`.
- Modify: `package.json` (`prepare`, remove `husky`/`lint-staged`), `pnpm-workspace.yaml` (remove catalog entries), `pnpm-lock.yaml`, `.ls-lint.json` (ignore `.githooks`), `AGENTS.md`, `README.md`, `docs/dev-environment.md`, `.agents/HISTORY.md`.
- Delete: `.husky/` files and `.lintstagedrc`.

## Sequence (TDD)

1. RED: add `hooksConfig.test.ts` asserting native hooks, re-stage, mandatory gitleaks in pre-push, `pnpm qa` + `pnpm audit --prod`, SQL diff scoping, retired Husky, plus non-vacuous synthetic cases.
2. GREEN: create `.githooks/` scripts and run `sh .githooks/setup.sh`; remove Husky/lint-staged and regenerate lock; add ADR-0008 and docs updates.
3. Verify: run pre-commit on a staged synthetic change (confirm re-stage), pre-push with official gitleaks binary in scratch, `pnpm install --frozen-lockfile`, `pnpm qa`, `pnpm build`, `node scripts/lint-filenames.mjs`. Record exit codes.
4. H2 reviewer verdict in `review.md`; H3 commit confirmation by user; then `git flow feature finish` on request.

## Explicit decisions

- Unified JS/TS typecheck gate = `pnpm qa` in pre-push; pre-commit stays fast/staged-only without `--type-aware` (no oxlint config change).
- `commit-msg` preserves `pnpm exec commitlint --edit` literally.
- SQL gate checks only `git diff` new/changed `*.sql` migrations; no SQL tool added to package manifests.
- No `.github/workflows/` or `renovate.json` created; Linear acceptance criteria adjusted accordingly.
