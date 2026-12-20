---
id: SMC-P16
title: Waveform pyramid and cache
titleEs: Pirámide de formas de onda y caché
application: simuca
phase: SMC-F1
group: G2
role: implementer
agent: gemini
prerequisites: [SMC-P14]
tasks: [SMC-TML-01]
owns: [Packages/SessionForgeAudio/Sources/Waveform/**, Packages/SessionForgePersistence/Sources/WaveformCache/**]
forbids: [Packages/SessionForgeUI/**]
checks: [swift test --package-path Packages/SessionForgeAudio]
---
## Objective

Build background waveform pyramids and a disposable disk cache.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P16 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeAudio

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
