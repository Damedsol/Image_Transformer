# Plan — 2026-12-04 dependency update

> Compactado por lane-scribe 2026-12-29 (decisions and SHAs in `.agents/HISTORY.md`; full original in git history).
> Historical approval: APROBADO (H1 already recorded in `.agents/HISTORY.md`; marker restored for the structure gate on 2026-12-30).

## Intention
Restore zero advisories within `minimumReleaseAge: 2880` and `resolutionMode: lowest-direct`, keeping `catalog:` and exact pins intact.

## Decisions
- Lote A (security): `glob >=14.0.6`, `minimatch 11.0.8` (exact override + floor) close the `archiver` prod chain; 0/473 full and 0/178 prod after re-resolve.
- Lote B (within-major): `express-rate-limit 8.7.5`, `sharp 0.35.6`, catalog `commitlint 21.3.0`, `concurrently 10.1.0`, `globals 17.15.0`, `oxlint 1.96.0`, `vite 8.4.1` + mirror `vite >=8.4.1`.
- Hold `@biomejs/biome` at exact `2.5.14`: 2.6.9 formatted md/yaml and broke `format:check` in 49 files.
- Rejected: `pnpm up -r` (ADR-0005, rewrites `catalog:`), accepting advisories (prod path via `/api/convert` ZIP), majors without approval.

## Verification
`pnpm install --no-frozen-lockfile` 0 · `dependencyConfig` 11/11 · `pnpm audit` 0/473 + `--prod` 0/178 · `type-check`/`lint`/`format:check`/`test` (22/161)/`build` 0 · smoke :3199 formats 200 + convert 200 → JSON+zipUrl.
