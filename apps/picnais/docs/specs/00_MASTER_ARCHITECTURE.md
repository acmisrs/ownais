# Picnais architecture

## Scope and decisions

Picnais is the flagship creative application of Ownais. It applies reversible camera and optical emulation to imported photographs. The original bytes remain immutable. A document stores an ordered recipe, references to source assets and profile revisions, and presentation state. Export always evaluates a frozen recipe at requested output dimensions. macOS is the MVP. Android and web are planned ports sharing the mathematical contract and fixture corpus.

The initial profiles are creative approximations of the Sony DSC-F505 and Nikon Coolpix 950. Published camera specifications establish the hardware context. The matrices, curves, noise and bloom coefficients in this specification are authored starting values, not measured camera response or recovered firmware. A calibration program must precede any claim of physical fidelity.

## Dependency graph

Arrows point from consumer to dependency. Each module has a separately owned package target and test target.

```text
AppHost -> AppKitUI, DocumentState, AssetIO, MetalRenderer, ProfileStore
AppKitUI -> DocumentState, RenderContracts
DocumentState -> Domain, RenderContracts
AssetIO -> Domain
ProfileStore -> Domain, ProfileSchema
MetalRenderer -> RenderContracts, Domain, MetalKernels
RenderContracts -> Domain
ProfileSchema -> Domain
MetalKernels -> Metal
Domain -> Swift standard library
```

Domain and RenderContracts import no AppKit, Metal, Core Image or persistence framework. AssetIO owns sandbox access and decoding. MetalRenderer owns GPU objects and scheduling. AppKitUI owns windows and gestures. DocumentState serializes commands and publishes immutable snapshots. ProfileStore owns installed profile storage and change notifications. AppHost alone wires concrete implementations. Shared ABI changes require a versioned contract change and conformance tests before consumers merge.

## Values and boundaries

Use UUID for document-local identity and SHA-256 for content identity. Persist identifiers as lowercase strings. All cross-actor payloads must be Sendable values. GPU handles remain inside the renderer. The following interfaces are the initial Swift contract. Render outputs refer to renderer-owned resources with explicit release and never imply ownership of an MTLTexture.

```swift
import Foundation

public struct PixelExtent: Sendable, Codable, Equatable {
    public let width: Int
    public let height: Int
}

public enum BlendMode: String, Sendable, Codable {
    case normal, multiply, screen, overlay
}

public struct ProfileReference: Sendable, Codable, Equatable {
    public let identifier: String
    public let revision: Int
    public let sha256: String
}

public struct CameraLayer: Sendable, Codable, Identifiable {
    public let id: UUID
    public let profile: ProfileReference
    public let opacity: Float
    public let blend: BlendMode
    public let enabled: Bool
    public let seed: UInt64
}

public enum OpticalEffect: Sendable, Codable {
    case unsharp(radiusPixels: Float, amount: Float)
    case vignette(strength: Float)
    case bloom(threshold: Float, strength: Float, verticalSigma: Float, radialSigma: Float, verticalMix: Float)
    case noise(lumaRead: Float, lumaShot: Float, chromaRead: Float, chromaShot: Float)
}

public struct EffectLayer: Sendable, Codable, Identifiable {
    public let id: UUID
    public let effect: OpticalEffect
    public let opacity: Float
    public let blend: BlendMode
    public let enabled: Bool
    public let seed: UInt64
}

public enum RecipeLayer: Sendable, Codable, Identifiable {
    case camera(CameraLayer)
    case effect(EffectLayer)

    public var id: UUID {
        switch self {
        case .camera(let layer): return layer.id
        case .effect(let layer): return layer.id
        }
    }
}

public struct RecipeSnapshot: Sendable {
    public let documentID: UUID
    public let generation: UInt64
    public let assetDigest: String
    public let layers: [RecipeLayer]
}

public struct RenderTicket: Sendable, Hashable {
    public let id: UUID
    public let generation: UInt64
}

public enum RenderFailure: Error, Sendable {
    case invalidExtent
    case missingAsset
    case missingProfile
    case unsupportedProfile
    case allocationFailed
    case deviceUnavailable
    case executionFailed
    case cancelled
}

public protocol ImageRendering: Sendable {
    func render(_ request: RenderRequest) async throws(RenderFailure) -> RenderTicket
    func release(_ ticket: RenderTicket) async
}

public struct RenderRequest: Sendable {
    public let snapshot: RecipeSnapshot
    public let extent: PixelExtent
    public let quality: RenderQuality
}

public enum RenderQuality: String, Sendable {
    case preview, export
}

public protocol DocumentCommandHandling: Sendable {
    func apply(_ command: DocumentCommand) async throws -> RecipeSnapshot
}

public enum DocumentCommand: Sendable {
    case insertLayer(RecipeLayer, Int)
    case setOpacity(UUID, Float)
    case setBlend(UUID, BlendMode)
    case setEnabled(UUID, Bool)
    case moveLayer(UUID, Int)
    case removeLayer(UUID)
}
```

