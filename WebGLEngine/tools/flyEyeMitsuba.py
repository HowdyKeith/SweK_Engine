#!/usr/bin/env python3
# WebGLEngine/tools/flyEyeMitsuba.py -- the Mitsuba 3 reference for brain/flyEyeView.mjs (registered: brain/FLY_EYE_VIEW_WIP.md).
#
# NOT a dependency of the engine and NOT imported by any gate: run it by hand in a scratch virtual environment that has `mitsuba numpy pillow`
# (pip install mitsuba numpy pillow; tested with mitsuba 3.9.1, variant scalar_rgb). The gate reads only what this writes.
#
#   python3 tools/flyEyeMitsuba.py --axes axes.json --out-dir DIR [--ball 6] [--also-balls 12,3] [--selftest]
#
# axes.json is written from brain/flyEyeView.mjs (makeEye): {"n", "axes": [[x,y,z], ...], "crops": [indices], "fwhmDeg", "cutFwhm"}, in the module's frame
# (+x front, +y LEFT, +z up; azimuth positive to the RIGHT).
#
# This Mitsuba build (3.9.1 wheel) has no `spherical` sensor, so the panorama is SIX `perspective` renders (a cube, 90 degrees each, a 2 pixel margin on every
# face) resampled to the module's equirectangular layout by area averaging (sub x sub subsamples per pixel, bilinear inside a face). Every ray is Mitsuba's; the
# resampling is ours, and --selftest checks it against balls at known directions before any scene is rendered.
#
# It writes, into --out-dir:
#   flyEyeViewPanorama.fep1.gz   the --ball distance's panorama, luminance, "FEP1" + W u32 + H u32 + scale f32 + W*H u16 (value = u16/65535*scale), gzip mtime 0
#   flyEyeViewMitsubaRef.json    the radiancemeter's value along every axis, the crop route's cone average for the chosen cells, and what made them
#   pano-ballD.fep1.gz, pano-ballD.png   for each --also-balls distance (the looming sequence), for the picture only
import argparse, gzip, json, math, os, struct, sys, time
import numpy as np
import mitsuba as mi

mi.set_variant("scalar_rgb")
from mitsuba import ScalarTransform4f as T

LUM = np.array([0.2126, 0.7152, 0.0722])
H_EYE = 2.0           # cm above the ground (SEEN WHILE CODING in the register: 0.6 would put the 3 cm ball through the ground)
BALL_R = 1.5          # cm
BALL_AZ, BALL_EL = 60.0, 10.0
SUN_AZ, SUN_EL, SUN_E = -30.0, 45.0, 3.0
SKY_L = 1.0
CHECK_CM = 2.0
FOV_CROP, PX_CROP = 24.0, 160
PANO_W, PANO_H = 1024, 512


def ourdir(az, el):
    a, e = math.radians(az), math.radians(el)
    return np.array([math.cos(e) * math.cos(a), -math.cos(e) * math.sin(a), math.sin(e)])


# ---- the six faces ------------------------------------------------------------------------------------------------------------------------------
FACES = [("front", [1, 0, 0], [0, 0, 1]), ("back", [-1, 0, 0], [0, 0, 1]), ("right", [0, -1, 0], [0, 0, 1]),
         ("left", [0, 1, 0], [0, 0, 1]), ("up", [0, 0, 1], [1, 0, 0]), ("down", [0, 0, -1], [1, 0, 0])]


def face_frame(f, up):
    f = np.array(f, float); up = np.array(up, float); right = np.cross(f, up)   # the image's x: the viewer's right (probed in the register)
    return f, up, right


def sensor_persp(origin, target, up, fov, px, spp):
    return {"type": "perspective", "fov": fov, "fov_axis": "x",
            "to_world": T().look_at(origin=list(origin), target=list(target), up=list(up)),
            "film": {"type": "hdrfilm", "width": px, "height": px, "rfilter": {"type": "box"}, "pixel_format": "rgb"},
            "sampler": {"type": "independent", "sample_count": spp}}


def sensor_rm(origin, target, up, spp):
    return {"type": "radiancemeter", "to_world": T().look_at(origin=list(origin), target=list(target), up=list(up)),
            "film": {"type": "hdrfilm", "width": 1, "height": 1, "rfilter": {"type": "box"}, "pixel_format": "rgb"},
            "sampler": {"type": "independent", "sample_count": spp}}


