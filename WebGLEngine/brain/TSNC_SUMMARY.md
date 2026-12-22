# TSNC (Intel Texture Set Neural Compression) in this repo: what was measured, and what it supports

2026-12-22. Written after the rig runs in `brain/TSNC_RIG_RUNSHEET.md` (RESULTS 1 to 11), brought up to RESULT 15 the same day. Intel's own figures are not used anywhere below; every number is ours, from the files named. PSNR is the 8-bit image against its source at mip 0 unless a line says otherwise.

## The short version

- **Nothing in this repository needs it today (RESULT 14).** All 521 of our pages were opened and their textures counted. The most image texture any page holds is 6.8 MB; only 11 pages hold any. Texture compression has nothing to save here, so TSNC is a tested tool on the shelf. That changes only if a scene with many large material sets is built.
- **Resident size, the case TSNC is for.** Three maps (diffuse, normal, ARM) at 2048: three BC1 textures are 6.29 MB, BC7 for all three 12.58 MB. A TSNC bundle is 2.79 MB at the `preview` and `low` presets (0.44 of BC1) and 5.25 MB at `high` (0.83 of BC1). With a 12-level chain it is 1.33 times that (3.72 MB at `low`).
- **Quality at those sizes, nine sets of our own, mean dB (TSNC minus the codec):** at `low` it is 2.9 dB below BC1 on diffuse, level on normals (+0.3), 3.4 dB below on ARM. At `high` it is level with BC1 on diffuse and ARM (+0.18, -0.16) and 4.0 dB above on normals, for 0.83 of the bytes. Plain BC7 is far above TSNC on diffuse and ARM at either preset (11 to 15 dB), at about 2.4 times `high`'s bytes.
- **On a lit picture, by the perceptual metric FLIP (RESULT 15):** `high` is no worse than three fast-encoder BC1 on 8 of 9 sets, but behind BC1 made from UASTC on every photo set; `low` is level with the fast BC1 on average and behind it on the photos; BC7 is best everywhere.
- **Against the small-download format.** Basis ETC1S transcoded to BC1 is 0.97 to 1.49 MB on disk. TSNC `high` beats it in every channel (+1.9 / +4.6 / +4.2 dB) but is 3.5 to 5.4 times larger on disk and sits at 0.83 of BC1 in memory; ETC1S transcoded to BC1 is 6.29 MB in memory like any BC1. They answer different questions: ETC1S the download, TSNC the resident set.
- **What the evidence supports:** TSNC at `high` is a real option when resident texture memory matters and normals matter; it is not better than BC1 on colour, and it is not a quality upgrade over BC7. What it does not show: any runtime cost in a whole game, what a person would report (a perceptual METRIC is below), or any benefit on scenes that are not short of texture memory, which ours are not.

## What was done, in order

| step | where | what |
|---|---|---|
| Intel's own bundles against BCn, Basis, UASTC (4096 / 1024 / 256) | `TSNC_VS_BCN.md` parts 1 to 4 | TSNC's `test1.tsnc` bundle is 1.20 times smaller than three BC1 textures and scores 1.1 to 2.4 dB lower on diffuse, level or higher on normals below 4096; ETC1S is the small-download tool. |
| Nine texture sets of our own (four CC0 photo, five procedural), BCn and Basis | part 5, `TSNC_VS_BCN_part5.json` | UASTC transcoded to BC1 beats BC1 straight from the source on every photo map; ETC1S loses on albedo and ARM; procedural albedo flatters every codec. |
| TSNC run on those sets | `TSNC_RIG_RUNSHEET.md` RESULTS 3 to 8; data in `brain/tsnc_rig_*` | encoder and decoder on the rig through the peer runner; smoke, `low`, `high`, mip chain smoke and `low` with chain, and a repeat of `low`. |

## The TSNC numbers (nine sets, one run each unless said; our scorer agrees with the encoder's own PSNR to 0.01 dB on all of them)

| preset | bundle (3 maps, 2048) | encode per set | diffuse / normal / ARM, mean dB | normal angle, mean | decode, CPU / GPU process |
|---|---|---|---|---|---|
| preview (one set) | 2.79 MB | 13 s | 28.2 / 28.3 / 31.5 | 5.1 deg | 12.2 s / 3.9 s |
| low | 2.79 MB | 6.0 min | photo 31.2 / 33.0 / 34.3, procedural 36.8 / 27.6 / 33.7 | photo 4.1, proc 6.6 | 5.1 to 5.9 s / 3.6 to 4.3 s |
| high | 5.25 MB | 15 min | photo 34.5 / 36.0 / 37.6, procedural 39.7 / 31.8 / 36.9 | photo 2.9, proc 4.1 | 8.5 to 9.9 s / 3.8 to 4.7 s |
| low, 12-level chain | 3.72 MB | 6.7 min | mip 0 within about half a dB of `low` without a chain on average | | 7.1 to 7.9 s / 4.8 to 5.5 s |
`high` against `low`: every channel of every set improved, by 3.1 / 3.7 / 3.2 dB on average (normal angle 2.0 degrees lower), for 1.88 times the bytes and 2.5 times the encode time. The "decode" columns are the decoder PROCESS's wall time (start-up, bundle read, PNG writes), not a shader cost.

