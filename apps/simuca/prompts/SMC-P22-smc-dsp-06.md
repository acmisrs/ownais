---
id: SMC-P22
title: Transition editor and RT/offline parity
titleEs: Editor de transiciones y paridad tiempo real/offline
application: simuca
phase: SMC-F2
group: G3
role: implementer
agent: gemini
prerequisites: [SMC-P20, SMC-P21]
tasks: [SMC-DSP-06]
owns: [Packages/SessionForgeUI/Sources/Transitions/**]
forbids: [Packages/SessionForgeDSP/**]
checks: [swift test --package-path Packages/SessionForgeDSP]
---
## Objective

Ship the transition editor and record the -110 dBFS RT/offline gate.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P22 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeDSP

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