def world(ball_dist):
    vp = np.array([0.0, 0.0, H_EYE])
    sun = ourdir(SUN_AZ, SUN_EL)
    # a rectangle is [-1,1]^2 in x,y, normal +z; the checkerboard alternates every 0.5 uv, and uv spans the rectangle: half-side 200 cm -> 400 cm -> 800 checks per side at scale 0.5/CHECK
    half = 200.0
    scale_uv = (2 * half / CHECK_CM) / 2.0
    d = {"integrator": {"type": "path", "max_depth": 4},
         "sky": {"type": "constant", "radiance": {"type": "rgb", "value": SKY_L}},
         "sun": {"type": "directional", "direction": list(-sun), "irradiance": {"type": "rgb", "value": SUN_E}},
         "ground": {"type": "rectangle", "to_world": T().scale([half, half, 1]),
                    "bsdf": {"type": "diffuse", "reflectance": {"type": "checkerboard", "color0": {"type": "rgb", "value": 0.15},
                                                                "color1": {"type": "rgb", "value": 0.65}, "to_uv": T().scale([scale_uv, scale_uv, 1])}}}}
    if ball_dist is not None:
        c = vp + ball_dist * ourdir(BALL_AZ, BALL_EL)
        d["ball"] = {"type": "sphere", "center": list(c), "radius": BALL_R, "bsdf": {"type": "diffuse", "reflectance": {"type": "rgb", "value": [0.8, 0.2, 0.2]}}}
    return vp, d


def make_scene(base, sensors):
    d = {"type": "scene"}; d.update(base)
    for i, s in enumerate(sensors): d["sensor%d" % i] = s
    return mi.load_dict(d)


def render(scene, k, spp, seed):
    return np.array(mi.render(scene, sensor=k, spp=spp, seed=seed)).astype(np.float64)


# ---- cube -> equirect ----------------------------------------------------------------------------------------------------------------------------
def render_faces(base, vp, face_px, spp):
    M = face_px + 4; tanhalf = M / face_px; fov = 2 * math.degrees(math.atan(tanhalf))
    sensors = [sensor_persp(vp, vp + np.array(f, float), up, fov, M, spp) for (_, f, up) in FACES]
    scene = make_scene(base, sensors)
    return [render(scene, k, spp, 100 + k) for k in range(6)], M, tanhalf


def equirect_from_faces(faces_rgb, M, tanhalf, W, H, sub=3):
    """Luminance panorama (H, W) and an RGB one (H, W, 3), by area averaging sub x sub subsamples of each equirect pixel."""
    Y = [f @ LUM for f in faces_rgb]
    out = np.zeros((H, W)); outrgb = np.zeros((H, W, 3)); band = 16
    frames = [face_frame(f, up) for (_, f, up) in FACES]
    for r0 in range(0, H, band):
        r1 = min(H, r0 + band); acc = np.zeros((r1 - r0, W)); accrgb = np.zeros((r1 - r0, W, 3))
        for b in range(sub):
            for a in range(sub):
                rr = (np.arange(r0, r1)[:, None] + (b + 0.5) / sub) * (180.0 / H)
                cc = (np.arange(W)[None, :] + (a + 0.5) / sub) * (360.0 / W)
                el = np.radians(90 - rr) + 0 * cc; az = np.radians(-180 + cc) + 0 * rr
                d = np.stack([np.cos(el) * np.cos(az), -np.cos(el) * np.sin(az), np.sin(el)], axis=-1)
                ax = np.argmax(np.abs(d), axis=-1); sg = np.take_along_axis(d, ax[..., None], -1)[..., 0] > 0
                # FACES order: front +x, back -x, right -y, left +y, up +z, down -z
                face = np.where(ax == 0, np.where(sg, 0, 1), np.where(ax == 1, np.where(sg, 3, 2), np.where(sg, 4, 5)))
                for fi, (f, up, right) in enumerate(frames):
                    m = (face == fi) & ((d @ f) > 0)
                    if not m.any(): continue
                    dd = d[m]; df = dd @ f; u = (dd @ right) / df; v = (dd @ up) / df
                    xp = (u / tanhalf + 1) / 2 * M - 0.5; yp = (1 - v / tanhalf) / 2 * M - 0.5
                    x0 = np.clip(np.floor(xp).astype(int), 0, M - 2); y0 = np.clip(np.floor(yp).astype(int), 0, M - 2)
                    fx = np.clip(xp - x0, 0, 1); fy = np.clip(yp - y0, 0, 1)
                    for plane, dst in ((Y[fi], acc), ):
                        val = (plane[y0, x0] * (1 - fx) * (1 - fy) + plane[y0, x0 + 1] * fx * (1 - fy) + plane[y0 + 1, x0] * (1 - fx) * fy + plane[y0 + 1, x0 + 1] * fx * fy)
                        dst[m] += val
                    rgb = faces_rgb[fi]
                    v3 = (rgb[y0, x0] * ((1 - fx) * (1 - fy))[:, None] + rgb[y0, x0 + 1] * (fx * (1 - fy))[:, None]
                          + rgb[y0 + 1, x0] * ((1 - fx) * fy)[:, None] + rgb[y0 + 1, x0 + 1] * (fx * fy)[:, None])
                    accrgb[m] += v3
        out[r0:r1] = acc / (sub * sub); outrgb[r0:r1] = accrgb / (sub * sub)
    return out, outrgb


