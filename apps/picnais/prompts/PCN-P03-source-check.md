---
id: PCN-P03
title: Source check — zero comments in Swift (SwiftSyntax) and Metal (lexer)
titleEs: Comprobación de cero comentarios
application: picnais
phase: PCN-F0
group: G2
role: implementer
agent: grok
prerequisites: [PCN-P01]
tasks: [PCN-FND-07]
owns: [Tools/SourceCheck]
forbids: [Packages, Picnais, .github]
checks: [swift test --package-path Tools/SourceCheck, swift run --package-path Tools/SourceCheck source-check .]
---
## Objective

Build a standalone Swift package executable `source-check` that rejects every comment in authored Swift and Metal sources, so the policy of docs/source-code-policy.md is enforced mechanically.

## Required reading

- docs/source-code-policy.md
- apps/picnais/docs/specs/00_MASTER_ARCHITECTURE.md (Source code policy, Source checks)
- apps/picnais/docs/repository-layout.md

## Deliverables

- `Tools/SourceCheck/Package.swift` depending on SwiftSyntax (pinned exact version).
- Swift scanning through SwiftSyntax trivia: line, block, doc line and doc block comments are violations.
- A Metal and C-family lexer that skips string and character literals and preprocessor directives but reports `//` and `/* */` comments.
- `Tools/SourceCheck/generated-inventory.json`: the only way to exempt generated files, listing exact paths.
- Output `path:line: kind` per violation and a non-zero exit code.

## Tests

Unit tests with in-memory sources for each comment kind, comment-like text inside string literals, `#if` directives, URLs in strings and an exempted generated file. Run the tool on the repository root and record the result.

## Handoff

Log in `logs/grok.json`. The CI wiring belongs to PCN-P04: send a request to `claude` with the exact command to run.
