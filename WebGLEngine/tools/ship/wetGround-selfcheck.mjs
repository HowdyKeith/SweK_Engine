#!/usr/bin/env node
// WebGLEngine/tools/ship/wetGround-selfcheck.mjs -- Round WG, the arithmetic: render/wetGround.mjs against published optics and its own rules
//
// REGISTERED in docs/wet-ground.md section 1.2 (WG1, WG2). The shaders are held to this arithmetic by wetGroundRun-selfcheck.mjs.
//
// Run: node tools/ship/wetGround-selfcheck.mjs
// SABOTAGE, 18, each in a copy, restored and compared by checksum, all red in the end: A1 to A4 the optics (one polarisation twice, trapped without the square, trapped light lost, the diffuse weight dropped), A5 to A9 the water (real speed, dries in the rain, never full, 30 s, the film at once), A10 to A12 the patches (all alike, in steps, detail kept far away), A13 to A15 the shine
//   (flat as glass, grass like stone, added on top), A16 the sun out in the rain, A17 off leaves it wet, A18 a long frame counted whole. A11 WAS 0 RED: a seam lies on the edges of the grain's own squares, which the row never stepped across; it does since
"use strict";
import { WATER_N, DIFFUSE, TRAPPED, WET, WET_GLSL, fresnel, diffuseFresnel, wetAlbedo, pour, patch, share, holds, wetLook, gameWet } from "../../render/wetGround.mjs";
import { RAIN_OF } from "../../render/rainbowScene.js";

let n = 0, fails = 0;
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); }, near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

