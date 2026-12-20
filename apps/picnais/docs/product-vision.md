# Picnais product vision

## Purpose

Picnais makes imported photographs look as if they had been taken with specific early digital cameras (first profiles: Sony DSC-F505 and Nikon Coolpix 950) and applies optical effects such as bloom, softness, vignetting, sensor noise and JPEG artifacts. Every change is reversible: the original file is never modified; a Picnais document stores a recipe of layers that renders the result on demand.

## Users

A single photographer-owner today (acmis), working on a recent Apple Silicon Mac, who wants a fast, native, fully offline tool. Later, the same recipes on Android and in the browser.

## Principles

- Non-destructive: originals are read-only, identified by SHA-256; exports are new files.
- Honest emulation: values derived from published hardware facts are labelled; authored (aesthetic) coefficients are labelled as authored until a calibration program measures them ([ADR-0005](adr/ADR-0005-authored-coefficients-and-calibration.md)).
- Deterministic: the same document, profile and settings produce the same pixels within documented tolerances, on CPU and GPU.
- Native: AppKit host and Metal rendering on macOS ([ADR-0001](adr/ADR-0001-appkit-application-host.md)); no web views for the core interface.
- Private: no network access, no telemetry, sandboxed with user-selected file access.

## Scope now

macOS desktop application for Apple Silicon only ([ADR-0002](adr/ADR-0002-apple-silicon-only.md)): import, layer stack, camera profiles, live preview, tiled export, Finder and Quick Look integration, release build signed and notarized.

## Future scope

- Calibration program with the real cameras (phase PCN-F6).
- Android port (phase PCN-F7) and Web port (phase PCN-F8), sharing profiles, document format and reference vectors.

These phases are planned but excluded from current progress.

## Non-goals

RAW development, general photo management, cloud sync, AI generation, Intel Macs, iOS and visionOS.
