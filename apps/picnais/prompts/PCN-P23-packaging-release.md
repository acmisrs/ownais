---
id: PCN-P23
title: Signing, notarization, distribution image and release validation for Picnais 1.0
titleEs: Firma, notarización y validación de la 1.0
application: picnais
phase: PCN-F5
group: G2
role: integrator
agent: claude
prerequisites: [PCN-P21, PCN-P22]
tasks: [PCN-QLT-05, PCN-QLT-06, PCN-QLT-07]
owns: [Tools/Release, Reports/Release, Picnais/Picnais.entitlements, Extensions/QuickLookThumbnail/QuickLookThumbnail.entitlements]
forbids: [Packages/PicnaisKit/Sources]
checks: [codesign --verify --deep --strict on the exported app, xcrun notarytool submit --wait, xcrun stapler validate, spctl --assess --type execute]
---
## Objective

This Picnais prompt is superseded. Do not implement the photo-only Picnais 1.0 host. First run SCS-P21 to unify Picnais and Simuca and rename the program to Simcas. Then continue in SCS-P20 under the Simcas plan. Keep look mathematics in the Picnais specifications.

## Required reading

- apps/picnais/docs/adr/ADR-0002-apple-silicon-only.md
- apps/picnais/docs/adr/ADR-0005-authored-coefficients-and-calibration.md
- docs/publication.md (release notes and handoff)
- Reports of PCN-P21 and PCN-P22

## Deliverables

- Archive and export scripts in `Tools/Release` using credentials from the keychain profile only, never from files in the repository.
- A notarized and stapled disk image.
- `Reports/Release/checklist-1.0.md` with evidence per item and release notes in Spanish.

## Tests

The four checks above on the exported artifacts; installation on a clean user account.

## Handoff

Log in `logs/claude.json` and ask `acmis` for PCN-QLT-08 through a request entry.
