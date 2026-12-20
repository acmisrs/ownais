# Picnais construction plan

Structured source: `apps/picnais/plan/phases.json`, `apps/picnais/plan/tasks.json` and `apps/picnais/prompts/`. This document explains the order; the panel shows live status.

Picnais stopped as a photo-only 1.0 host after PCN-P10. Remaining current work continues in [Simcas](../../simcas/docs/construction-plan.md). The archive and the merge decision are in [Informes](reports/2026-12-20-archivo-picnais.md) and [the fusion report](reports/2026-12-20-fusion-simcas.md).

## Current state (2026-12-20)

The code repository is a local Git repository without remote, created from the Xcode 27 multiplatform SwiftUI template:

- SwiftUI entry point and multiplatform settings, while the architecture requires an AppKit host for macOS.
- Release builds `arm64` and `x86_64`, while the scope is Apple Silicon only.
- Deployment target macOS 26.6.2; placeholder bundle identifier.
- No packages, modules, tests, Metal files, Quick Look extension, document types or AppIcon; no `.gitignore` and `xcuserdata` tracked.

Phase PCN-F0 fixes all of these before any feature work.

## Phases

| Phase | Goal | Gate |
| --- | --- | --- |
| PCN-F0 Cimientos | Owner decisions (PCN-FND-01), AppKit host, arm64 only, signing, PicnaisKit modules, tests, comment check, hygiene, CI, formatting | CI green on a clean clone with the source check |
| PCN-F1 Contratos y dominio | Domain types, render contracts, document format, layer wire format, fixture corpus, reference vectors | Tag `contract-v1` |
| PCN-F2 Perfiles y referencia CPU | Profile reader, validation, envelope, store; CPU reference of every operation; AssetIO; DocumentState | CPU reference passes all v1 vectors |
| PCN-F3 Motor Metal e interfaz | Metal kernels, graph, preview, tiled export, parity; windows, panels and materials | GPU parity suite green |
| PCN-F4 Integración macOS | Renderer to presentation, export queue, Finder, Services, Quick Look, lifecycle, recovery | End-to-end import, edit, save, export |
| PCN-F5 Calidad y lanzamiento | Performance, memory, accessibility, signing, notarization, owner acceptance | Version 1.0 accepted by the owner |
| PCN-F6 Calibración (future) | Measure the real cameras and replace authored coefficients | Not counted in current progress |
| PCN-F7 Android (future) | Kotlin, NDK, Vulkan/GLES port | Not counted |
| PCN-F8 Web (future) | WASM, WebGPU/WebGL2 port | Not counted |

## Parallel groups

Within a phase, prompts of the same group run in parallel with disjoint owned paths; groups run in order. Example: in PCN-F2 group G1, profiles (Grok), CPU reference color and optics (Claude), CPU reference noise and JPEG (Gemini) and AssetIO (Grok) run together because each owns its own module folder and depends only on `contract-v1`.

## Agents

Claude is the integrator and owns shared contracts, project files and integration prompts; Grok and Gemini implement modules and review. acmis owns decisions (PCN-FND-01, PCN-QLT-08, PCN-CAL-01). See [coordination](../../../docs/coordination.md).

## Risks

- Liquid Glass APIs and the macOS deployment target must agree (decided in PCN-FND-01).
- JPEG simulation parity between CPU and GPU is the largest numerical risk (PCN-IMG-06, PCN-GPU-07).
- Fidelity claims depend on calibration, which is future scope ([ADR-0005](adr/ADR-0005-authored-coefficients-and-calibration.md)).
