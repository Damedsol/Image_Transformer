# Plan — DAM-466: Actualizar dependencias y seguridad (ronda 1/3 · pendiente H1)

## Intención

Cerrar las 4 advisories vivas (1 en producción vía `archiver`) y llevar `pnpm audit` full + `--prod` y OSV full-tree a 0, aplicando un refresh within-major permitido por la cuarentena de 2 días, evaluando los majors diferidos uno a uno y verificando digests Docker y Dependabot. Sin funcionalidad nueva ni `pnpm up -r`.

## Dentro / fuera

- Dentro: overrides/pins + regeneración de lock, verificación OSV, evaluación documentada de majors diferidos, verificación de digests Docker, gates y smoke.
- Fuera: majors sin autorización explícita, funcionalidad de imagen/API/Docker, DAM-604 (Volta), DAM-613 (hooks/CI), push, `git flow finish`, commit sin H3.

## Enfoque

Dos lotes con gates propios. **Lote A (npm, ≤5 ficheros)**: subir floors/pines de los 4 parches de seguridad y los within-major elegibles, moviendo siempre pin + override espejo + floor juntos (ADR-0007), regenerar el lock con `pnpm install --no-frozen-lockfile` y verificar `pnpm why` (versiones únicas) antes de auditar. **Lote B (Docker, condicional)**: solo si la comprobación de digests detecta una versión base obsoleta y el humano aprueba el bump; exige ADR-0004 (build de ambas imágenes + `nginx -t` no-root + boot). OSV se ejecuta contra `https://api.osv.dev/v1/querybatch` con un script efímero en `$TMPDIR` sobre las 472 entradas resueltas del lock (API verificada el 2026-12-28: devuelve los 4 GHSA actuales), sin añadir dependencias.

## Enfoques considerados

- **Elegido — overrides de piso + refresh within-major acotado**: `minimatch >=11.0.10` (desbloquea el override exacto `11.0.8`), `es-toolkit >=1.53.1`, `parse5 >=8.1.1`, `semver >=7.8.6`; dentro de cuarentena: `express-rate-limit 8.7.6`, `globals 17.15.1`, `tsx 4.23.16`, `vite 8.4.6`, `oxlint 1.99.0`. Trade-off: más entradas en `overrides`, pero resultado determinista y compatible con `lowest-direct`.
- **Descartado — `pnpm up -r`**: prohibido por ADR-0005 (reescribe `catalog:` e inlinea versiones) y rompe el guard `dependencyConfig`.

## Glosario

- Quarantine = `minimumReleaseAge: 2880` minutos; floor = mínimo del override; pin = versión exacta; mirror = override que refleja un pin; re-resolve = `pnpm install --no-frozen-lockfile`; deferred major = salto de major evaluado y pospuesto.

## Ficheros: crear / modificar / eliminar (con firmas)

Lote A:
- Modificar `pnpm-workspace.yaml` — `catalog:` (`globals`, `vite`, `oxlint`) y `overrides:` (`minimatch >=11.0.10`, nuevos floors `es-toolkit >=1.53.1`, `parse5 >=8.1.1`, `semver >=7.8.6`, espejos `express-rate-limit >=8.7.6`, `vite >=8.4.6`; Biome se mantiene en `2.5.14` exacto).
- Modificar `backend/package.json` — `express-rate-limit 8.7.6`, `tsx 4.23.16`.
- Modificar `backend/Dockerfile:16` — `tsx@4.23.16` (alinear el pin global del stage dev con el manifiesto).
- Regenerar `pnpm-lock.yaml` (solo vía `pnpm install --no-frozen-lockfile`).
- Modificar `.agents/context/history.md` — entrada del ciclo (T-doc).

Lote B (condicional, solo con evidencia de digest obsoleto + aprobación): `Dockerfile`, `backend/Dockerfile`. Sin eliminaciones.

## Tareas T1..Tn + evidencia exigible

