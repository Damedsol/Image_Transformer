# Plan — Revisión completa de dependencias (ronda 1/3)

## Intención (3-5 líneas)

Cerrar el gap desde el cero DAM-397: el audit hoy da 3 advisories (glob + minimatch vía `archiver`) porque los overrides `glob>=14.0.2` / `minimatch 11.0.1` bloquean el parche. Subir floors a `glob>=14.0.6` + `minimatch 11.0.8`, consolidar el lote heredado verificado (rate-limit 8.7.4 ya aplicado, vite 8.3.8 ya aplicado) y sumar within-major seguros con cuarentena cumplida (rate-limit 8.7.5, sharp 0.35.6, resto catalog/dev). Re-resolver quirúrgico, auditar 0 y gates verdes.

## Dentro / fuera

Dentro: `pnpm-workspace.yaml` (catalog + overrides), `backend/package.json` (pins prod), `package.json` (pins dev `vitest/jsdom` quedan fijos), `pnpm-lock.yaml` regenerado, evidencias en ciclo.
Fuera: majors (archiver 8, dotenv 18, jsdom 31, vitest 5, TS 7, @types/node 26, lint-staged 17, @types/archiver 8), Docker, código funcional/UI/API, `public/og/`, commit sin H3.

## Enfoque

Lote único within-major en 2 grupos: (A) seguridad — `glob`, `minimatch` (+ espejos si el guard los exige); (B) rutina — rate-limit 8.7.5 (cuarentena cumplida desde 2026-11-18), sharp 0.35.6 + override espejo, catalog `biome/concurrently/globals/commitlint/oxlint/vite` + override `vite`, dev `pino-pretty/@types/multer`. `pnpm install --no-frozen-lockfile` una vez (nunca `up -r`); si `vite 8.4.1` (2026-12-02T03:26Z) queda retenido por `minimumReleaseAge 2880`, se queda en 8.3.8 ya aplicado y se registra.

## Enfoques considerados (elegida + 1 descartada, trade-off 2 líneas c/u)

- Elegida: un solo re-resolve con todo el within-major + floors de seguridad juntos. Pro: un solo diff de lock, un QA; contra: si sharp/vite rompen, hay que recortar y repetir install.
- Descartada: solo parchear glob/minimatch y dejar el resto para después. Pro: diff mínimo; contra: deja 10 within-major pendientes y otro ciclo QA para lo mismo, con el árbol ya sucio.

## Glosario (nombres nuevos fijados aquí, no en build)

- Lote A (seguridad) = cambios de override que cierran audit; Lote B (rutina) = bumps within-major sin advisories.
- Techo quarantine = última versión con antigüedad ≥2880 min; `vite 8.4.1` es borderline y lo decide el re-resolve.

## Ficheros: crear / modificar / eliminar (con firmas)

Modificar (3):
- `pnpm-workspace.yaml` — catalog: `biome ^2.5.14→^2.6.9`, `commitlint x2 ^21.2.2→^21.3.0`, `concurrently ^10.0.5→^10.1.0`, `globals ^17.12.0→^17.15.0`, `oxlint ^1.83.0→^1.96.0`, `vite ^8.3.8→^8.4.1` (fallback ^8.3.8); overrides: `glob >=14.0.2→>=14.0.6`, `minimatch 11.0.1→11.0.8`, `vite >=8.3.8→>=8.4.1` (fallback igual que catalog), `sharp >=0.35.5→>=0.35.6`, `multer/zod` sin cambio.
- `backend/package.json` — `express-rate-limit 8.7.4→8.7.5`, `sharp 0.35.5→0.35.6`; resto de pins sin cambio.
- `pnpm-lock.yaml` — solo vía install, sin edición manual.
Modificar (condicional, 1): `package.json` — `pino-pretty`/`@types/multer` solo si el re-resolve los mueve dentro de `backend/package.json` (están ahí); root `jsdom/vitest` NO se tocan.
Crear: `evidence/` en el ciclo (audits + diff-stat). Eliminar: ninguno.

