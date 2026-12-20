---
id: SCS-P06
title: Metal look foundation and kernels
titleEs: Base Metal y kernels de look
application: simcas
phase: SCS-F1
group: G2
role: implementer
agent: claude
recommendedModel: Gemini Carbon
recommendedThinking: High
modelNote: Alternativa a Neon: Carbon High, porque los kernels Metal deben igualar la referencia CPU.
prerequisites: [SCS-P05]
tasks: [SCS-LOK-05]
owns: [Packages/PicnaisKit/Sources/MetalRenderer/Device, Packages/PicnaisKit/Sources/MetalRenderer/Resources, Packages/PicnaisKit/Sources/MetalKernels, Packages/PicnaisKit/Tests/MetalRendererTests/Device, Packages/PicnaisKit/Tests/MetalKernelsTests]
forbids: [Packages/SimcasKit/Sources/AppKitUI, Packages/SimcasKit/Sources/DSP]
checks: [swift test --package-path Packages/PicnaisKit --filter MetalKernelsTests]
---
## Objective

Port look kernels to Metal against the CPU reference.

## Required reading

- apps/picnais/docs/specs/macos/03_METAL_RENDER_ENGINE.md
- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md

## Deliverables

- Implementation or planning artifacts named by the covered tasks.
- Tests that prove the acceptance criteria.
- No comments in authored source.

## Tests

- MetalKernelsTests pass.

## Handoff

Log in `logs/claude.json`.
