# Scope — DAM-465: pipeline local de favicons, PWA y optimización

## Petición (literal del humano)

«Revisa las tareas de este proyecto en linear y ataca a la que siga, creando una rama y marcando la tarea acorde al flujo»

Lectura aplicada: «la que siga» = **DAM-465** (In Progress, Cycle 6, due 2027-01-04, 3 pts), no el primer `Todo`. Criterio: cadena de dependencias y WIP=1 del proyecto `Image Transformer` (P-DAM-64) — DAM-465 es el eslabón activo y bloquea a DAM-466 (`blockedBy: DAM-465`), que no puede abrirse mientras DAM-465 esté `In Progress`. Las otras `Todo` del mismo ciclo (DAM-604 Volta, due 2027-01-04; DAM-613 hooks/CI, due 2027-03-29) quedan detrás para no violar WIP=1 ni invertir la cadena.

## Foco (evidencia: ficheros, símbolos, cifras)

- Linear proyecto `Image Transformer` (`8b7037f1-0333-4d5d-ad1a-8a9b26c860eb`, estado `🛡️ Active`, `targetDate: 2027-03-29`): 12 issues, 7 Done, 1 In Progress (DAM-465), 4 Todo (DAM-466, DAM-604, DAM-613, ninguna asignada) @2026-12-28.
- DAM-465 (`c763a83d-9498-4252-9df0-6077fce4d7ec`, `In Progress`, `updatedAt: 2026-12-28T11:20:24Z`, sin comentarios ni asignatario, sin rama ni código en el repo): absorbe el proyecto cancelado `My Image` (`40636dc4-…`, `trashed: true`) como feature local. Criterios: favicons + PWA 192/512 y maskable desde un origen · optimiza y convierte a webp con `strip` por defecto · misma UX de comandos que las funciones absorbidas.
- Contrato de origen en `~/.zshrc:229-315` @2026-12-28: aliases `towebp` (quality 85, `webp:method=6`, `-strip`), `tojpeg` (quality 82, `4:2:0`, `-strip`, `-interlace Plane`, `sRGB`), `topng` (`-strip`, `png:compression-level=9`); funciones `to-favicon` (`favicons/`, hijo `[0]`, `<32px` → `-extent 32x32`, `>=64px` → `apple-touch-icon.png` 180 con fondo blanco, `icon-192.png`, `favicon.svg` si origen SVG, snippet HTML), `optimize` (`<name>_opt.<ext>`, `-strip -quality 82`), `webp-all` (`*.{jpg,jpeg,png,JPG,JPEG,PNG}` → `webp/`), `make-pwa-icons` (`pwa-icons/`: favicon 32, apple-touch 180, icon 192/512, icon-maskable 192/512).
- Repo en `develop@5a5fa90`, árbol limpio, rama previa heredada `feat/update-dependencies-and-security` sin commits propios respecto a `develop`. `git flow` 1.12.3 disponible.
- Motor existente: `backend/src/utils/imageProcessor.ts:1-520` usa Sharp 0.35.6 (`backend/package.json:26`), no expone entrypoint CLI ni soporte ICO; `scripts/` solo contiene `lint-filenames.mjs`. `public/` trae favicons propios del sitio (no son el pipeline local).
- Gobernanza: `AGENTS.md` (nombres `kebab-case` en `scripts/`, `camelCase` en `src/utils/` y `backend/src/utils/`; Biome tabs/doble comilla; Oxlint correctness; Vitest jsdom con globals; sin `tsc`/lint/formatter automáticos salvo petición — aquí el usuario pide atacar la tarea, los gates se ejecutan en `build`/`reviewer`).
- Toolchain host: `node v26.15.1`, `pnpm 12.10.1`, `volta 2.0.2`, `magick` y `convert` presentes en `/usr/bin`; `require("sharp")` desde la raíz falla (`MODULE_NOT_FOUND`, resolución workspace).

## Dentro de alcance

