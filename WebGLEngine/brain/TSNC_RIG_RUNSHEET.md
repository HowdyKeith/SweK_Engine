# TSNC on the rig: the run sheet (2026-12-21)

What this gets us: Intel's TSNC encoder and decoder run on our nine texture sets (part 5 of `brain/TSNC_VS_BCN.md`), so the BCn and Basis numbers there have TSNC beside them, plus the first real-GPU decode times.
Backlog: `tsnc-encoder-on-the-rig`, `tsnc-own-texture-sets` (rig half), `tsnc-vs-ktx2-measure` (remainder).

**Can the peer runner do it? Yes.** The peer job kinds are a closed list and a job carries no command; three new `study` entries (`tsnc-own-sets-smoke`, `-low`, `-high`, in `tools/ship/studyJobs.mjs`) name a preset, and
`tools/ship/tsncRigStudy.mjs` builds every command line from it. The result is one small JSON file that comes back the way the denoise fly entries do. Nothing here touches `rig-data` or `rig-data-dec`.

## One-time setup on the rig box (once, by hand)

1. **Build Intel's encoder and decoder** (github.com/intel/tsnc): Visual Studio 2022, Windows 11 SDK 10.0.22621, CMake 4.0 or newer, the latest GPU driver. Put `tsnc-encoder.exe` and `tsnc-decoder.exe` in
   `%USERPROFILE%\.swek\tsnc\bin` (or any folder, and set `SWEK_TSNC_BIN` to it).
2. **Make the nine sets** (needs the network for the four Poly Haven CC0 sets, about a minute for the five procedural ones):
   ```
   py -3 -m pip install numpy pillow scikit-image
   py -3 tools\ship\tsncSets\prep.py
   ```
   Output goes to `%USERPROFILE%\.swek\tsnc\sets` (or set `SWEK_TSNC_SETS`). 27 PNGs, `<kind>__<name>__{diff,norm,arm}.png`.
3. **Is the card even able?** `tsnc-encoder --gpu-list`. Intel's doc asks for Shader Model 6.10; the GTX 1080 is Pascal, which stops at 6.x. **Whether it runs here is unchecked.** The smoke job below answers it; if the
   list is empty the run says so by name and stops. That is a result, not a failure of the sheet.

Env vars the command reads: `SWEK_TSNC_BIN`, `SWEK_TSNC_SETS`, `SWEK_PYTHON` (default `py -3`; without numpy, pillow and scikit-image the bundles are made and timed but not scored), `SWEK_STUDY_CACHE`.
The peer must run as the same Windows user that did the setup, or have these set in its own environment.

## Route 1 (preferred): the peer runner

Push the branch first; the commit must be on GitHub. Take the 40-character id of the pushed head (`git rev-parse HEAD`). Submitting needs Keith's signing key, so only Keith can do this.

```
node tools\ship\peerJobsCmd.mjs submit --id tsnc-smoke --study tsnc-own-sets-smoke --gpu required --commit <40-char sha>
node tools\ship\peerJobsCmd.mjs result --id tsnc-smoke --wait
```

**Run the smoke one first, alone.** One set, quality `preview`, three timed GPU decodes. If it passes, submit the other two (they can queue together; each is capped per encode, `low` at 2 h, `high` at 4 h):

```
node tools\ship\peerJobsCmd.mjs submit --id tsnc-low  --study tsnc-own-sets-low  --gpu required --commit <sha>
node tools\ship\peerJobsCmd.mjs submit --id tsnc-high --study tsnc-own-sets-high --gpu required --commit <sha>
```

Results land on the `peer-jobs` branch under `results/<id>/rig-out/`: `<id>--tsnc-own-sets-<preset>.json` (the study's file) and `<id>-report.json` (the runner's: FLOWN or INCOMPLETE, sizes and sha-256). A session can
read them from there; commit the JSON to the working branch unread, then read it once, as with every flown set. A retried job resumes: sets that finished leave `<preset>__<set>.done.json` in the cache and are not encoded again;
a failed set leaves none and is tried again.

## Route 2 (fallback): the DOS commands, results pushed to a new branch

Only if the peer route is not available. Run in the engine folder (`WebGLEngine`):

```
node tools\ship\tsncRigStudy.mjs --preset smoke
git checkout -b rig-data-tsnc
git add render\tsnc-own-sets-smoke.json
git commit -m "TSNC rig run: smoke"
git push origin rig-data-tsnc
```

Then `--preset low`, `--preset high` the same way, adding each `render\tsnc-own-sets-<preset>.json`. **Push only these JSON files.** Never the `.tsnc` bundles (about 25 MB each) and never to `rig-data` or `rig-data-dec`; a session fetches the
branch by name.

## What comes back, and what to read it for

Per set: the encoder's printed PSNR per texture (`encode.psnrDb`, and the raw last lines in `encode.tail`, because the exact `-QM` text is not known yet), encode seconds, bundle bytes and the same after zstd 19 and gzip 9, the CPU decode
seconds, three GPU decode seconds and their median, and our own PSNR, SSIM and normal angular error from `score_tsnc.py` against the source PNGs, which is directly comparable with part 5's rows. Plus the GPU list the encoder saw, the
CPU model, and the host.

## What this will not say

- The decoder's GPU wall time includes D3D initialisation and writing the PNGs; it is an upper bound on decode cost, not a shader time.
- Decoded images are taken to be `tsnc_output_<k>_mip_0.png` in input order (diffuse, normal, ARM); if that is wrong the scorer's numbers are wrong and the sheet's report keeps the raw tails to show it.
- The smoke run is one photo set at `preview`: it says whether the encoder runs on this card at all and roughly how long, nothing about quality at `high`.
- Nothing here decodes in a browser. That is `tsnc-wgsl-decoder`, and it needs bundles from this run.

## RESULT OF THE FIRST SMOKE RUN (2026-12-21, Greener, run by hand from the user's paste; the peer job tsnc-smoke2 had not posted)

Printed by `tsncRigStudy.mjs --preset smoke`: `photo__wood_planks_grey: encoder exit 2147483668`. The encoder's own lines: three 2048x2048 inputs loaded; `Initializing Direct3D 12  gpu-0: NVIDIA GeForce GTX 1080` ok;
`Creating compression context  error 0x80000014` FAILED. Run directly (same arguments) it stops at the same line in 1.1 s. `--gpu-list` shows two GTX 1080 (8059 MiB each) as "Compatible GPUs".

What this establishes: the peer-runner route, the sets, the binaries and the study command all work end to end; the encoder does NOT run on the GTX 1080 as built. 0x80000014 is `TSNC_ERROR_DX12_ERROR` ("the operation failed due to an error with DX12"; docs/api/return-codes).
What it does not establish: WHICH Direct3D call failed. `tsncCompressContextCreate` makes the queue and fence objects, descriptor heaps, a constant ring buffer, and the root signatures; the error code does not say which. A guess, unverified: in the SDK source the buffers use
`D3D12_HEAP_TYPE_GPU_UPLOAD` when built with Agility SDK 620 or newer, a heap type Pascal drivers do not offer. Nothing here has checked the build's SDK version or that heap. Not tried: the encoder's `--gpu-list` only lists adapters, so "compatible" there is not a promise that context creation works.
Next, if anyone continues: run the encoder under the D3D12 debug layer (the Graphics Tools optional feature) to name the failing call; or try a Turing-or-newer GPU, if one exists on a peer. Until then the backlog item `tsnc-encoder-on-the-rig` stands as: does not run on this card, cause unnamed.

## RESULT 2: THE ENCODER RUNS ON THE GTX 1080 AFTER TWO SOURCE PATCHES (2026-12-21, Greener, by hand from the user's paste)

The D3D12 debug layer (dxcpl "Force On", messages read in DebugView) named two failures, each a heap-type problem and neither a Shader Model one:
1. `CreateCommittedResource: D3D12_HEAP_PROPERTIES::Type is unrecognized. The value is 5` -- heap type 5 is GPU_UPLOAD, which the source asks for when built against Agility SDK 620 or newer (the bundled one is 1.621). The encoder
   does not export D3D12SDKVersion/D3D12SDKPath (only the editor does), so it runs on the OS's D3D12, which does not know that heap type.
