---
id: SMC-P41
title: Capability registry for later modules
titleEs: Registro de capacidades para módulos posteriores
application: simuca
phase: SMC-F9
group: G1
role: integrator
agent: claude
prerequisites: [SMC-P39]
tasks: [SMC-INT-03]
owns: [ownais:apps/simuca/docs/specs/11_CAPABILITY_REGISTRY.md]
forbids: [Packages/**]
checks: [npm run verify]
---
## Objective

Document the manifest that lets a later capability join the program.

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
