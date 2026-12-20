---
id: SMC-P06
title: AppKit UI, themes, export and metadata specification
titleEs: Especificación de interfaz AppKit, temas, exportación y metadatos
application: simuca
phase: SMC-F0
group: G4
role: implementer
agent: gemini
prerequisites: [SMC-P03]
tasks: [SMC-UI-01]
owns: [docs/05-ui-themes-export-spec.md]
forbids: [Packages/**]
checks: [test -f docs/05-ui-themes-export-spec.md]
---
## Objective

Specify the AppKit workspace, dual themes, HEVC export and metadata.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P06 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- test -f docs/05-ui-themes-export-spec.md

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
