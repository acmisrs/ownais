# Simuca code repository layout

Construction prompts own paths in this tree. The Xcode workspace is not stored in Ownais.

```text
Simuca.xcworkspace
Simuca.xcodeproj
Simuca/                         AppKit host, document, store, export coordinator
Packages/SessionForgeDomain     value models, commands, errors
Packages/SessionForgeDSP        C/C++17 real-time core and Swift bridge
Packages/SessionForgeAudio      decode, playback, loudness, AU host, audio export
Packages/SessionForgeVideo      cover processor and HEVC writer
Packages/SessionForgePersistence .simuca repository, bookmarks, caches
Packages/SessionForgeUI         AppKit workspace, timeline, mixer, themes
Packages/SessionForgeTestSupport RT harness and fixtures
ThirdParty/                     libogg, libvorbis, libFLAC
Tools/NoCommentsCheck
scripts/                        comment, boundary and lint gates
docs/                           frozen Docs 00-10 and reviews
.github/workflows/ci-macos.yml
```

Ownais holds only planning sources under `apps/simuca/`.
