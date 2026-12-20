# Picnais contract gaps

Open points found while importing the specifications (2026-12-20). Each gap has the task that closes it. Gaps are closed by updating the specification or writing an ADR, following the [documentation standard](../../../docs/documentation-standard.md#7-when-implementation-contradicts-the-architecture).

| Specification | Gap | Closed by |
| --- | --- | --- |
| [Master architecture](specs/00_MASTER_ARCHITECTURE.md) | Document v1 JSON schema, canonical example, validation, compatibility and migration rules added (`urn:picnais:document:1`) | Resolved (PCN-CTR-03, `contract-v1`) |
| Master architecture | Undo and add-layer commands deferred | PCN-MAC-01 |
| Master architecture | `PresentationAdapting`, `ExportStreamingSink`, `MemoryGoverning` and `RenderTicket` (`extent`, `pixelFormat`) frozen in `RenderContracts` | Resolved (PCN-CTR-02, `contract-v1`) |
| Master architecture | AssetIO error types (`AssetIOError`, `HDRRejectionReason`) implemented by PCN-IMG-09; ProfileStore error types remain open | Partial: PCN-IMG-09 resolved; PCN-PRF-05 open |
| Master architecture | No package and file layout | PCN-FND-05, [repository layout](repository-layout.md) |
| [Camera profile schema](specs/01_CAMERA_PROFILE_SCHEMA.md) | UTType identifier for `.picnais` (`com.masific.picnais.profile` decided in PCN-FND-01 / [ADR-0002](adr/ADR-0002-apple-silicon-only.md); Info.plist declaration pending) | PCN-PRF-06 |
| Camera profile schema | Profile store layout and index format unspecified | PCN-PRF-05 |
| Camera profile schema | Quantization index letters swapped relative to the pipeline (8u+v with u vertical against 8v+u with u horizontal); standardized on `Q[8*v+u]` (`u` horizontal, `v` vertical) in [03_FIXTURE_CORPUS.md](specs/03_FIXTURE_CORPUS.md) | Resolved (PCN-CTR-06) |
| [Image processing pipeline](specs/02_IMAGE_PROCESSING_PIPELINE.md) | Fixture corpus format and location (`Fixtures/v1/manifest.json` + headerless `float32-le` RGBA `.f32rgba` with per-file SHA-256) specified in [03_FIXTURE_CORPUS.md](specs/03_FIXTURE_CORPUS.md) | Resolved (PCN-CTR-05) |
| Image processing pipeline | Noise statistical tolerance (1 000 000 samples, 5-sigma mean, `0.0075` relative variance) and ICC acceptance thresholds (`1e-6`, `0.002`, `0.005`) specified in [03_FIXTURE_CORPUS.md](specs/03_FIXTURE_CORPUS.md) | Resolved (PCN-CTR-06) |
| [AppKit window system](specs/macos/01_APPKIT_WINDOW_SYSTEM.md) | No persisted panel layout schema, menu and shortcut map or window restoration contract | PCN-MAC-03 |
| [Material design system](specs/macos/02_MATERIAL_DESIGN_SYSTEM.md) | No token table; default material undecided | PCN-MAC-04 |
| [Metal render engine](specs/macos/03_METAL_RENDER_ENGINE.md) | Export sink (`ExportStreamingSink`) and memory governor (`MemoryGoverning`) protocols frozen in `PCN-CTR-02` (`contract-v1`); target encoders and reference device remain open | Partial: PCN-CTR-02 resolved; PCN-GPU-11, PCN-QLT-01 open |
| [Lifecycle and idle mode](specs/macos/04_LIFECYCLE_AND_IDLE_MODE.md) | Coordinator API and resumable export metadata | PCN-MAC-11 |
| [Android architecture](specs/android/01_ARCHITECTURE_AND_NDK.md) | Minimum API level | PCN-AND-01 (future) |
| [WASM and WebGPU engine](specs/web/01_WASM_AND_WEBGPU_ENGINE.md) | Rust reference against the Swift reference | PCN-WEB-01 (future), [ADR-0003](adr/ADR-0003-swift-cpu-reference.md) |
| [File system and workers](specs/web/03_FILE_SYSTEM_AND_WORKERS.md) | Worker message schemas | PCN-WEB-04 (future) |
| All | Bundle identifier (`com.masific.picnais`) and UTType naming convention (`com.masific.<app>.*`) decided in PCN-FND-01 / [ADR-0002](adr/ADR-0002-apple-silicon-only.md) | Closed (PCN-FND-01) |
