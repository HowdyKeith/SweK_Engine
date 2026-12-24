#!/usr/bin/env node
// WebGLEngine/tools/ship/pinballXR-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The gate of round X's simulator half (brain/VPX_LOOP_X_WIP.md, registered at 505995052
// before any code). Run: node tools/ship/pinballXR-selfcheck.mjs   (under a minute: it plays balls on calibration tables 361 to 372, which no row uses; it trains one tiny iteration).
//
// WHAT THIS GATE GUARDS: the register's text (its sha as committed); VXR against the register's section 1: with VX's own flipper speed, cap and no catch it is Round V's PinballSimX TO THE BIT, so
// the three changes are the only ones; the flipper at 24 rad/s, the cap 120, every condition of the catch at its edge, a caught ball over at once with its seconds; the two numbers the catch was
// set on (NONE held on about a tenth of its balls, SCRIPTED on none) and the strike near VPX's 84.66; VX, its record and brain X untouched (by sha); the environment and the brain's ball the same
// play; the recipe as Round V's; the validation and audit balls and tables; SP's band and the stop, and that no training starts without the record or past the stop; the record checks on whole and
// broken records; SR, SA and SB's rules; the command's arguments.
//
// SABOTAGES (55, each one edit in its own worktree, the gate run whole; S is brain/pinball/pinballVariantXR.mjs, C is tools/ship/pinballXR.mjs; red counts in brackets; logged AFTER they were run; the run
// with no edit was green):
//   S: Z01 23 rad/s (2), Z02 cap 119 (2), Z03 a reach of 0.90 (2), Z04 9.5 units/s (2), Z05 up from 0.95 (2), Z06 quiet for 0.4 s (3), Z07 below the pivot too (1), Z08 anywhere along the flipper (1), Z09 no
//   quiet time (3), Z10 no coil limit (1, after the mend below), Z11 a flipper's push at 16 (4), Z12 both flippers' rises on the left's clock (1), Z13 caught in the lane too (1), Z14 the end's name (3), Z15
//   always the left base (1), Z16 no cap (2), Z17 gravity 36 (2), Z18 the last substep not counted (1), Z19 the nearest point of a flipper at rest (1), Z20 no right flipper (4), Z55 a Node built-in (1).
//   C: Z21 the validation balls one on (1), Z22 nine validation tables (1), Z23 the audit's balls spread (1), Z24 the audit on Round V's seeds (1), Z25 SP to 0.60 (1), Z26 the stop at 0.12 (1), Z27 the stop
//   at 0.10 itself (1), Z28 SP read off SCRIPTED (5), Z29 training past the stop (1), Z30 training without the players' record (1), Z31 VXR's file out of the hash (1), Z32 trained on Round V's environment
//   (1), Z33 SCRIPTED told table 521 (1), Z34 the environment one table on (1), Z35 brain X unchecked (1), Z36 SB against SCRIPTED (1), Z37 SA turned round (1), Z38 SB held by CANNOT (1), Z39 alpha's edge
//   (1), Z40 the repeat's mean unread (1), Z41 its weights unread (1), Z42 one broken record forgiven (1), Z43 the audit's brain X unchecked (1), Z44 a brain on another simulation (1), Z45 no repeat (1), Z46
//   the audit by another brain (1), Z47 an unknown end (1), Z48 NONE's balls unchecked (1), Z49 another recipe (1), Z50 four jobs (1), Z51 SP's line says more than SP (1), Z53 the reward off the clock (1),
//   Z54 the validation on points (1). Z52 the register edited (1).
//   FOUND, said plainly: (1) Z10 was 0 red at first: nobody in the replay of VX held a flipper past the coil's limit; a player who never lets go was added and the sabotage run again. (2) Two of this gate's own
//   checks were wrong when first run and were mended before the sweep: one compared SCRIPTED on two tables whose gaps give the same play, the other took a sentence's own words for a leak.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as VX from "../../brain/pinball/pinballVariantX.mjs";
import * as VXR from "../../brain/pinball/pinballVariantXR.mjs";
import * as PX from "./pinballX.mjs";
import * as X from "./pinballXR.mjs";
import * as VV from "../../brain/vpxLoopV.mjs";
import { scriptedOn } from "../../brain/pinball/pinballVariant.mjs";
import { none } from "../../brain/pinball/pinballPlayers.mjs";
import { FLIP_REST, FLIP_UP } from "../../brain/pinball/pinballSim.mjs";
import { FlightPolicy, trainDockES } from "../../brain/rl/dockPolicy.js";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const sha = (b) => createHash("sha256").update(b).digest("hex"), J = JSON.stringify, file = (f) => fs.readFileSync(path.join(ENG, f));
let n = 0, fails = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (typeof detail === "function") { try { detail = detail(); } catch (e) { detail = "no detail: " + e.message; } } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  (" + detail + ")" : ""}`); };
const near = (a, b, tol = 1e-9) => Number.isFinite(a) && Math.abs(a - b) <= tol;

