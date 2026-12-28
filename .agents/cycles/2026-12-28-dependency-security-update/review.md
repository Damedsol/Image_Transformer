# Review — DAM-466: Lote A (dependencias y seguridad)

## Tareas → evidencia (comando + exit)

| Tarea | Comando + exit | Estado |
| :--- | :--- | :--- |
| T1 línea base | `pnpm audit` 1 (4 advisories / 472), `--prod` 1 (1 low / 178); `dependencyConfig` 11/11; fechas de registro ≥28 días (cuarentena cumplida) | ✅ |
| T2/T3 edits + re-resolve | `pnpm install --no-frozen-lockfile` → 0; `pnpm why minimatch` → `11.0.27` única; `pnpm-lock.yaml` único por paquete | ✅ |
| RED/GREEN guard | `dependencyConfig.test.ts:196` exit 1 (`expected [... 'express-rate-limit', 'multer', 'sharp', 'zod']`), expectativa actualizada → 11/11 exit 0 | ✅ |
| T4 audits + OSV | `pnpm audit --json` 0/471 · `--prod --json` 0/178 · OSV `querybatch` 471 paquetes → 0 hallazgos | ✅ |
| T5 majors + Docker | 10 majors diferidos documentados en `plan.md`; digests comparados contra Docker Hub; `dependabot.yml` intacto | ✅ (Lote B condicionado) |
| T6 gates + smoke | `pnpm type-check` 0 · `pnpm lint` 0 · `pnpm format:check` 0 · `pnpm test` 0 (23/23, 173/173) · `pnpm build` 0 · :3199 `GET /api/formats` 200 + `POST /api/convert` 200 → ZIP válido | ✅ |

## Tests: KEEP / REMOVE (con motivo)

- KEEP `backend/src/__tests__/dependencyConfig.test.ts` (11 tests): el ajuste de la expectativa de espejos añade `express-rate-limit` sin relajar `findFloorViolations` ni el resto de invariantes; RED histórico citado arriba demuestra letalidad.
- KEEP el resto de la suite (22 ficheros / 162 tests): sin cambios; 0 REMOVE.

## Hallazgos (severidad, fichero, línea)

- ~~**P2 (Lote B)**: `Dockerfile:1,36` y `backend/Dockerfile:1` conservaban digests anteriores a los tags vivos. **Resuelto por aprobación humana**: bump a `node:24-alpine@sha256:deb5d667…` y `nginx-unprivileged:stable-alpine@sha256:f5116ed4…` + verificación ADR-0004 (abajo).~~
- Sin hallazgos abiertos en el código ni manifiestos.

## Batería adversarial (H-n → comando + salida → fix esperado)

- Cadena prod `archiver→glob→minimatch`: `POST /api/convert` devolvió `zipUrl` y el ZIP descargado es `Zip archive data` válido (no solo código 200).
- Invariante pin↔floor (`lowest-direct`): `pnpm why minimatch` → `11.0.27`, `pnpm-lock.yaml` con versión única para los 9 paquetes tocados; `express-rate-limit` espejo `>=8.7.6` y pin `8.7.6` verificados por el guard.
- Biome retenido en `2.5.14` exacto → `pnpm format:check` 0 sin churn.
- Sin H-n nuevos.

## Lote B — verificación ADR-0004 (tras aprobación humana)

- `docker build --target production -f Dockerfile -t imagetransformer-frontend:dam466 .` → exit 0; `docker build --target production -f backend/Dockerfile -t imagetransformer-backend:dam466 .` → exit 0.
- `nginx -t` como uid `101(nginx)` con `--entrypoint nginx` en red compartida con alias upstream `image-transformer-backend` → `configuration file /etc/nginx/nginx.conf test is successful`, exit 0 (en solitario sin upstream DNS falla por diseño, según ADR-0004/history).
- Boot en red compartida: SPA `GET :18080/` 200 · proxy `GET :18080/api/formats` 200 · `whoami=node` en backend · `id -un=nginx` en frontend. Contenedores y red efímeros retirados al terminar.

## Alcance

`git status --porcelain`: `pnpm-workspace.yaml`, `backend/package.json`, `backend/src/__tests__/dependencyConfig.test.ts`, `pnpm-lock.yaml`, `Dockerfile`, `backend/Dockerfile`, `.agents/context/history.md` y `.agents/cycles/2026-12-28-dependency-security-update/` (scope, plan, review, evidence/). Sin `catalog:` inlineado, sin `ignore` en Dependabot, sin majors, sin push ni commit. `git diff --stat` acompañado de `git status` para incluir ficheros nuevos del ciclo.

## Veredicto: PASA (Lote A + Lote B)

Cubre los tres criterios de DAM-466: `pnpm audit` full/prod 0, OSV limpio, majors diferidos evaluados uno a uno y Docker con digests estables verificados bajo ADR-0004. **No** cubre commit (H3) ni cierre de la issue en `Done`.

## Pendientes (id, severidad, acción)

- **H2 (verificado por orden humana)**: bump de digests aprobado y verificado; PASA documentado arriba.
- **H3 (puerta humana)**: presentar grupos de commit y esperar `confirmo commit`; sin push.
- **Cierre de issue**: pasar DAM-466 a `Review` con criterios marcados `[x]`; `Done` solo tras H3 y verificación final.
