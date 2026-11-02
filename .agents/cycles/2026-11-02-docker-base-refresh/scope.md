# Scope — Docker base image refresh (latest stable)

- **Petición:** "Actualiza tambien las imagenes de docker a las ultimas versiones estables de las imagenes"
- **Fecha:** 2026-11-02
- **Ciclo:** `.agents/cycles/2026-11-02-docker-base-refresh/`

## Foco

- `Dockerfile` (frontend): `node:24-alpine@sha256:50c8…` (base/builder) + `nginxinc/nginx-unprivileged:stable-alpine@sha256:4427…` (production).
- `backend/Dockerfile`: `node:24-alpine@sha256:50c8…` (base/production).
- Resolver digests estables actuales contra el registry; verificar antes de fijar.

## Dentro de alcance

- Refresh de digests dentro de la misma línea estable (node **24**-alpine, nginx stable-alpine). "Estables" = sin saltos de major (node 25, nginx mainline quedan fuera).
- Pin `pnpm@11.15.0` en ambos Dockerfiles: comprobar último 11.x y alinear solo si es estable y cumple `engines pnpm>=11`.
- Verificación ADR-0004 por digest: build + `nginx -t` como no-root + boot test (backend `/api/formats`, frontend servido en 8080).

## Fuera de alcance

- Saltos de major (node 25, nginxinc mainline, pnpm 12/13).
- Cambios de stages, usuarios, puertos, volúmenes, compose files.
- Push de imágenes, releases, tags, commits sin confirmación.

## Riesgos visibles

- Un digest nuevo puede traer cambios (alpine minor, nginx stable patch, node 24.x minor): exige build real + boot, no solo green CI.
- `USER node` + root-owned paths: cualquier cambio de layout del base rompería el prod backend (lección 2026-09-10).
- Red: los digests se verifican contra registry (docker manifest inspect / fetch); si no hay red al registry, el ciclo se bloquea con informe.

## Sinónimos de dominio

- "Imagen estable" = misma línea major, último digest publicado; "refrescar" = mover solo el digest (sin cambiar stage ni tag).
