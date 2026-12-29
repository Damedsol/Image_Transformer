# Review — Native hooks migration

## Verdict: PASA (automated evidence; H2 + H3 confirmation pending)

### Scope check
- Native `.githooks/` active (`core.hooksPath=.githooks`), Husky/lint-staged retired, no GitHub CI/CD or Renovate added (explicit user correction honored).
- Acceptance criteria from the tracker updated to hooks-only; both marked `[X]` before closing.

### Evidence (pinned Node 24.24.0 + pnpm 12.31.0 + gitleaks 8.30.1 from scratch)
- `sh .githooks/setup.sh` → exit 0, `Hooks active: .githooks`; idempotent; skips outside git work tree.
- `pre-commit` on staged `hooks-probe.json` (`{"a" : 1}`) → formatted to `{ "a": 1 }` in index, 0 unstaged diff (re-stage verified), exit 0; probe removed.
- `pre-push` without gitleaks → exit 1 (`gitleaks is mandatory: install it before pushing`), no warn-and-continue.
- `gitleaks detect --source . --redact` → 0 leaks / 220 commits thanks to `.gitleaksignore` with 2 exact fingerprints for historical `API_KEY_EXAMPLE` placeholders; current tree `--no-git` already had 0 leaks.
- Full `pre-push` → exit 0: gitleaks 0, `pnpm exec node -v` = v24.24.0, `pnpm qa` 0 (24/24 files, 180/180 tests), `pnpm audit --prod` 0 vulnerabilities, SQL gate skipped (no `*.sql` changes).
- `commit-msg` bad message → exit 1; Conventional Commit → exit 0.
- `pnpm install --frozen-lockfile` 0 · `pnpm build` 0 · `node scripts/lint-filenames.mjs` 0.

### Observations
- O-1 (host): Volta 2.0.2 shim rejects pnpm 12.x; gates measured with Volta's installed pnpm 12.31.0 binary next to the pinned Node 24.24.0 image in PATH.
- O-2 (toolchain bug caught and fixed): root `package.json` has `type: module`, so CJS `require` hooks failed under Node 24; hooks now use ESM `import` and are executable.
- O-3: `.gitleaksignore` is scoped to exact commit:file:rule fingerprints; no blanket allowlist.
