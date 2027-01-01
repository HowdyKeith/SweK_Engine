// WebGLEngine/tools/ship/quickLives-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// GRADES THE SOONER TRAININGS (brain/rl/quickLives.mjs with compassQuick.cpp, brain/pinball/pinballQuick.mjs with pinballQuick.cpp) AND THE COMPASS FLY'S OWN LOOPS (brain/rl/compassFly.mjs). The one promise is the
// same answers to the bit as the plain way; speed is printed and never graded. Exports held: quickFly, quickView, quickOdours, quickly, COMPASS_SHA, COMPASS_WASM; quickTable, quickPinball, inUse, PINBALL_SHA, PINBALL_WASM.
// MEASURED 2027-01-01 on a 4-core cloud box, two at a time, a whole training reckoned from a few iterations, before and after: compass 579 s, 174 s; home 1,386 s, 303 s; home among typed landmarks 1,388 s, 343 s;
// many odours 452 s, 23 s; pinball round 8 746 s, 94 s; pinball round XR 944 s, 103 s.
// AT FULL LENGTH, 2027-01-01: the committed records of flyCompass PLASTIC 1, flyTrainedHome HOMEP 1, flySceneTrained HOMET 1 and the first drawn fly of flyMushroomMany came out again whole, every field; pinball 8's first brain too.
// BROKEN BY HAND, each alone in a scratch copy, 2027-01-01 (reds). The fly, JavaScript: last four compass neurons not seen, 11; no fresh start, 7; below nothing allowed, 1. WebAssembly: bump from the last heading, 9; not clamped,
// 1; 44 of 46 seen, 11; begun without what was learned, 1; heading left behind, 1; the homing fly given changed, 2; a fly that sees, learns or begins its own way taken on, 1 each. The looks: clock left out, 10; angle not
// wrapped, 17; everyone class 0, 9; one of the mixed scene's two, 1; a scene's own look taken, 10. Odours: level cells the wrong way, 3; one too few, 3; its own way taken, 1. quickly(): changes what it is given, 10; one scene
// for all options, 1; keeps any policy, 1. The ball: plain root, 6; wall's reach short, 9; flipper's, 10; old flipper tip kept, 11; no lock, 8; harder wall, 12; no cap, 9; no catch, 2; never still, 4; on after its end, 10;
// relaunch at the first strength, 4; two balls mixed, 12; a class made from one taken on, 1; XR's own numbers, 1; hypot not asked about, 1; sims left plain, 1. Either source changed and not its text, 1; a round the old way, 1.
// "NEARLY STILL" TAKEN FOR STILL WAS 0 AT FIRST: no ball of the 135 came that close, so the 81 were added, then 1. Four unbroken controls: 0. FUSED ADDS ALLOWED, 0, AND NOT A HOLE: the built file is byte for byte the same, the
// compiler fuses nothing here; -ffp-contract=off stays as a belt.
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as Q from "../../brain/rl/quickLives.mjs";
import * as PQ from "../../brain/pinball/pinballQuick.mjs";
import { CompassFly, NE, ANGLE, BUMP, STEER } from "../../brain/rl/compassFly.mjs";
import { ClassGainFly } from "../../brain/rl/classGainFly.mjs";
import { CompassEnv, NR, GOAL, CLOCK, MAX_TURN, wrap } from "../../brain/rl/compassEnv.mjs";
import { HomeEnv } from "../../brain/rl/homeEnv.mjs";
import { HomeTrainEnv } from "../../brain/rl/homeTrainEnv.mjs";
import { HomingTrainFly } from "../../brain/rl/homingTrainFly.mjs";
import { TypedCompassEnv, TypedHomeEnv, MODES } from "../../brain/rl/typedSceneEnv.mjs";
import { TypedHomeTrainEnv } from "../../brain/rl/typedHomeTrainEnv.mjs";
import { MixedHomeTrainEnv } from "../../brain/rl/mixedHomeTrainEnv.mjs";
import { PnOdorEnv } from "../../brain/rl/pnOdorEnv.mjs";
import { PER_ODOUR } from "../../brain/rl/manyPnOdorEnv.mjs";
import { FlightPolicy, evaluate, trainDockES } from "../../brain/rl/dockPolicy.js";
import { STILL_SPEED, DT } from "../../brain/pinball/pinballSim.mjs";
import { PinballSimV, makeVariant } from "../../brain/pinball/pinballVariant.mjs";
import { PinballSimX, makeVariantX } from "../../brain/pinball/pinballVariantX.mjs";
import { PinballSimXR } from "../../brain/pinball/pinballVariantXR.mjs";
import * as C from "./flyCompass.mjs";
import * as M from "./flyMushroomMany.mjs";
import * as P8 from "./pinball8.mjs";
import * as P9 from "./pinball9.mjs";
import * as P12 from "./pinball12.mjs";
import * as PXR from "./pinballXR.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.join(HERE, "..", "..");
let fails = 0;
const ok = (name, cond, detail = "") => { console.log((cond ? "  PASS  " : "  FAIL  ") + name + (detail ? "   " + detail : "")); if (!cond) fails++; };
const J = JSON.stringify, same = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i])), sha = (f) => crypto.createHash("sha256").update(fs.readFileSync(path.join(ENG, f))).digest("hex").slice(0, 16);
const without = async (key, value, on, file) => { const was = on[key]; on[key] = value; try { const m = await import(`../../${file}?without=${key}`); return await m; } finally { on[key] = was; } };

