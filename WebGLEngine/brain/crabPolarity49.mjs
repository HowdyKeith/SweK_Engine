// WebGLEngine/brain/crabPolarity49.mjs -- Round 49's worker (registered BEFORE the run, brain/STEALTH_ROUNDS_WIP.md).
//   node brain/crabPolarity49.mjs A <polarity> <contrast>  -> Part A: the full model S1 with that polarity on the collision course r/v 0.6 (alarm sizes of the light plain, static and moving ellipses)
//   node brain/crabPolarity49.mjs B <polarity> <rv|exp> <light|dark> -> Part B: the RECEDING light or dark ellipse (collision-course sequence reversed at r/v, or the 10 s exponential contraction) at contrast 1.0: the alarm size or null.
import * as C from "./crabMlg1.mjs";
import { loomingEllipse } from "./stealthLoomStimuli.mjs";
const S = 4, W = 180 * S, H = 60 * S, fps = 30, seg = 4, part = process.argv[2], pol = process.argv[3];
if (!["on", "off", "both"].includes(pol)) throw new Error("crabPolarity49: polarity on, off or both");
const P = { polarity: pol, driftGain: 100, driftScope: "segment", textureGain: 3, textureScale: 30, textureMotion: 100 };
const run = (s) => { const net = C.createNetwork({ W, H, params: P }); let a = null; s.frames.forEach((f, k) => { const r = net.step({ w: W, h: H, data: f.data.map((v) => v * 255) }); if (r.alarm[seg] && a === null) a = k; }); return { size: a === null ? null : s.width[a] * 2 / S, frame: a }; };
if (part === "A") {
    const wc = Number(process.argv[4]), mk = (o) => loomingEllipse({ rv: 0.6, w: W, h: H, fovDeg: 144, step: 1 / fps, startPx: 7 * S, endPx: 37 * S, cx: 45 * S, cy: H / 2, wc, ...o });
    console.log(JSON.stringify({ part, pol, wc, none: run(mk({ plain: "light" })).size, static: run(mk({ stripes: "static" })).size, moving: run(mk({ stripes: "moving" })).size }));
} else if (part === "B") {
    const rvArg = process.argv[4], plain = process.argv[5];
    if (!["light", "dark"].includes(plain)) throw new Error("crabPolarity49: light or dark");
    let s;
    if (rvArg === "exp") { const N = 300, widths = Array.from({ length: N }, (_, k) => 7 * S * Math.pow(37 / 7, k / (N - 1))).reverse(); s = loomingEllipse({ widths, w: W, h: H, fovDeg: 144, step: 1 / fps, cx: 45 * S, cy: H / 2, wc: 1, plain }); }
    else s = loomingEllipse({ rv: Number(rvArg), w: W, h: H, fovDeg: 144, step: 1 / fps, startPx: 7 * S, endPx: 37 * S, cx: 45 * S, cy: H / 2, wc: 1, plain, receding: true });
    console.log(JSON.stringify({ part, pol, stim: rvArg, plain, ...run(s) }));
} else throw new Error("crabPolarity49: A or B");
