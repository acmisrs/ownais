---
id: PCN-P21
title: Performance, memory and full parity measurements on the reference Apple Silicon Mac
titleEs: Rendimiento, memoria y paridad medidos
application: picnais
phase: PCN-F5
group: G1
role: implementer
agent: claude
prerequisites: [PCN-P20]
tasks: [PCN-QLT-01, PCN-QLT-02, PCN-QLT-03]
owns: [Reports/Performance, Reports/Memory, Reports/Parity, Tools/Benchmarks]
forbids: [Packages/PicnaisKit/Sources, Picnais/App, Reports/Accessibility]
checks: [swift run --package-path Tools/Benchmarks interaction-trace, xcodebuild -project Picnais.xcodeproj -scheme Picnais -destination platform=macOS test]
---
## Objective

This Picnais prompt is superseded. Do not implement the photo-only Picnais 1.0 host. First run SCS-P21 to unify Picnais and Simuca and rename the program to Simcas. Then continue in SCS-P18 under the Simcas plan. Keep look mathematics in the Picnais specifications.

## Required reading

- apps/picnais/docs/specs/macos/03_METAL_RENDER_ENGINE.md (Performance gates, Memory and sharing)
- apps/picnais/docs/specs/macos/04_LIFECYCLE_AND_IDLE_MODE.md (Resource policy, Verification)
- apps/picnais/docs/requirements.md (non-functional requirements)

## Deliverables

- A repeatable 30-second interaction trace driver and signposts.
- Reports with machine identification, OS, thermal state, percentiles per stage, allocation peaks and idle behavior.
- Fixes to source code are not in scope: file a task request to `claude` (integrator) for each regression found.

## Tests

Two consecutive runs within 10 percent on p50; full parity corpus through tiled export.

## Handoff

Log in `logs/claude.json` with the report paths as evidence.
