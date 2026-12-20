---
id: SCS-P15
title: Look inspector and Liquid Glass materials
titleEs: Inspector de look y materiales Liquid Glass
application: simcas
phase: SCS-F4
group: G2
role: implementer
agent: gemini
recommendedModel: Gemini Helium
recommendedThinking: Extra
modelNote: Alternativa a Neon: Helium Extra para el inspector y Liquid Glass; si se atasca, Carbon High.
prerequisites: [SCS-P14]
tasks: [SCS-UI-02, SCS-UI-03]
owns: [Packages/SimcasKit/Sources/AppKitUI/LookInspector, Packages/SimcasKit/Sources/AppKitUI/Materials, Packages/SimcasKit/Tests/AppKitUITests/Look]
forbids: [Packages/PicnaisKit/Sources/MetalKernels, Packages/SimcasKit/Sources/DSP]
checks: [swift test --package-path Packages/SimcasKit --filter AppKitUITests]
---
## Objective

Edit looks and materials through presentation contracts only.

## Required reading

- apps/simcas/docs/specs/03_PRESENTATION_AND_UI.md
- apps/picnais/docs/specs/macos/02_MATERIAL_DESIGN_SYSTEM.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- Look inspector tests pass.

## Handoff

Log in `logs/gemini.json`.
