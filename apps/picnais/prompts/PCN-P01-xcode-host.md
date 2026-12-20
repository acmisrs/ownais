---
id: PCN-P01
title: Xcode project — AppKit host, macOS only, Apple Silicon only, real identifier, repository hygiene
titleEs: Proyecto Xcode corregido
application: picnais
phase: PCN-F0
group: G1
role: integrator
agent: claude
prerequisites: []
tasks: [PCN-FND-02, PCN-FND-03, PCN-FND-04, PCN-FND-08]
owns: [Picnais.xcodeproj, Picnais, .gitignore]
forbids: [Packages, Tools, Extensions, Fixtures]
checks: [xcodebuild -project Picnais.xcodeproj -scheme Picnais -configuration Release build, lipo -archs on the Release Picnais.app binary, plutil -p on the built Info.plist]
---
## Objective

Turn the current multiplatform SwiftUI template into the AppKit application host required by ADR-0001, restricted to macOS on Apple Silicon (ADR-0002), with the bundle identifier and minimum macOS version the owner recorded in PCN-FND-01.

## Required reading

- apps/picnais/docs/adr/ADR-0001-appkit-application-host.md
- apps/picnais/docs/adr/ADR-0002-apple-silicon-only.md
- apps/picnais/docs/repository-layout.md
- apps/picnais/docs/specs/macos/01_APPKIT_WINDOW_SYSTEM.md (Ownership)
- The current project state recorded in PCN-FND-01 and in apps/picnais/docs/contract-gaps.md

## Deliverables

- `Picnais/App/` with an `NSApplicationDelegate` entry point and an empty document window; `MyApp.swift` and `ContentView.swift` removed.
- Project settings: `SUPPORTED_PLATFORMS = macosx`, iOS and visionOS settings removed, `ARCHS = arm64` for every configuration, deployment target from ADR-0002, real bundle identifier, sandbox entitlements.
- `.gitignore` excluding `xcuserdata`, `DerivedData`, `build`; tracked `xcuserdata` removed from the index.
- `Assets.xcassets/AppIcon.appiconset` with every macOS size and appearance variants (placeholder artwork is acceptable).
- The project stays in the Xcode 27 text project format.

## Tests

Debug and Release builds succeed; `lipo -archs` prints only `arm64`; the built Info.plist shows the real identifier and `LSMinimumSystemVersion`; `codesign -d --entitlements -` shows the sandbox entitlements; launching the app opens one empty window.

## Handoff

Log the session in `logs/claude.json` with the exact commands and outputs used as evidence for each acceptance criterion, then write the Spanish handoff.
