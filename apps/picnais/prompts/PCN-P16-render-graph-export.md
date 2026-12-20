---
id: PCN-P16
title: Render graph, preview path, tiled streaming export and GPU parity suite
titleEs: Grafo, vista previa y exportación por teselas
application: picnais
phase: PCN-F3
group: G2
role: implementer
agent: claude
prerequisites: [PCN-P13, PCN-P14]
tasks: [PCN-GPU-09, PCN-GPU-10, PCN-GPU-11, PCN-GPU-12]
owns: [Packages/PicnaisKit/Sources/MetalRenderer/Graph, Packages/PicnaisKit/Sources/MetalRenderer/Preview, Packages/PicnaisKit/Sources/MetalRenderer/Export, Packages/PicnaisKit/Tests/MetalRendererTests/Graph, Packages/PicnaisKit/Tests/MetalRendererTests/Preview, Packages/PicnaisKit/Tests/MetalRendererTests/Export, Packages/PicnaisKit/Tests/ParityTests]
forbids: [Packages/PicnaisKit/Sources/AppKitUI, Packages/PicnaisKit/Sources/CPUReference]
checks: [swift test --package-path Packages/PicnaisKit --filter MetalRendererTests, swift test --package-path Packages/PicnaisKit --filter ParityTests, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

This Picnais prompt is superseded. Do not implement the photo-only Picnais 1.0 host. First run SCS-P21 to unify Picnais and Simuca and rename the program to Simcas. Then continue in SCS-P07 under the Simcas plan. Keep look mathematics in the Picnais specifications.

## Required reading

- apps/picnais/docs/specs/macos/03_METAL_RENDER_ENGINE.md (complete)
- apps/picnais/docs/specs/00_MASTER_ARCHITECTURE.md (Job state contract)
- apps/picnais/docs/specs/02_IMAGE_PROCESSING_PIPELINE.md (Reference evaluation order)

## Deliverables

- Graph nodes with formats, extent, halo, coordinate transform and lifetime; topological order; reuse after completion.
- Preview coordinator with two in-flight submissions and stale ticket release.
- Tiled export with cumulative halos aligned to 16-pixel boundaries for 420, streaming sink, job states and atomic replacement; the encoder choice recorded as a decision.
- A parity suite running every fixture through MetalRenderer.

## Tests

Golden graph description; preview generation tests; tiled versus full-frame equality; cancellation and pause tests; full parity suite.

## Handoff

Log in `logs/claude.json` and record the chosen export encoders as a decision.
