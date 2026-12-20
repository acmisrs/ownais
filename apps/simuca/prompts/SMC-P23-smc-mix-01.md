---
id: SMC-P23
title: Channel strips, master EQ and limiter
titleEs: Canales, EQ máster y limitador
application: simuca
phase: SMC-F3
group: G1
role: implementer
agent: gemini
prerequisites: [SMC-P22]
tasks: [SMC-MIX-01]
owns: [Packages/SessionForgeDSP/Sources/Mixer/**]
forbids: [Packages/SessionForgeAudio/Sources/Loudness/**]
checks: [swift test --package-path Packages/SessionForgeDSP]
---
## Objective

Implement stage-separated strips, master EQ and the 4x true-peak limiter.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P23 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeDSP

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
