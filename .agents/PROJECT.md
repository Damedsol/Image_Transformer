# PROJECT.md — imageTransformer

version: "2.4.0"
license: CC BY 4.0
index_project: "projects-github-imagetransformer"
root_path: "."

## Identity

pnpm monorepo (root `imagetransformer` frontend + `backend` package `image-transformer-backend`). Vanilla Web Components + Vite + TypeScript frontend; Express 5 + Sharp API backend. Volta pins Node `24.24.0` LTS and pnpm `12.31.0` in both manifests. License `CC BY 4.0` (SPDX `CC-BY-4.0`), Damedsol attribution without ©.

## `.agents/` map (canonical whitelist)

```
.agents/
├── PROJECT.md                  # stable definition, map, glossary, state
├── HISTORY.md                  # volatile cycle log (<=200 lines)
├── cycles/<YYYY-MM-DD-tema>/   # scope.md, analysis.md?, plan.md, review.md (no subfolders)
├── adr/ADR-<NNN>-<slug>.md     # immutable decisions
└── skills/<nombre>/SKILL.md    # local procedures (+ references/, templates/, scripts/)
```

Root `AGENTS.md` is the canonical governance file. Living specs and evidence live in the repo's `docs/` (`docs/release-versioning.md`, `docs/dev-environment.md`, `docs/security-hardening.md`, `docs/license-attribution.md`, `docs/harness/`, `docs/evidence/`).

## Glossary

- **Carrier**: file that repeats the released version (`package.json`, `backend/package.json`, `README.md` badge, `docker-compose.prod.yml` ×2, `.agents/PROJECT.md`). Guarded by `backend/src/__tests__/versionConsistency.test.ts`.
- **Native hooks**: `.githooks/` scripts (`setup.sh`, `pre-commit`, `pre-push`, `commit-msg`) replacing Husky/lint-staged; ADR-008.
- **Unified JS/TS gate**: `pnpm qa` (type-check + lint + format:check + test) in pre-push; pre-commit stays fast and staged-only.
- **Quarantine**: `minimumReleaseAge: 2880` minutes (2 days) in `pnpm-workspace.yaml`; `resolutionMode: lowest-direct`.

## Commands

`pnpm dev` · `pnpm dev:frontend` · `pnpm dev:backend` · `pnpm build` · `pnpm qa` · `pnpm type-check` · `pnpm lint` · `pnpm format:check` · `pnpm test` · `sh .githooks/setup.sh` · `git flow release finish -f <tagmsg-file> <version>`.

## State

Release `2.4.0` tagged `V2.4.0` from `develop` (tag local, no push); no open tasks at release prep. Pre-existing informational observations: OBS-01 `securityMiddleware.ts` duplicates `normalizeOrigin` origin parsing; OBS-02 `docker-compose.yml` `--host 0.0.0.0` swallowed by `concurrently`; O-1 host Volta 2.0.2 shim rejects pnpm 12.x (measure gates with pinned binaries in PATH).

## Constraints

- Public repository: never commit secrets, credentials, private host paths or internal tracker identifiers under `.agents/`.
- No auto-commit/push without explicit confirmation; Conventional Commits in English.
- Security gates: `gitleaks` mandatory in pre-push, `pnpm audit --prod`, scoped `.gitleaksignore` fingerprints only.
- Never `pnpm up -r` (breaks `catalog:` and exact pins); catalog is the single source of shared versions.
- `docs/` and `AGENTS.md` are English; cycle records and `.agents/HISTORY.md` may carry legacy Spanish text.

## LEGACY_FROZEN

Legacy paths retired by the 2026-12-29 canonical migration (historical references only, no live files): `.agents/context/project.md`, `.agents/context/history.md`, `.agents/context/error.log`, `.agents/checkpoint.yml`, `.agents/project_manifest.yaml`, `.agents/.state/build_state.json`, `.agents/docs/adr/*`, `.agents/docs/specs/*`, `.agents/docs/review_*`, `.agents/specs/*`, `.agents/cycles/*/evidence/*`.