2. After forcing the plain UPLOAD heap: `A buffer cannot be created on a D3D12_HEAP_TYPE_UPLOAD ... heap when ... ALLOW_UNORDERED_ACCESS is used` -- the upload copy was made from the GPU buffer's description, UAV flag included.
Patch (tools/ship/tsncSets/patch_tsnc_pascal.py, applied to the user's local clone of intel/tsnc, not to this repo): `#if D3D12_SDK_VERSION < 620` becomes `#if 1` in two places, and the upload buffer's description gets Flags = NONE. Neither changes what is computed;
they change where the staging buffers live. The encoder's compute shaders (cs_6_6, 16-bit types) were NOT the problem on this card.

Printed by the patched encoder (smoke inputs, `-Q preview`, 100 training steps, three 2048x2048 maps of photo__wood_planks_grey): Training network 3.868 s; output 2,786,745 bytes (the bundle, not squeezed);
PSNR as the encoder reports it: diffuse 28.175 dB, normal 28.298 dB, ARM 31.531 dB.

What this does not say: nothing about `low` or `high` quality (preview is the lowest preset, 100 steps); the PSNR is the encoder's own and has not been checked against our scorer; the bundle's decode (CPU, GPU, timing) has not been run; the build is patched, so these are Intel's algorithm on a patched build, not Intel's shipped binary.
Open: whether the patched upload heap changes timing relative to a card with GPU upload heaps (not measured). dxcpl's Force On was on for this run (a debug layer slows work); the timing above is therefore an upper bound and must be repeated with it off.

## RESULT 3: THE PEER-RUN SMOKE, tsnc-smoke3 (2026-12-21, Greener; commit d20d3a29; files committed unread at cfff09ff, in brain/tsnc_rig_smoke3/)

The job came back `ok`, exit 0, 96 s, through the peer runner: the study ran the patched encoder, the CPU decode, three GPU decodes and our scorer. One set (photo__wood_planks_grey, 2048, three maps), `-Q preview` (100 steps), debug layer off.

| | diffuse | normal | ARM |
|---|---|---|---|
| encoder's own PSNR (dB) | 28.166 | 28.304 | 31.502 |
| our PSNR (dB) | 28.17 | 28.30 | 31.50 |
| our SSIM (luma) | 0.6402 | 0.7861 | 0.8135 |
| normal angular error | | 5.13 deg | |

Encode 13.1 s wall (3.47 s of it "Training network"); bundle 2,786,745 bytes, 2,114,297 after zstd 19, 2,305,001 after gzip 9; CPU decode 12.22 s; GPU decode 4.18, 3.92, 3.78 s (median 3.92).
Our PSNR agrees with the encoder's to 0.01 dB on all three maps, which says the decoded files were taken to be the right ones and the scorer reads them as the encoder did.

Beside part 5's numbers for the SAME set (mip 0, BCn from our scripts; brain/TSNC_VS_BCN_part5.json):
- BC1 direct: 35.70 / 34.33 / 39.96 dB, normal angle 2.79 deg, 2,097,152 bytes per map, three maps 6.29 MB (zstd about 4.29 MB). BC7 direct: 48.31 / 40.65 / 49.27 dB, 12.58 MB.
- Basis ETC1S transcoded to BC1: 33.34 / 32.78 / 33.74 dB, angle 3.33 deg, 0.50 + 0.48 + 0.30 = 1.28 MB.
- TSNC preview: 28.2 / 28.3 / 31.5 dB, angle 5.13 deg, 2.79 MB (2.11 zstd).
So at preview TSNC is smaller than BC1 (about 0.44 of its size) and BELOW it in every channel by 6 to 8 dB, and it is larger and lower in quality than ETC1S on all three maps. That is the lowest preset, 100 steps; it says nothing about low or high.

What this does not say: whether the bundle holds mip levels and BCn's sizes here do not (part 5 measured mip 0 only), so the byte comparison may favour or hurt TSNC by the mip chain; one set of nine; the GPU decode seconds are the decoder PROCESS wall time (D3D start-up, bundle read, PNG writes for 2048 maps), not a shader time, and the CPU decode is a different path;
the decoder ran unpatched, so its D3D heap use did not hit the Pascal problem (not examined further); encode time on this card at higher quality is unmeasured; the encoder is the patched local build (RESULT 2).
Next: submit tsnc-own-sets-low (one quality step up, all nine sets, up to 2 h per encode) and read it the same way; then high.

## RESULT 4: TSNC AT `low` ON ALL NINE SETS, tsnc-low (2026-12-21, Greener; commit 832f143b; run 3,543.6 s; files committed unread at c5da6529, in brain/tsnc_rig_low/)

`ok`, exit 0, nine sets, no problems, no retries. Same patched encoder and same unpatched decoder as RESULT 3; `-Q low`; debug layer off. Our scorer's PSNR agrees with the encoder's own to 0.01 dB on all 27 maps.

Read once, as printed (our PSNR, dB: diffuse / normal / ARM; normal angle in degrees):
photo wood_planks_grey 34.43 / 33.77 / 37.05, 3.04; brick_wall_005 30.54 / 26.58 / 32.66, 7.39; rusty_metal_02 32.88 / 39.97 / 35.39, 1.62; fabric_pattern_07 26.91 / 31.69 / 32.04, 4.35;
proc wood 37.84 / 26.81 / 35.28, 6.80; brick 32.24 / 28.46 / 31.68, 6.45; rock 39.48 / 27.36 / 35.66, 7.32; metal 35.91 / 26.11 / 32.91, 6.65; cloth 38.42 / 29.17 / 33.12, 5.95. Full rows (SSIM, bytes, times) are in the committed JSON.

Measured facts about the run:
- Every encode took 361.7 to 364.8 s (about 6 min); the nine sets 3,543 s together with the decodes.
- Every bundle is exactly 2,786,745 bytes, the same as the preview bundle in RESULT 3: the size does not vary with the content, and it did not vary between `preview` and `low`. (CORRECTION, see RESULT 5: I first wrote that it is not set by the quality preset at all; `high` makes a larger bundle, so the preset does set it.) zstd 19 of it ranges 2.37 to 2.65 MB.
- CPU decode 5.13 to 5.92 s; GPU decode (decoder process wall time, median of three) 3.56 to 4.25 s.

Against part 5's BCn numbers on the SAME nine sets (mip 0; means over the nine sets, TSNC minus the codec; the bytes are for the three maps of one set):
| codec | bytes | diffuse dB | normal dB | ARM dB | normal angle | TSNC better in |
|---|---|---|---|---|---|---|
| BC1 direct | 6.29 MB | -2.93 | +0.30 | -3.40 | -0.27 deg (TSNC lower) | diffuse 0 of 9, normal 6, ARM 1; angle 6 |
| Basis ETC1S to BC1 | 0.97 to 1.49 MB | -1.24 | +0.86 | +0.98 | -0.83 deg | diffuse 2, normal 7, ARM 7; angle 7 |
| BC7 direct | 12.58 MB | -14.56 | -5.56 | -12.88 | +2.78 deg | 0 of 9 in every channel |
So: TSNC low is 0.44 of BC1's size and 2.2 times ETC1S's. It is below BC1 on diffuse and ARM by about 3 dB and about level on normals; it beats ETC1S on normals and ARM by about 1 dB at 2.2 times the bytes and loses on diffuse; it is far below BC7 everywhere.
By source kind, TSNC's means (diffuse / normal / ARM, angle): photo 31.19 / 33.00 / 34.28, 4.10 deg; procedural 36.78 / 27.58 / 33.73, 6.63 deg. (Post hoc: the procedural normals are the weak ones, 26 to 29 dB, as they are for BC1 and ETC1S in part 5, so that is the maps, not TSNC.)

What this does not say: bytes assume the TSNC bundle holds what BCn's mip-0 sizes hold -- the bundle may include a mip chain and the BCn sizes do not, so the size ratios could move in either direction (not checked; the format doc would say); `high` is not run, so "TSNC cannot beat BC1" is a statement about `low` only;
the GPU decode seconds are the decoder process's wall time, not a shader cost, and the CPU decode is a different path; nine sets, four photo and five procedural, one run each, no repeats; the encoder is the patched local build; no browser, no GPU decode in our own WebGPU port was measured.
Next: `high` on all nine sets (the preset is `tsnc-own-sets-high`; each encode is capped at 4 h and `low` took 6 min, so a few hours at most is the guess, unverified).

## RESULT 5: TSNC AT `high` ON ALL NINE SETS, tsnc-high (2026-12-22; Greener; commit 3b04c041; run 8,350.6 s; files committed unread at e572ab0c, in brain/tsnc_rig_high/)

`ok`, exit 0, nine sets, no problems, no retries; the debug layer off; the same patched encoder and unpatched decoder as RESULTS 3 and 4; `-Q high` (the study's own text: depth 32, 10,000 iterations). Our scorer's PSNR agrees with the encoder's to 0.005 dB or better on all 27 maps.

Read once, as printed (our PSNR, dB: diffuse / normal / ARM; normal angle in degrees):
photo wood_planks_grey 37.59 / 37.21 / 40.72, 2.04; brick_wall_005 33.27 / 30.04 / 34.99, 4.97; rusty_metal_02 36.88 / 42.53 / 38.80, 1.21; fabric_pattern_07 30.28 / 34.28 / 36.05, 3.25;
proc wood 38.57 / 30.85 / 36.08, 4.12; brick 38.87 / 33.07 / 39.26, 3.85; rock 41.64 / 30.97 / 37.54, 4.79; metal 38.44 / 31.52 / 35.97, 3.54; cloth 41.13 / 32.81 / 35.56, 3.93. Full rows are in the committed JSON.

Measured facts:
- Every bundle is exactly 5,246,617 bytes (zstd 19: 4.27 to 4.96 MB). CORRECTION to RESULT 4: the bundle size does follow the preset: 2,786,745 bytes at `preview` and `low`, 5,246,617 at `high` (1.88 times). That is consistent with the study text's "depth 32" at high; I have not read the preset table to say what `preview` and `low` use.
- Encode 875.4 to 918.3 s per set (about 15 min), 8,030 s of encoding in all, against about 362 s per set at `low` (about 2.5 times). CPU decode 8.47 to 9.86 s; GPU decode (decoder process wall time, median of three) 3.76 to 4.72 s, about the same as at `low`.

High against low, our PSNR, mean over the nine sets: diffuse +3.11 dB, normal +3.71, ARM +3.24 (per-set range: diffuse +0.73 to +6.63, normal +2.56 to +5.41, ARM +0.80 to +7.58); normal angle 1.99 degrees lower (better on all nine, from 0.41 to 3.11). Every channel of every set improved.

Against part 5's BCn numbers on the same nine sets (mip 0; TSNC-high minus the codec, mean dB; "better" counts sets out of nine):
| codec | bytes (three maps) | diffuse | normal | ARM | normal angle | TSNC better |
|---|---|---|---|---|---|---|
| BC1 direct | 6.29 MB | +0.18 | +4.01 | -0.16 | 2.25 deg lower | diffuse 5, normal 9, ARM 4; angle 9 |
| Basis ETC1S to BC1 | 0.97 to 1.49 MB | +1.88 | +4.56 | +4.22 | 2.82 deg lower | diffuse 8, normal 9, ARM 9; angle 9 |
| Basis UASTC to BC1 | 7.8 to 11.7 MB | -2.36 | +1.47 | -4.17 | 0.80 deg lower | diffuse 0, normal 6, ARM 0; angle 6 |
| BC7 direct | 12.58 MB | -11.44 | -1.85 | -9.64 | 0.80 deg higher | diffuse 0, normal 1, ARM 0; angle 1 |
So at `high` the bundle is 0.83 of BC1's size and about level with BC1 on diffuse and ARM (+0.18 and -0.16 dB, split five and four sets of nine) and about 4 dB better on normals, better on every normal map (angle 2.25 degrees lower on all nine). Against ETC1S it is better in every channel at 3.5 to 5.4 times the bytes. It is still below BC7 on diffuse and ARM by 10 to 11 dB, and below UASTC-to-BC1 on diffuse and ARM, at a bundle 0.45 to 0.67 the size of UASTC's. 
By source kind, TSNC-high's means (diffuse / normal / ARM, angle): photo 34.51 / 36.02 / 37.64, 2.87 deg; procedural 39.73 / 31.84 / 36.88, 4.05 deg. (Post hoc: the procedural normals are again the weakest maps, 30.8 to 33.1 dB, as for every codec in part 5.)

EXPECTATION CHECK: I wrote under RESULT 4 that "TSNC cannot beat BC1" was a statement about `low` only, and that `high` was unrun. `high` does beat BC1 on normals, ties on diffuse and ARM, at 0.83 of the size. That is the reading for this run and these nine sets, not a rule.

What this does not say: the byte ratios hold only if the TSNC bundle carries no more than mip 0 does in the BCn sizes -- the bundle may include a mip chain and the BCn sizes here do not (still unchecked; it would move every size ratio); the GPU decode seconds are decoder process wall time, not a shader cost, and are not a measure of decode in a game or in a browser; nine sets, one run each, no repeats, so a 0.2 dB gap (diffuse and ARM against BC1) is inside what I would not call a difference;
the encoder is the patched local build; nothing about the decoder port (tsnc-wgsl-decoder) or the rendering cost was measured; and `high` is the encoder's highest preset only as far as the study text says -- I did not check whether an even slower setting exists.

## MIP-CHAIN CHECK (2026-12-22, read from the docs and source; no run)

Question left open by RESULTS 3 to 5: does the TSNC bundle hold a mip chain that the part 5 BCn sizes (mip 0 only) lack?
Answer: no, for the bundles we made. The encoder makes a mip chain only when given `--generate-mip-chain` / `-GMC` or `--input-mip` (docs/tools/tsnc_encoder.md); our study's command (encoderArgs in tools/ship/tsncRig.mjs) passes neither, so each latent stores one level (`n_mips` = 1; docs/programming_guide/file_format.md).
Checked against the bytes: a bundle is four BC1 latent surfaces plus the network. The preset's downscale factors are {1,2,4,8} for `preview` and `low` and {1,1,2,2} for `high` (source/tsnc_compress/tsnc_compress_private.cpp), depth 16 and 32 respectively.
For a 2048 input at `low`: (262,144 + 65,536 + 16,384 + 4,096) blocks x 8 bytes = 2,785,280 bytes, leaving 1,465 bytes of the measured 2,786,745 for the network and headers. At `high`: (262,144 x 2 + 65,536 x 2) x 8 = 5,242,880, leaving 3,737 of the measured 5,246,617 (a depth-32 network is larger than a depth-16 one, which is the direction it goes).
A bundle with mip levels would be about a third larger for the latents alone; neither measured total leaves room for that.
So the byte comparison with part 5's mip-0 BCn sizes is like for like, and the bundle size is set by the preset's depth and downscale factors and the input size, not by content (this also settles the CORRECTION in RESULT 5).
What this does not say: the numbers behind the sums are read from source, not measured on a bundle (the bundles stayed on the rig); with mips both sides grow, BCn by about a third and the TSNC latents by about a third, so the ratio probably stays near where it is, but that is arithmetic and no `-GMC` run has been made; nothing was measured about the quality of TSNC's lower mip levels.

## THE MIP PRESETS (added 2026-12-22; Keith: "add the -GMC mip preset to the rig study")

Two more presets and study entries, the same encoder and decoder, with a mip chain:
- `tsnc-own-sets-smoke-mips` (preset `smoke-mips`): one photo set at `preview`, cap 1 h per encode. Run this first.
- `tsnc-own-sets-low-mips` (preset `low-mips`): all nine sets at `low`, cap 4 h per encode.
What changes: the encoder is also given `-GMC -DM <folder> -FM png`, so it builds the chain and writes its own generated levels. The decoder writes every level (`tsnc_output_<k>_mip_<m>.png`). `score_tsnc.py` gets the generated-levels folder as a fourth argument and
scores each decoded level from 1 up against the encoder's generated level of the same index (PSNR per channel, and the normal's angle), alongside the usual mip-0 scores against the source images. The decoded and generated folders are deleted after scoring (hundreds of MB per set); only the numbers stay.
What the study will say: the bundle's size WITH mips (to compare with the mip-0 sizes in RESULTS 3 to 5, and the mip arithmetic in the MIP-CHAIN CHECK), how encode time changes, and how well each level is reproduced.
What it will not say: the reference for levels 1 and up is the encoder's own gaussian prefilter, not our own downsample, so the numbers measure how well TSNC reproduces ITS chain; BCn at the same levels was not measured and has no mip rows to compare with (part 5 is mip 0 only).
Submit (from WebGLEngine, with the head commit of the pushed branch; smoke first, alone):
  node tools\ship\peerJobsCmd.mjs submit --id tsnc-mips-smoke --study tsnc-own-sets-smoke-mips --gpu required --commit <the 40-character sha>
  node tools\ship\peerJobsCmd.mjs result --id tsnc-mips-smoke --wait

## RESULT 6: THE MIP-CHAIN SMOKE, tsnc-mips-smoke (2026-12-22; Greener; commit 9447ea91; 91.7 s; files committed unread at 8af8e047, in brain/tsnc_rig_mips_smoke/)

`ok`, exit 0, no problems. One set (photo__wood_planks_grey, 2048, three maps), `-Q preview` with `-GMC` (a 12-level chain), the debug layer off, the patched encoder as before.

Read once, as printed:
- Bundle 3,715,225 bytes (zstd 19: 2,772,379). Encode 15.7 s (13.1 s without mips in RESULT 3). CPU decode 8.0 s; GPU decode 5.21, 5.48, 5.34 s (median 5.34), against 12.22 and 3.92 s in RESULT 3.
- Mip 0 against the source (our scorer): diffuse 27.54 dB / SSIM 0.5804, normal 27.59 / 0.7766, angle 5.52 deg, ARM 30.21 / 0.7759. The encoder printed 27.541, 27.587 and 30.215 dB, agreeing to 0.01 dB.
- Each decoded level against the encoder's generated level (dB: diffuse / normal / ARM; normal angle):
  1: 29.08 / 27.97 / 30.72, 5.01; 2: 29.68 / 28.50 / 30.28, 4.19; 3: 30.02 / 29.36 / 29.75, 3.46; 4: 31.06 / 30.90 / 30.46, 2.94; 5: 32.30 / 34.48 / 31.63, 2.28; 6: 32.88 / 35.66 / 32.56, 2.19;
  7: 33.66 / 36.17 / 32.54, 2.10; 8: 33.05 / 35.19 / 32.33, 2.23; 9: 33.05 / 34.52 / 30.61, 2.74; 10: 30.45 / 33.69 / 29.44, 2.88; 11: 29.32 / 32.65 / 31.93, 4.48. Twelve levels were decoded (mips 0 to 11).

The size prediction of the MIP-CHAIN CHECK held exactly. The source's rule (four latents at downscale 1, 2, 4 and 8, each with its mips reduced by log2 of the factor) gives 3,713,760 bytes of BC1 blocks for the chain, and 3,715,225 - 3,713,760 = 1,465: the same 1,465 bytes of network and headers I found without mips. With mips the latents are 1.3334 times larger, the whole bundle 1.3332 times.
So a bundle with a chain is 3.72 MB, against 6.29 MB for three BC1 maps at mip 0 and 8.39 MB for three BC1 maps WITH a mip chain (6.29 x 4/3; arithmetic, not measured). TSNC's size ratio to BC1 stays at about 0.44 at preview and low, as the earlier sums said.

What this does not say:
- It is `preview` (100 steps) on one set. Mip 0 reads 0.6 / 0.7 / 1.3 dB LOWER than the same preset without mips (RESULT 3: 28.17 / 28.30 / 31.50), so adding the chain may cost mip-0 quality; one run on one set cannot separate that from run-to-run noise (no repeat was made).
- Levels 9 to 11 are 4x4, 2x2 and 1x1 images; a PSNR over a handful of pixels is not comparable with the large levels. The dip at levels 10 and 11 should not be read as a quality trend.
- The reference for levels 1 and up is the encoder's own gaussian prefilter, not our downsample, so these numbers measure how well TSNC reproduces ITS chain, not how good a mip chain it is. BCn has no mip rows to compare with (part 5 is mip 0 only).
- The GPU decode seconds are decoder process wall time (RESULT 3 caveats stand); the 5.3 s against 3.9 s without mips is one run each.
- The scorer's mip code met a real bundle for the first time here and produced sensible numbers; it was not otherwise tested against ground truth.
Next: `tsnc-own-sets-low-mips` on all nine sets (about an hour and a half if it scales as the smoke did; unverified).

## RESULT 7: TSNC AT `low` WITH A MIP CHAIN ON ALL NINE SETS, tsnc-low-mips (2026-12-22; Greener; commit 33d70dfa; files committed unread at 527160ba, in brain/tsnc_rig_low_mips/)

`ok`, exit 0, nine sets, no problems; each set has twelve decoded levels (mips 0 to 11), every level scored. The runner's last run took 507 s and the study part 454.5 s, because it RESUMED: eight of the nine rows carry `resumed: true` (read back from the done files an earlier run left), and only `proc__cloth` was encoded in that run.
The queue branch shows the job was running from about 21:47 (heartbeats every 10 minutes to 22:23) and was claimed afresh at 22:47; the first run's end is not in the files I read, and I do not know why it stopped. The resume path of tools/ship/tsncRig.mjs did what its gate says it does. All nine encodes are the same preset, a few minutes apart on one box; the resumed rows keep the numbers of their own run.

Read once, as printed:
- Every bundle is exactly 3,715,225 bytes (zstd 19: 3.19 to 3.56 MB): the same size as the preview chain in RESULT 6, so the size with a chain, like the one without, is set by depth, downscale factors and input size. Encode 403.0 to 421.3 s per set (about 6.7 min, against about 6 min without mips). CPU decode 7.13 to 7.86 s; GPU decode (process wall time, median of three) 4.78 to 5.46 s.
- Mip 0 against the source, our PSNR, with mips minus the same preset without mips (RESULT 4), mean over nine sets: diffuse +0.50 dB, normal -0.34, ARM +0.48; normal angle +0.16 degrees. Per-set range: diffuse -0.09 to +3.08, normal -0.87 to +0.37, ARM -0.19 to +3.35. Normal is lower in 8 of 9 sets, diffuse in 1, ARM in 2.
  The two large values are one set, proc__brick (+3.08 and +3.35 dB); the other eight sets lie within about +-0.7 dB.
- Per-level means over the nine sets, against the encoder's own generated levels (dB diffuse / normal / ARM; normal angle):
  1: 33.59 / 30.39 / 33.52, 5.18; 2: 30.97 / 31.38 / 31.29, 4.71; 3: 29.14 / 32.36 / 29.78, 4.46; 4: 28.83 / 34.38 / 30.01, 3.87; 5: 28.64 / 36.72 / 30.73, 3.29; 6: 29.32 / 39.24 / 32.21, 2.50; 7: 29.75 / 40.95 / 32.70, 1.99; 8: 30.38 / 40.85 / 34.53, 1.82; 9: 31.50 / 41.75 / 36.34, 1.62; 10: 33.46 / 42.38 / 36.79, 1.75; 11: (see below) / 43.48 / 40.25, 1.52.
  Diffuse and ARM dip to 28.6 to 30 dB around levels 3 to 5 and then rise; the normal improves steadily with level. Per-set diffuse at one level spans about 20 to 50 dB, so a mean hides large differences between sets (the JSON has them).

What this says: the chain costs about 0.9 MB (1.33 times the bundle), a minute of encoding in nine, and decode time seconds. Mip 0 does not get worse on average once the chain is added: the mean change is within half a dB either way.
It also bears on RESULT 6: the 0.6 / 0.7 / 1.3 dB drop of mip 0 in the one-set preview smoke is no larger than the spread here (-0.87 to +3.35 dB per set), so that single drop cannot be attributed to the chain. The spread is itself a finding: the same preset on the same set can differ by about 3 dB between two runs
(proc__brick: 32.24 / 31.68 dB in RESULT 4, 35.32 / 35.03 here). The earlier tables (RESULTS 4 and 5) are one run each and carry that spread; a 0.2 to 1 dB gap in them, against BC1 for example, is not separable from it.
(Post hoc: I had expected, before reading, that the chain would not change mip 0 by more than a dB on average; that held, and the single 3 dB outlier I did not expect.)

What this does not say:
- The level-11 diffuse mean in the JSON-derived table (64.4 dB, with one set at 168 dB) is a 1x1 level and means nothing; levels 9 and 10 are 4x4 and 2x2. Read levels 1 to 8.
- The reference is the encoder's own gaussian prefilter, so these are TSNC reproducing ITS chain, not the quality of that chain; BCn at levels 1 and up was not measured.
- One run per set, no repeats (the spread above is two runs of the same preset on different days, not a variance estimate); the encoder is the patched local build; GPU decode times are process wall time; nothing here measures the decoder port or shader cost.

## RESULT 8: THE REPEAT OF `low`, tsnc-low-rerun (2026-12-22; Greener; commit 88005af5; 3,516 s; files committed unread at eb1fcb5c, in brain/tsnc_rig_low_rerun/)

Purpose: how far two runs of the same preset on the same sets differ (RESULT 7 had read a spread of about 3 dB into two runs that were NOT repeats: one had a mip chain, one did not). Before submitting, the rig's cache folder for this study was renamed, so all nine sets were encoded again (every row `fresh`, none `resumed`). Same patched encoder, decoder, sets and preset as RESULT 4.
`ok`, exit 0, nine sets, no problems. Read once, run 2 minus run 1, our PSNR in dB (diffuse / normal / ARM):
wood_planks_grey +0.02 / +0.01 / +0.10; brick_wall_005 +0.01 / +0.01 / -0.01; rusty_metal_02 +0.02 / -0.01 / -0.02; fabric_pattern_07 0.00 / +0.01 / +0.02; proc wood -0.01 / 0.00 / -0.01; proc brick -0.08 / +0.01 / -0.04; proc rock +0.03 / 0.00 / +0.03;
proc metal -0.58 / -2.03 / -0.62; proc cloth +0.01 / 0.00 / -0.03. Normal angle differs by 0.00 to 0.02 degrees on eight sets and by 0.22 degrees on proc metal (6.65 to 6.87).
Over the 27 maps: median absolute difference 0.01 dB, mean 0.14 dB, largest 2.03 dB; without proc metal, every difference is 0.10 dB or less. Bundles are 2,786,745 bytes in both runs; encode 355.1 to 361.5 s per set (362 to 365 s in run 1); GPU decode 3.78 to 4.58 s (3.56 to 4.25 s in run 1; process wall time).

What this says: on this box, a repeat of the same preset gives the same mip-0 numbers to about 0.01 dB on eight of nine sets. That fits the source seeding its random generator with a constant (the same constant in the context setup and the hash buffer), though I did not trace whether every source of randomness is seeded.
ONE set, proc__metal, came out 0.6 to 2.0 dB lower on the second run, in all three channels (its normal SSIM went UP by 0.04 while its PSNR went down 2 dB, and ARM and diffuse SSIM went down). I do not know why; a guess I did not test is GPU arithmetic that depends on the order of operations, which would not show on most sets and could on one.

CORRECTIONS this forces:
1. RESULT 7 read the mip-0 differences between the chain run and the no-chain run (up to +3.35 dB on proc brick; normal lower in 8 of 9) as spread between runs. They are not: a repeat differs by 0.01 dB where those differ by 0.1 to 0.9 dB and by 3 dB on proc brick. Those differences are mostly the effect of training with a mip chain, which changes what the network is fitted to (an explanation, not a measurement of why).
   The measured mean change at mip 0 with the chain (+0.50 diffuse, -0.34 normal, +0.48 ARM) stands as a measurement of the chain, and is not "within noise". The preview smoke's lower mip 0 in RESULT 6 may be the chain as well; one set cannot say.
2. RESULT 7's backlog line said earlier single-run gaps under about 1 dB were not separable. That was too cautious for the tables of RESULTS 4 and 5: run to run differences on `low` are 0.1 dB or less on eight sets in nine, with an occasional set (proc metal here) off by about 2 dB.
   The tie with BC1 on diffuse and ARM at `high` (+0.18 and -0.16 dB) rests on the per-set split (5 and 4 of nine), not on noise, and a 0.2 dB gap in a mean over nine sets should simply be read as small.

What this does not say: one repeat of one preset (`low`), no repeat of `high` or the chain; a repeat on the same box, the same day, same drivers; nothing about other GPUs; proc metal's cause is untested; the other presets may differ in how reproducible they are.

## REGISTERED BEFORE ANY CODE: THE WEBGPU DECODE STUDY, `tsnc-webgpu-decode` (2026-12-22)

Question: does our WGSL decoder (render/tsncGpu.js) read bundles made by Intel's real encoder, agree with our JavaScript decoder on a real GPU, and how long does one decode pass take there?
Set: every bundle the `low` and `high` studies left in the runner's cache folders (`tsnc-own-sets-low`, `tsnc-own-sets-high`; up to 18). One browser launch per bundle, hardware flags (not SwiftShader).
Measures, per bundle: parse (our reader accepts it, activation read); upload time; parity at 512x512, WGSL against decodeCpu, largest 8-bit difference per image; the decode pass at 512, 1024 and 2048 -- first run, then the median of 5 (submit to queue drained, the decode pass only, not the mip fill, not pipeline creation); GPU validation errors; the adapter, and whether it is software.
Expectations, written before any run: (1) all bundles parse, ReLU on `low` and SiLU on `high`; (2) parity within 1 in 8 bits on every pixel (the same as the synthetic result), but I would not be surprised by a few values over 1 at SiLU from float32 against float64 exp; (3) the adapter on the rig is the GTX 1080 via D3D11 ANGLE, software false; (4) a 2048 pass in the tens to low hundreds of ms; I have no basis for a tighter guess; (5) the live sphere canvas is NOT part of this study.
Not in this study: Intel's own decoder as a second oracle (its PNGs are deleted after scoring; the scored PSNRs of RESULTS 4 and 5 already compare Intel's decoder with the sources), timestamp queries, any frame cost, any other GPU.
BUILT 2026-12-22 (tools/ship/tsncWebgpuDecode.mjs, tools/ship/tsncWebgpuStudy.mjs, gate tools/ship/tsncWebgpuDecode-selfcheck.mjs, 31 checks, 12 mutants logged in its header). NOT YET RUN. It reads the bundles in the runner's cache folders `tsnc-own-sets-low` and `-high` (the encoder studies leave them there; if those folders were cleared, rerun those studies first). One command to submit, with the pushed commit's full sha: `node tools\ship\peerJobsCmd.mjs submit --id tsnc-webgpu --study tsnc-webgpu-decode --gpu required --commit <the sha>`, then `... result --id tsnc-webgpu --wait`. Output `render/tsnc-webgpu-decode.json`: per bundle parse, upload, parity, and times at 512/1024/2048; the adapter and whether it is software.

