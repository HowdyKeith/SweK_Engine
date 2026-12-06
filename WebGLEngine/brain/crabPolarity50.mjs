// WebGLEngine/brain/crabPolarity50.mjs -- Round 50's worker (registered BEFORE the run, brain/STEALTH_ROUNDS_WIP.md): crabOrder39.mjs with polarity "on" and the LIGHT plain control, nothing else changed.
//   node brain/crabPolarity50.mjs <g> <h> <kappa> <q> <contrast> <azimuth in degrees> <r/v in s> -> a JSON line.
import * as C from "./crabMlg1.mjs";
import { loomingEllipse } from "./stealthLoomStimuli.mjs";
const S = 4, W = 180 * S, H = 60 * S, fps = 30, [g, hT, kap, qq, wc, AZ, rv] = process.argv.slice(2, 9).map(Number), P = { polarity: "on", driftGain: g, driftScope: "segment", textureGain: hT, textureScale: kap, textureMotion: qq }, seg = Math.round(AZ / 22.5);
if (process.argv.length !== 9 || [g, hT, kap, qq, wc, AZ, rv].some((x) => !Number.isFinite(x))) throw new Error("crabPolarity50: seven numeric arguments");
const mk = (o) => loomingEllipse({ rv, w: W, h: H, fovDeg: 144, step: 1 / fps, startPx: 7 * S, endPx: 37 * S, cx: AZ * S / 2, cy: H / 2, wc, ...o });
const run = (o) => { const s = mk(o), net = C.createNetwork({ W, H, params: P }); let a = null; s.frames.forEach((f, k) => { const r = net.step({ w: W, h: H, data: f.data.map((v) => v * 255) }); if (r.alarm[seg] && a === null) a = k; }); return a === null ? null : s.width[a] * 2 / S; };
console.log(JSON.stringify({ pol: "on", g, h: hT, kappa: kap, q: qq, wc, az: AZ, rv, none: run({ plain: "light" }), static: run({ stripes: "static" }), moving: run({ stripes: "moving" }) }));
