# Simuca contract gaps

Open points after importing Simuca into Ownais (2026-12-20). Gaps close by updating a specification or writing an ADR.

| Specification | Gap | Closed by |
| --- | --- | --- |
| [Master architecture](specs/00_MASTER_ARCHITECTURE.md) | Ownais architecture is a condensed import; the frozen source remains Simuca Docs 00–10 | SMC-PLN-05 |
| Master architecture | Shared program host protocol is not specified | SMC-INT-01, [ADR-0002](adr/ADR-0002-modular-program-host.md) |
| [Session and DSP](specs/01_SESSION_AND_DSP.md) | Production decoder, timeline and DSP are specified but not implemented | SMC-P14 to SMC-P22 |
| Session and DSP | HEVC 10× real-time gate failed in the M1 spike | SMC-P32 |
| [UI, export and video](specs/02_UI_EXPORT_VIDEO.md) | DJ canon gallery was empty at last documented check | Owner publication in Lakshana; SMC-P32 |
| UI, export and video | `DEC-003` distribution still provisional | Owner sign-off before SMC-P26 / SMC-P36 |
| Picnais architecture | Photo document format and session package are incompatible by design | SMC-INT-01 keeps both formats |
| Platform baseline | Simuca macOS 13 Universal 2 versus Picnais macOS 26 arm64 | SMC-OWN-01 |
