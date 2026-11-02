# Scope — dependency audit + update (CVE / GHS)

- **Petición:** "Audita este proyecto y actualiza a la ultima version usando CVE y GHS"
- **Fecha:** 2026-11-02
- **Ciclo:** `.agents/cycles/2026-11-02-dependency-audit-update/`

## Foco

- Auditoría SCA del monorepo pnpm (root `imagetransformer` + `image-transformer-backend`): manifiestos, `pnpm-workspace.yaml` (catalog + overrides), `pnpm-lock.yaml`, Dockerfiles (root + backend), `.github/dependabot.yml`.
- Actualización de dependencias a última versión compatible, guiada por CVE (NVD/CVE) y GHS (GitHub Security Advisories / Dependabot alerts).
- Fuentes de verdad: `pnpm audit` (full + `--prod`) + OSV full-tree (precedente: 0/376 en 2026-09-17); triage-first según ADR-0005.

## Dentro de alcance

- Inventario de deps directas (frontend: vite, vitest, typescript, biome, oxlint…; backend exact pins: archiver, cors, dotenv, express, express-rate-limit, helmet, multer, pino, sharp, zod + dev: tsx, @types/*).
- Revisión de overrides (`brace-expansion`, `glob`, `jws`, `js-yaml`, `body-parser`, `minimatch`, `flatted`, `picomatch`, `path-to-regexp`, `lodash`, `ip-address`, `fast-uri`, `postcss`, `vite`, `sharp`, `multer`, `zod`, `qs`, `esbuild`, `undici`) y floors del catalog.
- Bump within-major primero; majors (typescript 7, vitest 5, jsdom 30, archiver 8…) solo como ciclo aparte con decisión explícita.
- Regeneración del lockfile vía `pnpm install --no-frozen-lockfile` (nunca `pnpm up -r`; rompe `catalog:` y pins exactos — lección 2026-09-17/2026-09-21).
- Guard existentes: `backend/src/__tests__/dependencyConfig.test.ts` + `versionConsistency.test.ts` deben seguir verdes.

## Fuera de alcance

- Cambios de código funcional, UI, API pública, auth, BD/migraciones.
- Nuevo CI (`.github/workflows/security.yml`), `check:security`, `scripts/scan-advisories.mjs` (pendientes históricos, requieren OK usuario).
- Merge de ramas `origin/dependabot/*` obsoletas (close-list 2026-09-17: no mergear).
- Push, releases, tags, commits sin confirmación.

## Riesgos visibles

- **Ambigüedad GHS:** se interpreta como GitHub Security Advisories; confirmar en `plan` (¿incluye Dependabot alerts + `gh api` export? `gh` no instalado en 2026-09-17).
- **Ventana de cuarentena (decisión 2026-11-02):** `minimumReleaseAge` pasa de `7200` (5 días) a `2880` (2 días). Unidad confirmada en docs pnpm (minutos, default 1440). Afecta a la fase de refresh: más versiones recientes instalables.
- **"Última versión":** conflicto con `resolutionMode: lowest-direct` + `minimumReleaseAge: 2880` (2 días tras el cambio) + overrides que fijan línea major (ej. `undici 7.29.0` exacto, no v8). Subir sin mover el override espejo no tiene efecto.
- **Superficie:** toca catalog, ambos `package.json`, overrides, lockfile, posiblemente Dockerfiles/digests → >5 ficheros, riesgo de breaking changes (sharp/libvips, zod v4, express 5, vite 8).
- **Dependabot:** sus PRs pueden inlinear `catalog:` o convertir exact→caret; cada bump exige revisión checklist del `dependabot.yml`.
- **Seguridad:** requiere confirmación para installs; sin `push`/`reset`; `pnpm audit` + OSV como evidencia.

## Sinónimos de dominio

- CVE ≈ advisory / aviso NVD; GHS ≈ GitHub Security Advisory / Dependabot alert; "última versión" ≈ bump within-major vs major upgrade; "auditar" ≈ triage SCA (audit + OSV), no code-review.
