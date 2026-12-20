---
id: PCN-P06
title: Platform-neutral fixture corpus format and reference vectors v1
titleEs: Corpus de fixtures v1
application: picnais
phase: PCN-F1
group: G1
role: implementer
agent: gemini
prerequisites: [PCN-P04]
tasks: [PCN-CTR-05, PCN-CTR-06]
owns: [Fixtures, Tools/Fixtures, Packages/PicnaisKit/Sources/FixtureKit, Packages/PicnaisKit/Tests/FixtureKitTests]
forbids: [Packages/PicnaisKit/Sources/Domain, Packages/PicnaisKit/Sources/RenderContracts, Picnais]
checks: [swift test --package-path Packages/PicnaisKit --filter FixtureKitTests, swift run --package-path Tools/Fixtures generate-fixtures --verify]
---
## Objective

Define how reference inputs and expected outputs are stored so that macOS, Android and Web can share them, and generate the v1 acceptance vectors.

## Required reading

- apps/picnais/docs/specs/02_IMAGE_PROCESSING_PIPELINE.md (Composition and validation, Acceptance vectors)
- apps/picnais/docs/specs/00_MASTER_ARCHITECTURE.md (Delivery gates)
- apps/picnais/docs/contract-gaps.md (fixture format)

## Deliverables

- `Fixtures/v1/manifest.json`: id, version, description, input and expected files with SHA-256, width, height, channel layout and tolerance per fixture.
- Raster files as little-endian float32 RGBA with no header; dimensions live in the manifest.
- `Tools/Fixtures`: a Swift executable that regenerates the corpus deterministically.
- FixtureKit reading the manifest and verifying every digest.
- A Markdown specification of the format proposed to `claude` through a request entry (the integrator files it in the Ownais repository).

## Tests

Regeneration produces identical digests; a corrupted byte fails the digest check; every vector listed in the pipeline acceptance section exists.

## Handoff

Log in `logs/gemini.json` with the generated manifest digest as evidence and write the Spanish handoff.
