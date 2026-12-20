---
id: SMC-P17
title: Streaming playback engine
titleEs: Motor de reproducción en streaming
application: simuca
phase: SMC-F1
group: G2
role: implementer
agent: gemini
prerequisites: [SMC-P14]
tasks: [SMC-TML-02]
owns: [Packages/SessionForgeAudio/Sources/Playback/**]
forbids: [Packages/SessionForgeAudio/Sources/Waveform/**]
checks: [swift test --package-path Packages/SessionForgeAudio]
---
## Objective

Play a long session with at most four open decoders and no RT allocations.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P17 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeAudio

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
