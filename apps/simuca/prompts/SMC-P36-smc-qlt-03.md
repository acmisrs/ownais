---
id: SMC-P36
title: Signing, notarization and migration
titleEs: Firma, notarización y migración
application: simuca
phase: SMC-F7
group: G1
role: integrator
agent: claude
prerequisites: [SMC-P34]
tasks: [SMC-QLT-03]
owns: [Tools/Release/**]
forbids: [Packages/SessionForgeTestSupport/**]
checks: [test -d Tools]
---
## Objective

Produce a signed notarized build and prove schema migration and bookmarks.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P36 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- test -d Tools

## Handoff

Log in `logs/claude.json`. Shared contracts change only through the integrator.
