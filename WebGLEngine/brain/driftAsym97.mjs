// WebGLEngine/brain/driftAsym97.mjs -- Round 97 of brain/STEALTH_ROUNDS_WIP.md, written BEFORE it was run: why do the direction-blind crab variants (Round 95) give up-moving bands a LOWER response than down-moving ones? The drift terms read D^ = f(s) / (C2 + 1e-9) with s = the segment's vertical flux (crabMlg1.segmentDrift). For the "vertical" mode f = |s|. This prints, for G1 (247.5:0.5, segment 11) and G2 (292.5:0.6, segment 13), contrasts 0.2 to 1, bands moving down (+4 Hz), up (-4 Hz) and static, the mean over frames 1 to 299 of s / C2 (signed), |s| / C2, and the up / down ratio of the mean |s| / C2. No network is run, only the stimulus and segmentDrift.
//   node brain/driftAsym97.mjs
import * as C from "./crabMlg1.mjs";
import { loomingEllipse } from "./stealthLoomStimuli.mjs";
const S = 4, W = 180 * S, H = 60 * S, fps = 30, CS = [0.2, 0.4, 0.6, 0.8, 1];
const out = {};
for (const [name, AZ, rv] of [["G1", 247.5, 0.5], ["G2", 292.5, 0.6]]) {
  const j = Math.round(AZ / 22.5), cols = C.segmentColumns(j, W, { segments: 16, segmentDeg: 37.5 }), sw = cols.length;
  const L = (f) => { const a = new Float32Array(sw * H); for (let y = 0; y < H; y++) for (let i = 0; i < sw; i++) a[y * sw + i] = f.data[y * W + cols[i]] * 255; return a; };
  for (const c of CS) {
    const row = {};
    for (const [kind, o] of [["down", { stripes: "moving", stripeHz: 4 }], ["up", { stripes: "moving", stripeHz: -4 }], ["static", { stripes: "static" }]]) {
      const s = loomingEllipse({ rv, w: W, h: H, fovDeg: 144, step: 1 / fps, startPx: 7 * S, endPx: 37 * S, cx: AZ * S / 2, cy: H / 2, wc: c, ...o });
      let a = 0, b = 0, n = 0; for (let k = 1; k < s.frames.length; k++) { const d = C.segmentDrift(L(s.frames[k]), L(s.frames[k - 1]), sw, H), q = d.s / (d.c2 + 1e-9); a += q; b += Math.abs(q); n++; }
      row[kind] = [a / n, b / n];
    }
    out[`${name} ${c}`] = row; console.log(`${name} contrast ${c}: s/C2 down ${row.down[0].toExponential(3)} up ${row.up[0].toExponential(3)} static ${row.static[0].toExponential(3)}; |s|/C2 down ${row.down[1].toExponential(3)} up ${row.up[1].toExponential(3)} static ${row.static[1].toExponential(3)}; up/down of |s|/C2 ${(row.up[1] / row.down[1]).toFixed(3)}`);
  }
}
const mr = (g) => [0.6, 0.8, 1].reduce((a, c) => a + out[`${g} ${c}`].up[1] / out[`${g} ${c}`].down[1], 0) / 3, r1 = mr("G1"), r2 = mr("G2");
console.log(`mean up/down ratio of |s|/C2 over contrasts 0.6, 0.8, 1: G1 ${r1.toFixed(3)}, G2 ${r2.toFixed(3)}`);
console.log(`P1 (ratio >= 1.10 at both geometries) ${r1 >= 1.10 && r2 >= 1.10} | P2 (ratio within 0.9..1.1 at both: no asymmetry in the drift estimate) ${r1 >= 0.9 && r1 <= 1.1 && r2 >= 0.9 && r2 <= 1.1}`);
console.log(`VERDICT: ${r1 >= 1.10 && r2 >= 1.10 ? "SUPPORTED" : "NOT SUPPORTED"} (the drift estimate itself is larger for up-moving than for down-moving bands by at least 10 percent at both geometries)`);
