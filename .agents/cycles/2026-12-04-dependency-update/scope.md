# Scope — 2026-12-04 dependency update

> Compactado por lane-scribe 2026-12-29 (decisions and SHAs in `.agents/HISTORY.md`; full original in git history).

- Request: full within-major dependency review on `feature/update-dependencies-security`, inheriting the dirty tree of `2026-11-19-within-major-refresh`.
- Baseline: `pnpm audit` 3 advisories (1 high, 2 moderate) over 476 deps via `backend>archiver>glob>minimatch`; previous 0/470 baseline no longer held.
- In scope: move exact pins + mirror catalog/override floors together (`glob>=14.0.6`, `minimatch 11.0.8`, `express-rate-limit 8.7.5`, `sharp 0.35.6`, `vite 8.4.1`, `oxlint 1.96.0`), regenerate lock with `pnpm install --no-frozen-lockfile`, re-audit to 0, run type-check/test/build.
- Out of scope: `pnpm up -r`, majors, Docker digest bumps, functional/API changes, commit/push.
- Evidence: `docs/evidence/2026-12-04-dependency-update/audit-{full,prod}.json`, guard `dependencyConfig` (ID-01/ID-03).
