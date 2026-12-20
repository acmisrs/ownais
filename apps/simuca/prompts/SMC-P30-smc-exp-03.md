---
id: SMC-P30
title: Export metadata writers
titleEs: Escritores de metadatos de exportación
application: simuca
phase: SMC-F5
group: G1
role: implementer
agent: gemini
prerequisites: [SMC-P28]
tasks: [SMC-EXP-03]
owns: [Packages/SessionForgeAudio/Sources/Metadata/**]
forbids: [Packages/SessionForgeAudio/Sources/Export/**]
checks: [swift test --package-path Packages/SessionForgeAudio]
---
## Objective

Write the eight editorial metadata fields without modifying sources.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P30 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeAudio

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
