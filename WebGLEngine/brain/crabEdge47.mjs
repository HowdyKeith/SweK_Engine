// WebGLEngine/brain/crabEdge47.mjs -- Round 47's worker (registered BEFORE the run, brain/STEALTH_ROUNDS_WIP.md): is the stripes' edge content the cause of the early alarm? Full model S1 (g 100, h 3, kappa 30, q 100) on the 10 s exponential (14 to 74 degrees at 720 x 240).
//   node brain/crabEdge47.mjs <base|blur15|blur30|cycles1> <contrast> -> a JSON line: the alarm size (degrees, null for none) and frame of the plain, static-striped and moving-striped stimuli.
import * as C from "./crabMlg1.mjs";
import { loomingEllipse } from "./stealthLoomStimuli.mjs";
const S = 4, W = 180 * S, H = 60 * S, fps = 30, N = 300, seg = 4, [variant, wc] = [process.argv[2], Number(process.argv[3])];
const VAR = { base: {}, blur15: { stripeBlur: 0.15 }, blur30: { stripeBlur: 0.3 }, cycles1: { cycles: 1 } };
if (!VAR[variant]) throw new Error("crabEdge47: base, blur15, blur30 or cycles1");
const widths = Array.from({ length: N }, (_, k) => 7 * S * Math.pow(37 / 7, k / (N - 1)));
const mk = (o) => loomingEllipse({ widths, w: W, h: H, fovDeg: 144, step: 1 / fps, cx: 45 * S, cy: H / 2, wc, ...o });
const P = { driftGain: 100, driftScope: "segment", textureGain: 3, textureScale: 30, textureMotion: 100 };
const run = (o) => { const s = mk(o), net = C.createNetwork({ W, H, params: P }); let a = null; s.frames.forEach((f, k) => { const r = net.step({ w: W, h: H, data: f.data.map((v) => v * 255) }); if (r.alarm[seg] && a === null) a = k; }); return { size: a === null ? null : s.width[a] * 2 / S, frame: a }; };
console.log(JSON.stringify({ variant, wc, plain: run({ plain: "light" }), static: run({ stripes: "static", ...VAR[variant] }), moving: run({ stripes: "moving", ...VAR[variant] }) }));