### TRIAL ON THE RIG BY HAND (2026-12-22, before the registered run; not committed data): the job had failed because Playwright was not installed in the runner's checkout; after `npm install --ignore-scripts` in tools/render-qa, one bundle (low__photo__brick_wall_005) on the GTX 1080 printed: `WGSL differs from decodeCpu by 4 (more than 1); values over 1: 1030/10430/1014` out of 262,144 pixels per image (0.4%, 4.0%, 0.4%). Adapter nvidia / pascal, hardware.
That is NOT what expectation (2) said (the SwiftShader gate row has 0). I do not know why. A guess, untested: hardware BC1 decode rounds the interpolated colours differently from the textbook formula in bc1Texel, and the network turns a one-level input difference into a larger output one; Intel's own decoder reads the same hardware path, so it would differ from decodeCpu in the same way.
CHANGED AFTER SEEING THIS (post hoc, so labelled): a parity miss is now a FINDING (parityHeld false, counts of values over 1, 2 and 4 per image) and not a failed row, so the job returns its numbers instead of hiding them behind an exit code; and each bundle's four latents are read through the hardware sampler (textureLoad, mip 0, top-left up to 256x256) and compared with bc1Texel, which tests the guess directly. The registered question and the expectations above are unchanged. The gate's header has the new mutants (one, the over-2 histogram, is not covered on SwiftShader). Note for tsncDecode-selfcheck.mjs section 8: its "at most 1" row ran only on SwiftShader and may be red on a real GPU for the same reason.

