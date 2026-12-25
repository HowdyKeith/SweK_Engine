// WebGLEngine/tools/ship/flyDayChase-selfcheck.mjs -- UNNUMBERED. The PURE gate of A Day in the Life, stage 4a (brain/FLY_DAY_DEMO_WIP.md sections 11 and 11.7): brain/flyDayChase.mjs, brain/flyDayChasePage.mjs
// (in node), brain/flyDayChaseShow.mjs (a stand-in 2D context), fly-day.html's text, the runner tools/flyDayChaseRun.mjs, the reader tools/flyDayStage4aAgg.mjs (scripted files) and tools/ship/flyDay.mjs
// --stage 4a (a scripted page). No browser. The page itself is tools/ship/flyDayRun-selfcheck.mjs's. EVERY CHASE RUN HERE IS ON A LIFE THAT IS NOT REGISTERED (640000001 + 7919 k, the try-outs' lives):
// nothing here runs or reads a registered life or row. SABOTAGE LOG: tools/flyDayChaseSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let n = 0, fails = 0, finished = false;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const throws = (fn, re) => { try { fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const bitEq = (a, b) => !!a && !!b && a.length === b.length && Array.from(a).every((x, i) => Object.is(x, b[i]));

const C = await import("../../brain/flyDayChase.mjs");
const T = await import("../../brain/flyTracking.mjs");
const OE = await import("../../brain/rl/odorEnv.mjs");
const PL = await import("../../brain/lc10Places.mjs");
const RUN = await import("../flyDayChaseRun.mjs");
const AG = await import("../flyDayStage4aAgg.mjs");
const X = await import("./flyDay.mjs");
const PG = await import("../../brain/flyDayChasePage.mjs");
const SH = await import("../../brain/flyDayChaseShow.mjs");
const D = C.DAY_CHASE, TRY = D.tryout, OV = 15 * Math.PI / 180;
const NOTE = fs.readFileSync(path.join(ENG, "brain/FLY_DAY_DEMO_WIP.md"), "utf8"), S11 = NOTE.slice(NOTE.indexOf("## 11. STAGE 4a REGISTRATION"));

sec("1. the registered constants (11.2, 11.3 and 11.7) against the text");
{
    ok("the chase: 800 ticks of 10 ms, scored from tick 200; the chaser at the door facing pi/2; the passer 3 cm out, +-pi/4 off the door", D.ticks === 800 && D.tickMs === 10 && D.scoredFrom === 200 && D.startHeading === Math.PI / 2 && D.passerStart === 3 && D.passerSpread === Math.PI / 4
        && S11.includes("The chase lasts 800 ticks (8 s).** The score counts ticks 200–799.") && S11.includes("It starts at (3 cos a, 3 sin a), heading φ = a + π + d"));
    ok("the walk: both flies 0.02 cm a tick, the stop at 0.3 cm, the meander 0.2 rad", D.stepCm === 0.02 && D.passerStepCm === 0.02 && D.stopCm === 0.3 && D.meander === 0.2
        && S11.includes("if r_t > 0.3, the chaser steps 0.02 cm along its new heading; otherwise it stands") && S11.includes("φ ← φ + 0.2 (2 r − 1), one draw; then it steps 0.02 cm along φ"));
    ok("the turn: (2 pi/100) tanh(g S(e_{t-3})) with g = -3 (flyTracking's SHIPPED9 gain), the delay 3 ticks, the grid 0..5", D.turnPerTick === 2 * Math.PI / 100 && D.gain === -3 && D.gain === T.SHIPPED9[0] && D.delay === 3 && eq(D.delays, [0, 1, 2, 3, 4, 5])
        && S11.includes("θ ← θ + (2π/100) tanh(g S(e_{t−3})), with g = −3") && S11.includes("The circuit sees the bearing of 3 ticks before** (the delay, 30 ms)"));
    ok("the overlap is flyTracking's 15 degrees", Object.is(D.overlap, T.OVERLAP) && Object.is(D.overlap, OV) && Object.is(C.OVERLAP, T.OVERLAP));
    ok("the lives: 540000001 + 7919 k (200) and the try-outs 640000001 + 7919 k (20), apart", D.lives.length === 200 && D.lives.every((s, k) => s === 540000001 + 7919 * k) && TRY.length === 20 && TRY.every((s, k) => s === 640000001 + 7919 * k)
        && !D.lives.some((s) => TRY.includes(s)) && S11.includes("seeds 540000001 + 7919 k for k 0..199") && S11.includes("Try-outs use 640000001 + 7919 k for k 0..19"));
    ok("the 29 arms in order: fly:medial, fly:lateral, flat, sine, scrambled:1..12, shuffled:1..12, none", C.WIRINGS.length === 29 && eq(C.WIRINGS.slice(0, 4), ["fly:medial", "fly:lateral", "flat", "sine"])
        && C.WIRINGS.slice(4, 16).every((w, i) => w === `scrambled:${i + 1}`) && C.WIRINGS.slice(16, 28).every((w, i) => w === `shuffled:${i + 1}`) && C.WIRINGS[28] === "none" && eq(D.wirings, C.WIRINGS));
    const B = D.bounds;
    ok("the bounds: CHASE 0.85, NULL 0.05, FLAT 0.03, SINE 0.02, SCR 0, ORI 0.01, SHUF 5 at 0.5, DELAY 0.1, ACQ 1 tick, C1' 1e-9", B.chase === 0.85 && B.null === 0.05 && B.flat === 0.03 && B.sine === 0.02 && B.scr === 0 && B.ori === 0.01 && B.shufAt === 0.5 && B.shufCount === 5
        && B.delayGap === 0.1 && B.acq === 1 && B.c1Tol === 1e-9 && S11.includes("| HOLDS if ≥ 0.85 |") && S11.includes("| HOLDS if ≤ 0.05 |") && S11.includes("Predicted ≥ +0.03") && S11.includes("Predicted ≥ +0.02")
        && S11.includes("Predicted within ±0.01") && S11.includes("Predicted 5 of 12") && S11.includes("fly:medial − flat ≥ 0.1 at 50 ms") && S11.includes("Predicted ≥ +1 tick") && S11.includes("**within 1e-9:**"));
    ok("the card: lives k 0 and 1, fly:medial at 3 ticks", eq(D.card, { lives: [0, 1], wiring: "fly:medial", delay: 3 }) && eq(C.cardLives(), [540000001, 540007920]) && S11.includes("The page's chase act runs lives k 0 and 1 with fly:medial at 30 ms."));
    ok("the registration's rows, amended by 11.7 (C1' carries the verdict, C1 bit for bit reported)", eq(C.REGISTRATION.rows, ["S1", "CHASE", "NULL", "C1'", "C1", "FLAT", "SINE", "SCR", "ORI", "SHUF", "DELAY", "ACQ"]) && C.REGISTRATION.section === 11
        && C.REGISTRATION.amended === "11.7" && S11.includes("**C1′** carries the verdict in its place.") && S11.includes("SUPPORTED if S1, CHASE, NULL and C1′ hold."));
}

