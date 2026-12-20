---
id: SMC-P10
title: Audio engine spike R2
titleEs: Spike del motor de audio R2
application: simuca
phase: SMC-F0
group: G8
role: implementer
agent: gemini
prerequisites: [SMC-P09]
tasks: [SMC-DSP-02]
owns: [Packages/SessionForgeAudio/**, Packages/SessionForgeDSP/**]
forbids: [Packages/SessionForgeVideo/**, Packages/SessionForgePersistence/**]
checks: [swift test --package-path Packages/SessionForgeAudio]
---
## Objective

Prove AVAudioSourceNode pull rendering, RT safety and reject AVAudioUnitEQ for swept transitions.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P10 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeAudio

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
