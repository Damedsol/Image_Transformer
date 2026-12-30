# Plan — 2026-12-28 favicons/PWA local pipeline

> Compactado por lane-scribe 2026-12-29 (decisions and SHAs in `.agents/HISTORY.md`; full original in git history).
> Historical approval: APROBADO (H1 already recorded in `.agents/HISTORY.md`; marker restored for the structure gate on 2026-12-30).

## Intention
Ship a zero-new-dependency local Node CLI replicating the 7 zshrc image commands with predictable input validation and output.

## Decisions
- Engine: existing workspace `sharp 0.35.6` + PNG-in-ICO writer (verified by `magick identify`); rejected `magick` shell wrapper as non-testable.
- Files: `scripts/imagePipeline.js` (+ `.d.ts`), 12 Vitest tests, `docs/IMAGE_PIPELINE.md`, `docs/INDEX.md`.
- H2 amendment: aligned 4 pre-existing version carriers `2.3.0 → 2.3.1` (`README.md`, `docker-compose.prod.yml` ×2, harness definition, now `.agents/PROJECT.md`).
- Re-review PASA: type-check/lint/format:check/build/test all 0 (23/23 suites, 173/173 tests). H3 confirmed: 3 commits (`142a4e2`, `d5ecaa6`, `fceaa73`) merged locally into `develop` via `git flow feature finish` (`af4ab8f`, no push).
