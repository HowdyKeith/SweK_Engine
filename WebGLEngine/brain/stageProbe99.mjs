// WebGLEngine/brain/stageProbe99.mjs -- Round 99 of brain/STEALTH_ROUNDS_WIP.md, written BEFORE it was run: where in the base crab network (g 0, q 0) do up- and down-moving bands differ? For G1 (247.5:0.5, segment 11) and G2 (292.5:0.6, segment 13), contrasts 0.2 to 1, bands down (+4 Hz) and up (-4 Hz), prints the mean over frames 1 to 299 of (a) the static texture term h S / (1 + T / kappa) of the segment (h 1, kappa 300; crabMlg1.segmentTexture and segmentTextureEnergy: a function of the frame alone), (b) the network's grouping drive m (polarity "on", g 0, q 0, h 1, theta 0.03 at G1 and 0.1 at G2, vertical mode irrelevant) and the adaptive c, and the up / down ratio of each.
//   node brain/stageProbe99.mjs
import * as C from "./crabMlg1.mjs";
import { loomingEllipse } from "./stealthLoomStimuli.mjs";
const S = 4, W = 180 * S, H = 60 * S, fps = 30, CS = [0.2, 0.4, 0.6, 0.8, 1], R = {};
for (const [name, AZ, rv, th] of [["G1", 247.5, 0.5, 0.03], ["G2", 292.5, 0.6, 0.1]]) {
  const j = Math.round(AZ / 22.5), cols = C.segmentColumns(j, W, { segments: 16, segmentDeg: 37.5 }), sw = cols.length;
  const L = (f) => { const a = new Float32Array(sw * H); for (let y = 0; y < H; y++) for (let i = 0; i < sw; i++) a[y * sw + i] = f.data[y * W + cols[i]] * 255; return a; };
  for (const c of CS) {
    const row = {};
    for (const [kind, hz] of [["down", 4], ["up", -4]]) {
      const s = loomingEllipse({ rv, w: W, h: H, fovDeg: 144, step: 1 / fps, startPx: 7 * S, endPx: 37 * S, cx: AZ * S / 2, cy: H / 2, wc: c, stripes: "moving", stripeHz: hz });
      const net = C.createNetwork({ W, H, params: { polarity: "on", driftGain: 0, driftScope: "segment", textureGain: 1, textureScale: 300, textureMotion: 0, driveThreshold: th, thresholdStage: "before" } });
      let tex = 0, m = 0, cc = 0, n = 0;
      s.frames.forEach((f, k) => { const r = net.step({ w: W, h: H, data: f.data.map((v) => v * 255) }); if (k >= 1) { const Lk = L(f); tex += C.segmentTexture(Lk, sw, H) / (1 + C.segmentTextureEnergy(Lk, sw, H) / 300); m += r.m[j]; cc += r.c[j]; n++; } });
      row[kind] = [tex / n, m / n, cc / n];
    }
    R[`${name} ${c}`] = row; console.log(`${name} contrast ${c}: texture term down ${row.down[0].toFixed(4)} up ${row.up[0].toFixed(4)} ratio ${(row.up[0] / row.down[0]).toFixed(3)}; m down ${row.down[1].toFixed(3)} up ${row.up[1].toFixed(3)} ratio ${(row.up[1] / row.down[1]).toFixed(3)}; c down ${row.down[2].toFixed(3)} up ${row.up[2].toFixed(3)} ratio ${(row.up[2] / row.down[2]).toFixed(3)}`);
  }
}
const mr = (g, i) => [0.6, 0.8, 1].reduce((a, c) => a + R[`${g} ${c}`].up[i] / R[`${g} ${c}`].down[i], 0) / 3, p1 = ["G1", "G2"].every((g) => Math.abs(mr(g, 0) - 1) >= 0.05);
console.log(`mean up/down ratio over contrasts 0.6, 0.8, 1: texture term G1 ${mr("G1", 0).toFixed(3)} G2 ${mr("G2", 0).toFixed(3)}; m G1 ${mr("G1", 1).toFixed(3)} G2 ${mr("G2", 1).toFixed(3)}; c G1 ${mr("G1", 2).toFixed(3)} G2 ${mr("G2", 2).toFixed(3)}`);
console.log(`P1 (texture-term up/down ratio differs from 1 by at least 5 percent at both geometries) ${p1}`);
