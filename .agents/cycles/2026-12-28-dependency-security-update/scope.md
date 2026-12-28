# Scope — DAM-466: Actualizar dependencias y seguridad

## Petición (literal del humano)

«Haz el scope de DAM-466»

Contexto de la secuencia: DAM-465 cerrada y fusionada en `develop` (`af4ab8f`); rama `feature/update-dependencies-and-security` abierta con `git flow feature start` y DAM-466 puesta en `In Progress`. Esta fase es **solo alcance**: sin tocar manifiestos, lock ni código.

## Foco (evidencia: ficheros, símbolos, cifras)

- Linear DAM-466 (`fcae6770-8eed-4a9e-8200-68f08a3b44d7`, `Todo → In Progress`, `Cycle 6`, `dueDate 2027-01-04`, 2 pts, labels `Chore`/`Backend`, `blockedBy DAM-465` ahora Done como traza histórica). Criterios: `pnpm audit` full y prod a 0 y OSV limpio · majors diferidos evaluados uno a uno sin actualizar a ciegas · Docker con digests estables y dependabot al día.
- **Línea base real de auditoría (2026-12-28, `pnpm audit --json`, solo lectura)**: `pnpm audit` exit 1 — **4 vulnerabilidades** (2 high, 1 moderate, 1 low) sobre **472 dependencias**:
  - `GHSA` 1254465 high · `es-toolkit 1.52.0` (`>=1.26.0 <1.53.1`, parche `>=1.53.1`) vía `@commitlint/cli` (dev).
  - `GHSA` 1253787 high · `parse5 8.0.1` (`>=7.0.0 <8.1.1`, parche `>=8.1.1`) vía `jsdom`/`vitest` (dev).
  - `GHSA` 1253088 moderate · `semver 7.8.5` (`>=7.0.0 <7.8.6`, parche `>=7.8.6`) vía `@commitlint/cli` (dev).
  - `GHSA` 1251593 low · `minimatch 11.0.8` (`>=11.0.6 <=11.0.9`, parche `>=11.0.10`) vía `backend>archiver>readdir-glob|archiver-utils>glob` (**prod**, zip de `/api/convert`).
  - `pnpm audit --prod --json`: exit 1, **1 low** sobre **178 dependencias** (solo `minimatch`).
  - Comparación: ciclo `2026-12-04-dependency-update/evidence/audit-{full,prod}.json` registraba 0/473 full y 0/178 prod; el cero ya no se sostiene.
- `pnpm outdated --recursive` (2026-12-28): within-major candidatos `express-rate-limit 8.7.5→8.7.6`, `globals 17.15.0→17.15.1`, `tsx 4.23.15→4.23.16`, `vite 8.4.1→8.4.6`, `oxlint 1.96.0→1.99.0`, `@biomejs/biome 2.5.14→2.6.12` (contenido por override exacto); deferred majors `archiver 7.0.1→8.0.0`, `dotenv 17.4.2→18.0.10`, `helmet 8.3.0→9.0.0`, `jsdom 29.1.1→31.3.0`, `lint-staged 16.4.0→17.7.1`, `typescript 6.0.3→7.1.2`, `vitest 4.1.12→5.1.2`, `@vitest/ui 4.1.12→5.1.2`, `@types/node 25.6.0→26.6.12`, `@types/archiver 7.0.0→8.0.0`.
- Política: `pnpm-workspace.yaml:1-63` (`minimumReleaseAge: 2880`, `resolutionMode: lowest-direct`, `strictPeerDependencies`, `engineStrict`, `blockExoticSubdeps`, 10 entradas de `catalog:`, 27 `overrides` — `minimatch: "11.0.8"` exacto, `@biomejs/biome: "2.5.14"` exacto, floors espejo `vite>=8.4.1`, `sharp>=0.35.6`, `zod>=4.6.7`, etc.); ADR-0007 (pin + override espejo + floor juntos; el catálogo solo no re-resuelve); ADR-0005 (prohibido `pnpm up -r`).
- Guards existentes: `backend/src/__tests__/dependencyConfig.test.ts` (11 tests: `dependabot.yml` sin `ignore`, floor `>=` pin, catálogo intacto), `backend/src/__tests__/versionConsistency.test.ts` (5 carriers alineados a `2.3.1` tras el commit `d5ecaa6`).
- Docker: `Dockerfile:1,36` y `backend/Dockerfile:1` fijan `node:24-alpine@sha256:4eef…` (= v24.22.2) y `nginxinc/nginx-unprivileged:stable-alpine@sha256:e2a8…` (= 1.30.6); `Dockerfile:9` y `backend/Dockerfile:6` instalan `pnpm@11.28.10`; `backend/Dockerfile:16` fija `tsx@4.23.15`. `.github/dependabot.yml:37-86` semanal lunes (npm `/` y `/backend`, docker `/` y `/backend`), sin `ignore`. ADR-0004 exige build + `nginx -t` no-root + boot para cualquier bump de digest.
- OSV: `osv-scanner` **no está instalado** en el host (`command -v osv-scanner` → vacío). El método para «OSV limpio» queda **`Unknown`** y debe fijarse en `plan`.
- Gates: según `AGENTS.md` («No auto-runs: do not run tsc, lint, or formatter unless asked»), en scope **no** se ejecutan `type-check`, `lint`, `format` ni `test`; la evidencia de este documento es solo lectura y auditorías de solo lectura (`pnpm audit`, `pnpm outdated`). Los exit codes de gates se medirán en `build`/`reviewer` tras H1.
- Índice `index-mcp`: `index_status` → `stale: true` (`indexed_at: 2026-12-09T20:08:38Z`), `search_code` 0/0 y `mem_search` 0 con `project: projects-github-imagetransformer`; se usó `read_file`/`search_files`/`pnpm audit` como fallback documentado.

