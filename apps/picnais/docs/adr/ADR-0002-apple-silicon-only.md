# ADR-0002: Apple Silicon only

Status: Accepted (2026-12-20; owner decisions for PCN-FND-01 recorded 2026-12-20)

Tasks: PCN-FND-01, PCN-FND-03, PCN-FND-04

## Context

The current scope is macOS on Apple Silicon. The initial Xcode template built `arm64` and `x86_64` in Release, targeted macOS 26.6.2, and used the placeholder bundle identifier `devplaceholder.$(PROJECT_UNIQUE_VALUE:identifier).$(PRODUCT_NAME:rfc1034identifier)`. Metal performance gates assume unified memory.

## Decision

- Build `arm64` only in every configuration (`ARCHS = arm64`, no `x86_64`).
- Minimum macOS version (`MACOSX_DEPLOYMENT_TARGET`): **26.0** (native Liquid Glass via `NSGlassEffectView` as specified in [material design system](../specs/macos/02_MATERIAL_DESIGN_SYSTEM.md)).
- Reverse-DNS bundle identifier for Picnais: **`com.masific.picnais`**.
- Quick Look thumbnail extension identifier: **`com.masific.picnais.quicklook-thumbnail`**.
- UTType naming convention for Ownais applications: `com.masific.<app>.*` (for Picnais: `com.masific.picnais.profile` for `.picnais` camera profiles and `com.masific.picnais.document` for Picnais documents).
- Private code repository remote: `https://github.com/acmisrs/picnais`.

## Consequences

Smaller binaries, a single GPU family to test, no Rosetta paths. Intel Macs are unsupported.

## Alternatives

Universal binaries were rejected: they double test effort for hardware outside the scope.
