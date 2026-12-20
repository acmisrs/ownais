# Look engine

## Responsibility

Own camera profiles, look recipes, CPU reference evaluation, Metal rendering and still export. The numerical authority remains the Picnais specifications under `apps/picnais/docs/specs/`.

## Dependencies

LookDomain, RenderContracts, ProfileSchema, ProfileStore, AssetIO, CPUReference, MetalRenderer, MetalKernels. Forbidden: SessionDomain, DSP, AppKitUI.

## Public API

- Evaluate a look recipe against one source digest.
- Evaluate a two-image presentation: two source digests, blend mode, opacity and optional camera or effect layers.
- Pin profile revisions for a running job.
- Return a renderer-owned lease; never leak GPU handles.

## Errors

Missing profile, unresolved asset, invalid layer, GPU failure. Diagnostics never include image bytes or file paths.

## Resources

Preview uses bounded proxies. Export tiles with halos. Original files stay read-only.

## Tests

Picnais fixture corpus and parity tolerances remain the oracle. Two-image fixtures cover normal, multiply, screen and overlay.

## How to change

Look contract changes go through the integrator and a contract version bump. Session code consumes only the public look API.
