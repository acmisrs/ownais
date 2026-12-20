# ADR-0002: Isolate the interface behind presentation contracts

Status: Accepted (2026-12-20)

Tasks: SCS-FND-01, SCS-UI-01, SCS-UI-02, SCS-UI-03

## Context

The owner wants to change the graphical interface later without losing functionality or rewriting engines.

## Decision

- AppKitUI depends only on PresentationContracts.
- PresentationContracts publishes snapshots and accepts commands.
- LookEngine, AudioEngine, DSP, VideoExport and persistence never import AppKitUI.
- AppHost is the only composition root.
- A UI replacement rewrites AppKitUI and AppHost wiring.

## Consequences

Interface prompts own AppKitUI paths only. Engine tests run without windows. A contract test fails if AppKitUI imports an engine module.

## Alternatives

- Let panels call DocumentState and DSP directly: rejected because a restyle would touch engines.
- SwiftUI-first interface: rejected by the AppKit host decision.