console.log("1. the built files are their sources', and run here");
ok("the compass loops were built from the compassQuick.cpp beside them", sha("brain/rl/compassQuick.cpp") === Q.COMPASS_SHA, Q.COMPASS_SHA);
ok("the pinball step was built from the pinballQuick.cpp beside it", sha("brain/pinball/pinballQuick.cpp") === PQ.PINBALL_SHA, PQ.PINBALL_SHA);
ok("both are valid WebAssembly and the pinball one is in use", [Q.COMPASS_WASM, PQ.PINBALL_WASM].every((t) => WebAssembly.validate(Uint8Array.from(atob(t), (c) => c.charCodeAt(0)))) && PQ.inUse());

/** The compass fly's act as it was first written (v4955), one connection after another. */
function plainAct(f, o) {
    if (o[CLOCK] === 0) { f.w.set(f.w0); f.phi = 0; }
    const { a, b, c } = f.rates(), w = f.w, w0 = f.w0, v = f._v;
    let vm = 0; for (let k = 0; k < NE; k++) { let s = 0; const q = k * NR; for (let j = 0; j < NR; j++) s -= w[q + j] * o[j]; v[k] = s; vm += s / NE; }
    let cx = Math.cos(f.phi), cy = Math.sin(f.phi); for (let k = 0; k < NE; k++) { cx += c * (v[k] - vm) * Math.cos(ANGLE[k]); cy += c * (v[k] - vm) * Math.sin(ANGLE[k]); }
    f.phi = Math.atan2(cy, cx);
    if (a > 0 || b > 0) for (let k = 0; k < NE; k++) { const bk = Math.exp(BUMP * (Math.cos(ANGLE[k] - f.phi) - 1)), q = k * NR; for (let j = 0; j < NR; j++) { if (w0[q + j] === 0) continue; const x = w[q + j], y = x - a * x * o[j] * bk + b * (w0[q + j] - x); w[q + j] = y < 0 ? 0 : y; } }
    const u = Math.max(-MAX_TURN, Math.min(MAX_TURN, -STEER * Math.sin(f.phi - o[GOAL]))); f.phi = wrap(f.phi + u);
    return [u];
}
console.log("2. the compass fly");
for (const [name, p] of [["as drawn", [0, 0, 1]], ["learning", [0.7, 0.4, 1.3]], ["learning past nothing", [6000, 0.2, 2]], ["forgetting only", [-1, 2, 1]]]) {
    const plain = new CompassFly().setParams(p), js = new CompassFly().setParams(p), given = new CompassFly().setParams(p), w0 = Float64Array.from(given.w), fast = Q.quickFly(given), env = new CompassEnv(); let n = 0, bad = "", zeros = 0;
    for (const seed of [11, 12]) { let o = env.reset(seed); for (let t = 0; t < 150; t++) { const a = plainAct(plain, o), b = js.act(o), c = fast.act(o); n++; if (!bad && !(Object.is(a[0], b[0]) && Object.is(plain.phi, js.phi))) bad = `JavaScript, tick ${n}`; if (!bad && !(Object.is(a[0], c[0]) && Object.is(plain.phi, fast.phi))) bad = `WebAssembly, tick ${n}`; o = env.step(a).obs; }
        if (!bad && !(same(plain.w, js.w) && same(plain._v, js._v))) bad = "JavaScript, what was learned"; if (!bad && !(same(plain.w, fast.w) && same(plain._v, fast._v))) bad = "WebAssembly, what was learned"; zeros += plain.w.reduce((s, x, i) => s + (x === 0 && plain.w0[i] > 0), 0); }
    ok(`${name}: ${n} ticks over two lives, both ways to the bit, and every connection after each`, bad === "" && (name !== "learning past nothing" || zeros > 0) && (p[0] > 0) === !same(plain.w, plain.w0), bad || `${zeros} connections worn to nothing`);
    ok("   the fly given is as it was", fast !== given && same(given.w, w0) && given.phi === 0);
}
{
    class Own extends CompassFly { _see(o) { super._see(o); } } class Learns extends CompassFly { _learn() {} } class Begins extends CompassFly { _fresh() {} } const other = { act: () => [0] }, h = new HomingTrainFly(new CompassFly()), qh = Q.quickFly(h), owned = new Own(), wrapOwn = new HomingTrainFly(owned), o = new FlightPolicy({});
    ok("a fly that sees, learns or begins its own way, and anything else, comes back itself", [owned, new Learns(), new Begins(), other, o, null, undefined, wrapOwn].every((f) => Q.quickFly(f) === f));
    ok("a fly inside a homing fly is made quick and the homing fly keeps its own", qh !== h && qh.inner !== h.inner && qh instanceof HomingTrainFly && h.inner.constructor === CompassFly && !Object.hasOwn(h.inner, "_see"));
    const mid = new CompassFly().setParams([0.7, 0.4, 1.3]), env = new CompassEnv(); let ob = env.reset(5); for (let t = 0; t < 40; t++) ob = env.step(mid.act(ob)).obs; const on = Q.quickFly(mid); let bad = 0; for (let t = 0; t < 40; t++) { const a = mid.act(ob), b = on.act(ob); if (!Object.is(a[0], b[0])) bad++; ob = env.step(a).obs; } ok("made quick in the middle of a life, it goes on from there", bad === 0 && same(mid.w, on.w), `${bad} ticks differ`);
    const none = await without("WebAssembly", undefined, globalThis, "brain/rl/quickLives.mjs"), f = new CompassFly(); let back; { const was = globalThis.WebAssembly; globalThis.WebAssembly = undefined; try { back = none.quickFly(f); } finally { globalThis.WebAssembly = was; } } ok("without WebAssembly the fly comes back itself", back === f);
}

