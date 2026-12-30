# Plan — Remove local image pipeline CLI

> APROBADO — H1 approval recorded from the user's explicit instruction on 2026-12-30 ("quita su implementacion").

## Steps
1. Delete `scripts/imagePipeline.js`, `scripts/imagePipeline.d.ts`, `src/__tests__/utils/imagePipeline.test.ts`, `docs/IMAGE_PIPELINE.md`.
2. Remove the `Local Image Pipeline` row from `docs/INDEX.md`; replace the 2.4.0 highlight with a short post-release removal note in `docs/RELEASE_NOTES.md`.
3. Append a record to `.agents/HISTORY.md` (compact to three records) without rewriting closed cycle acts.
4. Verify `agents-structure check .`, `pnpm qa`, `pnpm build`, `gitleaks detect`, and a repo-wide search for live references.
5. Rebuild production Docker images and refresh `imagetransformer-2.4.0-images.tar` with manifest/integrity checks and image smoke.
6. Write `review.md` with `PASA`; present commit as copy-paste block (no auto-commit).

## Verification
- 0 live references outside historical `.agents/` acts.
- `pnpm qa` (type-check + lint + format:check + test) and `pnpm build` exit 0.
- Tar `index.json` digests equal local `image-transformer-{backend,frontend}:2.4.0` IDs.
