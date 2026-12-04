# Scope — Revisión completa de dependencias 2026-12-04

## Petición (literal del humano)

«Realiza una revisión completa para actualizar las dependencias del proyecto»

## Foco (evidencia: ficheros, símbolos, cifras)

- Rama `feature/update-dependencies-security`, árbol sucio: `M backend/package.json, M pnpm-lock.yaml, M pnpm-workspace.yaml` + no-track `public/og/`, `.agents/cycles/2026-11-19-within-major-refresh/` (scope+plan+review+evidence previos sin commitear).
- Diff en curso (sin commit): `backend/package.json` rate-limit `8.7.2→8.7.4`; `pnpm-workspace.yaml` catalog+override `vite ^8.3.5/>=8.3.5 → ^8.3.8/>=8.3.8`.
- `pnpm outdated --recursive` (2026-12-04): 20 filas. Within-major candidatos: express-rate-limit 8.7.4→8.7.5, sharp 0.35.5→0.35.6, biome 2.5.14→2.6.9, commitlint 21.2.2→21.3.0 (x2), @types/multer 2.2.0→2.3.0, concurrently 10.0.5→10.1.0, globals 17.12.0→17.15.0, oxlint 1.83.0→1.96.0, pino-pretty 13.1.3→13.2.0, vite 8.3.8→8.4.1. Majors diferidos: archiver 7.0.1→8.0.0, dotenv 17.4.2→18.0.10, jsdom 29.1.1→31.0.1, vitest/@vitest/ui 4.1.12→5.1.2, TS 6.0.3→7.0.2, @types/node 25.6.0→26.6.11, @types/archiver 7.0.0→8.0.0, lint-staged 16.4.0→17.6.3.
- `pnpm audit` (2026-12-04): **3 vulnerabilidades** (1 high + 2 moderate, total 476 deps). Todas vía `backend>archiver`: glob 14.0.3 GHSA-qxr8-q827-836c (parche >=14.0.6), minimatch 11.0.1 GHSA-cf2h-pxjq-68xw high (parche >=11.0.7) + GHSA-c859-jr93-m5j4 (parche >=11.0.8). Causa visible: overrides `minimatch: 11.0.1` exacto y `glob: >=14.0.2` bloquean el parche; subir floors es obligatorio.
- Baseline previa: DAM-397 BASELINE-CERO 2026-11-19 (full 0/470 + prod 0/180 + OSV 0/470); hoy el árbol ya no está en cero.
- Manifiestos: `pnpm-workspace.yaml:23-62` (catalog + 25 overrides, `minimumReleaseAge: 2880`, `resolutionMode: lowest-direct`), `package.json` v2.2.0, `backend/package.json` v2.2.0.

## Dentro de alcance

- Subir pins directos within-major + floors espejo de catalog/overrides juntos (incl. `glob>=14.0.6`, `minimatch 11.0.8`, vite/sharp/rate-limit/commitlint/concurrent/globals/oxlint/biome/pino-pretty/@types/multer según fecha `minimumReleaseAge`).
- Regenerar lock con `pnpm install --no-frozen-lockfile` (nunca `pnpm up -r`), verificar `catalog:` intacto y pins exactos sin caret drift.
- Re-auditar `pnpm audit` full + `--prod` = 0 y gates `pnpm type-check`, `pnpm test`, `pnpm build`.
- Dejar `git diff --stat` y evidencias de auditoría citables para plan/build/reviewer.

## Fuera de alcance

- Majors (archiver 8, dotenv 18, jsdom 31, vitest 5, TS 7, @types/node 26, lint-staged 17, biome 2.6, oxlint 1.96 si rompe): solo registro como diferidos.
- Docker digests, cambios funcionales/UI/API/auth/BD, migraciones, `pnpm up -r`, merges dependabot, push/tags/releases, commit sin H3.
- `public/og/` no-track: no se toca salvo que el plan demuestre que pertenece al cambio.

## Casos borde visibles (máx 3-5)

- Quarantine `minimumReleaseAge 2880`: la latest puede ser más nueva que lo permitido → no aplica subir a latest ciega porque el registry la retiene 2 días.
- `lowest-direct`: subir pin sin mover floor espejo no re-resuelve → no aplica bump aislado porque el floor gana.
- Lock a cientos de líneas regenerado + árbol ya sucio: el diff mezcla trabajo previo sin commit → plan debe separar lote nuevo del heredado o consolidarlo explícito.
- Overrides exactos (`minimatch 11.0.1`, `undici 7.30.1`) fijan transitivas → subir floor exige mover el override exacto también.
- Majors encubiertos en minors de tooling (oxlint 1.83→1.96, biome 2.5→2.6): si el smoke/QA rompe, se recortan a floor seguro y se registran como diferidos.

## Alternativas de encuadre descartadas

- `pnpm up -r` global: descartado por ADR-0005 — reescribe `catalog:` e inlinea versiones.
- Aceptar las 3 advisories como riesgo tolerable de dev-transitivas: descartado porque llegan a prod vía `archiver` runtime (zip de `/api/convert`), con fix disponible en parche.

## Riesgos visibles (L×I)

- Cadena `archiver→glob→minimatch` vulnerable en prod (zip): L4×I4=16 — el fix es el núcleo del plan.
- `sharp 0.35.5→0.35.6` (binario libvips) puede romper build multiarch: L2×I4=8.
- `lowest-direct` + floors olvidados dejan el bump sin efecto y falsa sensación de parcheo: L3×I3=9.
- Árbol sucio previo + lock regenerado dificultan revert por fichero: L3×I2=6.

## Herencia integrada (ciclo `2026-11-19-within-major-refresh` eliminado sin commit el 2026-12-04)

- Plan heredado: bump mínimo verificado `express-rate-limit 8.7.2→8.7.4` + `vite ^8.3.8/>=8.3.8` (pin↔override juntos), `pnpm install --no-frozen-lockfile`, nunca `pnpm up -r`. El diff sucio actual en la rama ES ese plan.
- Review heredada: **PASA** — T1 3 líneas OK, T2 lock 144+/84-, `pnpm why` versión única, T3 guards 2/15 OK, T4 audits full 0/476 + prod 0/180 (evidence 2026-11-19), T5 suite 22/161 + type-check FE+BE + smoke :3199 convert 200 → zip PK 257 bytes.
- Lección quarantine: `8.7.5` (2026-11-18T23:02Z) excluido por `minimumReleaseAge 2880`; hoy `outdated` ya lo muestra (8.7.5) → re-evaluar en plan si ya cumplió cuarentena.
- Deriva nueva desde entonces: `pnpm audit` hoy 3 advisories (glob GHSA-qxr8, minimatch GHSA-cf2h high + GHSA-c859) vía `archiver` — no existían en el cero del 2026-11-19; el plan nuevo los toma como núcleo.

## Sinónimos y vocabulario fijado

- Within-major = misma línea major; floor = mínimo del override; pin = versión exacta; mirror = override espejo del pin; re-resolver = `pnpm install --no-frozen-lockfile`; caret drift = exacto convertido a `^`.
