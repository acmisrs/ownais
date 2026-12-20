---
id: SMC-P20
title: Shelf transitions and influence
titleEs: Transiciones de estantería e influencia
application: simuca
phase: SMC-F2
group: G2
role: implementer
agent: gemini
prerequisites: [SMC-P19]
tasks: [SMC-DSP-04]
owns: [Packages/SessionForgeDSP/Sources/Shelves/**]
forbids: [Packages/SessionForgeDSP/Sources/Stack/**]
checks: [swift test --package-path Packages/SessionForgeDSP]
---
## Objective

Implement bass/treble shelves and parameter-space influence without comb filtering.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P20 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeDSP

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
