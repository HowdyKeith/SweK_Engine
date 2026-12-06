// WebGLEngine/brain/crabEarly46.mjs -- Round 46's worker (registered BEFORE the run, brain/STEALTH_ROUNDS_WIP.md): the early alarm of the moving stripes on the 10 s exponential, four variants, full model S1 (g 100, h 3, kappa 30, q 100).
//   node brain/crabEarly46.mjs <base|delay|start28|slow> <contrast> -> a JSON line: for the plain ellipse and the moving-stripe stimulus, the alarm size (degrees), the alarm frame, the drift D^ at the alarm frame and its maximum before and over the trial.
import * as C from "./crabMlg1.mjs";
import { loomingEllipse } from "./stealthLoomStimuli.mjs";
const S = 4, W = 180 * S, H = 60 * S, fps = 30, N = 300, seg = 4, [variant, wc] = [process.argv[2], Number(process.argv[3])];
if (!["base", "delay", "start28", "slow"].includes(variant)) throw new Error("crabEarly46: base, delay, start28 or slow");
const start = variant === "start28" ? 14 * S : 7 * S, widths = Array.from({ length: N }, (_, k) => start * Math.pow(37 * S / start, k / (N - 1)));
const mk = (o) => loomingEllipse({ widths, w: W, h: H, fovDeg: 144, step: 1 / fps, cx: 45 * S, cy: H / 2, wc, ...o });
const P = { driftGain: 100, driftScope: "segment", textureGain: 3, textureScale: 30, textureMotion: 100 };
const run = (o) => { const s = mk(o), net = C.createNetwork({ W, H, params: P }); let a = null, dAt = null, dMaxBefore = 0, dMax = 0; s.frames.forEach((f, k) => { const r = net.step({ w: W, h: H, data: f.data.map((v) => v * 255) }); const d = r.D[seg]; if (a === null) dMaxBefore = Math.max(dMaxBefore, d); dMax = Math.max(dMax, d); if (r.alarm[seg] && a === null) { a = k; dAt = d; } }); return { size: a === null ? null : s.width[a] * 2 / S, frame: a, dAt, dMaxBefore, dMax }; };
const moving = variant === "delay" ? { stripes: "moving", stripeDelay: 3 } : variant === "slow" ? { stripes: "moving", stripeHz: 1 } : { stripes: "moving" };
console.log(JSON.stringify({ variant, wc, plain: run({ plain: "light" }), moving: run(moving) }));
