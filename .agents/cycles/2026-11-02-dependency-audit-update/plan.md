# Plan — dependency audit + update (CVE/GHS) + minimumReleaseAge 2 days

- **Ciclo:** `.agents/cycles/2026-11-02-dependency-audit-update/`
- **Estado:** APROBADO (ronda 1/3)
- **Fecha:** 2026-11-02

## Intención

(a) `minimumReleaseAge` a 2 días (docs pnpm: minutos, default 1440 → **2880**).
(b) Auditoría SCA triage-first (ADR-0005) + refresh within-major guiado por CVE/GHS. Majors diferidos.

## Vocabulario (domain-modeling)

- *advisory* = entrada CVE/GHS; *floor* = mínimo de override; *exact pin* = versión en manifiesto backend;
- *mirror override* = floor espejo bajo `lowest-direct`; *quarantine window* = `minimumReleaseAge`;
- *within-major* vs *major upgrade*.

## Security-audit FAST

Sin deps nuevas propuestas → nada que bloquear. La auditoría es la tarea (solo lectura, sin installs).

## Diseño

- Phase A: `pnpm-workspace.yaml` `7200 → 2880` + comentario `.github/dependabot.yml` + nota `scope.md` (hecha).
- Phase B: `pnpm audit` full + `--prod` JSON + OSV full-tree → `evidence/` + `triage.md`.
- Phase C (condicional al triage): floors del catalog + pins backend + mirror overrides, lockfile vía `pnpm install --no-frozen-lockfile` (nunca `pnpm up -r`).

## Tareas con evidencia

- T0 docs: fetch pnpm `#minimumreleaseage` OK (minutos, default 1440). HECHO.
- T1 Phase A: `grep -n minimumReleaseAge pnpm-workspace.yaml` → 2880, exit 0.
- T2 Phase A: `pnpm install --frozen-lockfile --ignore-scripts`, exit 0 + `vitest run backend/src/__tests__/dependencyConfig.test.ts`, exit 0.
- T3 Phase B: audits JSON en `evidence/`, exit 0 + `triage.md`.
- T4 Phase C: `pnpm test` / `type-check` / `audit`(+`--prod` → 0) / `build` (propuesto), exit 0.
- T5: reviewer → scribe; commits atómicos con confirmación; sin push.

## Riesgos

Ventana más corta (menos soak); `lowest-direct` exige mover mirror overrides; PRs Dependabot pueden romper `catalog:`/pins; majors fuera de este ciclo.
