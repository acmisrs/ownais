---
id: SMC-P32
title: Cover processor and HEVC export
titleEs: Procesador de carátula y exportación HEVC
application: simuca
phase: SMC-F6
group: G1
role: implementer
agent: gemini
prerequisites: [SMC-P31]
tasks: [SMC-VID-01]
owns: [Packages/SessionForgeVideo/Sources/**]
forbids: [Packages/SessionForgeUI/Sources/Theme/**]
checks: [swift test --package-path Packages/SessionForgeVideo]
---
## Objective

Export still-cover HEVC MP4/MOV with presets, 8K gate and A/V sync.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P32 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeVideo

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