console.log("1. the register");
ok("!! the register is the committed text (sha256 as at 505995052, up to its section 6) -- not edited after the code", () => { const t = file("brain/VPX_LOOP_X_WIP.md").toString("utf8"), cut = t.indexOf("\n## 6."); return sha(cut < 0 ? t : t.slice(0, cut + 1)) === "1e763fc8d974b48de38ab682e72a474ba1fc6486af4e4f381e5222c5261c1b1d"; });
ok("!! VX, its record and Round V's command are untouched (by their sha); brain X is loaded by its registered sha, and another brain is refused", () =>
    sha(file("brain/pinball/pinballVariantX.mjs")) === "a85faf8739075f9bc14c8e18281eb2e439d2c32796efb3597ae2027e211a9464" && sha(file("brain/pinballXRound.jsonl")) === "0410ada02a993c61968050eea5817e758beed60ac308035bc6389fde01f52dd8" && sha(file("tools/ship/pinballX.mjs")) === "c1296c42312807787362e08122ecbae211d377bcb47c28c4b6d4ba695c8dde83"
    && X.loadX().weightsHash === VV.X_BRAIN.weightsHash && X.loadX().seed === 7 && (() => { try { X.loadX((f) => file(f).toString("utf8").replace('"seed":7,', '"seed":70,').replace('"seed":6,', '"seed":7,')); return false; } catch (e) { return /registered sha/.test(e.message); } })());

