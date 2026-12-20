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
