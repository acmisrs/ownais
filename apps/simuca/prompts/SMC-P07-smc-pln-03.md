---
id: SMC-P07
title: Roadmap, prompt registry and QA plan
titleEs: Hoja de ruta, registro de prompts y plan de calidad
application: simuca
phase: SMC-F0
group: G5
role: implementer
agent: gemini
prerequisites: [SMC-P04, SMC-P05, SMC-P06]
tasks: [SMC-PLN-03]
owns: [docs/06-roadmap-milestones.md, docs/07-prompt-registry.md, docs/08-testing-qa-plan.md]
forbids: [Packages/**]
checks: [test -f docs/07-prompt-registry.md]
---
## Objective

Publish milestones, the P00-P37 DAG and the QA plan.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P07 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- test -f docs/07-prompt-registry.md

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
