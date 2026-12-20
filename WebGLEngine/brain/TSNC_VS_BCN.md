# TSNC against plain block compression, measured on Intel's own images

Date: 2026-12-20. Backlog item: `tsnc-vs-ktx2-measure` (partly done, see the end).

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
- PSNR is not what a viewer sees. No perceptual metric was used.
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
