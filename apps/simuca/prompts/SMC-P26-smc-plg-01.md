---
id: SMC-P26
title: Audio Unit catalog and insert chains
titleEs: Catálogo de Audio Units y cadenas de inserción
application: simuca
phase: SMC-F4
group: G1
role: implementer
agent: gemini
prerequisites: [SMC-P25]
tasks: [SMC-PLG-01]
owns: [Packages/SessionForgeAudio/Sources/Plugins/Catalog/**]
forbids: [Packages/SessionForgeUI/Sources/Plugins/**]
checks: [swift test --package-path Packages/SessionForgeAudio]
---
## Objective

Discover AUv2/AUv3 without instantiating and host reorderable insert chains.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P26 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeAudio

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
