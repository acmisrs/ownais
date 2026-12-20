---
id: SMC-P15
title: Finder import and track management
titleEs: Importación desde Finder y gestión de pistas
application: simuca
phase: SMC-F1
group: G1
role: implementer
agent: gemini
prerequisites: [SMC-P13]
tasks: [SMC-LIB-02]
owns: [Packages/SessionForgeUI/Sources/Import/**, Simuca/Import/**]
forbids: [Packages/SessionForgeAudio/Sources/Decode/**]
checks: [swift test --package-path Packages/SessionForgeUI]
---
## Objective

Import Finder drops, keep order and UUIDs, detect missing files and support undo.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P15 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeUI

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
