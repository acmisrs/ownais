---
id: SCS-P17
title: HEVC session video export
titleEs: Exportación HEVC de la sesión
application: simcas
phase: SCS-F5
group: G2
role: implementer
agent: grok
recommendedModel: Gemini Carbon
recommendedThinking: High
modelNote: Alternativa a Neon: Carbon High, porque la exportación HEVC cruza looks, sesión y rendimiento.
prerequisites: [SCS-P16, SCS-P13]
tasks: [SCS-VID-01]
owns: [Packages/SimcasKit/Sources/VideoExport, Packages/SimcasKit/Tests/VideoExportTests]
forbids: [Packages/SimcasKit/Sources/AppKitUI, Packages/SimcasKit/Sources/DSP]
checks: [swift test --package-path Packages/SimcasKit --filter VideoExportTests]
---
## Objective

Mux evaluated looks with the mixed soundtrack.

## Required reading

- apps/simcas/docs/specs/04_EXPORT_VIDEO.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- VideoExportTests pass.

## Handoff

Log in `logs/grok.json`.
