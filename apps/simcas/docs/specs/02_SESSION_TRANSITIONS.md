# Session and transitions

## Responsibility

Own audio import, timeline, streaming playback, selectable transitions, mixer and loudness. The numerical authority remains Simuca Doc 04, retargeted to macOS 26 arm64.

## Dependencies

SessionDomain, AudioIO, DSP, AudioEngine. Forbidden: Metal look kernels, AppKitUI, ProfileStore.

## Public API

- `Session`, `Clip`, `TransitionJunction`, `TransitionLayer`, `MixerState`.
- Time base: `Int64` frames.
- Transition forms in current scope: equal-power and linear volume curves, bass and treble shelf exchange, ordered stack of those layers with influence.
- DSP C ABI renders one block from an immutable snapshot.

## Errors

Unsupported codec, channel count above 2, missing source, decode failure, RT underrun. Diagnostics never include file contents.

## Resources

At most four open decoders. Waveform caches are disposable. No full-session PCM resident set.

## Tests

Golden transition vectors, equal-power identity, RT allocation trap, RT versus offline residual at most -110 dBFS with inserts bypassed.

## How to change

A curve, shelf or time-base change needs an ADR. The interface never evaluates DSP.
