---
id: SMC-P29
title: WAV and FLAC offline export
titleEs: Exportación offline WAV y FLAC
application: simuca
phase: SMC-F5
group: G1
role: implementer
agent: gemini
prerequisites: [SMC-P28]
tasks: [SMC-EXP-02]
owns: [Packages/SessionForgeAudio/Sources/Export/**]
forbids: [Packages/SessionForgeAudio/Sources/Metadata/**]
checks: [swift test --package-path Packages/SessionForgeAudio]
---
## Objective

Export WAV and FLAC offline with SRC, dither and cancel safety.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P29 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeAudio

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
