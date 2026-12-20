---
id: SMC-P12
title: Domain models and .simuca persistence
titleEs: Modelos de dominio y persistencia .simuca
application: simuca
phase: SMC-F0
group: G8
role: implementer
agent: gemini
prerequisites: [SMC-P09]
tasks: [SMC-FND-05]
owns: [Packages/SessionForgeDomain/**, Packages/SessionForgePersistence/**]
forbids: [Packages/SessionForgeAudio/**, Packages/SessionForgeVideo/**]
checks: [swift test --package-path Packages/SessionForgeDomain, swift test --package-path Packages/SessionForgePersistence]
---
## Objective

Implement AppKit-free domain models and atomic .simuca persistence.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P12 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeDomain
- swift test --package-path Packages/SessionForgePersistence

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
