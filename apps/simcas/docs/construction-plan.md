# Simcas construction plan

Structured source: `apps/simcas/plan/phases.json`, `apps/simcas/plan/tasks.json` and `apps/simcas/prompts/`. The panel shows live status.

## Current state (2026-12-20)

Picnais has finished PCN-P10. Foundations, frozen look contracts, profile schema, CPU reference and image import exist in the Picnais working copy. Simuca has a frozen session specification and an M1 shell in its own repository. Simcas continues from the Picnais copy and imports the session mathematics as new isolated modules.

The photo-only Picnais 1.0 host is no longer the current goal. Remaining Picnais prompts from PCN-P11 onward are superseded; their tasks are cancelled so progress stays interpretable. The live work is the Simcas plan. Picnais and Simuca stay in the repository as historical plans and appear only in the Simcas panel section **Offtopic**.

Gemini Neon is the current default. If the owner switches model, each remaining prompt card names the recommended alternative (Gemini Carbon or Gemini Helium) and thinking level. The comparison is in [Gemini models for Simcas](gemini-models.md).

## Phases

| Phase | Goal | Gate |
| --- | --- | --- |
| SCS-F0 Cimientos Simcas | Unified docs, inherited Picnais evidence, unification and rename to Simcas, presentation contracts, modular layout | The product is Simcas; presentation contracts compile; UI isolation rule recorded |
| SCS-F1 Motor de look | Profile store, look state, Metal, two-image presentation | Look parity suite green |
| SCS-F2 Sesión y transiciones | Import, timeline, playback, selectable transitions, mixer | RT/offline residual within gate |
| SCS-F3 Looks en la sesión | Image clips bound to look recipes | Selected clip opens and stores a look without baking pixels |
| SCS-F4 Interfaz aislada | Timeline and look UI on presentation contracts | AppKitUI imports no engine modules |
| SCS-F5 Exportación | Lossless audio and HEVC session video | Frozen snapshot export matches playback and looks |
| SCS-F6 Calidad y lanzamiento | Performance, accessibility, signing, owner acceptance | Simcas 1.0 accepted |
| SCS-F7 Editor de vídeo (future) | Non-linear video editing | Not counted |
| SCS-F8 Más capacidades (future) | Later isolated modules | Not counted |

## Parallel groups

Prompts in the same phase and group own disjoint paths. Look engine work never shares folders with DSP. Interface prompts own only AppKitUI and presentation tests.

## Agents

Claude is the integrator. Grok and Gemini implement isolated modules. acmis owns SCS-OWN-01 and SCS-QLT-04. When a remaining prompt runs on Gemini, use the alternative model recorded on that prompt.

## Risks

- Mixing session and look documents would couple undo and UTTypes.
- Letting AppKitUI import engines would make a later interface rewrite expensive.
- HEVC still-cover throughput from the Simuca spike remains a measurement, not a closed gate.
