#!/usr/bin/env python3
# WebGLEngine/tools/flyEyeMitsubaFlight.py -- Mitsuba 3's own rays as the reference for the stage 3 flights (registered: brain/FLY_ENGINE_VIEW_WIP.md section 12).
#
# NOT a dependency of the engine and NOT imported by any gate: run it by hand in a scratch virtual environment that has `mitsuba numpy pillow`
# (pip install mitsuba numpy pillow; tested with mitsuba 3.9.1, variant scalar_rgb). The gate reads only what the node tool makes from what this writes.
#
#   node tools/ship/flyEyeMitsubaFlight.mjs --spec spec.json                   (the tree's own pose and flight arithmetic: the ball's centre in the FLY frame, the lamp, the colours)
#   python3 -I tools/flyEyeMitsubaFlight.py --spec spec.json --out-dir PANOS     (this file: one panorama a frame; add --selftest first, and --shade-table T.json for the conformance table)
#   node tools/ship/flyEyeMitsubaFlight.mjs --gather PANOS --out brain/flyEyeViewMitsubaFlight.fev1.gz
#
# WHAT MITSUBA IS ASKED FOR. The engine's colours are display-referred 8-bit values lit by `ambient + (1 - ambient) max(0, n . l)` from a point light; a path tracer in a constant sky cannot
# reproduce them, so it is NOT asked to. It is asked for what only a ray caster can be wrong about: the first hit of each ray, its position and its shading normal (the `aov` integrator, one ray a
# pixel). The engine's own shade formula (brain/../render/litSphere.mjs shadeAt, written below in `shade`, and held to it by the table --shade-table writes) is applied to those hits, and a ray
# that hits nothing is the sky's luminance. The faces are the six perspective renders of flyEyeMitsuba.py, resampled to the module's equirectangular layout by the same code (2 x 2 subsamples,
# as the answer key's panorama has).
#
# The spec is in the FLY frame (+x front, +y LEFT, +z up; azimuth positive to the right), so this script holds none of the engine's pose code: a pose error cannot be shared with it.
import argparse, hashlib, json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # python -I does not put the script's folder on the path
import numpy as np
import mitsuba as mi

mi.set_variant("scalar_rgb")
from mitsuba import ScalarTransform4f as T
import flyEyeMitsuba as fm

PANO_W, PANO_H, SUB, FACE_PX, MARGIN = 512, 256, 2, 512, 2


def shade(n, p, lamp, ambient):
    """The engine's shadeAt(normal, world, light, 0): ambient + (1 - ambient) max(0, n . l), l = lamp - p, both normalised. n, p: (..., 3)."""
    l = np.asarray(lamp, float) - p
    ll = np.linalg.norm(l, axis=-1); nl = np.linalg.norm(n, axis=-1)
    ll = np.where(ll == 0, 1.0, ll); nl = np.where(nl == 0, 1.0, nl)
    d = (n * l).sum(-1) / (ll * nl)
    return ambient + (1.0 - ambient) * np.maximum(0.0, d)


def sensor(f, up, fov, px):
    return {"type": "perspective", "fov": fov, "fov_axis": "x",
            "to_world": T().look_at(origin=[0.0, 0.0, 0.0], target=list(np.array(f, float)), up=list(up)),
            "film": {"type": "hdrfilm", "width": px, "height": px, "rfilter": {"type": "box"}, "pixel_format": "rgb"},
            "sampler": {"type": "independent", "sample_count": 1}}


def frame_scene(c, r, face_px):
    M = face_px + 2 * MARGIN; tanhalf = M / face_px; fov = 2 * math.degrees(math.atan(tanhalf))
    d = {"type": "scene", "integrator": {"type": "aov", "aovs": "dd.y:depth,pos:position,nn:sh_normal"},
         "ball": {"type": "sphere", "center": [float(x) for x in c], "radius": float(r), "bsdf": {"type": "diffuse"}}}
    for i, (_, f, up) in enumerate(fm.FACES): d["s%d" % i] = sensor(f, up, fov, M)
    return mi.load_dict(d), M, tanhalf


def render_frame(c, r, lamp, ambient, sky_y, ball_y, face_px=FACE_PX, sub=SUB):
    scene, M, tanhalf = frame_scene(c, r, face_px)
    faces = []
    for k in range(6):
        im = np.array(mi.render(scene, sensor=k, spp=1)).astype(np.float64)   # channels: depth, position (3), shading normal (3)
        hit = im[..., 0] > 0; pos = im[..., 1:4]; nrm = im[..., 4:7]
        y = np.where(hit, shade(nrm, pos, lamp, ambient) * ball_y, sky_y)
        faces.append(np.stack([y, y, y], -1))   # LUM sums to 1, so f @ LUM = y
    lum, _ = fm.equirect_from_faces(faces, M, tanhalf, PANO_W, PANO_H, sub=sub)
    return lum