- **T1 (línea base y guard)**: `pnpm audit` → exit 1 (4 advisories / 472 deps) y `--prod` → exit 1 (1 low / 178 deps); `pnpm vitest run backend/src/__tests__/dependencyConfig.test.ts` → 11/11 exit 0; `pnpm exec node -e "console.log(Date.now())"` y fechas de publicación de los parches ya verificadas en registro (`es-toolkit 1.53.1` 59.2 días, `parse5 8.1.1` 50.9, `semver 7.8.6` 56.1, `minimatch 11.0.10` 28.0; within-major 4.6–18.4 días → todos fuera de cuarentena).
- **T2 (Lote A edits)**: aplicar pins/floors; verificar `grep -c catalog:` (10+3 intactos) y que ningún override espejo quede por debajo del pin (`dependencyConfig` lo guarda).
- **T3 (re-resolve)**: `pnpm install --no-frozen-lockfile` → exit 0; `pnpm why minimatch es-toolkit parse5 semver express-rate-limit vite tsx oxlint globals` → versión única por paquete y `>=` a los parches.
- **T4 (audits + OSV)**: `pnpm audit` → exit 0 (0/472) y `pnpm audit --prod` → exit 0 (0/178); OSV `querybatch` sobre las 472 dependencias del lock → 0 hallazgos, evidencia en `.agents/cycles/2026-12-28-dependency-security-update/evidence/{audit-full,audit-prod,osv-post}.json`.
- **T5 (majors + Docker + Dependabot)**: tabla de los 10 majors diferidos con decisión registrada en `plan.md`/`history.md` (todos diferidos salvo orden explícita); comprobar digests de `node:24-alpine@sha256:4eef…` y `nginxinc/nginx-unprivileged:stable-alpine@sha256:e2a8…` contra el registro; `.github/dependabot.yml` sin cambios y `dependencyConfig` 11/11.
- **T6 (gates + smoke)**: `pnpm type-check`, `pnpm lint`, `pnpm format:check`, `pnpm test` (23/23, 173/173), `pnpm build` → todos exit 0; humo en puerto libre `:3199` con `GET /api/formats` 200 y `POST /api/convert` 200 → JSON con `zipUrl`, servidor apagado al terminar.

## Tareas T-edge (premortem / devil's advocate)

- **E1 — cuarentena**: los parches llevan ≥28 días en el registro, pero `pnpm install` aplica `minimumReleaseAge` sobre la versión resuelta final; si rechaza alguna, registrar el error exacto y no saltarse la ventana. Re-ejecución: T3.
- **E2 — `lowest-direct`**: mover solo `catalog:` no re-resuelve (ADR-0007) → T2 mueve floors espejo y T3 verifica con `pnpm why`, no con el diff.
- **E3 — Biome 2.6**: el ciclo 2026-12-04 rompió `format:check` con `2.6.9` (`$schema 2.4.15` + churn md/yaml) → retener override exacto `2.5.14`; si `format:check` falla por tooling, revertir el bump sin reformatear el repo.
- **E4 — OSV full-tree**: API `querybatch` verificada para los 4 GHSA; si devuelve 429/timeout, reintento único con backoff y marca `Unknown` (nunca «OSV limpio» sin evidencia).
- **E5 — cadena `archiver→minimatch` en prod**: `minimatch >=11.0.10` debe mantener funcional el ZIP de `/api/convert`; T6 ejercita la ruta real con `POST /api/convert`.
- **E6 — Docker**: cualquier cambio de digest o del pin global `tsx@4.23.16` en `backend/Dockerfile` exige ADR-0004 (build + `nginx -t` no-root + boot); si el host no puede construir imágenes, marcar el gate de contenedor `Unknown` y no prometer verificación.

## Docs a actualizar

- `.agents/context/history.md` (T-doc, dentro del Lote A): decisión de majors diferidos, nuevos floors y resultado de auditorías.

## Riesgos

- Override de `parse5 >=8.1.1` o `es-toolkit >=1.53.1` con padres `jsdom`/`@commitlint` sin soporte: L3×I3=9 → mitigado por suite completa + build (T6).
- `minimatch >=11.0.10` en la ruta de ZIP de producción: L3×I3=9 → mitigado por humo `POST /api/convert` (E5).
- Bump de digest Docker sin verificación ADR-0004: L2×I4=8 → Lote B condicional.
- OSV full-tree incompleto por paginación/límite de `querybatch`: L2×I2=4 → reintento único y `Unknown` explícito.