console.log("3. what the eyes and the nose are given");
{
    const pairs = [["compass", () => new CompassEnv()], ["home", () => new HomeEnv()], ["home training", () => new HomeTrainEnv()], ...MODES.flatMap((m) => [[`typed compass, ${m}`, () => new TypedCompassEnv(m)], [`typed home, ${m}`, () => new TypedHomeEnv(m)]]), ["typed home training", () => new TypedHomeTrainEnv("type")], ["mixed", () => new MixedHomeTrainEnv()]];
    for (const [name, mk] of pairs) { const a = mk(), b = mk(), given = Q.quickView(b); let bad = 0, n = 0; for (const seed of [3, 4]) { let p = a.reset(seed), q = b.reset(seed); for (let t = 0; t < 60; t++) { if (!same(p, q)) bad++; n++; const u = [0.3 * Math.sin(t * 0.7 + seed)], r = a.step(u), s = b.step(u); if (r.reward !== s.reward || r.done !== s.done) bad++; p = r.obs; q = s.obs; } }
        ok(`${name}: ${n} looks to the bit, by the quick view`, bad === 0 && given === b && (name === "mixed" ? Object.hasOwn(b.envs.type, "_obs") && Object.hasOwn(b.envs.all, "_obs") : Object.hasOwn(b, "_obs")), `${bad} differ`); }
    class Noisy extends HomeEnv { _obs() { const o = super._obs(); o[0] += 1; return o; } } const e = Q.quickView(new Noisy()); ok("a scene that looks its own way is left alone", !Object.hasOwn(e, "_obs") && Q.quickView(null) === null);
}
{
    const a = M.envOf(), b = Q.quickOdours(M.envOf()); let bad = 0, n = 0, fired = 0; for (const seed of [1, 2, 3]) { let p = a.reset(seed), q = b.reset(seed); for (let t = 0; t < 30; t++) { if (J(p) !== J(q)) bad++; n++; fired += p.x.length; const u = [Math.sin(t)], r = a.step(u), s = b.step(u); if (r.reward !== s.reward) bad++; p = r.obs; q = s.obs; if (r.done) break; } }
    ok(`${n} odours: the same Kenyon cells fire`, bad === 0 && fired > 0 && Object.hasOwn(b, "kcsOf"), `${fired} firings`);
    const wiring = []; for (let k = 0; k < 200; k++) { wiring.push([k % 7, k, 1 + (k % 3)]); if (k % 2) wiring.push([(k + 3) % 7, k, 1]); } const mk = () => new PnOdorEnv({ nk: 200, ng: 5, pnGlom: [0, 1, 2, 3, 4, -1, 2], wiring }), x = mk(), y = Q.quickOdours(mk()); let ties = 0;
    for (let i = 0; i < 300; i++) { const g = Array.from({ length: 5 }, (_, j) => ((i >> j) & 1 ? (i % 4 ? 0.5 : 0.25 * (j + 1)) : 0)), p = x.kcsOf(g), q = y.kcsOf(g); if (J(p) !== J(q)) ties++; } ok("300 odours with many cells level: the lowest numbers fire, and fewer when fewer are reached", ties === 0 && x.kcsOf([0, 0, 0, 0, 0]).length === 0 && y.kcsOf([0, 0, 0, 0, 0]).length === 0, `${ties} differ`);
    const few = () => new PnOdorEnv({ nk: 200, ng: 1, pnGlom: [0], wiring: [[0, 9, 1], [0, 4, 2]] }); ok("two cells reached: those two", J(Q.quickOdours(few()).kcsOf([1])) === "[4,9]" && J(few().kcsOf([1])) === "[4,9]");
    class Own extends PnOdorEnv { kcsOf() { return [1]; } } const own = new Own({ nk: 200, ng: 1, pnGlom: [0], wiring: [[0, 9, 1]] }), not = {}; ok("one that chooses its own way, and any other scene, is left alone", Q.quickOdours(own) === own && J(own.kcsOf([1])) === "[1]" && Q.quickOdours(not) === not && Object.keys(not).length === 0);
}

