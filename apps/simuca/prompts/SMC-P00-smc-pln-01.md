---
id: SMC-P00
title: Master context, ID scheme and brief audit
titleEs: Contexto maestro, esquema de IDs y auditoría del brief
application: simuca
phase: SMC-F0
group: G1
role: implementer
agent: gemini
prerequisites: []
tasks: [SMC-PLN-01]
owns: [docs/00-master-context.md, docs/reviews/R0-brief-audit.md]
forbids: [Packages/**]
checks: [test -f docs/00-master-context.md]
---
## Objective

Establish Simuca identity, stable IDs and a critical audit of the product brief.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P00 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- test -f docs/00-master-context.md

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
