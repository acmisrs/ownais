---
id: SMC-P24
title: BS.1770 loudness and auto-level
titleEs: Sonoridad BS.1770 y nivelado automático
application: simuca
phase: SMC-F3
group: G1
role: implementer
agent: gemini
prerequisites: [SMC-P22]
tasks: [SMC-MIX-02]
owns: [Packages/SessionForgeAudio/Sources/Loudness/**]
forbids: [Packages/SessionForgeDSP/Sources/Mixer/**]
checks: [swift test --package-path Packages/SessionForgeAudio]
---
## Objective

Measure LUFS, LRA and true peak and apply clamped non-destructive auto-level.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P24 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeAudio

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
