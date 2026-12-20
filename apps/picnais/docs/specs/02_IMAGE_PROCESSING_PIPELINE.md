# Image processing pipeline

## Coordinates and color

Decode orientation into a canonical top-left origin, x right and y down. Convert embedded ICC profiles into extended linear Rec.709 RGB, D65. Untagged SDR inputs assume sRGB and surface that assumption in metadata. Reject unsupported HDR in v1 unless explicitly tone-mapped at import. Preserve original bytes. Use float32 arithmetic for reference and float16 texture storage where error tests permit. Alpha is straight during color operations. Unpremultiply only when alpha exceeds 1e-6 and set RGB to zero otherwise. Premultiply for compositing.

For encoded sRGB component c in [0,1], linear L = c/12.92 when c <= 0.04045, otherwise ((c+0.055)/1.055)^2.4. The inverse is 12.92 L for L <= 0.0031308, otherwise 1.055 L^(1/2.4)-0.055. ICC transforms take precedence over this transfer function. Do not apply it twice to a linear decoder output.

Each enabled layer evaluates its profile against the accumulated image. Order is color matrix, tone, optical contrast, bloom, noise and optional JPEG simulation. Layer opacity and blend combine the result with the layer input. Disabled layers are identity. Clamp only at explicit profile boundaries. For the v1 tone operation clamp matrix RGB to [0,1], evaluate the five-point piecewise-linear curve independently per channel, and retain alpha. For segment endpoints (xi,yi), interpolate yi+(x-xi)(yi+1-yi)/(xi+1-xi). This intentionally permits channel-dependent hue changes.

## Optical response

Luminance Y = 0.2126 R + 0.7152 G + 0.0722 B. Let s be the virtual sensor width divided by output width, with aspect-preserving crop or fit recorded in the request. A radius in sensor pixels becomes radius/s output pixels. Evaluate spatial effects in sensor coordinates to avoid changes with viewport zoom. Use separable Gaussian weights w(k) = exp(-k²/(2 sigma²)) / sum exp(-j²/(2 sigma²)) over j from -ceil(3 sigma) through +ceil(3 sigma). Clamp samples at image borders. Radius zero bypasses the filter. Unsharp output C + amount (C - Gsigma(C)). Apply vignette gain 1 - vignette * min(1,r²), where r is distance from center normalized to the center-to-corner distance. This is a stylized optical model.

Bloom seed H = max(Y-threshold,0) / max(1-threshold,1e-6). Convolve H with normalized vertical Gaussian (sigma verticalSigma along y, 0.7 pixels across x) and isotropic Gaussian (sigma radialSigma). Add strength * ((verticalMix * vertical) + ((1-verticalMix) * radial)) to each RGB channel. Threshold 1 disables bloom. Retain highlight energy until the next clamp. Evaluate separably and include all halo pixels. This models directional smear and a radial halo without claiming CCD charge-transfer accuracy.

## Noise

Use a counter-based integer hash of seed, absolute sensor pixel coordinates, channel and sample index. Specify unsigned 32-bit wraparound and use the same hash constants across backends. Reference hash x ^= x >> 16; x *= 0x7feb352d; x ^= x >> 15; x *= 0x846ca68b; x ^= x >> 16. Fold the low and high seed words and coordinates through repeated hash calls in that order. Convert (hash+0.5)/2^32 to uniform using double on CPU, or a 24-bit mantissa uniform on GPU. Sum twelve independent uniforms and subtract six for a bounded approximately normal variate. Noise amplitude for channel Y is sqrt(read² + shot² * max(Y,0)); use the chroma coefficients for Cb and Cr independently. Reconstruct RGB after adding noise in YCbCr. Preview and export share the seed and virtual coordinates. Compare distribution statistics across backends, since float conversion can differ.

## JPEG approximation

Use nonlinear sRGB components R', G', B' in [0,1]. Y' = 0.299 R' + 0.587 G' + 0.114 B'. Cb = -0.168736 R' - 0.331264 G' + 0.5 B'; Cr = 0.5 R' - 0.418688 G' - 0.081312 B'. Invert with R' = Y'+1.402 Cr, G' = Y'-0.344136 Cb-0.714136 Cr, B' = Y'+1.772 Cb. Use centered chroma. For 422 average horizontal pairs of chroma samples. For 420 average 2×2 blocks. Replicate edge pixels for incomplete blocks. Reconstruct chroma using bilinear interpolation centered on the sample footprint. For 444 bypass resampling.

