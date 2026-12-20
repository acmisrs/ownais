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

public struct RenderTicket: Sendable, Equatable, Hashable {
    public let id: UUID
    public let generation: UInt64
    public let extent: PixelExtent
    public let pixelFormat: RenderPixelFormat
}

public enum RenderPixelFormat: String, Sendable, Codable, Equatable, Hashable, CaseIterable {
    case rgba16Float
    case rgba32Float
    case bgra8Unorm
    case rgba8Unorm
    case rgba16Unorm
}

public enum RenderFailure: Error, Sendable, Equatable, Hashable {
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

public struct RenderRequest: Sendable, Equatable, Hashable {
    public let snapshot: RecipeSnapshot
    public let extent: PixelExtent
    public let quality: RenderQuality
    public let pixelFormat: RenderPixelFormat
}

public enum RenderQuality: String, Sendable, Codable, Equatable, Hashable, CaseIterable {
    case preview
    case export
}

public protocol PresentationDrawableProviding: AnyObject, Sendable {
    @MainActor
    func acquireDrawableToken() throws(PresentationFailure) -> PresentationDrawableToken

    @MainActor
    func markDrawablePresented(_ token: PresentationDrawableToken, generation: UInt64)
}

public protocol PresentationAdapting: Sendable {
    @MainActor
    func present(
        _ ticket: RenderTicket,
        expectedGeneration: UInt64,
        to drawableProvider: any PresentationDrawableProviding
    ) async throws(PresentationFailure)
}

public protocol ExportStreamingSink: Sendable {
    var configuration: ExportSinkConfiguration { get }
    var committedRows: Int { get async }
    func writeStrip(_ strip: ExportStrip) async throws(ExportSinkFailure) -> ExportProgress
    func finalize() async throws(ExportSinkFailure)
    func cancel() async
}

public protocol MemoryGoverning: Sendable {
    func reserve(bytes: UInt64, for domain: MemoryBudgetDomain) async throws(MemoryGovernorFailure) -> MemoryReservation
    func release(_ reservation: MemoryReservation) async
    func updatePressure(_ level: MemoryPressureLevel) async
    func setAdmissionsAllowed(_ allowed: Bool, for domain: MemoryBudgetDomain) async
    func usageSnapshot() async -> MemoryUsageSnapshot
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

## Document v1 format

Frozen as `contract-v1`. A document v1 file is UTF-8 JSON with no byte order mark, sorted object keys, two-space indentation, no space before colons and a trailing newline. Every UUID and SHA-256 digest is lowercase. Every `UInt64` seed is encoded as a canonical base-10 string without leading zeros (except `"0"`).

### Schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "urn:picnais:document:1",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "schemaVersion",
    "documentID",
    "asset",
    "crop",
    "referenceSensorExtent",
    "layers",
    "exportSettings"
  ],
  "properties": {
    "schemaVersion": {
      "const": 1
    },
    "documentID": {
      "$ref": "#/$defs/uuid"
    },
    "asset": {
      "$ref": "#/$defs/assetReference"
    },
    "crop": {
      "$ref": "#/$defs/normalizedCropRect"
    },
    "referenceSensorExtent": {
      "$ref": "#/$defs/pixelExtent"
    },
    "layers": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/recipeLayer"
      }
    },
    "exportSettings": {
      "$ref": "#/$defs/exportSettings"
    }
  },
  "$defs": {
    "uuid": {
      "type": "string",
      "pattern": "^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$"
    },
    "sha256": {
      "type": "string",
      "pattern": "^[0-9a-f]{64}$"
    },
    "decimalUInt64": {
      "type": "string",
      "pattern": "^(0|[1-9][0-9]{0,19})$"
    },
    "pixelExtent": {
      "type": "object",
      "additionalProperties": false,
      "required": ["width", "height"],
      "properties": {
        "width": {
          "type": "integer",
          "minimum": 1,
          "maximum": 65536
        },
        "height": {
          "type": "integer",
          "minimum": 1,
          "maximum": 65536
        }
      }
    },
    "normalizedCropRect": {
      "type": "object",
      "additionalProperties": false,
      "required": ["x", "y", "width", "height"],
      "properties": {
        "x": {
          "type": "number",
          "minimum": 0,
          "maximum": 1
        },
        "y": {
          "type": "number",
          "minimum": 0,
          "maximum": 1
        },
        "width": {
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 1
        },
        "height": {
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 1
        }
      }
    },
    "assetStorage": {
      "oneOf": [
        {
          "type": "object",
          "additionalProperties": false,
          "required": ["kind", "path"],
          "properties": {
            "kind": {
              "const": "packageRelative"
            },
            "path": {
              "type": "string",
              "minLength": 1
            }
          }
        },
        {
          "type": "object",
          "additionalProperties": false,
          "required": ["kind", "bookmarkDataBase64", "displayName"],
          "properties": {
            "kind": {
              "const": "bookmark"
            },
            "bookmarkDataBase64": {
              "type": "string",
              "minLength": 1
            },
            "displayName": {
              "type": "string",
              "minLength": 1
            }
          }
        }
      ]
    },
    "assetReference": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "sha256",
        "dimensions",
        "orientationNormalization",
        "assumedSRGB",
        "storage"
      ],
      "properties": {
        "sha256": {
          "$ref": "#/$defs/sha256"
        },
        "dimensions": {
          "$ref": "#/$defs/pixelExtent"
        },
        "orientationNormalization": {
          "enum": [
            "topLeft",
            "topRight",
            "bottomRight",
            "bottomLeft",
            "leftTop",
            "rightTop",
            "rightBottom",
            "leftBottom"
          ]
        },
        "assumedSRGB": {
          "type": "boolean"
        },
        "storage": {
          "$ref": "#/$defs/assetStorage"
        }
      }
    },
    "blendMode": {
      "enum": ["normal", "multiply", "screen", "overlay"]
    },
    "profileReference": {
      "type": "object",
      "additionalProperties": false,
      "required": ["identifier", "revision", "sha256"],
      "properties": {
        "identifier": {
          "type": "string",
          "pattern": "^[a-z0-9]+([.-][a-z0-9]+)*$",
          "maxLength": 96
        },
        "revision": {
          "type": "integer",
          "minimum": 1,
          "maximum": 2147483647
        },
        "sha256": {
          "$ref": "#/$defs/sha256"
        }
      }
    },
    "opticalEffect": {
      "oneOf": [
        {
          "type": "object",
          "additionalProperties": false,
          "required": ["kind", "parameters"],
          "properties": {
            "kind": {
              "const": "unsharp"
            },
            "parameters": {
              "type": "object",
              "additionalProperties": false,
              "required": ["radiusPixels", "amount"],
              "properties": {
                "radiusPixels": { "type": "number", "minimum": 0, "maximum": 32 },
                "amount": { "type": "number", "minimum": 0, "maximum": 3 }
              }
            }
          }
        },
        {
          "type": "object",
          "additionalProperties": false,
          "required": ["kind", "parameters"],
          "properties": {
            "kind": {
              "const": "vignette"
            },
            "parameters": {
              "type": "object",
              "additionalProperties": false,
              "required": ["strength"],
              "properties": {
                "strength": { "type": "number", "minimum": 0, "maximum": 1 }
              }
            }
          }
        },
        {
          "type": "object",
          "additionalProperties": false,
          "required": ["kind", "parameters"],
          "properties": {
            "kind": {
              "const": "bloom"
            },
            "parameters": {
              "type": "object",
              "additionalProperties": false,
              "required": ["threshold", "strength", "verticalSigma", "radialSigma", "verticalMix"],
              "properties": {
                "threshold": { "type": "number", "minimum": 0, "maximum": 1 },
                "strength": { "type": "number", "minimum": 0, "maximum": 4 },
                "verticalSigma": { "type": "number", "minimum": 0.1, "maximum": 64 },
                "radialSigma": { "type": "number", "minimum": 0.1, "maximum": 64 },
                "verticalMix": { "type": "number", "minimum": 0, "maximum": 1 }
              }
            }
          }
        },
        {
          "type": "object",
          "additionalProperties": false,
          "required": ["kind", "parameters"],
          "properties": {
            "kind": {
              "const": "noise"
            },
            "parameters": {
              "type": "object",
              "additionalProperties": false,
              "required": ["lumaRead", "lumaShot", "chromaRead", "chromaShot"],
              "properties": {
                "lumaRead": { "type": "number", "minimum": 0, "maximum": 1 },
                "lumaShot": { "type": "number", "minimum": 0, "maximum": 1 },
                "chromaRead": { "type": "number", "minimum": 0, "maximum": 1 },
                "chromaShot": { "type": "number", "minimum": 0, "maximum": 1 }
              }
            }
          }
        }
      ]
    },
    "recipeLayer": {
      "oneOf": [
        {
          "type": "object",
          "additionalProperties": false,
          "required": ["type", "id", "profile", "opacity", "blend", "enabled", "seed"],
          "properties": {
            "type": { "const": "camera" },
            "id": { "$ref": "#/$defs/uuid" },
            "profile": { "$ref": "#/$defs/profileReference" },
            "opacity": { "type": "number", "minimum": 0, "maximum": 1 },
            "blend": { "$ref": "#/$defs/blendMode" },
            "enabled": { "type": "boolean" },
            "seed": { "$ref": "#/$defs/decimalUInt64" }
          }
        },
        {
          "type": "object",
          "additionalProperties": false,
          "required": ["type", "id", "effect", "opacity", "blend", "enabled", "seed"],
          "properties": {
            "type": { "const": "effect" },
            "id": { "$ref": "#/$defs/uuid" },
            "effect": { "$ref": "#/$defs/opticalEffect" },
            "opacity": { "type": "number", "minimum": 0, "maximum": 1 },
            "blend": { "$ref": "#/$defs/blendMode" },
            "enabled": { "type": "boolean" },
            "seed": { "$ref": "#/$defs/decimalUInt64" }
          }
        }
      ]
    },
    "exportSettings": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "format",
        "colorSpace",
        "renderingIntent",
        "blackPointCompensation",
        "quality"
      ],
      "properties": {
        "format": {
          "enum": ["jpeg", "png", "tiff"]
        },
        "colorSpace": {
          "enum": ["srgb", "display-p3", "extended-linear-rec709"]
        },
        "renderingIntent": {
          "enum": ["relative-colorimetric", "perceptual"]
        },
        "blackPointCompensation": {
          "type": "boolean"
        },
        "quality": {
          "type": "number",
          "minimum": 0,
          "maximum": 1
        },
        "outputExtent": {
          "$ref": "#/$defs/pixelExtent"
        }
      }
    }
  }
}
```

### Example

```json
{
  "asset": {
    "assumedSRGB": false,
    "dimensions": {
      "height": 1200,
      "width": 1600
    },
    "orientationNormalization": "topLeft",
    "sha256": "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
    "storage": {
      "kind": "packageRelative",
      "path": "Originals/source.jpg"
    }
  },
  "crop": {
    "height": 1,
    "width": 1,
    "x": 0,
    "y": 0
  },
  "documentID": "550e8400-e29b-41d4-a716-446655440000",
  "exportSettings": {
    "blackPointCompensation": true,
    "colorSpace": "srgb",
    "format": "jpeg",
    "quality": 0.92,
    "renderingIntent": "relative-colorimetric"
  },
  "layers": [
    {
      "blend": "normal",
      "enabled": true,
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "opacity": 1,
      "profile": {
        "identifier": "sony.dsc-f505",
        "revision": 1,
        "sha256": "2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae"
      },
      "seed": "18446744073709551615",
      "type": "camera"
    },
    {
      "blend": "overlay",
      "effect": {
        "kind": "unsharp",
        "parameters": {
          "amount": 0.35,
          "radiusPixels": 1.1
        }
      },
      "enabled": true,
      "id": "550e8400-e29b-41d4-a716-446655440002",
      "opacity": 0.5,
      "seed": "42",
      "type": "effect"
    },
    {
      "blend": "multiply",
      "effect": {
        "kind": "vignette",
        "parameters": {
          "strength": 0.12
        }
      },
      "enabled": true,
      "id": "550e8400-e29b-41d4-a716-446655440003",
      "opacity": 0.75,
      "seed": "0",
      "type": "effect"
    },
    {
      "blend": "screen",
      "effect": {
        "kind": "bloom",
        "parameters": {
          "radialSigma": 2.5,
          "strength": 0.28,
          "threshold": 0.86,
          "verticalMix": 0.75,
          "verticalSigma": 12
        }
      },
      "enabled": true,
      "id": "550e8400-e29b-41d4-a716-446655440004",
      "opacity": 1,
      "seed": "9007199254740993",
      "type": "effect"
    },
    {
      "blend": "normal",
      "effect": {
        "kind": "noise",
        "parameters": {
          "chromaRead": 0.012,
          "chromaShot": 0.008,
          "lumaRead": 0.004,
          "lumaShot": 0.012
        }
      },
      "enabled": false,
      "id": "550e8400-e29b-41d4-a716-446655440005",
      "opacity": 0.5,
      "seed": "777",
      "type": "effect"
    }
  ],
  "referenceSensorExtent": {
    "height": 1200,
    "width": 1600
  },
  "schemaVersion": 1
}
```

### Validation

- Reject payloads larger than 16 MiB (`16_777_216` bytes), UTF-8 byte order marks, invalid UTF-8 and duplicate JSON keys before decoding.
- Reject unknown keys, unknown layer types, unknown effect kinds and out-of-bounds parameters with a typed error carrying the exact field path.
- Validate `PixelExtent` bounds (`1...65536` per axis and checked 64-bit `width * height <= 268435456`) for `asset.dimensions`, `referenceSensorExtent` and `exportSettings.outputExtent` before any image allocation.
- Validate `crop` with finite coordinates where `x >= 0`, `y >= 0`, `width > 0`, `height > 0`, `x + width <= 1` and `y + height <= 1`.
- Validate unique `layers[i].id`, finite `opacity` in `[0, 1]`, canonical `UInt64` decimal string seeds up to `18446744073709551615`, package-relative paths free of traversal (`..`, leading `/`, `\`, NUL) and valid base64 bookmarks.

### Compatibility

- `DocumentCodec.load(_:)` returns `.editable(PicnaisDocument)` for `schemaVersion == 1`.
- For `schemaVersion > 1`, `load(_:)` validates payload size, UTF-8, key uniqueness and inspectable metadata bounds (`documentID`, `asset.sha256`, `asset.dimensions`) and returns `.readOnlyUnknownVersion(UnknownVersionDocument)` if safely inspectable, or fails with a typed `DocumentCodecError`.
- `DocumentCodec.decodeEditable(_:)` fails with `DocumentCodecError.unsupportedSchemaVersion(version)` on any unknown future version.
- Saving writes to a sibling temporary file in the destination directory, synchronizes to disk and atomically replaces the target so an interruption before replacement leaves the previous file intact.

### Migration

- `DocumentMigrationRegistry` applies ordered `DocumentMigrationStep` transformations from older schema versions up to `PicnaisDocument.currentSchemaVersion`, rejecting missing steps with `unsupportedSchemaVersion` and invalid or cyclic step targets with `migrationFailed`.
- Schema version 1 is the initial format; future schema increments require a versioned contract change and an explicit migration step.

## Job state contract

Export jobs transition queued to running to completed, failed or cancelled. Running may enter pausing and paused at a committed strip boundary, then return to running. Cancellation is idempotent and can occur from queued or paused. A terminal job cannot restart. Retry creates a new job with the same frozen inputs and a new ID. Progress is monotonic within an attempt and includes committed rows and total rows. Only the destination owner may finalize or delete temporary files.

## Source checks

Run language-aware checks in CI on authored source files. For Swift, inspect trivia with SwiftSyntax and reject line, block and documentation comment trivia. For Metal and C++, use a lexer that distinguishes comments from quoted strings and preprocessor tokens. Apply equivalent parsers to Kotlin, Rust and JavaScript. Reject new suppression comments and documentation comments. Allow generated files only through an explicit generated-directory inventory. The source policy covers test code and examples intended for copying into source files.
