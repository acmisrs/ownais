# Lifecycle and idle mode

## State machine

The lifecycle coordinator owns active, occluded, idle, sleeping and terminating states. Active means a visible canvas with recent interaction. Occluded means no visible document canvas. Idle follows 60 seconds without input while visible. Sleeping takes precedence over all states. Terminating is terminal. Track exports independently, since user-requested exports may continue while the UI is hidden.

Observe NSWindow.didChangeOcclusionStateNotification and occlusionState.contains(.visible). Observe NSWorkspace.willSleepNotification and didWakeNotification using NSWorkspace.shared.notificationCenter. Observe application activation and screen sleep notifications. Track input using local event monitors and monotonic clock deadlines. Remove monitors and observers during shutdown.

## Resource policy

Active permits two preview submissions and a 256 MiB cache. Idle stops continuous presentation and trims unused textures after 10 seconds. Occluded cancels pending previews, releases drawables and evicts all unpinned intermediate textures. Sleeping stops admissions, marks previews obsolete, requests export pause at strip boundaries and releases resources after GPU completion. Persist resumable job metadata before acknowledging pause. Wake recreates device-dependent objects lazily and requests the latest visible generation.

Near-zero CPU means no periodic render loop or polling after quiescence. RAM cannot be guaranteed near zero while the process, AppKit and document state remain resident. Target zero retained intermediate GPU textures and under 32 MiB of optional caches after occlusion. Measure resident memory and GPU allocation separately. Release decoded proxies, pipeline caches where useful and CVMetalTextureCacheFlush when safe. Keep minimal document metadata and source references.

## Memory pressure

Use DispatchSource.makeMemoryPressureSource on a serial queue. On warning evict unpinned cache entries and lower preview resolution. On critical pressure stop preview submissions, reduce export concurrency to one and shrink tile dimensions. Never free in-flight resources. Scope ImageIO and Foundation-heavy loops with autoreleasepool per tile or decode batch. Backpressure producers when the budget is exhausted.

## Errors and recovery

Map decode, validation, storage and GPU errors into typed domain failures. Record operation ID, generation and recoverability without file contents. A corrupt profile is quarantined from the active registry and the document remains editable. A missing asset prompts relinking. Retry transient allocation and device failures once after reclamation. Preserve the last successful output and expose failure to the export queue. Cancellation is a normal terminal result.

## Verification

Exercise active-to-occluded-to-active transitions, sleep during GPU execution, wake after device loss, memory warnings during export and termination during atomic save. Assert zero new preview submissions while sleeping, bounded resource counts after completion and no writes to original files. Use signposts and Instruments to verify idle CPU and allocation targets on real hardware.

## Transition rules

| Event | Next state | Action |
| --- | --- | --- |
| Visible interaction | Active | Cancel idle deadline and schedule latest preview |
| Idle deadline reached | Idle | Stop animation and trim unpinned caches |
| Last canvas occluded | Occluded | Stop preview admission and release proxies |
| System will sleep | Sleeping | Pause exports at safe boundaries and drain GPU work |
| System did wake | Recompute visibility | Recreate resources on demand |
| Termination requested | Terminating | Persist state, stop admission and clean temporary files |

Notifications may arrive in different orders. Recompute the desired state from current facts after each event. Use a generation token for timers so stale deadlines cannot transition a resumed workspace. Do not block sleep notifications on unbounded work. A user-visible export can remain active while the workspace is occluded, subject to the memory governor and system sleep.

## References

[NSWorkspace](https://developer.apple.com/documentation/appkit/nsworkspace), [NSWindow](https://developer.apple.com/documentation/appkit/nswindow), [Dispatch memory pressure source](https://developer.apple.com/documentation/dispatch/dispatchsourcememorypressure).