def write_panorama(path, lum):
    H, W = lum.shape; scale = float(lum.max()) or 1.0
    q = np.clip(np.rint(lum / scale * 65535.0), 0, 65535).astype("<u2")
    raw = b"FEP1" + struct.pack("<IIf", W, H, scale) + q.tobytes()
    with open(path, "wb") as fh: fh.write(gzip.compress(raw, 9, mtime=0))
    return scale


def tone_png(path, rgb):
    from PIL import Image
    hi = np.percentile(rgb @ LUM, 99.5) or 1.0
    img = np.clip(rgb / hi, 0, 1) ** (1 / 2.2)
    Image.fromarray((img * 255 + 0.5).astype(np.uint8)).save(path)


# ---- the self-test: balls at known directions, found in the assembled panorama ----------------------------------------------------------------------
def selftest(face_px=256, spp=16):
    cases = [(0, 0), (60, 10), (-120, -30), (180, 0), (90, 0), (-90, 20), (30, 70), (0, -75), (150, 40)]
    worst = 0.0; ok = True
    for az, el in cases:
        vp = np.array([0.0, 0.0, 0.0]); c = 10 * ourdir(az, el)
        base = {"integrator": {"type": "path", "max_depth": 1},
                "ball": {"type": "sphere", "center": list(c), "radius": 0.5, "emitter": {"type": "area", "radiance": {"type": "rgb", "value": 100.0}}}}
        faces, M, th = render_faces(base, vp, face_px, spp)
        lum, _ = equirect_from_faces(faces, M, th, PANO_W, PANO_H, sub=3)
        pc = (az + 180) / 360 * PANO_W - 0.5; pr = (90 - el) / 180 * PANO_H - 0.5
        # the brightness-weighted centroid in a window around the expected pixel, wrapping at the seam; rows clipped at the poles
        win = 22; rows = np.arange(int(pr) - win, int(pr) + win + 1); rows = rows[(rows >= 0) & (rows < PANO_H)]; cols = np.arange(int(pc) - win, int(pc) + win + 1)
        blk = lum[np.ix_(rows, cols % PANO_W)]; wgt = blk / blk.sum()
        # centroid on the sphere: average the unit vectors, so a ball near a pole is not biased by the equirect stretch
        el_r = np.radians(90 - (rows + 0.5) * 180 / PANO_H)[:, None] + 0 * cols[None, :]; az_r = np.radians(-180 + ((cols % PANO_W) + 0.5) * 360 / PANO_W)[None, :] + 0 * rows[:, None]
        v = np.stack([np.cos(el_r) * np.cos(az_r), -np.cos(el_r) * np.sin(az_r), np.sin(el_r)], -1)
        m = (v * wgt[..., None]).sum((0, 1)); m /= np.linalg.norm(m)
        err = math.degrees(math.acos(np.clip(m @ ourdir(az, el), -1, 1)))
        worst = max(worst, err); ok &= err < 0.5
        print("selftest ball az %6.1f el %5.1f -> centroid off by %.3f deg" % (az, el, err))
    print("selftest worst %.3f deg: %s" % (worst, "OK" if ok else "FAILED"))
    return ok


