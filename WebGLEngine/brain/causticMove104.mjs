// WebGLEngine/brain/causticMove104.mjs -- Round 104 of brain/STEALTH_ROUNDS_WIP.md, written BEFORE it was run: the crab MLG1 network (crabMlg1.mjs, polarity "on", h 1, kappa 300, g 30, q 100, driftMode "down"; theta 0.03 at G1 (247.5, segment 11) and 0.1 at G2 (292.5, segment 13), the Round 81 constants) on a SYNTHETIC version of the Drerup et al. 2025 stimulus: a dark circular disc (luminance factor 1 - 0.22 = 0.78 of the background for a visible disc, 1 for an invisible one) expanding geometrically from 1 to 33 degrees in 2 s (60 frames at 30 fps) on a caustic-like background, after 30 frames (1 s) of background alone; the background static (one frame of the pattern) or moving (the pattern's waves advance in phase).
//   node brain/causticMove104.mjs <G1|G2> <slow|fast> > brain/causticMove104Runs/<geo>_<speed>.json   (four invocations make the 16 cells of 20 seeds each)
// Background (SYNTHETIC; the paper's caustics were rendered with a commercial generator and their speed is not stated): K = 12 plane waves, isotropic random directions, wavelengths uniform 4 to 12 degrees (2 pixels per degree on the 720-pixel panorama, as the crab network's 360 degrees), random phases; f = sum of cosines / sqrt(K / 2); ridge g = 1 - 2 |f| ; normalised to zero mean and unit standard deviation over the frame; luminance 0.5 * (1 + 0.3 g), clipped to 0..1. Moving: every wave's phase advances by 2 pi * speed * t with speed = 1 / 6.67 s (the paper's one loop of 200 frames at 30 fps) or twice that. Static: the pattern at t = 0. 20 pattern seeds (seed = 1000 + i) per cell. Response of a run = the network raises an alarm in the segment at any frame from the first frame of the disc onward; the first alarm frame is also recorded, and the peak of the network's output M in the segment over the expansion (pkE) and over the pre-roll frames 5 to 29 (pkP); the continuous measure is D = pkE - pkP; an alarm before the disc appears is recorded as pre.
// Internal checks (printed, and an exception on failure): the static background is identical in every frame; the moving background differs between consecutive frames; the visible disc's centre luminance is 0.78 of the background there and the invisible's equals it; the disc at the last frame has diameter 33 degrees within one pixel.
import * as C from "./crabMlg1.mjs";
import { loomingEllipse } from "./stealthLoomStimuli.mjs";
const S = 4, W = 180 * S, H = 60 * S, PXD = W / 360, NPRE = 30, NEXP = 60, K = 12;
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function makeBg(seed) { const r = rng(seed), A = [], B = []; const cs = [], sn = [];
  for (let k = 0; k < K; k++) { const th = r() * 2 * Math.PI, lam = (4 + 8 * r()) * PXD, kx = 2 * Math.PI * Math.cos(th) / lam, ky = 2 * Math.PI * Math.sin(th) / lam, ph = r() * 2 * Math.PI, c = new Float32Array(W * H), n = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = kx * x + ky * y + ph; c[y * W + x] = Math.cos(a); n[y * W + x] = Math.sin(a); } cs.push(c); sn.push(n); }
  const raw = new Float64Array(W * H), field = (t, speed) => { const cb = new Float64Array(K), sb = new Float64Array(K); for (let k = 0; k < K; k++) { cb[k] = Math.cos(2 * Math.PI * speed * t); sb[k] = Math.sin(2 * Math.PI * speed * t); } const c0 = cb[0], s0 = sb[0], sc = Math.sqrt(K / 2); for (let i = 0; i < raw.length; i++) { let f = 0; for (let k = 0; k < K; k++) f += cs[k][i] * c0 - sn[k][i] * s0; raw[i] = 1 - 2 * Math.abs(f / sc); } };   // cos(a + b) = cos a cos b - sin a sin b; all waves advance by the same phase 2 pi speed t
  field(0, 0); let m = 0, v = 0; for (const a of raw) m += a; m /= raw.length; for (const a of raw) v += (a - m) * (a - m); const sd = Math.sqrt(v / raw.length);   // normalisation constants from the t = 0 frame, used for every frame
  return (t, speed) => { field(t, speed); const out = new Float32Array(W * H); for (let i = 0; i < out.length; i++) out[i] = Math.min(1, Math.max(0, 0.5 * (1 + 0.3 * (raw[i] - m) / sd))); return out; }; }