## RESULT 9: THE WEBGPU DECODE STUDY, tsnc-webgpu2 (2026-12-22; Greener, GTX 1080; commit cad2689d; 114 s; files committed unread at a0ab41b9, in brain/tsnc_rig_webgpu/)

`ok`, exit 0, 18 bundles (9 `low`, 9 `high`), none resumed, 0 problems. Adapter nvidia / pascal, hardware (software false), launched with `--enable-unsafe-webgpu --use-angle=d3d11`. (The first submission, `tsnc-webgpu`, had failed its first attempt, with no files yet, because Playwright was not installed where the runner looks; `npm install -g playwright@1.61.1 --ignore-scripts` fixed that. A by-hand trial on one bundle, above, came first.) Read once.

Expectations, scored. (1) all parse, ReLU on `low` and SiLU on `high`: YES, 18 of 18, activations [0] and [1]. (2) parity within 1 in 8 bits, a few over at SiLU: NO. Parity held on 0 of 18 bundles. Largest 8-bit difference of WGSL from decodeCpu per bundle: 1 to 9 (worst: `low proc__metal`, normal image, 9); `high` bundles 1 to 5. Share of pixels differing by more than 1, at 512x512: from 0.00% to 14.5% per image; over 4 in a handful of pixels on four bundles at most (proc__metal low: 127 and 111 pixels in normal and ARM). The spread is wide and set-dependent: `low photo__fabric_pattern_07` has 14.5% of its DIFFUSE image over 1 (max 4) and almost nothing elsewhere; `proc__metal` is the worst on the normal image (8.7% at low, 7.3% at high). (3) hardware adapter, software false: YES. (4) a 2048 pass in the tens to low hundreds of ms: YES, see below. (5) the sphere canvas not part of it: as registered.

