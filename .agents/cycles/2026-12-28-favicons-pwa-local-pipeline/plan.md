# Plan — DAM-465: pipeline local de favicons, PWA y optimización (ronda 1/3 · pendiente H1)

## Intención

Sustituir la dependencia de funciones/aliases de ImageMagick en `~/.zshrc` por una CLI local propia dentro del repo, reutilizando Sharp 0.35.6 ya presente en el workspace, con los 7 comandos de compat (`to-favicon`, `make-pwa-icons`, `optimize`, `webp-all`, `towebp`, `tojpeg`, `topng`), validación de entrada, salida predecible y tests automatizados. Sin tocar servidor, Docker ni el dotfile del usuario.

## Dentro / fuera

- Dentro: núcleo + entrypoint CLI, generación de favicons y PWA (192/512 + maskable), optimización y conversión webp/jpeg/png con `strip` por defecto, tests, documentación.
- Fuera: Express/API/Docker/frontend, editar `~/.zshrc`, dependencias nuevas, DAM-466/604/613, commit y push.

## Enfoque

Un único módulo ESM `scripts/imagePipeline.js` exporta `runCommand(args, deps)` y funciones puras de transformación; cuando se invoca directamente (`node scripts/imagePipeline.js <cmd> ...`) imprime resultados y devuelve código de salida 0/1/2. Resuelve `sharp` desde `backend/package.json` con `createRequire` (sin añadir dependencias ni cambiar el catálogo). Escribe `favicon.ico` con un contenedor ICO PNG de 32×32 (~20 líneas) porque Sharp 0.35.6 no expone encoder ICO (`format keys` verificados: sin `ico`). Un lote único ≤5 ficheros y ~400 líneas.

## Enfoques considerados

- **Elegido — Sharp del workspace + ICO PNG-in-ICO**: cero dependencias nuevas, multiplataforma, testeable con buffers en memoria y sin binario externo. Trade-off: parámetros de compresión/color no son byte-idénticos a ImageMagick 7 (se preservan dimensiones, strip, quality y semántica visible).
- **Descartado — wrapper CLI sobre `magick`**: fidelidad byte a byte con `~/.zshrc`, pero acopla a ImageMagick 7 instalado a mano, complica tests y contradice el objetivo «CLI propia».

## Glosario

- Compat: mismos nombres de comando, directorio de salida y contrato de entrada/salida que `~/.zshrc:229-315`, sin modificar el dotfile.
- Origen / destino: fichero de entrada / directorio por defecto (`favicons/`, `pwa-icons/`, `webp/`) o `<name>_opt.<ext>`.
- Maskable: icono PWA centrado sobre lienzo completo con fondo transparente (`~/.zshrc:312-314`), no `resize` plano.

## Ficheros: crear / modificar / eliminar (con firmas)

- Crear `scripts/imagePipeline.js` — `export async function runCommand(args, io = {})`, `export async function generateFavicons(...)`, `export async function generatePwaIcons(...)`, `export async function optimizeImage(...)`, `export async function convertImage(...)`, `export async function convertAllToWebp(...)`, `export function buildFaviconSnippet(...)`, `export function encodePngAsIco(pngBuffer, size)`; entrada CLI con `process.argv`.
- Crear `src/__tests__/utils/imagePipeline.test.ts` — tests Vitest con fixtures PNG generadas por Sharp en memoria (happy + error + bordes).
- Crear `docs/IMAGE-PIPELINE.md` — tabla de compatibilidad, ejemplos, criterios de salida y notas de ICO/alpha.
- Modificar `docs/INDEX.md` — enlace a la nueva guía.
- Modificar `.agents/context/history.md` — entrada de cierre (T-doc).

## Tareas T1..Tn + evidencia exigible