sec("2. the circuit, read without flyTracking's gunner (wiringOf), against brain/flyTracking.mjs's");
{
    let s = 99991; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
    const es = []; for (let k = 0; k <= 720; k++) es.push(Math.PI * k / 720, -Math.PI * k / 720); for (let k = 0; k < 600; k++) es.push((rnd() * 2 - 1) * 9);
    let bad = [], amps = [];
    for (const w of C.WIRINGS) { if (w === "none") continue; const A = T.wiringOf(w), B = C.wiringOf(w); if (!Object.is(A.amplitude, B.amplitude)) amps.push(w); if (es.some((e) => !Object.is(A.S(e), B.S(e)))) bad.push(w); }
    ok("every wired arm's S equals flyTracking.wiringOf's at the 721 grid bearings either side and 600 others (to +-9 rad), bit for bit, and so does its amplitude", bad.length === 0 && amps.length === 0, (bad.concat(amps)).slice(0, 4).join(", "));
    let cb = [];
    for (const w of ["fly:medial", "fly:lateral", "flat", "scrambled:1", "scrambled:12", "shuffled:3", "shuffled:7"]) for (const e of [0, 0.01, -0.2, 0.26, 1, -1.6, 2.9, -3.1]) if (!bitEq(T.wiringOf(w).cells(e), C.wiringOf(w).cells(e))) cb.push(`${w}@${e}`);
    ok("the 281 cells after the three steps equal flyTracking's for seven wirings at eight bearings", cb.length === 0, cb.slice(0, 3).join(", "));
    ok("the circuit's constants are flyTracking's: sigma, overlap, baseline, steps", C.SIGMA === T.SIGMA && Object.is(C.OVERLAP, T.OVERLAP) && C.BASELINE === T.BASELINE && C.STEPS === T.STEPS);
    ok("the cells: 281, 135 left-eye and 140 right-eye LC10a, two each of AOTU019 and AOTU025, DNa02 [left, right] as flyTracking's, 6589 edges, flyTracking's places", C.CELLS.n === 281 && C.CELLS.L.length === 135 && C.CELLS.R.length === 140
        && eq(C.CELLS.L, T.EYES.L) && eq(C.CELLS.R, T.EYES.R) && C.CELLS.AOTU019.length === 2 && C.CELLS.AOTU025.length === 2 && eq(C.CELLS.DNa02, T.EYES.DNa02) && C.CELLS.edges === 6589 && C.CELLS.places === PL.ACROSS);
    const none = C.wiringOf("none");
    ok("none commands nothing: S is 0 everywhere and it has no cells; sine has no cells; the lookups are kept", none.S(0.3) === 0 && none.S(-2) === 0 && none.cells === null && C.wiringOf("sine").cells === null && C.wiringOf("fly:medial") === C.wiringOf("fly:medial"));
    ok("an unknown wiring is refused", throws(() => C.wiringOf("fly:dorsal"), /a wiring is/) && throws(() => C.wiringOf("scrambled:x"), /a wiring is/));
    ok("the sign: a passer to the left (e > 0) gives S < 0, so tanh(g S) > 0 turns the chaser left, toward it", C.wiringOf("fly:medial").S(0.3) < 0 && Math.tanh(D.gain * C.wiringOf("fly:medial").S(0.3)) > 0 && C.wiringOf("flat").S(-0.3) > 0);
    ok("wrap is atan2(sin, cos)", Object.is(C.wrap(7), Math.atan2(Math.sin(7), Math.cos(7))) && Object.is(C.wrap(-4), Math.atan2(Math.sin(-4), Math.cos(-4))));
}

/** The registered life written again from 11.2's words, independently of brain/flyDayChase.mjs. */
function refLife(seed, S, delay) {
    const r = OE.stream(seed), a = 2 * Math.PI * r(), d = (2 * r() - 1) * Math.PI / 4, E = [], out = [];
    let x = 0, y = 0, th = Math.PI / 2, px = 3 * Math.cos(a), py = 3 * Math.sin(a), ph = a + Math.PI + d;
    for (let t = 0; t < 800; t++) {
        const dx = px - x, dy = py - y, rr = Math.sqrt(dx * dx + dy * dy), al = Math.atan2(dy, dx) - th, e = Math.atan2(Math.sin(al), Math.cos(al));
        E.push(e);
        const seen = t >= delay ? E[t - delay] : null, c = seen === null ? 0 : Math.tanh(-3 * S(seen));
        th = th + (2 * Math.PI / 100) * c;
        const walk = rr > 0.3; if (walk) { x = x + 0.02 * Math.cos(th); y = y + 0.02 * Math.sin(th); }
        ph = ph + 0.2 * (2 * r() - 1); px = px + 0.02 * Math.cos(ph); py = py + 0.02 * Math.sin(ph);
        out.push({ t, e, seen, c, th, walk, x, y, px, py, r: rr });
    }
    let inFront = 0, sumAbsE = 0, least = Infinity, first = -1, stood = 0;
    out.forEach((k) => { if (first < 0 && Math.abs(k.e) <= OV) first = k.t; if (!k.walk) stood++; if (k.t >= 200) { if (Math.abs(k.e) <= OV) inFront++; sumAbsE += Math.abs(k.e); if (k.r < least) least = k.r; } });
    return { trace: out, inFront, scored: 600, sumAbsE, first: first < 0 ? 800 : first, never: first < 0, stood, least };
}
const FIELDS = ["t", "e", "seen", "c", "th", "walk", "x", "y", "px", "py", "r"], SCORES = ["inFront", "scored", "sumAbsE", "first", "never", "stood", "least"];
const traceEq = (a, b) => a.length === b.length && a.every((k, i) => FIELDS.every((f) => Object.is(k[f], b[i][f])));