## Dentro de alcance

- Llevar `pnpm audit` full y `--prod` a **0** resolviendo las 4 advisories con pin + override espejo/floor coherentes (ADR-0007), sin saltarse `minimumReleaseAge: 2880`.
- Evaluar OSV full-tree con un método verificable y documentar el resultado.
- Revisión within-major de candidatos permitidos por cuarentena (pins exactos + floors/catálogo espejo) y regeneración controlada del lock (`pnpm install --no-frozen-lockfile`, nunca `pnpm up -r`).
- Evaluación uno a uno de los majors diferidos, registrando decisión sin actualización a ciegas.
- Verificación de digests Docker y configuración Dependabot acordes a ADR-0004 y al guard `dependencyConfig`; ejecutar la batería de gates acordada en `plan`.

## Fuera de alcance

- Funcionalidad nueva de procesado de imágenes, CLI local ya cerrada en DAM-465, frontend/API/Docker funcional.
- DAM-604 (Volta) y DAM-613 (hooks/CI/gates del stack), salvo mención como dependencia externa.
- Majors sin autorización explícita (`archiver 8`, `dotenv 18`, `helmet 9`, `jsdom 31`, `typescript 7`, `vitest 5`, `@types/node 26`, `lint-staged 17`, `biome 2.6`, etc.), `pnpm up -r`, `ignore` en Dependabot, push, `git flow finish` ni commit sin H3.

## Casos borde visibles (máx 3-5)

- **Cuarentena `minimumReleaseAge 2880`**: `es-toolkit >=1.53.1`, `parse5 >=8.1.1`, `semver >=7.8.6` o `minimatch >=11.0.10` pueden tener menos de 2 días → verificar fecha de publicación antes de fijar; si no cumple, no eludir la cuarentena y registrar la espera (`pnpm install` fallará con `ERR_PNPM_PACKAGE_NOT_FOUND`/quarantine).
- **`lowest-direct` + floors espejo**: mover solo `catalog:` o el pin sin mover el override no re-resuelve (ADR-0007); `minimatch: "11.0.8"` exacto en `pnpm-workspace.yaml:46` bloquea el parche prod `>=11.0.10` → el piso debe subir en el mismo lote.
- **Deriva de Biome 2.6**: en el ciclo 2026-12-04 el bump a `2.6.9` rompió `format:check` (`$schema 2.4.15` + churn en md/yaml) y se retuvo con override exacto `2.5.14` → no subir sin `biome migrate` y verificación completa.
- **OSV sin binario local**: `osv-scanner` ausente → decidir en `plan` entre consulta HTTP a `https://api.osv.dev/v1/querybatch` sobre el lock o registrar `Unknown`; no dar por «OSV limpio» sin evidencia.
- **Bump de digest Docker**: exige ADR-0004 (build de ambas imágenes + `nginx -t` no-root + boot) y puede fallar por `engineStrict` del host; separar gate de host y gate de artefacto si aplica.

## Alternativas de encuadre descartadas

- `pnpm up -r` global: descartado por ADR-0005 — reescribe `catalog:` e inlinea versiones, rompe el guard `dependencyConfig`.
- Aceptar las 4 advisories como riesgo tolerable: descartado porque `minimatch` alcanza producción vía `archiver` (ruta real del ZIP de `/api/convert`) y las 2 high tienen parche disponible en el rango declarado.

## Riesgos visibles (L×I)

- Cuarentena de 2 días bloquea las versiones parcheadas y deja `pnpm audit` en rojo: L3×I3=9.
- `minimatch` exacto en overrides + `lowest-direct` dejan sin efecto el parche si no se mueve el floor: L3×I3=9.
- Regeneración del lock con 472 deps + guards pueden romper `format:check`/`test`/`build`: L3×I3=9.
- Cambio de digest Docker sin verificación ADR-0004: L2×I4=8.
- OSV sin herramienta local → criterio «OSV limpio» no verificable sin decidir método: L2×I2=4.

## Sinónimos y vocabulario fijado

- Quarantine = `minimumReleaseAge: 2880` minutos (2 días) en `pnpm-workspace.yaml`.
- Floor = piso mínimo de un override; pin = versión exacta del manifiesto; mirror = override que refleja un pin; re-resolve = `pnpm install --no-frozen-lockfile`.
- Deferred major = salto de major registrado y pospuesto tras evaluación uno a uno; carrier = cada fichero que repite la versión de release (5, guardados por `versionConsistency`).
