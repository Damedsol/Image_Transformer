# Plan — Docker base image refresh (stable lines)

- **Ciclo:** `.agents/cycles/2026-11-02-docker-base-refresh/`
- **Estado:** APROBADO (ronda 1/3)
- **Fecha:** 2026-11-02

## Intención

Mover digests a estable actual sin saltos de major + fijar herramientas internas
(pnpm, tsx global) a última versión verificada de su línea.

## Vocabulario

- *stable line* = mismo tag major; *digest move* = solo hash; *internal tool* = pnpm/tsx instalados en el Dockerfile.

## Verificación previa (query, Hub + runtime)

- node:24-alpine@4eefa1bf = v24.22.2 Krypton LTS (`docker run node --version`).
- stable-alpine@e2a8fca8 = nginx 1.30.6 (`docker run nginx -v`).
- pnpm 11.28.10 = último 11.x (npm registry, 2026-10-30); 12.16.1 diferido (major).
- tsx 4.23.15 = último 4.x = pin del backend (alineado).

## Diseño

- `Dockerfile`: node digest → 4eefa1bf; nginx digest → e2a8fca8; pnpm 11.15.0 → 11.28.10.
- `backend/Dockerfile`: node digest → 4eefa1bf; pnpm → 11.28.10; `npm install -g tsx` → `tsx@4.23.15` (estaba sin pin).
- Sin cambios de stages/usuarios/puertos/compose.

## Tareas con evidencia

- T1 edits (4 líneas + 1 pin). T2 `docker build` prod ambos, exit 0. T3 `nginx -t` no-root exit 0. T4 boot: backend `/api/formats` 200, frontend 8080. T5 reviewer.
