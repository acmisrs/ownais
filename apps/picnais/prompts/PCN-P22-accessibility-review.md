---
id: PCN-P22
title: Accessibility and visual review of the complete macOS application
titleEs: Revisión de accesibilidad y visual
application: picnais
phase: PCN-F5
group: G1
role: reviewer
agent: gemini
prerequisites: [PCN-P20]
tasks: [PCN-QLT-04]
owns: [Reports/Accessibility]
forbids: [Packages, Picnais, Reports/Performance]
checks: [xcodebuild -project Picnais.xcodeproj -scheme Picnais -destination platform=macOS test]
---
## Objective

This Picnais prompt is superseded. Do not implement the photo-only Picnais 1.0 host. First run SCS-P21 to unify Picnais and Simuca and rename the program to Simcas. Then continue in SCS-P19 under the Simcas plan. Keep look mathematics in the Picnais specifications.

## Required reading

- apps/picnais/docs/specs/macos/01_APPKIT_WINDOW_SYSTEM.md (Verification)
- apps/picnais/docs/specs/macos/02_MATERIAL_DESIGN_SYSTEM.md (Tests)
- apps/picnais/docs/requirements.md (accessibility)

## Deliverables

- `Reports/Accessibility/review.md` listing every panel and control with the verified behavior and each finding with severity.
- Snapshot set in light and dark at 1x and 2x.
- One request to `claude` per finding that needs a code change; you do not change source code.

## Tests

The snapshot test suite passes and every finding has a request or is resolved.

## Handoff

Log in `logs/gemini.json`.