THE PROBE (added after the first trial, post hoc): the hardware's own BC1 read of each latent's mip 0, against bc1Texel on the same texels. Largest difference is 6 on every one of the 18 bundles, and more than 1 on 8% to 63% of the texels of a latent (most latents 30 to 60%; the 4th latent, the smallest, ranges 8 to 52%). So on this GPU the hardware reads BC1 differently from the textbook formula in bc1Texel, by up to 6 levels, on a third to a half of all texels. That fits the output differences: input differences up to 6 become output differences up to 9, mostly 1 to 3.
[SETTLED IN PART BY RESULT 11: our WGSL matches Intel's own GPU decoder to 1 level on about ten values in a million, and Intel's CPU and GPU decoders differ from each other as ours do, so the difference below is not the port's.] WHAT IS NOT ESTABLISHED: that the probe CAUSES the parity difference. I did not run a decode with a hardware-style BC1 formula and look for the difference to vanish, nor compare WGSL with the output of Intel's own GPU backend. The probe and the output differences move together in size, nothing more; and why proc__metal and fabric are the worst sets is not known (proc__metal is also the set that came out differently on the repeat of `low`, RESULT 8; I cannot say that is related).
READING IT: decodeCpu (textbook BC1) is NOT an exact oracle for what a GPU shows, and neither is "wrong": I do not know what the D3D spec pins down for BC1 rounding. Its use stays as a check that the WGSL is the same network on the same inputs to within a few 8-bit levels; it cannot show equality. Not measured: what these differences do to error against the SOURCE images (in dB). A difference of at most 9 in 255, mostly at most 2 and on a few percent of pixels, is small against the 28 to 40 dB errors of RESULTS 4 and 5, but that is an argument, not a measurement.

TIMING (one decode pass: submit to queue drained, all three images, mip fill and pipeline creation not included; median of 5 timed runs per bundle, then the median over the nine bundles of a preset; the first run is within a few ms of the median at every size):
`low` (ReLU, width 16): 5.8 ms at 512, 16.4 at 1024, 54.6 at 2048. `high` (SiLU, width 32): 12.2, 45.3, 162.9 ms. Between bundles of one preset the 2048 median ranges only 53.2 to 56.4 (low) and 159.8 to 165 (high), so the cost is set by the network and the size, not the content. `high` costs about 3 times `low`. Time grows 9.4 times (low) and 13.4 times (high) for 16 times the pixels, so the small sizes carry fixed cost. Parse takes 1.8 to 9.2 ms and the upload of a bundle 7.6 to 27.9 ms.
WHAT THE TIMES ARE: the cost of decoding a whole set once into three ordinary textures, which is the "decode at load" use. They are wall time from the page and include queue latency, not GPU timestamps. They are NOT a frame cost: per-sample decode in a material shader was not built or timed, and nothing was measured under load or beside a game's own work.

What this does not say: one GPU model, one driver, one browser build; 18 bundles all from the same nine sets; parity at 512 only (the timed sizes were not compared); no timestamp queries; no comparison with Intel's decoder on this GPU; the cause of the BC1 difference is a guess supported by a probe, not a test; the sphere canvas, which destroyed the device under SwiftShader, was not run here.

## REGISTERED BEFORE ANY CODE: WHAT THE GPU/CPU DECODE DIFFERENCE COSTS IN dB, `tsnc-webgpu-psnr` (2026-12-22)

Question (the first owed item of RESULT 9): the WGSL decode on the GTX 1080 differs from decodeCpu by 1 to 9 in 8 bits; against the SOURCE images, how much does it matter?
Set: the same 18 bundles (cache folders `tsnc-own-sets-low` and `-high`), the 27 source PNGs (`~/.swek/tsnc/sets`, 2048x2048). Per bundle, at 2048x2048, in the browser: the WGSL decode on the GPU, decodeCpu (textbook BC1), and the source; for each of the three images: PSNR of GPU against source, of CPU against source, of GPU against CPU (all pooled over RGB, the definition of tools/ship/tsncSets/score_tsnc.py), the largest 8-bit difference GPU against CPU, and for the normal image the mean angle error of each against the source.
CONTROL: our decodeCpu against the source must agree with the PSNR Intel's own decoder scored on the same bundle in RESULTS 4 and 5 (brain/tsnc_rig_low, brain/tsnc_rig_high; `score.diff/norm/arm.psnr`, two decimals) -- otherwise either our reading of the bundle or the way the page reads the PNGs is off, and nothing else in the run can be trusted.
Expectations, written before any run: (1) control: our CPU decode within 0.05 dB of Intel's score on every image of every bundle (my guess; our CPU decoder was within 1 in 8 bits of Intel's references on Intel's own test bundle); (2) GPU against source within 0.1 dB of CPU against source on every image, with no sign I would bet on (GPU better and worse both possible); (3) GPU against CPU above 40 dB on most images and lowest on the normal of `proc__metal`; (4) the normal angle error differs between GPU and CPU by under 0.05 degrees. Each of these may be wrong.
Not in this study: Intel's GPU decoder output, SSIM, any other GPU, the timing.
BUILT 2026-12-22 (tools/ship/tsncWebgpuPsnr.mjs, tools/ship/tsncWebgpuPsnrStudy.mjs, gate tools/ship/tsncWebgpuPsnr-selfcheck.mjs, 10 mutants logged in its header, two of them not covered on SwiftShader and said so there). NOT YET RUN. The page reads the three source PNGs itself (createImageBitmap, no colour conversion), so the control row is what proves that path on the rig. Needs the same Playwright that the previous study needed.

### NOTE ON WHICH RUN'S BUNDLES (2026-12-22, found when the dB study's control failed): the `low` bundles the WebGPU studies read from the runner's cache are the REPEAT run's (RESULT 8; the first run's folder was renamed `...-run1` before it). So RESULT 9's nine `low` bundles are run 2's, including `proc__metal`, the set that trained 0.6 to 2 dB lower on run 2. RESULT 9's numbers are unchanged, but its "worst set proc__metal" may owe part of that to this bundle being the weaker one; not tested. The dB study's control now uses the repeat run's scores (brain/tsnc_rig_low_rerun); the first full submission failed because it used run 1's, on exactly the three sets where the runs differ (wood_planks_grey, proc__brick, proc__metal), and an attempt that exits 1 returns no files by itself. [CORRECTED the same day: this line first said a failed study returns no files. It does, after its THIRD failed attempt: the runner retries twice, about 10 minutes apart (MAX_ATTEMPTS 3, RETRY_S 600 in tools/ship/peerJobs.mjs), and hands back a result marked `failed` with the logs, as `tsnc-smoke` did in RESULT 1.]

## RESULT 10: WHAT THE GPU DECODE DIFFERENCE COSTS IN dB, tsnc-webgpu-psnr2 (2026-12-22; Greener, GTX 1080; commit 265a297c; 468 s; files committed unread at c506a5da, in brain/tsnc_rig_webgpu_psnr/)

`ok`, exit 0, 18 bundles (9 `low` from the repeat run, 9 `high`), none resumed, 0 problems, hardware adapter. (Two earlier submissions failed, see the note above: the control had been held to the wrong run's scores.) Read once. Everything at 2048x2048, PSNR pooled over RGB.

Expectations, scored. (1) CONTROL, our decodeCpu against the source within 0.05 dB of Intel's own score: YES, on all 54 images; the largest difference is 0.03 dB. That also holds the page's PNG reading and our reading of the bundle to Intel's decoder. (2) GPU against source within 0.1 dB of CPU against source: YES on all 54 images: from -0.02 to +0.09 dB, mean +0.013. The sign leans positive but only just: GPU better on 28 images, equal on 16, worse on 10 (by diffuse/normal/ARM: `low` 6/0/4 better, 0/5 worse on normal; `high` 5/7/6 better, one worse in each of diffuse and ARM). (3) GPU against CPU above 40 dB on most images: YES, on ALL of them: 50.4 to 62.1 dB (lowest `low photo__fabric_pattern_07` diffuse 50.4); my guess that `proc__metal`'s normal would be lowest was WRONG (it is 53.7; the lowest normal is `low photo__brick_wall_005` at 53.2). (4) Normal angle error differs by under 0.05 degrees: YES; GPU minus CPU from -0.04 to +0.01 degrees, so the GPU decode is at most 0.04 degrees closer to the source normals, never farther by more than 0.01.
Largest single-pixel difference between GPU and CPU decodes at 2048: 1 to 9 in 255 (the 9 is `low proc__metal` normal, as at 512 in RESULT 9).

WHAT THIS SAYS: the 1 to 9 level differences between the GPU decode and the textbook CPU decode that RESULT 9 found are, against the source images, worth at most 0.09 dB in either direction (mean +0.013), against codec errors of 24 to 42 dB (our CPU decode scores 24.08 to 42.55 dB on these 54 images). They are noise on the scale of the codec's own error. The small positive lean is what I would expect if the encoder trained against the hardware's BC1 reads, since the GPU decode then sees the inputs the network was fitted to; THAT IS A GUESS, not tested here.
So, for quality purposes, decodeCpu and the GPU decode can be treated as the same decoder on this GPU; the JavaScript decoder stays "a check, not an exact oracle", with the reading now that how inexact it is does not matter in dB.

What this does not say: one GPU (GTX 1080) and one driver; another vendor's BC1 decode may differ more or less; 18 bundles from nine sets made by one encoder build; PSNR and mean angle only (no SSIM, no render); mip 0 at 2048 only; GPU against Intel's own GPU decoder was not run [since run: RESULT 11], so "same as Intel's decoder" is not shown; and the BC1 decode formula question of RESULT 9 (why the hardware reads differ by up to 6) is still untested.

## REGISTERED BEFORE ANY CODE: OUR DECODERS AGAINST INTEL'S OWN CPU AND GPU DECODERS, `tsnc-intel-compare` (2026-12-22)

Question (two owed items of RESULTS 9 and 10 at once): is our WGSL decode the same as Intel's own GPU decoder on this GPU, and is our decodeCpu the same as Intel's CPU decoder; and do Intel's two backends differ from EACH OTHER the way our two do? The last settles whether the BC1 rounding difference of RESULT 9 is the hardware (then it is in Intel's pair too) or something of ours.
Set: the same 18 bundles (cache `tsnc-own-sets-low` = the repeat run's, and `-high`). Per bundle, at mip 0, 2048x2048: run Intel's `tsnc-decoder -BE cpu` and `-BE gpu` (unpatched, as in the earlier runs), then in the browser decode with our WGSL and our decodeCpu, and compare each pair of the four, per image: PSNR (pooled RGB, capped at 99 when identical) and the largest 8-bit difference.
Expectations, written before any run: (1) our decodeCpu against Intel's CPU decoder: bit-identical or nearly (PSNR at least 60 dB, largest difference at most 1) -- the earlier control (0.03 dB against the source) says they agree to a hundredth of a dB, not that they are the same; (2) our WGSL against Intel's GPU decoder: at least 55 dB, because both read the hardware BC1; (3) Intel's GPU against Intel's CPU: about the same as ours (50 to 62 dB, largest difference up to about 9), which would put the BC1 difference on the hardware; (4) if (3) is wrong and Intel's two backends agree nearly bit for bit, the difference of RESULT 9 is OUR doing (the WGSL's sampling), and RESULT 10's reading would need a second look. Any of these may be wrong.
Not in this study: other GPUs, timing, the reason for the rounding (which formula the hardware uses).
BUILT 2026-12-22 (tools/ship/tsncIntelCompare.mjs, tools/ship/tsncIntelCompareStudy.mjs, gate tools/ship/tsncIntelCompare-selfcheck.mjs, 10 mutants logged in its header). NOT YET RUN. The command prints one line per bundle as it finishes. Intel's decoder is run from SWEK_TSNC_BIN (default ~/.swek/tsnc/bin), unpatched, as before.

## RESULT 11: OUR DECODERS AGAINST INTEL'S OWN CPU AND GPU DECODERS, tsnc-intel1 (2026-12-22; Greener, GTX 1080; commit 023adbdd; files committed unread at 3cfc6088, in brain/tsnc_rig_intel/)

`ok`, exit 0 on the SECOND attempt, 18 bundles, 0 problems, hardware adapter. The first attempt exited 1 after about 27 minutes with 16 of 18 done; `low photo__brick_wall_005` and `low photo__fabric_pattern_07`, the first two it ran, were missing, and nothing had finished for about its first 15 minutes. The retry kept the 16 and did those two in 105 s. WHY THE FIRST ATTEMPT STALLED IS NOT KNOWN: a successful retry does not return the failed attempt's log. (Payload size was a suspect: the harness passes 95 MB to the page and dies at 105 MB, tested here. It is not the cause, since the `high` bundles of the same two sets are larger and passed.) Read once. 54 images (18 bundles x 3), 2048x2048.

| pair | PSNR, lowest to highest (median) dB | largest 8-bit difference per image |
|---|---|---|
| our WGSL / Intel's GPU decoder | 96.6 to 106.1 (99.9) | 1 on all 54 |
| our decodeCpu / Intel's CPU decoder | 54.6 to 63.5 (58.4) | 1 to 2 |
| our WGSL / our decodeCpu | 50.4 to 62.1 (57.6) | 1 to 9 |
| Intel's GPU / Intel's CPU | 50.3 to 60.2 (55.5) | 1 to 10 |
(No image is bit-identical in any pair. The page writes 99 for an identical image, which is not a true cap since near-identical ones score higher; identity is judged by the largest difference, so nothing here is affected.)

Expectations, scored. (1) decodeCpu against Intel's CPU decoder at least 60 dB and at most 1: NO. Only 10 of 54 images reach 60 dB; `low` differs by at most 1 everywhere (3 to 12% of values), `high` by 2 on 18 of its 27 images. Close, but not the same arithmetic; which step differs was not looked at. (2) our WGSL against Intel's GPU decoder at least 55 dB: YES, by 40 dB: 2 to 14 values in a million differ, each by exactly 1 (at most about 180 of 12.6 million in an image). (3) Intel's two backends differ from each other about as ours do: YES. The largest difference is the same number in both pairs on 48 of 54 images and within 1 on all 54; the worst image by PSNR is the same one (`low photo__fabric_pattern_07` diffuse) and so is the worst by difference (`low proc__metal` normal, 9 for ours, 10 for Intel's). (4) the alternative, that RESULT 9's difference was our WGSL's doing: RULED OUT on this GPU by (2) and (3).

WHAT THIS SAYS: on the GTX 1080 the browser port decodes these bundles as Intel's own GPU decoder does, to within one level on about ten values in a million. The 1 to 9 level gap of RESULT 9 is a gap between decoding on this GPU and decoding on a CPU, and Intel's software has it too. With RESULT 9's probe (the hardware's BC1 read is up to 6 levels off the textbook formula) the BC1 read is the likely source; still not isolated, because no run fed the hardware's texels to the CPU network. For checking a GPU port, Intel's GPU decoder is the right reference and decodeCpu the wrong one.

