# Metal render engine

## Device and execution

Create MTLDevice with MTLCreateSystemDefaultDevice, an MTLCommandQueue and a library of compiled .metal functions. Cache MTLComputePipelineState by function name, specialization constants and pixel format. Build on a dedicated executor. Use .rgba16Float intermediate textures and .rgba32Float reference textures where supported. Use .private GPU storage for intermediates and .shared staging buffers on unified memory. Check supported limits and texture usage flags before allocation. Metal resources never cross the public contract.

## Graph

Compile each layer to matrix and curve, horizontal and vertical optical filters, bloom extraction and blur, noise, JPEG simulation and blend nodes. Fuse pointwise stages only when reference tests pass. Each node declares input formats, output extent, halo, coordinate transform and lifetime. Topologically sort, calculate last use and reuse compatible textures only after GPU completion. For MTLHeap aliasing use explicit lifetime synchronization and makeAliasable only when safe. Prefer tracked hazards initially. Use command buffer completion handlers to return resources to the pool. Never waitUntilCompleted on MainActor.

## Dispatch

Use dispatchThreads where supported or ceil-divided dispatchThreadgroups with bounds checks. Start with 16×16 threads per group, validate maxTotalThreadsPerThreadgroup and threadExecutionWidth, and benchmark alternatives. Use absolute image coordinates for noise and block alignment. Pack GPU parameter structs with explicit scalar widths and verify Swift/Metal offsets in tests. Upload immutable parameter buffers per in-flight submission. Preserve alpha and linear color conventions from the pipeline specification.

## Preview

Choose mip level floor(log2(sourceWidth / displayedPixelWidth)) clamped to available levels, with a matching height constraint. Build a linear-light pyramid lazily and cache only useful levels. Render at viewport backing-pixel dimensions with a bounded 1.5× overscan when panning. A CAMetalLayer drawable uses a display-compatible pixel format and color space. Present through a final color transform. Use MTKView.isPaused and enableSetNeedsDisplay for event-driven rendering. A ProMotion display can offer 120 Hz, giving 8.33 ms per frame. Target 6 ms GPU work on the reference device, measure actual cadence and lower preview resolution when needed. Never promise full-resolution 120 Hz.

## Export and tiles

Freeze the recipe and pin source/profile data. Start with 512×512 output tiles, adjust to budget and device limits. Expand each tile by the cumulative dependency halo, rounded outward to JPEG block and chroma boundaries. For sequential spatial filters sum support radii along the longest path. Render the expanded tile, crop to the interior and write rows to the sink. Evaluate sensor grid offsets globally. If halo exceeds the tile size, reduce concurrency or enlarge tiles within budget. A sink must accept ordered rows or bounded strips and finalize atomically. Use a separate CPU reference or validated decoder for region reads. If the codec cannot decode regions, spool decoded strips to a bounded temporary backing store or reject the job with a memory estimate. ImageIO full-image decode is not inherently tiled.

## Memory and sharing

A 512×512 rgba16Float texture costs approximately 2 MiB before alignment. Six such textures cost 12 MiB. Start with a 256 MiB preview pool and 512 MiB export working-set cap, configurable downward by the governor. Limit in-flight preview frames to two and export tiles to two, including halos and staging in the estimate. Use device.currentAllocatedSize and measured allocations for telemetry. Use CVMetalTextureCacheCreateTextureFromImage with compatible CVPixelBuffer IOSurface backing when format and usage allow. Retain the pixel buffer and CVMetalTexture through GPU completion. Color conversion may still require a pass. Fall back to explicit upload for incompatible buffers.

## Streaming contract

The internal export sink accepts extent, pixel format, color space and ordered strips. Each strip includes origin, row count and owned bytes valid until the sink acknowledges consumption. Cancellation closes and deletes the temporary output. Progress counts committed rows. Atomic replacement occurs only after encoder finalization. Use an encoder supporting bounded streaming for large outputs; CGImageDestination alone does not guarantee bounded memory.

In `RenderContracts` (`contract-v1`), this boundary is frozen as `ExportStreamingSink` (`ExportSinkConfiguration`, `ExportStrip`, `ExportSinkFailure`) and the budget coordinator is frozen as `MemoryGoverning` (`MemoryBudgetDomain`, `MemoryPressureLevel`, `MemoryBudgetLimits`, `MemoryReservation`, `MemoryUsageSnapshot`, `MemoryGovernorFailure`), with default caps of 256 MiB for preview, 512 MiB for export, two in-flight preview frames, two in-flight export tiles and overflow-safe 25% overhead estimation helpers.

## Failure and tests

