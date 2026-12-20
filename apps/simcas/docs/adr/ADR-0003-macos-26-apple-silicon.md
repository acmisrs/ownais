# ADR-0003: Simcas targets macOS 26 on Apple Silicon

Status: Accepted (2026-12-20)

Tasks: SCS-OWN-01

## Context

Picnais already targets macOS 26 and arm64. The owner uses that machine with Liquid Glass. Simuca previously targeted macOS 13 Universal 2.

## Decision

- Simcas builds arm64 only.
- Minimum macOS version is 26.0.
- Liquid Glass uses NSGlassEffectView as specified by the Picnais material system.
- Bundle identifier proposal: `com.masific.simcas`.
- Document UTType proposal: `com.masific.simcas.document` for `.simcas`.

## Consequences

Session code drops Intel and macOS 13 paths. Audio Units and HEVC are validated on Apple Silicon only.

## Alternatives

- Keep Simuca Universal 2: rejected for this personal program.
- Keep two deployment targets: rejected because one host cannot honestly claim both baselines.
