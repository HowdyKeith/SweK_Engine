# WebGLEngine/tools/ship/tsncSets/codec_maps.py -- UNNUMBERED. The BCn and Basis side of the study `tsnc-rendered` (brain/TSNC_RIG_RUNSHEET.md): every map encoded, decoded again and written as a PNG for tools/ship/tsncRenderedStudy.mjs --decoded.
#   python3 codec_maps.py <sets folder> <basis folder> <out folder>        (needs numpy, pillow, etcpak, texture2ddecoder; the build box, not the rig)
# <sets>/<set>__{diff,norm,arm}.png; <basis>/<set>__<map>__{etc1s,uastc}/ as `basisu -unpack -no_ktx` leaves it (brain/TSNC_VS_BCN.md part 5's enc.py). Writes <out>/<set>/{bc1,bc1bc5,bc7,etc1s,uastc}/<map>.png.
# Normals: blue is rebuilt from red and green for BC5 and Basis, kept for BC1 and BC7, as in part 5. bc1bc5 is BC1 for diffuse and ARM and BC5 for the normal.
import glob, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
import etcpak as e, texture2ddecoder as t
SETS, BASIS, OUT = sys.argv[1:4]
def rebuild(o):
    o = o.copy(); x = o[..., 0] / 127.5 - 1; y = o[..., 1] / 127.5 - 1
    o[..., 2] = np.clip(np.round(np.sqrt(np.clip(1 - x * x - y * y, 0, 1)) * 127.5 + 127.5), 0, 255); return o
def one(f):
    s, c = os.path.basename(f)[:-4].rsplit("__", 1); a = np.array(Image.open(f).convert("RGB")); n = a.shape[0]
    p = np.empty((n, n, 4), np.uint8); p[..., :3] = a; p[..., 3] = 255; p = p.tobytes()
    bc = lambda enc, dec: np.frombuffer(dec(enc(p, n, n), n, n), np.uint8).reshape(n, n, 4)[..., [2, 1, 0]].copy()
    def save(k, o): os.makedirs(f"{OUT}/{s}/{k}", exist_ok=True); Image.fromarray(o).save(f"{OUT}/{s}/{k}/{c}.png", compress_level=1)
    b1 = bc(e.compress_bc1, t.decode_bc1); save("bc1", b1); save("bc7", bc(e.compress_bc7, t.decode_bc7)); save("bc1bc5", rebuild(bc(e.compress_bc5, t.decode_bc5)) if c == "norm" else b1)
    for k in ("etc1s", "uastc"):
        g = glob.glob(f"{BASIS}/{s}__{c}__{k}/*_unpacked_rgb_BC1_RGB*face_0_layer_0000.png"); o = np.array(Image.open(g[0]).convert("RGB")); save(k, rebuild(o) if c == "norm" else o)
    return f"{s} {c}"
if __name__ == "__main__":
    with Pool(3) as pool:
        for r in pool.imap_unordered(one, sorted(glob.glob(f"{SETS}/*.png"))): print(r, flush=True)
