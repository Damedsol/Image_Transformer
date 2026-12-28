# Context and Learnings History: imageTransformer

> Run-time log of technical decisions, errors, and the changelog. Read at
> session start; update after significant changes. Keep under 200 lines
> (keep last 3 records, consolidate the rest into the "Consolidated History").

## Change History

- **2026-12-28: DAM-466 implemented (deep, PASA total, H3 pending)**
  - Branch `feature/update-dependencies-and-security`; scope + plan in `.agents/cycles/2026-12-28-dependency-security-update/`. Fixed 4 advisories (prod `minimatch` via `archiver` + dev `es-toolkit`/`parse5`/`semver`) and within-major refresh (`express-rate-limit 8.7.6`, `globals 17.15.1`, `tsx 4.23.16`, `vite 8.4.6`, `oxlint 1.99.0`) moving pin + mirror override + floor together (ADR-0007); `dependencyConfig` guard updated for the new `express-rate-limit` mirror. Biome held at 2.5.14; 10 deferred majors evaluated and postponed.
  - Evidence: `pnpm audit` 0/471 + `--prod` 0/178, OSV querybatch 0/471 (evidence JSONs in cycle), `type-check`/`lint`/`format:check`/`test` (23/23, 173/173)/`build` all 0, smoke :3199 formats 200 + convert 200 → valid ZIP.
  - Lote B (aprobado): digests de `Dockerfile`/`backend/Dockerfile` actualizados a `node:24-alpine@sha256:deb5d667…` y `nginx-unprivileged:stable-alpine@sha256:f5116ed4…`; ADR-0004 verificado (build de ambas imágenes prod, `nginx -t` uid 101 en red compartida, boot SPA 200 + proxy `/api/formats` 200, `node`/`nginx` no-root). Reviewer PASA total; pendiente H3.

- **2026-12-28: DAM-465 implemented (deep, PASA, merged into develop)**
  - Selected DAM-465 from Linear project `Image Transformer` by dependency chain + WIP=1 (already `In Progress`, blocks DAM-466; DAM-604/DAM-613 queued).
  - Branch `feature/favicons-pwa-local-pipeline` created with `git flow feature start` from `develop`; Linear issue assigned + `In Progress` confirmed + start comment posted.
  - Artifacts: `.agents/cycles/2026-12-28-favicons-pwa-local-pipeline/{scope,plan,review}.md`. Implemented `scripts/imagePipeline.js` (+ `.d.ts`), 12 Vitest tests, `docs/IMAGE_PIPELINE.md` + `docs/INDEX.md`. H2 amendment: 4 pre-existing version carriers aligned `2.3.0 → 2.3.1` (`README.md`, `docker-compose.prod.yml` ×2, `.agents/project_manifest.yaml`). Re-review **PASA**: type-check/lint/format:check/build/test all 0 (23/23 suites, 173/173 tests) + clean adversarial battery. H3 confirmed: 3 commits (`142a4e2`, `d5ecaa6`, `fceaa73`) merged locally into `develop` via `git flow feature finish` (`af4ab8f`, sin push). Next: DAM-466 opened on `feature/update-dependencies-and-security`.
  - Evidence: index-mcp stale (`2026-12-09`, `search_code` 0/0) → local `search_files`/`read_file` fallback; `sharp 0.35.6` has no `ico` output (PNG-in-ICO writer verified by `magick identify`); host toolchain `pnpm exec node -v` = v26.15.1, `pnpm 12.10.1`.

- **2026-12-04: Docs cleanup sin pérdida (quick, ✅ `963f383`)**
  - Podados 21 ficheros de ciclos cerrados (`2026-11-02-*`, `2026-11-19-sca-*`) + 15 legacy en `.agents/docs/` (quedan `adr/` + `specs/` canónicos). Auditoría previa: ID-01/02/03 + lección undici en guards + ADR-0005 + consolidado; hardening/CSP/quota/magic-bytes en `specs/security-hardening.md`; releases en `specs/release-versioning.md`; port-fallback en tests + ADR-0006; SCA baseline en entrada 2026-11-19.
  - README + `docs/` actualizados a Express 5.3.0, Sharp 0.35.6, Vite 8.4, Zod 4.6.7, Pino 10.4.0.

- **2026-12-04: OG share images wired + committed (quick, ✅ `5c85b6f`)**
  - `public/og/` (avif+webp 1200x630, verificados con sharp) + 11 meta tags en `index.html` (og:* + twitter:* → `/og/og-imagetransformer.webp`). Sin dominio canónico en repo → ruta relativa; Vite copia `public/` a `dist/` (verificado en build). Commit `5c85b6f`.
  - Nota: primer `vite build` falló por cwd en `backend/` (`UNRESOLVED_ENTRY index.html`) — re-ejecutar siempre desde raíz.

