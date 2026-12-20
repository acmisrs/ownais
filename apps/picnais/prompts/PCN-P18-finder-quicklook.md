---
id: PCN-P18
title: Finder integration — document types, drag and drop, Dock open, Services and Quick Look thumbnails
titleEs: Finder, Servicios y Quick Look
application: picnais
phase: PCN-F4
group: G1
role: implementer
agent: grok
prerequisites: [PCN-P11, PCN-P15, PCN-P16]
tasks: [PCN-MAC-08, PCN-MAC-09, PCN-MAC-10]
owns: [Packages/PicnaisKit/Sources/AppKitUI/Import, Packages/PicnaisKit/Tests/ImportTests, Picnais/App/Services, Picnais/Info.plist, Extensions/QuickLookThumbnail]
forbids: [Packages/PicnaisKit/Sources/AppKitUI/Presentation, Picnais/App/Composition, Packages/PicnaisKit/Sources/ProfileStore]
checks: [xcodebuild -project Picnais.xcodeproj -scheme Picnais -destination platform=macOS test, qlmanage -t -s 256 -o /tmp on a sample document, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

This Picnais prompt is superseded. Do not implement the photo-only Picnais 1.0 host. First run SCS-P21 to unify Picnais and Simuca and rename the program to Simcas. Then continue in SCS-P14 under the Simcas plan. Keep look mathematics in the Picnais specifications.

## Required reading

- apps/picnais/docs/specs/macos/01_APPKIT_WINDOW_SYSTEM.md (Import and integration, Extension and service contracts)
- apps/picnais/docs/adr/ADR-0004-profile-extension-and-envelope-magic.md
- apps/picnais/docs/repository-layout.md (targets)

## Deliverables

- UTType declarations and CFBundleDocumentTypes for images, Picnais documents and `.picnais` profiles.
- Canvas drag destination and `application(_:open:)` handling with digest deduplication and imports off the main thread.
- Services provider declared in NSServices.
- Quick Look thumbnail extension target using the read-only profile resolver; the new target is added to the project through a request to `claude` if the project file must change.

## Tests

Multi-file drop, unsupported file, duplicate digest, security-scoped cleanup; `qlmanage -t` output without the app running.

## Handoff

Log in `logs/grok.json`.
