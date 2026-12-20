---
id: SMC-P25
title: AppKit mixer panel
titleEs: Panel de mixer AppKit
application: simuca
phase: SMC-F3
group: G2
role: implementer
agent: gemini
prerequisites: [SMC-P23, SMC-P24]
tasks: [SMC-MIX-03]
owns: [Packages/SessionForgeUI/Sources/Mixer/**]
forbids: [Packages/SessionForgeDSP/**]
checks: [swift test --package-path Packages/SessionForgeUI]
---
## Objective

Ship the mixer panel, meters and one-click auto-level UI.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P25 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeUI

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
