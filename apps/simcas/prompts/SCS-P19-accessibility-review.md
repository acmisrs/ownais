---
id: SCS-P19
title: Accessibility review
titleEs: Revisión de accesibilidad
application: simcas
phase: SCS-F6
group: G1
role: reviewer
agent: gemini
recommendedModel: Gemini Helium
recommendedThinking: High
modelNote: Alternativa a Neon: Helium High, porque la revisión de accesibilidad sigue una lista cerrada.
prerequisites: [SCS-P15]
tasks: [SCS-QLT-02]
owns: [Reports/Accessibility]
forbids: [Packages/SimcasKit/Sources/DSP]
checks: [review VoiceOver labels on timeline and look inspector]
---
## Objective

Review accessibility of the isolated interface.

## Required reading

- apps/simcas/docs/specs/03_PRESENTATION_AND_UI.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- Accessibility report lists remaining defects.

## Handoff

Log in `logs/gemini.json`.