What this does not say: one GPU, one driver; mip 0 at 2048 only; which BC1 formula the hardware uses; why the two CPU decoders differ; anything about speed (Intel's decoder times in the file are whole-process times).

## REGISTERED BEFORE ANY CODE: DECODING INSIDE THE MATERIAL SHADER, AND THE LIVE SPHERE, `tsnc-sphere` (2026-12-22)

Question: can a game sample a TSNC bundle directly in its material shader on this GPU, or should it decode once at load into ordinary textures? And does the demo page's live sphere, which lost the device in the SwiftShader test browser, run on a real GPU?
Set: four bundles, `photo__brick_wall_005` and `proc__metal` at `low` and `high` (RESULT 9 found the cost is set by the network and the size, not the content, so two sets per preset are a check on that and no more).

PART 1, GPU TIME. The demo's lit sphere (same shading) into an off-screen 1920x1080 target, in two views: `object` (the sphere stands in the frame) and `full` (the camera so close that it covers every pixel). Five ways to get the three maps, everything else equal:
`flat` no textures (the shading alone); `point` the maps decoded once at load into rgba8 textures, one texel read per map; `trilinear` the same textures with ordinary mip filtering, which is what a game does; `generic` the bundle decoded in the fragment shader with the loop-based network of render/tsncGpu.js; `packed` the same network with its sizes written into the shader and its weights packed as 4x4 matrices.
`point`, `generic` and `packed` read the SAME texel of the 2048 set at every pixel, so their pictures must agree: that is the control that they do the same work. Time is GPU timestamps around the render pass. A pass repeats the draw enough times to last about 50 ms (never more than 64), the result is divided by the count, and a doubling of the count is timed once to show that repeats are not free. Seven rounds with the ways interleaved, first round dropped, median of six. Reported per frame and per shaded pixel.
PART 2, THE LIVE SPHERE. The real page tsnc-demo.html, in a frame, given one bundle the way a person gives it: decode at 2048, draw the sphere to the visible canvas for 120 frames while it turns, then read a frame back. Measured: whether the device survives, the frame intervals, whether the picture is blank.

Expectations, written before any run: (1) `generic` costs what RESULT 9's decode pass cost per pixel, 13 ns (`low`) and 39 ns (`high`), so `full` at 1080p is about 27 and 81 ms a frame; (2) `packed` is 2 to 4 times faster than `generic` (a guess); (3) `trilinear` adds under 1 ms to `flat` in `full`; (4) so per-pixel decoding does not fit a 60 fps frame (16.7 ms) for a full screen at `high` either way, and at `low` only if `packed` does well; decode-at-load is the answer unless that is wrong; (5) `generic` and `packed` differ from `point` by at most 2 levels on at least 99.9% of pixels; (6) the live sphere keeps its device and runs at the display rate.
A miss on (5) or a lost device in part 2 is a FINDING and is recorded, not a failure of the job. If (5) misses, the time of that way is reported but not used for the answer.
Not in this study: filtering of a per-pixel decode (one decode per pixel, point sampled, so `packed` and `generic` are the cheapest honest form and look worse than `trilinear` when the texture is minified); 16-bit shader arithmetic (this adapter does not offer shader-f16) and cooperative vectors, both of which Intel's own shader can use, so this says nothing about Intel's best case; other GPUs; memory use; a real scene.

BUILT 2026-12-22, and run the same day: RESULT 12. render/tsncMaterial.js (the lit material and its five ways), tools/ship/tsncSphere.mjs with the command tools/ship/tsncSphereStudy.mjs, gates render/tsncMaterial-selfcheck.mjs and tools/ship/tsncSphere-selfcheck.mjs (28 sabotages of the study's gate and 7 of the material's; what each one turned red is in their headers). render/tsncGpu.js was cut into pieces so that `generic` runs the decoder's own text; its shader is byte-identical to before.
Settled while building, before any rig run, and not in the registration: part 2 has a browser launch of its own, so a live page that takes the browser down cannot lose the times; each view starts with 1.5 s of drawing, because an idle card runs its first passes at a low clock; a doubled pass outside 1.6 to 2.4 times the single one is a finding; and a run fails if the plain sphere's middle is not lit.
Found while building, all three on tsnc-demo.html and all fixed:
- THE SPHERE WAS DRAWN INSIDE OUT since 2026-12-20. Its triangles ran the wrong way, so with back faces culled the page showed the unlit inside of the far half, correctly textured and too dark. The offscreen check of 2026-12-20 (brain/TSNC_REVIEW.md) looked at that picture and did not notice. Decoded images, parity and every dB figure are untouched: they never went through the sphere. The mesh is now one function shared by the page and the study, and a gate row holds its winding.
- A Decode pressed before the GPU device had finished opening was told there was no device and ran in JavaScript (1 of the first 3 trials here).
- A white sliver at the poles (a zero-length direction, normalised).
And a correction: the live canvas losing its device in the test browser was the BROWSER FLAGS', not the page's. On one machine, the same page: the harness's plain flags lose it after 0 frames, tools/ship/presentArgs.mjs's flags draw all 20. The rig still has to say what a real GPU under the hardware flags does; a loss there would again have the flags as first suspect.
Seen here only on a software rasteriser, so no time from it counts: all three same-texel ways drew bit-identical pictures in all three activations.
The page's frames in a headless browser are paced at 60 a second by the browser itself, so expectation (6) can show "keeps up with 60", not a display's rate.

To run it (about three minutes; `tsnc-own-sets-low` and `-high` must still be in the runner's cache):
    node tools\ship\peerJobsCmd.mjs submit --id tsnc-sphere1 --study tsnc-sphere --gpu required --commit <full sha of the commit this note is in>
    node tools\ship\peerJobsCmd.mjs result --id tsnc-sphere1 --wait

## RESULT 12: DECODING INSIDE THE MATERIAL SHADER, AND THE LIVE SPHERE, tsnc-sphere1 (2026-12-22; Greener, GTX 1080; commit fff373d2; files committed unread at 43374215, in brain/tsnc_rig_sphere/)

`ok`, exit 0 on the first attempt, 4 bundles, 0 problems, 0 findings, hardware adapter, 56 s. Read once.
GPU time of one 1920x1080 frame, median of six, the two bundles of a preset averaged (the two decoding ways agree within 1%, the ones under a tenth of a millisecond within 10%):

| way | `low` object | `low` full | `high` object | `high` full |
|---|---|---|---|---|
| flat (no textures) | 0.038 ms | 0.087 ms | 0.038 ms | 0.087 ms |
| point (decoded at load, one texel) | 0.075 | 0.130 | 0.081 | 0.131 |
| trilinear (decoded at load, mips: what a game does) | 0.057 | 0.126 | 0.056 | 0.125 |
| generic (decoded per pixel, loops) | 23.0 | 51.3 | 59.2 | 135.2 |
| packed (decoded per pixel, sizes written in, 4x4 matrices) | 0.253 | 0.573 | 4.25 | 9.66 |

`object` covers 743,333 pixels, `full` all 2,073,600. Per covered pixel in `full`: generic 24.8 ns (`low`) and 65.2 ns (`high`); packed 0.28 and 4.66 ns.
THE LIVE SPHERE: the page kept its device on all four bundles, 120 of 120 frames each, median interval 16.7 ms, one interval of 133 to 150 ms in each run (where in the run is not recorded), picture not blank.

Expectations, scored. (1) generic at RESULT 9's 13 and 39 ns a pixel, 27 and 81 ms: NO, 1.9 and 1.7 times dearer. The same network text costs more in this fragment shader than in the decoder's own pass; why was not looked at. (2) packed 2 to 4 times faster than generic: NO, far more: 90 times at `low`, 14 times at `high`. (3) trilinear under 1 ms over flat: YES, 0.04 ms. (4) per-pixel decoding does not fit 16.7 ms at `high` either way, at `low` only if packed does well: HALF. At `low` packed takes 0.57 ms, 3% of the frame. At `high` it takes 9.7 ms, which does fit, contrary to what was written, but leaves 7 ms for everything else. (5) at most 2 levels from `point` on 99.9% of pixels: YES. Largest difference 1 everywhere except packed on `high proc__metal`, where at most 25 of two million pixels differ by more than 1 (3 at most). (6) the live sphere keeps its device and its rate: YES, at the 60 a second a headless browser paces.

IS THE 90 TIMES REAL? It was checked because it is so far from the guess. The packed picture is the `point` picture to one level, so the decode was done. Doubling the draws multiplied its time by 1.99 to 2.02, so the repeats were drawn and not skipped. And it is within the card's means: `low` is 592 multiply-adds a pixel, which in the 0.21 ns above `point` is about 60% of a GTX 1080's peak (post hoc arithmetic from the published clock and core count, not a measurement). `high` has 2.9 times the multiply-adds of `low` and costs 17 times as much, so something else sets its price; it also uses a different activation (SiLU, not ReLU), and the two were not separated.

WHAT THIS SAYS: on this GPU a material can read a `low` TSNC bundle directly, every pixel, every frame, for about half a millisecond at 1080p, with only the compressed bundle in GPU memory. That was not expected. For `high`, decode at load. And the slow part of our decoder was how the network was written, not the network: render/tsncGpu.js still has the slow form, and at load it takes 55 to 163 ms a 2048 set (RESULT 9). Whether the packed form speeds that up as much was not measured: backlog `tsnc-packed-decoder`.

What this does not say: anything about looks when the texture is smaller on screen than in the file. packed takes one point sample and no mips, so a distant surface will shimmer where `trilinear` does not, and filtering a neural texture costs several decodes a pixel. One GPU, one driver, one object and one material; a scene with overdraw pays per layer. Two sets per preset. Nothing about Intel's own shader, 16-bit arithmetic or cooperative vectors.

## REGISTERED BEFORE ANY CODE: THE PACKED NETWORK IN THE DECODER THAT FILLS TEXTURES AT LOAD, `tsnc-packed-decode` (2026-12-22)

Question: RESULT 12 found the packed form of the network 90 (`low`) and 14 (`high`) times faster than the loops inside a material shader. render/tsncGpu.js, which decodes a bundle once into ordinary textures, still runs the loops. What does the packed form save there, counting the time to compile its shader, and are the images the same?
Set: all 18 bundles of the `low` and `high` studies, the set of RESULTS 9 to 11.

TWO DECODERS, everything else equal (same latents, same full-screen pass, same three rgba8 targets): `loops`, the shader RESULTS 9 to 11 measured, byte for byte; `packed`, the same network with its sizes written into the shader and its weights as 4x4 matrices, the text render/tsncMaterial.js already uses.
A THIRD PASS, TIMED ONLY: `swapped`, the packed form with the other preset's activation (SiLU in `low`, ReLU in `high`). Its images are wrong and are not looked at. `high` cost 17 times `low` per pixel for 2.9 times the multiply-adds, and differs in both size and activation; this separates the two.

MEASURED, per bundle:
(a) IMAGES. `packed` against `loops` at 512, 1024 and 2048, every value of every image: largest difference, how many differ, how many by more than 1. Control: both against decodeCpu at 512, as in RESULT 9, so that two blank or two equally wrong images cannot pass.
(b) PASS TIME. GPU timestamps around the decode pass at 512, 1024 and 2048. A pass repeats the draw to last about 50 ms (at most 256 draws) and is divided by the count; seven rounds with the three interleaved, first dropped, median of six; one doubled pass as the control that repeats are not free.
(c) WALL TIME at 2048 as RESULT 9 took it (submit to queue drained, five timed after one dropped), `loops` and `packed` interleaved, so that `loops` can be held to RESULT 9.
(d) COMPILE TIME, cold: from shader text to finished pipeline, three times each, every time with a different unused constant in the text so that neither the browser's cache nor the driver's can answer. Then the first pass with that pipeline.

Expectations, written before any run: (1) `packed` at 2048, `low`: 0.9 to 1.5 ms of GPU time (RESULT 12's 0.21 ns a pixel times 4.2 million, plus writing three images). (2) `packed` at 2048, `high`: 11 to 20 ms (RESULT 12's per-pixel cost gives 19; the loops were 1.7 times cheaper in this pass than in the material, and if that carries over it is 11). (3) images within 1 level on at least 99.9% of the values of every image at every size, largest difference at most 3. (4) `swapped`: `high` with ReLU still costs more than half of `high` with SiLU, so its size sets its price and not its activation. LOW CONFIDENCE: counting operations says so, and counting operations already failed to explain the 17. (5) compiling `packed` takes longer than compiling `loops`, and under 300 ms (a guess). (6) `loops` reproduces RESULT 9's wall times at 2048, 54.6 and 162.9 ms, within 10%.

THE RULE, fixed now: `packed` becomes what decodeGpu does by default if (3) holds on all 18 bundles and its GPU time at 2048 is at most half of `loops`' at both presets. `loops` stays in the file as the reference either way. If (3) misses, where and by how much is reported and the default does not change until it is understood. Until the run is read the default stays `loops`.
WHAT A LOAD COSTS is then compile once per bundle SHAPE (two bundles with the same layer sizes, latent sizes, activation and output size have the same shader text) plus one pass per bundle; it is worked out for 1 and for 30 sets from (b) and (d).
A miss on (3) or (6) is a FINDING, not a failure of the job. A pass without a positive time, a GPU error, or images more than 16 levels from decodeCpu fails the bundle.
Not in this study: the mip chains filled after the decode, upload and parsing (RESULT 9 has those two); other GPUs; memory; loading while a game is drawing.

BUILT 2026-12-22, and run the same day: RESULT 13. render/tsncGpu.js holds both forms (NETS, decoderWgsl, makeDecoder, and decodeGpu's `net` option; the default is still `loops`), and the packed network moved there from render/tsncMaterial.js so that the decoder and the material share one copy. tools/ship/tsncPackedDecode.mjs with the command tools/ship/tsncPackedStudy.mjs; gate tools/ship/tsncPackedDecode-selfcheck.mjs (41 sabotages, in its header). The shaders of RESULTS 9 to 12 are byte-identical to before: checked by hash for `loops` and for all five material ways on four synthetic bundles at two sizes. [CORRECTED 2026-12-22: this said "four rig bundles". They were stand-ins written on the build box, of the rig bundles' sizes and names, with random weights and random blocks.]
Settled while building, before any rig run, and not in the registration: the queue is drained before each compile and each wall-time run, so that filling the mips of the decode before is not in them (RESULT 9 did not do this); the card is warmed for 1.5 s first; a doubled pass outside 1.6 to 2.4 times the single one is a finding, as in `tsnc-sphere`.
Seen here only on a software rasteriser, so no time from it counts: on two of those synthetic bundles, one of `low`'s shape and one of `high`'s, at 1024 and 2048, [CORRECTED 2026-12-22: this named `proc__metal`, the name the stand-in files carry; no real rig bundle has been on the build box. RESULT 13's images are from the 18 real ones.] `packed` differs from `loops` by one level on at most 185 of an image's 12.6 million values and by more on none.

To run it (about five minutes; `tsnc-own-sets-low` and `-high` must still be in the runner's cache):
    node tools\ship\peerJobsCmd.mjs submit --id tsnc-packed1 --study tsnc-packed-decode --gpu required --commit <full sha of the commit this note is in>
    node tools\ship\peerJobsCmd.mjs result --id tsnc-packed1 --wait

## RESULT 13: THE PACKED NETWORK IN THE LOAD-TIME DECODER, tsnc-packed1 (2026-12-22; Greener, GTX 1080; commit 1ff40607; files committed unread at 5c987099, in brain/tsnc_rig_packed/)

`ok`, exit 0 on the first attempt, 18 of 18 bundles, none resumed, 0 problems, hardware adapter, 5.4 minutes. Read once. Medians over the nine bundles of a preset, one 2048 set of three images unless it says otherwise:

| | `low` loops | `low` packed | `high` loops | `high` packed |
|---|---|---|---|---|
| decode pass, GPU time | 47.6 ms | 0.84 ms (56 times faster) | 173.8 ms | 10.3 ms (17 times) |
| per pixel | 11.4 ns | 0.20 ns | 41.4 ns | 2.46 ns |
| the same pass, packed, with the other activation | | 0.98 ms (SiLU) | | 9.44 ms (ReLU) |
| decodeGpu, submit to drained (wall) | 54.3 ms | 10.6 ms | 182.8 ms | 20.9 ms |
| shader compile, cold | 148 ms | 204 ms | 151 ms | 712 ms |
The ratios are the same at 512 and 1024 within 6%. Bundles of a preset agree within 4% on every pass time.

Expectations, scored. (1) `low` 0.9 to 1.5 ms: NO, just under it, 0.84. (2) `high` 11 to 20 ms: NO, just under it, 10.3. (3) images the same: YES, and by far more than asked: in all 162 comparisons (54 images at three sizes) the largest difference is 1, and at most 359 of 12.6 million values have it. Both forms are exactly as far from decodeCpu as each other. (4) size and not activation sets `high`'s price: YES. With ReLU `high` still costs 92% of what it costs with SiLU, and 11 times `low` per pixel for 2.9 times the multiply-adds. What about the size does that was not looked at. (5) `packed` compiles slower than `loops`: YES; under 300 ms: at `low` only. `high` takes 0.7 s. (6) `loops` within 10% of RESULT 9's wall time: `low` YES (54.3 against 54.6), `high` NO, 12% slower (182.8 against 162.9), on all nine bundles alike. Why is not known; the two forms were interleaved, so whatever it was, both had it.

THE RULE says ADOPT: images held on 18 of 18, and at most half the time at both presets. decodeGpu's default is `packed` from the commit after this one.

WHAT A LOAD COSTS, worked out as registered (one cold compile per shape, plus a GPU pass per set): 1 set, `low` 196 ms with loops and 205 packed; `high` 324 and 722. 30 sets, `low` 1.58 s and 0.23 s; `high` 5.37 s and 1.02 s. So THE RULE DID NOT WEIGH SOMETHING THAT MATTERS: for a page that loads ONE `high` bundle for the first time, `packed` is 0.4 s slower, because its shader takes 0.7 s to build. It is ahead from the second set at `low` and the fourth at `high`.
Post hoc: that sum uses GPU time, and a load also waits for the rest. On the wall `packed` takes 10.6 ms at `low`, not 0.84, so a set decodes 5 times faster (`low`) and 9 times faster (`high`) and not 56 and 17. The first pass after a cold compile, into textures that already existed, took 3.7 ms at `low`; so most of the remaining 10 looks like the making of three new 2048 textures, which no form of the network changes. With wall times the 30 sets are 1.78 s and 0.52 s at `low`, 5.63 s and 1.34 s at `high`.

What this does not say: one GPU, one driver, one browser. Whether a second visit pays the compile again (this run defeated every cache on purpose; browsers and drivers keep compiled shaders). Whether several bundles of one shape really compile once: worked out, not timed. Loading while a game draws. Why `high`'s size costs so much more than its arithmetic.

ADOPTED 2026-12-22, by the rule. decodeGpu and makeDecoder default to `packed`; `loops` stays as the reference. render/tsncGpu.js now keeps the pipelines it has built, per device and by their text, so that "compile once per shape" is what the code does and not only what the sum assumes. tsnc-demo.html says the compile time beside the decode time. The studies behind RESULTS 9 to 12 name `loops` themselves, so a rerun still measures what those results describe.

---

## REGISTERED 2026-12-22, before any code: `tsnc-rendered`, what the codecs do to a LIT PICTURE, judged by a perceptual metric

Every quality figure so far is PSNR (and some SSIM) of one map at a time. A viewer sees none of the maps: they see light on a surface, where a normal's error and an albedo's error meet. TSNC `high` ties BC1 on albedo and ARM and is 4 dB better on normals, `low` is 3 dB worse on two maps and level on the third; what either is worth in a picture is not known. Backlog `tsnc-vs-ktx2-measure`, its last quality item.

**The picture.** A flat square facing the camera, one pixel per texel, 2048 x 2048, orthographic, shaded by the formula of `render/tsncMaterial.js` (GGX, the same sky term, the same tone curve) written in JavaScript so that every machine draws the same picture. Two lights: high (55 degrees above the surface) and raking (15 degrees). The reference is the same picture from the source PNGs.

**The metric.** LDR-FLIP (Andersson and others 2020), mean over the picture, at its default 67 pixels per degree; 0 is the same, 1 the most different, lower is better. Ours will be written from the published method and must agree with NVIDIA's own `flip-evaluator` 1.7 to 0.001 on real pairs from this study before any of its numbers is used. PSNR of the picture is reported beside it.

**Sets and codecs.** The nine sets. Here (the files exist here): three BC1; BC1 + BC5 normal + BC1; three BC7; Basis ETC1S to BC1; Basis UASTC to BC1. TSNC `low` and `high`: the bundles are only on Greener, so those are decoded there by `render/tsncDecode.js` (no GPU, no browser needed; RESULT 10 puts it within 0.09 dB of the GPU decode) and rendered and scored by the same file. The report carries a hash of every source picture's pixels; a set whose hash differs between the machines is reported apart and not compared. Intel's own material (`test1`, `test2`, centre 2048 of the 4096) is scored here in full. Normals follow part 5: blue rebuilt for BC5 and Basis, kept for BC1, BC7 and TSNC.

**Expectations, written first.** (1) BC7 is best on every set. (2) TSNC `high` beats three BC1 on the mean of both lights in at least 7 of 9 sets, because normals carry the raking light. (3) TSNC `low` is worse than three BC1 on the photo sets' mean. (4) ETC1S is worse than three BC1 on at least 7 of 9 sets, and worse than TSNC `high` on all nine. (5) BC1 + BC5 + BC1 (8.39 MB) beats TSNC `high` (5.25 MB) on at least 5 of 9.

**What it decides.** If `high` is no worse than three BC1 on at least 7 of 9 sets and on at least 3 of the 4 photo sets, the summary may say that `high` replaces three BC1 textures at 0.83 of the bytes with no visible loss by this metric; otherwise it says it does not. If `low`'s mean FLIP is more than 1.25 times BC1's, the summary says `low` costs visible quality.

**What it will not say.** Nothing about surfaces seen small (mip 0 only), about motion, or about what a person would report; one flat patch, two lights, one viewing distance.

BUILT 2026-12-22, before any score was read (render/flip.mjs, tools/ship/tsncRendered.mjs, command tools/ship/tsncRenderedStudy.mjs, tools/ship/tsncSets/codec_maps.py for the BCn and Basis side; gates render/flip-selfcheck.mjs and tools/ship/tsncRendered-selfcheck.mjs). The metric: every pixel of ours is within 0.000007 of the map NVIDIA's flip-evaluator 1.7 makes, on six 800 x 512 pairs, two of them real codec pairs of this study. Its own MEAN is off by up to 0.0016 at that size, because it adds its map up in single precision, so its maps are the reference and its means are not. The picture: the real fragment shader of render/tsncMaterial.js, run in a browser on 4096 random texels under three lights, agrees with ours within one level.
Settled while building: the raking light comes from the left and a little below (200 degrees), the high one from the upper right (45).

To run it on Greener (about ten minutes, no GPU used; `tsnc-own-sets-low` and `-high` must still be in the runner's cache, and the nine sets in ~/.swek/tsnc/sets):
    node tools\ship\peerJobsCmd.mjs submit --id tsnc-rendered1 --study tsnc-rendered --gpu required --commit <full sha of the commit this note is in>
    node tools\ship\peerJobsCmd.mjs result --id tsnc-rendered1 --wait
(`--gpu required` only so that the job goes to the box that holds the bundles.)

### The half scored on the build box (2026-12-22; `brain/tsnc_rendered_here.json`, `brain/tsnc_rendered_intel.json`; no TSNC score on the nine sets exists yet)

Mean FLIP over the two lights, lower is better:

| set | BC1 x3 | BC1, BC5 normal, BC1 | BC7 x3 | ETC1S to BC1 | UASTC to BC1 |
|---|---|---|---|---|---|
| brick wall (photo) | 0.0630 | 0.0485 | 0.0264 | 0.0726 | 0.0476 |
| fabric (photo) | 0.0622 | 0.0538 | 0.0247 | 0.0666 | 0.0467 |
| rusty metal (photo) | 0.0525 | 0.0477 | 0.0189 | 0.0562 | 0.0355 |
| wood planks (photo) | 0.0477 | 0.0445 | 0.0156 | 0.0542 | 0.0314 |
| brick (procedural) | 0.0528 | 0.0434 | 0.0272 | 0.0558 | 0.0424 |
| cloth | 0.0479 | 0.0389 | 0.0232 | 0.0551 | 0.0378 |
| metal | 0.1060 | 0.0542 | 0.0376 | 0.1419 | 0.0803 |
| rock | 0.0505 | 0.0407 | 0.0271 | 0.0649 | 0.0442 |
| wood | 0.0681 | 0.0498 | 0.0307 | 0.0682 | 0.0470 |
| **mean** | 0.0612 | 0.0468 | 0.0257 | 0.0706 | 0.0459 |
| megabytes in memory | 6.29 | 8.39 | 12.58 | 6.29 | 6.29 |

So far: BC7 is best of these five on 9 of 9. ETC1S is worse than three BC1 on 9 of 9, though on the procedural wood by 0.00003, which is a tie.

Intel's own material (their 4096 images, centre 2048): BC7 0.0160, UASTC to BC1 0.0309, **`test2` 0.0351**, BC1 with a BC5 normal 0.0473, BC1 x3 0.0482, ETC1S 0.0510, **`test1` 0.0523**. The two bundles are the same size, within 0.5 dB of each other on every map, and a third apart here. The reason, looked for afterwards: at 67 pixels per degree FLIP blurs the noise of single texels away and what is left is colour that is wrong over an area. Averaged over 8 x 8 texels the albedo's error is 1.2 levels in `test2`, 1.7 in `test1`, 2.0 in this BC1 and 0.7 in UASTC's. PSNR of the picture ranks both bundles BELOW three BC1 (37.7 and 37.8 dB against 39.4 under the high light), so the two metrics disagree about `test2`.

Control: 117 of 135 map scores are the ones in part 5 of brain/TSNC_VS_BCN.md to 0.01 dB. The other 18 are the BC1 and BC7 normals, where part 5's script rebuilt blue and this study keeps it, as registered.

**ADDED BEFORE ANY TSNC SCORE ON THE NINE SETS WAS SEEN.** The registered rule compares `high` with BC1 from etcpak, a fast encoder. UASTC transcoded to BC1 is also three BC1 textures in memory and beats it on all nine sets (mean 0.0459 against 0.0612), so etcpak's BC1 is not the best BC1. The rule stands as written, and its answer will be reported with a second one beside it: on how many of the nine is `high` no worse than UASTC to BC1. If that is fewer than seven, the summary may not say `high` replaces BC1 without saying which BC1. My expectation: `high` is worse than UASTC to BC1 on most sets.

## REGISTERED 2026-12-22, before any code: `swek-texture-memory`, are our own pages short of texture memory at all

The summary has said from the start that this is unchecked and that it decides whether TSNC (or any texture codec) saves us anything. The tree's committed image files are 3.2 MB, which hints at the answer; what a page puts on the GPU is not its files, so it is counted.

**The count.** Every `*.html` at the engine root is opened in the build box's Chromium with the calls that create and fill textures (WebGL, WebGL2, WebGPU) wrapped before the page's own script runs. For each page, 6 seconds after load: live texture bytes and their peak, split by where the contents came from: an IMAGE (an image element, bitmap, canvas, video, or compressed blocks), DATA (an array the page computed or fetched), or NOTHING (render targets, depth, storage: the GPU writes them). Renderbuffers count as render targets. Requests that fail are listed, because a page whose assets are only on Keith's machine is undercounted here.

**The rule.** Only IMAGE textures can be stored as TSNC. A page is short of texture memory if they exceed 1 GB (an eighth of the GTX 1080's 8 GB); worth a second look above 256 MB. If no page reaches 256 MB, the summary says texture compression of any kind has nothing to save in this tree today, and TSNC stays a tested tool on the shelf.

**Expectations.** (1) No page reaches 256 MB of IMAGE textures. (2) No page reaches 64 MB. (3) On at least nine pages in ten that use textures at all, render targets and data outweigh images.

**What it will not say.** Nothing about files a person drops onto a page, about assets missing here, about pages after 6 seconds or after a click, or about a page that needs a server this box does not run.

BUILT AND RUN 2026-12-22 (tools/ship/textureMemory.mjs, command tools/ship/takeTextureMemory.mjs, gate tools/ship/textureMemory-selfcheck.mjs: textures of known size in WebGL2 and WebGPU are counted to the byte). RUN TWICE. The first run read only the top document of a page, so a page that draws in a frame showed nothing, and 4 pages did not answer; both were mended after its figures had been seen, and everything was run again. The figures below are the second run's. Its answer to the question is the first run's.

## RESULT 14: OUR PAGES' TEXTURE MEMORY, swek-texture-memory (2026-12-22; build box, Chromium on SwiftShader, 1280 x 720; brain/texture_memory.json, committed unread at d58de99a)

521 of 521 pages answered, 6 seconds after load. 167 made a WebGL or WebGPU context; 133 made any texture; **11 hold an image texture at all, and the most any page holds is 6.8 MB** (coin-pusher.html; then es-box3d-fly3d.html 5.5, aquarelle.html 2.7, terminal.html 1.3; the rest under 1). All 521 pages together hold 17.7 MB of image textures, 12.8 MB of computed data and 617 MB of render targets and other textures only the GPU writes. The largest page of any kind is sea-host.html at 112 MB, all of it render targets.

Expectations: (1) no page reaches 256 MB of image textures: YES. (2) none reaches 64 MB: YES, by nine times. (3) targets and data outweigh images on nine pages in ten: YES, 129 of 133.

THE RULE: no page is short of texture memory and none is worth a second look. **Texture compression of any kind has nothing to save in this tree today, and TSNC stays a tested tool on the shelf.** What our pages do spend memory on is render targets, which no texture codec can store.

What this does not say: nothing about a file dropped on a viewer page, about a page after a click, or about pages that need a server (197 pages had a request refused; nearly all are calls to the bridge). Four pages asked for picture or model files that are not in the repository (lineage, rtx-viewer, shipavatar, sleigh), so they are counted without them; on Keith's machine they may hold more. Render targets grow with the window: at 4K they would be about nine times these figures. If a scene with dozens of 2K material sets is ever built, this count should be run again before anything above it is quoted.

## RESULT 15: TSNC ON A LIT PICTURE, tsnc-rendered1 (2026-12-22; Greener; commit 78e490e5; 263 s; files committed unread at 76f7c7e2, in brain/tsnc_rig_rendered/)

All nine sets scored, no problems. Every source picture has the same hash on both machines, so all nine are compared with the build box's half (`brain/tsnc_rendered_here.json`). Mean FLIP over the two lights, lower is better:

| set | BC1 x3 | UASTC to BC1 | BC1, BC5 normal, BC1 | BC7 x3 | TSNC `low` | TSNC `high` |
|---|---|---|---|---|---|---|
| brick wall (photo) | 0.0630 | 0.0476 | 0.0485 | 0.0264 | 0.0810 | 0.0562 |
| fabric (photo) | 0.0622 | 0.0467 | 0.0538 | 0.0247 | 0.0940 | 0.0641 |
| rusty metal (photo) | 0.0525 | 0.0355 | 0.0477 | 0.0189 | 0.0570 | 0.0362 |
| wood planks (photo) | 0.0477 | 0.0314 | 0.0445 | 0.0156 | 0.0445 | 0.0322 |
| brick (procedural) | 0.0528 | 0.0424 | 0.0434 | 0.0272 | 0.0609 | 0.0331 |
| cloth | 0.0479 | 0.0378 | 0.0389 | 0.0232 | 0.0416 | 0.0302 |
| metal | 0.1060 | 0.0803 | 0.0542 | 0.0376 | 0.0864 | 0.0574 |
| rock | 0.0505 | 0.0442 | 0.0407 | 0.0271 | 0.0416 | 0.0326 |
| wood | 0.0681 | 0.0470 | 0.0498 | 0.0307 | 0.0505 | 0.0370 |
| **mean, all nine** | 0.0612 | 0.0459 | 0.0468 | 0.0257 | 0.0620 | 0.0421 |
| **mean, four photos** | 0.0564 | 0.0403 | 0.0486 | 0.0214 | 0.0691 | 0.0472 |
| megabytes in memory | 6.29 | 6.29 | 8.39 | 12.58 | 2.79 | 5.25 |

Expectations: (1) BC7 best on every set: YES, 9 of 9. (2) `high` beats three BC1 on at least 7 of 9: YES, 8 of 9 (not the fabric photo). The reason given, that normals carry the raking light, is NOT what shows: `high` is ahead by the same third under both lights (0.0438 against 0.0634 high, 0.0404 against 0.0590 raking). (3) `low` worse than BC1 on the photos' mean: YES, 0.0691 against 0.0564. (4) ETC1S worse than BC1 on at least 7 and worse than `high` on all: YES, 9 and 9. (5) BC1 with a BC5 normal beats `high` on at least 5 of 9: NO, on 3. The one added before these scores were seen, that `high` is worse than UASTC to BC1 on most sets: NO, on 4 of 9.

THE RULE, as registered: `high` is no worse than three BC1 on 8 of 9 sets and 3 of 4 photos, so the summary may say it replaces three BC1 textures at 0.83 of the bytes with no visible loss by this metric. THE SECOND ANSWER, added before the scores: against UASTC to BC1 it is no worse on 5 of 9, fewer than seven, so **the summary must say WHICH BC1: the fast encoder's (etcpak), not the best one.** `low`'s mean is 1.012 times BC1's, under 1.25, so the rule does not say `low` costs visible quality.

Looked for afterwards, not registered: the split is by kind of set. Against UASTC to BC1, `high` wins on all five procedural sets (0.72 to 0.80 of its score) and loses on all four photos (1.02, 1.03, 1.18 and 1.37 times it). `low`'s level mean hides the same split: 0.86 of BC1 on the procedural sets, 1.23 on the photos, 1.51 on the fabric. The photos are the better guide to real material, so for photographic sets `low` does cost something here, though the registered rule did not ask per kind.

Control: the maps scored are the earlier runs' maps. `high` agrees with RESULT 5 to 0.03 dB on all 27, `low` with the repeat (RESULT 8) to 0.01 dB on all 27. The `low` metal is therefore the repeat's, the one that came out 0.6 to 2 dB below the first run, so the first run's would have scored better.

What this does not say: mip 0 only, a flat patch, two lights, one viewing distance, nine sets, and a metric, not a person. The TSNC half is the JavaScript decode, not the GPU's (RESULT 10: within 0.09 dB). It changes nothing in RESULT 14: no page of ours is short of texture memory.
