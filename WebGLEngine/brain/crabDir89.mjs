// WebGLEngine/brain/crabDir89.mjs -- the worker of Round 89 (brain/STEALTH_ROUNDS_WIP.md): brain/crabThr55.mjs with one more argument, the stripe speed in Hz (4 = the animals' downward motion, -4 = the same speed UPWARD; stealthLoomStimuli's phase is stripeHz times time and the pattern a function of y - phase), printing only the moving-stripe alarm size.
//   node brain/crabThr55.mjs <polarity both|on> <exp | az:rv e.g. 247.5:0.5> <g> <h> <kappa> <q> <theta> <contrast> <stripeHz> -> a JSON line (alarm sizes in degrees of the first alarm, null for none; light plain control).
import * as C from "./crabMlg1.mjs";
import { loomingEllipse } from "./stealthLoomStimuli.mjs";
const [pol, geo] = process.argv.slice(2, 4), [g, hT, kap, qq, thr, wc, hz] = process.argv.slice(4, 11).map(Number);
if (process.argv.length !== 11 || !["both", "on"].includes(pol) || [g, hT, kap, qq, thr, wc, hz].some((x) => !Number.isFinite(x))) throw new Error("crabThr55: polarity, geometry and seven numbers");
const S = 4, W = 180 * S, H = 60 * S, fps = 30, N = 300, P = { polarity: pol, driftGain: g, driftScope: "segment", textureGain: hT, textureScale: kap, textureMotion: qq, ...(thr > 0 ? { driveThreshold: thr, thresholdStage: "before" } : {}) };
let mk, seg;
if (geo === "exp") { const widths = Array.from({ length: N }, (_, k) => 7 * S * Math.pow(37 / 7, k / (N - 1))); seg = 4; mk = (o) => loomingEllipse({ widths, w: W, h: H, fovDeg: 144, step: 1 / fps, cx: 45 * S, cy: H / 2, wc, ...o }); }
else { const [AZ, rv] = geo.split(":").map(Number); if (!Number.isFinite(AZ) || !Number.isFinite(rv)) throw new Error("crabThr55: geometry exp or az:rv"); seg = Math.round(AZ / 22.5); mk = (o) => loomingEllipse({ rv, w: W, h: H, fovDeg: 144, step: 1 / fps, startPx: 7 * S, endPx: 37 * S, cx: AZ * S / 2, cy: H / 2, wc, ...o }); }
const run = (o) =>  { const s = mk(o), net = C.createNetwork({ W, H, params: P }); let a = null; s.frames.forEach((f, k) => { const r = net.step({ w: W, h: H, data: f.data.map((v) => v * 255) }); if (r.alarm[seg] && a === null) a = k; }); return a === null ? null : s.width[a] * 2 / S; };
console.log(JSON.stringify({ pol, geo, g, h: hT, kappa: kap, q: qq, thr, wc, hz, moving: run({ stripes: "moving", stripeHz: hz }) }));
