---
id: PCN-P07
title: ProfileSchema — strict JSON reader, semantic validation, PNIS binary envelope and built-in profiles
titleEs: Esquema de perfiles y sobre .picnais
application: picnais
phase: PCN-F2
group: G1
role: implementer
agent: grok
prerequisites: [PCN-P05]
tasks: [PCN-PRF-01, PCN-PRF-02, PCN-PRF-03, PCN-PRF-04]
owns: [Packages/PicnaisKit/Sources/ProfileSchema, Packages/PicnaisKit/Tests/ProfileSchemaTests]
forbids: [Packages/PicnaisKit/Sources/Domain, Packages/PicnaisKit/Sources/RenderContracts, Packages/PicnaisKit/Sources/ProfileStore]
checks: [swift test --package-path Packages/PicnaisKit --filter ProfileSchemaTests, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

Parse and validate camera profiles exactly as specified, from JSON or from the `.picnais` binary envelope, and bundle the Sony DSC-F505 and Nikon Coolpix 950 profiles through the same path.

## Required reading

- apps/picnais/docs/specs/01_CAMERA_PROFILE_SCHEMA.md (complete)
- apps/picnais/docs/adr/ADR-0004-profile-extension-and-envelope-magic.md
- apps/picnais/docs/adr/ADR-0005-authored-coefficients-and-calibration.md

## Deliverables

- A strict JSON reader detecting duplicate keys and invalid UTF-8 (Foundation's JSONSerialization does not detect duplicates; implement a tokenizer).
- Semantic validation with the error categories of the specification and field paths, without file contents in diagnostics.
- Envelope parser and writer: magic `PNIS`, version 1, flags 0, length, SHA-256, overflow-safe size checks.
- Both specification profiles as package resources, byte for byte, with golden digests.

## Tests

Every validation case listed in the specification, each envelope failure, and identity equality between an envelope and its JSON payload.

## Handoff

Log in `logs/grok.json`. Domain types are read-only for you; request changes from `claude`.
