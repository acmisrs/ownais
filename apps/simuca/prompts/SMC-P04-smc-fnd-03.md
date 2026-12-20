---
id: SMC-P04
title: Seven-layer architecture, threading and persistence
titleEs: Arquitectura de siete capas, hilos y persistencia
application: simuca
phase: SMC-F0
group: G4
role: implementer
agent: gemini
prerequisites: [SMC-P03]
tasks: [SMC-FND-03]
owns: [docs/03-technical-architecture.md]
forbids: [Packages/**]
checks: [test -f docs/03-technical-architecture.md]
---
## Objective

Specify the seven-layer architecture, session time base and .simuca persistence.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P04 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- test -f docs/03-technical-architecture.md

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
