# ADR-0005: Authored coefficients until calibration

Status: Accepted (2026-12-20)

Tasks: PCN-PRF-04, PCN-CAL-01, PCN-CAL-02, PCN-CAL-03

## Context

The [camera profile schema](../specs/01_CAMERA_PROFILE_SCHEMA.md) separates published hardware facts (sensor size, resolution, lens range) from rendering coefficients (color matrix, tone curve, noise, bloom, sharpening) that were not measured on real cameras.

## Decision

Profiles mark every coefficient that was not measured as authored. The application never claims physical fidelity for authored values. The calibration program (phase PCN-F6, future scope) measures them with the real cameras and publishes calibrated profile revisions.

## Consequences

Version 1.0 ships aesthetic emulations clearly labelled as such. Calibration does not block the current scope and does not count in current progress.

## Alternatives

Calibrating before release was rejected because it needs the physical cameras and a measurement setup that the owner schedules separately (PCN-CAL-01).
