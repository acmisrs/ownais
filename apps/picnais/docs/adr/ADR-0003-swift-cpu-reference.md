# ADR-0003: Swift CPU reference as numerical oracle

Status: Accepted for macOS (2026-12-20); cross-platform reference decided in PCN-WEB-01

Tasks: PCN-CTR-06, PCN-IMG-01 to PCN-IMG-08, PCN-GPU-12, PCN-WEB-01

## Context

The [image processing pipeline](../specs/02_IMAGE_PROCESSING_PIPELINE.md) defines operations and acceptance vectors. The [WASM and WebGPU engine](../specs/web/01_WASM_AND_WEBGPU_ENGINE.md) implies a Rust core for the web. GPU output needs an oracle.

## Decision

A Swift CPU implementation (`CPUReference`) of every operation is the oracle for macOS. Fixtures and reference vectors are stored as data (PCN-CTR-05) so future Android and Web implementations are tested against the same data, regardless of their language.

## Consequences

GPU kernels are verified against the reference with the tolerances of the fixture corpus. Changing numerical semantics requires a new fixture version.

## Alternatives

A shared Rust core for all platforms was deferred to PCN-WEB-01: it would add a toolchain to the macOS build before it is needed.
