# ADR-0001: Keep Simuca 1.0 scope while planning integration

Status: Superseded by Simcas ADR-0001

## Context

Simuca already has a frozen 1.0 architecture and a working M1 foundation. Picnais 1.0 is in progress as a photo application. The owner wants both products to become one more complete program, and wants later integrations to stay possible.

## Decision

- Simuca 1.0 continues on its current scope, repository and document format.
- Picnais 1.0 continues on its current scope, repository and document format.
- Integration into one program is planned now and executed only after both 1.0 lines and the owner decisions in SMC-OWN-01.
- Dai Mach is not part of this application.

## Consequences

The Masific admin shows Simuca as the second Ownais application. Informes hold the integration plan. No engine merge happens in current-scope prompts.

## Alternatives

Merging code immediately, or renaming Picnais 2.0 to Simuca, was rejected because the products, platforms and engines differ.