const widths = Array.from({ length: NEXP }, (_, k) => PXD * Math.pow(33, k / (NEXP - 1)));   // 1 to 33 degrees, geometric
const out = { cells: [], checks: {} }; let chk = { staticSame: true, movingDiffers: true, ratioOk: true, sizeOk: true };
const [GEO, SPD] = process.argv.slice(2, 4); if (!["G1", "G2"].includes(GEO) || !["slow", "fast"].includes(SPD)) throw new Error("causticMove104: geometry G1|G2 and speed slow|fast");
for (const [geo, AZ, seg, th] of [["G1", 247.5, 11, 0.03], ["G2", 292.5, 13, 0.1]].filter((g) => g[0] === GEO)) {
  const cx = AZ * S / 2, cy = H / 2, ell = loomingEllipse({ widths, w: W, h: H, fovDeg: 144, step: 1 / 30, cx, cy, wc: 1, aspect: 1 });   // dark disc: luminance 0 on 0.5 -> cover = 1 - data / 0.5
  const P = { polarity: "on", driftGain: 30, driftScope: "segment", textureGain: 1, textureScale: 300, textureMotion: 100, driveThreshold: th, thresholdStage: "before", driftMode: "down" };
  for (const [sp, speed] of [["slow", 1 / 6.67], ["fast", 2 / 6.67]].filter((g) => g[0] === SPD)) for (const bgk of ["static", "moving"]) for (const vis of ["V", "I"]) {
    const res = [];
    for (let i = 0; i < 20; i++) {
      const bg = makeBg(1000 + i), net = C.createNetwork({ W, H, params: P }); let first = null, pre = false, prev = null, pkE = 0, pkP = 0;
      for (let k = 0; k < NPRE + NEXP; k++) {
        const b = bg(k / 30, bgk === "moving" ? speed : 0), data = new Float32Array(W * H);
        if (prev) { let d = 0; for (let j = 0; j < data.length; j += 97) d += Math.abs(b[j] - prev[j]); if (bgk === "static" && d !== 0) chk.staticSame = false; if (bgk === "moving" && !(d > 0)) chk.movingDiffers = false; } prev = b;
        const kk = k - NPRE, cov = kk >= 0 ? ell.frames[kk].data : null, f = vis === "V" ? 0.22 : 0;
        for (let j = 0; j < data.length; j++) data[j] = b[j] * (1 - f * (cov ? 1 - cov[j] / 0.5 : 0)) * 255;
        if (kk === NEXP - 1 && i === 0) { const j = Math.round(cy) * W + Math.round(cx); if (Math.abs(data[j] / 255 - b[j] * (1 - f)) > 1e-3) chk.ratioOk = false; let run = 0; for (let x = 0; x < W; x++) if (cov[Math.round(cy) * W + x] < 0.25) run++; if (Math.abs(run - widths[NEXP - 1]) > 2) chk.sizeOk = false; }
        const r = net.step({ w: W, h: H, data }); if (kk >= 0) pkE = Math.max(pkE, r.M[seg]); else if (k >= 5) pkP = Math.max(pkP, r.M[seg]); if (r.alarm[seg]) { if (kk < 0) pre = true; if (kk >= 0 && first === null) first = kk; }
      }
      res.push({ seed: 1000 + i, first, pre, pkE, pkP });
    }
    out.cells.push({ geo, speed: sp, bg: bgk, disc: vis, res });
  }
}
out.checks = chk; if (!(chk.staticSame && chk.movingDiffers && chk.ratioOk && chk.sizeOk)) { console.error("CHECK FAILED", JSON.stringify(chk)); process.exit(1); }
console.error("checks ok", JSON.stringify(chk)); console.log(JSON.stringify(out));
