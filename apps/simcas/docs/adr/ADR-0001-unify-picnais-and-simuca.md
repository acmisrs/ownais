# ADR-0001: Unify Picnais and Simuca as Simcas from Picnais P10

Status: Accepted (2026-12-20)

Tasks: SCS-PLN-01, SCS-PLN-02, SCS-PLN-03

## Context

Picnais has finished PCN-P10. The owner works on Apple Silicon and macOS 26 with Liquid Glass. Simuca remains a video-session platform with selectable audio transitions. Waiting to finish two separate 1.0 hosts would force a later merge of two interfaces and two document models.

## Decision

- The program name is Simcas.
- Construction continues from the Picnais repository after PCN-P10.
- Picnais remains the look engine. Simuca session, transition and video-export behaviour become Simcas modules.
- Photo-only Picnais 1.0 host prompts from PCN-P11 onward are superseded.
- Platform baseline is macOS 26 arm64 with Liquid Glass.
- Dai Mach stays outside the program.

## Consequences

Ownais shows Simcas as an application. Picnais history moves to Informes. Agents execute Simcas prompts. Look contracts already frozen stay valid.

## Alternatives

- Finish Picnais 1.0 and Simuca 1.0, then merge: rejected because both hosts are still unbuilt.
- Make Simuca the host and call Picnais as a helper: rejected because the working code and frozen contracts live in Picnais.
