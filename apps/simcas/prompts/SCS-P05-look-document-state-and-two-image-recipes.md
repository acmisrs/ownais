---
id: SCS-P05
title: Look document state and two-image recipes
titleEs: Estado de look y recetas de dos imágenes
application: simcas
phase: SCS-F1
group: G1
role: implementer
agent: claude
prerequisites: [SCS-P03]
tasks: [SCS-LOK-02, SCS-LOK-03]
owns: [Packages/PicnaisKit/Sources/DocumentState, Packages/PicnaisKit/Tests/DocumentStateTests]
forbids: [Packages/PicnaisKit/Sources/Domain, Packages/SimcasKit/Sources/AppKitUI]
checks: [swift test --package-path Packages/PicnaisKit --filter DocumentStateTests]
---
## Objective

Implement look commands, undo and two-image recipes.

## Required reading

- apps/simcas/docs/specs/01_LOOK_ENGINE.md
- apps/picnais/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- DocumentStateTests pass.

## Handoff

Log in `logs/claude.json`.
