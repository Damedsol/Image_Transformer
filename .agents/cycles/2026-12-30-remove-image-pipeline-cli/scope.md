# Scope — Remove local image pipeline CLI

## Request
"El cli realmente no tiene utilidad aqui al ser una app web, quita su implementacion" (2026-12-30).

## Focus
Retire the local Sharp-based favicon/PWA/conversion CLI added in 2.4.0 (`142a4e2`) and all live references.

## In
- `scripts/imagePipeline.js`, `scripts/imagePipeline.d.ts`
- `src/__tests__/utils/imagePipeline.test.ts`
- `docs/IMAGE_PIPELINE.md`
- Live docs: `docs/INDEX.md`, `docs/RELEASE_NOTES.md`
- `.agents/HISTORY.md` record
- Rebuild Docker images and refresh the root tar bundle

## Out
- Web app behavior, backend Sharp conversion API, committed `public/` favicon and OG assets
- Closed cycle acts and ADRs (historical record, immutable)
- Version bump, git tag, remote deploy

## Edge cases
- `sharp` stays a backend runtime dependency; do not remove it.
- `lint-filenames`, `versionConsistency` and `license-consistency` guards must stay green.
