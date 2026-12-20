---
id: SMC-P21
title: Ordered transition stack and presets
titleEs: Pila ordenada de transiciones y preajustes
application: simuca
phase: SMC-F2
group: G2
role: implementer
agent: gemini
prerequisites: [SMC-P19]
tasks: [SMC-DSP-05]
owns: [Packages/SessionForgeDSP/Sources/Stack/**, Packages/SessionForgeDomain/Sources/Presets/**]
forbids: [Packages/SessionForgeDSP/Sources/Shelves/**]
checks: [swift test --package-path Packages/SessionForgeDSP]
---
## Objective

Evaluate the ordered layer stack and ship six immutable factory presets.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P21 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeDSP

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
