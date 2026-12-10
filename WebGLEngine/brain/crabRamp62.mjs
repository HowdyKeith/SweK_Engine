// WebGLEngine/brain/crabRamp62.mjs -- the worker of Round 62 (registered BEFORE the runs, brain/STEALTH_ROUNDS_WIP.md): the full crab model with the contrast knee.
//   node brain/crabRamp62.mjs <polarity both|on> <exp | az:rv e.g. 247.5:0.5> <g> <h> <kappa> <q> <c50> <n> <T frames> <contrast> -> a JSON line (alarm sizes in degrees of the first alarm, null for none; light plain control).
//   "exp" is the 10 s exponential stimulus of Round 44 (segment 4); "az:rv" the collision course of Rounds 35 to 50 (7 to 37 px at 4x, 14 degree start).
import * as C from "./crabMlg1.mjs";
import { loomingEllipse } from "./stealthLoomStimuli.mjs";
const [pol, geo] = process.argv.slice(2, 4), [g, hT, kap, qq, c50, nn, TT, wc] = process.argv.slice(4, 12).map(Number);
if (process.argv.length !== 12 || !["both", "on"].includes(pol) || [g, hT, kap, qq, c50, nn, TT, wc].some((x) => !Number.isFinite(x))) throw new Error("crabRamp62: polarity, geometry and eight numbers");
const S = 4, W = 180 * S, H = 60 * S, fps = 30, N = 300, P = { polarity: pol, driftGain: g, driftScope: "segment", textureGain: hT, textureScale: kap, textureMotion: qq, ...(c50 > 0 ? { contrastKnee: [c50, nn] } : {}), ...(TT > 0 ? { onsetRamp: TT } : {}) };
let mk, seg;
if (geo === "exp") { const widths = Array.from({ length: N }, (_, k) => 7 * S * Math.pow(37 / 7, k / (N - 1))); seg = 4; mk = (o) => loomingEllipse({ widths, w: W, h: H, fovDeg: 144, step: 1 / fps, cx: 45 * S, cy: H / 2, wc, ...o }); }
else { const [AZ, rv] = geo.split(":").map(Number); if (!Number.isFinite(AZ) || !Number.isFinite(rv)) throw new Error("crabRamp62: geometry exp or az:rv"); seg = Math.round(AZ / 22.5); mk = (o) => loomingEllipse({ rv, w: W, h: H, fovDeg: 144, step: 1 / fps, startPx: 7 * S, endPx: 37 * S, cx: AZ * S / 2, cy: H / 2, wc, ...o }); }
const run = (o) => { const s = mk(o), net = C.createNetwork({ W, H, params: P }); let a = null; s.frames.forEach((f, k) => { const r = net.step({ w: W, h: H, data: f.data.map((v) => v * 255) }); if (r.alarm[seg] && a === null) a = k; }); return a === null ? null : s.width[a] * 2 / S; };
console.log(JSON.stringify({ pol, geo, g, h: hT, kappa: kap, q: qq, c50, n: nn, T: TT, wc, none: run({ plain: "light" }), static: run({ stripes: "static" }), moving: run({ stripes: "moving" }) }));
