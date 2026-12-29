# Scope — 2026-12-28 dependency and security update

> Compactado por lane-scribe 2026-12-29 (decisions and SHAs in `.agents/HISTORY.md`; full original in git history).

- Request: scope the dependency/security task (`Todo → In Progress`, Cycle 6, 2 pts) on `feature/update-dependencies-and-security` after the favicons/PWA cycle merged (`af4ab8f`).
- Baseline (2026-12-28): 4 advisories / 472 deps — `es-toolkit 1.52.0` high, `parse5 8.0.1` high, `semver 7.8.5` moderate, prod `minimatch 11.0.8` low via `archiver`; `--prod` 1/178.
- In scope: zero full/prod advisories with pin + mirror override + floor moved together (ADR-0007), OSV full-tree evidence via `api.osv.dev/v1/querybatch`, within-major refresh under quarantine, one-by-one deferred majors decision, ADR-0004 Docker digest verification.
- Out of scope: `pnpm up -r`, majors without approval, new features, Volta pin, hooks/CI rollout, push/tag/commit without H3.
- Evidence: `docs/evidence/2026-12-28-dependency-security-update/{audit-full,audit-prod,osv-post}.json`.