Inspect MTLCommandBuffer.status and error. On device removal or revoked access invalidate the device generation, release affected pools after completion and recreate pipelines once. On out-of-memory trim caches and retry once with smaller tiles. On repeat failure surface RenderFailure and keep the last valid preview. Test tile seams, CPU reference tolerance, cancellation, stale ticket release and simulated allocation failure. Profile with Metal System Trace and GPU capture.

## Resource accounting

Estimate bytes as aligned row bytes times height for staging and bytes per pixel times allocated extent for textures, then add a conservative 25 percent overhead until actual allocation telemetry is available. Include mip levels, halos, decoder memory and encoder buffers. Admission reserves the estimated bytes before allocating. A reservation is released after the final GPU completion and sink acknowledgement. Evict least recently used unpinned resources first. If one tile cannot fit at the minimum supported size, return allocationFailed with an actionable diagnostic.

For a Gaussian radius r, a tile interior W by H requires at least (W+2r)(H+2r) samples for one pass. For sequential filters add radii along the dependency path. For branches take the maximum dependency radius. Add resampling support and round the expanded rectangle outward to 16-pixel boundaries for 420 JPEG. Clip at image edges and apply the same border extension as full-frame evaluation.

## Submission sequence

1. Resolve the generation and reserve memory on the render executor.
2. Acquire input and output resources and upload immutable parameters.
3. Create a command buffer, encode each compute pass and end each encoder before dependent work.
4. Register addCompletedHandler before commit. Map status and error into the typed result.
5. On completion, release intermediate leases and deliver or discard the output based on generation.
6. Return reservations only after downstream consumers acknowledge completion.

Use shared events or explicit fences when untracked resources or multiple queues require synchronization. The initial implementation uses one queue and tracked resources. Test resource reuse with Metal API validation enabled.

## References

[Metal](https://developer.apple.com/documentation/metal), [Metal shading language specification](https://developer.apple.com/metal/Metal-Shading-Language-Specification.pdf), [Command buffer errors](https://developer.apple.com/documentation/metal/mtlcommandbuffererror-swift.struct), [Core Video Metal texture cache](https://developer.apple.com/documentation/corevideo/cvmetaltexturecache).

## Core Image interoperability

Use CIContext with a Metal device or command queue for supported decode, color conversion and composition operations. Create custom kernels with CIKernel or CIColorKernel from supported Metal libraries when a Core Image graph is advantageous. Define region of interest callbacks for neighborhood kernels so Core Image can request the necessary source rectangle. Use CIContext.render to a compatible MTLTexture or CVPixelBuffer with an explicit color space. Reuse contexts. Avoid mixing implicit Core Image color management with already-linear Metal values. Validate a known ramp through the bridge.

## Kernel interface

Assign each kernel a fixed binding table. Pointwise color uses input texture 0, output texture 1 and parameter buffer 0. Gaussian uses input 0, output 1 and a buffer containing radius, axis and normalized weights. Bloom extraction uses input 0 and scalar output 1. Bloom combination uses the binding table in the processing specification. Noise receives absolute tile origin, dimensions and two seed words. JPEG uses a separate block transform pass and quantization buffer. Keep shader buffer structs aligned to Metal ABI rules and compare MemoryLayout offsets in host tests.

Compile pipelines before first interaction where possible. Record compile failures with function name and specialization. Use function constants for stable variants such as horizontal versus vertical filtering. Avoid recompiling on every slider change. Set texture usage to the minimum needed. Use a thread bounds guard for every dispatch that can exceed the target extent.

## Presentation and cancellation

The renderer owns the command queue and completion handlers. The UI owns window and drawable acquisition. Do not retain a drawable while waiting for unrelated work. Acquire it only when a completed preview is ready for presentation. Use generation checks before encoding presentation. Keep the last valid frame visible during recovery. GPU work already committed may finish after cancellation, and its resources remain leased until completion.

In `RenderContracts` (`contract-v1`), presentation is declared as `PresentationAdapting` (`@MainActor func present(_:expectedGeneration:to:) async throws(PresentationFailure)`), paired with `PresentationDrawableProviding`, `PresentationDrawableToken` and the reference test double `FakeRenderer` implementing both `ImageRendering` and `PresentationAdapting`.

## Performance gates

Measure CPU graph planning, command encoding, GPU duration, presentation latency and peak allocation independently. Record p50, p95 and p99 over a repeatable 30-second interaction trace. The 120 Hz target applies to the bounded viewport path on a named reference machine. If p95 exceeds the frame budget, reduce proxy scale or filter quality for preview and label the pending full-quality result. Export uses full-quality settings. Profile with concurrent export and enforce a preview priority policy without starving export indefinitely.
