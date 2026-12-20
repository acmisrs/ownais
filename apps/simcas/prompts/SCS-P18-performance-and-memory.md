---
id: SCS-P18
title: Performance and memory
titleEs: Rendimiento y memoria
application: simcas
phase: SCS-F6
group: G1
role: integrator
agent: claude
recommendedModel: Gemini Carbon
recommendedThinking: High
modelNote: Alternativa a Neon: Carbon High, porque rendimiento y memoria exigen medición e investigación.
prerequisites: [SCS-P17]
tasks: [SCS-QLT-01]
owns: [Reports/Performance, Reports/Memory]
forbids: [Packages/SimcasKit/Sources]
checks: [record the reference Mac measurements]
---
## Objective

Measure Simcas on the owner's Mac.

## Required reading

- apps/simcas/docs/requirements.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- Reports name the reference Mac.

## Handoff

Log in `logs/claude.json`.
