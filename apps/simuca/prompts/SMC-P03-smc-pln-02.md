---
id: SMC-P03
title: Product requirements REQ-001 to REQ-083
titleEs: Requisitos de producto REQ-001 a REQ-083
application: simuca
phase: SMC-F0
group: G3
role: implementer
agent: gemini
prerequisites: [SMC-P01, SMC-P02]
tasks: [SMC-PLN-02]
owns: [docs/01-product-requirements.md]
forbids: [Packages/**]
checks: [test -f docs/01-product-requirements.md]
---
## Objective

Write measurable product requirements and freeze v1.0 scope decisions.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P03 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- test -f docs/01-product-requirements.md

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
