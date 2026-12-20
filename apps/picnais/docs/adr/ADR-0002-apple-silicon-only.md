# ADR-0002: Apple Silicon only

Status: Accepted for architecture (2026-12-20); minimum macOS version and bundle identifier pending owner decision PCN-FND-01

Tasks: PCN-FND-01, PCN-FND-03, PCN-FND-04

## Context

The current scope is macOS on Apple Silicon. The Release configuration builds `arm64` and `x86_64`; the deployment target is macOS 26.6.2; the bundle identifier is the template placeholder `devplaceholder.$(PROJECT_UNIQUE_VALUE:identifier).$(PRODUCT_NAME:rfc1034identifier)`. Metal performance gates assume unified memory.

## Decision

- Build `arm64` only in every configuration (`ARCHS = arm64`, no `x86_64`).
- The owner chooses the minimum macOS version in PCN-FND-01, taking into account the Liquid Glass APIs of the [material design system](../specs/macos/02_MATERIAL_DESIGN_SYSTEM.md).
- The owner chooses a real reverse-DNS bundle identifier and the UTType naming convention for Ownais applications in PCN-FND-01.

## Consequences

Smaller binaries, a single GPU family to test, no Rosetta paths. Intel Macs are unsupported.

## Alternatives

Universal binaries were rejected: they double test effort for hardware outside the scope.
