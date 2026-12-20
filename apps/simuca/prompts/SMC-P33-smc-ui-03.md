---
id: SMC-P33
title: Glassmorphism and neumorphism themes
titleEs: Temas glassmorphism y neumorphism
application: simuca
phase: SMC-F6
group: G1
role: implementer
agent: gemini
prerequisites: [SMC-P25]
tasks: [SMC-UI-03]
owns: [Packages/SessionForgeUI/Sources/Theme/**]
forbids: [Packages/SessionForgeVideo/Sources/**]
checks: [swift test --package-path Packages/SessionForgeUI]
---
## Objective

Complete both themes in light and dark with WCAG AA tokens.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P33 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeUI

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
