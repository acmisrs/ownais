---
id: PCN-P04
title: Continuous integration on an Apple Silicon runner with formatting and source checks
titleEs: CI y formato
application: picnais
phase: PCN-F0
group: G3
role: integrator
agent: claude
prerequisites: [PCN-P02, PCN-P03]
tasks: [PCN-FND-09, PCN-FND-10]
owns: [.github/workflows, .swift-format]
forbids: [Packages/PicnaisKit/Sources, Tools/SourceCheck/Sources]
checks: [swift-format lint --strict --recursive Picnais Packages Tools, act or a draft pull request run of the workflow]
---
## Objective

Run build, tests, formatting and the source check on every pull request of the Picnais code repository, on an arm64 macOS runner.

## Required reading

- docs/source-code-policy.md
- apps/picnais/docs/repository-layout.md
- The handoff and request of PCN-P03 in logs/grok.json

## Deliverables

- `.github/workflows/ci.yml` running `swift test` for PicnaisKit and SourceCheck, `xcodebuild test`, `swift-format lint --strict` and `source-check`.
- `.swift-format` configuration; every disabled rule listed with its reason in apps/picnais/docs/repository-layout.md.

## Tests

A pull request with all checks green, and a scratch pull request adding one Swift comment that fails the source check step (record both run URLs as evidence).

## Handoff

Log in `logs/claude.json` and close phase PCN-F0 in the Ownais panel by republishing it.
