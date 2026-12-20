---
id: SMC-P35
title: Stress, fault injection and golden DSP
titleEs: Estrés, inyección de fallos y DSP de referencia
application: simuca
phase: SMC-F7
group: G1
role: implementer
agent: gemini
prerequisites: [SMC-P34]
tasks: [SMC-QLT-02]
owns: [Packages/SessionForgeTestSupport/**, Fixtures/**]
forbids: [Tools/Release/**]
checks: [swift test --package-path Packages/SessionForgeTestSupport]
---
## Objective

Run golden DSP, 4-hour stress and the fault-injection matrix.

## Required reading

- apps/simuca/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simuca/docs/requirements.md
- apps/simuca/docs/construction-plan.md

## Deliverables

- The Simuca artifacts named by the original P35 construction step, kept in the Simuca code repository.
- Session evidence in the Ownais agent log.

## Tests

- swift test --package-path Packages/SessionForgeTestSupport

## Handoff

Log in `logs/gemini.json`. Shared contracts change only through the integrator.
