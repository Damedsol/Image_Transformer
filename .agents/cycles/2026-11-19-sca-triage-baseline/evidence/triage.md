# Triage — pnpm audit + OSV 2026-11-19 (DAM-397, lockfile as-is)

- Full: 0 info / 0 low / 0 moderate / 0 high / **0 critical** (470 deps). Raw: `evidence/audit-full.json` (exit 0).
- Prod: 0 / 0 / 0 / 0 / **0** (180 deps). Raw: `evidence/audit-prod.json` (exit 0).
- OSV full-tree: **0/470** con vulns. Raw: `evidence/osv.json` (`queries:470`, `results_with_vulns:0`).

## Tabla (ADR-0005: FIXED-IN-TREE / OPEN / NOT-APPLICABLE)

| Superficie 2026-11-02 | Estado hoy | Bucket |
|---|---|---|
| proxy-addr CRITICAL GHSA-jqcg-44mw-7w3h (via express/rate-limit) | express 5.3.0 + override `>=2.0.8`, audit 0 | FIXED-IN-TREE |
| sharp HIGH GHSA-wq5f-xc86-pv6w | 0.35.5 + mirror override, audit 0 | FIXED-IN-TREE |
| zod HIGH GHSA-mrhx-c7xc-m3w5 | 4.6.7 + mirror override, audit 0 | FIXED-IN-TREE |
| multer MOD/HIGH GHSA-3pph-fpjx-jg34 + GHSA-q7qp-rjg7-q26m | 2.5.0 + mirror, audit 0 | FIXED-IN-TREE |
| body-parser HIGH GHSA-27r3-jxmh-p828 | override `>=2.4.0`, audit 0 | FIXED-IN-TREE |
| brace-expansion HIGH+MOD (3 GHSA) | 2.1.7 / 5.0.12, audit 0 | FIXED-IN-TREE |
| qs MOD GHSA-6pq8-jhm2-2vcw | override `>=6.16.1`, audit 0 | FIXED-IN-TREE |
| ip-address MOD x3 | override `>=10.7.4`, audit 0 | FIXED-IN-TREE |
| minimatch MOD → major 11.0.1 / glob MOD → major 14.0.2 | en árbol, audit 0 | FIXED-IN-TREE (decisión major ya tomada el 2026-11-02) |
| undici (jsdom) 5 HIGH + resto | `7.30.1` exacto, audit 0 | FIXED-IN-TREE |
| vite 6 advisories | `catalog ^8.3.5` + override `>=8.3.5`, audit 0 | FIXED-IN-TREE |
| @vitest/mocker, fast-uri, source-map-js, fast-copy, shell-quote | versiones Fase 1, audit 0 + OSV 0 | FIXED-IN-TREE |
| 51-advisory history | sin `dependabot/*` mergeado en este ciclo | NOT-APPLICABLE (nada que mergear) |

## Veredicto

**BASELINE-CERO** — sin bucket OPEN. Listo para DAM-398 (within-major refresh) sobre base documentada. `minimumReleaseAge 2880` vigente (`pnpm-workspace.yaml:23`). Guards `dependencyConfig` + `versionConsistency`: propuestos para verificación (`pnpm vitest run backend/src/__tests__/dependencyConfig.test.ts backend/src/__tests__/versionConsistency.test.ts`, exit 0 esperado) — no auto-ejecutados en build por política no-auto-runs.
