# Picnais Fixture Corpus Format Specification

Version: 1 (`corpusVersion: "v1"`, `schemaVersion: 1`)

This document specifies the platform-neutral fixture corpus format shared by macOS (Swift / Metal), Android (Kotlin / C++ / Vulkan / GLES), and Web (Rust / WASM / WebGPU / WebGL2), together with the v1 reference acceptance vectors. It closes the fixture-format, quantization-index, noise-tolerance, and ICC-threshold entries in [contract-gaps.md](../contract-gaps.md).

## 1. Repository Layout

Each immutable corpus version lives in its own directory under `Fixtures/<version>/` in `acmisrs/picnais`:

```text
Fixtures/
  README.md
  v1/
    manifest.json
    rasters/
      <id>.input.f32rgba
      <id>.expected.f32rgba
```

Any change to numerical semantics requires a new corpus version (`v2`, `v3`, ...) and an explicit compatibility decision rather than mutating an earlier frozen version.

## 2. Raster Binary Encoding (`.f32rgba`)

Both `input` and `expected` raster files use the same headerless, platform-neutral binary encoding:

| Property | Value |
| --- | --- |
| Header bytes | `0` (dimensions and metadata live exclusively in `manifest.json`) |
| Pixel format | IEEE 754 binary32 (`float32`), identifier `"float32-le"` |
| Byte order | Little-endian |
| Channel layout | Interleaved RGBA (`R`, `G`, `B`, `A`), 4 channels, 16 bytes per pixel |
| Color space | Extended linear Rec.709 RGB with D65 white point (`"linear-rec709-d65"`) |
| Alpha representation | Straight alpha (`"straight"`), `[0.0, 1.0]`; transparent pixels (`alpha <= 1e-6`) carry zero RGB |
| Coordinate origin | Top-left (`"top-left"`), row-major (`x` left-to-right `0..<width`, `y` top-to-bottom `0..<height`) |
| Pixel byte offset | `((y * width) + x) * 16` |
| Expected file size | `width * height * 16` bytes, validated with overflow-checked 64-bit arithmetic (`width * height <= 268435456`) |
| Sample validity | Every `float32` sample must be finite (no `NaN`, `+Inf`, or `-Inf`) |
| Integrity digest | Lowercase 64-hex-character SHA-256 over the exact raw file bytes |

## 3. Manifest Schema (`Fixtures/<version>/manifest.json`)

The manifest is UTF-8 JSON without a byte order mark, serialized with sorted keys, 2-space indentation, unescaped slashes, and a single trailing `\n` so regeneration produces identical bytes and SHA-256 digests.

### Top-level fields

| Field | Type | Meaning |
| --- | --- | --- |
| `schemaVersion` | integer (`1`) | Format version of the manifest schema. Reject unsupported versions. |
| `corpusVersion` | string (`"v1"`) | Version directory name; must match the requested corpus version. |
| `generator` | object | `{ "name": "generate-fixtures", "version": 1 }` identifying the deterministic generator. |
| `encoding` | object | Corpus-wide raster contract (`pixelFormat`, `byteOrder`, `channelLayout`, `colorSpace`, `alphaMode`, `origin`, `headerBytes`). |
| `fixtures` | array | Ordered array of unique fixture entries. Duplicate `id` values are rejected. |

### Per-fixture entry fields

