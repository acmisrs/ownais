---
id: SMC-P37
title: Simuca 1.0 release validation
titleEs: Validación de lanzamiento de Simuca 1.0
application: simuca
phase: SMC-F7
group: G2
role: integrator
agent: claude
prerequisites: [SMC-P35, SMC-P36]
tasks: [SMC-QLT-04]
owns: [docs/release/**]
forbids: [Packages/**]
checks: [test -f docs/10-status-decision-log.md]
---
## Objective

Close Simuca 1.0 with manuals, licenses and owner acceptance evidence.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P37 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- test -f docs/10-status-decision-log.md

## Handoff

Log in `logs/claude.json`. Shared contracts change only through the integrator.