## Against the BCn and Basis codecs (same nine sets, TSNC minus the codec, mean dB)

| codec (bytes for three maps) | TSNC `low` diffuse / normal / ARM | TSNC `high` diffuse / normal / ARM |
|---|---|---|
| BC1 direct (6.29 MB) | -2.93 / +0.30 / -3.40 | +0.18 / +4.01 / -0.16 |
| Basis ETC1S to BC1 (0.97 to 1.49 MB) | -1.24 / +0.86 / +0.98 | +1.88 / +4.56 / +4.22 |
| Basis UASTC to BC1 (7.8 to 11.7 MB) | not computed | -2.36 / +1.47 / -4.17 |
| BC7 direct (12.58 MB) | -14.56 / -5.56 / -12.88 | -11.44 / -1.85 / -9.64 |
Normal angle (mean, degrees): `low` is 0.27 lower than BC1 and 0.83 lower than ETC1S, 2.78 higher than BC7; `high` is 2.25 lower than BC1, 2.82 lower than ETC1S, 0.80 lower than UASTC to BC1 and 0.80 higher than BC7.

## What got in the way, and what it means for anyone repeating this

- **The stock encoder does not run on the rig's GTX 1080.** Via the D3D12 debug layer, two buffer-creation failures: a GPU upload heap type (5) the OS runtime does not know, and an upload buffer made with the unordered-access flag. Two small source edits fix both (`tools/ship/tsncSets/patch_tsnc_pascal.py`: use the plain upload heap, and clear the flag on the upload copy). They change where staging buffers live, not what is computed. Every TSNC number above is from that patched build; the decoder ran unpatched.
- **The run is one command through the peer runner** (`tsnc-own-sets-smoke`, `-low`, `-high`, `-smoke-mips`, `-low-mips`; library `tools/ship/tsncRig.mjs`, gate `tsncRig-selfcheck.mjs`, 15 checks, 29 mutants). A retry resumes finished sets; to repeat a study the runner's cache folder for it must be moved aside first.
- **Reproducibility.** A repeat of `low` reproduced mip 0 to a median of 0.01 dB (every difference under 0.1 dB on eight sets in nine); one set, `proc__metal`, came out 0.6 to 2.0 dB lower, cause unknown. So gaps of about a tenth of a dB between runs of the same preset are not noise, and an occasional set can be off by about 2 dB. `high` and the chain were not repeated.
- **Corrections made along the way** (all written into the run sheet where they happened): the first reading of the 12-level chain as run-to-run spread (RESULT 7, corrected in RESULT 8); "bundle size is not set by the preset" (RESULT 4, corrected in RESULT 5); the bundle's size is fixed by depth, downscale factors and input size, and the byte sums reproduce the measured sizes exactly (`MIP-CHAIN CHECK`, RESULT 6).

## Our WGSL decoder on a real GPU (RESULT 9, added 2026-12-22)

All 18 `low` and `high` bundles from the rig parse in `render/tsncDecode.js`, and `render/tsncGpu.js` decodes them on the GTX 1080 with no GPU errors. One decode of the set into three textures takes about 55 ms at 2048 for `low` bundles and about 163 ms for `high` (median of five, whole set once, not a frame cost). The WGSL output is NOT bit-equal to the JavaScript decoder on the real GPU: it differs by 1 to 9 in 8 bits, mostly 1 to 3, and the hardware's own BC1 read differs from the textbook formula by up to 6 on a third to a half of latent texels, which fits but was not shown to cause it. The JavaScript decoder is a check, not an exact oracle. Against the SOURCE images that difference is worth at most 0.09 dB (mean +0.013 dB, 54 images) and at most 0.04 degrees of normal angle, with our CPU decode within 0.03 dB of Intel's own decoder's scores (RESULT 10): for quality the two decoders can be treated as the same on this GPU. One GPU only.

The port is right (RESULT 11): against INTEL'S OWN GPU decoder on the same card, our WGSL differs by 1 level on 2 to 14 values in a million and by nothing else, on all 54 images. Intel's CPU and GPU decoders differ from each other by up to 10 levels, on the same images as ours do, so the gap is GPU against CPU decoding and not a fault in the port. Our JavaScript decoder is close to Intel's CPU decoder (at most 2 levels, 55 to 63 dB) but not identical to it.

It can be read directly by a material (RESULT 12, GTX 1080, 1920x1080 with every pixel covered). Decoding in the fragment shader, with the network's sizes written into the shader and its weights packed as 4x4 matrices, costs 0.57 ms a frame at `low` and 9.7 ms at `high`; ordinary mipmapped textures cost 0.13 ms. The same network written as loops costs 51 and 135 ms. So at `low` a game could keep only the bundle in GPU memory and decode as it draws; at `high`, decode at load. The catch: one point sample and no mips, so surfaces seen small would shimmer.

