---
id: SCS-P08
title: Audio import and decode
titleEs: Importación y decodificación de audio
application: simcas
phase: SCS-F2
group: G1
role: implementer
agent: grok
recommendedModel: Gemini Carbon
recommendedThinking: High
modelNote: Alternativa a Neon: Carbon High, porque la importación toca códecs, xcframeworks y originales intactos.
prerequisites: [SCS-P03]
tasks: [SCS-AUD-01]
owns: [Packages/SimcasKit/Sources/AudioIO, Packages/SimcasKit/Tests/AudioIOTests]
forbids: [Packages/PicnaisKit/Sources/MetalKernels, Packages/SimcasKit/Sources/AppKitUI]
checks: [swift test --package-path Packages/SimcasKit --filter AudioIOTests]
---
## Objective

Import supported audio codecs without modifying originals.

## Required reading

- apps/simcas/docs/specs/02_SESSION_TRANSITIONS.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- AudioIOTests pass.

## Handoff

Log in `logs/grok.json`.