- **T1 (RED)**: test de `runCommand` sobre `to-favicon`, `make-pwa-icons`, `optimize`, `webp-all`, `towebp`, `tojpeg`, `topng` + casos de error y borde → `pnpm vitest run src/__tests__/utils/imagePipeline.test.ts` exit 1 por símbolo ausente.
- **T2 (GREEN)**: implementar `scripts/imagePipeline.js` (validación de origen, `strip` por defecto, quality 85/82 y `webp:method=6`, `4:2:0`/interlace/sRGB en jpeg, `png:compression-level=9`, ICO PNG-in-ICO, snippet HTML, `<32px` extent / `<64px` sin iconos grandes, SVG copiado, `webp-all` sin coincidencias) → mismo comando exit 0.
- **T3 (CLI)**: entrypoint directo y códigos de salida (0 ok, 1 error de entrada, 2 comando desconocido) → `node scripts/imagePipeline.js --help` exit 0 y `node scripts/imagePipeline.js to-favicon /inexistente` exit 1 con mensaje y sin crear `favicons/`.
- **T4 (T-doc)**: `docs/IMAGE-PIPELINE.md` + `docs/INDEX.md` + `.agents/context/history.md` → `grep -n` de la ruta y comandos; `pnpm format:check` exit 0 sobre ficheros tocados.
- **T5 (gates)**: `pnpm type-check`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm build` → todos exit 0; humo real en directorio temporal `$TMPDIR` con origen sintético verificando dimensiones con `sharp().metadata()` y `file`/cabecera ICO.

## Tareas T-edge (premortem / devil's advocate)

- **E1 — ICO**: Sharp sin encoder ICO confirmado (`sharp 0.35.6`, `format keys` sin `ico`); ICO PNG válido solo para ≥256 px o <=256 permite PNG comprimido (Vista+), 32×32 cabe. Re-ejecución: verificar cabecera `00 00 01 00` + entrada PNG y abrir con `magick identify` en el humo; mitigación: si `magick identify` rechaza el ICO, añadir fallback a `magick` documentado.
- **E2 — SVG**: `to-favicon` con `.svg` copia `favicon.svg` y rasteriza vía Sharp (librsvg); comprobar que `apple-touch-icon.png` con fondo blanco no pierde transparencia del SVG. Re-ejecución con SVG sintético en T5.
- **E3 — no sobreescribir origen**: `optimize` y `towebp/tojpeg/topng` con el mismo fichero como entrada/salida no deben truncar el origen; escribir a temporal y `rename` al terminar. Re-ejecución: test con fixture y comparación de bytes del original.
- **E4 — compatibilidad de extensiones / rutas**: `webp-all` con mayúsculas `.JPG`/`.PNG` y sin coincidencias; `runCommand` nunca usa interpolación de shell (`execFile`/API Sharp), sin inyección de rutas. Re-ejecución: `test.each` en T1.

## Docs a actualizar

- `docs/IMAGE-PIPELINE.md` (nueva), `docs/INDEX.md` (índice) y `.agents/context/history.md` (registro de cierre), dentro de T4; sincronizados en el mismo diff que el código.

## Riesgos

- Paridad no byte-idéntica con ImageMagick 7 en perfiles de color/compresión: L3×I2=6 — mitigado documentando la semántica garantizada (dimensiones, strip, quality, fondo) frente a la diferencia de encoder.
- Resolución de `sharp` desde `backend/` en un script de raíz: L2×I3=6 — mitigado con `createRequire` anclado a `backend/package.json` y verificado en T2/T5.
- Generación de `favicon.ico` sin librería: L3×I3=9 — mitigado en E1 con verificación real del binario ICO.

## Rollback

Reversible por `git checkout -- <ficheros>` y `git clean` sobre los ficheros nuevos del lote; sin BD, migraciones ni efectos externos. La rama `feature/favicons-pwa-local-pipeline` puede descartarse sin tocar `develop`.

## Puerta H1

Aprobada por el humano el 2026-12-28 («APROBADO, ejecuta el plan»); build ejecutado con TDD.

## Ejecución (build completado, 2026-12-28)

- T1 RED: `pnpm vitest run src/__tests__/utils/imagePipeline.test.ts` exit 1 (`Failed to resolve import "../../../scripts/imagePipeline.js"` — símbolo ausente). Nota: el test se creó inicialmente como `.test.mjs`, pero `vite.config.ts` fija `include: src/__tests__/**/*.test.ts`; se renombró a `.test.ts` y se añadió `scripts/imagePipeline.d.ts` para que `tsc --noEmit` resuelva los tipos sin activar `allowJs`.
- T2 GREEN: `scripts/imagePipeline.js` + `scripts/imagePipeline.d.ts`; suite filtrada exit 0 (12/12 tras añadir el caso E3 de no-sobrescritura).
- T3 CLI: `--help` exit 0, comando desconocido exit 2, origen inexistente exit 1; humo real en `$TMPDIR` con `magick identify` confirmando `favicon.ico PNG 32x32`, `apple-touch-icon.png 180x180`, `icon-maskable-512.png 512x512`.
- T4 T-doc: `docs/IMAGE_PIPELINE.md` (Inicialmente `IMAGE-PIPELINE.md`, renombrado a `IMAGE_PIPELINE.md` para cumplir `lint-filenames`: `kebabcase | screamingsnakecase`), `docs/INDEX.md`, `.agents/context/history.md`.
- T5 gates: `pnpm type-check` 0 · `pnpm lint` 0 · `pnpm format:check` 0 · `pnpm build` 0 · `pnpm test` 0 (23/23 ficheros, 173/173 tests) tras la enmienda H-pre autorizada (4 carriers `2.3.0 → 2.3.1` en `README.md`, `docker-compose.prod.yml` ×2 y `.agents/project_manifest.yaml`).
- Reviewer re-review (`review.md`): **PASA**. Pendiente H3 (commit) antes de `Done`.
