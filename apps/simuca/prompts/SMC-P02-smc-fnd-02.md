---
id: SMC-P02
title: Audio Unit hosting, VST3 verdict and risk register
titleEs: Alojamiento de Audio Units, dictamen VST3 y registro de riesgos
application: simuca
phase: SMC-F0
group: G2
role: implementer
agent: gemini
prerequisites: [SMC-P00]
tasks: [SMC-FND-02]
owns: [docs/09-risk-dependency-register.md]
forbids: [Packages/**]
checks: [test -f docs/09-risk-dependency-register.md]
---
## Objective

Verify AUv2/AUv3 isolation, evaluate VST3 cost and publish DEP/RISK rows.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P02 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- test -f docs/09-risk-dependency-register.md

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
