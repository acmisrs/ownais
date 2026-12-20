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

## Formatting and lint policy (`.swift-format`)

Formatting and linting run via the toolchain `swift-format` (`xcrun swift-format lint --strict --recursive Picnais Packages Tools`) in CI without comment-based lint suppressions (`docs/source-code-policy.md`). The repository root `.swift-format` file sets `indentation.spaces: 4` (matching Xcode defaults), `lineLength: 140` (accommodating Swift 6 typed-throws signatures and unit-qualified parameter names without artificial wraps), and enables strict safety rules (`NeverForceUnwrap`, `NeverUseForceTry`, `NeverUseImplicitlyUnwrappedOptionals`, `AlwaysUseLiteralForEmptyCollectionInit`, `NoEmptyLinesOpeningClosingBraces`, `NoBlockComments`).

Every disabled (`false`) rule in `.swift-format` is recorded here rather than in source files:

| Disabled rule | Reason |
| --- | --- |
| `AllPublicDeclarationsHaveDocumentation` | Documentation comments are strictly prohibited by `docs/source-code-policy.md`; API explanations live in Markdown specifications. |
| `BeginDocumentationCommentWithOneLineSummary` | Documentation comments are strictly prohibited by `docs/source-code-policy.md`. |
| `ValidateDocumentationComments` | Documentation comments are strictly prohibited by `docs/source-code-policy.md`. |
| `NoLeadingUnderscores` | Matches the `swift-format` default so underscore-prefixed internal storage or compiler-interfacing symbols remain allowed without comment suppressions. |
| `OmitExplicitReturns` | Matches the `swift-format` default so explicit `return` statements remain permitted in single-expression functions and closures for clarity. |
| `UseEarlyExits` | Matches the `swift-format` default so short symmetrical `if`/`else` branches are not forced into `guard` statements where readability suffers. |
| `UseWhereClausesInForLoops` | Matches the `swift-format` default so explicit `if` filtering inside loops (for example in `Tools/SourceCheck` lexers) remains clear without comment suppressions. |

## Continuous integration (`.github/workflows/ci.yml`)

Every pull request and push to `main` runs on the GitHub-hosted Apple Silicon runner `xcode-27` (`arm64`, Xcode 27, Swift 6.4), matching the `Picnais.xcodeproj/project.xcproj` project format introduced in Xcode 27. The workflow verifies `uname -m == arm64`, executes `swift test --package-path Tools/SourceCheck`, `swift run --package-path Tools/SourceCheck source-check .`, `xcrun swift-format lint --strict --recursive Picnais Packages Tools`, `swift build` and `swift test` for `Packages/PicnaisKit` with `-Xswiftc -warnings-as-errors`, and `xcodebuild test` for scheme `Picnais` on `platform=macOS,arch=arm64` with ad-hoc signing (`CODE_SIGN_IDENTITY=- CODE_SIGNING_REQUIRED=NO DEVELOPMENT_TEAM=""`).
