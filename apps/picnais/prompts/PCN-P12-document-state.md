---
id: PCN-P12
title: DocumentState — serial actor, validated commands, undo and generations
titleEs: Estado del documento
application: picnais
phase: PCN-F2
group: G2
role: implementer
agent: claude
prerequisites: [PCN-P05]
tasks: [PCN-MAC-01]
owns: [Packages/PicnaisKit/Sources/DocumentState, Packages/PicnaisKit/Tests/DocumentStateTests]
forbids: [Packages/PicnaisKit/Sources/Domain, Packages/PicnaisKit/Sources/AppKitUI]
checks: [swift test --package-path Packages/PicnaisKit --filter DocumentStateTests, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

This Picnais prompt is superseded. Do not implement the photo-only Picnais 1.0 host. First run SCS-P21 to unify Picnais and Simuca and rename the program to Simcas. Then continue in SCS-P05 under the Simcas plan. Keep look mathematics in the Picnais specifications.

## Required reading

- apps/picnais/docs/specs/00_MASTER_ARCHITECTURE.md (State and data flow, Persistence and concurrency, Contract completion and integration)
- apps/picnais/docs/specs/macos/01_APPKIT_WINDOW_SYSTEM.md (State bus)

## Deliverables

- `DocumentStore` actor applying `DocumentCommand`, add-layer and undo commands, with admission only after the referenced profile is pinned through a resolver protocol.
- Snapshot stream with newest-one buffering and change origin tags.
- Save and load through the document v1 codec of PCN-P05.

## Tests

Every acceptance criterion of PCN-MAC-01 plus a property test applying random command sequences and their inverses.

## Handoff

Log in `logs/claude.json`.
