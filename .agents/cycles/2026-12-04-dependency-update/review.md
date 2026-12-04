# Review — Revisión completa de dependencias 2026-12-04

## Tareas → evidencia (comando + exit)

| Tarea | Comando + exit | Estado |
|---|---|---|
| T1 edits (pins+floors, `catalog:` intacto) | `git diff -- backend/package.json pnpm-workspace.yaml` → rate-limit 8.7.2→8.7.5, sharp 0.35.5→0.35.6, catalog biome/commitlint/concurrently/globals/oxlint/vite, overrides glob≥14.0.6/minimatch 11.0.8/vite≥8.4.1/sharp≥0.35.6; `grep catalog:` 10+3 intactos | OK |
| T2 re-resolve | `pnpm install --no-frozen-lockfile` exit 0; lock 541+/520-; `pnpm why` únicas: glob@15.0.0, minimatch@11.0.8, vite@8.4.1, sharp@0.35.6, rate-limit@8.7.5 | OK con observación |
| T3 guards | `pnpm vitest run backend/src/__tests__/dependencyConfig.test.ts` → 11/11 exit 0 | OK |
| T4 audits | `pnpm audit` full 0 (473) + `--prod` 0 (178), JSONs en `evidence/` | OK |
| T5a type-check | `pnpm type-check` exit 0 (FE+BE) | OK |
| T5b suite | `pnpm test` 22/161 exit 0 | OK |
| T5c build | `pnpm build` exit 0 (vite 91ms + tsc) | OK |
| T5d smoke | :3199 formats 200 + convert 200 → JSON+zipUrl (build; servidor apagado) | OK |
| T-doc | `history.md` entrada del ciclo en el diff | OK |
| Gate lint | `pnpm lint` exit 0 (oxlint FE+BE + filenames) | OK |
| Gate format | `pnpm format:check` → **exit 1**: `biome.json:2 schema 2.4.15 ≠ CLI 2.6.9` + churn `checkpoint.yml` | **FALLO** |

## Tests: KEEP / REMOVE (con motivo)

- KEEP: suite 22/161 — verdes antes y después; guards `dependencyConfig` 11/11 letales (floor≥pin capturaría regresión; RED histórico citado en el guard, no re-mutado para no romper GREEN).
- REMOVE: ninguno (cero tests tocados; cambio solo de versiones).

## Hallazgos (severidad, fichero, línea)

1. **P1 — `pnpm format:check` rojo por bump biome sin migrar config** (`biome.json:2`, `$schema 2.4.15` vs CLI `2.6.9`; más churn en `.agents/checkpoint.yml`). Causa: lote sube `catalog @biomejs/biome ^2.5.14→^2.6.9` sin `biome migrate`. `pnpm qa` incluye `format:check` → gate bloqueante en rojo. Fix esperado (build elige una): (a) `biome migrate` + `$schema→2.6.9` y re-verificar `format:check` verde; o (b) recortar biome a `^2.5.14` (+sin override) y re-resolver. Ficheros: `biome.json` (+churn que genere el migrate).
2. **OBS — `glob@15.0.0` major transitivo** (lock; override `>=14.0.6` lo permite). Audit 0, `archiver@7.0.1` único, smoke zip OK. No bloquea; se registra. Endurecer a `<15` es decisión de plan, no de este review.
3. **OBS — `public/og/` no-track** (avif+webp 2026-12-03) fuera del diff y del plan; queda sentenciado para scribe: mover su info a scope o borrar por motivo.

## Batería adversarial (H-n → comando + salida → fix esperado)

- Comportamiento cambiado = solo versiones; superficie funcional intacta. Smoke vivo citado de build: `POST :3199/api/convert` (png 1×1→webp) 200 → `{"success":true,"zipUrl":"/temp/output/…zip"}` + `GET /api/formats` 200 (jpeg/png/webp/avif/gif). Cubre la cadena `archiver→glob/minimatch` en su ruta real (zip). Sin H-n: no se abre NO PASA por batería; el único rojo es el gate format (P1).

## Alcance

El diff tracked hace lo aprobado en `plan.md` ronda 1/3 (3 ficheros + lock + `history.md` como T-doc). Extra: `history.md` estaba exigido como T-doc — dentro. Sin código, sin majors directos (`archiver@7.0.1`, `dotenv@17.4.2`, `vitest@4.1.12`, `jsdom@29.1.1`, `typescript@6.0.3` únicos), sin Docker. `status` acompaña al `stat`: `?? .agents/cycles/2026-12-04-dependency-update/` (ciclo vigente) + `?? public/og/` (OBS-3).

## Re-revisión ronda 2 (tras fix P1 — build corrigió, reviewer verifica independiente)

- `pnpm exec biome --version` → 2.5.14; `pnpm format:check` → 79 ficheros, sin fixes, exit 0. P1 cerrado.
- `pnpm lint` exit 0, `pnpm type-check` exit 0, `pnpm test` 22/161 exit 0, `pnpm audit` full 0 + prod 0.
- Diff tracked: 4 ficheros (`history.md` +5, `backend/package.json` 2 pins, lock 943 líneas, `pnpm-workspace.yaml` 21 líneas incl. override `@biomejs/biome 2.5.14`); `biome.json` sin diff. `catalog:` intacto.
- Batería: sin cambios desde ronda 1 (solo versiones); smoke :3199 convert 200 → JSON+zipUrl citado de build; sin H-n.

## Veredicto: PASA

## Pendientes (id, severidad, acción)

- **P1 (resuelto en ronda 2):** `format:check` verde con biome 2.5.14 + override exacto. Sin pendientes. Siguiente: `lane-scribe` con H3 (sin commit sin tu `confirmo commit`).