console.log("\n2. VXR is VX with three changes");
const T = (k) => X.tableX(k), sim = (k, seed, o = {}) => new VXR.PinballSimXR({ table: T(k), seed, strength: 0.5, timeLimit: 60, ...o });
const XB = X.loadX(), polX = (() => { const p = new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3 }); p.setParams(Float32Array.from(XB.weights)); return p; })();
const CTL = { SCRIPTED: (t) => scriptedOn(t), NONE: () => none, HELD: () => () => [true, true], X: () => (o) => { const a = polX.act(o); return [a[0] > 0, a[1] > 0]; } };
const run = (s, c, log = null) => { while (!s.done) { const [l, r] = c(s.observe(), s); s.tick(l, r); if (log) log.push(s.x, s.y, s.vx, s.vy, s.flip[0].ang, s.flip[1].ang, s.play, s.points); } return s; };
ok("!! with VX's flipper speed and cap and no catch it is Round V's PinballSimX to the bit, tick for tick (SCRIPTED, X, NONE and a player who never lets go, so the coil's own limit bites, 4 tables each)", () => {
    let ticks = 0;
    for (const p of ["SCRIPTED", "X", "NONE", "HELD"]) for (const k of [361, 364, 367, 370]) {
        const a = [], b = [], s = run(new VX.PinballSimX({ table: T(k), seed: 890000 + k, strength: 0.5, timeLimit: 60 }), CTL[p](T(k)), a), q = run(sim(k, 890000 + k, { as: { omega: 16, cap: 84, catch: false } }), CTL[p](T(k)), b);
        if (J(a) !== J(b) || s.end !== q.end || s.launches !== q.launches) return false; ticks += a.length / 8;
    }
    return ticks > 5000;
});
ok("!! the numbers: 24 rad/s, cap 120, the catch within 0.87 of the pivot, under 9 units/s, 0.9 of the rise, 0.5 s; frozen", () => VXR.FLIP_OMEGA_XR === 24 && VXR.MAX_SPEED_XR === 120 && near(VXR.CATCH.reach, 0.87) && VXR.CATCH.speed === 9 && VXR.CATCH.upFrac === 0.9 && VXR.CATCH.quietS === 0.5 && Object.isFrozen(VXR.CATCH));
ok("!! a flipper rises its 55 degrees in 40 ms (at 24 rad/s) in play, and falls as fast; a ball at 200 units/s leaves one step at 120", () => {
    const s = sim(361, 1); s.x = 10; s.y = 40; const t0 = s.t; let up = null; for (let i = 0; i < 60 && up === null; i++) { s.x = 10; s.y = 40; s.vx = s.vy = 0; s.substep(true, false); if (s.flip[0].ang === FLIP_UP) up = s.t - t0; }
    let down = null; const t1 = s.t; for (let i = 0; i < 60 && down === null; i++) { s.x = 10; s.y = 40; s.vx = s.vy = 0; s.substep(false, false); if (s.flip[0].ang === FLIP_REST) down = s.t - t1; }
    const q = sim(361, 1); q.x = 10; q.y = 30; q.vx = 120; q.vy = 160; q.launches = 1; q.substep(false, false);
    return near(up, 0.04, 0.0025) && near(down, 0.04, 0.0025) && near(Math.hypot(q.vx, q.vy), 120, 1e-6) && s.flip[1].ang === FLIP_REST;
});
const F = { x: 4.9, y: 4.2, dir: 1 }, G = { x: 13.7, y: 4.2, dir: -1 }, REST = { ang: FLIP_REST }, UP = { ang: FLIP_UP }, ball = (dx, dy, vx = 0, vy = 0, f = F) => ({ x: f.x + dx, y: f.y + dy, vx, vy });
ok("!! the catch's conditions, each at its edge: 0.87 of the pivot caught and 0.88 not; 8.99 units/s caught and 9 not (either way it moves); 0.5 s quiet caught and 0.499 not", () => {
    const c = (b, q = 9, s = REST, f = F) => VXR.caughtOn(b, f, s, q);
    return c(ball(0, 0.8699)) && !c(ball(0, 0.88)) && c(ball(0, 0.85, 0, -8.99)) && !c(ball(0, 0.85, 0, -9)) && c(ball(0, 0.85, 6, 6)) && !c(ball(0, 0.85, 7, 7)) && c(ball(0, 0.85), 0.5) && !c(ball(0, 0.85), 0.499) && c(ball(0, 0.85, 0, 0, G), 9, REST, G);
});
ok("!! only over the pivot's own end: a ball below the pivot is not caught, nor one whose nearest point of the flipper is out along it (at rest and raised, both sides)", () => {
    const c = (b, s, f) => VXR.caughtOn(b, f, s, 9);
    return !c(ball(-0.5, -0.4), REST, F) && !c(ball(-0.8, 0), REST, F) && c(ball(-0.8, 0.05), REST, F) && !c(ball(0.75, 0.4), REST, F) && c(ball(0.2, 0.8), REST, F) && !c(ball(0.2, 0.8), UP, F) && c(ball(-0.4, 0.7), UP, F) && !c(ball(-0.75, 0.4, 0, 0, G), REST, G) && c(ball(-0.2, 0.8, 0, 0, G), REST, G);
});
const settle = (k, side, o = {}) => { const s = sim(k, 1, o), f = T(k).flippers[side]; s.t = 5; s.launches = 1; s.x = f.x; s.y = f.y + 0.86; s.vx = 0; s.vy = -0.5; return s; };
ok("!! in play: a slow ball laid on either base is over within a few substeps, end `rest`, on that side, its seconds those of the play so far; without the catch it is not", () => [0, 1].every((side) => {
    const s = settle(365, side); s.play = 12.5; let k = 0; while (!s.done && k < 20) { s.substep(false, false); k++; } const q = settle(365, side, { as: { catch: false } }); for (let i = 0; i < 20; i++) q.substep(false, false);
    return s.done && s.end === "rest" && s.caught === side && near(s.play, 12.5 + k / 480, 1e-9) && k <= 10 && !q.done && q.caught === null;
}));
ok("!! in play: not while that flipper was fully up less than 0.5 s ago, whichever way the OTHER flipper stands; a flipper raised to a quarter does not count as up", () => {
    const go = (upAgo, side, half = 0) => { const s = settle(365, 0); if (upAgo !== null) s.upAt[side] = s.t - upAgo; if (half) s.flip[0].ang = FLIP_REST + half * (FLIP_UP - FLIP_REST); s.substep(false, false); s.x = T(365).flippers[0].x; s.y = T(365).flippers[0].y + 0.86; s.vx = 0; s.vy = -0.5; s.substep(false, false); return s.end; };
    const mark = (frac) => { const s = sim(365, 1); s.x = 10; s.y = 40; s.flip[0].ang = FLIP_REST + frac * (FLIP_UP - FLIP_REST); s.t = 3; s.substep(false, false); return s.upAt[0]; };
    return go(null, 0) === "rest" && go(0.2, 0) === null && go(0.6, 0) === "rest" && go(0.2, 1) === "rest" && go(null, 0, 0.25) === "rest" && mark(1) === 3 && mark(0.94) === -Infinity && mark(0.97) === 3 && mark(0.25) === -Infinity;
});
ok("!! a ball in the shooter lane is never caught, however near a flipper's base is put to it", () => { const t = { ...T(365), walls: [], bumpers: [], flippers: [{ side: "left", x: 19.3, y: 10, dir: 1 }, T(365).flippers[1]] }, s = new VXR.PinballSimXR({ table: t, seed: 1, strength: 0.5, timeLimit: 60 }); s.t = 5; s.x = 19.3; s.y = 10.86; s.vx = 0; s.vy = -0.5; for (let i = 0; i < 5; i++) s.substep(false, false); return s.caught === null && !s.done && s.inLane(); });
const cal = (p, per) => { const out = []; for (let k = 361; k <= 372; k++) for (let i = 0; i < per; i++) out.push(run(sim(k, 890001 + 100 * (k - 361) + i), CTL[p](T(k)))); return out; };
const NONE = cal("NONE", 40), share = NONE.filter((s) => s.end === "rest").length / NONE.length;
ok("!! NONE is caught on about a tenth of its balls, the number the catch was set on (0.06 to 0.14 of 480 calibration balls), more often on the left", () => share >= 0.06 && share <= 0.14 && NONE.filter((s) => s.caught === 0).length > NONE.filter((s) => s.caught === 1).length && NONE.every((s) => (s.caught !== null) === (s.end === "rest")), share.toFixed(3));
const samples = [], pivots = [], SC = [];
for (let k = 361; k <= 372; k++) for (let i = 0; i < 8; i++) { const s = sim(k, 890001 + 100 * (k - 361) + i), c = CTL.SCRIPTED(T(k)), seg = SC.length, put = () => { const o = s.observe(); samples.push({ t: s.t, x: s.x, y: s.y, n: 1, inLane: s.inLane(), lf: o[4], rf: o[5], seg, p: "SCRIPTED" }); }; pivots.push(T(k).flippers); put(); while (!s.done) { const [l, r] = c(s.observe(), s); s.tick(l, r); put(); } SC.push(s); }
ok("!! SCRIPTED, which makes full strokes, is caught on none of 96 calibration balls (VPX: none of 40)", () => SC.every((s) => s.end !== "rest"));
const K = VV.strikesOf(samples, (g) => pivots[g]);
ok("!! the strike (Round V's measure, SCRIPTED) lies within 15 percent of VPX's 84.66", () => near(K.median, 84.66, 0.15 * 84.66) && K.n > 200, `${K.median.toFixed(2)} from ${K.n}`);

