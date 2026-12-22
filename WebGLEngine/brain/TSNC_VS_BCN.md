# TSNC against plain block compression, measured on Intel's own images

Date: 2026-12-20 (part 1), 2026-12-21 (part 2, at the end). Backlog item: `tsnc-vs-ktx2-measure` (CLOSED 2026-12-22; what part 2 lists as owed has since been done, see its note).

## What was measured

Intel's three 4096x4096 reference images (`default_mat_0_ref_diff/norm/arm.bmp`, the same ones the bundle `test1.tsnc` was encoded from) were compressed by us into plain GPU block formats, decoded again, and compared to the originals. The same comparison was already made for the TSNC bundle (`render/tsncDecode.js`, JavaScript decode at 4096, PSNR over RGB against the same references).

Encoder: `etcpak` 0.9.15 (a fast encoder). Decoder: `texture2ddecoder`. The script is the 40 lines at the end of this note. PSNR is mean over all three channels of the 8-bit RGB image. For BC5 the normal's blue was rebuilt as sqrt(1-x^2-y^2). Sizes are whole mip chains to 1x1, computed from the block arithmetic (BC1 11,184,824 B, BC5 and BC7 22,369,648 B per image).

## Result

| set | bytes (MiB) | diff dB | norm dB | arm dB |
|---|---|---|---|---|
| TSNC bundle `test1.tsnc` | 27,963,545 (26.67) | 34.97 | 39.80 | 41.84 |
| BC1 for all three | 33,554,472 (32.00) | 36.08 | 41.53 | 41.30 |
| BC7 diff, BC5 norm, BC1 arm | 55,924,120 (53.33) | 48.58 | 50.20 | 41.30 |
| BC7 for all three | 67,108,944 (64.00) | 48.58 | 47.77 | 48.93 |

(Normal in the BC1 row scores 39.80 dB on the red and green channels alone; BC5 scores 48.50 dB on them.)

## What this says

- The bundle is 1.20x smaller than three BC1 textures and 2.0x smaller than BC7/BC5/BC1. It is not 4.8x to 18x smaller than anything we measured. Those figures are Intel's.
- At that smaller size it is not better. Three BC1 textures, 5.3 MiB larger, score higher on the diffuse (+1.1 dB) and the normal (+1.7 dB) and about 0.5 dB lower on ARM. On this one material, TSNC at this setting is a different point on the size/error curve, not a free saving.
- The BC7/BC5 rows buy 7 to 13 dB for twice the bytes. If error matters more than 20 MiB, plain BCn wins here.
- A fast encoder was used for BCn. A slower BC7 encoder would score higher, so the BCn rows are if anything understated.

## What this does not say

- One material, one bundle (`test1.tsnc`, 12-16-16-9 network). `test2.tsnc` has a larger network and decodes better at 1024 (30.87/43.82/43.04 against 30.46/43.59/42.36 box-filtered), but its 4096 PSNR was not measured here.
- Only mip 0 was compared. How the lower mips of each approach compare was not measured.
- PSNR is not what a viewer sees. No perceptual metric was used. [2026-12-22: one has been since, on a lit picture: RESULT 15 of brain/TSNC_RIG_RUNSHEET.md.]
- No KTX2, Basis Universal, UASTC or ETC1S was measured: no `toktx` or `basisu` is installed here. Those formats reduce the file on disk, not the memory the GPU holds, so they answer a different question. Not done.
- Decode cost was not measured. BCn is hardware texture sampling. TSNC runs the network per texel; the only GPU here is SwiftShader, whose timings mean nothing.
- Our own assets were not used. Whether our scenes are texture-bound at all is still unchecked.

## Script

```python
# python3 -I measure.py   (needs numpy, pillow, etcpak, texture2ddecoder)
import numpy as np
from PIL import Image
import etcpak as e, texture2ddecoder as t
N=4096; d="tsnc-data/"
def psnr(a,b): return 10*np.log10(65025/((a.astype(np.float64)-b)**2).mean())
def rgba(a):
    o=np.empty((N,N,4),np.uint8); o[...,:3]=a; o[...,3]=255; return o.tobytes()
ENC={"bc1":e.compress_bc1,"bc5":e.compress_bc5,"bc7":e.compress_bc7}
DEC={"bc1":t.decode_bc1,"bc5":t.decode_bc5,"bc7":t.decode_bc7}
for n in ["diff","norm","arm"]:
    a=np.array(Image.open(d+f"default_mat_0_ref_{n}.bmp").convert("RGB"))
    for k in ["bc1","bc7"]+(["bc5"] if n=="norm" else []):
        o=np.frombuffer(DEC[k](ENC[k](rgba(a),N,N),N,N),np.uint8).reshape(N,N,4)[...,[2,1,0]].copy()
        if k=="bc5":
            x=o[...,0]/127.5-1; y=o[...,1]/127.5-1
            o[...,2]=np.clip(np.round(np.sqrt(np.clip(1-x*x-y*y,0,1))*127.5+127.5),0,255)
        print(n,k,round(psnr(a,o),2))
```


# Part 2 (2026-12-21): the second bundle, mips, zstd supercompression, and Basis Universal

Keith, 2026-12-21: "do ... the tsnc-vs-ktx2-measure". Same three Intel reference images (the repository holds no PBR texture set of ours, so our own assets are still not measured). New in this part: `test2.tsnc` at 4096; PSNR at 4096, 1024 and 256 (box-filtered references) for both bundles and for plain BCn encoded from each mip; BCn data compressed with zstd level 19 per mip level (what KTX2 zstd supercompression does); and real Basis Universal output (ETC1S and UASTC LDR 4x4) from `basisu` v2.50.0 built from BinomialLLC/basis_universal commit c9891ef, transcoded to BC7 by its own `-unpack` and decoded to PNG. No `toktx` was installed or built; `basisu` writes the KTX2 files itself, so the KTX2 container is not what is being compared here, the codecs inside it are.

## Quality, PSNR in dB (R, G, B of the 8-bit image against the reference at that size)

