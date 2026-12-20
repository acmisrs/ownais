---
id: SCS-P10
title: Streaming playback
titleEs: Reproducción en streaming
application: simcas
phase: SCS-F2
group: G3
role: implementer
agent: grok
recommendedModel: Gemini Carbon
recommendedThinking: High
modelNote: Alternativa a Neon: Carbon High, porque la reproducción en streaming exige concurrencia y un pool acotado.
prerequisites: [SCS-P09]
tasks: [SCS-TML-02]
owns: [Packages/SimcasKit/Sources/AudioEngine, Packages/SimcasKit/Tests/AudioEngineTests]
forbids: [Packages/SimcasKit/Sources/AppKitUI, Packages/PicnaisKit/Sources/MetalKernels]
checks: [swift test --package-path Packages/SimcasKit --filter AudioEngineTests]
---
## Objective

Play a session with a bounded decoder pool.

## Required reading

- apps/simcas/docs/specs/02_SESSION_TRANSITIONS.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- AudioEngineTests pass.

## Handoff

Log in `logs/grok.json`.