console.log("\n3. the training is Round V's on VXR");
ok("!! the recipe, the limit, the plunger, the trainer seeds and the champion's rule are Round V's own objects", () => X.RECIPE === PX.RECIPE && X.RECIPE.iters === 100 && X.RECIPE.pop === 48 && X.LIMIT === 60 && X.STRENGTH === 0.5 && J(X.BRAIN_SEEDS) === "[1,2,3,4,5,6,7,8]" && X.champion === PX.champion);
ok("!! the balls: validation 900001 to 900100 on 381 + (i mod 10); the audit 1030001 to 1031200 on 521 + floor(j / 100); neither is Round V's", () =>
    X.VALID[0] === 900001 && X.VALID[99] === 900100 && X.validTable(0) === 381 && X.validTable(13) === 384 && X.AUDIT.length === 1200 && X.AUDIT[0] === 1030001 && X.AUDIT[1199] === 1031200 && X.auditTable(0) === 521 && X.auditTable(199) === 522 && X.auditTable(1199) === 532 && !X.AUDIT.some((s) => PX.AUDIT.includes(s)) && !X.AUDIT_TABLES.some((k) => PX.AUDIT_TABLES.includes(k)));
ok("!! the validation and audit tables are the ones drawn when this gate was written (by their sha), and are VX's", () => sha(J(X.AUDIT_TABLES.map(VX.makeVariantX))) === "6a626d589bd51baa636b244a5fc8f22f88c0469d9c8cf6f87c1fc8d02de9f479" && sha(J(Array.from({ length: 10 }, (_, i) => VX.makeVariantX(381 + i)))) === "f7c5d80436cf55429f6949ea6b4854a73a48003ea02473367467d3fe4e0a4a15" && J(X.tableX(525)) === J(VX.makeVariantX(525)));
const W0 = (() => { const p = new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3 }); return Array.from(p.getParams(), (_, i) => Math.sin(i * 12.9898) * 0.5); })();
ok("!! the environment, on its own seed's table, and brainBallXR play one ball the same to the bit (fixed weights and brain X; rewards sum to its seconds)", () => [[W0, 384], [XB.weights, 387], [XB.weights, 390], [XB.weights, 383]].every(([w, k]) => {
    const p = new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3 }); p.setParams(Float32Array.from(w)); const env = X.makeEnvXR(); let obs = env.reset(k), info = null, sum = 0;
    for (let t = 0; t < X.RECIPE.maxSteps; t++) { const r = env.step(p.act(obs)); obs = r.obs; info = r.info; sum += r.reward; if (r.done) break; }
    const b = X.brainBallXR(w, VX.makeVariantX(k), k); return Number(info.seconds.toFixed(6)) === b.seconds && info.points === b.points && info.end === b.end && env.sim.table.k === k && env.sim instanceof VXR.PinballSimXR && near(sum, info.seconds, 1e-6) && b.seconds > 0;
}));
ok("!! SCRIPTED in the audit is told its own table's flippers (12 balls on the audit table whose gap is farthest from table 521's; told table 521's, some differ); a rule player that is not one is refused", () => {
    const k = X.AUDIT_TABLES.reduce((a, b) => (Math.abs(T(b).gap - T(521).gap) > Math.abs(T(a).gap - T(521).gap) ? b : a)), t = T(k), seeds = Array.from({ length: 12 }, (_, i) => 1030001 + 100 * (k - 521) + i), of = (c) => J(seeds.map((q) => { const s = run(sim(k, q), c); return [Number(s.play.toFixed(6)), s.points, s.end]; })), rule = (p) => J(seeds.map((q) => { const b = X.ruleBallXR(p, t, q); return [b.seconds, b.points, b.end]; }));
    return rule("SCRIPTED") === of(CTL.SCRIPTED(t)) && of(scriptedOn(T(521))) !== of(CTL.SCRIPTED(t)) && rule("NONE") === of(none) && (() => { try { X.ruleBallXR("X", t, 1); return false; } catch (e) { return true; } })();
});
ok("!! a brain is trained on VXR's environment (one tiny iteration through trainBrain is trainDockES with makeEnvXR to the bit, and not with Round V's)", () => {
    const tiny = { ...X.RECIPE, iters: 1, pop: 2, trainEps: 1, batteryEps: 2 }, a = X.trainBrain(1, tiny), of = (envFactory) => trainDockES({ ...tiny, envFactory, seed: 1, obsDim: 6, actDim: 3 }), b = of(X.makeEnvXR), c = of(PX.makeEnvX);
    return a.weightsHash === X.hashWeights(Array.from(b.params)) && J(a.history) === J(b.history) && J(c.history) !== J(b.history) && a.simHash === X.simHash() && a.valid.length === 100;
});
ok("!! the simulation's hash moves with VXR's file and with VX's", () => { const rd = (f, add) => (g) => (g === f ? Buffer.concat([file(g), Buffer.from(add)]) : file(g)); return X.simHash() !== PX.simHash() && X.simHash(rd("brain/pinball/pinballVariantXR.mjs", " ")) !== X.simHash() && X.simHash(rd("brain/pinball/pinballVariantX.mjs", " ")) !== X.simHash(); });

