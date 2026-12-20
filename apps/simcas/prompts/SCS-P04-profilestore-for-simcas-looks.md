---
id: SCS-P04
title: ProfileStore for Simcas looks
titleEs: Almacén de perfiles de look
application: simcas
phase: SCS-F1
group: G1
role: implementer
agent: grok
recommendedModel: Gemini Carbon
recommendedThinking: High
modelNote: Alternativa a Neon: Carbon High, porque el almacén es un actor con persistencia, fijación y cuarentena.
prerequisites: [SCS-P03]
tasks: [SCS-LOK-01, SCS-LOK-04]
owns: [Packages/PicnaisKit/Sources/ProfileStore, Packages/PicnaisKit/Tests/ProfileStoreTests]
forbids: [Packages/PicnaisKit/Sources/ProfileSchema, Packages/SimcasKit/Sources/AppKitUI]
checks: [swift test --package-path Packages/PicnaisKit --filter ProfileStoreTests]
---
## Objective

Install and pin Picnais profiles for look jobs.

## Required reading

- apps/simcas/docs/specs/01_LOOK_ENGINE.md
- apps/picnais/docs/specs/01_CAMERA_PROFILE_SCHEMA.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- ProfileStoreTests pass.

## Handoff

Log in `logs/grok.json`.
