# Android workspace and materials

## Layout

Use Jetpack Compose for controls and a custom View or SurfaceView for the rendering surface. Host the surface through AndroidView when needed. The activity owns window insets and configuration changes. A workspace controller owns panel positions, expanded frames, docking edges and visibility as immutable state. Expose StateFlow for snapshots and accept typed intents. Keep document recipe changes in the state module.

Phones default to bottom sheets and compact tool pills. Tablets and desktop-size windows support floating panels within the app window. Use pointerInput and awaitEachGesture for dragging, with a 12 dp snap threshold and 20 dp release threshold. Resolve ties by distance and stable panel ID. Clamp handles inside safe drawing bounds. Persist normalized coordinates and restore after rotation. Use WindowInsets for display cutouts, navigation bars and IME. Avoid system-wide overlay permission.

## Material rendering

Liquid Glass uses platform blur only when supported and appropriate. Android 12 RenderEffect.createBlurEffect can blur a view's own rendered content. It does not automatically sample arbitrary content behind that view. For app-owned canvas blur, render a low-resolution background texture and composite clipped tint and highlights. Window blur APIs depend on device support and system settings. Observe cross-window blur availability when using those APIs.

Glassmorphism uses a rounded clipping shape, a translucent tint and a one-device-pixel border. Compute border width as 1/scale in dp. Blur the owned backdrop at sigma 8 dp and update when canvas content or panel position changes. Neumorphism uses paired shadow layers with light offset (-3,-3) dp and dark offset (3,3) dp, blur 6 dp. Reverse the light direction for pressed states. Use explicit outlines for focus and contrast.

## Interaction

Animate drawer retraction over 180 ms using Compose animation APIs. Honor system animation scale and accessibility settings. Panels support keyboard focus, contentDescription and semantics for collapse and docking. Keep touch targets at least 48 dp. When screen readers are active provide named actions for docking and moving panels. Material changes do not modify document content.

## Tests

Use screenshot tests for light and dark themes, reduced motion and high contrast. Test gesture cancellation, rotation during drag, IME overlap and a keyboard-only workflow. Measure frame pacing with system tracing. Limit blur updates to changed regions and avoid bitmap readback.
