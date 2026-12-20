---
id: SMC-P11
title: Codec and HEVC spike R3
titleEs: Spike de códecs y HEVC R3
application: simuca
phase: SMC-F0
group: G8
role: implementer
agent: gemini
prerequisites: [SMC-P09]
tasks: [SMC-EXP-01]
owns: [Packages/SessionForgeVideo/**, ThirdParty/**]
forbids: [Packages/SessionForgeAudio/**, Packages/SessionForgePersistence/**]
checks: [swift test --package-path Packages/SessionForgeVideo]
---
## Objective

Prove Xiph codecs, FLAC/OGG seek and HEVC still-cover export constraints.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P11 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeVideo

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
