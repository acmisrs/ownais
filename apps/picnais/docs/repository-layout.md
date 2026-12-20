# Picnais code repository layout

Target layout after phase PCN-F0. Construction prompts own paths in this tree; the builder rejects overlapping ownership inside a parallel group. The Xcode project itself is not stored in Ownais.

```text
Picnais.xcodeproj                 integrator
Picnais/
  App/Composition                 AppHost composition root
  App/Services                    macOS Services provider
  App/Lifecycle                   lifecycle wiring
  Info.plist                      document types, UTType declarations
  Picnais.entitlements
  Assets.xcassets                 AppIcon
Packages/PicnaisKit/
  Package.swift                   integrator
  Sources/Domain                  domain values, document format, layer wire format
  Sources/RenderContracts
  Sources/FixtureKit              fixture corpus reader and comparators
  Sources/ProfileSchema
  Sources/ProfileStore
  Sources/CPUReference/{Color,Spatial,Bloom,Noise,JPEG,Composition}
  Sources/AssetIO
  Sources/DocumentState
  Sources/MetalRenderer/{Device,Resources,Graph,Preview,Export}
  Sources/MetalKernels/{Color,Spatial,Bloom,Noise,JPEG,Blend}
  Sources/AppKitUI/{Workspace,Panels,Materials,Presentation,ExportQueue,Import}
  Sources/Lifecycle
  Tests/<Module>Tests[/<area>]
  Tests/ParityTests
  Tests/IntegrationTests
Extensions/QuickLookThumbnail
Fixtures/                         versioned fixture corpus
Tools/SourceCheck                 SwiftSyntax comment check
Tools/Fixtures                    fixture generation
Tools/Benchmarks
Tools/Release                     signing and notarization scripts
Reports/{Performance,Memory,Parity,Accessibility,Release}
.github/workflows                 CI
.swift-format
.gitignore
```

## Dependency rules

`Domain` depends on nothing. `RenderContracts` depends on `Domain`. Renderers, stores and UI depend on contracts, never on each other's implementation, except `AppHost` which composes everything. `CPUReference` depends on `Domain`, `RenderContracts` and `ProfileSchema` only and is the numerical oracle. `MetalKernels` holds `.metal` sources only. The rules are enforced by `Package.swift` target dependencies (PCN-FND-05).
