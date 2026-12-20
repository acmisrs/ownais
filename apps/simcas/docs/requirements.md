# Simcas requirements

Requirement IDs are stable. Detailed contracts live in the specifications. Acceptance criteria per task live in `apps/simcas/plan/tasks.json`.

## Functional

| ID | Requirement | Tasks |
| --- | --- | --- |
| REQ-PLN-01 | Ownais lists Simcas as an application whose plan starts from Picnais after PCN-P10. | SCS-PLN-01, SCS-PLN-02, SCS-PLN-03 |
| REQ-FND-01 | Presentation contracts isolate the interface from audio, look and export engines. | SCS-FND-01, SCS-FND-02 |
| REQ-LOK-01 | Install and pin Picnais camera profiles; evaluate a look recipe on one or two source images. | SCS-LOK-01, SCS-LOK-02, SCS-LOK-03, SCS-LOK-04 |
| REQ-LOK-02 | Metal look rendering matches the Picnais CPU reference within documented tolerances. | SCS-LOK-05, SCS-LOK-06, SCS-LOK-07 |
| REQ-SES-01 | Import MP3, WAV, OGG Vorbis and FLAC without modifying originals. | SCS-AUD-01 |
| REQ-SES-02 | Place clips on a timeline and play a session by streaming. | SCS-TML-01, SCS-TML-02 |
| REQ-TRN-01 | Mix adjacent clips with selectable transition forms: volume curves, shelf exchange and an ordered stack. | SCS-DSP-01, SCS-DSP-02 |
| REQ-MIX-01 | Per-track gain and BS.1770 / EBU R128 loudness levelling. | SCS-MIX-01 |
| REQ-UI-01 | The interface edits the session and opens a look for the selected image through presentation contracts only. | SCS-UI-01, SCS-UI-02, SCS-UI-03 |
| REQ-EXP-01 | Export lossless audio and an HEVC video whose soundtrack is the mixed session and whose pictures are the evaluated looks. | SCS-EXP-01, SCS-VID-01 |
| REQ-QLT-01 | Signed arm64 build accepted by the owner. | SCS-QLT-01, SCS-QLT-02, SCS-QLT-03 |

## Non-functional

| ID | Requirement | Tasks |
| --- | --- | --- |
| REQ-MOD-01 | Replacing AppKitUI does not require changes in Domain, DSP, LookEngine or Export modules. | SCS-FND-01, SCS-UI-01 |
| REQ-PER-01 | Playback and look preview stay off the main thread; the RT audio callback allocates nothing. | SCS-TML-02, SCS-DSP-02 |
| REQ-ACC-01 | VoiceOver labels, keyboard access, Reduce Transparency and Increase Contrast fallbacks. | SCS-QLT-02 |
| REQ-SEC-01 | App Sandbox with user-selected files; no network entitlement. | SCS-QLT-03 |
| REQ-SRC-01 | Zero comments in authored source. | SCS-FND-02 |

## Constraints

- macOS 26 and Apple Silicon only, matching Picnais ADR-0002 and the owner's machine.
- AppKit host with Liquid Glass materials.
- Look mathematics remain those of Picnais specifications.
- Audio transition mathematics remain those of Simuca Doc 04, retargeted to macOS 26 arm64.
- Document and look engines stay separately versioned.

## Traceability

Every current-scope requirement maps to at least one task in `apps/simcas/plan/tasks.json`. Future video-editor requirements stay in phase SCS-F7.