Map Y' to 255 Y' - 128 and chroma to 255 C. For each 8×8 block f(x,y), F(u,v) = 1/4 c(u)c(v) sum_x sum_y f(x,y) cos((2x+1)u pi/16) cos((2y+1)v pi/16), with c(0)=1/sqrt(2), otherwise 1. Here u is horizontal frequency and v vertical. Lookup Q at index 8v+u. Quantize round away from zero at half ties: K=round(F/Q). Reconstruct Fhat=KQ and apply the inverse transform with the same basis and factor 1/4. Use edge replication and crop to the original extent. Anchor block origin to the full sensor grid, including for tiles. Convert back through inverse sRGB transfer and mix the reconstructed linear RGB with pre-JPEG RGB using jpeg.strength. This emulates quantization without entropy coding. Final JPEG export is a separate encoding step and can introduce additional loss.

## Composition and validation

For straight RGB base B and effect E, normal = E, multiply = B E, screen = B+E-BE, overlay = 2BE when B <= 0.5 else 1-2(1-B)(1-E), componentwise. Clamp blend inputs to [0,1] for these modes. Use opacity a and premultiplied source-over: source alpha = effect alpha * a, output premultiplied RGB = source alpha * blend(B,E) + base alpha * (1-source alpha) * B, output alpha = source alpha + base alpha * (1-source alpha). Transparent base uses zero RGB. Effects preserve input alpha in v1. Test identity opacity, grayscale neutrality, border impulses, clipping, transparent pixels, fixed seeds and DCT round trips. Capture CPU reference arrays and compare tiled output to full-frame output.

## Coordinate and numerical contract

For v1, map the full input rectangle to the virtual sensor rectangle by independent x and y scale. Preserve the document aspect ratio for export unless the user chooses a crop. For a crop, record the normalized source rectangle and map its edges to the sensor rectangle. Pixel centers are at (i+0.5,j+0.5). Inverse-map output centers to sensor coordinates. Neighborhood filters operate on a virtual sensor raster at the profile dimensions, with bilinear reconstruction for source samples. Evaluate a sensor-space tile before resampling to the output grid. This ensures preview zoom does not change the texture scale. The full sensor raster need not be resident. When stacking profiles with different sensor dimensions, each layer resamples its input into that layer's grid and back into the document grid. Include reconstruction footprints in halo calculations. Preview may approximate this path with mip filtering and must converge to export at matching scale.

Use float32 for matrix, convolution accumulation and DCT. Float16 storage is an optimization subject to fixture tolerances. Apply the tone curve after matrix clipping, then optical unsharp and vignette, bloom, noise and JPEG simulation. Clamp RGB to [0,1] before JPEG transfer encoding. For noise use Y, Cb and Cr computed from linear RGB with the coefficients in the JPEG section, retaining signed chroma. Clamp reconstructed RGB after noise. Alpha is resampled separately with premultiplied filtering to prevent colored fringes.

## Deterministic random stream

Define h as the unsigned 32-bit hash above. For each sample index k and channel c, start v=h(seedLow xor 0x9e3779b9), then v=h(v xor seedHigh), v=h(v xor x), v=h(v xor y), v=h(v xor c), v=h(v xor k). Use x and y as unsigned absolute virtual sensor integer coordinates. Channels 0, 1 and 2 designate Y, Cb and Cr. For k=0 through 11 use the upper 24 bits of v and u=((v >> 8) + 0.5)/16777216. Sum u and subtract six. Use the same stream for every render of a layer. Distinct layer seeds are stored in the recipe. A crop preserves the absolute sensor origin.

## Bloom implementation

For a separable Gaussian with sigma s, radius is ceil(3s). A vertical bloom uses horizontal sigma 0.7 and vertical sigma verticalSigma. Radial bloom uses radialSigma on both axes. Threshold extraction happens on the pre-bloom image. Keep extracted scalar values in a single-channel float texture. Normalize weights independently on each axis. A highlight at a corner uses replicated edge samples, which can increase local energy. Tests include center, corner and edge impulses, threshold zero and one, and a flat white field. Compute the two blurred fields independently and combine them with the declared mix. For a uniform field the added RGB is strength times H.

## DCT conventions and rounding

The inverse is fhat(x,y)=1/4 sum_u sum_v c(u)c(v) Fhat(u,v) cos((2x+1)u pi/16) cos((2y+1)v pi/16). Both sums range from 0 to 7. The forward transform is the corresponding orthonormal transform. In the schema, frequency index is 8v+u. Chroma samples are in centered signed units and receive no 128 subtraction. Clamp reconstructed samples to valid encoded range before inverse transfer. For negative half ties use sign(x) floor(abs(x)+0.5). Block origins are multiples of eight on the component raster. For 420, one chroma block covers a 16×16 luma area. Upsample after inverse DCT. For 422 it covers 16×8. Extend edge pixels to complete the block and crop after reconstruction.

## Metal bloom pass

This kernel combines prefiltered scalar bloom fields. The host binds equal-size textures and passes a finite strength and mix in the ranges defined by the schema. The input and output textures must not alias. Dispatch over the output extent.

