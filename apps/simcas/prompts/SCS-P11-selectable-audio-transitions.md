---
id: SCS-P11
title: Selectable audio transitions
titleEs: Transiciones de audio seleccionables
application: simcas
phase: SCS-F2
group: G4
role: implementer
agent: gemini
recommendedModel: Gemini Carbon
recommendedThinking: High
modelNote: Alternativa a Neon: Carbon High, porque las transiciones DSP deben conservar la matemática de sesión.
prerequisites: [SCS-P09, SCS-P10]
tasks: [SCS-DSP-01, SCS-DSP-02]
owns: [Packages/SimcasKit/Sources/DSP, Packages/SimcasKit/Tests/DSPTests]
forbids: [Packages/SimcasKit/Sources/AppKitUI, Packages/PicnaisKit/Sources/MetalKernels]
checks: [swift test --package-path Packages/SimcasKit --filter DSPTests]
---
## Objective

Implement selectable transition forms and RT/offline parity.

## Required reading

- apps/simcas/docs/specs/02_SESSION_TRANSITIONS.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- DSPTests pass.

## Handoff

Log in `logs/gemini.json`.