sec("3. the life (11.2), against the registered words written again, on try-out lives");
{
    const cases = [["fly:medial", 3, TRY[2]], ["fly:medial", 0, TRY[3]], ["flat", 3, TRY[4]], ["sine", 5, TRY[5]], ["scrambled:2", 1, TRY[6]], ["shuffled:4", 2, TRY[7]], ["none", 3, TRY[8]], ["fly:lateral", 4, TRY[9]]];
    const miss = [];
    for (const [w, dl, seed] of cases) { const S = C.wiringOf(w).S, a = C.runChase(seed, S, { delay: dl, trace: true }), b = refLife(seed, S, dl); if (!traceEq(a.trace, b.trace) || SCORES.some((f) => !Object.is(a[f], b[f]))) miss.push(`${w}@${dl}`); }
    ok("ChaseLife is the registered life bit for bit (every tick's bearing, seen bearing, command, heading, walk, both positions, the distance; every score) for eight arm-delays", miss.length === 0, miss.join(", "));
    const r0 = OE.stream(TRY[2]), a0 = 2 * Math.PI * r0(), d0 = (2 * r0() - 1) * Math.PI / 4, L = new C.ChaseLife().reset(TRY[2]);
    ok("reset draws a, then d, from the life's stream; the passer starts 3 cm out heading a + pi + d; the chaser at the door facing pi/2", Object.is(L.a, a0) && Object.is(L.d, d0) && Object.is(L.px, 3 * Math.cos(a0)) && Object.is(L.py, 3 * Math.sin(a0))
        && Object.is(L.ph, a0 + Math.PI + d0) && L.x === 0 && L.y === 0 && L.th === Math.PI / 2 && L.tick === 0 && L.done === false);
    const k0 = L.advance(C.wiringOf("fly:medial").S), k1 = L.advance(C.wiringOf("fly:medial").S), k2 = L.advance(C.wiringOf("fly:medial").S), k3 = L.advance(C.wiringOf("fly:medial").S);
    ok("before the delay the circuit sees nothing and the heading holds; at tick 3 it sees tick 0's bearing", k0.seen === null && k1.seen === null && k2.seen === null && k0.c === 0 && k2.th === Math.PI / 2 && Object.is(k3.seen, k0.e)
        && Object.is(k3.c, Math.tanh(-3 * C.wiringOf("fly:medial").S(k0.e))));
    const paths = ["fly:medial", "flat", "none", "shuffled:1"].map((w) => C.runChase(TRY[10], C.wiringOf(w).S, { trace: true }).trace);
    ok("the passer's path is the life's alone: the same for four arms, tick for tick", paths.every((p) => p.every((k, t) => Object.is(k.px, paths[0][t].px) && Object.is(k.py, paths[0][t].py))));
    const nn = C.runChase(TRY[11], C.wiringOf("none").S, { trace: true });
    ok("with no command the heading never turns", nn.trace.every((k) => k.th === Math.PI / 2 && k.c === 0));
    const far = C.runChase(TRY[12], () => 0, { trace: true }), cl = C.runChase(TRY[4], C.wiringOf("fly:medial").S, { trace: true });
    ok("the walk-or-stand rule: the chaser walks while the passer is farther than 0.3 cm and stands within it (and the count of standing ticks is kept)", cl.trace.every((k) => k.walk === (k.r > 0.3)) && cl.stood === cl.trace.filter((k) => !k.walk).length && cl.stood > 0
        && cl.trace.some((k) => k.walk) && far.trace.every((k) => k.walk === (k.r > 0.3)), `stood ${cl.stood}`);
    const st = cl.trace.findIndex((k) => !k.walk);
    ok("a standing tick leaves the chaser where it was (it still turns)", st > 0 && cl.trace[st].x === cl.trace[st - 1].x && cl.trace[st].y === cl.trace[st - 1].y);
    const sc = C.runChase(TRY[13], C.wiringOf("fly:medial").S, { trace: true }), tr = sc.trace;
    ok("the scores: in front |e| <= 15 degrees over ticks 200..799 only; 600 scored; the first in-front tick from tick 0; the least distance over the scored ticks", sc.inFront === tr.filter((k) => k.t >= 200 && Math.abs(k.e) <= OV).length && sc.scored === 600
        && sc.first === tr.findIndex((k) => Math.abs(k.e) <= OV) && Object.is(sc.least, Math.min(...tr.filter((k) => k.t >= 200).map((k) => k.r))) && Object.is(sc.share, sc.inFront / 600));
    ok("a chase never in front (no command, try-out 12) scores first 800 and never true, with no in-front tick", far.never === true && far.trace.every((k) => Math.abs(k.e) > OV) && far.first === 800 && far.inFront === 0
        && sc.never === false && sc.first < 800);
    const z0 = C.runChase(TRY[18], C.wiringOf("fly:medial").S, { trace: true });
    ok("a chase in front at tick 0 (try-out 18) scores first 0 and never false", Math.abs(z0.trace[0].e) <= OV && z0.first === 0 && z0.never === false);
    ok("a finished chase refuses another tick; the delay is a whole number of ticks", throws(() => { const l = new C.ChaseLife().reset(TRY[14]); while (!l.done) l.advance(() => 0); l.advance(() => 0); }, /the chase is over/)
        && throws(() => new C.ChaseLife({ delay: 1.5 }), /whole number/) && throws(() => new C.ChaseLife({ delay: -1 }), /whole number/));
    ok("a chase is 800 ticks and the default delay is 3", C.runChase(TRY[15], () => 0, { trace: true }).trace.length === 800 && new C.ChaseLife().delay === 3);
}

sec("4. the helpers");
{
    const a = C.runChase(TRY[16], C.wiringOf("fly:medial").S, { trace: true }), cols = C.columnsOf(a.trace);
    ok("columnsOf keeps the nine fields C1 compares, a column each", eq(Object.keys(cols), ["e", "seen", "c", "th", "walk", "x", "y", "px", "py"]) && eq(C.TRACE_FIELDS, Object.keys(cols)) && cols.e.length === 800 && Object.is(cols.th[400], a.trace[400].th));
    ok("inFrontOf pools in-front ticks over scored ticks", C.inFrontOf([{ inFront: 3, scored: 10 }, { inFront: 7, scored: 30 }]) === 10 / 40 && C.inFrontOf([]) === null);
    ok("scoresOf names the life's seed and its scores", eq(Object.keys(C.scoresOf(new C.ChaseLife().reset(TRY[17]))), ["seed", "inFront", "scored", "share", "sumAbsE", "first", "never", "stood", "least"]));
}