A ticket is an opaque lease. Presentation uses a renderer-owned adapter that resolves the lease to a drawable on the rendering executor. An export uses a separate streaming sink contract defined in the Metal specification. Release is idempotent. Validate finite opacity in [0,1], positive extents and unique layer IDs at command admission. Reject missing IDs and out-of-range moves. Add-layer commands are admitted only after the referenced profile is pinned.

## State and data flow

1. AssetIO acquires a security-scoped URL when needed, reads orientation and ICC metadata, computes the source digest and stages immutable source bytes.
2. DocumentState commits an asset reference and recipe as a new generation. A command produces an inverse command or a prior snapshot for undo. Coalesce slider drags into one undo transaction.
3. ProfileStore resolves exact content hashes. A missing profile leaves the layer disabled for evaluation and visibly unresolved. Never substitute a newer revision silently.
4. The preview coordinator requests a bounded proxy for the latest generation. The renderer compiles a dependency graph, evaluates it and returns a lease.
5. The main actor presents only a matching generation and releases stale tickets. A newer preview cancels queued work and marks submitted work obsolete.
6. Export pins source, profile bytes, recipe, color settings and seed. Subsequent edits cannot change the job. Stream tiles into a temporary destination and atomically replace the final file after successful encoding.

## Persistence and concurrency

Document format version 1 stores schemaVersion, documentID, asset references, ordered layers, and export settings. Store UI layout separately in application preferences. Use sorted-key JSON for stable diffs, with explicit version migration and validated decode. Save via a sibling temporary file and atomic replacement. Keep original assets in a document package or use bookmarks with a missing-file relink flow. Never modify originals.

Use a serial state actor for mutations, a bounded render executor for GPU submissions and independent export tasks under a shared memory governor. AppKit runs on MainActor. No synchronous GPU waits on the main thread. Cancellation is cooperative after GPU submission. Resource destruction follows completion handlers.

## Source code policy

Source code must contain zero inline or block comments in Swift, Metal, C++, Kotlin, Rust, JavaScript and other implementation languages. Documentation comments are prohibited too. Explain decisions in these specifications and architecture records. Use descriptive names, explicit units, small functions, typed errors and narrow interfaces. CI must inspect parsed source trivia or language-aware tokens for comments, excluding string literals and required tool-generated files from the authored-source scope. Avoid comment-based lint suppressions. Keep generated files outside authored-source checks and document generator ownership.

## Delivery and verification

Build Domain and schema fixtures first, then renderer and state independently against frozen contracts. UI uses a fake renderer until integration. AssetIO supplies orientation and color fixtures. Require unit tests for every command, migration, blend and validation rule. GPU tests compare linear float output against a CPU reference with absolute tolerance 0.002 for nonrandom operations and separately calibrated statistical tests for noise. Test cancellation, memory pressure, device failure and export atomicity. Review public API changes centrally to avoid conflicting edits.

## References

Platform contracts and implementation details are linked in the platform documents. Camera provenance and calibration limits are recorded in the profile specification.

