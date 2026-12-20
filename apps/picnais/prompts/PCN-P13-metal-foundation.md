---
id: PCN-P13
title: Metal foundation — device, pipeline cache, memory governor and color, spatial and bloom kernels
titleEs: Base Metal y kernels de color, óptica y bloom
application: picnais
phase: PCN-F3
group: G1
role: implementer
agent: claude
prerequisites: [PCN-P08, PCN-P09]
tasks: [PCN-GPU-01, PCN-GPU-02, PCN-GPU-03, PCN-GPU-04, PCN-GPU-05]
owns: [Packages/PicnaisKit/Sources/MetalRenderer/Device, Packages/PicnaisKit/Sources/MetalRenderer/Resources, Packages/PicnaisKit/Sources/MetalKernels/Color, Packages/PicnaisKit/Sources/MetalKernels/Spatial, Packages/PicnaisKit/Sources/MetalKernels/Bloom, Packages/PicnaisKit/Tests/MetalRendererTests/Device, Packages/PicnaisKit/Tests/MetalKernelsTests/Color, Packages/PicnaisKit/Tests/MetalKernelsTests/Spatial, Packages/PicnaisKit/Tests/MetalKernelsTests/Bloom]
forbids: [Packages/PicnaisKit/Sources/MetalKernels/Noise, Packages/PicnaisKit/Sources/MetalKernels/JPEG, Packages/PicnaisKit/Sources/MetalKernels/Blend, Packages/PicnaisKit/Sources/AppKitUI]
checks: [swift test --package-path Packages/PicnaisKit --filter MetalKernelsTests, swift test --package-path Packages/PicnaisKit --filter MetalRendererTests, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

This Picnais prompt is superseded. Do not implement the photo-only Picnais 1.0 host. First run SCS-P21 to unify Picnais and Simuca and rename the program to Simcas. Then continue in SCS-P06 under the Simcas plan. Keep look mathematics in the Picnais specifications.

## Required reading

- apps/picnais/docs/specs/macos/03_METAL_RENDER_ENGINE.md (complete)
- apps/picnais/docs/specs/02_IMAGE_PROCESSING_PIPELINE.md (Metal bloom pass, Bloom implementation)
- apps/picnais/docs/adr/ADR-0003-swift-cpu-reference.md

## Deliverables

- Device, command queue, function library loaded from the package bundle and pipeline cache keyed by function, specialization and pixel format.
- Memory reservation, texture pool and governor implementing the RenderContracts protocol.
- Kernels with the fixed binding tables of the specification and bounds guards; host-side parameter structs whose offsets are tested against Metal.

## Tests

Parity tests against the CPU reference within 0.002; layout offset tests; simulated allocation failure; Metal API validation enabled in the test scheme.

## Handoff

Log in `logs/claude.json`.