console.log("4. the pinball tables");
const show = (s) => { const { table, rng, tick, ...rest } = s; return J(rest) + [s.x, s.y, s.vx, s.vy, s.playLimit, s.timeLimit, s.end].join() + (s.upAt || []); };   // the raw numbers too: JSON writes -0 and no number as others
for (const [name, K, mk] of [["round 6's tables", PinballSimV, makeVariant], ["round X's", PinballSimX, makeVariantX], ["round XR's", PinballSimXR, makeVariantX]]) {
    let bad = "", n = 0; const ends = {}, seen = { bumpers: 0, launches: 0, locked: 0 };
    for (let k = 1; k <= 45 && !bad; k++) { const o = { table: mk(k), seed: k, strength: (k % 10) / 9, timeLimit: k % 9 === 0 ? 4 : 40, bumpers: k % 7 !== 0 }, a = new K(o), b = PQ.quickTable(new K(o)), sticky = k % 5 === 0; let r = k * 7919; if (!Object.hasOwn(b, "tick")) bad = "not in use";
        while (!a.done && !bad) { r = (r * 1103515245 + 12345) & 0x7fffffff; const l = sticky || (r >> 12) % 3 === 0, g = sticky || (r >> 16) % 3 === 0, p = a.tick(l, g), q = b.tick(l, g); n++; seen.locked += a.flip[0].locked; if (p !== q || show(a) !== show(b)) bad = `table ${k}, tick ${n}`; }
        if (a.tick(true, true) !== b.tick(true, true) || show(a) !== show(b)) bad = bad || `table ${k} after its end`; ends[a.end] = (ends[a.end] || 0) + 1; seen.bumpers += a.bumperHits; seen.launches += a.launches > 1; }
    ok(`${name}: ${n} ticks over 45 balls, every number of the state to the bit`, bad === "" && ends.drain > 0 && ends.time > 0 && Object.values(seen).every((x) => x > 0), bad || J({ ...ends, ...seen }));
}
{
    for (const as of [{ omega: 18 }, { cap: 60 }, { catch: false }]) { const o = { table: makeVariantX(3), seed: 3, strength: 0.6, timeLimit: 30, as }, a = new PinballSimXR(o), b = PQ.quickTable(new PinballSimXR(o)); let bad = 0, i = 0; while (!a.done) { const u = (i >> 3) % 2 === 0; a.tick(u, !u); b.tick(u, !u); i++; if (show(a) !== show(b)) bad++; } ok(`round XR's with ${J(as)}`, bad === 0, `${i} ticks`); }
    { const mk = () => { const s = new PinballSimXR({ table: makeVariantX(2), seed: 1, strength: 0.5, timeLimit: 30 }), f = s.table.flippers[0]; for (const e of s.flip) { e.ang = 0.5; } s.x = f.x + 0.1; s.y = f.y + 1.2; s.vx = 0; s.vy = 0; s.t = 5; return s; }, a = mk(), b = PQ.quickTable(mk()); let bad = 0, i = 0; while (!a.done && i < 400) { a.tick(true, false); b.tick(true, false); i++; if (show(a) !== show(b)) bad++; } ok("a ball laid on a raised flipper", bad === 0, `${i} ticks, ${a.end}`); }
    { let bad = 0, still = 0, moving = 0; for (let i = -40; i <= 40; i++) { const mk = () => { const q = new PinballSimV({ table: makeVariant(1), seed: 1, strength: 0.5, timeLimit: 30 }); q.launch(); q.x = 10; q.y = 9; q.t = 5; q.vx = STILL_SPEED * 0.6; q.vy = STILL_SPEED * 0.8 * (1 + i * 1e-9) + q.table.g * DT; q.still = 1; return q; }, a = mk(), b = mk(), c = PQ.quickTable(mk()); a.substep(false, false); a.still > 1 ? still++ : moving++; b.tick(false, false); c.tick(false, false); if (show(b) !== show(c)) bad++; }
        ok("81 balls at the speed that counts as standing still, a billionth apart", bad === 0 && still > 9 && moving > 9, `${bad} differ, ${still} still, ${moving} moving`); }
    { const o = (k) => ({ table: makeVariant(k), seed: k, strength: 0.5, timeLimit: 20 }), a = [1, 2].map((k) => new PinballSimV(o(k))), b = [1, 2].map((k) => PQ.quickTable(new PinballSimV(o(k)))); let bad = 0; for (let i = 0; i < 200; i++) for (const j of [0, 1]) { a[j].tick(i % 9 < 4, i % 7 < 3); b[j].tick(i % 9 < 4, i % 7 < 3); if (show(a[j]) !== show(b[j])) bad++; } ok("two balls turn and turn about do not mix", bad === 0, `${bad} differ`); }
    class Mine extends PinballSimV {} const mine = new Mine({ table: makeVariant(1), seed: 1, strength: 0.5 }), not = {}, twice = PQ.quickTable(new PinballSimV({ table: makeVariant(1), seed: 1, strength: 0.5 })), t = twice.tick; ok("a class made from one, and anything else, is left alone, and twice is once", PQ.quickTable(mine) === mine && !Object.hasOwn(mine, "tick") && PQ.quickTable(not) === not && !not.tick && PQ.quickTable(null) === null && PQ.quickTable(twice).tick === t);
    const { hypot } = Math, off = async (key, value, on) => { const m = await import(`../../brain/pinball/pinballQuick.mjs?${key}`), was = on[key]; on[key] = value; try { return m.inUse(); } finally { on[key] = was; } };
    ok("an engine whose Math.hypot is a plain root does not use it", (await off("hypot", (a, b) => Math.sqrt(a * a + b * b), Math)) === false && Math.hypot === hypot); ok("nor one without WebAssembly", (await off("WebAssembly", undefined, globalThis)) === false);
    const e = PQ.quickPinball(P8.makeEnv()); let r = e.reset(4); r = e.step([1, -1, 0]); const s = e.sim; e.reset(5); ok("an environment's sims are made quick as it makes them, and let go at its reset", Object.hasOwn(s, "tick") && r.reward !== undefined && e.sim === null);
}