## Contract completion and integration

The Swift declarations above define value fields. Public package types must expose explicit public initializers for validated construction, since synthesized memberwise initializers are internal. Provide throwing factories for externally supplied extents and layer values. Define add-layer and undo commands in the state package after resolving a pinned profile. A layer insertion uses a stable UUID and an index in 0...count. A move index is the final index after removal. Every accepted edit increments generation once. Undo restores content with a new generation.

The renderer adapter offers a main-actor presentation method accepting a RenderTicket and a drawable provider owned by the UI. The adapter rejects expired tickets and mismatched generations. A successful presentation retains the resource until GPU completion. The release operation removes the caller lease and schedules reclamation after all GPU consumers finish. A fake renderer implements the same lifecycle for UI tests.

Use a Swift package per independently owned module or a target with equivalent dependency restrictions. Keep shader resources within MetalKernels and load them through the package bundle. AppHost supplies the dependency injection composition root. The current Xcode project is an initial shell and requires an AppKit application entry point before core window integration.

Document v1 persists the source digest, source dimensions, orientation normalization, normalized crop rectangle, ordered layers, profile digests and seeds. Serialize UInt64 seeds as decimal strings in the external document format to preserve precision in JavaScript. Document loading validates bounds before allocating images. Unknown document versions open read-only only if safely inspectable.

## Delivery gates

1. Freeze schema and reference vectors, including identity, impulse, color bars and transparent edges.
2. Implement Domain and ProfileSchema with malformed input tests and golden profile parsing.
3. Implement AssetIO and state with fixtures for EXIF orientations, ICC conversion, undo and missing assets.
4. Implement CPU reference and Metal graph independently, then compare fixtures and tiled exports.
5. Connect AppKit panels using fake rendering, then integrate presentation and lifecycle transitions.
6. Measure performance on an identified Apple Silicon device and record OS, GPU, input size, thermal state and percentile frame times.
7. Port the shared fixture corpus to Android and web. Gate each backend on the same error bounds.

Each change to numerical semantics requires a new fixture version and a compatibility decision. Record ownership of files before parallel implementation. Merge contract changes first and avoid simultaneous edits to shared declarations.

## Layer wire representation

Use an explicit tagged JSON object for each layer, with type equal to camera or effect, an id string, enabled boolean, opacity number, blend string and seed decimal string. A camera layer adds profile with identifier, revision and sha256. An effect layer adds effect with kind equal to unsharp, vignette, bloom or noise and a parameters object. Parameter names, units and bounds match the corresponding profile fields. Unsharp uses radiusPixels and amount. Vignette uses strength in [0,1]. Bloom and noise use the complete corresponding profile objects. Reject unknown keys in v1. Implement explicit Codable encoding for this representation. Swift enum synthesis is not the wire format.

Standalone effects operate on the document raster using a stored reference sensor extent of 1600 × 1200 unless the document specifies another validated extent. The same scaling and halo rules apply. Camera layers execute the full profile. An effect layer executes only its named operation. Use effect opacity and blend with the same composition contract. Profiles are immutable; users can add an independent effect to adjust a look without modifying installed bytes.

## Job state contract

Export jobs transition queued to running to completed, failed or cancelled. Running may enter pausing and paused at a committed strip boundary, then return to running. Cancellation is idempotent and can occur from queued or paused. A terminal job cannot restart. Retry creates a new job with the same frozen inputs and a new ID. Progress is monotonic within an attempt and includes committed rows and total rows. Only the destination owner may finalize or delete temporary files.

## Source checks

Run language-aware checks in CI on authored source files. For Swift, inspect trivia with SwiftSyntax and reject line, block and documentation comment trivia. For Metal and C++, use a lexer that distinguishes comments from quoted strings and preprocessor tokens. Apply equivalent parsers to Kotlin, Rust and JavaScript. Reject new suppression comments and documentation comments. Allow generated files only through an explicit generated-directory inventory. The source policy covers test code and examples intended for copying into source files.
