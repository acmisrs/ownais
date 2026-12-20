---
id: PCN-P08
title: CPU reference — color transfer, matrix and tone, optics, blending and sensor grid evaluation order
titleEs: Referencia CPU de color, óptica y composición
application: picnais
phase: PCN-F2
group: G1
role: implementer
agent: claude
prerequisites: [PCN-P05, PCN-P06]
tasks: [PCN-IMG-01, PCN-IMG-02, PCN-IMG-03, PCN-IMG-07, PCN-IMG-08]
owns: [Packages/PicnaisKit/Sources/CPUReference/Color, Packages/PicnaisKit/Sources/CPUReference/Spatial, Packages/PicnaisKit/Sources/CPUReference/Composition, Packages/PicnaisKit/Tests/CPUReferenceTests/Color, Packages/PicnaisKit/Tests/CPUReferenceTests/Spatial, Packages/PicnaisKit/Tests/CPUReferenceTests/Composition]
forbids: [Packages/PicnaisKit/Sources/CPUReference/Bloom, Packages/PicnaisKit/Sources/CPUReference/Noise, Packages/PicnaisKit/Sources/CPUReference/JPEG, Fixtures]
checks: [swift test --package-path Packages/PicnaisKit --filter CPUReferenceTests, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

Implement the float32 CPU reference for every non-random stage except bloom, noise and JPEG, plus the evaluation order that composes all stages. This reference is the oracle for GPU parity (ADR-0003).

## Required reading

- apps/picnais/docs/specs/02_IMAGE_PROCESSING_PIPELINE.md (complete)
- apps/picnais/docs/adr/ADR-0003-swift-cpu-reference.md
- The fixture manifest of PCN-P06

## Deliverables

- sRGB transfer functions, matrix, clipping and five-point tone curve.
- Separable Gaussian, unsharp and vignette on the virtual sensor grid.
- Blend modes and premultiplied source-over composition.
- Sensor grid mapping, crop, bilinear reconstruction and the full per-layer evaluation order calling the stages of PCN-P09 through protocols you declare in `Composition/` (stub them until PCN-P09 integrates).

## Tests

Each acceptance criterion of PCN-IMG-01, 02, 03, 07 and 08 against the v1 fixtures, with tolerances read from the manifest.

## Handoff

Log in `logs/claude.json`. Coordinate the stage protocols with `gemini` (PCN-P09) through request entries; never edit their folders.
