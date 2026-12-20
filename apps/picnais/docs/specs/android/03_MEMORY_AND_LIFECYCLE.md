# Android memory and lifecycle

## Lifecycle

Use ProcessLifecycleOwner for app foreground state and Activity lifecycle callbacks for surface validity. SurfaceHolder.Callback creates and destroys presentation surfaces. Stop frame scheduling on pause or surface destruction. onStop releases unpinned preview textures. Handle onTrimMemory signals by evicting optional caches and reducing export concurrency. A process may be killed without a final callback, so persist document state at committed edits.

The renderer moves through active, suspended, rebuilding and closed states. In-flight work owns its resources until fences signal. Recreate surface-dependent resources after rotation or resume. On VK_ERROR_DEVICE_LOST or EGL_CONTEXT_LOST invalidate the renderer generation, rebuild once and surface a typed failure on repeat. Do not retain activity references in native objects.

## Memory budgets

Start with a 128 MiB preview cache and a 256 MiB export working set on capable devices. Clamp to available device memory and measured GPU limits. Use one export tile and at most two preview submissions in flight. Estimate bytes for input, output, halos, staging and decoder buffers before admitting work. Reduce tile size under pressure. Release HardwareBuffer references and native imports only after GPU completion.

## Buffer sharing

HardwareBuffer is available from API 26. Check usage flags and format compatibility. Vulkan import requires supported external memory extensions and Android hardware buffer properties. Use vkGetAndroidHardwareBufferPropertiesANDROID and import memory through VkImportAndroidHardwareBufferInfoANDROID. Respect external formats and YCbCr conversion requirements. Synchronize ownership with supported fences and semaphore extensions. On GLES use supported EGL image extensions. Fall back to explicit upload if import or synchronization is unavailable. Zero-copy is conditional on producer and consumer compatibility.

## Storage

Use Photo Picker through ActivityResultContracts.PickVisualMedia for photos. Use ACTION_OPEN_DOCUMENT for profile files and ACTION_CREATE_DOCUMENT for export destinations. Persist URI permissions only when granted and needed. Copy inputs to app-private storage when durable access cannot be retained. Use ContentResolver streams and enforce byte and pixel limits before decoding. Never assume a content URI is a filesystem path.

A long user-initiated export must follow current foreground service and background execution rules for the target SDK. Persist checkpoints and use a user-visible notification when required. For provider destinations without atomic replacement, encode to a private temporary file first and copy after finalization. Report a failed copy and remove partial output when the provider permits.

## Tests

Exercise background process death, low memory, surface recreation and revoked URI grants. Assert that stale handles cannot be reused. Verify cancellation releases buffers and temporary files. Test export against local and cloud document providers.

## References

[Photo Picker](https://developer.android.com/training/data-storage/shared/photo-picker), [Storage Access Framework](https://developer.android.com/training/data-storage/shared/documents-files), [HardwareBuffer](https://developer.android.com/reference/android/hardware/HardwareBuffer), [Memory management](https://developer.android.com/topic/performance/memory).