```metal
#include <metal_stdlib>
using namespace metal;

struct BloomParameters {
    float strength;
    float verticalMix;
};

kernel void combineBloom(
    texture2d<float, access::read> source [[texture(0)]],
    texture2d<float, access::read> vertical [[texture(1)]],
    texture2d<float, access::read> radial [[texture(2)]],
    texture2d<float, access::write> destination [[texture(3)]],
    constant BloomParameters& parameters [[buffer(0)]],
    uint2 position [[thread_position_in_grid]]
) {
    if (position.x >= destination.get_width() || position.y >= destination.get_height()) {
        return;
    }
    float4 color = source.read(position);
    float halo = mix(radial.read(position).r, vertical.read(position).r, parameters.verticalMix);
    destination.write(float4(color.rgb + parameters.strength * halo, color.a), position);
}
```

The shader retains out-of-range highlight energy until the next defined clamp. Bind parameter storage with matching Swift and Metal layout. Validate all texture dimensions before encoding.

## Reference evaluation order

For each output pixel or tile, decode the source to straight linear RGB and alpha. Apply the crop transform. For each enabled layer in array order, evaluate its effect from the current image on the layer's virtual grid, resample to the document grid and composite using the layer opacity. A layer receives the accumulated image, so reordering layers changes the result. For a profile, execute matrix, tone, optical response, bloom, noise and JPEG simulation in that order. Standalone effects execute only their selected operation.

For a matrix M, compute output component i as sum over j of M[i][j] times input component j. The Sony first row produces 1.09R - 0.05G - 0.04B. Neutral input (t,t,t) remains neutral because each row sums to one. The Nikon green row also sums to one. These constraints are useful calibration regularizers. Matrix output is clipped to [0,1] before the tone curve. Nonlinear tone mapping independently per channel can shift hue.

For a Gaussian kernel at sigma 1, use seven weights at integer offsets -3 through 3. Normalize by their sum. For sigma zero, return the input. Radius limits and tile halos are calculated on the virtual raster. When an output pixel maps between virtual samples, use bilinear interpolation of four neighbors. For nearest boundary extension, clamp each integer sample coordinate before reading. For repeated layers, propagate the required rectangle backwards through every resample and filter. A simple sum of radii is sufficient only when all stages share the same grid.

## JPEG numerical example

An 8×8 constant luma block at Y'=0.5 maps to sample value -0.5 after multiplication by 255 and subtraction of 128. Its DC coefficient is -4 and all AC coefficients are zero in exact arithmetic. With Q[0]=16 the quantized DC is zero, reconstructing Y'=128/255. A constant block at Y'=1 maps to 127, DC 1016, quantized DC 64 and reconstructed DC 1024. The resulting sample is 128 and is clipped to 127 before decoding. Use float32 accumulation and specify the half-away rounding rule in CPU and GPU implementations.

For 420, first average each 2×2 encoded chroma footprint, then run 8×8 transforms on the reduced chroma plane. For chroma at reduced coordinate (i,j), the center in full-resolution pixel-index coordinates is (2i+0.5,2j+0.5). For bilinear reconstruction at full-resolution index x, sample the reduced plane at (x-0.5)/2. Apply the equivalent transform on y. Pad incomplete blocks with the last valid component sample. The luma block grid begins at the image origin. Cropping a tile cannot reset block alignment.

For noise, the read term creates a nonzero floor in shadows while the shot term grows with signal. A shadow may exhibit stronger relative chroma variation even when absolute noise is lower. The v1 model uses independent channel samples and does not model row correlation or color filter reconstruction. Measure such behavior before extending the model.

## Color management boundaries

Use ColorSync or Core Graphics color spaces on macOS and explicit transforms on other platforms. Preserve embedded profile metadata separately from working pixels. Convert to the selected output ICC space only after the layer graph. For SDR display, use the display color space and the system compositor contract. For sRGB JPEG export, encode the sRGB transfer function once and embed an sRGB profile where supported. Specify rendering intent and black point compensation in export settings. Start with relative colorimetric intent and validate out-of-gamut handling using saturated test patches.

## Acceptance vectors

Use a neutral ramp, primary and secondary patches, a single white impulse, a hard black-to-white edge, a checkerboard at odd dimensions and a transparent colored border. For a profile with identity matrix, identity curve, zero optical amount and vignette, zero bloom, zero noise and zero JPEG strength, output must match input within 0.002 in linear RGB. For bloom, compare vertical and horizontal impulse profiles against the separable CPU reference. For noise, compare mean and variance over at least one million samples with a fixed seed. Use tolerance derived from sample count and record it alongside each fixture. For JPEG, compare quantized coefficient arrays and reconstructed samples. Test positive and negative half ties explicitly.
