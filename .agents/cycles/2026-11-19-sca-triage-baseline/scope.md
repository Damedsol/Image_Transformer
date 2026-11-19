# Scope — SCA triage baseline DAM-397

## Petición (literal del humano)

«Revisa linear y marca la siguiente tarea como in progress y empieza scope de esa tarea»

Issue elegida: **DAM-397 — SCA triage baseline — pnpm audit + OSV** (Todo Urgent → In Progress el 2026-11-19).
Descripción Linear: «Triage-first per ADR-0005 on pnpm monorepo (root `imagetransformer` + `image-transformer-backend`): `pnpm audit` full + `--prod` + OSV full-tree. Source conversation `01a19d55-ea6c-778b-a0d8-0e0717ebe924 (1).jsonl` + prior cycle `2026-11-02-dependency-audit-update`. Reference manifests: `pnpm-workspace.yaml` (catalog + overrides), `pnpm-lock.yaml`.»
Objetivo: «Recorded zero-advisory baseline with archived evidence before any bump.»
Criterios: `pnpm audit` full = 0 y `--prod` = 0 con evidencia archivada; OSV full-tree = 0; historial 51 advisories triado (sin merge de `dependabot/*` obsoletos).

## Foco (evidencia: ficheros, símbolos, cifras)

- Monorepo pnpm: `pnpm-workspace.yaml` (62 líneas; `minimumReleaseAge: 2880`, catalog + 25 overrides incl. `undici 7.30.1`, `fast-uri >=4.2.3`, `source-map-js >=1.2.2`, `vite >=8.3.5`, `sharp >=0.35.5`, `multer >=2.5.0`, `zod >=4.6.7`), `package.json` root v2.2.0 (`imagetransformer`, `vite catalog:`, `vitest ^4.1.12`, `jsdom ^29.1.1`), `backend/package.json` v2.2.0 (pins exactos: `express 5.3.0`, `multer 2.5.0`, `sharp 0.35.5`, `zod 4.6.7`, `tsx 4.23.15`, `vitest/mocker 4.1.12`).
- Precedente: `.agents/cycles/2026-11-02-dependency-audit-update/scope.md` + `evidence/triage.md` (pre: full 6 low/27 moderate/16 high/2 critical en 477 deps; prod 9 moderate/8 high/1 critical en 186 deps; post: full 0 + prod 0, `evidence/audit-post.json`) + `plan.md` + `review.md`.
- Política: `.agents/docs/adr/0005-dependency-advisory-policy.md` (triage-first con `pnpm audit --json` + OSV `querybatch`; prohibido `pnpm up -r`, usar `pnpm install --no-frozen-lockfile`; invariante floor override ≥ pin exacto bajo `lowest-direct`; sin `ignore` para transitivas).
- Guards: `backend/src/__tests__/dependencyConfig.test.ts` (247 líneas, parsers zero-dep, checkers floor-vs-pin + no-ignore-transitivas) + `backend/src/__tests__/versionConsistency.test.ts`.
- Localización: fallback `read_file`/`search_files` porque index-mcp pausado ~57 s tras 3 rechazos (proyecto `projects-github-imagetransformer`, `indexed_at 2026-11-02T18:07:04Z`); `mem_context`/`mem_search`/`get_architecture` no disponibles en este ciclo — consta como fallback declarado por lane-scope.
- Linear: equipo Damesol `f3d5bb2c-8252-4ed3-ad73-c89feedeacae`; estados `Todo 0939a12d` / `In Progress 373780b1` / `Done a40c0649`; DAM-397 UUID `3c37c4da-6723-4e92-8bbf-dacb76eb5720` (el `save_issue` con `DAM-397` no aplicó estado; con UUID + stateId sí: `startedAt 2026-11-19T18:15:14Z`).

## Dentro de alcance

- Re-ejecutar `pnpm audit` full + `--prod` sobre el lock actual y archivar JSONs en `evidence/` del ciclo nuevo.
- Re-ejecutar OSV full-tree sobre `name@version` bloqueadas y archivar resultado.
- Clasificar cada hallazgo en FIXED-IN-TREE / OPEN / NOT-APPLICABLE según ADR-0005; verificar historia 51 advisories (sin proponer merges de `origin/dependabot/*`).
- Confirmar invariantes: `floor(override) >= pin` y guard `dependencyConfig` en verde; registrar `minimumReleaseAge 2880` vigente.
- Dejar base cero documentada para los bumps siguientes (DAM-398 y ss.), sin bumpear nada aquí.

## Fuera de alcance

- Bump de dependencias, cambios de catalog/overrides/pins, regeneración del lockfile, digests Docker (eso es DAM-398/DAM-400).
- Cambios de código funcional, UI, API, auth, BD/migraciones, CI nuevo, scripts `check:security`/`scan-advisories`.
- Commits, push, releases, tags; merge de ramas Dependabot obsoletas.
- Decisiones de majors diferidos (dotenv 18, archiver 8, jsdom 30, vitest 5, TS 7, lodash) — solo se registran como riesgo aceptado si aparecen.

## Riesgos visibles

- Deriva desde 2026-11-02: el lock puede haber quedado verde entonces y hoy traer advisories nuevos (ventana `minimumReleaseAge` 2 días permite versiones recientes).
- `lowest-direct`: cualquier bump futuro exige mover pin + override espejo juntos (lección zod 4.4.3 vs 4.6.2; vite floor `>=8.3.5`).
- `pnpm audit` exit 1 si hay vulns (evidencia igual se archiva); OSV sin script commiteado (manual, slice C3 pendiente).
- Confusión `catalog:` vs inline: este ciclo no toca manifiestos, pero el plan debe recordar el checklist Dependabot para DAM-398+.
- Linear MCP frágil con identificador corto (`DAM-397` no transicionó; UUID + stateId sí) — usar UUID + IDs de estado en adelante.

## Sinónimos y vocabulario fijado

- SCA ≈ audit superficie (no code-review); triage-first = clasificar antes de parchear.
- CVE ≈ advisory NVD; GHS ≈ GitHub Security Advisory / Dependabot alert; OSV full-tree = `querybatch` de todo `name@version` bloqueado.
- Baseline cero = `pnpm audit` full 0 + `--prod` 0 + OSV 0 con JSONs archivados, no afirmación narrativa.
- Floor = versión mínima del override; pin = versión exacta del manifiesto; `lowest-direct` = manda el floor.
- FIXED-IN-TREE / OPEN / NOT-APPLICABLE = buckets ADR-0005; quarantine = `minimumReleaseAge` (hoy 2880 min = 2 días).
