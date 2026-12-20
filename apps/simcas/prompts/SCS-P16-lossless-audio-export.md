---
id: SCS-P16
title: Lossless audio export
titleEs: Exportación de audio sin pérdida
application: simcas
phase: SCS-F5
group: G1
role: implementer
agent: claude
recommendedModel: Gemini Carbon
recommendedThinking: High
modelNote: Alternativa a Neon: Carbon High, porque la exportación sin pérdida debe conservar el audio de la sesión.
prerequisites: [SCS-P12, SCS-P14]
tasks: [SCS-EXP-01]
owns: [Packages/SimcasKit/Sources/AudioExport, Packages/SimcasKit/Tests/AudioExportTests]
forbids: [Packages/SimcasKit/Sources/AppKitUI]
checks: [swift test --package-path Packages/SimcasKit --filter AudioExportTests]
---
## Objective

Export WAV and FLAC from a frozen snapshot.

## Required reading

- apps/simcas/docs/specs/04_EXPORT_VIDEO.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- AudioExportTests pass.

## Handoff

Log in `logs/claude.json`.
