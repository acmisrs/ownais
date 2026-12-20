# Session and DSP

## Responsibility

Own the session model, streaming decode, playback, transitions, mixer and loudness. The numerical authority remains the frozen Simuca Docs 03 and 04.

## Public API

- Domain values: `Session`, `Track`, `AudioSource`, `TransitionJunction`, `TransitionLayer`, `MixerState`.
- Time: `FrameIndex` as `Int64`.
- DSP: C ABI render of one block from an immutable snapshot.
- Audio: decoder pool, playback engine, offline renderer, loudness analyser.

## Errors

Unsupported codec, channel count above 2, missing source, decode failure, RT underrun. Diagnostics never include file contents.

## Resources

At most four open decoders. Waveform caches are disposable. No full-session PCM resident set.

## Tests

Golden transition vectors, RT allocation trap, 100-track persistence already measured at M1, later 4-hour stress in SMC-P35.

## How to change

A signal-chain or time-base change needs a DEC in the Simuca decision log and an Ownais ADR if it affects the future program host.