| image | size | TSNC test1 | TSNC test2 | BC1 | BC7 (BC5 for norm) | ETC1S to BC7 | UASTC to BC7 |
|---|---|---|---|---|---|---|---|
| diff | 4096 | 34.97 | 35.02 | 36.08 | 48.58 | 33.48 | 47.21 |
| diff | 1024 | 30.46 | 30.87 | 32.88 | 46.13 | 29.25 | 40.06 |
| diff | 256 | 25.47 | 25.85 | 27.63 | 41.92 | 24.59 | 34.54 |
| norm | 4096 | 39.80 | 40.33 | 41.53 | 50.20 (BC5); 47.77 (BC7) | 41.02 | 51.57 |
| norm | 1024 | 43.59 | 43.82 | 42.87 | 50.42 (BC5); 50.56 (BC7) | 43.56 | 50.73 |
| norm | 256 | 49.53 | 48.87 | 43.31 | 50.69 (BC5); 53.46 (BC7) | 49.96 | 52.92 |
| arm | 4096 | 41.84 | 42.13 | 41.30 | 48.93 | 37.35 | 50.82 |
| arm | 1024 | 42.36 | 43.04 | 41.65 | 49.03 | 37.42 | 49.04 |
| arm | 256 | 40.70 | 41.86 | 41.66 | 47.87 | 37.34 | 48.71 |

Normals for BC5, ETC1S (`-normal_map`) and UASTC have blue rebuilt from red and green, as in part 1. Basis files were encoded with `-linear` (the PSNR is on raw 8-bit values). Lower rows of the two Basis columns are against my box-filtered references, while `basisu -mipmap` builds its own mips with a different filter, so those rows (above all UASTC diff, 47.21 falling to 40.06 at 1024) mix codec error with a filter difference; only the 4096 rows are clean.

## Bytes

| set | GPU-resident (all mips) | on disk, zstd 19 per mip | quality at 4096 (diff / norm / arm) |
|---|---|---|---|
| TSNC `test1.tsnc` | 27,963,545 (26.67 MiB) | 26,489,843 (25.26 MiB) as one file | 34.97 / 39.80 / 41.84 |
| TSNC `test2.tsnc` | 27,965,817 (26.67 MiB) | 26,818,591 (25.58 MiB) as one file | 35.02 / 40.33 / 42.13 |
| BC1 x3 | 33,554,424 (32.00 MiB) | 20,035,927 (19.11 MiB) | 36.08 / 41.53 / 41.30 |
| BC7, BC5, BC1 | 55,924,040 (53.33 MiB) | 42,092,793 (40.14 MiB) | 48.58 / 50.20 / 41.30 |
| BC7 x3 | 67,108,848 (64.00 MiB) | 43,576,896 (41.56 MiB) | 48.58 / 47.77 / 48.93 |
| Basis ETC1S (default `-q 128`), file as written | 3,716,400 on disk (3.54 MiB); transcoded to BC7 it is 64 MiB resident | same file | 33.48 / 41.02 / 37.35 |
| Basis ETC1S `-q 255` | 5,557,302 on disk (5.30 MiB) | same file | 34.48 / 41.08 / 37.71 |
| Basis UASTC LDR 4x4 (default effort) | 51,084,003 on disk (48.72 MiB); 64 MiB resident as BC7 | same file | 47.21 / 51.57 / 50.82 |

