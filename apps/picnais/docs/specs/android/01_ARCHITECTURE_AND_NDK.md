# Android architecture and native renderer

## Module boundaries

Use Kotlin modules app, ui, state, storage and render-api. The native render-core module contains C++ algorithms and Vulkan and OpenGL ES adapters. JNI is owned by render-bridge. UI depends on state and render-api. State depends on immutable domain values. Storage validates profile JSON against the same v1 contract as macOS. Render-bridge owns native handles and is the only module that calls JNI. Use Gradle dependency rules to prohibit reverse imports.

The port shares profile bytes, operation order, color transforms and fixtures with the native application. Define Kotlin data classes for PixelExtent, ProfileReference, CameraLayer and RecipeSnapshot with val properties. Copy mutable collections at admission. Use unsigned 32-bit words for seed transport and 64-bit IDs for handles. Every native handle is scoped to a renderer generation. Return typed errors for invalid extent, missing profile, allocation, device loss, cancellation and execution failure.

## API and ownership

```kotlin
interface ImageRenderer {
    suspend fun render(request: RenderRequest): RenderLease
    suspend fun release(lease: RenderLease)
}

data class PixelExtent(val width: Int, val height: Int)

data class RenderLease(val id: Long, val generation: Long)

enum class RenderQuality { Preview, Export }
```

A RenderRequest contains an immutable recipe, target extent and quality. JNI copies small parameter buffers and retains large image buffers explicitly. Attach native threads to the JVM only when invoking Java, and detach threads attached by the bridge. Use global references for asynchronous Java objects and delete them on completion. Never retain a local JNI reference across calls. Native exceptions terminate at the bridge and map to typed Kotlin failures.

## GPU backends

Prefer Vulkan when the physical device supports required storage image formats and compute queues. Enumerate with vkEnumeratePhysicalDevices and query format features and limits. Create VkDevice, VkQueue, command pools, descriptor sets and pipelines from SPIR-V. Record image layout transitions and pipeline barriers between writes and reads. Use per-flight fences or timeline semaphores when supported. Allocate transient images from a bounded pool and recycle after completion. Bind immutable uniforms per submission.

For OpenGL ES 3.2 use GLES32 and EGL14 with an EGL context owned by a dedicated render thread. Compute shaders require ES 3.1 or later. Query extensions and actual limits, including floating point renderability and image load/store formats. Use glDispatchCompute and glMemoryBarrier with the appropriate image and texture fetch bits. A fragment pass with framebuffer attachments is the fallback where compute is unavailable. Use EGLSync or GL sync objects for reuse. Never issue GL calls from arbitrary coroutine threads.

Share the CPU reference math and shader test vectors. Pixel coordinates are top-left in the domain. Convert framebuffer origins at the backend boundary. Match DCT block alignment, border extension, seed hashing and linear color conventions. Validate nonrandom output against the reference with 0.002 absolute tolerance in normalized linear RGB. For unsupported precision, select CPU export or surface a capability failure.

## Scheduling and export

Use a conflated preview channel and a bounded export queue. Cancel queued previews immediately and discard stale submitted results after fence completion. Use a 512-pixel initial export tile and cumulative halos as specified in the shared pipeline. Limit memory to the smaller of the configured cap and device budget. Stream ordered rows to a codec with bounded buffering. Android Bitmap decoding may allocate a full image, so inspect dimensions first and use region decoding where supported.

## Verification

Run golden fixtures on emulator and representative Adreno, Mali and other supported devices. Test Vulkan and GLES against CPU output, including odd dimensions and tile boundaries. Inject context loss and allocation failures. Verify JNI reference cleanup and cancellation under rapid edits.

## References

[Android NDK graphics](https://developer.android.com/ndk/guides/graphics), [Vulkan specification](https://registry.khronos.org/vulkan/), [Android GLES32](https://developer.android.com/reference/android/opengl/GLES32).