console.log("5. whole trainings");
{
    const fly = { obsDim: NR + 2, actDim: 1, maxSteps: 150, iters: 2, pop: 2, sigma: 0.14, lr: 0.05, trainEps: 2, seed: 3, batteryEps: 2, freshEpisodes: true }, pin = { ...P8.RECIPE, iters: 2, pop: 4, trainEps: 2, batteryEps: 3, seed: 2, obsDim: 6, actDim: 3 }, plastic = () => C.policyOf("PLASTIC", 1), homing = (f) => () => new HomingTrainFly(f());
    const jobs = { compass: { ...fly, envFactory: () => new CompassEnv(), policyFactory: plastic }, home: { ...fly, envFactory: () => new HomeTrainEnv(), policyFactory: homing(plastic) }, "typed home": { ...fly, envFactory: () => new TypedHomeTrainEnv("type"), policyFactory: homing(plastic) }, "gains by class": { ...fly, envFactory: () => new TypedHomeTrainEnv("type"), policyFactory: homing(() => new ClassGainFly()) },
        "mixed scenes": { ...fly, envFactory: () => new MixedHomeTrainEnv(), policyFactory: homing(plastic) }, "many odours": { ...fly, obsDim: 1, maxSteps: PER_ODOUR * M.N, envFactory: () => M.envOf(), policyFactory: () => M.flyOf(M.LEAD, 1) },
        "pinball 8": { ...pin, envFactory: P8.makeEnv }, "pinball 9": { ...pin, obsDim: P9.makeEnv().obsDim ?? 7, envFactory: P9.makeEnv }, "pinball 12": { ...pin, envFactory: P12.makeEnvAt(30) }, "pinball XR": { ...pin, envFactory: PXR.makeEnvXR } };
    for (const [name, o] of Object.entries(jobs)) { const was = { ...o }, t0 = performance.now(), a = trainDockES(o), t1 = performance.now(), b = trainDockES(Q.quickly(o)), t2 = performance.now(); ok(`${name}: the same flies, scores and history`, same(a.params, b.params) && J(a.history) === J(b.history) && J(a.best) === J(b.best) && Object.keys(was).every((k) => was[k] === o[k]), `${((t1 - t0) / 1e3).toFixed(2)} s, ${((t2 - t1) / 1e3).toFixed(2)} s`); }
    let flies = 0, envs = 0; const o = Q.quickly({ envFactory: (x) => { envs++; return new HomeTrainEnv(x); }, policyFactory: () => { flies++; return new HomingTrainFly(plastic()); } }); ok("the same fly and scene again from call to call, another scene for other options", o.policyFactory() === o.policyFactory() && flies === 1 && o.envFactory() === o.envFactory({}) && envs === 1 && o.envFactory({ a: 1 }) !== o.envFactory() && envs === 2);
    const p = Q.quickly({ envFactory: P8.makeEnv, policyFactory: () => new FlightPolicy({}) }), bare = Q.quickly({ seed: 4 }); ok("what is not one of these is made anew each time, and what is not given is not added", p.policyFactory() !== p.policyFactory() && p.envFactory() !== p.envFactory() && J(bare) === '{"seed":4}');
    const few = { envFactory: () => new HomeTrainEnv(), obsDim: NR + 2, actDim: 1, maxSteps: 1500, policyFactory: homing(plastic), episodes: 1, seedBase: 9 }, w = Float32Array.from([0.3, 0.2, 1.1]); ok("evaluate() as well, a whole life", J(evaluate(w, few)) === J(evaluate(w, Q.quickly(few))));
}
{
    const rounds = ["flyCompass", "flyCompassTrainer", "flyCompassBalanced", "flyTrainedHome", "flyHomeChooser", "flySceneTrained", "flySceneGains", "flySceneMixed", "flyTallyTrained", "flyMushroomMany", "flyMushroomOdours", "pinball8", "pinball9", "pinball10", "pinball12", "pinballXR"], src = (f) => fs.readFileSync(path.join(HERE, f + ".mjs"), "utf8");
    const slow = rounds.filter((f) => !/trainDockES\(quickly\(\{/.test(src(f)) || /trainDockES\((?!quickly)\{/.test(src(f))); ok(`the ${rounds.length} rounds' trainings go this way`, slow.length === 0, slow.join(", "));
    const p8 = fs.readFileSync(path.join(ENG, "brain/pinball8Round.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)).find((r) => r.kind === "brain"); ok("and the pinball records' own sources are as they were", p8.simHash === P8.simHash());
}
console.log(fails ? `quickLives-selfcheck: ${fails} FAILED` : "quickLives-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
