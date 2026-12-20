---
id: PCN-P14
title: Metal kernels — noise stream, JPEG block transform and blend composition
titleEs: Kernels de ruido, JPEG y fusión
application: picnais
phase: PCN-F3
group: G1
role: implementer
agent: grok
prerequisites: [PCN-P08, PCN-P09]
tasks: [PCN-GPU-06, PCN-GPU-07, PCN-GPU-08]
owns: [Packages/PicnaisKit/Sources/MetalKernels/Noise, Packages/PicnaisKit/Sources/MetalKernels/JPEG, Packages/PicnaisKit/Sources/MetalKernels/Blend, Packages/PicnaisKit/Tests/MetalKernelsTests/Noise, Packages/PicnaisKit/Tests/MetalKernelsTests/JPEG, Packages/PicnaisKit/Tests/MetalKernelsTests/Blend]
forbids: [Packages/PicnaisKit/Sources/MetalRenderer, Packages/PicnaisKit/Sources/MetalKernels/Color, Packages/PicnaisKit/Sources/MetalKernels/Spatial, Packages/PicnaisKit/Sources/MetalKernels/Bloom]
checks: [swift test --package-path Packages/PicnaisKit --filter MetalKernelsTests, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

This Picnais prompt is superseded. Do not implement the photo-only Picnais 1.0 host. First run SCS-P21 to unify Picnais and Simuca and rename the program to Simcas. Then continue in SCS-P06 under the Simcas plan. Keep look mathematics in the Picnais specifications.

## Required reading

- apps/picnais/docs/specs/02_IMAGE_PROCESSING_PIPELINE.md (Noise, Deterministic random stream, JPEG approximation, DCT conventions and rounding, Composition and validation)
- apps/picnais/docs/specs/macos/03_METAL_RENDER_ENGINE.md (Dispatch, Kernel interface)

## Deliverables

- Noise kernel with identical unsigned 32-bit hash, absolute tile origin and two seed words.
- JPEG block transform and quantization pass with a quantization buffer, aligned to the global sensor grid.
- Blend kernels for normal, multiply, screen and overlay with premultiplied composition.
- Use the device and pipeline cache of PCN-P13 through its public API only; until it lands, test with a minimal local harness inside your test folders.

## Tests

Exact 64-value hash table; noise statistics; quantized coefficients equal to CPU; blend grid within 0.002.

## Handoff

Log in `logs/grok.json`.
