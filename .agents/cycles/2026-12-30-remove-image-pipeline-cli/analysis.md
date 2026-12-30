# Analysis — Remove local image pipeline CLI

## Facts
- Commit `142a4e2` (2026-12-28, Linear DAM-465) added a local CLI for generating favicons/PWA icons and optimizing/converting images, with 12 Vitest tests and `docs/IMAGE_PIPELINE.md`.
- The project is a web application; image conversion is served by the backend API (`/api/convert`, `backend/src/controllers/imageController.ts`), not by a developer CLI.
- `package.json` has no script pointing at `scripts/imagePipeline.js`; the CLI was invoked directly with `node scripts/imagePipeline.js ...`.
- `sharp` is used by `backend/src/utils/imageProcessor.ts` and must remain.
- Search across the repo finds live references only in `docs/INDEX.md:14`, `docs/RELEASE_NOTES.md:7`, `docs/IMAGE_PIPELINE.md`, and the script/test pair. Closed cycle records under `.agents/cycles/2026-12-28-favicons-pwa-local-pipeline/` and `.agents/HISTORY.md` mention it as history.

## Alternatives
1. **Full removal (chosen)**: delete script, typings, tests and live docs; keep closed cycle acts as history and note the post-release removal.
2. **Keep CLI as devDependency tool**: rejected by explicit user instruction; no utility for a web app.
3. **Rewrite as backend feature**: rejected; backend already converts uploaded images.

## Risks
- Accidentally removing `public/` favicon/PWA assets or OG images that the SPA needs: excluded from scope.
- Leaving dead links in `docs/INDEX.md` or misleading 2.4.0 release notes: handled by updating both.
- Breaking `format:check` / `lint-filenames` / `versionConsistency`: verified by `pnpm qa` after deletion.
- Stale deployed tar containing the removed CLI: rebuild images and refresh `imagetransformer-2.4.0-images.tar`.

## Acceptance criteria
- No `imagePipeline` / `IMAGE_PIPELINE` references outside historical `.agents/` cycle acts.
- `pnpm qa` and `pnpm build` exit 0; `agents-structure check .` exits 0.
- Docker images rebuilt and tar `manifest.json` matches local image IDs; smoke passes.
