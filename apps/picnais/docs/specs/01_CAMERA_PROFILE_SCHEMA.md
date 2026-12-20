# Camera profile format

## Hardware evidence and calibration status

The Sony DSC-F505 was announced in 1999 with a 1/2-inch type 2.1 MP Super HAD CCD, 1600 × 1200 output and a 5× Carl Zeiss zoom with approximately 35–190 mm equivalent coverage and f/2.8–3.3 aperture. Contemporary review identifies a primary-color filter arrangement. The Nikon Coolpix 950 uses a 1/2-inch type 2.11 MP CCD, 1600 × 1200 output and a 7–21 mm Nikkor 3× zoom, approximately 38–115 mm equivalent, f/2.6–4. It offered TIFF and multiple JPEG compression settings. Optical format is a historical designation, not a literal sensor diagonal.

The requested red/blue emphasis, vertical bloom and shadow chroma for Sony and warm-green midtones, strong sharpening and JPEG texture for Nikon are artistic targets. The sources do not establish numerical color matrices, blooming thresholds, sensor bit depth, noise coefficients or quantization tables. All such values below are authored simulation parameters. The sensor bit depth is a simulated precision. Nikon mosaic is unknown. The profile tables are representative JPEG tables, not camera-extracted tables. Lens blur/sharpening is a tunable approximation.

