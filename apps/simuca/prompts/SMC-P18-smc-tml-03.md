---
id: SMC-P18
title: Virtualized timeline canvas
titleEs: Lienzo de timeline virtualizado
application: simuca
phase: SMC-F1
group: G3
role: implementer
agent: gemini
prerequisites: [SMC-P15, SMC-P16, SMC-P17]
tasks: [SMC-TML-03]
owns: [Packages/SessionForgeUI/Sources/Timeline/**]
forbids: [Packages/SessionForgeAudio/**]
checks: [swift test --package-path Packages/SessionForgeUI]
---
## Objective

Render a 100-track timeline with zoom, scroll and VoiceOver reorder.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P18 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeUI

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
