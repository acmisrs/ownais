---
id: SMC-P14
title: Unified streaming decoder
titleEs: Decodificador unificado en streaming
application: simuca
phase: SMC-F1
group: G1
role: implementer
agent: gemini
prerequisites: [SMC-P13]
tasks: [SMC-LIB-01]
owns: [Packages/SessionForgeAudio/Sources/Decode/**]
forbids: [Packages/SessionForgeUI/**]
checks: [swift test --package-path Packages/SessionForgeAudio]
---
## Objective

Decode MP3, WAV, OGG and FLAC to Float32 with bounded memory and format rejection.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P14 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeAudio

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
