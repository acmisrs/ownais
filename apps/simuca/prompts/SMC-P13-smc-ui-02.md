---
id: SMC-P13
title: AppKit shell, library and ThemeManager
titleEs: Cascarón AppKit, biblioteca y ThemeManager
application: simuca
phase: SMC-F0
group: G9
role: implementer
agent: gemini
prerequisites: [SMC-P10, SMC-P11, SMC-P12]
tasks: [SMC-UI-02]
owns: [Simuca/**, Packages/SessionForgeUI/**, SimucaTests/**]
forbids: [Packages/SessionForgeDSP/**]
checks: [xcodebuild -workspace Simuca.xcworkspace -scheme Simuca test]
---
## Objective

Deliver the AppKit 7-zone shell, basic library, Spanish catalog and M1 exit review.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P13 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- xcodebuild -workspace Simuca.xcworkspace -scheme Simuca test

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
