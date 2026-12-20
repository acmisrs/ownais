# ADR-0002: Modular program host for later integrations

Status: Proposed

## Context

The owner expects more integrations after Picnais and Simuca. A one-off merge of two apps would not scale.

## Decision

- The unified program is an AppKit host plus a capability registry.
- Each capability owns its document types, engine and menus.
- Shared services are limited to files, bookmarks, undo routing, export queue, materials, lifecycle and logging.
- Photo and session engines stay separate packages.
- A later capability joins by manifest, without rewriting existing engines.

## Consequences

Integration work starts with SMC-INT-01 after SMC-OWN-01. The host must open a photo document and a session document independently.

## Alternatives

A single document model for photos and sessions was rejected: the time bases, media types and engines do not match.