# ---- the reference -------------------------------------------------------------------------------------------------------------------------------
def crop_cone(rgb_lum, fwhm, cut):
    N = rgb_lum.shape[0]; t = math.tan(math.radians(FOV_CROP) / 2)
    g = (2 * (np.arange(N) + 0.5) / N - 1) * t; u, v = np.meshgrid(g, g); rr2 = u * u + v * v
    th = np.arctan(np.sqrt(rr2)); dom = (2 * t / N) ** 2 / (1 + rr2) ** 1.5
    K = 4 * math.log(2) / math.radians(fwhm) ** 2; m = th <= cut * math.radians(fwhm)
    w = np.where(m, np.exp(-K * th * th) * dom, 0.0)
    return float((w * rgb_lum).sum() / w.sum())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--axes"); ap.add_argument("--out-dir", default="."); ap.add_argument("--ball", type=float, default=6.0)
    ap.add_argument("--also-balls", default=""); ap.add_argument("--face", type=int, default=512)
    ap.add_argument("--spp-pano", type=int, default=128); ap.add_argument("--spp-rm", type=int, default=512); ap.add_argument("--spp-crop", type=int, default=32)
    ap.add_argument("--selftest", action="store_true"); ap.add_argument("--no-refs", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        sys.exit(0 if selftest() else 1)
    os.makedirs(a.out_dir, exist_ok=True)
    spec = json.load(open(a.axes)); axes = np.array(spec["axes"], float); n = len(axes); fwhm, cut = spec["fwhmDeg"], spec["cutFwhm"]
    t0 = time.time(); secs = {}
    ref = {"registered": "brain/FLY_EYE_VIEW_WIP.md", "mitsuba": mi.__version__, "variant": "scalar_rgb",
           "scene": {"unit": "cm", "viewpointHeight": H_EYE, "ground": {"checkCm": CHECK_CM, "reflectance": [0.15, 0.65]}, "skyRadiance": SKY_L,
                     "sun": {"az": SUN_AZ, "el": SUN_EL, "irradiance": SUN_E}, "ball": {"radius": BALL_R, "az": BALL_AZ, "el": BALL_EL, "distance": a.ball, "reflectance": [0.8, 0.2, 0.2]},
                     "integrator": "path, max_depth 4", "rfilter": "box", "luminance": "Rec. 709 weights on linear RGB"},
           "pano": {"width": PANO_W, "height": PANO_H, "facePx": a.face, "faceMarginPx": 2, "sppPerFacePixel": a.spp_pano, "resample": "area average, 3 x 3 subsamples, bilinear in a face"},
           "n": n, "axes": [round(v, 9) for r in axes.tolist() for v in r]}   # flat x, y, z, ...: the gate compares them with the module's own lattice
    for dist in [a.ball] + [float(x) for x in a.also_balls.split(",") if x]:
        vp, base = world(dist)
        t = time.time(); faces, M, th = render_faces(base, vp, a.face, a.spp_pano)
        lum, rgb = equirect_from_faces(faces, M, th, PANO_W, PANO_H)
        secs["pano_ball%g" % dist] = round(time.time() - t, 1)
        if dist == a.ball:
            ref["pano"]["scale"] = write_panorama(os.path.join(a.out_dir, "flyEyeViewPanorama.fep1.gz"), lum); ref["pano"]["maxLuminance"] = float(lum.max())
            tone_png(os.path.join(a.out_dir, "pano-ball%g.png" % dist), rgb)
            np.save(os.path.join(a.out_dir, "pano-ball%g-rgb.npy" % dist), rgb.astype(np.float32))
        else:
            write_panorama(os.path.join(a.out_dir, "pano-ball%g.fep1.gz" % dist), lum); tone_png(os.path.join(a.out_dir, "pano-ball%g.png" % dist), rgb)
            np.save(os.path.join(a.out_dir, "pano-ball%g-rgb.npy" % dist), rgb.astype(np.float32))
        print("panorama, ball at %g cm: %.1f s, max luminance %.3f" % (dist, secs["pano_ball%g" % dist], lum.max()), flush=True)
    if not a.no_refs:
        vp, base = world(a.ball)
        up_of = lambda d: [0, 0, 1] if abs(d[2]) < 0.99 else [1, 0, 0]
        t = time.time()
        scene = make_scene(base, [sensor_rm(vp, vp + d, up_of(d), a.spp_rm) for d in axes])
        rm = [float(render(scene, k, a.spp_rm, 1000 + k).reshape(-1, 3)[0] @ LUM) for k in range(n)]
        secs["radiancemeter"] = round(time.time() - t, 1); print("radiancemeter, %d axes: %.1f s" % (n, secs["radiancemeter"]), flush=True)
        ref["radiancemeter"] = {"spp": a.spp_rm, "values": rm}
        t = time.time(); crops = spec["crops"]
        scene = make_scene(base, [sensor_persp(vp, vp + axes[i], up_of(axes[i]), FOV_CROP, PX_CROP, a.spp_crop) for i in crops])
        vals = [crop_cone(render(scene, k, a.spp_crop, 5000 + k) @ LUM, fwhm, cut) for k in range(len(crops))]
        secs["crops"] = round(time.time() - t, 1); print("crops, %d cells: %.1f s" % (len(crops), secs["crops"]), flush=True)
        ref["crops"] = {"fovDeg": FOV_CROP, "px": PX_CROP, "spp": a.spp_crop, "idx": crops, "values": vals, "fwhmDeg": fwhm, "cutFwhm": cut}
    ref["seconds"] = secs; ref["secondsTotal"] = round(time.time() - t0, 1)
    with open(os.path.join(a.out_dir, "flyEyeViewMitsubaRef.json"), "w") as fh: json.dump(ref, fh, separators=(",", ":"))
    print("done in %.1f s" % ref["secondsTotal"])


if __name__ == "__main__":
    main()
