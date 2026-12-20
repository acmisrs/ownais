# UI, export and video

## Responsibility

Own the AppKit workspace, themes, export sheet, metadata and still-cover HEVC writer. The numerical and visual authority remains the frozen Simuca Doc 05.

## Public API

- Workspace: 7-zone AppKit shell already delivered in P13.
- Themes: Glassmorphism and Neumorphism with WCAG AA tokens.
- Export: WAV/FLAC plus MP4 HEVC/AAC and MOV HEVC/PCM.
- Cover: Fit, Fill, Stretch, Custom, optional blur; no generative image calls.

## Errors

Export cancel leaves no temporary files. HEVC hardware failure offers a lower preset. Missing cover blocks video export only.

## Resources

Video encode never runs on the main thread or the audio RT thread. 8K requires a hardware probe and explicit acknowledgement.

## Tests

P13 shell tests already pass. Product export, theme completion and accessibility close in SMC-P31 to SMC-P34.

## How to change

Theme tokens and export presets change through Doc 05 and an Ownais note in contract gaps.
