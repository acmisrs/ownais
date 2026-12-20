# Simuca architecture

## Scope and decisions

Simuca is a native macOS session studio. It imports audio, builds a non-destructive timeline, renders transitions and mix in a real-time-safe DSP core, hosts Audio Units, and exports lossless audio plus still-cover HEVC video. The frozen source specifications are Docs 00–10 in the Simuca code repository. This document is the Ownais architecture import.

Current 1.0 baseline: macOS 13+, Universal 2, AppKit, C/C++17 DSP, `.simuca` package, bundle ID `com.masific.simuca`.

## Dependency graph

Arrows point from consumer to dependency.

```text
SimucaApp -> SessionForgeUI, SessionForgeAudio, SessionForgeVideo, SessionForgePersistence, SessionForgeDomain
SessionForgeUI -> SessionForgeDomain, SessionForgeInfrastructure
SessionForgeAudio -> SessionForgeDomain, SessionForgeDSP, SessionForgeInfrastructure
SessionForgeVideo -> SessionForgeDomain, SessionForgeInfrastructure
SessionForgePersistence -> SessionForgeDomain, SessionForgeInfrastructure
SessionForgeDSP -> C++17, Accelerate
SessionForgeDomain -> Foundation
```

UI never imports audio, video or persistence frameworks. Domain imports Foundation only. Audio and video meet only in the app export coordinator.

## Values and boundaries

Session time is `Int64` frames at the session sample rate. Sources are referenced, never copied into the package. Cross-thread payloads are Sendable snapshots. The RT callback allocates nothing, takes no locks and performs no I/O.

## Data flow

```text
Finder drop -> import probe -> Track UUID + bookmark
  -> timeline / mixer / transitions
  -> SessionRenderSnapshot
  -> RT playback or offline AudioRenderer
  -> optional VideoExportManager
  -> atomic output file
```

## Persistence and concurrency

`.simuca` is a directory package: `manifest.json`, backups, plugin states, artwork, disposable cache. Saves are atomic. Playback uses at most four open decoders. Analysis and export run off the main thread.

## Delivery gates

- M1 foundation: done with conditions.
- Later gates follow SMC-F1 to SMC-F7.
- Program integration is specified only as future work in [ADR-0002](../adr/ADR-0002-modular-program-host.md).
