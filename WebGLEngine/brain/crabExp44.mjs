// WebGLEngine/brain/crabExp44.mjs -- Round 44's worker (registered BEFORE the run, brain/STEALTH_ROUNDS_WIP.md): the full model on the 10 s exponential stimulus (Round 9's construction at 720 x 240).
//   node brain/crabExp44.mjs <g> <h> <kappa> <q> <contrast> -> a JSON line (alarm sizes in degrees of the first alarm, null for none).
import * as C from "./crabMlg1.mjs";
import { loomingEllipse } from "./stealthLoomStimuli.mjs";
const S = 4, W = 180 * S, H = 60 * S, fps = 30, N = 300, [g, hT, kap, qq, wc] = [Number(process.argv[2]), Number(process.argv[3]), Number(process.argv[4]), Number(process.argv[5]), Number(process.argv[6])], seg = 4;
const widths = Array.from({ length: N }, (_, k) => 7 * S * Math.pow(37 / 7, k / (N - 1)));
const mk = (o) => loomingEllipse({ widths, w: W, h: H, fovDeg: 144, step: 1 / fps, cx: 45 * S, cy: H / 2, wc, ...o });
const run = (o) => { const s = mk(o), net = C.createNetwork({ W, H, params: { driftGain: g, driftScope: "segment", textureGain: hT, textureScale: kap, textureMotion: qq } }); let a = null; s.frames.forEach((f, k) => { const r = net.step({ w: W, h: H, data: f.data.map((v) => v * 255) }); if (r.alarm[seg] && a === null) a = k; }); return a === null ? null : s.width[a] * 2 / S; };
console.log(JSON.stringify({ g, h: hT, kappa: kap, q: qq, wc, exp: true, none: run({ plain: "light" }), static: run({ stripes: "static" }), moving: run({ stripes: "moving" }) }));
