# Picnais requirements

Requirement IDs are stable. Detailed contracts are in the [specifications](specs/00_MASTER_ARCHITECTURE.md); acceptance criteria per task are in `apps/picnais/plan/tasks.json`.

## Functional

| ID | Requirement | Tasks |
| --- | --- | --- |
| REQ-DOC-01 | Open, save and reopen a document that references originals by bookmark and SHA-256 and stores an ordered layer recipe (document format v1). | PCN-CTR-03, PCN-MAC-01 |
| REQ-DOC-02 | Undo and redo every document command. | PCN-MAC-01 |
| REQ-PRF-01 | Install, validate, list and remove camera profiles in JSON and in the `.picnais` binary envelope. | PCN-PRF-01, PCN-PRF-02, PCN-PRF-03, PCN-PRF-05 |
| REQ-PRF-02 | Ship the Sony DSC-F505 and Nikon Coolpix 950 profiles. | PCN-PRF-04 |
| REQ-PRF-03 | Quarantine corrupt or invalid profiles with a typed reason. | PCN-PRF-06 |
| REQ-IMG-01 | Apply the pipeline in the order of the [image processing pipeline](specs/02_IMAGE_PROCESSING_PIPELINE.md). | PCN-IMG-01 to PCN-IMG-08 |
| REQ-IMG-02 | Never modify an original file; honour orientation and embedded ICC profiles. | PCN-IMG-09 |
| REQ-GPU-01 | Live preview at interactive rates with mip levels and generation cancellation. | PCN-GPU-10, PCN-MAC-06 |
| REQ-GPU-02 | Export at full resolution by tiles with halos, streamed to disk and replaced atomically. | PCN-GPU-11, PCN-MAC-07 |
| REQ-MAC-01 | Floating tool panels with snapping, collapse and attachment; materials Liquid Glass, glassmorphism and neumorphism with accessibility fallbacks. | PCN-MAC-03, PCN-MAC-04, PCN-MAC-05 |
| REQ-MAC-02 | Document types, drag and drop, Dock opening, Services and Quick Look thumbnails. | PCN-MAC-08, PCN-MAC-09, PCN-MAC-10 |

## Non-functional

| ID | Requirement | Tasks |
| --- | --- | --- |
| REQ-PER-01 | Performance gates of the [Metal render engine](specs/macos/03_METAL_RENDER_ENGINE.md) met on the reference Mac named in PCN-QLT-01. | PCN-QLT-01 |
| REQ-MEM-01 | Memory budgets respected; idle mode releases GPU caches as specified in [lifecycle and idle mode](specs/macos/04_LIFECYCLE_AND_IDLE_MODE.md). | PCN-GPU-02, PCN-MAC-11, PCN-MAC-12, PCN-QLT-02 |
| REQ-PAR-01 | GPU output matches the Swift CPU reference within the documented tolerances. | PCN-GPU-12, PCN-QLT-03 |
| REQ-ACC-01 | VoiceOver labels, keyboard access, Reduce Transparency and Increase Contrast fallbacks. | PCN-QLT-04 |
| REQ-SEC-01 | App Sandbox with user-selected file access; no network entitlement; hardened runtime. | PCN-FND-04, PCN-QLT-05 |
| REQ-PRV-01 | No telemetry; diagnostics never include image content or file paths. | PCN-MAC-12 |
| REQ-SRC-01 | Zero comments in authored source, enforced in CI. | PCN-FND-07, PCN-FND-09 |

## Constraints

- macOS on Apple Silicon only (`arm64`); minimum macOS version decided in PCN-FND-01 ([ADR-0002](adr/ADR-0002-apple-silicon-only.md)).
- AppKit host; SwiftUI only where a specification allows it ([ADR-0001](adr/ADR-0001-appkit-application-host.md)).
- Swift CPU reference is the numerical oracle ([ADR-0003](adr/ADR-0003-swift-cpu-reference.md)).
- Profile extension `.picnais`, envelope magic `PNIS` ([ADR-0004](adr/ADR-0004-profile-extension-and-envelope-magic.md)).

## Traceability

Every requirement maps to tasks above; every task maps to a prompt in `apps/picnais/prompts/`; the panel shows status and evidence per task.
