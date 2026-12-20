---
id: PCN-P15
title: AppKit workspace — document window, Metal canvas, floating panels and material system on the fake renderer
titleEs: Interfaz AppKit con renderizador falso
application: picnais
phase: PCN-F3
group: G1
role: implementer
agent: gemini
prerequisites: [PCN-P12]
tasks: [PCN-MAC-02, PCN-MAC-03, PCN-MAC-04, PCN-MAC-05]
owns: [Packages/PicnaisKit/Sources/AppKitUI/Workspace, Packages/PicnaisKit/Sources/AppKitUI/Panels, Packages/PicnaisKit/Sources/AppKitUI/Materials, Packages/PicnaisKit/Tests/AppKitUITests]
forbids: [Packages/PicnaisKit/Sources/MetalRenderer, Packages/PicnaisKit/Sources/MetalKernels, Packages/PicnaisKit/Sources/DocumentState, Picnais/App]
checks: [swift test --package-path Packages/PicnaisKit --filter AppKitUITests, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

This Picnais prompt is superseded. Do not implement the photo-only Picnais 1.0 host. First run SCS-P21 to unify Picnais and Simuca and rename the program to Simcas. Then continue in SCS-P14 under the Simcas plan. Keep look mathematics in the Picnais specifications.

## Required reading

- apps/picnais/docs/specs/macos/01_APPKIT_WINDOW_SYSTEM.md (complete)
- apps/picnais/docs/specs/macos/02_MATERIAL_DESIGN_SYSTEM.md (complete)
- apps/picnais/docs/adr/ADR-0001-appkit-application-host.md
- apps/picnais/docs/contract-gaps.md (panel layout schema, material tokens)

## Deliverables

- Document window controller and a CAMetalLayer canvas view presenting FakeRenderer output.
- NSPanel subclasses for layer stack, profile inspector, scopes and export queue with PanelID state, snapping, collapse, attach and Escape cancel.
- Material descriptors with NSGlassEffectView on macOS 26 and the specified fallbacks.
- Proposals for the persisted layout schema and the material token table sent to `claude` as requests.

## Tests

Geometry unit tests with exact point values; snapshot tests in light and dark at 1x and 2x; accessibility label tests for every control.

## Handoff

Log in `logs/gemini.json`. Never import SwiftUI.
