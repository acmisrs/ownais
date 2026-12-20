# Export and video

## Responsibility

Own offline audio export and HEVC video export. Video pictures come from look evaluation at clip times. Audio comes from the offline session renderer. Current scope uses stills and look presentations, not a video editor timeline of moving pictures.

## Dependencies

VideoExport depends on SessionDomain and LookDomain public APIs. Forbidden: AppKitUI, direct Metal kernel calls, DSP internals.

## Public API

- WAV and FLAC export from a frozen session snapshot.
- HEVC MP4 or MOV whose frames are the evaluated look of the active image clip, including two-image presentations.
- Cancel leaves no temporary files.

## Errors

Missing look asset blocks video export only. HEVC hardware failure offers a lower preset. Audio export can still succeed.

## Resources

Encode never runs on the main thread or the audio RT thread.

## Tests

A two-clip session with one transition and one look exports audio that matches offline playback, and video frames that match look evaluation within Picnais tolerances.

## How to change

Container or codec changes need an ADR. A future video editor adds clip types without rewriting look or DSP modules.