Sources: [Sony review](https://www.dpreview.com/reviews/1796930185/sonydscf505/), [Sony contemporary announcement](https://pc.watch.impress.co.jp/docs/article/990823/sony.htm), [Nikon review](https://www.dpreview.com/reviews/4563530139/nikoncp950/), [Nikon manual](https://www.nikonusa.com/pdf/manuals/coolpix/cp950rm.pdf).

## Wire contract

A .json file contains UTF-8 JSON with no byte order mark. A .picnais file may contain that same JSON or the binary envelope defined below. The payload representation is identical. Reject duplicate keys, invalid UTF-8, nonfinite numbers, unknown fields and files larger than 256 KiB. Parse numbers as finite double values before conversion to float32. JSON Schema 2020-12 follows. Matrix rows multiply column RGB in linear Rec.709 primaries with D65 white. Curves contain five ordered [input, output] pairs. Require strictly increasing inputs, nondecreasing outputs and input endpoints 0 and 1. Quantization arrays use natural row-major frequency order, with index 8u+v for vertical frequency u and horizontal frequency v. Sigma and optical radius use virtual sensor pixels. Additional semantic checks apply after schema validation.


```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "urn:picnais:profile:1",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "schemaVersion",
    "identifier",
    "revision",
    "name",
    "provenance",
    "sensor",
    "matrix",
    "tone",
    "optics",
    "noise",
    "bloom",
    "jpeg"
  ],
  "properties": {
    "schemaVersion": {
      "const": 1
    },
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
    "name": {
      "type": "string",
      "minLength": 1,
      "maxLength": 128
    },
    "provenance": {
      "type": "string",
      "minLength": 1,
      "maxLength": 128
    },
    "sensor": {
      "$ref": "#/$defs/sensor"
    },
    "matrix": {
      "$ref": "#/$defs/matrix"
    },
    "tone": {
      "$ref": "#/$defs/curve"
    },
    "optics": {
      "$ref": "#/$defs/optics"
    },
    "noise": {
      "$ref": "#/$defs/noise"
    },
    "bloom": {
      "$ref": "#/$defs/bloom"
    },
    "jpeg": {
      "$ref": "#/$defs/jpeg"
    }
  },
  "$defs": {
    "matrix": {
      "type": "array",
      "items": {
        "type": "array",
        "items": {
          "type": "number",
          "minimum": -4,
          "maximum": 4
        },
        "minItems": 3,
        "maxItems": 3
      },
      "minItems": 3,
      "maxItems": 3
    },
    "curve": {
      "type": "array",
      "items": {
        "type": "array",
        "items": {
          "type": "number",
          "minimum": 0,
          "maximum": 1
        },
        "minItems": 2,
        "maxItems": 2
      },
      "minItems": 5,
      "maxItems": 5
    },
    "quant": {
      "type": "array",
      "items": {
        "type": "integer",
        "minimum": 1,
        "maximum": 255
      },
      "minItems": 64,
      "maxItems": 64
    },
    "sensor": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "width",
        "height",
        "technology",
        "mosaic",
        "bitDepth"
      ],
      "properties": {
        "width": {
          "type": "integer",
          "minimum": 16,
          "maximum": 65536
        },
        "height": {
          "type": "integer",
          "minimum": 16,
          "maximum": 65536
        },
        "technology": {
          "enum": [
            "ccd",
            "cmos",
            "other"
          ]
        },
        "mosaic": {
          "enum": [
            "rggb",
            "unknown",
            "none"
          ]
        },
        "bitDepth": {
          "type": "integer",
          "minimum": 8,
          "maximum": 24
        }
      }
    },
    "optics": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "radiusPixels",
        "amount",
        "vignette"
      ],
      "properties": {
        "radiusPixels": {
          "type": "number",
          "minimum": 0,
          "maximum": 32
        },
        "amount": {
          "type": "number",
          "minimum": 0,
          "maximum": 3
        },
        "vignette": {
          "type": "number",
          "minimum": 0,
          "maximum": 1
        }
      }
    },
    "noise": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "lumaRead",
        "lumaShot",
        "chromaRead",
        "chromaShot"
      ],
      "properties": {
        "lumaRead": {
          "type": "number",
          "minimum": 0,
          "maximum": 1
        },
        "lumaShot": {
          "type": "number",
          "minimum": 0,
          "maximum": 1
        },
        "chromaRead": {
          "type": "number",
          "minimum": 0,
          "maximum": 1
        },
        "chromaShot": {
          "type": "number",
          "minimum": 0,
          "maximum": 1
        }
      }
    },
    "bloom": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "threshold",
        "strength",
        "verticalSigma",
        "radialSigma",
        "verticalMix"
      ],
      "properties": {
        "threshold": {
          "type": "number",
          "minimum": 0,
          "maximum": 1
        },
        "strength": {
          "type": "number",
          "minimum": 0,
          "maximum": 4
        },
        "verticalSigma": {
          "type": "number",
          "minimum": 0.1,
          "maximum": 64
        },
        "radialSigma": {
          "type": "number",
          "minimum": 0.1,
          "maximum": 64
        },
        "verticalMix": {
          "type": "number",
          "minimum": 0,
          "maximum": 1
        }
      }
    },
    "jpeg": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "subsampling",
        "strength",
        "luma",
        "chroma"
      ],
      "properties": {
        "subsampling": {
          "enum": [
            "444",
            "422",
            "420"
          ]
        },
        "strength": {
          "type": "number",
          "minimum": 0,
          "maximum": 1
        },
        "luma": {
          "$ref": "#/$defs/quant"
        },
        "chroma": {
          "$ref": "#/$defs/quant"
        }
      }
    }
  }
}
```

## Sony DSC-F505 profile

```json
{
  "schemaVersion": 1,
  "identifier": "sony.dsc-f505",
  "revision": 1,
  "name": "Sony Cyber-shot DSC-F505",
  "provenance": "Authored approximation v1; hardware references below",
  "sensor": {
    "width": 1600,
    "height": 1200,
    "technology": "ccd",
    "mosaic": "rggb",
    "bitDepth": 12
  },
  "matrix": [
    [
      1.09,
      -0.05,
      -0.04
    ],
    [
      -0.025,
      1.05,
      -0.025
    ],
    [
      -0.02,
      -0.07,
      1.09
    ]
  ],
  "tone": [
    [
      0,
      0
    ],
    [
      0.18,
      0.16
    ],
    [
      0.5,
      0.52
    ],
    [
      0.8,
      0.86
    ],
    [
      1,
      1
    ]
  ],
  "optics": {
    "radiusPixels": 1.1,
    "amount": 0.35,
    "vignette": 0.12
  },
  "noise": {
    "lumaRead": 0.004,
    "lumaShot": 0.012,
    "chromaRead": 0.012,
    "chromaShot": 0.008
  },
  "bloom": {
    "threshold": 0.86,
    "strength": 0.28,
    "verticalSigma": 12,
    "radialSigma": 2.5,
    "verticalMix": 0.75
  },
  "jpeg": {
    "subsampling": "420",
    "strength": 0.35,
    "luma": [
      16,
      11,
      10,
      16,
      24,
      40,
      51,
      61,
      12,
      12,
      14,
      19,
      26,
      58,
      60,
      55,
      14,
      13,
      16,
      24,
      40,
      57,
      69,
      56,
      14,
      17,
      22,
      29,
      51,
      87,
      80,
      62,
      18,
      22,
      37,
      56,
      68,
      109,
      103,
      77,
      24,
      35,
      55,
      64,
      81,
      104,
      113,
      92,
      49,
      64,
      78,
      87,
      103,
      121,
      120,
      101,
      72,
      92,
      95,
      98,
      112,
      100,
      103,
      99
    ],
    "chroma": [
      17,
      18,
      24,
      47,
      99,
      99,
      99,
      99,
      18,
      21,
      26,
      66,
      99,
      99,
      99,
      99,
      24,
      26,
      56,
      99,
      99,
      99,
      99,
      99,
      47,
      66,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99
    ]
  }
}
```

## Nikon Coolpix 950 profile

```json
{
  "schemaVersion": 1,
  "identifier": "nikon.coolpix-950",
  "revision": 1,
  "name": "Nikon Coolpix 950",
  "provenance": "Authored approximation v1; hardware references below",
  "sensor": {
    "width": 1600,
    "height": 1200,
    "technology": "ccd",
    "mosaic": "unknown",
    "bitDepth": 12
  },
  "matrix": [
    [
      1.03,
      -0.01,
      -0.02
    ],
    [
      0.01,
      1.025,
      -0.035
    ],
    [
      -0.025,
      0.015,
      1.01
    ]
  ],
  "tone": [
    [
      0,
      0.005
    ],
    [
      0.18,
      0.17
    ],
    [
      0.5,
      0.53
    ],
    [
      0.8,
      0.83
    ],
    [
      1,
      0.98
    ]
  ],
  "optics": {
    "radiusPixels": 0.8,
    "amount": 0.65,
    "vignette": 0.08
  },
  "noise": {
    "lumaRead": 0.005,
    "lumaShot": 0.012,
    "chromaRead": 0.009,
    "chromaShot": 0.008
  },
  "bloom": {
    "threshold": 0.91,
    "strength": 0.12,
    "verticalSigma": 6,
    "radialSigma": 2.5,
    "verticalMix": 0.55
  },
  "jpeg": {
    "subsampling": "420",
    "strength": 0.65,
    "luma": [
      22,
      15,
      14,
      22,
      32,
      54,
      69,
      82,
      16,
      16,
      19,
      26,
      35,
      78,
      81,
      74,
      19,
      18,
      22,
      32,
      54,
      77,
      93,
      76,
      19,
      23,
      30,
      39,
      69,
      117,
      108,
      84,
      24,
      30,
      50,
      76,
      92,
      147,
      139,
      104,
      32,
      47,
      74,
      86,
      109,
      140,
      153,
      124,
      66,
      86,
      105,
      117,
      139,
      163,
      162,
      136,
      97,
      124,
      128,
      132,
      151,
      135,
      139,
      134
    ],
    "chroma": [
      17,
      18,
      24,
      47,
      99,
      99,
      99,
      99,
      18,
      21,
      26,
      66,
      99,
      99,
      99,
      99,
      24,
      26,
      56,
      99,
      99,
      99,
      99,
      99,
      47,
      66,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99,
      99
    ]
  }
}
```

## Binary envelope

The binary .picnais representation begins with the four ASCII bytes PNIS. All integer fields are unsigned little-endian. The fixed header is 44 bytes.

| Offset | Size | Meaning |
| --- | --- | --- |
| 0 | 4 | Magic PNIS |
| 4 | 2 | Envelope version, 1 |
| 6 | 2 | Flags, zero |
| 8 | 4 | UTF-8 payload byte count N |
| 12 | 32 | Raw SHA-256 digest of payload |
| 44 | N | JSON payload |

Reject unsupported versions, nonzero flags, truncated headers, length mismatches and trailing bytes. Check N <= 262144 before allocation and perform overflow-safe arithmetic. Verify the digest before parsing. The envelope provides integrity checking and no publisher authentication. Remote downloads require HTTPS and explicit user installation. Never execute profile content. A text file starts with JSON whitespace or an opening brace. For a .picnais file with PNIS magic, use only the binary parser. Other content is parsed as JSON under the same limits.

## Identity and installation

The profile content digest is SHA-256 of the exact UTF-8 JSON payload, excluding the binary header. Whitespace changes identity. Store the original payload alongside the parsed value and pin that digest in documents. A normalized encoder may produce sorted-key UTF-8 JSON for newly authored profiles, but must assign the resulting digest. Install into a temporary file, validate completely, then rename into a digest-addressed store. Reject an existing identifier and revision with a different digest. Registry changes publish a new immutable index after commit. Existing render jobs retain their pinned values.

## Semantic validation

Validate the JSON Schema and additionally require finite numbers, monotonic curve inputs and outputs, and exact endpoint inputs of zero and one. Require width times height <= 268435456 using checked 64-bit multiplication. This bound applies to the virtual sensor grid. Validate matrix coefficients after conversion to float32. Reject a matrix row whose absolute sum exceeds 8. The matrix need not be invertible. A profile with unsupported technology or schema version is retained only as an uninstalled file. The v1 renderer treats sensor bitDepth and mosaic as descriptive metadata and does not reconstruct a Bayer mosaic.

## Parameter interpretation

The matrix acts on linear RGB before tone mapping. Tone points are normalized linear values. Optical radius and bloom sigmas are measured on the virtual sensor grid. Noise coefficients are normalized linear-channel standard deviations in the YCbCr domain defined in the processing specification. JPEG quantization entries are positive integers in natural frequency order. The strength parameter controls interpolation between original and simulated linear RGB. A zero strength bypasses the JPEG stage. Bloom threshold one bypasses bloom. Optical amount zero bypasses unsharp filtering while vignette remains active.

## Calibration protocol

Acquire legally usable reference images from each camera with recorded exposure, ISO, focal length, white balance and compression mode. Photograph a neutral step wedge, a color chart, slanted edges, flat fields and point highlights. Record illumination and repeat exposures. Fit the matrix with least squares on linearized chart patches, holding out patches for validation. Fit the monotonic tone curve from neutral steps. Estimate noise variance from differences of repeated flat fields divided by two. Fit variance against mean intensity. Estimate edge response from oversampled slanted edges and fit the unsharp parameters. Fit bloom to clipped point-source profiles after subtracting the background. Extract JPEG quantization tables only from actual camera files with known provenance. Report chart color error, edge response, noise power spectra and residual bloom error with confidence intervals. Version every calibrated profile and retain its measurement provenance.

## Error categories

Return a typed profile failure with a stable category and field path. Categories include oversized, malformedJSON, duplicateKey, unsupportedVersion, invalidEnvelope, digestMismatch, invalidField, invalidCurve, invalidDimensions and identityConflict. Do not include full file contents in diagnostics. A failed install must leave the registry unchanged. A missing pinned profile remains a document reference and can be resolved by installing matching payload bytes.

## Compatibility rules

Schema version describes the profile language. Revision describes a particular profile's content. Envelope version describes binary packaging. Increment the revision for any changed parameter or provenance. Increment the schema version when field meanings or required structure change. An engine must reject unsupported versions rather than interpret new fields as old ones. Cache parsed values by payload digest and renderer contract version. The built-in profiles use the same validation path as downloaded profiles.

## Validation cases

Test missing fields, extra properties, duplicate keys, invalid UTF-8, numeric overflow, negative sigma, a repeated curve input, decreasing curve output, an incorrect table length and zero quantization entries. Test binary length overflow, truncated digest and payload corruption. Test identity collisions and concurrent installs. Verify the exact payload digest after round trip and verify that an unchanged binary envelope yields the same profile identity as its JSON payload.