| Field | Type | Meaning |
| --- | --- | --- |
| `id` | string | Unique path-safe identifier (no `/`, `\`, `.`, or `..`). |
| `version` | string | Corpus version (`"v1"`). Must match `corpusVersion`. |
| `category` | string | One of `"identity"`, `"color"`, `"optics"`, `"bloom"`, `"noise"`, `"jpeg"`, `"composition"`. |
| `description` | string | Concise human-readable description of what the vector verifies. |
| `input` | object | Input raster descriptor (`path`, `sha256`, `width`, `height`, `channelLayout`, `pixelFormat`, `byteCount`). |
| `expected` | object | Expected output raster descriptor with the same fields as `input`. |
| `tolerance` | object | Numeric acceptance bounds (Section 4). |
| `operation` | object | Tagged operation descriptor `{ "kind": "...", "parameters": { ... } }` carrying exact parameters (and `UInt64` seeds as decimal strings) so every platform evaluates the exact same operation without hardcoding constants. |

All raster `path` values are relative to `Fixtures/<version>/`, use forward slashes, contain no `.` or `..` segments, and must resolve strictly inside `Fixtures/<version>/`.

## 4. Tolerances and Closed Contract Gaps

### 4.1 Per-fixture tolerance object

| Field | Meaning |
| --- | --- |
| `mode` | `"absolute"` for deterministic pixel comparisons; `"statistical"` for noise vectors (which also carry exact CPU float32 reference rasters). |
| `rgbAbsolute` | Cross-backend (GPU/WASM/Android vs CPU reference) maximum absolute error per linear RGB channel. Default `0.002` for nonrandom operations per [00_MASTER_ARCHITECTURE.md](00_MASTER_ARCHITECTURE.md). |
| `alphaAbsolute` | Cross-backend maximum absolute error on straight alpha. Default `0.002`. |
| `referenceAbsolute` | Tighter CPU-to-CPU float32 reference tolerance (`1e-6` for identity/blend, `1e-5` for matrix/tone/optics/bloom/noise, `1e-4` for JPEG DCT round-trip). |
| `statistical` | Present on `"statistical"` fixtures; carries `sampleCount` (`1000000`), `seed`, `baseLinearRGB`, `expectedMean`, `meanAbsoluteTolerance`, `expectedLumaStdDev`, `expectedChromaStdDev`, `varianceRelativeTolerance`, and verified empirical means/variances for `Y`, `Cb`, and `Cr`. |

### 4.2 Noise statistical tolerance derivation (`PCN-CTR-06`)

Each noise variate is the Irwin-Hall sum of 12 independent 24-bit uniform samples minus 6, with exact mean `0`, variance `1`, and excess kurtosis `-0.1`. Scaled by channel standard deviation `sigma = sqrt(read^2 + shot^2 * max(Y, 0))` over `N = 1,000,000` samples:

- Mean standard error: `SE(mean) = sigma / sqrt(N)`. Tolerance uses a 5-sigma bound: `meanAbsoluteTolerance = 5 * max(sigma_Y, sigma_C) / sqrt(N)`.
- Variance standard error: `SE(var) / var = sqrt((2 + excess_kurtosis) / N) = sqrt(1.9 / 1,000,000) ≈ 0.001378`. Tolerance uses `varianceRelativeTolerance = 0.0075` (`> 5.4` standard errors), rejecting broken PRNG streams or wrong read/shot scaling while avoiding false negatives across float24 GPU and double CPU uniform paths.

### 4.3 Quantization index convention reconciliation (`PCN-CTR-06`)

[01_CAMERA_PROFILE_SCHEMA.md](01_CAMERA_PROFILE_SCHEMA.md) and [02_IMAGE_PROCESSING_PIPELINE.md](02_IMAGE_PROCESSING_PIPELINE.md) agree on natural row-major frequency storage (`index = 8 * verticalFrequency + horizontalFrequency`) but swapped the letters `u` and `v`. The canonical notation adopted for v1 fixtures and implementations follows [02_IMAGE_PROCESSING_PIPELINE.md](02_IMAGE_PROCESSING_PIPELINE.md):

- `u` in `0...7` is horizontal frequency (column).
- `v` in `0...7` is vertical frequency (row).
- Quantization lookup index is `8 * v + u`.

Vector `jpeg-quant-orientation` uses an asymmetric quantization table (`Q = 1` for `v = 0`, `Q = 200` for `v > 0`) on orthogonal stripe blocks so swapping `u` and `v` fails immediately.

### 4.4 DCT DC scaling precision note

In `float32` arithmetic, `(Float(1.0 / sqrt(2.0)))^2` evaluates to `0.49999997` rather than `0.5`, which shifts `0.25 * c(0) * c(0) * 8128` from `1016.0` to `1015.99994` and tips the exact half-tie `63.5` down to `63` instead of `64`. Implementations must use the exact dyadic scale `0.125` when `u == 0 && v == 0`, `Float(0.25 / sqrt(2.0))` when exactly one of `u` or `v` is zero, and `0.25` when both are nonzero.

### 4.5 ICC acceptance thresholds (`PCN-CTR-06`)

For `AssetIO` and cross-platform color management converting embedded ICC profiles to extended linear Rec.709 RGB (D65):

- Untagged sRGB transfer function round-trip (`0.04045` / `0.0031308` thresholds): `1e-6` absolute in linear RGB.
- Matrix-shaper embedded ICC profiles (sRGB, Display P3, Adobe RGB, linear Rec.709) on in-gamut patches: `0.002` absolute in linear RGB against the analytical D65 Rec.709 target.
- LUT-based or relative-colorimetric out-of-gamut saturated patches across CMMs (ColorSync, Android CMS, Web): `0.005` absolute in linear RGB.

## 5. Reference Vectors v1

Manifest `Fixtures/v1/manifest.json` SHA-256: `baba362a92fc3bed06c207ce45995ff4d2680f810001d57c7fafd3df502bca73` (17 vectors, 34 `.f32rgba` rasters, 612 KiB total).

| ID | Dimensions | Category | Coverage |
| --- | --- | --- | --- |
| `identity-neutral-ramp` | `64 × 16` | `identity` | 64-step linear neutral ramp under identity profile |
| `color-bars-patches` | `64 × 32` | `identity` | Primary/secondary color bars, neutrals, chromatic patches, and extended `1.25` highlight |
| `matrix-tone-sony-patches` | `64 × 32` | `color` | Sony DSC-F505 color matrix, `[0, 1]` clamp, and 5-point piecewise-linear tone curve |
| `optics-center-impulse` | `33 × 33` | `optics` | Single center white impulse, 7-weight `sigma = 1` separable Gaussian unsharp |
| `optics-border-impulse` | `17 × 17` | `optics` | Corner and edge impulses with replicated borders and corner-normalized vignette |
| `hard-black-to-white-edge` | `32 × 16` | `optics` | Hard vertical black-to-white edge unsharp halo |
| `bloom-center-impulse` | `33 × 33` | `bloom` | Anisotropic vertical smear (`0.7 × verticalSigma`) and isotropic radial bloom |
| `bloom-corner-edge-impulse` | `33 × 33` | `bloom` | Corner and edge bloom impulses under replicated border clamping |
| `bloom-threshold-zero-flat-white` | `16 × 16` | `bloom` | Flat white field at `threshold = 0` adding exact `strength * H` without premature clamp |
| `bloom-threshold-one-bypass` | `16 × 16` | `bloom` | Flat white field at `threshold = 1` verifying exact bloom bypass |
| `transparent-colored-border` | `17 × 17` | `composition` | Transparent border (`alpha = 0`), semi-transparent colored rings, and premultiplied source-over |
| `composition-blend-modes` | `68 × 17` | `composition` | Four `17 × 17` grids for `normal`, `multiply`, `screen`, and `overlay` at `opacity = 0.75` |
| `noise-fixed-seed` | `64 × 64` | `noise` | Fixed-seed (`81985529216486895`) YCbCr read+shot noise, 64-entry hash table, and 1M-sample statistical bounds |
| `checkerboard-odd-dimensions` | `19 × 15` | `jpeg` | Odd-dimension `1 × 1` checkerboard under JPEG 4:2:0 subsampling and block padding |
| `jpeg-constant-blocks` | `16 × 8` | `jpeg` | Spec examples: `Y' = 0.5` (`DC -4 -> 0`) and `Y' = 1.0` (`DC 1016 -> 64`, clipped to `127`) |
| `jpeg-half-ties` | `16 × 8` | `jpeg` | Exact negative (`-128.5 -> -129`) and positive (`+126.5 -> +127`) DC half-ties from `0.0`/`1.0` pixels |
| `jpeg-quant-orientation` | `16 × 8` | `jpeg` | Asymmetric quantization table verifying natural row-major `Q[8 * v + u]` frequency order |

## 6. Deterministic Generation and Verification

Regenerate the v1 corpus:

```bash
swift run --package-path Tools/Fixtures generate-fixtures
```

Verify that on-disk files match deterministic regeneration byte-for-byte and pass every `FixtureKit` SHA-256 and numerical invariant check:

```bash
swift run --package-path Tools/Fixtures generate-fixtures --verify
```

Run `FixtureKit` tests:

```bash
swift test --package-path Packages/PicnaisKit --filter FixtureKitTests
```
