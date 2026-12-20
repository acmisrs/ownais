---
id: SMC-P01
title: Verify macOS 13 audio, codec and HEVC APIs
titleEs: Verificar APIs de audio, códecs y HEVC en macOS 13
application: simuca
phase: SMC-F0
group: G2
role: implementer
agent: gemini
prerequisites: [SMC-P00]
tasks: [SMC-FND-01]
owns: [docs/research-register.md]
forbids: [Packages/**]
checks: [test -f docs/02-stack-framework-evaluation.md]
---
## Objective

Record verified Apple audio, codec and HEVC facts for macOS 13+.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P01 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- test -f docs/02-stack-framework-evaluation.md

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
