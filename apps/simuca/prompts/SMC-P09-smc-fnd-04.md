---
id: SMC-P09
title: Workspace, comment gate, CI and module boundaries
titleEs: Workspace, puerta de comentarios, CI y límites de módulos
application: simuca
phase: SMC-F0
group: G7
role: integrator
agent: claude
prerequisites: [SMC-P08]
tasks: [SMC-FND-04]
owns: [Simuca.xcworkspace, scripts/**, Tools/NoCommentsCheck/**, .github/workflows/**]
forbids: [Packages/SessionForgeAudio/**]
checks: [./scripts/check-no-comments.sh, ./scripts/check-module-boundaries.sh]
---
## Objective

Create the Universal 2 workspace, zero-comment gate, CI and boundary checks.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P09 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- ./scripts/check-no-comments.sh
- ./scripts/check-module-boundaries.sh

## Handoff

Log in `logs/claude.json`. Shared contracts change only through the integrator.
