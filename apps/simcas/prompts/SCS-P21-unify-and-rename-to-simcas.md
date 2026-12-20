---
id: SCS-P21
title: Unify Picnais and Simuca into Simcas and rename the program
titleEs: Unificar Picnais y Simuca en Simcas y renombrar el programa
application: simcas
phase: SCS-F0
group: G3
role: implementer
agent: gemini
prerequisites: [SCS-P01]
tasks: [SCS-FND-03]
owns: [Picnais.xcodeproj, Picnais, Packages/SimcasKit, Packages/PicnaisKit/Package.swift, Simcas.xcodeproj, Simcas]
forbids: [Packages/PicnaisKit/Sources/CPUReference, Packages/PicnaisKit/Sources/AssetIO, Packages/PicnaisKit/Sources/Domain]
checks: [xcodebuild -project Simcas.xcodeproj -scheme Simcas -destination 'platform=macOS,arch=arm64' CODE_SIGN_IDENTITY=- CODE_SIGNING_REQUIRED=NO DEVELOPMENT_TEAM="" test, swift test --package-path Packages/PicnaisKit, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

Create the intermediate unification step that turns the current Picnais working copy into the Simcas program before any remaining look-engine or session work. Rename the product from Picnais to Simcas, keep every Picnais module already built through PCN-P10, and bring the Simuca session packages into the same workspace as isolated modules. Later prompts then continue from this unified tree.

## Required reading

- apps/simcas/docs/specs/00_MASTER_ARCHITECTURE.md
- apps/simcas/docs/specs/01_LOOK_ENGINE.md
- apps/simcas/docs/specs/02_SESSION_TRANSITIONS.md
- apps/simcas/docs/adr/ADR-0001-unify-picnais-and-simuca.md
- apps/simcas/docs/adr/ADR-0002-isolated-presentation.md
- apps/simcas/docs/adr/ADR-0003-macos-26-apple-silicon.md
- apps/simcas/docs/repository-layout.md
- apps/picnais/docs/reports/2026-12-20-fusion-simcas.md
- Simuca packages under `~/Documents/Code/Mac/Ownais/Simuca/Simuca/Packages`

## Deliverables

- Rename the macOS app, scheme, product and visible program name from Picnais to Simcas. Keep the working copy path unless a rename of the Xcode project is required for the product name.
- Preserve PicnaisKit look modules already implemented: Domain, RenderContracts, FixtureKit, ProfileSchema, ProfileStore skeleton, CPUReference, AssetIO.
- Add SimcasKit with empty isolated targets for SessionDomain, SessionState, AudioIO, DSP, AudioEngine, Mixer, AudioExport, VideoExport, PresentationContracts and AppKitUI. Each target compiles and has a test target.
- Import or adapt Simuca SessionForgeDomain, SessionForgeDSP, SessionForgeAudio, SessionForgePersistence and SessionForgeVideo sources into those SimcasKit targets without merging them into PicnaisKit.
- Keep module boundaries: look engine never imports DSP; audio never imports Metal look kernels; AppKitUI imports PresentationContracts only.
- Update Info.plist, bundle display name and entitlements to Simcas, macOS 26, arm64. Propose `com.masific.simcas` if SCS-OWN-01 is still open, and record the proposal as a request to `acmis`.
- Do not implement transitions, timeline UI, Metal look kernels or HEVC export in this prompt. Those stay in later prompts.
- No comments in authored source.

## Tests

- The Simcas scheme builds and the existing PicnaisKit tests still pass.
- SimcasKit targets compile and their empty test targets run.
- A source search of the app target shows the product name Simcas.
- Source check reports zero comments.

## Handoff

Log in `logs/gemini.json`. Point the next session to SCS-P02.