## Rollback

Reversible por `git checkout -- pnpm-workspace.yaml backend/package.json backend/Dockerfile pnpm-lock.yaml .agents/context/history.md` y `pnpm install --frozen-lockfile`; sin BD, migraciones ni efectos externos. Lote B se revierte por `git checkout -- Dockerfile backend/Dockerfile`. Sin push ni merge.

## Puerta H1

Aprobada por el humano el 2026-12-28 («APROBADO, ejecuta el plan»); Lote A y Lote B ejecutados y verificados.

## Ejecución — Lote A (2026-12-28)

- T2/T3: `pnpm-workspace.yaml` + `backend/package.json` + `backend/Dockerfile:16` (`tsx@4.23.16`); `pnpm install --no-frozen-lockfile` exit 0 (Packages: +25 −50). `pnpm why minimatch` → `11.0.27` única; `pnpm-lock.yaml` versiones únicas: `es-toolkit 1.54.0`, `parse5 8.1.1`, `semver 7.8.6`, `express-rate-limit 8.7.6`, `vite 8.4.6`, `tsx 4.23.16`, `oxlint 1.99.0`, `globals 17.15.1`, `@biomejs/biome 2.5.14`.
- RED/GREEN del guard: `dependencyConfig.test.ts` falló en «covers all backend runtime pins that have a mirroring override» (`express-rate-limit` añadido al conjunto de espejos); se actualizó la expectativa a `["express-rate-limit","multer","sharp","zod"]` y el guard volvió a 11/11.
- T4: `pnpm audit` 0/471 y `--prod` 0/178; OSV `querybatch` sobre 471 paquetes resueltos del lock → 0 hallazgos. Evidencia en `evidence/{audit-full,audit-prod,osv-post}.json`.
- T5 · majors diferidos (evaluados uno a uno, **todos diferidos** sin actualización a ciegas): `archiver 8`, `dotenv 18`, `helmet 9`, `jsdom 31`, `lint-staged 17`, `typescript 7`, `vitest 5`, `@vitest/ui 5`, `@types/node 26`, `@types/archiver 8`. Motivo común: salto de major con breaking changes fuera de mantenimiento de seguridad; `biome 2.6.12` retenido por P1 de 2026-12-04.
- T5 · Docker digests (registry Docker Hub, 2026-12-28): pinned `node:24-alpine@sha256:4eef…` vs live `sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f` (`24-alpine`, base `alpine:3.25`, creado 2026-12-16); pinned `nginxinc/nginx-unprivileged:stable-alpine@sha256:e2a8…` vs live `sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03` (`1.30.6-alpine`, creado 2026-10-19). `.github/dependabot.yml` intacto, `dependencyConfig` 11/11.
- T6 gates: `pnpm type-check` 0 · `pnpm lint` 0 · `pnpm format:check` 0 · `pnpm test` 0 (23/23, 173/173) · `pnpm build` 0 · humo :3199 `GET /api/formats` 200 + `POST /api/convert` 200 → `zipUrl` + `GET zipUrl` 200 (`Zip archive data`, cadena `archiver→glob→minimatch` ejercitada), servidor apagado.
- **Lote B — ejecutado y verificado (aprobación humana 2026-12-28)**: `Dockerfile:1,36` y `backend/Dockerfile:1` actualizados a `node:24-alpine@sha256:deb5d667…` y `nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4…`. ADR-0004: build de ambas imágenes prod (`imagetransformer-frontend:dam466`, `imagetransformer-backend:dam466`) exit 0; `nginx -t` como uid `101(nginx)` sobre red compartida con upstream `image-transformer-backend` exit 0; boot: SPA `200`, `/api/formats` vía proxy `200`; `whoami=node` en backend, `id -un=nginx` en frontend. Contenedores y red efímeros eliminados.