Decoding once at load (RESULT 13, all 18 bundles, one 2048 set) now uses the packed network too: 0.84 ms of GPU time at `low` and 10.3 at `high`, where the loops took 47.6 and 173.8, with images that differ by one level on at most 359 of 12.6 million values. Waiting for it takes 10.6 and 20.9 ms, 5 and 9 times less than before. The price is compiling its shader the first time a bundle shape is seen: 0.2 s at `low`, 0.7 s at `high`. Thirty sets come out far ahead; one `high` set loaded once, with nothing cached, comes out 0.4 s behind.

## On a lit picture, by a perceptual metric (RESULT 15, 2026-12-22)

The three maps lit together, from above and from the side, scored with FLIP (0 is identical; lower is better). Means:

| codec | MB | nine sets | four photo sets | Intel's material |
|---|---|---|---|---|
| BC7 x3 | 12.58 | 0.026 | 0.021 | 0.016 |
| TSNC `high` | 5.25 | 0.042 | 0.047 | `test2`: 0.035 |
| BC1 by way of UASTC | 6.29 | 0.046 | 0.040 | 0.031 |
| BC1, BC5 normal, BC1 | 8.39 | 0.047 | 0.049 | 0.047 |
| BC1 x3, fast encoder | 6.29 | 0.061 | 0.056 | 0.048 |
| TSNC `low` | 2.79 | 0.062 | 0.069 | `test1`: 0.052 |
| ETC1S to BC1 | 6.29 | 0.071 | 0.062 | 0.051 |

(Megabytes are for our 2048 sets. `test1` and `test2` are Intel's own bundles, not made with our presets; they stand in the TSNC rows only for want of a better place.)

- **`high` replaces three BC1 textures from a fast encoder** at 0.83 of the bytes with no visible loss by this metric: no worse on 8 of 9 sets. **It does not replace the best BC1:** against BC1 made from UASTC, also 6.29 MB, `high` scores 2 to 37 per cent worse on all four photo sets and 20 to 28 per cent better on all five procedural ones.
- **`low` is level with the fast BC1 at 0.44 of the bytes on average, and not on photographs:** 0.86 of BC1's score on the procedural sets, 1.23 times it on the photos, 1.5 times on the fabric.
- **PSNR of single maps does not rank TSNC well.** It put `low` 3 dB behind BC1 on two maps, and `high` level on two. Intel's two bundles are within 0.5 dB on every map and a third apart here, because `test1` leaves colours slightly off over whole areas.

## What this does not say

- **Little runtime evidence.** The encoder's and decoder's GPU times above are whole-process wall time. Decode cost in a frame was measured on one GPU, one object and one material (RESULT 12), with no filtering; nothing on any other GPU, and nothing of how an unfiltered decode looks.
- **Mip 0, on nine sets.** PSNR and SSIM of single maps, and one perceptual metric on one flat lit patch at one viewing distance. No person looked. The procedural sets are ours and flatter every codec on albedo; the four photo sets are the better guide, and four is few. The "TSNC tie with BC1 at `high`" rests on the per-set split (5 of 9 sets ahead on diffuse, 4 on ARM), not on the 0.2 dB mean gap.
- **The chain.** The reference for levels 1 and up is the encoder's own gaussian prefilter; BCn at those levels was not measured; levels 9 to 11 are 4x4 and smaller. Training with a chain moves mip 0 by 0.1 to 3 dB per set (mean +0.5 / -0.3 / +0.5), cause not measured.
- **Quality settings:** `preview` is one set; `medium` was not run; `high` is the highest preset the docs list, not checked for an even slower setting.
- **One box**, one GPU model, one driver, a patched encoder. Whether the encoder's results differ on a card that supports GPU upload heaps was not measured.
- **BC1 here is a fast encoder's (etcpak).** BC1 made by way of UASTC is the same size in memory and beats it on every set, by 1.4 to 3.3 dB on the photo albedos and normals and by a quarter on the lit picture. "`high` ties BC1" and "`high` replaces BC1" mean the fast one.

## What is left (backlog entries in `tools/ship/nextRounds.mjs`)

- Nothing is open. If a scene with many large material sets is ever built, run the page count again (RESULT 14) before choosing a format.
- Closed 2026-12-22: `tsnc-vs-ktx2-measure` (RESULT 15), `tsnc-own-texture-sets`, `tsnc-wgsl-decoder` (Intel's second bundle, `test2.tsnc`, decodes too), `tsnc-encoder-on-the-rig`, `tsnc-packed-decoder`.
- Dropped, because no decision waits on them now that no page of ours is short of texture memory: a repeat of `high` and of the chain run, a `medium` run, and why `proc__metal` came back 0.6 to 2 dB lower on the repeat.