sec("5. the runner (tools/flyDayChaseRun.mjs)");
{
    ok("the try-out: two unregistered lives, fly:medial, flat and none, at 3 ticks", eq(RUN.TRYOUT, { lives: [TRY[0], TRY[1]], wirings: ["fly:medial", "flat", "none"], delays: [3] }));
    ok("the key path's circuit is flyTracking's own read-out (none: 0); the page's is the reader's", RUN.keyS("fly:medial") === T.wiringOf("fly:medial").S && RUN.keyS("none")(0.4) === 0 && RUN.pageS("flat") === C.wiringOf("flat").S);
    const lives = [TRY[18], TRY[19]], r = RUN.runArm("fly:medial", 2, lives), y = lives.map((s) => C.runChase(s, T.wiringOf("fly:medial").S, { delay: 2 }));
    ok("runArm: each life's scores as columns, the passer's last place, and S1's count of every seen bearing (lives x (800 - delay)) with no mismatch", r.wiring === "fly:medial" && r.delay === 2 && eq(r.inFront, y.map((q) => q.inFront)) && bitEq(r.sumAbsE, y.map((q) => q.sumAbsE))
        && eq(r.first, y.map((q) => q.first)) && eq(r.stood, y.map((q) => q.stood)) && bitEq(r.least, y.map((q) => q.least)) && eq(r.never, y.map((q) => q.never)) && r.passer.length === 2 && r.s1.compared === 2 * 798 && r.s1.mismatches === 0);
    const ends = lives.map((s) => { const l = new C.ChaseLife({ delay: 2 }).reset(s); while (!l.done) l.advance(T.wiringOf("fly:medial").S); return [l.px, l.py]; });
    ok("runArm keeps each life's passer's last place", r.passer.every((p, i) => Object.is(p[0], ends[i][0]) && Object.is(p[1], ends[i][1])));
    const KS = T.wiringOf("flat").S, off = RUN.runArm("flat", 3, [TRY[18]], { key: KS, page: (e) => (e > 0 ? KS(e) + 1e-12 : KS(e)) }), on = RUN.runArm("flat", 3, [TRY[18]]);
    const left = C.runChase(TRY[18], KS, { delay: 3, trace: true }).trace.filter((k) => k.seen !== null && k.seen > 0).length;
    ok("runArm counts each seen bearing whose page read-out differs from the key's (S1's machinery), and the chase follows the key's", off.s1.compared === 797 && off.s1.mismatches === left && left > 0 && left < 797
        && eq(off.inFront, on.inFront) && bitEq(off.sumAbsE, on.sumAbsE), `${off.s1.mismatches} of ${off.s1.compared}, ${left} seen to the left`);
    const all = RUN.runAll({ lives: [TRY[18]], wirings: ["sine", "none"], delays: [0, 5] });
    ok("runAll: wiring-major order and the summed counts", eq(all.arms.map((a) => [a.wiring, a.delay]), [["sine", 0], ["sine", 5], ["none", 0], ["none", 5]]) && all.s1.compared === 800 + 795 + 800 + 795 && all.s1.mismatches === 0);
    const card = RUN.cardOf(true);
    const ref = C.runChase(TRY[0], T.wiringOf("fly:medial").S, { delay: 3, trace: true }), refc = C.columnsOf(ref.trace);
    ok("cardOf --tryout: the try-out's first life, fly:medial at 3 ticks on flyTracking's circuit, every tick as columns and the scores", card.wiring === "fly:medial" && card.delay === 3 && card.lives.length === 1 && card.lives[0].seed === TRY[0]
        && C.TRACE_FIELDS.every((f) => eq(card.lives[0].trace[f], refc[f])) && SCORES.every((f) => Object.is(card.lives[0].scores[f], ref[f])) && !("trace" in card.lives[0].scores) && eq(RUN.cardLivesOf(false), C.cardLives()));
    ok("the modules whose sha256s the file keeps", eq(RUN.MODULES, ["brain/flyTracking.mjs", "brain/lc10Topology.mjs", "brain/lc10Synapses.mjs", "brain/lc10Places.mjs", "brain/flyDayChase.mjs"]) && Object.values(RUN.modulesSha()).every((h) => /^[0-9a-f]{64}$/.test(h)));
    const AO = RUN.argsOf;
    ok("argsOf (pure): --out with exactly one of --registered and --tryout; neither, both, no --out, a flag for --out or another flag is refused", eq(AO(["--out", "k.json", "--registered"]), { ok: true, out: "k.json", tryout: false })
        && eq(AO(["--tryout", "--out", "t.json"]), { ok: true, out: "t.json", tryout: true }) && !AO(["--out", "k.json"]).ok && !AO(["--out", "k.json", "--tryout", "--registered"]).ok && !AO(["--registered"]).ok
        && !AO(["--out", "--registered"]).ok && !AO(["--out", "k.json", "--registered", "--fast"]).ok && !AO([]).ok);
    const RSRC = fs.readFileSync(path.join(ENG, "tools/flyDayChaseRun.mjs"), "utf8");
    ok("the command reads its arguments through argsOf alone", RSRC.includes("const A = argsOf(process.argv.slice(2));") && RSRC.includes("if (!A.ok) {") && RSRC.includes("const { out, tryout } = A,"));
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "flychase-")), out = path.join(dir, "t.json"), cmd = path.join(ENG, "tools/flyDayChaseRun.mjs");
    const both = spawnSync(process.execPath, [cmd, "--out", out, "--tryout", "--registered"], { encoding: "utf8", timeout: 60000 });
    ok("the command refuses both flags (exit 2, nothing written; with both named a broken refusal would run the try-out, never the registered lives)", both.status === 2 && !fs.existsSync(out) && /--registered \| --tryout/.test(both.stderr));
    const tr = spawnSync(process.execPath, [cmd, "--out", out, "--tryout"], { encoding: "utf8" }), j = tr.status === 0 ? JSON.parse(fs.readFileSync(out, "utf8")) : null;
    ok("--tryout writes the try-out file, says so, and prints no row", tr.status === 0 && /TRYOUT: not the registered experiment/.test(tr.stdout) && !/HOLDS|MISSES|VERDICT/.test(tr.stdout) && !!j && j.tryout === true && j.round === "fly-day-stage4a"
        && eq(j.lives, [TRY[0], TRY[1]]) && j.arms.length === 3 && j.s1.compared === 3 * 2 * 797 && j.s1.mismatches === 0 && j.card.lives[0].seed === TRY[0]);
    ok("the reader refuses the try-out file", !!j && AG.rows(j, null).verdict === "NOT WEIGHED (the checks failed)" && AG.integrity(j).some((x) => /TRYOUT/.test(x)));
    fs.rmSync(dir, { recursive: true, force: true });
}

