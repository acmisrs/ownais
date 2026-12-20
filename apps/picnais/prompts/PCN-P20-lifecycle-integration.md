---
id: PCN-P20
title: Integration — lifecycle observers and recovery wired into the application
titleEs: Integración del ciclo de vida
application: picnais
phase: PCN-F4
group: G2
role: integrator
agent: claude
prerequisites: [PCN-P17, PCN-P19]
tasks: [PCN-MAC-13]
owns: [Picnais/App/Lifecycle, Picnais/App/Composition, Packages/PicnaisKit/Tests/IntegrationTests]
forbids: [Packages/PicnaisKit/Sources/Lifecycle, Extensions]
checks: [xcodebuild -project Picnais.xcodeproj -scheme Picnais -destination platform=macOS test, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

Connect occlusion, sleep, wake, activation and input observers to the lifecycle coordinator and route its policy to the renderer and the export queue.

## Required reading

- apps/picnais/docs/specs/macos/04_LIFECYCLE_AND_IDLE_MODE.md
- Handoffs of PCN-P17 and PCN-P19

## Deliverables

- NSWindow occlusion, NSWorkspace sleep and wake and application activation observers registered and removed on shutdown.
- Export pause with persisted resumable metadata before acknowledging sleep.

## Tests

Integration tests with simulated notifications; an Instruments trace proving zero retained intermediate textures after occlusion, stored under Reports/.

## Handoff

Log in `logs/claude.json` and close phase PCN-F4 in the panel.
