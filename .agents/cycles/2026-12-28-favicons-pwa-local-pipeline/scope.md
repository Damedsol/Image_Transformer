# Scope — 2026-12-28 favicons/PWA local pipeline

> Compactado por lane-scribe 2026-12-29 (decisions and SHAs in `.agents/HISTORY.md`; full original in git history).

- Request: pick the next Linear task in `Image Transformer` and create a branch. Selection by active chain + WIP=1: the In Progress issue (favicons/PWA local pipeline, 3 pts, Cycle 6) was chosen over the first `Todo` because it blocks the security cycle.
- Branch `feature/favicons-pwa-local-pipeline` created with `git flow feature start` from `develop` by explicit user order.
- In scope: local CLI with 7 compat commands (`to-favicon`, `make-pwa-icons`, `optimize`, `webp-all`, `towebp`, `tojpeg`, `topng`), favicons + PWA 192/512 + maskable, optimization and webp/jpeg/png conversion with `strip`, docs and Vitest tests.
- Out of scope: server processing, Express routes, Docker, frontend/API changes, editing the user's zshrc, new dependencies, commit/push.
- Source contract: aliases/functions from `~/.zshrc` @2026-12-28; Sharp 0.35.6 has no ICO output (PNG-in-ICO writer required).
