---
id: SCS-P09
title: Timeline model
titleEs: Modelo de línea de tiempo
application: simcas
phase: SCS-F2
group: G2
role: implementer
agent: claude
recommendedModel: Gemini Carbon
recommendedThinking: High
modelNote: Alternativa a Neon: Carbon High, porque el modelo de línea de tiempo fija invariantes de sesión.
prerequisites: [SCS-P08]
tasks: [SCS-TML-01]
owns: [Packages/SimcasKit/Sources/SessionDomain, Packages/SimcasKit/Sources/SessionState, Packages/SimcasKit/Tests/SessionStateTests]
forbids: [Packages/SimcasKit/Sources/AppKitUI, Packages/PicnaisKit/Sources/MetalRenderer]
checks: [swift test --package-path Packages/SimcasKit --filter SessionStateTests]
---
## Objective

Persist clips and overlaps in Int64 frames.

## Required reading

- apps/simcas/docs/specs/02_SESSION_TRANSITIONS.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- SessionStateTests pass.

## Handoff

Log in `logs/claude.json`.