// ---- scripted files for the reader: the registered shapes with numbers chosen here (no registered life is run) ----------------------------------------
const CARD_SRC = [TRY[0], TRY[1]].map((s) => { const r = C.runChase(s, T.wiringOf("fly:medial").S, { delay: 3, trace: true }), { trace, ...scores } = r; return { scores, trace: C.columnsOf(trace) }; });
const SHARE = (w, d) => {
    const base = { "fly:medial": [0.96, 0.96, 0.955, 0.95, 0.9, 0.85], "fly:lateral": [0.96, 0.96, 0.955, 0.952, 0.9, 0.85], flat: [0.97, 0.96, 0.93, 0.9, 0.8, 0.7], sine: [0.93, 0.93, 0.93, 0.92, 0.9, 0.88], none: [0.01, 0.01, 0.01, 0.01, 0.01, 0.01] };
    if (base[w]) return base[w][d];
    if (w.startsWith("scrambled:")) return 0.94 + 0.004 * Number(w.slice(10));
    return Number(w.slice(9)) <= 5 ? 0.95 : 0.1;
};
function synthKey({ share = SHARE, first = (w) => (w === "flat" ? 28 : 30), mutate = null } = {}) {
    const L = D.lives.length, arms = [];
    for (const w of C.WIRINGS) for (const d of D.delays) {
        const k = Math.round(share(w, d) * 600), f = first(w);
        arms.push({ wiring: w, delay: d, inFront: Array(L).fill(k), scored: Array(L).fill(600), sumAbsE: Array(L).fill(12.5), first: Array(L).fill(f), never: Array(L).fill(f === 800), stood: Array(L).fill(20), least: Array(L).fill(0.3),
            passer: D.lives.map((_, i) => [i / 7, -i / 3]), s1: { compared: L * (800 - d), mismatches: 0 } });
    }
    const card = { wiring: "fly:medial", delay: 3, lives: CARD_SRC.map((x, i) => ({ seed: D.lives[i], scores: { ...x.scores, seed: D.lives[i] }, trace: x.trace })) };
    const m3 = arms.find((a) => a.wiring === "fly:medial" && a.delay === 3);
    card.lives.forEach((x, i) => { for (const f of ["inFront", "scored", "sumAbsE", "first", "never", "stood", "least"]) m3[f][i] = x.scores[f]; });
    const key = { round: "fly-day-stage4a", section: 11, registration: C.REGISTRATION, path: "key", tryout: false, lives: D.lives, wirings: C.WIRINGS, delays: D.delays,
        world: { ticks: D.ticks, scoredFrom: D.scoredFrom, gain: D.gain, turnPerTick: D.turnPerTick, stopCm: D.stopCm, meander: D.meander, overlap: D.overlap },
        modules: Object.fromEntries(RUN.MODULES.map((m, i) => [m, String(i).repeat(64).slice(0, 64)])), arms, s1: { compared: arms.reduce((s, a) => s + a.s1.compared, 0), mismatches: 0 }, card };
    const j = JSON.parse(JSON.stringify(key)); if (mutate) mutate(j); return j;
}
const synthCard = (key, mutate = null) => { const c = JSON.parse(JSON.stringify({ round: "fly-day-stage4a-card", section: 11, tryout: false, wiring: "fly:medial", delay: 3, adapter: { vendor: "scripted" }, software: true,
    lives: key.card.lives.map((x) => ({ seed: x.seed, early: false, ticks: 800, scores: x.scores, trace: x.trace })), pageErrors: [] })); if (mutate) mutate(c); return c; };
const arm = (j, w, d) => j.arms.find((a) => a.wiring === w && a.delay === d);
const lineOf = (r, re) => r.lines.find((l) => re.test(l)) || "";

