---
id: PCN-P17
title: Integration — MetalRenderer presentation and export queue in the AppKit workspace
titleEs: Integración del motor en la interfaz
application: picnais
phase: PCN-F4
group: G1
role: integrator
agent: claude
prerequisites: [PCN-P15, PCN-P16]
tasks: [PCN-MAC-06, PCN-MAC-07]
owns: [Packages/PicnaisKit/Sources/AppKitUI/Presentation, Packages/PicnaisKit/Sources/AppKitUI/ExportQueue, Picnais/App/Composition, Packages/PicnaisKit/Tests/IntegrationTests]
forbids: [Packages/PicnaisKit/Sources/AppKitUI/Import, Packages/PicnaisKit/Sources/Lifecycle, Extensions, Picnais/App/Services]
checks: [xcodebuild -project Picnais.xcodeproj -scheme Picnais -destination platform=macOS test, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

This Picnais prompt is superseded. Do not implement the photo-only Picnais 1.0 host. First run SCS-P21 to unify Picnais and Simuca and rename the program to Simcas. Then continue in SCS-P13 under the Simcas plan. Keep look mathematics in the Picnais specifications.

## Required reading

- apps/picnais/docs/specs/00_MASTER_ARCHITECTURE.md (Contract completion and integration)
- apps/picnais/docs/specs/macos/03_METAL_RENDER_ENGINE.md (Presentation and cancellation, Streaming contract)
- Handoffs of PCN-P15 and PCN-P16

## Deliverables

- Main-actor presentation adapter that accepts only matching generations and keeps the last valid frame.
- Export queue panel bound to export jobs with pause, resume, cancel and retry.
- AppHost composition root wiring DocumentState, ProfileStore, AssetIO and MetalRenderer.

## Tests

Integration tests for stale tickets and frozen export inputs; a run with the Main Thread Checker and Metal API validation enabled.

## Handoff

Log in `logs/claude.json`.
