---
id: PCN-P19
title: Lifecycle coordinator, memory pressure and error recovery
titleEs: Ciclo de vida y presión de memoria
application: picnais
phase: PCN-F4
group: G1
role: implementer
agent: gemini
prerequisites: [PCN-P13]
tasks: [PCN-MAC-11, PCN-MAC-12]
owns: [Packages/PicnaisKit/Sources/Lifecycle, Packages/PicnaisKit/Tests/LifecycleTests]
forbids: [Picnais/App, Packages/PicnaisKit/Sources/MetalRenderer, Packages/PicnaisKit/Sources/AppKitUI]
checks: [swift test --package-path Packages/PicnaisKit --filter LifecycleTests, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

This Picnais prompt is superseded. Do not implement the photo-only Picnais 1.0 host. First run SCS-P21 to unify Picnais and Simuca and rename the program to Simcas. Then continue in SCS-P18 under the Simcas plan. Keep look mathematics in the Picnais specifications.

## Required reading

- apps/picnais/docs/specs/macos/04_LIFECYCLE_AND_IDLE_MODE.md (complete)
- apps/picnais/docs/specs/macos/03_METAL_RENDER_ENGINE.md (Memory and sharing, Failure and tests)

## Deliverables

- `LifecycleCoordinator` that recomputes the desired state from current facts after each event, with generation tokens for deadlines.
- Resource policy commands emitted to the renderer and export queue through RenderContracts protocols.
- Memory pressure handling with a dispatch source abstraction and typed recoverable failures.

## Tests

Every row of the transition table with permuted event orders; stale deadline; warning and critical pressure with simulated sources.

## Handoff

Log in `logs/gemini.json`.
