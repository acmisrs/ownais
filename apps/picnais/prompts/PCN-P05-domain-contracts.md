---
id: PCN-P05
title: Domain values, render contracts, document v1 and layer wire format
titleEs: Dominio, contratos de render y documento v1
application: picnais
phase: PCN-F1
group: G1
role: integrator
agent: claude
prerequisites: [PCN-P04]
tasks: [PCN-CTR-01, PCN-CTR-02, PCN-CTR-03, PCN-CTR-04]
owns: [Packages/PicnaisKit/Sources/Domain, Packages/PicnaisKit/Sources/RenderContracts, Packages/PicnaisKit/Tests/DomainTests, Packages/PicnaisKit/Tests/RenderContractsTests, ownais:apps/picnais/docs/specs, ownais:apps/picnais/docs/contract-gaps.md]
forbids: [Fixtures, Packages/PicnaisKit/Sources/FixtureKit, Picnais]
checks: [swift test --package-path Packages/PicnaisKit --filter DomainTests, swift test --package-path Packages/PicnaisKit --filter RenderContractsTests, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

Freeze the shared contract v1 that every later prompt implements against: validated domain values, rendering protocols that are only prose today, the document v1 format and the explicit layer wire representation.

## Required reading

- apps/picnais/docs/specs/00_MASTER_ARCHITECTURE.md (complete)
- apps/picnais/docs/specs/macos/03_METAL_RENDER_ENGINE.md (Streaming contract, Presentation and cancellation)
- apps/picnais/docs/contract-gaps.md
- docs/coordination.md (shared contracts)

## Deliverables

- Domain: public Sendable values with validating initializers and throwing factories; `Document/` codec with sorted keys, decimal string seeds, atomic save helper and version handling; `Wire/` explicit Codable for tagged layers.
- RenderContracts: `ImageRendering`, `RenderTicket` (generation, extent, pixel format), presentation adapter, export sink with ordered strips, memory governor, typed failures and a `FakeRenderer` for UI tests.
- Specification updates in the Ownais repository: document v1 JSON Schema and example added to the master architecture; resolved gaps marked in contract-gaps.md; an entry in the decision log of your session.

## Tests

Validation rejects every invalid input named in the architecture; golden round-trip of the document example; UInt64.max seed round-trip; interrupted atomic save keeps the old file; unknown layer keys rejected with a field path.

## Handoff

Tag the contract `contract-v1` in Git. Log in `logs/claude.json`. From now on any change to these targets requires a versioned contract change (docs/coordination.md).
