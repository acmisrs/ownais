# ADR-0004: Profile extension `.picnais` and envelope magic `PNIS`

Status: Accepted (2026-12-20)

Tasks: PCN-PRF-03, PCN-PRF-06

## Context

The original specifications used the misspelled product name; the [camera profile schema](../specs/01_CAMERA_PROFILE_SCHEMA.md) was corrected to the `.picnais` extension and `urn:picnais:profile:1` schema identifier. The binary envelope starts with the 4-byte magic `PNIS`, which is a format constant rather than the misspelling.

## Decision

Keep `.picnais` as the profile file extension and `PNIS` as the envelope magic. The UTType identifier follows the convention chosen in PCN-FND-01.

## Consequences

No migration is needed; existing test vectors remain valid. Changing the magic later would require a new envelope version.

## Alternatives

Changing the magic to `PNAS` was rejected: no files exist that would benefit, and it adds churn.
