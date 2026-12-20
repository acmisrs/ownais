# Simcas code repository layout

Construction continues in the Picnais working copy (`~/Documents/Code/Mac/Ownais/Picnais`) until the owner approves a Simcas remote. Prompts own paths in this tree. `Simcas.xcodeproj`, `Package.swift` manifests and `.github/workflows/ci.yml` belong to the integrator.

```text
Simcas.xcodeproj                       integrator (links PicnaisLookEngine + SimcasAppHost)
Simcas/App                             AppHost composition root
Packages/PicnaisKit/                   look engine, inherited through PCN-P10
  Sources/Domain
  Sources/RenderContracts
  Sources/ProfileSchema
  Sources/ProfileStore
  Sources/CPUReference
  Sources/AssetIO
  Sources/DocumentState
  Sources/MetalRenderer
  Sources/MetalKernels
  Sources/Lifecycle
  Sources/FixtureKit
  Sources/AppKitUI                     legacy PCN-P10 placeholder, unlinked from Simcas.app
Packages/SimcasKit/
  Sources/SessionDomain
  Sources/SessionState
  Sources/AudioIO
  Sources/DSPCore                      C++17 RT kernel (-fno-exceptions, -fno-rtti)
  Sources/DSP
  Sources/AudioEngine
  Sources/Mixer
  Sources/AudioExport
  Sources/SessionLooks
  Sources/VideoExport
  Sources/PresentationContracts
  Sources/AppKitUI/{Workspace,Timeline,LookInspector,Materials}  (target SimcasAppKitUI)
  Tests/<Module>Tests
  Tests/SimcasArchitectureTests
Tools/SourceCheck
Tools/Fixtures
```

## Target graph and dependency rules

Look modules in `Packages/PicnaisKit` never import `SimcasKit` session modules. Session and audio modules never import Metal look kernels or UI modules. `SimcasAppKitUI` (at `Sources/AppKitUI`) imports `PresentationContracts` and Apple UI frameworks only; `Simcas.app` links `PicnaisLookEngine` and `SimcasAppHost` only, keeping `CPUReference`, `FixtureKit` and PicnaisKit's legacy `AppKitUI` placeholder out of the application binary while preserving PicnaisKit's PCN-P10 test evidence without target-name collisions.

| Target | Direct dependencies | Frameworks / standards |
| --- | --- | --- |
| `SessionDomain` | none | Foundation, Swift 6 |
| `SessionState` | `SessionDomain` | Foundation, Swift 6 |
| `AudioIO` | `SessionDomain` | AudioToolbox, CoreAudio |
| `DSPCore` | none | C++17 (`-fno-exceptions`, `-fno-rtti`) |
| `DSP` | `DSPCore` | Accelerate |
| `AudioEngine` | `SessionDomain`, `DSP`, `AudioIO` | AVFAudio |
| `Mixer` | `SessionDomain`, `DSP` | Swift 6 |
| `AudioExport` | `SessionDomain`, `AudioIO`, `AudioEngine`, `Mixer` | Swift 6 |
| `SessionLooks` | `SessionDomain`, `SessionState`, `PicnaisKit.Domain`, `PicnaisKit.DocumentState` | Swift 6 |
| `VideoExport` | `SessionDomain`, `PicnaisKit.Domain` | AVFoundation, CoreVideo |
| `PresentationContracts` | `SessionDomain`, `PicnaisKit.Domain` | Foundation, Swift 6 |
| `SimcasAppKitUI` (`Sources/AppKitUI`) | `PresentationContracts` | AppKit |

`Packages/SimcasKit/Package.swift` enforces the target graph at compile time, and `SimcasArchitectureTests` verifies the exact manifest target table, acyclic topology, cross-package import boundaries and `Simcas.xcodeproj` composition links.

## Audio codec follow-up (SCS-P08)

Third-party OGG Vorbis and FLAC binaries from `Simuca_old/Simuca/ThirdParty/XCFrameworks` (`CSessionForgeCodecs`) remain deferred to `SCS-P08` (`SCS-AUD-01`), which owns `Packages/SimcasKit/Sources/AudioIO` and `Tests/AudioIOTests`. Any binary target or wrapper added for `AudioIO` in `Package.swift` goes through an integrator request.

## Interface replacement

A future interface rewrite replaces `Packages/SimcasKit/Sources/AppKitUI` (`SimcasAppKitUI`) and the `Simcas/App` wiring. `PresentationContracts`, `SessionState`, `SessionLooks`, `DocumentState`, `AudioEngine`, `Mixer`, `AudioExport`, `VideoExport` and `PicnaisLookEngine` stay in place.
