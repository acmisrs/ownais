# Simuca product vision

## Purpose

Simuca builds non-destructive continuous music sessions of one to four hours from independent MP3, WAV, OGG Vorbis and FLAC files. It applies stackable volume and EQ transitions, BS.1770 / EBU R128 loudness levelling and AUv2/AUv3 inserts, then exports lossless WAV/FLAC and a still-cover HEVC video. Original files are never modified. A `.simuca` package stores the session recipe, bookmarks and disposable caches.

## Users

A single owner-producer today (acmis), working on a Mac, who wants to assemble long sessions and export a YouTube-ready video without a full DAW or NLE. A short-form editor reuses the same session for vertical or square cuts.

## Principles

- Non-destructive: sources stay on disk and are identified by bookmark and fingerprint.
- Deterministic: real-time playback and offline export share one DSP definition.
- Bounded streaming: long sessions never load every decoded track into RAM.
- Native: AppKit host; no Mac Catalyst and no SwiftUI-first architecture.
- Private: no runtime network, no paid services, no telemetry.

## Scope now

macOS 13 or later, Universal 2 (`arm64` and `x86_64`). Import, timeline, transitions, mixer, Audio Units, lossless audio export, still-cover HEVC video, Spanish UI, Developer ID signing. Current construction state: specification frozen and milestone M1 complete with conditions; next work is P14 and P15.

## Future scope

- Simuca v1.1: VST3 if the P28 verdict is go, beat grid, English UI, MP3 export, extra transition filters.
- Program integration with Picnais and later capabilities, planned in [the integration report](reports/2026-12-20-integracion-programa.md) and [the scalable program report](reports/2026-12-20-programa-escalable.md). That work is future scope until the owner accepts the program decisions.

## Non-goals

Full non-linear video editing, recording, MIDI sequencing, live DJ controllers, platform upload, stem separation, AI audio, destructive editing, iOS, cloud accounts. Dai Mach is outside this application.
