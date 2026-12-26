# WebGLEngine/tools/ship/tsncSets/score_tsnc.py -- UNNUMBERED. Scores a decoded TSNC bundle against its three source images (called by tools/ship/tsncRig.mjs):
#   python score_tsnc.py <sets dir> <decoded dir> <set name>      prints ONE line of JSON: {"diff": {"psnr", "ssim"}, "norm": {"psnr", "ssim", "ang"}, "arm": {...}} (or {"error": ...})
# The decoded images are taken to be tsnc_output_<k>_mip_0.png for k = 0, 1, 2 in input order (diffuse, normal, ARM). PSNR over the three 8-bit channels, SSIM on luma, the normal's mean angular error in degrees:
# the same measures as brain/TSNC_VS_BCN.md part 5. The decoded normal is scored as decoded (no blue rebuild).
import sys, os, json
import numpy as np
from PIL import Image
from skimage.metrics import structural_similarity as ssim
def psnr(a, b): return 10 * np.log10(65025 / max(((a.astype(np.float64) - b) ** 2).mean(), 1e-12))
def luma(a): a = a.astype(np.float64); return a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114
def ang(a, b):
    f = lambda q: q.astype(np.float64) / 127.5 - 1; u, v = f(a), f(b)
    u /= np.maximum(np.linalg.norm(u, axis=-1, keepdims=True), 1e-9); v /= np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
    return float(np.degrees(np.arccos(np.clip((u * v).sum(-1), -1, 1))).mean())
src, dec, name = sys.argv[1:4]; out = {}
for k, ch in enumerate(("diff", "norm", "arm")):
    d = os.path.join(dec, f"tsnc_output_{k}_mip_0.png"); s = os.path.join(src, f"{name}__{ch}.png")
    if not os.path.exists(d): print(json.dumps({"error": f"missing {d}", "have": sorted(os.listdir(dec))[:20]})); sys.exit(0)
    a = np.array(Image.open(s).convert("RGB")); b = np.array(Image.open(d).convert("RGB"))
    if a.shape != b.shape: print(json.dumps({"error": f"{ch}: source {a.shape} against decoded {b.shape}"})); sys.exit(0)
    out[ch] = {"psnr": round(float(psnr(a, b)), 2), "ssim": round(float(ssim(luma(a), luma(b), data_range=255)), 4)}
    if ch == "norm": out[ch]["ang"] = round(ang(a, b), 2)
# with a fourth argument (the folder the encoder's -DM wrote): every decoded mip level from 1 up against the encoder's generated level of the same index
# (tsnc_generated_mip_<k>_mip_<m>.png; its own prefilter made them), PSNR per channel and, for the normal, the angular error; {"mips": {"1": {"diff": dB, "norm": dB, "arm": dB, "ang": deg}, ...}}
if len(sys.argv) > 4:
    gen = sys.argv[4]; mips = {}; m = 1
    while all(os.path.exists(os.path.join(dec, f"tsnc_output_{k}_mip_{m}.png")) for k in range(3)):
        row = {}
        for k, ch in enumerate(("diff", "norm", "arm")):
            g = os.path.join(gen, f"tsnc_generated_mip_{k}_mip_{m}.png")
            if not os.path.exists(g): row = {"error": f"missing {os.path.basename(g)}"}; break
            a = np.array(Image.open(g).convert("RGB")); b = np.array(Image.open(os.path.join(dec, f"tsnc_output_{k}_mip_{m}.png")).convert("RGB"))
            if a.shape != b.shape: row = {"error": f"{ch} mip {m}: generated {a.shape} against decoded {b.shape}"}; break
            row[ch] = round(float(psnr(a, b)), 2)
            if ch == "norm": row["ang"] = round(ang(a, b), 2)
        mips[str(m)] = row; m += 1
    out["mips"] = mips; out["decodedMipCount"] = m
print(json.dumps(out))
