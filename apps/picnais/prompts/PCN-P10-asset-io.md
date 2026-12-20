---
id: PCN-P10
title: AssetIO — security-scoped import, orientation, ICC conversion, digests and immutable originals
titleEs: Importación de imágenes
application: picnais
phase: PCN-F2
group: G1
role: implementer
agent: grok
prerequisites: [PCN-P05]
tasks: [PCN-IMG-09]
owns: [Packages/PicnaisKit/Sources/AssetIO, Packages/PicnaisKit/Tests/AssetIOTests]
forbids: [Packages/PicnaisKit/Sources/Domain, Picnais, Fixtures/v1]
checks: [swift test --package-path Packages/PicnaisKit --filter AssetIOTests, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

Import photographs without ever modifying them: canonical orientation, conversion of embedded ICC profiles into extended linear Rec.709, content digest and staged immutable bytes.

## Required reading

- apps/picnais/docs/specs/00_MASTER_ARCHITECTURE.md (State and data flow step 1)
- apps/picnais/docs/specs/02_IMAGE_PROCESSING_PIPELINE.md (Coordinates and color, Color management boundaries)

## Deliverables

- An actor that acquires security-scoped access, reads orientation and ICC metadata, computes SHA-256 and stages bytes off the main thread.
- ImageIO and ColorSync based decode into straight linear RGBA float with metadata recording an assumed sRGB transfer for untagged input.
- Typed errors for unsupported HDR, unreadable files and oversize dimensions, checked before allocation.
- Test images for the eight EXIF orientations and two ICC profiles under `Tests/AssetIOTests/Resources`.

## Tests

The acceptance criteria of PCN-IMG-09, including a byte comparison of the original after import.

## Handoff

Log in `logs/grok.json`.