(The BCn chains here run to the 4x4 level; part 1's 11,184,824 bytes ran to 1x1, a difference of 16 bytes per image. zstd on BCn data is an estimate of KTX2 zstd supercompression, not a KTX2 file.)

## What this says

- **The second bundle is a little better, not different in kind.** `test2.tsnc` is 2,272 bytes larger and 0.05, 0.53 and 0.29 dB better at 4096. Three BC1 textures still score higher on the diffuse (36.08 against 35.02) and the normal (41.53 against 40.33), and TSNC is ahead on ARM (42.13 against 41.30) as before.
- **Mips do not change the picture.** TSNC trails BC1 on the diffuse by 1.1 dB at 4096, 2.4 at 1024 and 2.2 at 256. On the normal the order flips below 4096: TSNC reaches 43.6 and 49.5 dB at 1024 and 256 against BC1's 42.9 and 43.3, close to BC5 (50.4 and 50.7).
- **The disc and the memory answer different questions.** In GPU memory, TSNC is 26.67 MiB against 32.00 MiB for three BC1 (1.20x) and 64 MiB for BC7 (2.4x), at lower quality than both BCn sets. On disk and over the wire, ETC1S is 3.54 MiB (7.1x smaller than TSNC's 25.26 MiB zstd) at 1.5 dB lower diffuse, 1.2 dB higher normal and 4.5 dB lower ARM, and zstd'd BC1 is 19.11 MiB. TSNC's latents do not compress: zstd takes 5.3 percent off the file.
- **If the aim is a small download, Basis ETC1S is the stronger tool on this evidence; if it is a small resident set, TSNC is 1.2x under BC1 and about 2.4x under BC7, at a cost of 1 to 2 dB on the diffuse and normal at full size.** Nothing here shows TSNC beating a Basis ETC1S file transcoded to BC1 on resident bytes and quality together, because that case (ETC1S to BC1, 32 MiB resident) was not decoded: only the BC7 transcode was.

## What this does not say (still owed)

[2026-12-22: owed when part 2 was written; since done: parts 3 to 5 here, and RESULTS 3 to 8, 12, 13 and 15 of brain/TSNC_RIG_RUNSHEET.md. Not done, and nothing waits on them: ETC2, and a run of `toktx` itself.]

- Our own assets: the repository contains no albedo/normal/ARM set, so nothing of ours was measured. This needs textures from Keith.
- Decode cost on a real GPU (TSNC runs the network per texel; BCn is hardware sampling). Only the rig can time this.
- ETC1S and UASTC transcoded to BC1, ASTC or ETC2; only BC7 was decoded. `toktx` itself was not run; the encoder was `basisu`.
- PSNR only, one material, Intel's own images, `etcpak`'s fast BC7 encoder (a slower one would score higher).
- Basis lower-mip rows are not comparable (different mip filter, above).

## Scripts

`measure2.py` (BCn and zstd; `python3 -I measure2.py`, needs numpy, pillow, etcpak, texture2ddecoder, zstandard):

```python
# python3 -I measure2.py   (needs numpy, pillow, etcpak, texture2ddecoder, zstandard)
import json, numpy as np
from PIL import Image
import etcpak as e, texture2ddecoder as t, zstandard as z
d = "tsnc-data/"
ENC = {"bc1": e.compress_bc1, "bc5": e.compress_bc5, "bc7": e.compress_bc7}
DEC = {"bc1": t.decode_bc1, "bc5": t.decode_bc5, "bc7": t.decode_bc7}
cz = z.ZstdCompressor(level=19)
def psnr(a, b): return 10 * np.log10(65025 / ((a.astype(np.float64) - b) ** 2).mean())
def rgba(a, n):
    o = np.empty((n, n, 4), np.uint8); o[..., :3] = a; o[..., 3] = 255; return o.tobytes()
def down(a): n = a.shape[0] // 2; return np.round(a.reshape(n, 2, n, 2, 3).astype(np.float64).mean(axis=(1, 3))).astype(np.uint8)
out = {}
for name, fmts in [("diff", ["bc1", "bc7"]), ("norm", ["bc1", "bc5", "bc7"]), ("arm", ["bc1", "bc7"])]:
    a = np.array(Image.open(d + f"default_mat_0_ref_{name}.bmp").convert("RGB"))
    levels = []
    while a.shape[0] >= 4: levels.append(a); a = down(a)
    for k in fmts:
        tot = 0; ztot = 0; ps = {}
        for L in levels:
            n = L.shape[0]; blob = ENC[k](rgba(L, n), n, n); tot += len(blob); ztot += len(cz.compress(blob))
            if n in (4096, 1024, 256):
                o = np.frombuffer(DEC[k](blob, n, n), np.uint8).reshape(n, n, 4)[..., [2, 1, 0]].copy()
                if k == "bc5":
                    x = o[..., 0] / 127.5 - 1; y = o[..., 1] / 127.5 - 1
                    o[..., 2] = np.clip(np.round(np.sqrt(np.clip(1 - x * x - y * y, 0, 1)) * 127.5 + 127.5), 0, 255)
                ps[n] = round(float(psnr(L, o)), 2)
                if n == 4096: m0 = len(blob); z0 = len(cz.compress(blob))
        out[f"{name}/{k}"] = {"psnr": ps, "mip0": m0, "mip0_zstd": z0, "chain": tot, "chain_zstd": ztot}
        print(name, k, out[f"{name}/{k}"], flush=True)
json.dump(out, open("measure2.json", "w"))
tb = {}
for b in ["test1", "test2"]:
    raw = open(d + b + ".tsnc", "rb").read(); tb[b] = {"bytes": len(raw), "zstd19": len(cz.compress(raw))}; print(b, tb[b], flush=True)
json.dump(tb, open("tsncfile.json", "w"))
```

TSNC decode PSNR at 4096, 1024 and 256 (`node tsncall.mjs`, with `render/tsncDecode.js` and the Intel data under `tsnc-data/`):

```js
import fs from "node:fs";
import * as T from "/home/user/SweK_Engine/WebGLEngine/render/tsncDecode.js";
const d = "/tmp/claude-0/s/572412928127/scratchpad/tsnc-data/", names = ["diff", "norm", "arm"];
const box = (src, W, N) => { const f = W / N, out = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const s = [0, 0, 0]; for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) { const p = ((y * f + j) * W + x * f + i) * 4; s[0] += src[p]; s[1] += src[p + 1]; s[2] += src[p + 2]; } const q = (y * N + x) * 4; out[q] = Math.round(s[0] / (f * f)); out[q + 1] = Math.round(s[1] / (f * f)); out[q + 2] = Math.round(s[2] / (f * f)); out[q + 3] = 255; } return out; };
const bms = names.map((n) => T.parseBmp(fs.readFileSync(d + `default_mat_0_ref_${n}.bmp`)));
const res = {};
for (const bundle of ["test1", "test2"]) {
  const b = T.parseTsnc(fs.readFileSync(d + bundle + ".tsnc"));
  for (const N of [4096, 1024, 256]) {
    const t = Date.now(), imgs = T.decodeCpu(b, N);
    res[`${bundle}@${N}`] = imgs.map((im, k) => +T.psnrRgb(im, N === 4096 ? bms[k].rgba : box(bms[k].rgba, 4096, N)).toFixed(2));
    console.log(bundle, N, JSON.stringify(res[`${bundle}@${N}`]), Date.now() - t, "ms");
  }
}
fs.writeFileSync("tsncall.json", JSON.stringify(res));
```

Basis, with the images saved as PNG: `basisu -etc1s -linear [-normal_map] -mipmap -ktx2 -output_file X_etc1s.ktx2 X.png` (the same with `-etc1s -q 255` and with `-uastc`), then `basisu -unpack -no_ktx X.ktx2` and the `_unpacked_rgb_BC7_RGBA_level_{0,2,4}` PNGs compared against the box-filtered references. `basisu` was built with `cmake -DCMAKE_BUILD_TYPE=Release -DBASISU_ZSTD=ON` from commit c9891ef.

# Part 3 (2026-12-21): the Basis files transcoded to BC1 and ASTC 4x4, and SSIM beside PSNR

Backlog `basis-etc1s-bc1-transcode-measure`. Same images and the same three Basis files per image as part 2 (`basisu` v2.50.0, `-linear`, ETC1S `-q 128` and `-q 255`, UASTC LDR 4x4 default). New: `basisu -unpack` also writes BC1 and ASTC 4x4 transcodes, which were decoded (BC1 is 8 bytes per 4x4 block, ASTC 4x4 and BC7 16); and SSIM (scikit-image, luma of the 8-bit RGB, data range 255) was computed for every row. The BC7 rows reproduce part 2's PSNR to the printed digit (TSNC normal at 1024 and 256 differs by 0.04 and 0.26 dB from part 2's table, (the cause was not traced; part 3 reads the decoder's 8-bit output from dumped files and scores it in Python). Full data, all three sizes, PSNR and SSIM: `brain/TSNC_VS_BCN_part3.json`.

## At 4096: PSNR dB / SSIM

| set | resident (three images) | diff | norm | arm |
|---|---|---|---|---|
| TSNC `test2.tsnc` | 26.67 MiB | 35.02 / 0.9533 | 40.33 / 0.9482 | 42.13 / 0.9717 |
| BC1 (etcpak fast, direct) | 32.00 MiB | 36.08 / 0.9724 | 41.53 / 0.9752 | 41.30 / 0.9814 |
| Basis ETC1S to BC1 (file 3.54 MiB) | 32.00 MiB | 33.29 / 0.8938 | 41.08 / 0.9610 | 36.92 / 0.9374 |
| Basis ETC1S `-q 255` to BC1 (5.30 MiB) | 32.00 MiB | 34.39 / 0.9217 | 41.14 / 0.9618 | 37.10 / 0.9509 |
| Basis UASTC to BC1 (file 48.72 MiB) | 32.00 MiB | 38.93 / 0.9786 | 43.80 / 0.9783 | 45.20 / 0.9840 |
| Basis ETC1S to ASTC 4x4 | 64.00 MiB | 33.40 / 0.8951 | 41.16 / 0.9618 | 37.31 / 0.9435 |
| Basis UASTC to ASTC 4x4 | 64.00 MiB | 47.97 / 0.9973 | 51.88 / 0.9962 | 52.71 / 0.9970 |
| Basis UASTC to BC7 (part 2) | 64.00 MiB | 47.21 / 0.9967 | 51.57 / 0.9959 | 50.82 / 0.9963 |

(Normals for the Basis rows have blue rebuilt from red and green, as in part 2. ASTC 4x4 is 16 bytes per block, like BC7.)

## What this says

- **Resident bytes, BC1 against TSNC.** Transcoded to BC1 (32.00 MiB resident, 1.20x TSNC's 26.67), UASTC beats TSNC on all three images by 3.9, 3.5 and 3.1 dB at 4096 and on SSIM (0.9786 against 0.9533, 0.9783 against 0.9482, 0.9840 against 0.9717). It does so from a 48.72 MiB file, so it buys quality and resident bytes together at the cost of the download. Even the fast direct BC1 beats TSNC's SSIM on all three images.
- **The small file loses on the diffuse and ARM.** ETC1S transcoded to BC1 (3.54 MiB on disk) is 1.7 dB and 5.2 dB below TSNC on the diffuse and ARM at 4096 and well below it on SSIM (0.894 against 0.953 on the diffuse, 0.937 against 0.972 on ARM); it is 0.75 dB above TSNC on the normal. `-q 255` closes about 1 dB of the diffuse gap for 1.76 MiB more.
- **SSIM and PSNR agree on the order of every row but one.** On ARM, PSNR puts TSNC above the direct BC1 (42.13 against 41.30 dB, as parts 1 and 2 said) and SSIM puts it below (0.9717 against 0.9814). So "TSNC is ahead on ARM" holds on PSNR only. On the normal the SSIM gap to direct BC1 is large (0.9482 against 0.9752) next to a 1.2 dB PSNR gap.
- **At lower sizes** (in the JSON) the BC1 transcode of UASTC stays above TSNC on the diffuse and ARM at 1024 and 256 and on the normal at 1024 but not 256 (47.61 dB against TSNC test1 49.27); the ETC1S rows at lower sizes are against box-filtered references while `basisu` filters its own mips, as noted in part 2.

## What this does not say

- The question of our own assets and real-GPU decode cost is unchanged from part 2: the repository has no PBR texture set, and only the rig can time the TSNC network against hardware BCn sampling.
- Resident bytes are the three images' BC1 data with mips; a game that streams or drops mips changes the arithmetic for both sides.
- The UASTC file is 48.72 MiB because of its 16-byte blocks and zstd on top of them; a smaller UASTC setting or an RDO setting (`-uastc_rdo_l`) was not flown, and it may close some of the download gap at some quality cost. Not measured.
- One material, Intel's images, PSNR and SSIM on luma only.

## Scripts

`measure3.py` (reads the `tsncdump.mjs` output, `basisu -unpack -no_ktx` PNGs kept for BC7, BC1 and ASTC 4x4 at levels 0, 2 and 4, and rebuilds the BCn rows). The BCn and Basis commands are those of part 2; `tsncdump.mjs` is part 2's `tsncall.mjs` with the decoded RGB written to files instead of scored.

```python
# python3 -I measure3.py   (needs numpy, pillow, scikit-image, etcpak, texture2ddecoder; tsncdump.mjs and the basisu unpack step run first)
import json, os, numpy as np
from PIL import Image
from skimage.metrics import structural_similarity as ssim
import etcpak as e, texture2ddecoder as t
S = "/tmp/claude-0/s/572412928127/scratchpad/"
def psnr(a, b): return 10 * np.log10(65025 / ((a.astype(np.float64) - b) ** 2).mean())
def luma(a): return (a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114)
def ss(a, b): return ssim(luma(a.astype(np.float64)), luma(b.astype(np.float64)), data_range=255)
def down(a): n = a.shape[0] // 2; return np.round(a.reshape(n, 2, n, 2, 3).astype(np.float64).mean(axis=(1, 3))).astype(np.uint8)
def rebuild(o):
    o = o.copy(); x = o[..., 0] / 127.5 - 1; y = o[..., 1] / 127.5 - 1
    o[..., 2] = np.clip(np.round(np.sqrt(np.clip(1 - x * x - y * y, 0, 1)) * 127.5 + 127.5), 0, 255); return o
def rgba(a, n):
    o = np.empty((n, n, 4), np.uint8); o[..., :3] = a; o[..., 3] = 255; return o.tobytes()
res = {}
for n in ["diff", "norm", "arm"]:
    a = np.array(Image.open(S + f"tsnc-data/default_mat_0_ref_{n}.bmp").convert("RGB")); refs = {4096: a}
    for px in (2048, 1024, 512, 256): a = down(a); refs[px] = a
    def rec(key, px, o):
        if n == "norm" and key.split("/")[0] in ("bc5", "basis"): o = rebuild(o)
        res.setdefault(n, {}).setdefault(key, {})[px] = [round(float(psnr(refs[px], o)), 2), round(float(ss(refs[px], o)), 4)]
    for px in (4096, 1024, 256):
        for b in ("test1", "test2"):
            o = np.frombuffer(open(S + f"tsncout/{b}_{n}_{px}.rgb", "rb").read(), np.uint8).reshape(px, px, 3); rec(f"tsnc/{b}", px, o)
        for k, enc, dec in [("bc1", e.compress_bc1, t.decode_bc1), ("bc7", e.compress_bc7, t.decode_bc7)] + ([("bc5", e.compress_bc5, t.decode_bc5)] if n == "norm" else []):
            o = np.frombuffer(dec(enc(rgba(refs[px], px), px, px), px, px), np.uint8).reshape(px, px, 4)[..., [2, 1, 0]].copy(); rec(f"{k}/direct", px, o)
        for kind in ("etc1s", "etc1sq", "uastc"):
            for fmt, nm in (("BC7_RGBA", "bc7"), ("BC1_RGB", "bc1"), ("ASTC_LDR_4X4_RGBA", "astc4x4")):
                lv = {4096: 0, 1024: 2, 256: 4}[px]
                o = np.array(Image.open(f"u/{n}_{kind}_unpacked_rgb_{fmt}_level_{lv}_face_0_layer_0000.png").convert("RGB")); rec(f"basis/{kind}->{nm}", px, o)
    print(n, "done", flush=True)
json.dump(res, open("measure3.json", "w"))
```

# Part 4 (2026-12-21): UASTC with RDO and lower effort, file size against quality

Backlog `basis-uastc-rdo-size-measure`. Same three Intel images, `basisu` v2.50.0 (c9891ef), `-uastc -linear [-normal_map] -mipmap -ktx2`, so every file is a KTX2 with Zstandard at the tool's default level 6 unless noted. Configurations: default effort (`-uastc_level 2`); default plus `-ktx2_zstandard_level 19`; `-uastc_level 0`; and `-uastc_rdo_l` 0.5, 1, 2, 4 and 8 (RDO dictionary and smooth-block options left at their defaults). Each file was unpacked by `basisu -unpack` to BC1 and BC7 at mip 0 (4096) and scored against the reference, PSNR in dB / SSIM on luma as in part 3. Normals have blue rebuilt. Full data: `brain/TSNC_VS_BCN_part4.json`.

## Result, three images together

| configuration | file, three images | UASTC to BC1: diff | norm | arm | UASTC to BC7 PSNR: diff / norm / arm |
|---|---|---|---|---|---|
| default (level 2) | 51,084,003 B (48.72 MiB) | 38.93 / 0.9786 | 43.80 / 0.9783 | 45.20 / 0.9840 | 47.21 / 51.57 / 50.82 |
| default, zstd level 19 | 47,852,338 (45.64 MiB) | same as default | same | same | same |
| `-uastc_level 0` | 48,955,150 (46.69 MiB) | 38.92 / 0.9786 | 44.10 / 0.9835 | 45.38 / 0.9855 | 44.86 / 47.31 / 47.12 |
| RDO `-uastc_rdo_l 0.5` | 37,910,265 (36.15 MiB) | 38.78 / 0.9766 | 43.00 / 0.9728 | 43.72 / 0.9723 | 46.13 / 46.70 / 46.54 |
| RDO 1 | 33,715,371 (32.15 MiB) | 38.43 / 0.9715 | 42.44 / 0.9684 | 42.97 / 0.9659 | 44.22 / 44.82 / 44.89 |
| RDO 2 | 29,925,801 (28.54 MiB) | 37.42 / 0.9547 | 41.77 / 0.9629 | 42.07 / 0.9587 | 40.94 / 43.16 / 43.18 |
| RDO 4 | 26,783,105 (25.54 MiB) | 35.75 / 0.9204 | 40.95 / 0.9555 | 40.99 / 0.9500 | 37.54 / 41.71 / 41.44 |
| RDO 8 | 25,320,924 (24.15 MiB) | 34.33 / 0.8905 | 40.17 / 0.9475 | 39.91 / 0.9406 | 35.36 / 40.59 / 39.98 |
| for comparison: TSNC `test2.tsnc` | 27,965,817 (26.67 MiB); 26,818,591 (25.58 MiB) under zstd 19 | 35.02 / 0.9533 | 40.33 / 0.9482 | 42.13 / 0.9717 | n/a |
| ETC1S `-q 128` (part 2) | 3,716,400 (3.54 MiB) | 33.29 / 0.8938 | 41.08 / 0.9610 | 36.92 / 0.9374 | 33.48 / 41.02 / 37.35 |

(Resident bytes are not what this table is about: the BC1 transcode is 32.00 MiB resident for three images, TSNC 26.67, BC7 64.00.)

## What this says

- **RDO buys the file down and takes the quality margin with it.** From the default 48.72 MiB to RDO 4's 25.54 MiB (47 percent smaller) the BC1 transcode falls 3.2 dB on the diffuse, 2.9 on the normal and 4.2 on ARM, and the diffuse's SSIM falls from 0.979 to 0.920.
- **At TSNC's file size the two are level on PSNR and not on SSIM.** RDO 4 (25.54 MiB) against TSNC (25.58 MiB under zstd 19, or 26.67 MiB as shipped): the BC1 transcode is +0.7 dB on the diffuse, +0.6 on the normal and -1.1 on ARM, while SSIM is below TSNC's on the diffuse (0.920 against 0.953) and ARM (0.950 against 0.972) and above it on the normal (0.956 against 0.948). RDO 2 (28.54 MiB, about 1.07 times TSNC's shipped file) is ahead on the diffuse (+2.4 dB) and normal (+1.4 dB) and level on ARM (-0.06 dB).
- **The BC1 transcode barely cares about encoder effort and the BC7 transcode does.** `-uastc_level 0` matches the default for BC1 (38.92 against 38.93 on the diffuse, 44.10 against 43.80 on the normal, 45.38 against 45.20 on ARM), while its BC7 transcode is 2.4 to 4.3 dB lower.
- **`-ktx2_zstandard_level 19` is a free 6.3 percent** (48.72 to 45.64 MiB) with no quality change: the same UASTC data, recompressed.
- **Where the diffuse sits.** The three images do not shrink alike: the diffuse file stays 11.8 to 18.7 MB while the normal and ARM fall to about 6.6 to 7.3 MB each at RDO 4 and 8. A set whose diffuse is the large image gains less from RDO than its total suggests.
- **What it means for TSNC.** On this one material TSNC's file size is reproducible by UASTC with RDO at about 4 and the two trade 1 dB each way; the resident-byte advantage is TSNC's (26.67 against 32.00 MiB for BC1, 64.00 for BC7). What would still separate them is TSNC's per-texel network cost against hardware sampling, and its D3D12-only encoder (from the review, not measured here); file size does not.

## What this does not say

- One material, Intel's images; PSNR and SSIM on luma only; no perceptual study.
- RDO's other options (`-uastc_rdo_d`, `-uastc_rdo_b`, `-uastc_rdo_s`) were not varied, nor was `-uastc_level` above 2 (levels 3 and 4 are slow and were not flown).
- Encode time was not controlled (the machine was running other jobs): the diffuse took 41 s at the default and 111 s at RDO 1 in this run, which proves nothing about the tool's speed.
- Our own assets and real-GPU decode cost remain owed, as in parts 2 and 3.

## Script

`rdo.sh` (basisu encodes and unpacks) and `rdo_score.py` (the same scoring functions as `measure3.py`, reading the BC7 and BC1 level-0 PNGs of each configuration); the `basisu` command line of each row is above, the rest as in part 2.

---

# Part 5 (2026-12-21): nine texture sets of our own making, BCn and Basis only

Backlog `tsnc-own-texture-sets` (Keith, 2026-12-21: "Start texture sets"). The repository has no PBR set, so two kinds were assembled in the sandbox, each at 2048x2048, each as three maps (albedo, tangent-space normal, ARM = AO/roughness/metal):

* **Four photo-scan sets, CC0 (Poly Haven)**, 2K PNG, fetched through `api.polyhaven.com/files/<id>`: `wood_planks_grey`, `brick_wall_005`, `rusty_metal_02` and `fabric_pattern_07` (its albedo is the file `col_1`; the set has no `Diffuse`). Normals are the OpenGL `nor_gl` maps. The sets' licence is CC0; nothing from them is committed (about 150 MB of PNG).
* **Five procedural sets** (script below): `wood`, `brick`, `rock`, `metal` (brushed, scratched, with rust patches and a metal mask) and `cloth` (a plain weave). Tileable (periodic FFT noise), normal from the same height field, ARM from the same masks.

**A bug found and fixed before anything was reported.** My first procedural normals had a mean tilt of 68 to 83 degrees from vertical (the photo sets: 20.2, 10.2, 7.9 and 6.4), which made BC1 reach 12 dB on them. The generator now bisects the normal strength per set to a mean tilt of 11.0 degrees (the photo mean) and all procedural rows below are from the fixed sets (all procedural files were re-encoded and re-scored). The figures from the first run are discarded.

Each map was compressed (mip 0 only, no mip chain, so sizes are mip 0 sizes) by `etcpak` BC1, BC7 and (normals) BC5, and by `basisu` v2.50.0 (`-linear [-normal_map] -ktx2`) as ETC1S (default), UASTC (default) and UASTC with `-uastc_rdo_l 4`, then unpacked to BC1 and BC7 and scored against the source: PSNR in dB over the three channels, SSIM on luma, and for normals the mean angular error (blue rebuilt for BC5 and the Basis normals as in part 1). [CORRECTED 2026-12-22: `score.py` rebuilds blue for EVERY codec's normal, BC1 and BC7 too. Scored with the blue they store, BC1 normals come out -0.4 to +0.5 dB from the table and BC7 normals -0.6 to +0.8, level on average. TSNC's normals on the rig were scored as decoded.] **TSNC itself was NOT run on any of these**: its encoder is D3D12 only and the sets are not yet on the rig. So this part says nothing new about TSNC's quality; it tests whether the BCn and Basis findings of parts 2 to 4, made on one Intel material, hold on others. Full per-set data: `brain/TSNC_VS_BCN_part5.json`.

## Result: mean over the sets, PSNR dB / SSIM / MiB at 2048 (BCn sizes are fixed by the format; zstd 19 of the BCn blob in the JSON)

| | photo diff | photo norm (angle) | photo ARM | proc diff | proc norm (angle) | proc ARM |
|---|---|---|---|---|---|---|
| BC1 (2.00 MiB) | 34.79 / .970 | 33.15 / .943 (4.01) | 36.16 / .943 | 39.17 / .979 | 26.92 / .908 (7.18) | 38.35 / .961 |
| BC7 (4.00) | 45.07 / .998 | 39.73 / .990 (1.69) | 48.10 / .996 | 51.87 / .999 | 32.21 / .978 (3.55) | 45.87 / .994 |
| BC5 (4.00, normals) | | 42.99 / .995 (1.01) | | | 39.72 / .991 (1.63) | |
| ETC1S to BC1 | 32.14 / .908 (0.51) | 32.59 / .909 (4.33) (0.50) | 31.37 / .879 (0.27) | 38.25 / .945 (0.34) | 26.37 / .826 (7.95) (0.52) | 34.31 / .897 (0.30) |
| UASTC to BC1 | 36.70 / .975 (3.86) | 36.19 / .937 (2.78) (3.51) | 40.80 / .978 (3.23) | 42.22 / .985 (2.82) | 29.06 / .842 (5.55) (3.61) | 41.85 / .969 (2.97) |
| UASTC RDO 4 to BC1 | 32.94 / .926 (2.82) | 34.17 / .903 (3.50) (2.26) | 34.62 / .920 (1.66) | 38.12 / .926 (1.43) | 27.62 / .772 (6.68) (3.06) | 37.27 / .907 (1.56) |
| UASTC to BC7 | 44.00 / .997 (3.86) | 41.48 / .987 (1.38) (3.51) | 47.94 / .995 (3.23) | 50.21 / .998 (2.82) | 36.29 / .975 (2.52) (3.61) | 48.16 / .994 (2.97) |

(Basis cells: PSNR / SSIM, then in brackets the normals' mean angular error where there is one, then the KTX2 file size in MiB.)

## What this says

* **The direction of part 3 replicates on four photo materials; the size of it varies by material.** UASTC transcoded to BC1 beats BC1 encoded straight from the source on every photo map: by 1.4 to 2.4 dB on the albedo, 2.7 to 3.3 on the normal, and 2.0 to 9.8 on the ARM (`fabric_pattern_07`'s ARM is the outlier: BC1 29.4 dB, UASTC to BC1 39.2). It does so from a 3.2 to 3.9 MiB file, not a 2 MiB one.
* **ETC1S to BC1 loses on every photo albedo (1.7 to 3.3 dB) and, apart from the cloth, on every ARM (6.0 to 6.5 dB lost on brick, rusty metal and wood; 0.5 on the cloth)**, from 0.27 to 0.51 MiB files; on the normal it is level with BC1 (minus 1.5 to plus 0.2 dB). Part 2's "ETC1S is the small-download tool" holds here for albedo and normal and weakens on the ARM, where its error is the largest of anything measured.
* **UASTC with RDO 4 is not a free size cut.** On the four photo sets (means) it saves 27 percent of the albedo file against default UASTC, 36 percent of the normal's and 49 percent of the ARM's, and costs 3.8 dB on the albedo, 2.0 on the normal and 6.2 on the ARM to BC1.
* **The two kinds disagree, in the direction that was predicted.** Procedural albedo scores 4.4 dB higher than photo under BC1 (39.17 against 34.79) and 6.8 higher under BC7 (51.87 against 45.07); the procedural ARM 2.2 higher under BC1 but 2.2 LOWER under BC7 (45.87 against 48.10; the procedural cloth and metal are the low ones, 41.7 and 43.4). The codecs come out in the same order on both kinds except that ETC1S and UASTC with RDO 4 swap on the albedo (photo: 32.1 against 32.9; procedural: 38.3 against 38.1). The albedo is the channel where procedural content flatters a codec; the ARM is not a one-way difference. The photo sets decide.
* **PSNR and SSIM again part ways on the ARM.** On `fabric_pattern_07`'s ARM ETC1S to BC1 has a lower PSNR than BC1 (28.9 against 29.4 dB) and a higher SSIM (.865 against .858).

## What this does not say

* **Nothing about TSNC on these sets.** It was not run. Whether TSNC's 1 to 3 dB deficit against BC1 on the diffuse of Intel's image holds on wood, brick, metal or cloth is exactly what the rig run (`tsnc-encoder-on-the-rig`) would add, and that needs the sets copied there (regenerate them with the scripts below, or copy the scratch directory).
* Four photo sets and five procedural ones; 2048 not 4096; mip 0 only; `etcpak`'s fast BC7 encoder (a slower one would score higher); the PSNR and SSIM are those of the source image, not of a rendered scene; PSNR on an ARM map weighs metalness and AO as if they were colour. The procedural sets were generated by me, to a mean normal tilt chosen to match the photo mean; they are not a model of any particular material.
* Decode cost on a real GPU is still unmeasured.

## Scripts

`gen_proc.py` (numpy, pillow): five procedural sets to `proc/<name>/{diff,norm,arm}.png`. The Poly Haven sets were fetched with `api.polyhaven.com/files/<id>` (the `Diffuse`/`col_1`, `nor_gl` and `arm` entries, `2k`, `png`). `enc.py` ran `basisu -linear [-normal_map] -ktx2 {-etc1s | -uastc | -uastc -uastc_rdo_l 4}` and `basisu -unpack -no_ktx` on each of the 27 maps; `score.py` is the scoring below.

```python
# python3 -I gen_proc.py  (numpy, pillow) -- five procedural PBR sets, 2048 x 2048, tileable, written to proc/<name>/{diff,norm,arm}.png
import os, numpy as np
from PIL import Image
N = 2048
def fnoise(seed, beta, n=N):
    r = np.random.default_rng(seed); f = np.fft.fftfreq(n)
    k = np.sqrt(f[:, None] ** 2 + f[None, :] ** 2); k[0, 0] = 1
    z = np.fft.ifft2(np.fft.fft2(r.standard_normal((n, n))) / k ** beta).real
    return (z - z.mean()) / z.std()
def u01(z): return np.clip(0.5 + z / 6, 0, 1)
def norm01(a): return (a - a.min()) / (a.max() - a.min())
y, x = np.mgrid[0:N, 0:N] / N
TILT = 11.0   # target mean tilt from vertical in degrees: the mean of the four photo sets (20.2, 10.2, 7.9, 6.4)
def _nrm(h, s):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * s; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * s
    l = np.sqrt(gx ** 2 + gy ** 2 + 1); return gx, gy, l
def normal(h):
    lo, hi = 1e-3, 1e4
    for _ in range(40):
        s = np.sqrt(lo * hi); gx, gy, l = _nrm(h, s)
        if np.degrees(np.arccos(1 / l)).mean() < TILT: lo = s
        else: hi = s
    gx, gy, l = _nrm(h, s)
    return np.stack([-gx / l, gy / l, 1 / l], -1) * 0.5 + 0.5
def ramp(t, stops):
    t = np.clip(t, 0, 1); out = np.zeros(t.shape + (3,))
    xs = [s[0] for s in stops]
    for c in range(3): out[..., c] = np.interp(t, xs, [s[1][c] for s in stops])
    return out
def save(name, col, h, ao, rough, metal):
    os.makedirs(f"proc/{name}", exist_ok=True)
    to8 = lambda a: np.clip(np.round(a * 255), 0, 255).astype(np.uint8)
    Image.fromarray(to8(col)).save(f"proc/{name}/diff.png"); Image.fromarray(to8(normal(h))).save(f"proc/{name}/norm.png")
    Image.fromarray(to8(np.stack([ao, rough, metal], -1))).save(f"proc/{name}/arm.png")
# 1 wood: rings along y with warp, fibres
w = fnoise(1, 1.6) * 0.012; rings = (x + w + 0.04 * np.sin(2 * np.pi * 3 * y + fnoise(2, 2) * 0.5)) * 38
g = (rings % 1.0); late = g ** 2.2; fib = fnoise(3, 0.6) * 0.5
h = norm01(late * 0.7 + 0.3 * fnoise(4, 1.0) * 0.2 + 0.1 * fib)
col = ramp(0.25 + 0.5 * late + 0.06 * fib + 0.04 * fnoise(5, 1.2), [(0, (0.42, 0.26, 0.12)), (0.5, (0.62, 0.42, 0.22)), (1, (0.78, 0.58, 0.34))])
save("wood", col, h, 1 - 0.35 * late, 0.55 + 0.25 * u01(fib), np.zeros((N, N)))
# 2 brick: 8 x 16 running bond, mortar
rows, cols = 16, 8; ry = y * rows; rx = x * cols + 0.5 * (np.floor(ry) % 2); fy = ry % 1; fx = rx % 1
d = np.minimum(np.minimum(fy, 1 - fy) * 0.5, np.minimum(fx, 1 - fx) * 1.0); brick = np.clip(d / 0.06, 0, 1)
bid = np.floor(ry) * 31 + np.floor(rx) % cols; bvar = (np.sin(bid * 12.9898) * 43758.5453) % 1
n1 = fnoise(6, 1.1); h = norm01(brick * 0.75 + 0.1 * n1 * brick + 0.05 * fnoise(7, 0.5))
col = brick[..., None] * ramp(0.2 + 0.5 * bvar + 0.1 * n1, [(0, (0.45, 0.16, 0.10)), (1, (0.70, 0.34, 0.22))]) + (1 - brick[..., None]) * ramp(0.4 + 0.2 * fnoise(8, 0.8), [(0, (0.55, 0.53, 0.50)), (1, (0.75, 0.73, 0.70))])
save("brick", col, h, 0.4 + 0.6 * brick, 0.75 + 0.2 * u01(n1), np.zeros((N, N)))
# 3 rock: fractal
r1 = fnoise(9, 1.5); r2 = fnoise(10, 0.9); h = norm01(r1 + 0.35 * r2)
col = ramp(h * 0.9 + 0.1 * u01(fnoise(11, 0.7)), [(0, (0.20, 0.19, 0.18)), (0.6, (0.42, 0.40, 0.37)), (1, (0.62, 0.59, 0.54))])
save("rock", col, h, 0.35 + 0.65 * h, 0.7 + 0.25 * u01(r2), np.zeros((N, N)))
# 4 scratched metal with rust patches: brushed streaks along x, random scratches, rust mask
rng = np.random.default_rng(12); streak = fnoise(13, 0.0)[:, :1] * np.ones((1, N)); streak = np.fft.ifft(np.fft.fft(fnoise(13, 0.0), axis=1) * np.exp(-(np.fft.fftfreq(N) * 90) ** 2)[None, :], axis=1).real; streak = (streak - streak.mean()) / streak.std()
sc = np.zeros((N, N))
for _ in range(220):
    a = rng.uniform(0, np.pi); cx, cy = rng.uniform(0, N, 2); L = rng.uniform(80, 500); t = np.linspace(0, L, int(L * 2))
    px = ((cx + t * np.cos(a)) % N).astype(int); py = ((cy + t * np.sin(a)) % N).astype(int); sc[py, px] = rng.uniform(0.4, 1.0)
sc = np.minimum(sc + np.roll(sc, 1, 0) * 0.5 + np.roll(sc, 1, 1) * 0.5, 1)
rust = norm01(fnoise(14, 1.7)) > 0.62; rustf = np.clip((norm01(fnoise(14, 1.7)) - 0.62) / 0.1, 0, 1)
h = norm01(0.5 * u01(streak) - 0.4 * sc + 0.3 * rustf * fnoise(15, 0.9))
metalc = ramp(0.55 + 0.1 * streak / 3 - 0.3 * sc, [(0, (0.45, 0.45, 0.47)), (1, (0.80, 0.80, 0.82))]); rustc = ramp(0.5 + 0.3 * fnoise(16, 1.0), [(0, (0.32, 0.14, 0.07)), (1, (0.58, 0.28, 0.12))])
col = metalc * (1 - rustf[..., None]) + rustc * rustf[..., None]
save("metal", col, h, 0.8 - 0.4 * rustf, 0.25 + 0.2 * u01(streak) + 0.5 * rustf + 0.2 * sc, 1 - rustf)
# 5 woven cloth: warp and weft threads
tx = (x * 96) ; ty = (y * 96); warp = 0.5 + 0.5 * np.sin(2 * np.pi * tx); weft = 0.5 + 0.5 * np.sin(2 * np.pi * ty); over = ((np.floor(tx) + np.floor(ty)) % 2) == 0
h = norm01(np.where(over, warp, weft) * 0.8 + 0.1 * fnoise(17, 0.4)); tv = u01(fnoise(18, 0.5))
col = ramp(0.35 + 0.4 * np.where(over, warp, weft) * 0.5 + 0.2 * tv, [(0, (0.10, 0.18, 0.35)), (1, (0.36, 0.50, 0.72))])
save("cloth", col, h, 0.55 + 0.45 * h, 0.85 + 0.1 * tv, np.zeros((N, N)))
```

`score.py`:

```python
# python3 -I score.py  (numpy, pillow, scikit-image, etcpak, texture2ddecoder, zstandard): per map, direct BCn and Basis->BC1/BC7, PSNR dB, SSIM (luma), size; normals also mean angular error
import json, glob, os, numpy as np
from multiprocessing import Pool
from PIL import Image
from skimage.metrics import structural_similarity as ssim
import etcpak as e, texture2ddecoder as t, zstandard as z
cz = z.ZstdCompressor(level=19)
def psnr(a, b): return 10 * np.log10(65025 / ((a.astype(np.float64) - b) ** 2).mean())
def luma(a): a = a.astype(np.float64); return a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114
def rebuild(o):
    o = o.copy(); x = o[..., 0] / 127.5 - 1; y = o[..., 1] / 127.5 - 1
    o[..., 2] = np.clip(np.round(np.sqrt(np.clip(1 - x * x - y * y, 0, 1)) * 127.5 + 127.5), 0, 255); return o
def ang(a, b):
    f = lambda q: (q.astype(np.float64) / 127.5 - 1); u, v = f(a), f(b)
    u /= np.maximum(np.linalg.norm(u, axis=-1, keepdims=True), 1e-9); v /= np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
    return float(np.degrees(np.arccos(np.clip((u * v).sum(-1), -1, 1))).mean())
def rgba(a, n):
    o = np.empty((n, n, 4), np.uint8); o[..., :3] = a; o[..., 3] = 255; return o.tobytes()
def one(f):
    base = os.path.basename(f)[:-4]; kind, name, ch = base.split("__"); ref = np.array(Image.open(f).convert("RGB")); n = ref.shape[0]; R = {}
    def rec(key, o, size, z19=None):
        if ch == "norm": o = rebuild(o)
        R[key] = {"psnr": round(float(psnr(ref, o)), 2), "ssim": round(float(ssim(luma(ref), luma(o), data_range=255)), 4), "bytes": size}
        if z19: R[key]["zstd19"] = z19
        if ch == "norm": R[key]["ang"] = round(ang(ref, o), 2)
    for k, enc, dec in [("bc1", e.compress_bc1, t.decode_bc1), ("bc7", e.compress_bc7, t.decode_bc7)] + ([("bc5", e.compress_bc5, t.decode_bc5)] if ch == "norm" else []):
        blob = enc(rgba(ref, n), n, n); rec(f"{k}/direct", np.frombuffer(dec(blob, n, n), np.uint8).reshape(n, n, 4)[..., [2, 1, 0]].copy() if True else None, len(blob), len(cz.compress(blob)))
    for c in ("etc1s", "uastc", "uastc_rdo4"):
        d = f"out/{base}__{c}"; sz = int(open(d + "/done").read())
        for fmt, nm in (("BC1_RGB", "bc1"), ("BC7_RGBA", "bc7")):
            g = glob.glob(f"{d}/f_unpacked_rgb_{fmt}_face_0_layer_0000.png")[0]; rec(f"basis/{c}->{nm}", np.array(Image.open(g).convert("RGB")), sz)
    return (kind, name, ch), R
if __name__ == "__main__":
    fs = sorted(glob.glob("in/*.png")); out = {}
    with Pool(3) as p:
        for k, R in p.imap_unordered(one, fs): out["/".join(k)] = R; print(k, flush=True)
    json.dump(out, open("texsets_part5.json", "w"), indent=0)
```
