---
id: SCS-P20
title: Signing, notarization and release
titleEs: Firma, notarización y lanzamiento
application: simcas
phase: SCS-F6
group: G2
role: integrator
agent: claude
recommendedModel: Gemini Helium
recommendedThinking: High
modelNote: Alternativa a Neon: Helium High para firma y notarización; si falla, Carbon High.
prerequisites: [SCS-P18, SCS-P19]
tasks: [SCS-QLT-03]
owns: [Tools/Release, Reports/Release]
forbids: [Packages/SimcasKit/Sources]
checks: [codesign --verify --deep --strict on the exported app]
---
## Objective

Produce a signed notarized Simcas build.

## Required reading

- apps/simcas/docs/adr/ADR-0003-macos-26-apple-silicon.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- Release checks succeed.

## Handoff

Log in `logs/claude.json`.
