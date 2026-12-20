# ADR-0001: AppKit application host for macOS

Status: Accepted (2026-12-20)

Tasks: PCN-FND-02, PCN-MAC-02, PCN-MAC-03

## Context

The [master architecture](../specs/00_MASTER_ARCHITECTURE.md) and the [AppKit window system](../specs/macos/01_APPKIT_WINDOW_SYSTEM.md) require an `NSApplication` host with `NSPanel` tool panels, precise snapping and collapse behavior, and a Metal canvas. The Xcode project was created from the Xcode 27 multiplatform SwiftUI template: a SwiftUI `App` entry point, `ContentView.swift` importing `Playgrounds`, and iOS, iPadOS and visionOS destinations.

## Decision

Replace the template with an AppKit host (`NSApplicationDelegate`, `NSWindowController`, `NSPanel`) targeting macOS only. SwiftUI may appear only inside panels where a specification allows it, hosted by `NSHostingView`, never in core windowing.

## Consequences

The SwiftUI entry point, `ContentView.swift` and non-macOS destinations are removed in PCN-FND-02. Window and panel behavior is fully controllable; more code is needed for state binding.

## Alternatives

Keeping SwiftUI scenes with AppKit bridges was rejected: panel snapping, attachment and collapse transitions require direct `NSPanel` control.