- **2026-12-04: Full dependency review — within-major + security floors (deep ✅ PASA, scribe 2 commits + microlote `7312457`)**
  - Lote A seguridad: overrides `glob >=14.0.2→>=14.0.6`, `minimatch 11.0.1→11.0.8` (cierra 1 high + 2 moderate vía `archiver`). Lock resuelve `glob@15.0.0` + `minimatch@11.0.8` (únicas). Lote B: `express-rate-limit 8.7.4→8.7.5`, `sharp 0.35.5→0.35.6` (+espejos), catalog `commitlint→21.3.0/concurrently→10.1.0/globals→17.15.0/oxlint→1.96.0/vite→8.4.1` (+override vite). `biome` queda en `2.5.14` (override exacto; 2.6.9 formatea md/yaml y rompía `format:check` en 49 ficheros — diferido).
  - Evidencia: `pnpm install --no-frozen-lockfile` exit 0; guard `dependencyConfig` 11/11; `pnpm audit` full **0** (473) + prod **0** (178); `type-check`/`lint`/`format:check` exit 0; `test` 22/161; `build` exit 0; smoke :3199 formats 200 + convert 200 → JSON+zipUrl. Servidor temporal apagado. Evidence JSONs reformateados con biome (datos intactos).
  - Ciclo anterior `2026-11-19-within-major-refresh` eliminado sin commit e integrado en `2026-12-04-dependency-update/scope.md`.

- **2026-11-19: SCA triage baseline DAM-397 — BASELINE-CERO (scribe, reviewer ✅ PASA)**
  - Re-audit tras Fase 1 2026-11-02: `pnpm audit` full **0** (470 deps) + `--prod` **0** (180 deps) + OSV full-tree **0/470**. Evidencia: `.agents/cycles/2026-11-19-sca-triage-baseline/evidence/`.
  - Linear DAM-397 Todo→In Progress (UUID + stateId; el id corto no aplicaba) →Done tras PASA. Lección: transicionar por UUID + ID de estado y verificar con get.
  - QA reviewer: `pnpm test` 22/161 exit 0; `pnpm type-check` exit 0; `git diff --stat` vacío (cero código). Commit con H3 `confirmo commit`.
  - Index-mcp pausado ~57s en scope → fallback `read_file`/`search_files` declarado.

- **2026-11-02: Docker base refresh to stable digests (scribe, reviewer ✅ re-paso 1)**
  - `node:24-alpine` 50c8→4eef (= v24.22.2 Krypton LTS) + `nginx-unprivileged:stable-alpine` 4427→e2a8 (= 1.30.6) in both Dockerfiles; pnpm 11.15.0→11.28.10 (latest 11.x); pinned backend dev global `tsx@4.23.15` (was unpinned). Newest LTS overall is 26 (deferred major).
  - QA: both prod images build exit 0; `nginx -t` OK as non-root; stack boot SPA 200 + proxied API 200. Lessons: standalone `nginx -t`/boot fails on compose-only upstream DNS (pre-existing; test on shared network); backend needs prod CORS env by design. Memory 192; reindexed (145 files).
  - Commit: pending user `confirmo commit`.

- **2026-11-02: Full SCA refresh to zero vulns + 2-day quarantine (scribe, reviewer ✅ re-paso 2)**
  - Triage: full 51 advisories (16 high, 2 critical) incl 1 prod CRITICAL (proxy-addr GHSA-jqcg-44mw-7w3h). Post: `pnpm audit` full **0** + `--prod` **0** (evidence `audit-post.json`).
  - Pins: express 5.3.0 (fixes proxy-addr natively), multer 2.5.0, sharp 0.35.5, zod 4.6.7, pino 10.4.0, rate-limit 8.7.2, tsx 4.23.15, vitest/mocker 4.1.12, vite 8.3.5; majors minimatch 11.0.1 + glob 14.0.2 (dual CJS/ESM verified, smoke OK). Deferred majors: dotenv 18, archiver 8, jsdom 30, vitest 5, TS 7.
  - Policy: `minimumReleaseAge` 7200→2880 (docs: minutes, default 1440) + ADR-0007. Lesson: catalog-floor moves alone never re-resolve (lockfile keeps versions satisfying the recorded override specifier) — move the override floor too (vite `>=8.3.5`).
  - QA: suite 22/161, type-check, build green; smoke `/api/convert` 200 → valid zip. Diff: 4 config files + lockfile. Memory 190/191; reindexed (141 files).
  - Commits: pending user `confirmo commit` (2 atomic groups proposed).

## Consolidated History (older, aggregated)

- **2026-09-21 → 2026-05-31:** dev-tooling refresh within-major + zero-vuln audit (`pnpm upgrade` breaks `catalog:` → re-check diff); releases 2.1.1/2.1.0/2.0.0 con guard `versionConsistency` (commit antes de `git flow finish -m`, árbol limpio, tags anotados); dev port-fallback fix (loopback CORS + `strictPort`); security-hardening slices C1/C2a + Dependabot VERSION UPDATES + ADR-0005 (triage-first, `pnpm up -r` prohibido, floor≥pin, sin `ignore` en transitivas) + review fixes ID-01/02/03; security remediation XSS/sharp/quota/CORS/magic-bytes + digests + jest cleanup + Dependabot fixes (undici pin exacto, esbuild, vitest, fast-uri, js-yaml); Docker/workspace hardening, Oxlint+Biome, Iconoir migration, footer/licencias CC-BY-4.0, temp-cleanup race fix, i18n/a11y, scripts centralizados, Neon-Code UI kit.
