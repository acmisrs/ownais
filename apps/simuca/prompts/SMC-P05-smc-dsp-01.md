---
id: SMC-P05
title: DSP, transition, mixer and plugin specification
titleEs: Especificación de DSP, transiciones, mixer y plugins
application: simuca
phase: SMC-F0
group: G4
role: implementer
agent: gemini
prerequisites: [SMC-P03]
tasks: [SMC-DSP-01]
owns: [docs/04-dsp-transition-mixer-spec.md]
forbids: [Packages/**]
checks: [test -f docs/04-dsp-transition-mixer-spec.md]
---
## Objective

Freeze DSP math, transition vectors and mixer/plugin contracts.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P05 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- test -f docs/04-dsp-transition-mixer-spec.md

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
