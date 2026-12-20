# AppKit workspace

## Ownership

AppHost owns NSApplication, NSApplicationDelegate and NSWindowController instances. The canvas is an NSView backed by CAMetalLayer or MTKView. Use NSPanel subclasses for tools and an NSWindow for the document. All AppKit mutation occurs on MainActor. Core windowing has no SwiftUI dependency. Keep the document window as the keyboard and accessibility anchor.

Each panel has a stable PanelID and a value state containing frame in screen points, attachment edge, collapsed flag, visibility and display identifier. Panel kinds are layer stack, profile inspector, scopes and export queue. NSPanel can become key when editing text. Use .borderless and .resizable as appropriate, .floating only when the user requests it, and .fullScreenAuxiliary only after testing Spaces behavior. Avoid permanently stealing focus.

## Geometry and transitions

Use NSScreen.visibleFrame for placement and convert between window and screen coordinates through NSWindow methods. AppKit screen coordinates have a bottom-left origin. Snap a candidate edge to workspace or peer edges within 12 points. Resolve ties by smallest distance then stable panel ID. Retain snap until distance exceeds 20 points. Clamp at least a 32-point title handle into a visible screen. Store normalized position relative to the owning screen plus point size. On display removal relocate to the nearest visible screen. Recompute backing scale on windowDidChangeBackingProperties.

A panel transitions expanded to collapsed to expanded, or attached to floating and back. Save expanded frame before collapse. Pill height is 32 points and width is at least 96 points. Attached drawers retract with a 180 ms ease-out animation using NSAnimationContext; respect NSWorkspace accessibilityDisplayShouldReduceMotion and skip animation when requested. Dragging a handle uses mouseDown and mouseDragged with a screen-space origin. Commit layout once at drag end. Escape cancels the gesture and restores the original frame.

## State bus

Views emit typed DocumentCommand values through a main-actor adapter to the state actor. Subscribe to immutable snapshots through AsyncStream with newest-one buffering for presentation. Selection and layout events remain on the main actor. Avoid feedback loops by tagging changes with origin and generation. Undo applies to document edits through NSUndoManager, while layout changes use preferences.

## Import and integration

Register file URL and image pasteboard types with registerForDraggedTypes. Implement draggingEntered, draggingUpdated, prepareForDragOperation and performDragOperation on the canvas destination. Read NSURL objects with NSPasteboard reading options for file URLs, validate type using UTType and enqueue imports without decoding on the main thread. Dock drops arrive through application(_:open:) or document open handling. Deduplicate by digest. Register Services in NSServices Info.plist with a provider implementing the declared selector and call NSApplication.shared.servicesProvider. Validate pasteboard input and return an error string on failure.

Quick Look uses a separate sandboxed thumbnail or preview extension with shared read-only rendering contracts. Bound thumbnail dimensions to the request and avoid loading external profiles without validation. Use an app group only if shared access is required. App icons use appearance-specific asset catalog variants; observe effectiveAppearance changes and set NSApplication.shared.applicationIconImage only for runtime overrides. Restore the default on termination or theme change. The Dock may cache icon representations.

## Verification

Test multiple displays with mixed scale factors, full-screen Spaces, keyboard traversal, VoiceOver labels, reduced motion and increased contrast. Expose accessibility elements for layer controls and panel collapse. Test Finder multi-file drops, unsupported files and security-scoped access cleanup.

## Extension and service contracts

Declare Quick Look extension points in separate targets. Implement QLThumbnailProvider.provideThumbnail(for:_:), using QLFileThumbnailRequest and QLThumbnailReply. Preview extensions use the supported Quick Look preview extension interface for the deployment target. A thumbnail request must terminate exactly once with a reply or error. Use the same validated profile resolver in read-only mode. Avoid relying on the main application's running process.

Register document types through UTType declarations and CFBundleDocumentTypes. Implement NSApplicationDelegate application(_:open:) for external file URLs. A service provider receives NSPasteboard and reports failure through its error pointer. Keep file access alive until asynchronous import has copied or retained the source. Save security-scoped bookmarks only when persistent access is needed and resolve stale bookmarks on reopen.

## Platform references

[AppKit](https://developer.apple.com/documentation/appkit), [NSGlassEffectView](https://developer.apple.com/documentation/appkit/nsglasseffectview), [Quick Look Thumbnailing](https://developer.apple.com/documentation/quicklookthumbnailing), [Services](https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/SysServices/Introduction/Introduction.html).
