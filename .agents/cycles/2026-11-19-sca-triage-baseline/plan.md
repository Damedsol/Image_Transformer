# Plan — SCA triage baseline DAM-397 (ronda 1/3)

## Intención

Re-auditar el monorepo tras la Fase 1 del 2026-11-02 (33→0 vulns) sin bumpear nada: `pnpm audit` full + `--prod` + OSV full-tree sobre el lock actual, archivar JSONs y clasificar cada hallazgo FIXED-IN-TREE / OPEN / NOT-APPLICABLE. Si sale 0, queda la baseline cero documentada para DAM-398+; si sale OPEN, no se parchea aquí, se deriva a DAM-398 con la tabla hecha.

## Dentro / fuera

Dentro: audits + OSV + `triage.md` + verificación de guards (`dependencyConfig`, `versionConsistency`) en modo propuesto; registro de `minimumReleaseAge 2880` vigente.
Fuera: cualquier bump, cambio de catalog/overrides/pins, regeneración del lockfile, Docker, código, CI, commits/push, merge de `dependabot/*`.

## Enfoque

Solo lectura + 2 comandos de auditoría + 1 script OSV efímero (sin commitear, slice C3 sigue pendiente). Sin `pnpm install`, sin `pnpm up -r`. Evidencia archivada en `evidence/`, no narrada. Si `pnpm audit` da exit 1, igual se archiva y se tria.

## Glosario (nombres nuevos fijados aquí, no en build)

- `baseline-cero` = audit full 0 + prod 0 + OSV 0 con JSONs archivados.
- `triage-table` = tabla FIXED-IN-TREE / OPEN / NOT-APPLICABLE en `evidence/triage.md`.
- `locked-set` = pares `name@version` del lock para OSV `querybatch`.

## Ficheros: crear / modificar / eliminar

Crear (4, solo `.agents/`, cero código):
- `.agents/cycles/2026-11-19-sca-triage-baseline/evidence/audit-full.json` (salida `pnpm audit --json`)
- `.agents/cycles/2026-11-19-sca-triage-baseline/evidence/audit-prod.json` (salida `pnpm audit --prod --json`)
- `.agents/cycles/2026-11-19-sca-triage-baseline/evidence/osv.json` (salida OSV querybatch sobre `locked-set`)
- `.agents/cycles/2026-11-19-sca-triage-baseline/evidence/triage.md` (tabla + veredicto)
Modificar: ninguno. Eliminar: ninguno.
Firmas: no hay símbolos nuevos; lecturas: `pnpm-workspace.yaml:23,36-62`, `backend/src/__tests__/dependencyConfig.test.ts:76-80 (findFloorViolations)`.

## Tareas T1..Tn + evidencia exigible

- T1 audit full: `pnpm audit --json > .agents/cycles/2026-11-19-sca-triage-baseline/evidence/audit-full.json; echo exit:$?` → archivo existe + conteo `info/low/moderate/high/critical` citado.
- T2 audit prod: `pnpm audit --prod --json > .../evidence/audit-prod.json; echo exit:$?` → archivo existe + conteo citado. Exit 1 esperado si hay OPEN.
- T3 OSV: script efímero en TMPDIR (no commiteado) con `locked-set` → `.../evidence/osv.json` → `0/N` citado.
- T4 triage: escribir `evidence/triage.md` con tabla por advisory (paquete bloqueado, sev, advisory, bucket, fix disponible) + veredicto `BASELINE-CERO` o `OPEN→DAM-398`.
- T5 guards (propuesto, no auto-run): `pnpm vitest run backend/src/__tests__/dependencyConfig.test.ts backend/src/__tests__/versionConsistency.test.ts` → exit 0 citado por el usuario o en build con confirmación.

## Riesgos

- Deriva desde 2026-11-02: pueden aparecer advisories nuevos (ventana 2 días deja pasar releases recientes).
- OSV sin script commiteado: comando manual, riesgo de error de conteo — mitigado citando `0/N` del JSON.
- `pnpm audit` exit 1 rompe `qa` si se encadena — aquí se captura con `; echo exit` y no bloquea el archivo de evidencia.

## Rollback

Nulo: no se modifica código ni lock. Borrar el directorio del ciclo revierte todo.
