# Release Notes — 2.4.0

Released from `develop` via `git flow release finish` (annotated tag `V2.4.0`). No application API or image-processing behavior changed; this minor release consolidates the toolchain, security and developer-workflow work accumulated since `V2.3.1`.

## Highlights

- **Local image pipeline** (`scripts/imagePipeline.js`): favicons, PWA icons, optimization and format conversion commands (`to-favicon`, `make-pwa-icons`, `optimize`, `webp-all`, `towebp`, `tojpeg`, `topng`), documented in [IMAGE_PIPELINE.md](IMAGE_PIPELINE.md).
- **Toolchain pinned via Volta**: Node `24.24.0` LTS and pnpm `12.31.0`, with `packageManager: pnpm@12.31.0` and `engines` (`node >=24.0.0`, `pnpm >=12.31.0`) identical in both workspace manifests; lockfile includes `packageManagerDependencies` for `pnpm install --frozen-lockfile`. Guard tests prevent pin drift.
- **Native git hooks** (`.githooks/`): Husky and lint-staged retired; `sh .githooks/setup.sh` (also `prepare`) activates `core.hooksPath=.githooks`. Hook files are tracked with executable mode `100755` (the guard enforces it; `core.fileMode=false` on some checkouts requires `git update-index --chmod=+x`).
  - `pre-commit`: fast staged-only Biome/Oxlint, re-adding formatted files to the index; optional `gitleaks protect --staged`.
  - `pre-push`: mandatory `gitleaks detect`, unified `pnpm qa` (type-check + lint + format:check + test), `pnpm audit --prod`, and SQLFluff/Squawk only on new/changed `*.sql` migrations.
  - `commit-msg`: `pnpm exec commitlint --edit <file>`.
  - `.gitleaksignore` contains two exact fingerprints for historical `API_KEY_EXAMPLE` placeholders; see [ADR-0008](../.agents/adr/ADR-008-native-hooks-migration.md).
- **Security and dependency refresh**: zero advisories (`pnpm audit` full and `--prod`), mirror override floors kept aligned with exact pins, Docker base digests pinned per ADR-0004, Dependabot weekly updates.
- **Canonical `.agents/` harness**: migrated from the legacy layout to `PROJECT.md`, `HISTORY.md`, `adr/ADR-001..008`, `cycles/<date-tema>/` (no subfolders) and `skills/code-quality/`; living specs and evidence moved to `docs/`; version and license guards now read `.agents/PROJECT.md`. Structure gate: 0 STRUCTURE errors / 0 SIZE warnings.
- **GitHub CI/CD and Renovate**: intentionally not added in this release; all gates run through native local hooks.

## Verification

- `pnpm install --frozen-lockfile` · `pnpm qa` (24 suites / 180 tests) · `pnpm build` · `pnpm audit --prod` · `gitleaks detect` (0 leaks) · native `pre-push` — all exit 0.
- Host caveat O-1: Volta 2.0.2 on Linux rejects pnpm 12.x through its shim; gates were measured with Volta's installed pnpm 12.31.0 binary next to the pinned Node 24.24.0 image in `PATH`.

## Version carriers (2.4.0)

`package.json` (source of truth), `backend/package.json`, `README.md` badge, `docker-compose.prod.yml` (backend + frontend image defaults), `.agents/PROJECT.md`. Guarded by `backend/src/__tests__/versionConsistency.test.ts`.
