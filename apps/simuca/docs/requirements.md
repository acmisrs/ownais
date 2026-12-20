# Simuca requirements

Requirement IDs keep the frozen Simuca register `REQ-001`–`REQ-083`. Detailed acceptance text lives in the Simuca code repository `docs/01-product-requirements.md`. This file is the Ownais traceability view.

## Functional

| ID | Requirement | Tasks |
| --- | --- | --- |
| REQ-001–REQ-004 | Import Finder drops and folders; accept MP3, WAV, OGG and FLAC; keep order and UUIDs; validate off the main thread. | SMC-LIB-01, SMC-LIB-02 |
| REQ-005–REQ-011 | Timeline fields, missing/modified sources, zoom, scroll, edit, relink, undo. | SMC-TML-01, SMC-TML-02, SMC-TML-03, SMC-LIB-02 |
| REQ-012–REQ-013 | Play from any frame; locate by time stored as `Int64` frames. | SMC-TML-02, SMC-TML-03 |
| REQ-015–REQ-021 | Volume curves, shelves, ordered stack, influence, duration, factory and user presets. | SMC-DSP-03, SMC-DSP-04, SMC-DSP-05, SMC-DSP-06 |
| REQ-023–REQ-027 | Channel stages, loudness, auto-level, master bus, meters. | SMC-MIX-01, SMC-MIX-02, SMC-MIX-03 |
| REQ-028–REQ-030 | Discover, host, persist and survive AUv2/AUv3. | SMC-PLG-01, SMC-PLG-02, SMC-PLG-03 |
| REQ-032–REQ-036 | WAV/FLAC export, SRC, dither, RT/offline parity, honesty copy. | SMC-EXP-02, SMC-EXP-03, SMC-EXP-04 |
| REQ-037–REQ-050 | Still-cover video presets, 8K gate, HEVC, DJ cover framing. | SMC-VID-01 |
| REQ-055–REQ-060 | AppKit workspace, Spanish UI, dual themes, WCAG AA. | SMC-UI-02, SMC-UI-03, SMC-QLT-01 |
| REQ-061–REQ-063 | `.simuca` package, migration, bookmarks. | SMC-FND-05, SMC-QLT-03 |
| REQ-071 | Never modify source audio or images. | SMC-LIB-02, SMC-EXP-03 |

v1.1 items stay out of current tasks: REQ-014 beat grid, REQ-022 extra filters, REQ-031 VST3, REQ-053 MP3 tags, REQ-069 English UI, REQ-076 ProRes templates.

## Non-functional

| ID | Requirement | Tasks |
| --- | --- | --- |
| REQ-PER-01 | Main-thread blockage ≤ 250 ms; timeline p95 near 16.7 ms on the reference Mac. | SMC-LIB-02, SMC-TML-03, SMC-QLT-02 |
| REQ-MEM-01 | At most four open decoders; 4 h / 100 tracks within the documented RSS budget. | SMC-TML-02, SMC-QLT-02 |
| REQ-PAR-01 | Real-time and offline audio null within −110 dBFS on the internal path. | SMC-DSP-06, SMC-EXP-02 |
| REQ-ACC-01 | VoiceOver, keyboard, Increase Contrast, Reduce Motion. | SMC-QLT-01 |
| REQ-SEC-01 | Developer ID and Hardened Runtime; plugin isolation; no secrets in the repo. | SMC-FND-04, SMC-QLT-03 |
| REQ-PRV-01 | No runtime network and no telemetry. | SMC-UI-02, SMC-QLT-02 |
| REQ-SRC-01 | Zero comments in authored source. | SMC-FND-04 |

## Constraints

- Current Simuca 1.0 baseline remains macOS 13 Universal 2 until the owner changes it.
- AppKit host; C/C++17 real-time DSP core.
- Planning and publication follow Ownais. Code stays in `acmisrs/simuca`.

## Traceability

Every current-scope task in `plan/tasks.json` maps to one prompt. Historical tasks SMC-PLN-01 to SMC-UI-02 are done from the Simuca M0/M1 record. Integration tasks SMC-INT-* are future scope.