- CLI local propia en este repo que exponga los 7 comandos de compat: `to-favicon`, `make-pwa-icons`, `optimize`, `webp-all`, `towebp`, `tojpeg`, `topng`, con validación de entrada y salida predecible.
- Generación de favicons, iconos PWA 192/512 y maskable, optimización y conversión webp/jpeg/png con `strip` por defecto.
- Documentación de uso y tests cubriendo happy + error + bordes de los comandos.
- Creación de rama `feature/*` desde `develop` con `git flow feature start` y marcaje de DAM-465 acorde al flujo (`In Progress` + asignatario).

## Fuera de alcance

- Procesado servidor, rutas Express, Docker, frontend ni cambios de API (`NO incluye` literal de la issue).
- Modificar `~/.zshrc` ni desinstalar las funciones del usuario: la CLI es compat, no reemplazo automático del dotfile.
- DAM-466, DAM-604, DAM-613, dependencias nuevas sin aprobación (G3/AGENTS.md), push, commit (H3) ni merge.

## Casos borde visibles (máx 3-5)

- Origen <32 px en `to-favicon`: el zshrc usa `-gravity center -extent 32x32` sobre fondo transparente en vez de `-resize`; reproducir el criterio o declarar la divergencia (`~/.zshrc:241-248`).
- Origen <64 px en `to-favicon`: no genera `apple-touch-icon.png` ni `icon-192.png` y el snippet HTML omite el `apple-touch-icon` (`~/.zshrc:250-259`, `287-291`).
- Entrada inexistente, directorio o imagen corrupta: salida no cero con mensaje claro y sin crear ficheros parciales en el directorio destino (`~/.zshrc:236-238`, `307-308`).
- `webp-all` sin coincidencias o con extendidas `.JPG`/`.PNG`: no debe fallar ni sobreescribir el origen (`~/.zshrc:297-304`).
- SVG como origen de favicon/PWA: copia literal de `favicon.svg` y rasterización dependiente del motor; `maskable` requiere área segura, no solo resize (`~/.zshrc:261-265`, `312-314`).

## Alternativas de encuadre descartadas

- Elegir DAM-604 (primer `Todo` por `dueDate`) como «la que siga»: descartado porque DAM-465 ya está `In Progress`, ocupa WIP=1 y bloquea a DAM-466; abrir un segundo `In Progress` rompe el flujo de `linear-issues`.
- Simplemente invocar `magick` desde un wrapper shell: descartado como diseño por defecto porque el proyecto ya trae Sharp y una CLI en Node da salida predecible y testeable; el motor concreto se fija en `plan` (H1), no en scope.

## Riesgos visibles (L×I)

- Sharp no codifica ICO: puede exigir contenedor ICO propio (PNG-in-ICO) o `magick` como apoyo → L3×I3=9.
- Divergencia sutil de parámetros entre ImageMagick y Sharp (perfil sRGB, `method=6`, interlace, compresión PNG) rompe «misma UX» → L3×I3=9.
- Sin pnmp/gate de dependencias: añadir librerías para CLI/ICO exigiría aprobación explícita → L2×I3=6.
- Índice `index-mcp` desactualizado (`indexed_at: 2026-12-09T20:08:38Z`, `stale: true`) con `search_code` 0/0 para `convert|sharp|pipeline` y `favicon|pwa|maskable|webp`: se usó `search_files`/`read_file` como fallback documentado → L1×I1=1.

## Desviación de carril (autorización explícita del humano)

- El humano pidió «creando una rama» durante `scope`: se crea `feature/favicons-pwa-local-pipeline` con `git flow feature start` en este turno (git-standards: la rama es decisión de build, aquí autorizada expresamente), sin escribir código de implementación hasta `plan` (H1).

## Sinónimos y vocabulario fijado

- Compat = mismos nombres de comando y contrato de entrada/salida que las funciones/aliases de `~/.zshrc` sección 8, sin tocar el dotfile.
- Origen = fichero de imagen de entrada; destino = directorio de salida por defecto (`favicons/`, `pwa-icons/`, `webp/` o `<name>_opt.<ext>`).
- Maskable = icono PWA centrado sobre fondo transparente en el lienzo completo (`~/.zshrc:312-314`), distinto del `resize` plano de `icon-<size>.png`.
