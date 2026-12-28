# Review — DAM-465: pipeline local de favicons, PWA y optimización

## Tareas → evidencia (comando + exit)

| Tarea | Comando + exit | Estado |
| :--- | :--- | :--- |
| T1 RED | `pnpm vitest run src/__tests__/utils/imagePipeline.test.ts` → exit 1 (`Failed to resolve import "../../../scripts/imagePipeline.js"`) | ✅ letal (símbolo ausente) |
| T2 GREEN | `pnpm vitest run src/__tests__/utils/imagePipeline.test.ts` → exit 0, 12/12 | ✅ |
| T3 CLI | `node scripts/imagePipeline.js --help` → 0 · `nope` → 2 · `to-favicon /inexistente` → 1 · humo en `$TMPDIR` + `magick identify` (`favicon.ico PNG 32x32`, `icon-maskable-512.png 512x512`, `src_opt.png 128x128`) | ✅ |
| T4 T-doc | `grep -n IMAGE_PIPELINE.md docs/INDEX.md` → línea 14 · `pnpm lint` → 0 (`lint-filenames` incluido) | ✅ |
| T5 gates | `pnpm type-check` 0 · `pnpm lint` 0 · `pnpm format:check` 0 · `pnpm build` 0 · `pnpm test` **0** (23/23 ficheros, 173/173 tests) | ✅ |

Letalidad de tests: el RED histórico (T1) demuestra que la suite falla cuando falta el seam; E1 (`encodePngAsIco` >256), E3 (rechazo de sobreescritura in-place) y E4 (`webp-all` vacío + `test.each` de formatos) fijan comportamiento observable verificado con el runner.

## Tests: KEEP / REMOVE (con motivo)

- KEEP `src/__tests__/utils/imagePipeline.test.ts` (12 tests): cubre 7 comandos compat, ICO, dimensiones, strip, SVG, casos `<32`/`<64`, `webp-all` con extendidas y vacío, errores de entrada y códigos de salida; 0 REMOVE.
- KEEP `backend/src/__tests__/versionConsistency.test.ts`: fallo ajeno al diff, anterior a la rama (ver Hallazgos).

## Hallazgos (severidad, fichero, línea)

- ~~**H-pre (bloqueante de `pnpm test`, preexistente en `develop@5a5fa90`)**: `backend/src/__tests__/versionConsistency.test.ts:98` reportaba 4 carriers desalineados con `package.json:4` (`2.3.1`): `README.md:4` (`2.3.0`), `docker-compose.prod.yml` ×2 (`2.3.0`), `.agents/project_manifest.yaml` (`2.3.0`). **Resuelto por orden humana (H2)**: los 4 carriers alineados a `2.3.1`; `pnpm test` 0, 23/23 ficheros y 173/173 tests.

## Batería adversarial (H-n → comando + salida → fix esperado)

| Caso | Comando + salida | Resultado |
| :--- | :--- | :--- |
| Ruta con espacios y unicode | `to-favicon "$TMPDIR/space name üñí.png" --out "out dir"` → exit 0, snippet + 4 ficheros | ✅ sin interpolación de shell |
| Entrada corrupta | `make-pwa-icons corrupt.png --out corrupt-out` → exit 1, `Input file contains unsupported image format`, `corrupt-out` no creado | ✅ fail-closed |
| `--out` sin valor | `to-favicon src --out` → exit 1, `--out requires a directory` | ✅ |
| Origen SVG <64 px | `to-favicon small.svg` → exit 0, `favicon.svg` + snippet sin `apple-touch-icon` | ✅ coherente con `<64` |
| Sobreescritura in-place | `optimize src src` y `topng src src` → exit 1, bytes del origen intactos | ✅ E3 |

Sin H-n nuevos derivados del diff.

## Alcance

Árbol (`git status --porcelain`): `scripts/imagePipeline.js`, `scripts/imagePipeline.d.ts`, `src/__tests__/utils/imagePipeline.test.ts`, `docs/IMAGE_PIPELINE.md`, `docs/INDEX.md`, `.agents/context/history.md`, `.agents/cycles/2026-12-28-favicons-pwa-local-pipeline/`, más la enmienda H-pre autorizada: `README.md`, `docker-compose.prod.yml`, `.agents/project_manifest.yaml` (4 carriers `2.3.0 → 2.3.1`). `git diff --stat` sobre trackeados: 5 ficheros / 11 inserciones / 4 borrados; el resto son ficheros nuevos sin trackear. Desviaciones documentadas de `plan.md`: extensión `.test.ts` (impuesta por `vite.config.ts`) + `.d.ts`, y nombre `IMAGE_PIPELINE.md` (impuesto por `lint-filenames`).

## Veredicto: PASA (re-review tras H-pre)

Todos los gates bloqueantes en verde y batería adversarial sin hallazgos: `pnpm type-check` 0 · `pnpm lint` 0 · `pnpm format:check` 0 · `pnpm test` 0 (23/23, 173/173) · `pnpm build` 0. Cubre el acta y el código de DAM-465 más la alineación de versión ordenada por H2; **no** cubre commit (H3) ni cierre de la issue en `Done`.

## Pendientes (id, severidad, acción)

- **H2 (verificado)**: el humano ordenó corregir H-pre y repetir review; resultado PASA documentado arriba.
- **H3 (puerta humana)**: presentar grupos de commit semánticos y esperar `confirmo commit` antes de commitear; sin push.
- **Cierre de issue**: pasar DAM-465 a `Review` con criterios marcados `[x]`; `Done` solo tras H3 y verificación final.
