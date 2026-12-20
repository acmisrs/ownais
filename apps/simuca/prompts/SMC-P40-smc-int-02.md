---
id: SMC-P40
title: Integrate photo and session capabilities
titleEs: Integrar las capacidades de foto y sesión
application: simuca
phase: SMC-F8
group: G2
role: integrator
agent: claude
prerequisites: [SMC-P39]
tasks: [SMC-INT-02]
owns: [Program/**]
forbids: [Packages/PicnaisKit/Sources/Domain/**, Packages/SessionForgeDSP/**]
checks: [xcodebuild -scheme Program test]
---
## Objective

Ship one macOS program that opens both document types without merging engines.

## Required reading

- apps/simuca/docs/reports/2026-12-20-integracion-programa.md
- apps/simuca/docs/reports/2026-12-20-programa-escalable.md
- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md

## Deliverables

- The documents or host code named by the owned paths.

## Tests

- xcodebuild -scheme Program test

## Handoff

Log in `logs/claude.json`. Do not start this prompt before the owner accepts SMC-OWN-01.
