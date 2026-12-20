---
id: PCN-P02
title: PicnaisKit package — one target per module with enforced dependencies and test infrastructure
titleEs: Paquete PicnaisKit y pruebas
application: picnais
phase: PCN-F0
group: G2
role: integrator
agent: claude
prerequisites: [PCN-P01]
tasks: [PCN-FND-05, PCN-FND-06]
owns: [Packages/PicnaisKit, Fixtures/README.md]
forbids: [Tools, Picnais/App, .github]
checks: [swift build --package-path Packages/PicnaisKit, swift test --package-path Packages/PicnaisKit, xcodebuild -project Picnais.xcodeproj -scheme Picnais -destination platform=macOS test]
---
## Objective

Create the Swift package that holds every module of the master architecture as a separate target with exactly the dependencies of the dependency graph, plus one test target per module and FixtureKit.

## Required reading

- apps/picnais/docs/specs/00_MASTER_ARCHITECTURE.md (Dependency graph, Contract completion and integration)
- apps/picnais/docs/repository-layout.md
- docs/source-code-policy.md

## Deliverables

- `Packages/PicnaisKit/Package.swift` with targets Domain, RenderContracts, ProfileSchema, ProfileStore, AssetIO, DocumentState, CPUReference, FixtureKit, MetalKernels, MetalRenderer, Lifecycle and AppKitUI, Swift 6 language mode and complete strict concurrency.
- One placeholder public type per module and one passing test per test target.
- A dependency test that inspects the package graph and source imports and fails if Domain or RenderContracts import AppKit, Metal, CoreImage, CoreData or SwiftData.
- FixtureKit with `Fixture.load(id:version:)` returning a typed error for missing fixtures.
- The app target links PicnaisKit through the AppHost composition root only.

## Tests

`swift test` and `xcodebuild test` pass; the dependency test fails when a forbidden import is added in a scratch branch (record the failing output as evidence).

## Handoff

Log the session in `logs/claude.json` with one evidence item per acceptance criterion and write the Spanish handoff.
