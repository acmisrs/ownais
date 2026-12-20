---
id: SMC-P39
title: Freeze the modular host contract
titleEs: Congelar el contrato del anfitrión modular
application: simuca
phase: SMC-F8
group: G1
role: integrator
agent: claude
prerequisites: []
tasks: [SMC-INT-01]
owns: [ownais:apps/simuca/docs/specs/10_PROGRAM_HOST.md]
forbids: [Packages/**]
checks: [npm run verify]
---
## Objective

Write the host architecture that can load photo and session capabilities.

## Required reading

- apps/simuca/docs/reports/2026-12-20-integracion-programa.md
- apps/simuca/docs/reports/2026-12-20-programa-escalable.md
- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md

## Deliverables

- The documents or host code named by the owned paths.

## Tests

- npm run verify

## Handoff

Log in `logs/claude.json`. Do not start this prompt before the owner accepts SMC-OWN-01.
