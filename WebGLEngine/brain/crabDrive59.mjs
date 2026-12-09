// WebGLEngine/brain/crabDrive59.mjs -- Round 59's worker (registered BEFORE the run, brain/STEALTH_ROUNDS_WIP.md): the raw (undivided) drive of segment 11 over one collision-course sequence, for the light plain ellipse and the moving-down stripes at contrasts 0.2 and 1.
//   node brain/crabDrive59.mjs <r/v in s> -> one JSON line: { rv, cases: [{ kind, wc, size: [deg per frame], x: [m / n_cell per frame], alarmSize }] }.
// The network is the printed one with polarity "on" and NO divisive terms, so m is the raw drive the threshold of Rounds 55 to 58 acts on; alarmSize is that undivided network's first alarm (degrees; null for none).
import * as C from "./crabMlg1.mjs";
import { loomingEllipse } from "./stealthLoomStimuli.mjs";
const rv = Number(process.argv[2]); if (process.argv.length !== 3 || !(rv > 0)) throw new Error("crabDrive59: one argument, r/v above 0");
const S = 4, W = 180 * S, H = 60 * S, fps = 30, AZ = 247.5, seg = Math.round(AZ / 22.5), ncell = Math.round(37.5 * 2) * H, cases = [];
for (const [kind, o] of [["plain", { plain: "light" }], ["moving", { stripes: "moving" }]]) for (const wc of [0.2, 1]) {
    const s = loomingEllipse({ rv, w: W, h: H, fovDeg: 144, step: 1 / fps, startPx: 7 * S, endPx: 37 * S, cx: AZ * S / 2, cy: H / 2, wc, ...o }), net = C.createNetwork({ W, H, params: { polarity: "on" } }), size = [], x = []; let alarm = null;
    s.frames.forEach((f, k) => { const r = net.step({ w: W, h: H, data: f.data.map((v) => v * 255) }); size.push(s.width[k] * 2 / S); x.push(r.m[seg] / ncell); if (r.alarm[seg] && alarm === null) alarm = size[k]; });
    cases.push({ kind, wc, size, x, alarmSize: alarm });
}
console.log(JSON.stringify({ rv, cases }));
