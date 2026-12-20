# Simcas product vision

## Purpose

Simcas is the personal macOS program that unifies Picnais and Simuca. It builds non-destructive video sessions: imported instrumentals or songs sit on a timeline, transitions mix them with selectable curves and stacked treatments, and each still or cover is presented through the Picnais look engine. The original files stay untouched. A Simcas document stores the session recipe, look recipes, bookmarks and disposable caches.

## Users

A single owner today (acmis), working on an Apple Silicon Mac with macOS 26 and Liquid Glass, who wants to assemble long music sessions as video without a full DAW or a non-linear video editor.

## Principles

- Non-destructive: originals are read-only and identified by bookmark and digest.
- Deterministic: real-time playback and offline export share one audio definition and one look evaluation.
- Modular: each engine owns its contracts. The interface talks only to presentation contracts, so the graphical interface can be replaced without rewriting audio, looks or export.
- Native: AppKit host and Liquid Glass materials on macOS 26; no SwiftUI-first architecture.
- Private: no network access, no telemetry, sandboxed with user-selected file access.
- Isolated look engine: Picnais camera profiles, CPU reference and Metal rendering stay a look module. Session audio never imports look internals.

## Scope now

macOS 26 on Apple Silicon. Import audio and images, timeline, selectable audio transitions, mixer and loudness, Picnais looks on stills including a two-image presentation, HEVC video export with the mixed session, Spanish UI, Developer ID signing.

Construction starts from the Picnais repository after PCN-P10: foundations, contracts, profiles schema, CPU reference and AssetIO are already done. Remaining photo-only Picnais 1.0 host work continues as Simcas look-engine and host work.

## Future scope

- A non-linear video editor inside Simcas.
- Additional look or session capabilities registered as isolated modules.
- Calibration of Picnais camera profiles.

These phases are planned and excluded from current progress.

## Non-goals

Full DAW recording, MIDI sequencing, live DJ controllers, platform upload, stem separation, AI generation, Intel Macs, iOS, cloud accounts, Dai Mach. A full video editor is future scope, not current work.
