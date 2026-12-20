# Simuca construction plan

Structured source: `apps/simuca/plan/phases.json`, `apps/simuca/plan/tasks.json` and `apps/simuca/prompts/`. This document explains the order; the panel shows live status.

## Current state (2026-12-20)

The Simuca code repository is `acmisrs/simuca`, local copy `~/Documents/Code/Mac/Ownais/Simuca/Simuca`.

- Architecture Docs 00–10 are frozen at v1.0.0 (`DEC-025`, R1 GO).
- Prompts P00–P13 are DONE. Milestone M1 is READY WITH CONDITIONS.
- Present in code: Universal 2 workspace, seven SessionForge packages, domain models, `.simuca` persistence, audio and codec/HEVC spikes, AppKit 7-zone shell, ThemeManager, Spanish catalog, CI.
- Not started: streaming decoder, Finder import, timeline, production DSP, mixer, Audio Unit host, lossless export, HEVC product export, full themes.
- Open M1 conditions: x86_64 runtime pass, two manual player matrices, HEVC speed gap moved to P32 (`9.8×` / `7.9×` at 1080p versus the `10×` gate).
- `DEC-003` distribution remains provisional. The DJ canon gallery was empty at the last documented check (`RISK-016`).
- Lakshana remains the historical board. Ownais is now the planning source for the Masific admin panel.

Picnais, the first Ownais application, is in phase PCN-F2 at 44.9 % of current scope: foundations and contracts done, CPU reference and import in progress, Metal and UI not started.

## Phases

| Phase | Goal | Gate |
| --- | --- | --- |
| SMC-F0 Cimientos y especificación | Import the plan to Ownais; keep P00–P13 evidence | Plan validates; M1 record preserved |
| SMC-F1 Importación, streaming y timeline | Decode, import, play, draw a long session | 100-track session imports and plays |
| SMC-F2 DSP y transiciones | Curves, shelves, stack, editor | RT/offline match within −110 dBFS |
| SMC-F3 Mixer y sonoridad | Strips, BS.1770, limiter, mixer UI | Loudness tolerances met |
| SMC-F4 Audio Units | AUv2/AUv3 host, state, crash recovery | AU round-trip and kill-bypass |
| SMC-F5 Exportación de audio | WAV/FLAC, metadata, cancel | Lossless export matches playback |
| SMC-F6 Vídeo, temas y accesibilidad | HEVC still-cover, themes, a11y | Joint R5 gate |
| SMC-F7 Calidad y lanzamiento 1.0 | Stress, signing, owner acceptance | Notarized Simuca 1.0 |
| SMC-F8 Integración en un programa | Host Picnais and Simuca as capabilities | Future; owner decisions first |
| SMC-F9 Extensión del programa | Capability registry for later modules | Future |

## Parallel groups

Inside a phase, prompts of the same group own disjoint paths. Example: SMC-P14 and SMC-P15 both follow SMC-P13 and do not share folders.

## Agents

Claude remains the Ownais integrator. Gemini historically implemented Simuca. Grok imported this plan. acmis owns SMC-OWN-01.

## Risks

- Mixing Simuca 1.0 with Picnais 1.0 before either ships would slip both dates.
- Platform baselines differ: Simuca macOS 13 Universal 2; Picnais macOS 26 Apple Silicon.
- HEVC still-cover export missed the 10× real-time spike gate.
- Publication of this plan to masific.com/admin needs a Plasmia tab and owner approval.
