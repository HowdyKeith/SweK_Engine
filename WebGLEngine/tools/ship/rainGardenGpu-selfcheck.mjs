// WebGLEngine/tools/ship/rainGardenGpu-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Gate for render/rainGardenGpu.mjs and brain/flyRainCard.mjs. Registered: brain/FLY_RAIN_WORLD_WIP.md section 1.
//
// THE GARDEN ON THE CARD, HELD AGAINST THE ANSWER KEY. A headless browser draws the garden and the eye's 757 cells come back through the fly chat's own passes; node asks world/rainGarden.mjs for the same cells with 1,024 rays each,
// fine enough that what is left is the card's. Bounds are this gate's own (the registered G1 to G3 are the record's). Skips by name where no browser has WebGPU; the pure rows still run.
//   1 CAMERAS AND WORDS (pure)   2 STILL   3 WITH THE PREDATOR, THE RINGS, THE RAIN   4 A PERSON'S VIEW
// SABOTAGE LOG at the foot.
"use strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as GP from "../../render/rainGardenGpu.mjs";
import * as Y from "../../brain/flyRain.mjs";
import * as R from "../../world/rainGarden.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import { FACES } from "../../render/cubeBake.js";
import { runInEngineOrigin } from "./webgpuHarness.mjs";
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let failed = 0; const ok = (what, f) => { let r = false, e = ""; try { r = f(); } catch (x) { e = " -- threw: " + String(x.message).slice(0, 160); } if (r === true) console.log("  pass  " + what); else { failed++; console.log("  FAIL  " + what + (e || (r === false ? "" : " -- " + r))); } };
const refuses = (f, re) => { try { f(); } catch (e) { return re.test(e.message) || e.message; } return "nothing thrown"; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], done = () => { console.log(failed ? `rainGardenGpu-selfcheck: ${failed} FAILED` : "rainGardenGpu-selfcheck: all checks pass"); process.exit(failed ? 1 : 0); };
console.log("rainGardenGpu-selfcheck");

console.log(" 1 cameras and words");
ok("each face's frame gives cubeBake's own direction at every corner and in between, and its three axes are square to each other", () => GP.FACE_FRAMES.every((f, i) => dot(f.fwd, f.right) === 0 && dot(f.fwd, f.up) === 0 && dot(f.right, f.up) === 0 && [[-1, -1], [1, -0.5], [0.3, 0.9]].every(([u, v]) => FACES[i](u, v).every((x, k) => Math.abs(x - (f.fwd[k] + u * f.right[k] + v * f.up[k])) < 1e-12))));
ok("a person's camera looks at its target, its right is to the right and up is up, 45 degrees high", () => { const c = GP.cameraFrame([0, 1, 5], [0, 1, 0], 45, 2); return dot(c.fwd, [0, 0, -1]) === 1 && c.right[0] > 0 && c.up[1] > 0 && Math.abs(Math.atan(c.up[1]) - Math.PI / 8) < 1e-12 && Math.abs(c.right[0] / c.up[1] - 2) < 1e-12; });
ok("a camera at its own target or looking straight down, too many bodies, and a missing device are refused by name", () => [refuses(() => GP.cameraFrame([1, 1, 1], [1, 1, 1], 45, 1), /cameraFrame/), refuses(() => GP.cameraFrame([1, 9, 1], [1, 1, 1], 45, 1), /cameraFrame/), refuses(() => GP.viewWords(GP.FACE_FRAMES[0], [0, 1, 0], 64, { bodies: Array(11).fill({ c: [0, 0, 0], r: 1, colour: [0, 0, 0] }) }), /11 bodies/)].find((x) => x !== true) ?? true);
ok("the view's words: a pixel's angle, the least half-width of a streak, the switches, the bodies", () => { const w = GP.viewWords(GP.FACE_FRAMES[2], [1, 2, 3], 256, { t: 7, ball: { c: [4, 5, 6], r: 1.5 }, wet: true, rings: true, gain: 3, bodies: [{ c: [9, 8, 7], r: 2, colour: [0.1, 0.2, 0.3], shine: 0.5 }] }); return w.length === GP.VIEW_FLOATS && Math.abs(w[3] - 2 / 256) < 1e-9 && w[7] === 7 && Math.abs(w[11] - GP.STREAK.leastHalfPx * 2 / 256) < 1e-9 && w[15] === 1 && Array.from(w.slice(16, 20)).join() === "4,5,6,1.5" && w[20] === 1 && w[21] === 3 && w[23] === 1 && w[28] === 9 && w[31] === 2 && w[35] === 0.5 && GP.MAX_BODIES === 10; });
ok("the drops' words are the world's own drops: place, radius in cm, the fall in one frame", () => { const r = R.makeRain(10, 3), w = GP.dropWords(r, 4.2), p = R.dropAt(r, 17, 4.2); return w.length >= 5 * r.n && Math.abs(w[85] - p.x) < 1e-5 && Math.abs(w[86] - p.y) < 1e-5 && Math.abs(w[87] - p.z) < 1e-5 && Math.abs(w[88] - r.D[17] / 20) < 1e-7 && Math.abs(w[89] - r.v[17] * 0.01) < 1e-5 && GP.dropWords(null, 0).length === 5; });
ok("both shaders are built on the one world, and the world's constants are in it by value", () => GP.BACK_WGSL.startsWith(GP.WORLD_WGSL) && GP.RAIN_WGSL.startsWith(GP.WORLD_WGSL) && GP.WORLD_WGSL.includes(String(R.TRAPPED)) && !/\bNaN|undefined/.test(GP.BACK_WGSL + GP.RAIN_WGSL));

