---
id: SCS-P13
title: Bind image clips to look recipes
titleEs: Ligar clips de imagen a recetas de look
application: simcas
phase: SCS-F3
group: G1
role: implementer
agent: claude
recommendedModel: Gemini Carbon
recommendedThinking: High
modelNote: Alternativa a Neon: Carbon High, porque hay que ligar clips y looks sin mezclar documentos.
prerequisites: [SCS-P07, SCS-P09]
tasks: [SCS-LOK-08]
owns: [Packages/SimcasKit/Sources/SessionLooks, Packages/SimcasKit/Tests/SessionLookTests]
forbids: [Packages/SimcasKit/Sources/AppKitUI]
checks: [swift test --package-path Packages/SimcasKit --filter SessionLookTests]
---
## Objective

Store look identifiers on image clips.

## Required reading

- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- SessionLookTests pass.

## Handoff

Log in `logs/claude.json`.
