---
id: SMC-P19
title: RT DSP primitives and volume curves
titleEs: Primitivas DSP en tiempo real y curvas de volumen
application: simuca
phase: SMC-F2
group: G1
role: implementer
agent: gemini
prerequisites: [SMC-P18]
tasks: [SMC-DSP-03]
owns: [Packages/SessionForgeDSP/Sources/Curves/**]
forbids: [Packages/SessionForgeUI/**]
checks: [swift test --package-path Packages/SessionForgeDSP]
---
## Objective

Implement RT-safe DSP primitives and the five volume curves against golden vectors.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P19 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeDSP

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