console.log("\n1. the optics");
/** The closed form for diffuse light on a smooth surface (Walsh 1926; as printed by Duntley 1942), typed in here apart from the module. */
const walsh = (m) => 0.5 + (m - 1) * (3 * m + 1) / (6 * (m + 1) ** 2) + m * m * (m * m - 1) ** 2 / (m * m + 1) ** 3 * Math.log((m - 1) / (m + 1)) - 2 * m ** 3 * (m * m + 2 * m - 1) / ((m * m + 1) * (m ** 4 - 1)) + 8 * m ** 4 * (m ** 4 + 1) / ((m * m + 1) * (m ** 4 - 1) ** 2) * Math.log(m);
ok("Fresnel head on is ((n - 1) / (n + 1))^2, everything at a graze, and at Brewster's angle half of the one polarisation that is left", near(fresnel(1), (1 / 7) ** 2) && fresnel(0) === 1 && (() => { const c = Math.cos(Math.atan(WATER_N)), r = (WATER_N ** 2 - 1) / (WATER_N ** 2 + 1); return near(fresnel(c), r * r / 2); })(), fresnel(1).toFixed(5));
ok("WG1 the film's reflectance for diffuse light is the closed form's, within 1e-4", near(DIFFUSE, walsh(WATER_N), 1e-4) && near(diffuseFresnel(1.5), walsh(1.5), 1e-4), `${DIFFUSE.toFixed(6)} and ${walsh(WATER_N).toFixed(6)}`);
{
    // the ground under a film, light followed bounce by bounce: what comes out is the closed sum
    const sum = (a) => { let inside = 1 - DIFFUSE, out = 0; for (let i = 0; i < 200; i++) { const up = inside * a; out += up * (1 - TRAPPED); inside = up * TRAPPED; } return out; };
    ok("wetAlbedo is the light followed bounce by bounce, and nothing trapped would be nothing gained", [0.05, 0.2, 0.5, 0.95].every((a) => near(wetAlbedo(a), sum(a), 1e-12)) && near(TRAPPED, 1 - (1 - DIFFUSE) / (16 / 9)));
    const lost = [0.1, 0.15, 0.2, 0.25, 0.3].map((a) => 1 - wetAlbedo(a) / a);
    ok("WG2 soaked ground of albedo 0.1 to 0.3 loses 40 to 50 percent of its light", lost.every((v) => v >= 0.4 && v <= 0.5), lost.map((v) => (100 * v).toFixed(1)).join(", "));
    ok("dark ground loses the larger share, and none gets lighter", [0.02, 0.1, 0.4, 0.8, 0.99].every((a, i, l) => wetAlbedo(a) < a && (i === 0 || wetAlbedo(a) / a > wetAlbedo(l[i - 1]) / l[i - 1])));
}
console.log("\n2. the water");
{
    let s = 0, t = 0; while (s < WET.most && t < 1000) { s = pour(s, 5, 0.1); t += 0.1; } 
    ok("at 5 mm/h the store is full after 14.4 s, ten times as fast as in life, and holds no more", near(t, 14.4, 0.11) && s === WET.most && pour(s, 40, 10) === WET.most && near(pour(0, 5, 1), 5 / 3600 * 10), `${t.toFixed(1)} s`);
    let d = WET.most; for (let i = 0; i < 200; i++) d = pour(d, 0, 0.1); ok("when the rain stops it falls by a factor e in 20 s, whatever the step, and ends at nothing", near(d, WET.most / Math.E, 1e-9) && near(pour(WET.most, 0, 20), WET.most / Math.E, 1e-12) && pour(9e-5, 0, 0.1) === 0);
    ok("dry, damp, soaked: the colour is fully wet at 0.05 mm, the film closes from there to 0.1 mm and the roughness goes from 0.9 to 0.08 with it", JSON.stringify(patch(0)) === '{"damp":0,"film":0,"rough":0.9}' && patch(0.05).damp === 1 && patch(0.05).film === 0 && patch(0.025).damp === 0.5 && near(patch(0.1).film, 1) && near(patch(0.1).rough, 0.08) && near(patch(0.075).rough, 0.49, 1e-9) && patch(9).damp === 1);
    const pts = Array.from({ length: 4000 }, (_, i) => share((i % 63) * 0.37 - 9, i * 0.0113 - 20)), mean = pts.reduce((a, b) => a + b, 0) / pts.length;
    ok("a patch holds 0.5 to 1.5 of the store, one on average, not all alike; the same place always the same", pts.every((v) => v >= 0.5 && v <= 1.5) && near(mean, 1, 0.03) && Math.max(...pts) > 1.25 && Math.min(...pts) < 0.75 && share(3.3, -7.1) === share(3.3, -7.1), `mean ${mean.toFixed(3)}, ${Math.min(...pts).toFixed(2)} to ${Math.max(...pts).toFixed(2)}`);
    ok("detail finer than a pixel is left out: far away every patch holds the store itself", share(3.3, -7.1, 2) === 1 && share(-80.2, 41, 5) === 1 && share(3.3, -7.1, 0.2) !== share(3.3, -7.1, 0));
    const smoothly = Array.from({ length: 500 }, (_, i) => Math.abs(share(-2 + i * 0.01, 0.4) - share(-2 + i * 0.01 + 1e-5, 0.4))); const edges = [0.9, 14].flatMap((f) => Array.from({ length: 40 }, (_, k) => (k - 20) / f)).flatMap((s) => [[s, 0.4, 1, 0], [0.4, s, 0, 1]].map(([x, y, i, j]) => Math.abs(share(x - 1e-7 * i, y - 1e-7 * j) - share(x + 1e-7 * i, y + 1e-7 * j)))); ok("no seams: a step of 0.01 mm changes the share by under 0.001, and across the edges of the grain's own squares, where one would be, by under 0.0001", Math.max(...smoothly) < 1e-3 && Math.max(...edges) < 1e-4, `${Math.max(...smoothly).toExponential(1)}, ${Math.max(...edges).toExponential(1)}`);
}
console.log("\n3. the look");
{
    const soil = [0.25, 0.16, 0.08], sky = { horizon: [0.2, 0.25, 0.32], zenith: [0.07, 0.1, 0.18] }, eye = (deg) => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180), 0], look = (mm, o = {}) => wetLook({ lit: soil, a: soil, n: [0, 1, 0], e: eye(o.deg ?? 40), mm, ...sky, sun: [0, 1, 0], ...o });
    ok("no water: the light it had, to the last bit", look(0).every((v, i) => v === soil[i]));
    ok("damp, with no film yet: the soaked colour and no shine", look(0.05).every((v, i) => near(v, wetAlbedo(soil[i]), 1e-12)));
    const c = Math.sin(40 * Math.PI / 180), F = fresnel(Math.hypot(c, 0.2)), up = 1;   // mirrored at 40 degrees up, past where the sky is all zenith (sine 0.6)
    ok("soaked: the wet colour less what the film turns away, and the mirrored sky, by hand", look(0.1).every((v, i) => { const s = sky.horizon[i] + (sky.zenith[i] - sky.horizon[i]) * up, m = s + ((sky.horizon[i] + sky.zenith[i]) / 2 - s) * 0.08; return near(v, wetAlbedo(soil[i]) * (1 - F) + F * m, 1e-12); }));
    const F0 = (deg) => look(0.1, { deg, a: [1e-9, 1e-9, 1e-9], lit: [0, 0, 0] })[2]; ok("the shine grows towards a graze, and the ground's unevenness keeps it under half of the sky even there", F0(5) > 2 * F0(30) && F0(30) > F0(80) && F0(1) < 0.5 * sky.horizon[2] && F0(1) > 0.2 * sky.horizon[2], [1, 5, 30, 80].map((d) => (F0(d) / sky.horizon[2]).toFixed(3)).join(", "));
    ok("green ground keeps a quarter of the shine, soil and stone all of it", holds([0.09, 0.16, 0.03]) === 0.25 && holds(soil) === 1 && holds([0.3, 0.3, 0.3]) === 1);
    const sun = (deg, shine) => look(0.1, { deg, sun: eye(180 - deg), shine })[0] - look(0.1, { deg, sun: eye(180 - deg) })[0]; ok("the sun's image: seen where it is mirrored, not elsewhere, none without sun", sun(40, 1) > 0.05 && near(look(0.1, { shine: 1, sun: [0, 0, 1] })[0], look(0.1)[0], 1e-4) && sun(40, 0) === 0, sun(40, 1).toFixed(3));
}
console.log("\n4. the game's switch");
{
    const r = {}, w = { state: "rain", sunDir: [0, 0.5, 0.8], zenithColor: [0.1, 0.2, 0.3] }, G = Object.assign(Object.create(Object.getPrototypeOf(gameWet)), gameWet, { mm: 0, out: { ...gameWet.out } }), go = (s, dt = 0.05) => { for (let i = 0; i < Math.round(s / dt); i++) G.frame(r, w, dt, RAIN_OF); };
    G.frame(r, { ...w, state: "clear" }, 0.05, RAIN_OF); ok("on from the start, and dry until it rains: the renderer gets null", gameWet.on === true && r.wet === null);
    go(15); ok("fifteen seconds of rain fill it; no sun while it rains; the sky overhead is the weather's", r.wet.mm === WET.most && r.wet.shine === 0 && r.wet.zenith === w.zenithColor);
    w.state = "clear"; go(20); ok("then it dries, by a factor e in 20 s, with the sun out", near(r.wet.mm, WET.most / Math.E, 1e-6) && r.wet.shine === 1 && (() => { w.sunDir = [0, -0.2, 1]; go(0.05); return r.wet.shine === 0; })());
    w.state = "snow"; const m = G.mm; go(1); ok("snow is no rain; a frame that hangs counts as one second at most", G.mm < m && (() => { const a = G.mm; G.frame(r, w, 60, RAIN_OF); return near(G.mm, a * Math.exp(-1 / 20), 1e-9); })());
    w.state = "storm"; go(3); const wet = r.wet !== null, said = G.set(false); go(1); ok("switched off it is dry at once and stays dry in the rain, and it says so", wet && r.wet === null && G.mm === 0 && /off/.test(said) && /on: /.test(G.set(true)) && (go(1), r.wet.mm > 0));
}
ok("the shader text carries the module's own numbers", [WATER_N, TRAPPED, (1 - DIFFUSE) * (1 - TRAPPED), WET.damp, WET.wetRough, WET.grass].every((v) => WET_GLSL.includes(v.toFixed(8))));
console.log(fails ? `\n[wetGround-selfcheck] ${fails} of ${n} FAILED` : `\n[wetGround-selfcheck] all ${n} passed`);
process.exit(fails ? 1 : 0);
