---
id: SCS-P07
title: Look graph, preview, tiled export and parity
titleEs: Grafo, vista previa, exportación y paridad de look
application: simcas
phase: SCS-F1
group: G3
role: implementer
agent: claude
recommendedModel: Gemini Carbon
recommendedThinking: High
modelNote: Alternativa a Neon: Carbon High, porque el grafo, la vista previa y la paridad son trabajo numérico de largo recorrido.
prerequisites: [SCS-P06, SCS-P04]
tasks: [SCS-LOK-06, SCS-LOK-07]
owns: [Packages/PicnaisKit/Sources/MetalRenderer/Graph, Packages/PicnaisKit/Sources/MetalRenderer/Preview, Packages/PicnaisKit/Sources/MetalRenderer/Export, Packages/PicnaisKit/Tests/ParityTests]
forbids: [Packages/SimcasKit/Sources/AppKitUI]
checks: [swift test --package-path Packages/PicnaisKit --filter ParityTests]
---
## Objective

Assemble the look renderer and parity suite.

## Required reading

- apps/simcas/docs/specs/01_LOOK_ENGINE.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- ParityTests pass.

## Handoff

Log in `logs/claude.json`.
