# Simcas architecture

## Scope and decisions

Simcas is one AppKit program. Picnais supplies the look engine. Simuca supplies the session, transition and video-export engine. The host owns lifecycle, documents and composition. The interface is a replaceable client of presentation contracts.

Construction continues in the Picnais working copy after PCN-P10. New session modules live beside PicnaisKit. Shared look contracts already frozen as `contract-v1` stay in force.

## Dependency graph

Arrows point from consumer to dependency.

```text
AppHost -> AppKitUI, SessionState, LookState, AudioEngine, LookEngine, VideoExport
AppKitUI -> PresentationContracts
PresentationContracts -> SessionDomain, LookDomain
SessionState -> SessionDomain
LookState -> LookDomain
AudioEngine -> SessionDomain, DSP, AudioIO
LookEngine -> LookDomain, RenderContracts, MetalRenderer, CPUReference, ProfileStore, AssetIO
VideoExport -> SessionDomain, LookDomain
DSP -> C++17, Accelerate
SessionDomain -> Foundation
LookDomain -> Foundation
```

AppKitUI never imports Metal, DSP, AudioIO, ProfileStore or persistence implementations. LookEngine never imports DSP. AudioEngine never imports Metal look kernels. AppHost is the only composition root.

## Values and boundaries

Session time is `Int64` frames at the session sample rate. Look recipes keep Picnais document values: UUID identity, SHA-256 content identity, ordered layers. A timeline image clip stores a look document identifier, not a baked raster. Cross-actor payloads are Sendable snapshots. The RT callback allocates nothing, takes no locks and performs no I/O.

## Data flow

```text
Finder drop -> AudioIO or AssetIO -> bookmark + digest
  -> SessionState timeline / transitions / mixer
  -> selected image clip -> LookState recipe
  -> LookEngine preview
  -> AudioEngine RT or offline render
  -> VideoExport evaluates looks at clip times and muxes HEVC
```

## Persistence and concurrency

A `.simcas` package stores `manifest.json`, the session recipe, look recipes, bookmarks and disposable caches. Picnais `.picnais` profiles remain profile files. Saves are atomic. Playback keeps a bounded decoder pool. Look preview, analysis and export run off the main thread.

## Interface isolation

PresentationContracts publishes immutable session snapshots, look snapshots, transport commands and export commands. AppKitUI binds those values to windows and panels. A later interface rewrite replaces AppKitUI and AppHost wiring only.

## Delivery gates

1. Freeze presentation contracts and the Simcas package layout.
2. Finish the look engine on the Picnais CPU and Metal path, including two-image presentation.
3. Finish streaming playback and selectable transitions with RT/offline parity.
4. Bind looks to image clips without baking pixels into the session.
5. Export audio and HEVC from frozen snapshots.
6. Replace or restyle AppKitUI against the same presentation contracts as the isolation proof.