const SCRIPT = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js"), F = await import("/brain/flyEyeView.mjs"), V = await import("/brain/flyEngineView.mjs"), C = await import("/brain/flyRainCard.mjs"), R = await import("/world/rainGarden.mjs"), GP = await import("/render/rainGardenGpu.mjs");
    const cv = document.createElement("canvas"); cv.width = cv.height = 64; const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true }), gpu = dev.gpu, errs = []; gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error.message).slice(0, 300)));
    const E = await C.createRainEye({ gpu, eye: F.makeEye() }), P = V.makePose(), Q = V.makePose({ eye: [3, 1.2, -4], forward: [0.6, 0, 0.8] }), t = 5, film = R.stepWater(R.makeWater(0.15), R.makeRain(50, 3), 0, 5), rain = R.makeRain(50, 3), rings = R.stepRings(R.makeRings(), rain, 4.6, 5), ball = V.bodyAt(P, 60, 0, 6, 1.5), o = { errs };
    const see = async (P, w, x) => Array.from(await E.values(P, w, { t, ...x }));
    o.dry = await see(P, {}); o.wet = await see(P, { water: film }); o.turned = await see(Q, { water: film }); o.ball = await see(P, { water: film }, { ball }); o.rings = await see(P, { water: film, rings, t }); try { E.garden.setWorld({ rings }); o.noTime = "nothing thrown"; } catch (e) { o.noTime = e.message; }
    o.rain = []; for (let k = 0; k < 8; k++) o.rain.push(await see(P, { water: film, rain, t: t + k * 0.01 })); o.strong = await see(P, { water: film, rain, t }, { gain: 4 }); o.rainBall = await see(P, { water: film, rain, t }, { ball }); o.drops = E.garden.drops;
    o.flight = (await C.cardFlight(E, { kind: "loom", R: 50, seed: 3 }, { only: [0, 150] })).values.map((v) => Array.from(v)); { const Y = await import("/brain/flyRain.mjs"), r = Y.flightRows("loom")[150]; o.flightStill = await see(P, { water: R.makeWater(R.steadyFilm(50)) }, { ball: V.bodyAt(P, r.az, r.el, r.dist, 1.5) }); }
    const W = 64, H = 48, view = async (world, opts) => { E.garden.setWorld(world); const tex = gpu.createTexture({ size: [W, H], format: "rgba8unorm", usage: 17 }), enc = gpu.createCommandEncoder(), b = gpu.createBuffer({ size: 256 * H, usage: 9 }); E.garden.encodeView(enc, tex.createView(), "rgba8unorm", GP.cameraFrame(a.cam[0], a.cam[1], 50, W / H), H, { t, ...opts }); enc.copyTextureToBuffer({ texture: tex }, { buffer: b, bytesPerRow: 256 }, [W, H]); gpu.queue.submit([enc.finish()]); await b.mapAsync(1); const r = Array.from(new Uint8Array(b.getMappedRange())); b.destroy(); tex.destroy(); return r; };
    o.view = await view({ water: film, rings, t }, { ball }); o.body = await view({ water: film, rings, t }, { ball, bodies: [{ c: a.cam[1], r: 0.8, colour: [0.9, 0.1, 0.1] }] }); o.sameEye = await see(P, { water: film }, { bodies: [{ c: ball.c, r: 1.5, colour: [1, 0, 0] }] });
    E.destroy(); dev.destroy(); return o;
}`, cam = [[-9, 6, 8], [2, 1, -1]];
const run = await runInEngineOrigin({ engineRoot: ENG, script: SCRIPT, args: { cam }, timeoutMs: 180000 });
if (!run.ok && run.skipped) { console.log("  SKIP  the card's rows: " + run.reason); done(); }
ok("the garden draws in a browser with no device error", () => run.ok && run.result.errs.length === 0 || String(run.reason || run.result.errs.join(" | ")).slice(0, 400)); if (!run.ok) done();
const o = run.result, eye = F.makeEye(), fine = Y.makeConeEye(eye, 1024), E = Y.makeConeEye(eye), P = V.makePose(), Q = V.makePose({ eye: [3, 1.2, -4], forward: [0.6, 0, 0.8] }), film = R.stepWater(R.makeWater(0.15), R.makeRain(50, 3), 0, 5), rain = R.makeRain(50, 3), rings = R.ringAges(R.stepRings(R.makeRings(), rain, 4.6, 5), 5), ball = V.bodyAt(P, 60, 0, 6, 1.5);
const off = (a, b) => { const d = a.map((x, i) => 255 * Math.abs(x - b[i])); return { mean: d.reduce((s, x) => s + x, 0) / d.length, most: Math.max(...d) }; }, close = (a, b, mean, most) => { const d = off(a, b); return d.mean <= mean && d.most <= most || `mean ${d.mean.toFixed(3)}, most ${d.most.toFixed(3)} grey levels`; }, less = (a, b) => a.map((x, i) => x - b[i]);

console.log(" 2 still");
const wet = Y.backdrop(fine, { water: film }, P, 5);
ok("dry ground: 757 cells within 0.1 grey levels of the key on average and 2 at most", () => close(o.dry, Y.backdrop(fine, {}, P, 5).values, 0.1, 2));
ok("ground wetted unevenly by five seconds of rain: the same bounds; and it is not the dry picture", () => { const r = close(o.wet, wet.values, 0.1, 2); return r === true ? off(o.wet, o.dry).mean > 2 : r; });
ok("from another place, turned: the same bounds", () => close(o.turned, Y.backdrop(fine, { water: film }, Q, 5).values, 0.1, 2));

console.log(" 3 with the predator, the rings, the rain");
ok("the predator is where the key has it and as big (its change of the picture, within 0.15 on average and 3 at most)", () => { const k = Y.withBall(fine, wet, ball); return off(k, wet.values).most > 40 ? close(less(o.ball, o.wet), less(Array.from(k), Array.from(wet.values)), 0.15, 3) : "the key's predator does not show"; });
ok("the rings' change of the picture is the key's (r at least 0.95, slope 0.9 to 1.1)", () => { const k = Y.withRings(fine, wet, { water: film, rings, ball: null }, Y.ringRays(fine, wet)), g = Y.agreement(less(Array.from(k), Array.from(wet.values)), less(o.rings, o.wet)); return g.r >= 0.95 && g.slope > 0.9 && g.slope < 1.1 || `r ${g.r.toFixed(3)}, slope ${g.slope.toFixed(3)}`; });
const change = (v, base, opts) => less(Array.from(Y.withRain(E, P, rain, 5, base, opts)), Array.from(base)), rainKey = [], rainCard = []; for (let k = 0; k < 8; k++) { rainKey.push(...less(Array.from(Y.withRain(E, P, rain, 5 + k * 0.01, wet.values)), Array.from(wet.values))); rainCard.push(...less(o.rain[k], o.wet)); }
ok("the rain's change of the picture over 8 frames is the key's (r at least 0.95, slope 0.85 to 1.15), and every drop is drawn", () => { const g = Y.agreement(rainKey, rainCard); return o.drops === rain.n && g.r >= 0.95 && g.slope > 0.85 && g.slope < 1.15 || `r ${g.r.toFixed(3)}, slope ${g.slope.toFixed(3)}, ${o.drops} drops`; });
ok("four times the gain, four times the change (within 6 percent)", () => { const g = Y.agreement(less(o.rain[0], o.wet), less(o.strong, o.wet)); return Math.abs(g.slope / 4 - 1) < 0.06 && g.r > 0.99 || `slope ${g.slope}`; });
ok("the predator hides the drops behind it on the card too: in its middle cell there is less rain than without it, as in the key", () => { let c = 0, b = 99; for (let i = 0; i < eye.n; i++) { const q = F.angleDeg(eye.dirs.slice(3 * i, 3 * i + 3), F.dirOf(60, 0)); if (q < b) { b = q; c = i; } } const k = Y.withBall(E, Y.backdrop(E, { water: film }, P, 5), ball), key = change(k, k, { ball })[c], card = o.rainBall[c] - o.ball[c], loose = change(k, k, {})[c]; return Math.abs(card - key) < Math.abs(card - loose) || `card ${card}, key ${key}, not hidden ${loose}`; });
ok("cardFlight flies the registered flight: its first frame and frame 150 are the key's, the predator grown between them", () => { const kit = { ...Y.makeKit([{ x: 1, y: 1 }]) }, k = Y.flightValues(kit, { kind: "loom", R: 50, seed: 3 }).values; const a = close(o.flight[0], Array.from(k[0]), 2, 14), b = close(o.flight[1], Array.from(k[150]), 2, 14); return a === true && b === true && off(o.flight[0], o.flight[1]).most > 60 || `${a}; ${b}`; });

ok("...with the registered rain falling in it: what frame 150 adds to the same picture without rain is the key's rain for that seed and moment (r at least 0.9, slope 0.8 to 1.2)", () => { const w = R.makeWater(R.steadyFilm(50)), row = Y.flightRows("loom")[150], b = V.bodyAt(P, row.az, row.el, row.dist, 1.5), k = Y.withBall(E, Y.backdrop(E, { water: w }, P, 5), b), g = Y.agreement(less(Array.from(Y.withRain(E, P, R.makeRain(50, 3), 6.5, k, { ball: b })), Array.from(k)), less(o.flight[1], o.flightStill)); return g.r >= 0.9 && g.slope > 0.8 && g.slope < 1.2 || `r ${g.r}, slope ${g.slope}`; });
ok("rings handed over without the time are refused by name, not drawn as nothing", () => /setWorld: rain and rings need t/.test(o.noTime) || o.noTime);

console.log(" 4 a person's view");
const at = (px, i, j) => [0, 1, 2].map((k) => px[256 * j + 4 * i + k]), fr = GP.cameraFrame(...cam, 50, 64 / 48);
ok("the picture is the key's colour pixel by pixel, the right way up and round (3,072 pixels, within 1.5 levels on average)", () => { let s = 0, n = 0; for (let j = 0; j < 48; j++) for (let i = 0; i < 64; i++) { const u = ((i + 0.5) / 64) * 2 - 1, v = 1 - ((j + 0.5) / 48) * 2, d = [0, 1, 2].map((k) => fr.fwd[k] + u * fr.right[k] + v * fr.up[k]), l = Math.hypot(...d), c = R.look({ water: film, rings, ball }, cam[0], d.map((x) => x / l), (2 * Math.hypot(...fr.up)) / 48, 5); at(o.view, i, j).forEach((x, k) => { s += Math.abs(x - 255 * c[k]); n++; }); } return s / n < 1.5 || s / n; });
ok("a body handed to the person's view shows there, in the middle, in its colour", () => { const a = at(o.body, 32, 24), b = at(o.view, 32, 24); return a[0] > 1.5 * a[1] && a.join() !== b.join() || `${a} against ${b}`; });
ok("and never in the fly's eye, even one standing where the predator stands", () => o.sameEye.join() === o.wet.join());
done();

// SABOTAGE LOG. One fault each in render/rainGardenGpu.mjs or brain/flyRainCard.mjs, in an overlay copy: 12 of 12 RED, the untouched control 0 red. Rows gone red in brackets.
//   a hash constant changed in the shader (8) | faces upside down (8) | streaks twice as strong (1) | drops not hidden by the predator (1) | rings off (1) | half the drops drawn (1) | the time not asked for (1) | soil without grit (3)
//   a person sees left for right (1) | the pose not passed on (1)
//   a person's bodies drawn for the fly: GREEN at first (the body stood on the fly's left, which this eye does not see). It now stands where the predator does: 1 red.
//   the card's flights without rain: GREEN at first (the flight row's bound is wider than rain). The row "with the registered rain falling in it" was added for it: 1 red.
