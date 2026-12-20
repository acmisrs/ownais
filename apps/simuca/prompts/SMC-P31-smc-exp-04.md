---
id: SMC-P31
title: Export progress, cancel and M6 gate
titleEs: Progreso de exportación, cancelación y puerta M6
application: simuca
phase: SMC-F5
group: G2
role: implementer
agent: gemini
prerequisites: [SMC-P29, SMC-P30]
tasks: [SMC-EXP-04]
owns: [Simuca/Export/**]
forbids: [Packages/SessionForgeAudio/**]
checks: [xcodebuild -workspace Simuca.xcworkspace -scheme Simuca test]
---
## Objective

Show accessible export progress, cancel cleanly and close the M6 gate.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P31 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- xcodebuild -workspace Simuca.xcworkspace -scheme Simuca test

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
