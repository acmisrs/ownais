# Material design system

## Surface contract

A material descriptor contains kind, tint RGBA, corner radius in points, elevation in points, opacity and interaction state. Resolve appearance on MainActor and publish an immutable render descriptor. The canvas color pipeline never incorporates UI material pixels. Materials are presentation only and do not appear in exports.

## Liquid Glass

On macOS 26 or later use NSGlassEffectView with contentView, cornerRadius, style, tintColor and effectIsInteractive where available. Group nearby surfaces with NSGlassEffectContainerView where appropriate. Let the system sample and adapt the background. Use NSVisualEffectView with appropriate material and blendingMode as the older-system fallback. Public AppKit does not expose arbitrary system refraction shaders. Custom specular accents may be drawn in a clipped overlay, without promising system glass equivalence. Disable custom overlays in increased contrast or reduced transparency modes.

## Glassmorphism

Use a layer-backed NSView and NSVisualEffectView for background blur where supported. Choose behindWindow for desktop sampling or withinWindow for canvas-local content. Add a border layer with width 1/backingScaleFactor points and a rounded mask. Set border alpha to 0.18 in dark appearance and 0.24 in light appearance. Recompute CGColor values on effective appearance changes. Do not capture other windows or assume a readable desktop texture. For a canvas-local Metal surface, downsample the app-owned image to half resolution and apply separable Gaussian blur with sigma 8 points converted to pixels. Composite tint at 0.24 alpha and clip to the panel shape.

## Neumorphism

Use two rounded shape layers behind content. Light shadow offset is (-d,-d) in a y-down coordinate system and dark shadow is (d,d), with d=3 points at elevation 1 and blur radius 6 points. Convert y direction for the layer coordinate system. Set shadowPath to the rounded shape to avoid repeated alpha rasterization. Pressed controls reverse the lighting and use an inset gradient. Provide visible focus rings and adequate text contrast. Increase separation with an explicit border when contrast settings require it.

## Rendering and lifecycle

Resolve colors from NSAppearance and observe system accessibility display options through NSWorkspace notificationCenter. Cache static masks by size, radius and scale. Update dynamic canvas blur only when the underlying image or panel geometry changes. Avoid GPU readback. Core Animation transactions disable implicit animations during live resizing. Coalesce invalidations to one display frame. Reduced transparency selects opaque semantic backgrounds. Reduced motion removes animated retraction and highlight movement.

## Tests

Snapshot light and dark appearances at 1× and 2× scale, window inactive states, high contrast and reduced transparency. Verify hairline width in device pixels, clipped content and readable control labels. Measure frame time with overlapping panels and cap custom blur work under memory pressure.
