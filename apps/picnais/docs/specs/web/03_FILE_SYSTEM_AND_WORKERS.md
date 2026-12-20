# Web files and workers

## File access

Use file input and drag-and-drop as the baseline. Read File objects as streams or slices and validate size before decoding. Where available, showOpenFilePicker and showSaveFilePicker require a secure context and user activation. Query permissions before reusing handles and request access from a user gesture when needed. Fall back to an object URL download for small exports. Revoke URLs after use.

Use the origin private file system for temporary large exports and staged assets where available. navigator.storage.getDirectory returns the root handle. Dedicated workers can use synchronous access handles for supported OPFS files. Handle quota failures explicitly. Request persistent storage only with a clear user benefit. Browser storage can be evicted, so offer an explicit project download.

## Profile cache

Store validated profile bytes in IndexedDB keyed by SHA-256, with identifier and revision indexes. Verify the digest when reading. Commit metadata and bytes in one transaction. Reject duplicate identifier/revision pairs with different content unless explicitly installed as distinct revisions. A document pins the digest. Preserve unknown versions for inspection and report unsupported evaluation.

## Worker protocol

Messages contain protocolVersion, requestID, generation, kind and payload. Supported kinds are initialize, render, cancel, release, export and shutdown. Respond with ready, progress, result or failure. Reject unknown versions and invalid dimensions. Transfer buffers where possible. A cancellation token is checked between tiles and passes. Discard results from obsolete generations. Terminate and recreate a worker after an unrecoverable fault.

For shared memory require cross-origin isolation and SharedArrayBuffer capability. Use Atomics for coordination only when needed. Without isolation use transferable buffers. Do not require shared memory for correctness.

## Recovery

Record export progress and frozen recipe in IndexedDB or OPFS checkpoints. Resume only when the encoder supports restartable boundaries. Otherwise restart the export from the frozen recipe. Delete temporary files after successful completion or cancellation. Test denied permissions, quota exhaustion, tab suspension and worker crashes.

## References

[File System API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API), [File System Access](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system), [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API), [Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API).
