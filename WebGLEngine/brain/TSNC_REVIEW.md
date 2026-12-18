# Intel TSNC (Texture Set Neural Compression) -- what we could use

Asked 2026-12-18: "would we be able to make use of" Intel's TSNC page and `github.com/intel/tsnc`.

## What it is

An encoder and decoder that compress a whole PBR texture SET (6 to 12 channels from up to 12 source images) into up to four
small latent surfaces stored as BC1, plus a tiny MLP (up to three layers). A shader samples the latents and runs the MLP to
get the channels back. Paper: Belcour and Benyoub, "Hardware accelerated neural block texture compression with cooperative
vectors", Computer Graphics Forum 44(8), 2025 (arXiv:2506.06040). Intel's own example, three 4096x4096 textures:
uncompressed 192.0 MB, BC7+BC5+BC1 40.0 MB, TSNC High 20.0 MB, TSNC Low 10.63 MB. THESE ARE INTEL'S NUMBERS. Its FAQ says
they show possible savings, not an equal-quality comparison. We have measured nothing.

## Licence

`LICENSE.txt` in the repo is MIT, Copyright (C) 2026 Intel Corporation; the HLSL files carry the same notice in their
headers. So code may be ported with the notice kept (vendor under `vendor/tsnc/` with the LICENSE if copied whole). The
Intel web page names no licence. Its `external/` folder holds third-party pieces (Agility SDK, DXC, ispc, imgui, googletest,
stb_image) with their own terms; we would not take those.

## Platform -- the limit that decides everything

- The encoder (`tsnc_encoder`), decoder, dump tool and editor are Windows / Direct3D 12. Training runs in HLSL on a D3D12
  device. They do not run in this Linux sandbox or in a browser.
- Fast decode wants Shader Model 6.10 Linear Algebra (Intel Arc B-series and later; Intel says NVIDIA RTX 4000/5000 and AMD
  RX 9000 are validated, with possible driver enablement). The repo's FAQ says a fallback (`TSNC_FMA_IMPLEMENTATION`, shader
  model 6.2) runs on "virtually any" D3D12 GPU. The README lists a known issue: lower quality when training on AMD GPUs.
- Our rig is a GTX 1080 (Pascal). It has no SM 6.10 LinAlg. WHETHER THE ENCODER RUNS ON IT VIA THE FMA FALLBACK IS UNCHECKED.
- Our engine is three.js r186 in a browser (WebGL2 / WebGPU). TSNC has no WebGPU, Vulkan, Unreal or Unity path.

## The four kinds of use

1. **Integration (run their tool as an offline step).** Encode a texture set on a Windows machine, ship the result. Works
   only if the encoder runs on the rig (unchecked) AND we write a decoder in our own runtime (item 2), since nothing of
   theirs runs in a browser. Without item 2 the output is not usable by us at all.
2. **Code lift (the decoder).** This is the real option. The container format is documented (`docs/programming_guide/file_format.md`):
   latents are plain BC1 blocks (8 bytes per 4x4 texels, mips concatenated), the MLP weights are a plain column-major array
   plus biases, and section 8.2 describes the non-LinAlg path as ordinary multiply-adds. BC1 is sampleable in WebGPU through
   the `texture-compression-bc` feature (our tree already uses KTX2/BC paths, `vendor/three/jsm/loaders/KTX2Loader.js`). A
   three-layer MLP of at most 64 wide, evaluated with plain FMAs in a fragment shader, is a WGSL port of
   `include/gpu/tsnc_decompress/tsnc_inference.hlsl` (257 lines). MIT allows it with the notice. Cost per pixel is real
   (three layers of matrix-vector work per sample) and UNMEASURED on any device we have. Better as decode-at-load into
   ordinary textures than per-sample. Desktop WebGPU with BC support only; mobile GPUs mostly lack BC.
3. **Idea lift.** Compress the set jointly rather than per channel; low-resolution latents plus a shared small network;
   cheap enough to decode at load. We have per-channel texture work only; no joint model.
4. **Data lift.** Nothing to take. The repo ships two tiny `.tsnc` test bundles (`tests/data/test1.tsnc`, `test2.tsnc`) and
   reference BMPs -- useful as KNOWN INPUT for gating a decoder port, nothing more. No datasets, no trained weights of general use
   (the weights are fitted per texture set).

## What was and was not read

Read: the Intel page (through a fetch agent, so Intel's claims as that agent reported them), the repo README, layout, licence,
the file-format and FAQ docs (sections quoted above), the first lines of `tsnc_inference.hlsl`. NOT read: the paper, the rest
of the HLSL, the encoder source. Nothing was built or run. No quality (PSNR/SSIM) or timing figure exists from us.

## Verdict

Yes for one thing, narrowly: a WGSL decoder for TSNC bundles, gated against the two shipped test bundles and their reference
images, is a well-posed port and the licence allows it. It is only useful if we can also produce bundles, which needs the
Windows encoder. For the rain scene and the fly/sub work it is not needed. It is a texture-memory tool, and our scenes are not
texture-bound. Parked as backlog (see `tools/ship/nextRounds.mjs`: tsnc-wgsl-decoder, tsnc-encoder-on-the-rig,
tsnc-vs-ktx2-measure).
