# Web floating workspace

## Layout and events

Use semantic DOM controls for panels and a canvas for the photograph. A workspace controller stores panel ID, rectangle in CSS pixels, dock edge, collapsed state and stacking order. Publish immutable state changes to subscribed components. Batch visual writes in requestAnimationFrame. Update transforms during dragging and commit geometry on pointerup. No DOM implementation can guarantee zero overhead, so measure interaction latency and layout work.

Capture the pointer with setPointerCapture and release it on completion or cancellation. Snap within 12 CSS pixels of workspace or peer edges and release beyond 20 pixels. Resolve ties by distance and stable panel ID. Clamp handles into the visual viewport. Store normalized positions and restore on resize. Use a 32-pixel collapsed pill and retain the expanded rectangle. Support keyboard movement, docking and Escape cancellation.

## Materials

Liquid Glass uses a clipped translucent surface with a subtle gradient highlight and backdrop-filter where supported. Glassmorphism uses backdrop-filter blur(8px), a translucent tint and a border scaled to one device pixel. Neumorphism uses paired box shadows with 3px offsets and 6px blur, reversed for pressed controls. Apply a solid background when backdrop filtering is unsupported or reduced transparency is requested.

A custom WebGL backdrop may sample only the app-owned image. Do not attempt to read arbitrary page or desktop pixels. Limit dynamic blur to changed regions. Respect prefers-reduced-motion and prefers-contrast. Keep focus outlines visible. Use accessible names, keyboard-operable controls and appropriate dialog semantics when a panel is modal.

## Verification

Test high device pixel ratios, browser zoom, narrow screens, pointer cancellation and keyboard-only operation. Profile layout and paint costs with overlapping panels. Verify that UI effects never enter exported pixels. Test feature fallbacks in supported browsers.
