# Simcas code repository layout

Construction continues in the Picnais working copy. Prompts own paths in this tree. The Xcode project belongs to the integrator.

```text
Picnais.xcodeproj                      integrator
Picnais/App                            AppHost composition root
Packages/PicnaisKit/                   look engine, already started
  Sources/Domain
  Sources/RenderContracts
  Sources/ProfileSchema
  Sources/ProfileStore
  Sources/CPUReference
  Sources/AssetIO
  Sources/DocumentState
  Sources/MetalRenderer
  Sources/MetalKernels
Packages/SimcasKit/
  Sources/SessionDomain
  Sources/SessionState
  Sources/AudioIO
  Sources/DSP
  Sources/AudioEngine
  Sources/VideoExport
  Sources/PresentationContracts
  Sources/AppKitUI/{Workspace,Timeline,LookInspector,Materials}
  Tests/<Module>Tests
Tools/SourceCheck
```

## Dependency rules

Look modules never import SimcasKit session modules. Session modules never import Metal look kernels. AppKitUI imports PresentationContracts only. AppHost wires concrete implementations. Package.swift target dependencies enforce the graph.

## Interface replacement

A future interface rewrite replaces `Sources/AppKitUI` and the AppHost wiring. PresentationContracts, SessionState, LookState, AudioEngine, LookEngine and VideoExport stay in place.
