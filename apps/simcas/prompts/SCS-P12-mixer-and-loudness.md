---
id: SCS-P12
title: Mixer and loudness
titleEs: Mixer y sonoridad
application: simcas
phase: SCS-F2
group: G5
role: implementer
agent: claude
recommendedModel: Gemini Carbon
recommendedThinking: High
modelNote: Alternativa a Neon: Carbon High, porque el mixer y la sonoridad BS.1770 son cálculo numérico.
prerequisites: [SCS-P10, SCS-P11]
tasks: [SCS-MIX-01]
owns: [Packages/SimcasKit/Sources/Mixer, Packages/SimcasKit/Tests/MixerTests]
forbids: [Packages/SimcasKit/Sources/AppKitUI]
checks: [swift test --package-path Packages/SimcasKit --filter MixerTests]
---
## Objective

Add per-clip gain and BS.1770 levelling.

## Required reading

- apps/simcas/docs/specs/02_SESSION_TRANSITIONS.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- MixerTests pass.

## Handoff

Log in `logs/claude.json`.
