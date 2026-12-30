# Plan — 2026-12-28 dependency and security update

> Compactado por lane-scribe 2026-12-29 (decisions and SHAs in `.agents/HISTORY.md`; full original in git history).
> Historical approval: APROBADO (H1 already recorded in `.agents/HISTORY.md`; marker restored for the structure gate on 2026-12-30).

## Intention
Close 4 live advisories (1 prod via `archiver`) and sustain zero advisories with quarantined within-major refresh and verified Docker digests.

## Lote A — npm
Move pin + mirror override + floor together: `es-toolkit >=1.53.1`, `parse5 >=8.1.1`, `semver >=7.8.6`, `minimatch >=11.0.10`; within-major `express-rate-limit 8.7.6`, `globals 17.15.1`, `tsx 4.23.16`, `vite 8.4.6`, `oxlint 1.99.0`. Keep `biome 2.5.14`. Regenerate with `pnpm install --no-frozen-lockfile`, never `pnpm up -r`.

## Lote B — Docker (approved)
Refresh `Dockerfile` / `backend/Dockerfile` to `node:24-alpine@sha256:deb5d667…` and `nginx-unprivileged:stable-alpine@sha256:f5116ed4…`; ADR-0004 verification (both prod images build, `nginx -t` uid 101 on shared network, SPA 200 + `/api/formats` 200, non-root). 10 deferred majors recorded, no silent jump.

## Verification
`pnpm audit` 0/471 + `--prod` 0/178 · OSV querybatch 0/471 · `type-check`/`lint`/`format:check`/`test` (23/23, 173/173)/`build` 0 · smoke :3199 formats 200 + convert 200 → valid ZIP.