console.log("\n4. the records, SP and the stop, and the rows");
const hash = "h".repeat(64), fake = (f, end = () => "drain") => X.auditBalls().map(([s, k], j) => ({ k, s, seconds: f(j), points: 0, end: end(j), launches: 1 }));
const players = (c = 480, xs = (j) => 10 + (j % 7), ss = xs) => ({ kind: "players", simHash: hash, xHash: VV.X_BRAIN.weightsHash, players: { X: fake(xs, (j) => (j < c ? "rest" : "drain")), SCRIPTED: fake(ss), NONE: fake(() => 3) } });
const brain = (seed, v) => { const w = Array.from({ length: 10 }, (_, i) => seed + i / 10); return { kind: "brain", seed, recipe: X.RECIPE, limit: 60, simHash: hash, weights: w, weightsHash: X.hashWeights(w), trainMs: 60000, valid: X.VALID.map((s, i) => ({ s, k: X.validTable(i), seconds: v, points: 0 })), validReturn: v }; };
const whole = (ns = (j) => 10 + (j % 7), xs = ns, ss = ns) => { const b = X.BRAIN_SEEDS.map((s) => brain(s, s === 3 ? 30 : 20)), ch = b[2]; return [players(480, xs, ss), ...b, { ...b[0], kind: "recheck" }, { kind: "audit", seed: ch.seed, weightsHash: ch.weightsHash, simHash: hash, balls: fake(ns) }]; };
const sp = (c) => X.readSP([players(c)], hash);
ok("!! SP: 0.28 and 0.58 of the balls HELD, one ball outside either way MISSED; it counts X's balls that ended at rest and nobody else's", () => sp(336).SP.status === "HELD" && sp(335).SP.status === "MISSED" && sp(696).SP.status === "HELD" && sp(697).SP.status === "MISSED" && sp(480).SP.share === 0.4 && (() => { const L = [players(480)]; L[0].players.SCRIPTED = fake(() => 5, () => "rest"); return X.readSP(L, hash).SP.caught === 480; })());
ok("!! the stop: under 0.10 it applies (119 of 1,200), at 0.10 it does not; the words are the register's; the line says which", () => sp(119).stop === true && sp(120).stop === false && X.spLines(sp(119)).join(" ").includes(X.STOP_WORDS) && !X.spLines(sp(120)).join(" ").includes(X.STOP_WORDS) && file("brain/VPX_LOOP_X_WIP.md").toString("utf8").includes("`" + X.STOP_WORDS + "`"));
ok("!! no training without the players' record, on another simulation's, on one short of a ball, or past the stop; and with it, one", () => /comes first/.test(X.mayNotTrain([], hash)) && /comes first/.test(X.mayNotTrain([players()], "x")) && (() => { const L = [players()]; L[0].players.X = L[0].players.X.slice(1); return /comes first/.test(X.mayNotTrain(L, hash)); })() && X.mayNotTrain([players(119)], hash) === X.STOP_WORDS && X.mayNotTrain([players()], hash) === null);
ok("!! reading SP prints X's share and nothing else of the record (no seconds, no other player)", () => { const t = X.spLines(sp(480)).join("\n"); return t.includes("480 of 1200") && !/SCRIPTED|NONE|mean|median|\d s\b/.test(t); });
ok("!! whole records check clean; the champion is the highest validation (brain 3)", () => { const Rd = X.reading(whole(), hash); return Rd.checks.length === 0 && Rd.champSeed === 3 && Rd.SP.status === "HELD"; }, () => J(X.checkRecords(whole(), hash)));
ok("!! broken records are named, and leave every row NOT READ: a brain missing, twice, on another simulation, weights not their hash, another recipe, the repeat missing, a player short, X not by its sha, the audit by a brain not the champion, an unknown end, an unknown kind", () => {
    const at = (L, k) => L.find((r) => r.kind === k), cases = [(L) => L.filter((r) => !(r.kind === "brain" && r.seed === 5)), (L) => [...L, L[1]], (L) => { L[1] = { ...L[1], simHash: "x" }; return L; }, (L) => { L[2] = { ...L[2], weights: [...L[2].weights.slice(1), 9] }; return L; }, (L) => { L[2] = { ...L[2], recipe: { ...L[2].recipe, iters: 99 } }; return L; },
        (L) => L.filter((r) => r.kind !== "recheck"), (L) => { at(L, "players").players.NONE.pop(); return L; }, (L) => { at(L, "players").xHash = "0".repeat(64); return L; }, (L) => { const a = at(L, "audit"); a.seed = 1; a.weightsHash = L[1].weightsHash; return L; }, (L) => { at(L, "audit").balls[5].end = "gone"; return L; }, (L) => [...L, { kind: "note" }]];
    return cases.every((f) => { const Rd = X.reading(f(whole()), hash); return Rd.checks.length > 0 && ["SP", "SR", "SA", "SB"].every((k) => Rd[k].status === "NOT READ"); });
});
ok("!! SR: the repeat the same to the bit HELD; another weights hash MISSED, another validation mean MISSED", () => { const st = (f) => { const L = whole(), r = L.find((q) => q.kind === "recheck"); f(r); return X.reading(L, hash).SR.status; }; return st(() => {}) === "HELD" && st((r) => { r.weightsHash = "0".repeat(64); }) === "MISSED" && st((r) => { r.validReturn += 1e-9; }) === "MISSED"; });
ok("!! SA is XR against SCRIPTED and SB XR against X, each on its own: LONGER, SHORTER, CANNOT; SB HELD only for LONGER; alpha 0.01's edge", () => {
    const lo = (j) => 10 + (j % 5), hi = (j) => 30 + (j % 5), r = (a, x, s) => { const q = X.reading(whole(a, x, s), hash); return `${q.SA.word} ${q.SB.word} ${q.SB.status}`; };
    return r(hi, hi, lo) === "LONGER CANNOT MISSED" && r(hi, lo, hi) === "CANNOT LONGER HELD" && r(lo, lo, hi) === "SHORTER CANNOT MISSED" && r(lo, hi, lo) === "CANNOT SHORTER MISSED" && X.wordOf({ p: 0.0099, direction: "A" }) === "LONGER" && X.wordOf({ p: 0.01, direction: "A" }) === "CANNOT" && X.wordOf({ p: 0.001, direction: "B" }) === "SHORTER";
});
ok("the report prints on a whole record, with every player and how its balls ended", () => { const t = X.readingLines(X.reading(whole(), hash)).join("\n"); return ["SP (", "SR (", "SA (", "SB (", "XR ", "X ", "SCRIPTED", "NONE", "  480"].every((k) => t.includes(k)) && !/undefined|NaN/.test(t); });
ok("the command's arguments; the training runs three jobs by default; the results file is this round's", () => J(X.parseArgs(["run"])) === J({ cmd: "run", jobs: 3 }) && X.parseArgs(["run", "--jobs", "2"]).jobs === 2 && X.parseArgs(["brain", "9"]) === null && X.parseArgs(["brain", "4"]).seed === 4 && X.parseArgs(["read", "x"]) === null && X.parseArgs([]) === null && ["players", "read-sp", "read", "audit", "recheck", "players-record"].every((c) => X.parseArgs([c]).cmd === c) && X.RESULTS === "brain/pinballXRRound.jsonl");
ok("!! brain/pinball/pinballVariantXR.mjs imports no Node built-in", !/(?:from\s+|import\s*\(?\s*)["']node:/.test(file("brain/pinball/pinballVariantXR.mjs").toString("utf8")));

console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
