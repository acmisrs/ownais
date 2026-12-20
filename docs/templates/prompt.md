# Construction prompt template

File `apps/<app>/prompts/<PREFIX>-Pnn-<slug>.md`. Front matter values are single-line; lists use `[a, b]` and their items cannot contain commas. The builder adds identity, standing orders, ownership, task acceptance criteria, checks and logging instructions, so the body holds only the brief.

```text
---
id: PCN-P07
title: Camera profile schema and validation
titleEs: Esquema y validación de perfiles de cámara
application: picnais
phase: PCN-F2
group: G1
role: implementer
agent: grok
recommendedModel: Gemini Carbon
recommendedThinking: High
modelNote: Alternativa a Neon para este prompt.
prerequisites: [PCN-P05]
tasks: [PCN-PRF-01, PCN-PRF-02]
owns: [Packages/PicnaisKit/Sources/Profiles/**]
forbids: [Packages/PicnaisKit/Sources/Domain/**]
checks: [swift test --package-path Packages/PicnaisKit]
---

## Objective
## Required reading
## Deliverables
## Tests
## Handoff
```
