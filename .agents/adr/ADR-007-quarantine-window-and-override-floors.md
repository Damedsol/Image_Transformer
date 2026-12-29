# ADR-0007: Two-Day Quarantine Window and Override Floors as Security Minima

- **Status:** Accepted
- **Date:** 2026-11-02
- **Deciders:** User + pipeline (scope → plan → build → reviewer → reviewer ✅ → scribe)
- **Related:** ADR-0005 · `.agents/cycles/2026-11-02-dependency-audit-update/`

## Context

ADR-0005 set `minimumReleaseAge: 7200` (5 days). The 2026-11-02 audit found 51
live advisories (1 prod CRITICAL), so freshness matters more than soak: the user
asked for a 2-day window. pnpm docs confirm the unit is **minutes** (default
1440), hence `2880`.

A second finding: moving a catalog floor alone (vite `^8.3.0` → `^8.3.5`) did
**not** re-resolve — the lockfile records the override value (`>=8.0.16`) as the
specifier and keeps any locked version satisfying it. Only moving the override
floor re-resolved to 8.3.5.

## Decision

1. `minimumReleaseAge: 2880` in `pnpm-workspace.yaml`.
2. Security minima live in **overrides**, catalog holds dev-major lines; every
   pin/floor change moves pin + mirror override + override floor together.

## Consequences

- Releases younger than 2 days are rejected (strict, explicit config).
- Future refreshes must move the override floor, never rely on catalog alone.
