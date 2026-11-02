# Triage — pnpm audit 2026-11-02 (minimumReleaseAge 2880, lockfile as-is)

- Full: 0 info / 6 low / 27 moderate / 16 high / **2 critical** (477 deps).
- Prod: 0 / 0 / 9 / 8 / **1 critical** (186 deps).
- Raw: `evidence/audit-full.json`, `evidence/audit-prod.json` (exit 1 = vulns found).

## PROD (fix first, Phase C)

| Package (locked) | Sev | Advisory | Fix | Notes |
|---|---|---|---|---|
| proxy-addr 2.0.7 (transitive) | CRITICAL | GHSA-jqcg-44mw-7w3h IP spoofing | >=2.0.8 | via express/rate-limit chain; range bump, no API change expected |
| sharp 0.35.4 | HIGH | GHSA-wq5f-xc86-pv6w (librsvg CVE-2026-96889) | >=0.35.5 | pin + mirror override move together |
| zod 4.6.2 | HIGH | GHSA-mrhx-c7xc-m3w5 memory exhaustion | >=4.6.6 | pin + mirror override move together |
| multer 2.3.0 | MOD/HIGH | GHSA-3pph-fpjx-jg34 + GHSA-q7qp-rjg7-q26m | >=2.5.0 | pin + mirror override move together |
| body-parser 2.3.0 (transitive) | HIGH | GHSA-27r3-jxmh-p828 | >=2.4.0 | override floor bump |
| brace-expansion 2.1.4 / 5.0.9 | HIGH+MOD | GHSA-qhr7-859c-m2p7, GHSA-6j4f-fj2g-mc7p, GHSA-q2hr-2g5m-vwhr | 2.1.5+/5.0.10+ (exact: 2.1.4→fixed line, 5.0.9→5.0.12+) | override bumps |
| qs 6.16.0 (transitive) | MOD | GHSA-6pq8-jhm2-2vcw | >=6.16.1 | override bump |
| ip-address 10.7.0 (transitive) | MOD ×3 | GHSA-j6r3-76f7-8jcv, GHSA-h3mg-xc3c-68pw, GHSA-rxp7-6hxx-x8q5 | >=10.7.4 | override `>=10.7.0` → `>=10.7.4` |
| minimatch 5.1.9 / 10.2.6 | MOD | GHSA-g3hv-75wg-m249 | >=11.0.1 | **major line change** (10.x→11.x): needs decision; parent ranges may cap it |
| glob 13.0.6 (transitive) | MOD | GHSA-3g3m-2fjr-6pw4 | >=14.0.2 | **major** (13→14): needs decision |

## Dev-only (deferred, not prod-reachable)

- undici 7.29.0 (via jsdom): 5 HIGH + rest; fix >=7.30.1 but override pins exact `7.29.0` (lesson 2026-09-10: `>=7.29.0` resolved to v8, breaking jsdom line). Decision needed: pin `7.30.1` exact vs keep.
- vite 8.3.0: 6 advisories, fix >=8.3.3 within-major → safe candidate.
- @vitest/mocker 4.1.11: fix >=4.1.12 within-major → safe candidate.
- fast-uri 4.1.5: fix >=4.2.3 — major-minor line change, dev-only; candidate.
- source-map-js, fast-copy, shell-quote: dev-only, low/moderate/critical(shell-quote dev); evaluate in Phase C.

## Post-Phase C (2026-11-02, re-paso 2)

- `pnpm audit` full: **0/0/0/0/0** · `--prod`: **0/0/0/0/0** (exit 0). Raw: `evidence/audit-post.json`.
- Pins: express 5.3.0 (fixes proxy-addr CRITICAL natively via `^2.0.8`), multer 2.5.0, sharp 0.35.5, zod 4.6.7, pino 10.4.0, rate-limit 8.7.2, tsx 4.23.15, vitest/mocker 4.1.12, vite 8.3.5.
- Overrides moved/added: vite `>=8.3.5`, body-parser `>=2.4.0`, qs `>=6.16.1`, ip-address `>=10.7.4`, brace-expansion 2.1.7/5.0.12, fast-uri `>=4.2.3`, undici `7.30.1`, minimatch `11.0.1`, glob `>=14.0.2`, proxy-addr `>=2.0.8` (belt), shell-quote `>=1.11.0`, source-map-js `>=1.2.2`, fast-copy `>=4.1.0`.
- Deferred majors (unchanged): dotenv 18, archiver 8, jsdom 30, vitest 5, typescript 7.
- Lesson: `pnpm install --no-frozen-lockfile` reuses locked versions whose RECORDED specifier (override value, e.g. vite `>=8.0.16`) still holds — moving a catalog floor alone does not re-resolve. Fix: move the override floor too (vite `>=8.3.5`).

## Decisions needed before Phase C

1. minimatch 11 / glob 14 majors: accept major override jumps or accept residual dev/prod advisories?
2. undici: move exact pin 7.29.0 → 7.30.1?
3. multer 2.5.0 / sharp 0.35.5 / zod 4.6.6 / body-parser 2.4.0 / qs 6.16.1 / ip-address 10.7.4 / brace-expansion: straight within-line bumps (recommend: yes).
