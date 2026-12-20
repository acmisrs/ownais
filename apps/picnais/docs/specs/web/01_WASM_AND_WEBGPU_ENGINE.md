# Web rendering engine

## Architecture

Compile a Rust core to WebAssembly using wasm-bindgen. The core owns profile validation, reference math and graph planning. A dedicated worker owns GPU objects and a transferable OffscreenCanvas. The main thread owns document state, controls and permissions. Exchange versioned messages with request ID, generation and typed error codes. Transfer ArrayBuffer ownership for large payloads and explicitly return or release buffers. Avoid copying pixels through JSON.

## Backend selection

In a secure context check navigator.gpu, requestAdapter and requestDevice. Query limits for texture dimensions, buffer sizes and workgroup dimensions. Prefer WGSL compute pipelines with storage textures where the format supports the required access. Use separate dispatches for dependent passes. Use bind groups with explicit layouts and immutable per-flight parameter buffers. Write to separate output textures and swap only after the pass. Cache pipelines by shader and specialization key.

For WebGL2 use framebuffer textures and fullscreen fragment passes. Test EXT_color_buffer_float and framebuffer completeness before selecting float formats. Use texelFetch for integer coordinates and explicit sampling for parity. Render DCT as separable passes or use a CPU WASM reference when GPU capabilities are insufficient. WebGL2 has no compute shaders. Reject unsupported export precision or run the reference path.

## Coordinates and scheduling

Use the shared top-left coordinate system, linear Rec.709 working space and profile operation order. Convert texture orientation at the upload and presentation boundaries. Anchor noise and JPEG blocks to global sensor coordinates. Use integer wraparound hash operations in WGSL and WASM. Compare reference fixtures with a 0.002 absolute tolerance for nonrandom linear values. Compare noise statistics separately.

Coalesce edits to the newest generation. Limit preview submissions to two and export to one tile. Use requestAnimationFrame on the main thread only while presentation is needed. Render at viewport pixel size with a mip proxy. Transfer the canvas once with transferControlToOffscreen when supported. Otherwise present ImageBitmap frames and close each discarded bitmap.

## Export and loss

Start with 512×512 tiles, expand by cumulative halos and align to JPEG and chroma blocks. Limit the working set to 256 MiB initially and adapt to device limits. Stream rows to a WASM encoder or bounded storage sink. Do not rely on canvas.toBlob for bounded high-resolution memory. On GPUDevice.lost discard all device-owned resources and attempt a fresh adapter and device once. WebGL context loss pauses work until restoration and reconstruction. Surface a typed error after repeated loss.

## References

[WebGPU specification](https://www.w3.org/TR/webgpu/), [WGSL specification](https://www.w3.org/TR/WGSL/), [GPUDevice loss](https://developer.mozilla.org/en-US/docs/Web/API/GPUDevice/lost), [OffscreenCanvas](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas).