## Tareas T1..Tn + evidencia exigible (comando + exit)

- T1 edits: aplicar pins+floors (par pin↔override juntos, floor≥pin). Evidencia: `git diff -- pnpm-workspace.yaml backend/package.json` (cita cada línea, `catalog:` intacto, cero caret drift).
- T2 re-resolve: `pnpm install --no-frozen-lockfile` exit 0. Evidencia: `git diff --stat pnpm-lock.yaml` + `pnpm why glob minimatch vite sharp express-rate-limit` (versión única esperada: glob≥14.0.6, minimatch 11.0.8).
- T3 guards: `pnpm vitest run backend/src/__tests__/dependencyConfig.test.ts` exit 0 (floor≥pin verde).
- T4 audits: `pnpm audit --json` full 0 + `pnpm audit --prod --json` 0. Evidencia: JSONs en `evidence/`.
- T5 QA: `pnpm type-check` exit 0 + `pnpm test` exit 0 (cita 22/xx) + `pnpm build` exit 0 + smoke `POST /api/convert` 200 → zip (puerto temporal libre, apagar después).
- T-doc: actualizar `.agents/context/history.md` (1 entrada) + esta plan review; evidencia: `git status --short`.

## Tareas T-edge (de premortem/devil's advocate, con evidencia; toda escritura declara re-ejecución + mitigación)

- T-edge1 vite-quarantine: si el install deja `vite@8.3.8` (retenido 8.4.1 por 2880 min), NO forzar; evidencia `pnpm why vite` + fecha registry citada; mitigación: registrar diferido 8.4.1, resto del lote sigue.
- T-edge2 sharp-binario: si build falla en sharp 0.35.6 (libvips), recortar a `0.35.5` (+override) y re-ejecutar T2→T5 una vez; evidencia log del fallo citado.
- T-edge3 churn-formatter: si `biome 2.6.9`/`oxlint 1.96.0` reformatean o rompen lint, recortar al floor previo y re-ejecutar T2; evidencia `git diff --stat` antes/después.

## Docs a actualizar (README, guías, `.agents/context/history.md`) como tareas T-doc con su evidencia — la doc viaja en el ciclo, no después

- T-doc1: `.agents/context/history.md` — entrada de este ciclo (qué subió, audit 0, QA). Evidencia: diff del fichero.

## Resolución P1 (build ronda 2 — reviewer NO PASA → corregido)

- `biome migrate` solo cambiaba el `$schema`; el bump a 2.6.9 activaba formateo md/yaml en 49 ficheros (2.5.14 los ignora, verificado con dlx). Decisión: revert catalog a `^2.5.14` + override exacto `"@biomejs/biome": "2.5.14"` + `$schema` restaurado; evidence JSONs reformateados con biome (mismos datos). `pnpm format:check` verde (79 ficheros). `biome 2.6.x` queda diferido.
- Re-verificado: install exit 0, guard 11/11, audits 0/0, type-check/lint/format exit 0, test 22/161. `biome.json` sin diff.

## Riesgos (de premortem, con L×I si crítico)

- Archiver es zip runtime de `/api/convert`: si el parche glob/minimatch cambia globs, el smoke debe cubrir zip real (L3×I4=12).
- `lowest-direct`: floor olvidado anula el pin sin error visible — T3 lo captura (L3×I3=9).
- Lock de cientos de líneas sobre árbol ya sucio mezcla autoría; revert por fichero completo si el humano recorta (L2×I3=6).
- `minimumReleaseAge` + `preferFrozenLockfile` pueden dejar el lock a medio mover; verificar con `pnpm why`, no con intuición.

## Rollback (revierte o solo mitiga — dilo explícito)

Revierte total: `git checkout -- pnpm-workspace.yaml backend/package.json package.json pnpm-lock.yaml` + `pnpm install --frozen-lockfile`. Sin migraciones ni datos; solo mitiga el tiempo de smoke si el puerto temporal quedó abierto (apagar proceso).
