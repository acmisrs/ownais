---
id: SMC-P27
title: Plugin UI, state and crash recovery
titleEs: Interfaz, estado y recuperación ante caída de plugins
application: simuca
phase: SMC-F4
group: G2
role: implementer
agent: gemini
prerequisites: [SMC-P26]
tasks: [SMC-PLG-02]
owns: [Packages/SessionForgeUI/Sources/Plugins/**, Packages/SessionForgeAudio/Sources/Plugins/Host/**]
forbids: [Packages/SessionForgeAudio/Sources/Plugins/Catalog/**]
checks: [swift test --package-path Packages/SessionForgeAudio]
---
## Objective

Open plugin UIs, persist fullState and survive out-of-process crashes.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P27 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeAudio

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
