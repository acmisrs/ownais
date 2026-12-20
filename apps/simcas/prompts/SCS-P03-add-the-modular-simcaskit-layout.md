---
id: SCS-P03
title: Add the modular SimcasKit layout
titleEs: Añadir el layout modular de SimcasKit
application: simcas
phase: SCS-F0
group: G5
role: integrator
agent: claude
prerequisites: [SCS-P02]
tasks: [SCS-FND-02]
owns: [Packages/SimcasKit/Package.swift, Picnais.xcodeproj]
forbids: [Packages/SimcasKit/Sources/AppKitUI]
checks: [swift test --package-path Packages/SimcasKit, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

Create SimcasKit targets and dependency rules.

## Required reading

- apps/simcas/docs/repository-layout.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- Package graph matches the architecture.

## Handoff

Log in `logs/claude.json`.
