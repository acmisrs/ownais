---
id: SMC-P38
title: Import Simuca planning into Ownais
titleEs: Importar la planificación de Simuca a Ownais
application: simuca
phase: SMC-F0
group: G10
role: implementer
agent: grok
prerequisites: [SMC-P13]
tasks: [SMC-PLN-05]
owns: [ownais:apps/simuca/app.json, ownais:apps/simuca/plan/**, ownais:apps/simuca/prompts/**, ownais:apps/simuca/docs/**]
forbids: [ownais:apps/picnais/**]
checks: [npm run verify]
---
## Objective

Create the Ownais planning sources for Simuca so the private panel can show it as the second application.

## Required reading

- docs/documentation-standard.md
- docs/planning-model.md
- docs/new-application.md
- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md

## Deliverables

- Application record, documents, phases, tasks, prompts and integration reports under apps/simuca.

## Tests

- npm run verify

## Handoff

Log in `logs/grok.json`. Publication to masific.com/admin waits for owner approval.
