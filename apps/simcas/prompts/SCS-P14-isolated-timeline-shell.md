---
id: SCS-P14
title: Isolated timeline shell
titleEs: Cascarón aislado de línea de tiempo
application: simcas
phase: SCS-F4
group: G1
role: implementer
agent: gemini
recommendedModel: Gemini Helium
recommendedThinking: Extra
modelNote: Alternativa a Neon: Helium Extra, porque el cascarón de línea de tiempo es interfaz aislada contra un almacén falso.
prerequisites: [SCS-P13, SCS-P02]
tasks: [SCS-UI-01]
owns: [Packages/SimcasKit/Sources/AppKitUI/Workspace, Packages/SimcasKit/Sources/AppKitUI/Timeline, Packages/SimcasKit/Tests/AppKitUITests/Timeline]
forbids: [Packages/SimcasKit/Sources/DSP, Packages/PicnaisKit/Sources/MetalRenderer]
checks: [swift test --package-path Packages/SimcasKit --filter AppKitUITests]
---
## Objective

Build the timeline UI against a fake presentation store.

## Required reading

- apps/simcas/docs/specs/03_PRESENTATION_AND_UI.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- AppKitUITests pass and import no engines.

## Handoff

Log in `logs/gemini.json`.