sec("6. the reader (tools/flyDayStage4aAgg.mjs) on scripted files");
{
    const K0 = synthKey(), R0 = AG.rows(K0, synthCard(K0));
    ok("a whole scripted pair: S1 held, CHASE and NULL hold, C1' holds, C1 bit for bit held, SUPPORTED under both rules", AG.integrity(K0).length === 0 && R0.verdict === "SUPPORTED" && R0.first === "SUPPORTED" && /^S1: HELD/.test(R0.lines[0])
        && /^CHASE: HOLDS -- fly:medial's IN FRONT at 30 ms: 0\.950/.test(lineOf(R0, /^CHASE/)) && /^NULL: HOLDS/.test(lineOf(R0, /^NULL/)) && /^C1' \(11\.7\): HOLDS/.test(lineOf(R0, /^C1'/)) && /HELD -- 0 values differ/.test(lineOf(R0, /^C1 as first/)), R0.lines.slice(0, 4).join(" | "));
    ok("the predictions as scripted: FLAT, SINE, SCR, ORI, SHUF, DELAY and ACQ all CAME", ["FLAT", "SINE", "SCR", "ORI", "SHUF", "DELAY", "ACQ"].every((r) => / CAME -- /.test(lineOf(R0, new RegExp("^" + r + " ")))), ["FLAT", "SINE", "SCR", "ORI", "SHUF", "DELAY", "ACQ"].map((r) => lineOf(R0, new RegExp("^" + r + " ")).slice(0, 40)).join(" | "));
    ok("the reported table: 7 arms x 6 delays, and each scrambled and shuffled seed at 30 ms", R0.lines.filter((l) => /^  \S.* \d+ ms  /.test(l)).length === 42 && /scrambled at 30 ms, each seed's IN FRONT: 1: 0\.943, 2: 0\.948/.test(R0.lines.join("\n")) && /shuffled at 30 ms, each seed's IN FRONT: 1: 0\.950/.test(R0.lines.join("\n")));
    ok("SCR weighs the mean of the 12 scrambles (0.966), not one seed", / CAME -- scrambled \(the mean of 12\) - fly:medial: 0\.966 - /.test(lineOf(R0, /^SCR/)), lineOf(R0, /^SCR/));
    ok("no card file: INCOMPLETE, and C1 is not read", AG.rows(K0, null).verdict === "INCOMPLETE (no card run: C1 not read)" && /^C1: NOT READ -- no card file/.test(lineOf(AG.rows(K0, null), /^C1: NOT READ/)));
    const v = (mut, cmut = null) => { const k = synthKey({ mutate: mut }); return AG.rows(k, synthCard(k, cmut)); };
    ok("S1 missed (one mismatch, or a seen bearing not compared): NOT WEIGHED", v((j) => { arm(j, "sine", 2).s1.mismatches = 1; }).verdict === "NOT WEIGHED (S1 missed)" && v((j) => { arm(j, "flat", 0).s1.compared -= 1; }).verdict === "NOT WEIGHED (S1 missed)");
    const failed = (mut) => { const k = synthKey({ mutate: mut }); return AG.integrity(k).length > 0 && AG.rows(k, null).verdict === "NOT WEIGHED (the checks failed)"; };
    ok("the key file's checks: a try-out, the lives, the arms, the delays, a world constant, the modules", failed((j) => { j.tryout = true; }) && failed((j) => { j.lives = j.lives.slice(1).concat([1]); }) && failed((j) => { j.wirings = j.wirings.slice(0, 28); })
        && failed((j) => { j.delays = [0, 1, 2, 3, 4]; }) && failed((j) => { j.world.gain = -2.9; }) && failed((j) => { j.world.stopCm = 0.25; }) && failed((j) => { j.world.overlap = 0.26; }) && failed((j) => { delete j.modules; }) && failed((j) => { j.round = "fly-day-stage3"; }));
    ok("the key file's checks: an arm out of order, a short column, a scored count not 600, never against first, the passer's path not the life's", failed((j) => { [j.arms[0], j.arms[1]] = [j.arms[1], j.arms[0]]; }) && failed((j) => { arm(j, "flat", 3).least.pop(); })
        && failed((j) => { arm(j, "sine", 1).scored[5] = 599; }) && failed((j) => { const a = arm(j, "none", 4); a.never[9] = true; a.inFront[9] = 0; }) && failed((j) => { const a = arm(j, "none", 4); a.first[9] = 800; a.never[9] = true; a.inFront[9] = 5; })
        && failed((j) => { arm(j, "shuffled:2", 5).passer[17] = [17 / 7, 0]; }) && failed((j) => { arm(j, "flat", 2).inFront[3] = 601; }));
    ok("the key file's checks: a module's sha256 short or missing, S1's counts missing", failed((j) => { j.modules["brain/flyTracking.mjs"] = "abc"; }) && failed((j) => { delete j.modules["brain/lc10Places.mjs"]; }) && failed((j) => { delete arm(j, "flat", 1).s1.compared; }));
    ok("the key file's checks: the card block's lives, its trace's length, its scores against the arm's", failed((j) => { j.card.lives[1].seed = D.lives[2]; }) && failed((j) => { j.card.lives[0].trace.th.pop(); }) && failed((j) => { j.card.delay = 2; })
        && failed((j) => { j.card.lives[0].scores.stood += 1; }) && failed((j) => { j.card.lives[1].trace.seen[2] = 0.1; }));
    const cfail = (cmut) => { const k = synthKey(), c = synthCard(k, cmut); return AG.cardIntegrity(c).length > 0 && AG.rows(k, c).verdict === "INCOMPLETE (the card file failed its checks: C1 not read)"; };
    ok("the card file's checks: a try-out, the arm, the lives, a chase stopped early, a page error -- INCOMPLETE", cfail((c) => { c.tryout = true; }) && cfail((c) => { c.wiring = "flat"; }) && cfail((c) => { c.lives = c.lives.slice(0, 1); }) && cfail((c) => { c.lives[0].early = true; })
        && cfail((c) => { c.pageErrors = ["boom"]; }) && cfail((c) => { c.round = "fly-day-stage3-card"; }) && cfail((c) => { c.delay = 2; }));
    const near = (cmut) => { const k = synthKey(), r = AG.rows(k, synthCard(k, cmut)); return r; };
    const tiny = near((c) => { c.lives[1].trace.th[500] += 1e-12; c.lives[0].scores.sumAbsE += 1e-11; });
    ok("C1': differences within 1e-9 hold; C1 bit for bit misses, and the verdict under the rule first registered is NOT SUPPORTED", tiny.verdict === "SUPPORTED" && tiny.first === "NOT SUPPORTED" && /MISSED -- 2 values differ/.test(lineOf(tiny, /^C1 as first/)), lineOf(tiny, /^C1 as first/));
    ok("C1': a continuous value off by more than 1e-9 misses (NOT SUPPORTED)", near((c) => { c.lives[0].trace.x[100] += 2e-9; }).verdict === "NOT SUPPORTED" && near((c) => { c.lives[1].trace.c[7] -= 1e-6; }).verdict === "NOT SUPPORTED"
        && near((c) => { c.lives[0].scores.least += 1e-8; }).verdict === "NOT SUPPORTED" && near((c) => { c.lives[0].trace.seen[3] += 1e-8; }).verdict === "NOT SUPPORTED");
    ok("C1': a walk flipped, or an integer score off by one, misses", near((c) => { c.lives[0].trace.walk[300] = !c.lives[0].trace.walk[300]; }).verdict === "NOT SUPPORTED" && near((c) => { c.lives[1].scores.inFront -= 1; }).verdict === "NOT SUPPORTED"
        && near((c) => { c.lives[0].scores.first += 1; }).verdict === "NOT SUPPORTED" && near((c) => { c.lives[1].scores.stood += 1; }).verdict === "NOT SUPPORTED");
    const k1 = synthKey({ mutate: (j) => { j.card.lives[0].trace.e[250] = OV; } }), c1 = synthCard(k1, (c) => { c.lives[0].trace.e[250] = OV + 1e-12; });
    ok("C1': an in-front call that flips at 15 degrees misses even within 1e-9", AG.cardNear(k1, c1).held === false && AG.cardNear(k1, c1).miss.some((m) => /in-front call/.test(m)) && AG.cardNear(synthKey(), synthCard(synthKey())).held === true);
    const sv = (share) => AG.rows(synthKey({ share }), null);
    const exact = (j) => { const a = arm(j, "fly:medial", 3), rest = 102000 - a.inFront[0] - a.inFront[1]; for (let i = 2; i < 200; i++) a.inFront[i] = Math.floor(rest / 198) + (i - 2 < rest % 198 ? 1 : 0); };
    const kx = synthKey({ mutate: exact }), rx = AG.rows(kx, synthCard(kx)), nx = AG.rows(synthKey({ share: (w, d) => (w === "none" && d === 3 ? 0.05 : SHARE(w, d)) }), null);
    ok("the bounds are met at the bound: fly:medial at exactly 0.85 HOLDS, and none at exactly 0.05 HOLDS", /^CHASE: HOLDS -- fly:medial's IN FRONT at 30 ms: 0\.850/.test(lineOf(rx, /^CHASE/)) && rx.verdict === "SUPPORTED" && /^NULL: HOLDS -- none's IN FRONT at 30 ms: 0\.050/.test(lineOf(nx, /^NULL/)), lineOf(rx, /^CHASE/));
    ok("CHASE misses below 0.85 and NULL misses above 0.05: NOT SUPPORTED", sv((w, d) => (w === "fly:medial" && d === 3 ? 0.84 : SHARE(w, d))).verdict === "NOT SUPPORTED" && sv((w, d) => (w === "none" && d === 3 ? 0.06 : SHARE(w, d))).verdict === "NOT SUPPORTED"
        && sv((w, d) => (w === "none" && d === 2 ? 0.5 : SHARE(w, d))).verdict === "INCOMPLETE (no card run: C1 not read)");
    const came = (share, rx, first) => / CAME -- /.test(lineOf(AG.rows(synthKey({ share, first }), null), rx));
    const at = (w0, d0, x) => (w, d) => (w === w0 && d === d0 ? x : SHARE(w, d));
    ok("FLAT and SINE come only at their bounds or above", !came(at("flat", 3, 0.925), /^FLAT/) && came(at("flat", 3, 0.915), /^FLAT/) && !came(at("sine", 3, 0.935), /^SINE/) && came(at("sine", 3, 0.925), /^SINE/) && !came(at("sine", 3, 0.96), /^SINE/));
    ok("SCR comes when the scrambles' mean is at least the fly's; ORI within +-0.01 either way", !came((w, d) => (w.startsWith("scrambled:") && d === 3 ? 0.94 : SHARE(w, d)), /^SCR/) && !came(at("fly:lateral", 3, 0.935), /^ORI/) && came(at("fly:lateral", 3, 0.945), /^ORI/)
        && !came(at("fly:lateral", 3, 0.965), /^ORI/));
    ok("SHUF counts the shuffled seeds at or above 0.5: 4 or 6 do not come", !came((w, d) => (w === "shuffled:5" ? 0.2 : SHARE(w, d)), /^SHUF/) && !came((w, d) => (w === "shuffled:6" ? 0.5 : SHARE(w, d)), /^SHUF/) && came((w, d) => (w === "shuffled:6" ? 0.49 : SHARE(w, d)), /^SHUF/));
    ok("DELAY needs both halves: flat at least the fly at 0 ms, and the fly 0.1 ahead at 50 ms", !came(at("flat", 0, 0.95), /^DELAY/) && !came(at("flat", 5, 0.76), /^DELAY/) && came(at("flat", 5, 0.74), /^DELAY/));
    ok("ACQ comes when the fly's mean first in-front tick is at least a tick after flat's", !came(SHARE, /^ACQ/, (w) => (w === "flat" ? 29.5 : 30)) && came(SHARE, /^ACQ/, (w) => (w === "flat" ? 29 : 30)));
    const st = AG.statsOf({ inFront: [300, 600, 0, 150], scored: [600, 600, 600, 600], sumAbsE: [Math.PI, Math.PI, 2 * Math.PI, 0], first: [10, 20, 800, 30], never: [false, false, true, false], stood: [4, 6, 0, 2], least: [0.2, 0.9, 0.4, 0.5] });
    ok("statsOf pools and converts: IN FRONT, |e| in degrees, the mean first tick, the never count, the mean standing, the median least distance", st.inFront === 1050 / 2400 && Math.abs(st.absDeg - 4 * 180 / 2400) < 1e-12 && st.first === 215 && st.never === 1 && st.stood === 3
        && Math.abs(st.least - 0.45) < 1e-12, JSON.stringify(st));
}

sec("7. the page's half in node (brain/flyDayChasePage.mjs): a stand-in 2D context");
{
    const quick = async () => {};
    const r = await PG.chaseActOnPage({ lives: [TRY[4], TRY[5]], yieldNow: quick });
    ok("chaseActOnPage plays fly:medial at 3 ticks by default and gives runChase's chases (every tick, every score)", r.wiring === "fly:medial" && r.delay === 3 && r.lives.length === 2 && r.lives.every((x, i) => {
        const y = C.runChase([TRY[4], TRY[5]][i], C.wiringOf("fly:medial").S, { delay: 3, trace: true }), cy = C.columnsOf(y.trace); return x.early === false && x.ticks === 800 && C.TRACE_FIELDS.every((f) => bitEq(x.trace[f], cy[f])) && SCORES.every((f) => Object.is(x.scores[f], y[f])); }));
    const counter = { n: 0 }, ctx = (w, h) => new Proxy({ canvas: { width: w, height: h } }, { get: (t, k) => (k in t ? t[k] : () => { counter.n++; }), set: (t, k, v) => { t[k] = v; return true; } });
    const cv = (w, h) => ({ width: w, height: h, getContext: () => ctx(w, h) }), canvases = { world: cv(480, 270), eye: cv(480, 270), gf: cv(480, 120) };
    let yields = 0;
    const r2 = await PG.chaseActOnPage({ wiring: "flat", delay: 5, lives: [TRY[6]], canvases, every: 50, yieldNow: async () => { yields++; } }), y2 = C.runChase(TRY[6], C.wiringOf("flat").S, { delay: 5, trace: true });
    ok("with canvases the three pictures are drawn, the chase is the same, and without a pace it yields every `every` ticks", counter.n > 1000 && bitEq(r2.lives[0].trace.th, C.columnsOf(y2.trace).th) && Object.is(r2.lives[0].scores.sumAbsE, y2.sumAbsE) && yields === 16);
    let paced = 0, y3 = 0;
    const r3 = await PG.chaseActOnPage({ lives: [TRY[7]], pace: async () => { paced++; }, yieldNow: async () => { y3++; } });
    ok("with a pace it is awaited once a tick and nothing else yields", paced === 800 && y3 === 0 && r3.lives[0].ticks === 800);
    let ticks = 0;
    const r4 = await PG.chaseActOnPage({ lives: [TRY[8]], stop: () => ++ticks > 300, yieldNow: quick });
    ok("Stop ends the chase early: no scores, its ticks so far", r4.lives[0].early === true && r4.lives[0].scores === null && r4.lives[0].ticks === 300 && r4.lives[0].trace.e.length === 300);
    const r5 = await PG.chaseActOnPage({ wiring: "none", lives: [TRY[9]], canvases, yieldNow: quick });
    ok("a wiring with no cells (none) still draws and plays", r5.lives[0].ticks === 800 && r5.lives[0].trace.th.every((x) => x === Math.PI / 2));
    let lived = 0; await PG.chaseActOnPage({ lives: [TRY[10], TRY[11]], yieldNow: quick, onLife: async (x) => { lived += x.seed ? 1 : 0; } });
    ok("onLife hears each life", lived === 2);
}

sec("8. the command: tools/ship/flyDay.mjs --stage 4a (a scripted page)");
{
    const ro = X.readOptions;
    ok("--stage 4a is read; a lead and a size are refused; no stage 4 or 9", ro({ "--out": "o", "--stage": "4a" }).ok && ro({ "--out": "o", "--stage": "4a" }).opts.stage === "4a" && !ro({ "--out": "o", "--stage": "4a", "--lead": "sky" }).ok
        && !ro({ "--out": "o", "--stage": "4a", "--size": "64" }).ok && !ro({ "--out": "o", "--stage": "4" }).ok && !ro({ "--out": "o", "--stage": "9" }).ok);
    ok("lives4aOf: the try-out's one life, or the registered card lives", eq(X.lives4aOf(true), [TRY[0]]) && eq(X.lives4aOf(false), [D.lives[0], D.lives[1]]));
    ok("the page script plays the act with the wiring, delay and lives it is given, on 480 x 270 and 480 x 120 canvases", X.PAGE_SCRIPT_4A.includes('await import("/brain/flyDayChasePage.mjs")') && X.PAGE_SCRIPT_4A.includes("P.chaseActOnPage({ wiring: a.wiring, delay: a.delay, lives: a.lives, canvases: { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120) }"));
    let got = null;
    const page = { wiring: "fly:medial", delay: 3, lives: [{ seed: D.lives[0], early: false }, { seed: D.lives[1], early: false }] };
    const kit = (rr) => ({ runPage: async (o) => { got = o; return rr; } });
    const q = await X.runDay4a({ kit: kit({ ok: true, adapter: { vendor: "scripted" }, software: true, result: { r: page, errs: [] }, pageErrors: [] }) });
    ok("runDay4a: the card's wiring, delay and lives go to the page; the record is stage 4a's card round", !!got && eq(got.args, { wiring: "fly:medial", delay: 3, lives: [D.lives[0], D.lives[1]] }) && got.script === X.PAGE_SCRIPT_4A && q.round === "fly-day-stage4a-card" && q.section === 11
        && q.tryout === false && q.wiring === "fly:medial" && q.delay === 3 && q.lives.length === 2 && q.software === true && eq(q.registration, C.REGISTRATION));
    const qt = await X.runDay4a({ tryout: true, kit: kit({ ok: true, adapter: { vendor: "scripted" }, software: true, result: { r: { wiring: "fly:medial", delay: 3, lives: [{ seed: TRY[0], early: false }] }, errs: [] }, pageErrors: [] }) });
    ok("runDay4a --tryout: the try-out's one life goes to the page, and the record says it is a try-out", eq(got.args.lives, [TRY[0]]) && qt.tryout === true && qt.lives.length === 1);
    const sk = await X.runDay4a({ kit: kit({ skipped: true, reason: "none here" }) }), fl = await X.runDay4a({ kit: kit({ ok: false, reason: "broke" }) });
    ok("a page that cannot run is skipped or failed, not written", sk.skipped === true && fl.failed === true && /broke/.test(fl.reason));
    let wrote = null; const outs = [];
    const code = await X.main(["--stage", "4a", "--out", "o.json"], { out: (l) => outs.push(l), err: () => {}, writeFile: (p, s) => { wrote = [p, s]; }, kit: kit({ ok: true, adapter: { vendor: "scripted" }, software: true, result: { r: page, errs: [] }, pageErrors: [] }) });
    ok("main writes the file and prints only where it wrote", code === 0 && !!wrote && wrote[0] === "o.json" && JSON.parse(wrote[1]).round === "fly-day-stage4a-card" && outs.length === 1 && /wrote o\.json: 2 card lives, stage 4a, adapter SOFTWARE/.test(outs[0]));
    const c2 = await X.main(["--stage", "4a", "--size", "64", "--out", "o.json"], { out: () => {}, err: () => {}, writeFile: () => {}, kit: {} });
    ok("main refuses --size with stage 4a (exit 2)", c2 === 2);
}

sec("9. fly-day.html's chase act (its text)");
{
    const html = fs.readFileSync(path.join(ENG, "fly-day.html"), "utf8");
    ok("the act switch offers the chase (stage 4a) with its controls: seven wirings with fly:medial first, the six delays with 30 ms chosen, a registered life 0 to 199", html.includes('<option value="chase">the chase (stage 4a)</option>') && html.includes('<span id="chaseControls" style="display:none">')
        && /<select id="chaseWiring"><option value="fly:medial">[^<]*<\/option>(<option value="[^"]+">[^<]*<\/option>){6}<\/select>/.test(html) && html.includes('<option value="3" selected>30 ms</option>') && html.includes('<input id="chaseLife" type="number" min="0" max="199" value="0">'));
    ok("it imports the chase page and module and plays and measures through them", html.includes('import * as P4 from "/brain/flyDayChasePage.mjs";') && html.includes('import * as S4 from "/brain/flyDayChase.mjs";') && html.includes("P4.chaseActOnPage({ wiring, delay, lives: [seed], canvases, pace, every: pace ? 1 : 10, stop: () => stopped })")
        && html.includes("P4.chaseActOnPage({ canvases, onLife:") && html.includes('el("chaseLife").value) || 0))), seed = S4.DAY_CHASE.lives[k];'));   // the chase act's own line: the courtship act (stage 13b) has one like it
    ok("the act's controls, text and measure name are switched with it, and Play and Measure reach it", html.includes('el("chaseControls").style.display = a === "chase" ? "" : "none"; el("chaseText").style.display = a === "chase" ? "" : "none";')
        && html.includes('chase: ["The two flies, from above", "The tracking circuit: LC10a to AOTU019 and AOTU025 to DNa02", "The passer\'s bearing", "Measure the 2 card lives"]') && html.includes('if (el("act").value === "chase") { try { await playChase(); }') && html.includes('if (el("act").value === "chase") { try { await measureChase(); }'));
    ok("Stop is live for the chase act; a stopped chase says so in its own words", html.includes('el("stop").disabled = !on || el("act").value === "threat";') && html.includes("x.early ? `stopped after ${x.ticks} ticks` :"));
    ok("the page says which parts are stand-ins and what was chosen", html.includes("the passer is a path that meanders, not a fly. These are stand-ins.") && html.includes("a delay chosen from flying flies' pursuits") && html.includes("Nothing was trained."));
}

sec("10. the pictures (brain/flyDayChaseShow.mjs) on a stand-in context, at the edges of a chase");
{
    let calls = 0, threw = null;
    const ctx = (w, h) => new Proxy({ canvas: { width: w, height: h } }, { get: (t, k) => (k in t ? t[k] : () => { calls++; }), set: (t, k, v) => { t[k] = v; return true; } });
    try {
        const L = new C.ChaseLife().reset(TRY[12]);
        SH.drawChaseTop(ctx(480, 270), { trail: [], ptrail: [], x: 0, y: 0, th: Math.PI / 2, px: L.px, py: L.py, ph: L.ph, t: 0, k: null, inFront: 0, scored: 0 });
        SH.drawCircuit(ctx(480, 270), { h: null, seen: null, c: 0, wiring: "fly:medial" });
        SH.drawBearing(ctx(480, 120), { es: [], t: 0 });
        const y = C.runChase(TRY[12], C.wiringOf("fly:medial").S, { trace: true }), k = y.trace[799];
        SH.drawChaseTop(ctx(480, 270), { trail: y.trace.map((q) => [q.x, q.y]), ptrail: y.trace.map((q) => [q.px, q.py]), x: k.x, y: k.y, th: k.th, px: k.px, py: k.py, ph: 1, t: 800, k, inFront: y.inFront, scored: 600 });
        SH.drawCircuit(ctx(480, 270), { h: C.wiringOf("fly:medial").cells(k.seen), seen: k.seen, c: k.c, wiring: "fly:medial" });
        SH.drawCircuit(ctx(480, 270), { h: new Float64Array(281), seen: -0.5, c: -1, wiring: "flat" });
        SH.drawBearing(ctx(480, 120), { es: y.trace.map((q) => q.e), t: 800 });
    } catch (e) { threw = e; }
    ok("the three pictures draw at a chase's start and end, before the circuit sees anything and with every tick, without throwing", !threw && calls > 400, threw ? String(threw.message) : `${calls} calls`);
    ok("the pictures' colours: the fly, the passer, the band", /^#/.test(SH.SHOW.fly) && /^#/.test(SH.SHOW.passer) && /^#/.test(SH.SHOW.band) && SH.SHOW.fly !== SH.SHOW.passer);
}

finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
