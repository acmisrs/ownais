---
id: PCN-P09
title: CPU reference — bloom, deterministic noise stream and JPEG simulation
titleEs: Referencia CPU de bloom, ruido y JPEG
application: picnais
phase: PCN-F2
group: G1
role: implementer
agent: gemini
prerequisites: [PCN-P05, PCN-P06]
tasks: [PCN-IMG-04, PCN-IMG-05, PCN-IMG-06]
owns: [Packages/PicnaisKit/Sources/CPUReference/Bloom, Packages/PicnaisKit/Sources/CPUReference/Noise, Packages/PicnaisKit/Sources/CPUReference/JPEG, Packages/PicnaisKit/Tests/CPUReferenceTests/Bloom, Packages/PicnaisKit/Tests/CPUReferenceTests/Noise, Packages/PicnaisKit/Tests/CPUReferenceTests/JPEG]
forbids: [Packages/PicnaisKit/Sources/CPUReference/Color, Packages/PicnaisKit/Sources/CPUReference/Spatial, Packages/PicnaisKit/Sources/CPUReference/Composition, Fixtures]
checks: [swift test --package-path Packages/PicnaisKit --filter CPUReferenceTests, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

Implement the three stages whose numerics are the most delicate: separable bloom, the counter-based noise stream and the JPEG quantization emulation anchored to the sensor grid.

## Required reading

- apps/picnais/docs/specs/02_IMAGE_PROCESSING_PIPELINE.md (Bloom implementation, Noise, Deterministic random stream, JPEG approximation, DCT conventions and rounding, JPEG numerical example)
- apps/picnais/docs/adr/ADR-0003-swift-cpu-reference.md

## Deliverables

- Bloom extraction, vertical and radial fields and their combination.
- The 32-bit hash, the per-sample stream and YCbCr noise with read and shot terms; a published 64-value reference table in `Tests/CPUReferenceTests/Noise`.
- YCbCr conversion, 444/422/420 resampling, 8×8 DCT, half-away rounding, reconstruction and strength mix.
- The stage protocol conformances requested by `claude` in PCN-P08.

## Tests

The specification's numerical JPEG examples exactly; positive and negative half ties; odd dimensions with tiles equal to full frame; noise mean and variance over one million samples within the recorded tolerance.

## Handoff

Log in `logs/gemini.json`; record the noise tolerance formula you used as a decision so it can enter the specification.