def selftest():
    """A ball at known fly-frame places: every hit lies on the sphere (to 1e-3 cm), its normal is (hit - centre) / r, and the ball's pixels are where its cone is."""
    ok = True
    for az, el, dist, r in [(60, 0, 8.0, 1.5), (-120, 30, 5.0, 1.0), (0, -60, 3.0, 1.5), (170, 10, 12.0, 2.0)]:
        c = dist * fm.ourdir(az, el)
        scene, M, th = frame_scene(c, r, 128)
        hits = 0; worst_pos = 0.0; worst_n = 0.0; cone = 0
        for k, (_, f, up) in enumerate(fm.FACES):
            im = np.array(mi.render(scene, sensor=k, spp=1)).astype(np.float64)
            hit = im[..., 0] > 0
            if not hit.any(): continue
            pos = im[..., 1:4][hit]; nrm = im[..., 4:7][hit]
            worst_pos = max(worst_pos, float(np.abs(np.linalg.norm(pos - c, axis=-1) - r).max()))
            worst_n = max(worst_n, float(np.abs(nrm - (pos - c) / r).max()))
            hits += int(hit.sum())
            # the hit pixels are in the ball's cone: the angle between each hit point's direction and the centre's is at most asin(r / dist)
            dirs = pos / np.linalg.norm(pos, axis=-1)[:, None]
            cone = max(cone, float(np.degrees(np.arccos(np.clip(dirs @ fm.ourdir(az, el), -1, 1))).max()))
        cone_lim = math.degrees(math.asin(r / dist))
        good = hits > 0 and worst_pos < 1e-3 and worst_n < 1e-3 and cone <= cone_lim + 0.05
        ok &= good
        print("selftest ball az %6.1f el %5.1f d %5.1f: %6d hits, |p - c| - r worst %.2e, normal worst %.2e, cone %.3f of %.3f deg: %s" % (az, el, dist, hits, worst_pos, worst_n, cone, cone_lim, "ok" if good else "FAILED"))
    print("selftest: %s" % ("OK" if ok else "FAILED"))
    return ok


def shade_table(path):
    """24 (normal, point) pairs with the lamp and ambient of the engine's field, and what `shade` says of each: the table the gate holds the JavaScript shadeAt to."""
    lamp = [10.0, 30.0, 5.0]; ambient = 0.25; pairs = []
    rng = np.random.RandomState(20261213)
    pts = rng.uniform(-60, 60, size=(24, 3)); nrm = rng.normal(size=(24, 3))
    nrm[0] = [0, 1, 0]; pts[0] = [10, 0, 5]                 # the lamp straight above: 1
    nrm[1] = [0, -1, 0]; pts[1] = [10, 0, 5]                # facing away: ambient
    nrm[2] = [3.0, 0.2, -1.0]; pts[2] = [10.0, 31.0, 5.0]   # not unit: normalised inside
    for n, p in zip(nrm, pts):
        pairs.append({"n": [float(x) for x in n], "p": [float(x) for x in p], "shade": float(shade(n, p, lamp, ambient))})
    with open(path, "w") as fh: json.dump({"registered": "brain/FLY_ENGINE_VIEW_WIP.md", "lamp": lamp, "ambient": ambient, "pairs": pairs}, fh, indent=1)
    print("wrote %d pairs to %s" % (len(pairs), path))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--spec"); ap.add_argument("--out-dir", default="."); ap.add_argument("--face", type=int, default=FACE_PX); ap.add_argument("--sub", type=int, default=SUB)
    ap.add_argument("--only", default=""); ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--selftest", action="store_true"); ap.add_argument("--shade-table")
    a = ap.parse_args()
    if a.selftest: sys.exit(0 if selftest() else 1)
    if a.shade_table: shade_table(a.shade_table); return
    raw = open(a.spec, "rb").read(); spec = json.loads(raw)
    os.makedirs(a.out_dir, exist_ok=True)
    t0 = time.time(); done = {"loom": 0, "pass": 0}; per = {"loom": [], "pass": []}
    for fr in spec["frames"]:
        if a.only and fr["flight"] != a.only: continue
        if a.limit and done[fr["flight"]] >= a.limit: continue
        t = time.time()
        lum = render_frame(fr["c"], fr["r"], spec["lamp"], spec["ambient"], spec["skyY"], spec["ballY"], a.face, a.sub)
        fm.write_panorama(os.path.join(a.out_dir, "%s-%03d.fep1.gz" % (fr["flight"], fr["i"])), lum)
        done[fr["flight"]] += 1; per[fr["flight"]].append(round(time.time() - t, 3))
        if (done[fr["flight"]] % 20) == 0: print("%s %d frames, %.0f s" % (fr["flight"], done[fr["flight"]], time.time() - t0), flush=True)
    meta = {"registered": "brain/FLY_ENGINE_VIEW_WIP.md", "mitsuba": mi.__version__, "variant": "scalar_rgb", "integrator": "aov (position, shading normal), one ray a pixel",
            "facePx": a.face, "faceMarginPx": MARGIN, "equirect": [PANO_W, PANO_H], "sub": a.sub, "frames": done, "specSha256": hashlib.sha256(raw).hexdigest(),
            "seconds": round(time.time() - t0, 1), "secondsPerFrame": {k: (round(float(np.mean(v)), 3) if v else None) for k, v in per.items()}}
    with open(os.path.join(a.out_dir, "meta.json"), "w") as fh: json.dump(meta, fh, indent=1)
    print("done: %s in %.1f s" % (json.dumps(done), meta["seconds"]))


if __name__ == "__main__":
    main()
