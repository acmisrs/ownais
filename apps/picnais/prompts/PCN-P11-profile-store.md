---
id: PCN-P11
title: ProfileStore — digest-addressed installation, immutable index, UTType and quarantine
titleEs: Almacén de perfiles
application: picnais
phase: PCN-F2
group: G2
role: implementer
agent: grok
prerequisites: [PCN-P07]
tasks: [PCN-PRF-05, PCN-PRF-06]
owns: [Packages/PicnaisKit/Sources/ProfileStore, Packages/PicnaisKit/Tests/ProfileStoreTests]
forbids: [Packages/PicnaisKit/Sources/ProfileSchema, Picnais.xcodeproj, Picnais/Info.plist]
checks: [swift test --package-path Packages/PicnaisKit --filter ProfileStoreTests, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

This Picnais prompt is superseded. Do not implement the photo-only Picnais 1.0 host. First run SCS-P21 to unify Picnais and Simuca and rename the program to Simcas. Then continue look-engine work in SCS-P04. Keep look mathematics in the Picnais specifications.

## Required reading

- apps/picnais/docs/specs/01_CAMERA_PROFILE_SCHEMA.md (Identity and installation, Error categories, Compatibility rules)
- apps/picnais/docs/adr/ADR-0004-profile-extension-and-envelope-magic.md
- apps/picnais/docs/contract-gaps.md

## Deliverables

- On-disk layout proposal (Application Support subfolder, digest-named payload files, versioned index JSON) sent to `claude` as a request and implemented once accepted.
- Install into a temporary file, full validation, atomic rename, index publication after commit, change notifications through AsyncStream.
- Identity conflict detection and quarantine of corrupt files.
- The UTType identifier proposal for `.picnais` as a request to `claude`, who owns the app target Info.plist.

## Tests

Failed install leaves the registry unchanged; concurrent installs of one payload yield one entry; identity conflict; quarantine keeps documents editable.

## Handoff

Log in `logs/grok.json`.
