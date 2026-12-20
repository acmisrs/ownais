---
id: SCS-P02
title: Freeze presentation contracts
titleEs: Congelar contratos de presentación
application: simcas
phase: SCS-F0
group: G4
role: integrator
agent: claude
prerequisites: [SCS-P21]
tasks: [SCS-FND-01]
owns: [Packages/SimcasKit/Sources/PresentationContracts, Packages/SimcasKit/Tests/PresentationContractsTests]
forbids: [Packages/SimcasKit/Sources/AppKitUI, Packages/PicnaisKit/Sources/MetalRenderer]
checks: [swift test --package-path Packages/SimcasKit --filter PresentationContractsTests]
---
## Objective

Freeze snapshots and commands used by the interface.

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

- PresentationContractsTests pass.

## Handoff

Log in `logs/claude.json`.
