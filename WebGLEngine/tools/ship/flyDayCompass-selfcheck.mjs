// WebGLEngine/tools/ship/flyDayCompass-selfcheck.mjs -- UNNUMBERED. The PURE gate of A Day in the Life, stage 2 (brain/FLY_DAY_DEMO_WIP.md section 9): brain/flyDayCompass.mjs, brain/flyDayOrientPage.mjs (on stand-ins
// for the device), brain/flyDayOrientShow.mjs, fly-day.html's text, the runner tools/flyDayOrientRun.mjs, the reader tools/flyDayStage2Agg.mjs (scripted files) and tools/ship/flyDay.mjs --stage 2 (a scripted page).
// No browser, no device. The page itself is tools/ship/flyDayRun-selfcheck.mjs's. EVERY LIFE RUN HERE IS ONE THAT IS NOT REGISTERED (610000001 + 7919 k, the try-outs' lives): nothing here runs or reads a registered
// life or row. SABOTAGE LOG: tools/flyDayCompassSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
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
const bitEq = (a, b) => a.length === b.length && Array.from(a).every((x, i) => Object.is(x, b[i]));
const DEG = Math.PI / 180, wrapPi = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const mulberry = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const W = await import("../../brain/flyDayCompass.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const F = await import("../../brain/flyEyeView.mjs");
const CE = await import("../../brain/rl/compassEnv.mjs");
const HE = await import("../../brain/rl/homeEnv.mjs");
const HF = await import("../../brain/rl/homingFly.mjs");
const CF = await import("../../brain/rl/compassFly.mjs");
const CB = await import("../../render/cubeBake.js");
const PF = await import("./flyHome.mjs");
const PW = await import("./paintingFly.mjs");
const R = await import("../flyDayOrientRun.mjs");
const A = await import("../flyDayStage2Agg.mjs");
const X = await import("./flyDay.mjs");
const PG = await import("../../brain/flyDayOrientPage.mjs");
const SH = await import("../../brain/flyDayOrientShow.mjs");

const TRY = Array.from({ length: 5 }, (_, k) => 610000001 + 7919 * k);   // the try-outs' lives: not registered
/** A stand-in for the card's capture: a cube of M texels a face whose texels are cast from the answer key (8-bit, as the capture stores them) only when read. At the registered 256 a texel's half-diagonal
 *  (about 0.32 degrees at a face's centre) is inside the skipping box's 0.5-degree margin, so the skipping band is exact on it; on a much coarser cube it need not be. */
function lazyKeyCube(scene, eye, M) {
    const faces = Array.from({ length: 6 }, (_, f) => {
        const t = new Float32Array(M * M * 3).fill(NaN);
        return new Proxy(t, { get(o, p) {
            if (typeof p === "string" && /^\d+$/.test(p)) { const k = +p, q = k - (k % 3); if (Number.isNaN(o[k])) { const c = V.radianceAlong(scene, eye, CB.faceTexelDir(f, (q / 3) % M, Math.floor(q / 3 / M), M)); for (let z = 0; z < 3; z++) o[q + z] = Math.round(255 * Math.min(1, Math.max(0, c[z]))) / 255; } return o[k]; }
            return Reflect.get(o, p);
        } });
    });
    return { size: M, faces };
}
const C = R.committedWeights(), WT = C.weights;

sec("1. the registered constants (9.2 and 9.3)");
{
    const O = W.DAY_ORIENT;
    ok("the step, the clock, the door (FIELD.eye, 2 cm up), the landmarks' elevations, size and distances", O.stepCm === 0.02 && O.tickMs === 10 && eq(O.door, V.FIELD.eye) && eq(O.door, [0.7, 2, 0.3]) && eq(O.elevDeg, [10, 25]) && O.refDeg === 5 && eq(O.dist, { far: 300, near: 20 }) && eq(O.arms, ["far", "near"]));
    ok("the band: elevation 1 to 89 degrees, 1-degree pixels, 4 x 4 samples; 360 columns and 88 rows", O.band.elLo === 1 && O.band.elHi === 89 && O.band.pix === 1 && O.band.ss === 4 && W.NCOL === 360 && W.NROW === 88);
    ok("the lives: 100, 520000001 + 7919 k, and none of the try-outs' lives among them", O.lives.length === 100 && O.lives.every((s, k) => s === 520000001 + 7919 * k) && !TRY.some((s) => O.lives.includes(s)) && !R.TRYOUT.lives.some((s) => O.lives.includes(s)));
    ok("the orient span (ticks 500 to 999), the draws 1 to 4, the hand rule [1, 0, 1]", eq(O.orient, [500, 1000]) && W.ORIENT_FROM === CE.SCORE_FROM && W.ORIENT_TO === HE.HOME_AT && eq(O.draws, [1, 2, 3, 4]) && eq(O.hand, [1, 0, 1]));
    ok("the bounds: S2 0.03, O and R 0.02, R3 0.5, C1 0.05 and 1e-9 every 100th tick, T 10 and 20 ms", eq(O.bounds, { s2: 0.03, delta: 0.02, r3: 0.5, c1: 0.05, c1Full: 1e-9, every: 100, tMedian: 10, tP95: 20 }));
    ok("the card: cube 256, lives k 0 and 1, PLASTIC draw 1, FAR", eq(O.card, { size: 256, lives: [0, 1], draw: 1, arm: "far" }));
    ok("the sky's luminance: the clear colour's (0.68448), and the card's as its 8-bit capture stores it (a 32-bit float)", V.FIELD.sky.join() === "140,178,242" && W.L_SKY === V.lumaOf(140 / 255, 178 / 255, 242 / 255) && Math.abs(W.L_SKY - 0.68448) < 5e-6
        && W.L_SKY_CARD === V.cubeLuma({ size: 1, faces: Array.from({ length: 6 }, () => Float32Array.from([140 / 255, 178 / 255, 242 / 255])) })[0][0]);
    ok("the 5-degree disk's solid angle and the divisor (1 - L_sky) x it; the tuning of 3 (compassEnv's KR)", W.OMEGA_REF === 2 * Math.PI * (1 - Math.cos(5 * DEG)) && W.NORM === (1 - W.L_SKY) * W.OMEGA_REF && CE.KR === 3);
    ok("the flies: PLASTIC-1 to 4, HAND, OFF, TOLD; the rows S1 to G; section 9", eq(W.FLIES, ["PLASTIC-1", "PLASTIC-2", "PLASTIC-3", "PLASTIC-4", "HAND", "OFF", "TOLD"]) && eq(W.REGISTRATION.rows, ["S1", "S2", "O", "R", "R3", "C1", "T", "O_N", "R_N", "R3_N", "L", "G"]) && O.section === 9 && W.REGISTRATION.section === 9);
    ok("FAR's landmarks are inside the card's far plane from anywhere a life reaches (15 cm)", 300 + 300 * Math.sin(Math.acos(1 - 1.5 * (1 - Math.cos(5 * DEG)))) + 15 < V.FIELD.far);
}

sec("2. the landmarks (9.2): centre, elevation, compass azimuth, size");
{
    const g = mulberry(5); let bad = 0, worst = 0, touch = 0;
    for (let k = 0; k < 60; k++) {
        const marks = [{ az: 2 * Math.PI * g(), s: 0.5 + g() }, { az: 2 * Math.PI * g(), s: 0.5 + g() }];
        for (const arm of ["far", "near"]) {
            const D = W.DAY_ORIENT.dist[arm], L = W.landmarksOf(marks, arm);
            L.forEach((b, i) => {
                const v = [b.c[0] - 0.7, b.c[1] - 2, b.c[2] - 0.3], d = Math.hypot(...v), e = Math.asin(v[1] / d), az = Math.atan2(-v[2], v[0]), al = Math.asin(b.r / d), om = 2 * Math.PI * (1 - Math.cos(al));
                const err = Math.max(Math.abs(d - D) / D, Math.abs(e - [10, 25][i] * DEG), Math.abs(wrapPi(az - marks[i].az)), Math.abs(om / (marks[i].s * W.OMEGA_REF) - 1), Math.abs(al - b.alpha));
                worst = Math.max(worst, err); if (err > 1e-9 || b.kind !== "marker" || b.s !== marks[i].s || b.az !== marks[i].az) bad++;
            });
            const c0 = L[0].c.map((x, j) => x - W.DAY_ORIENT.door[j]), c1 = L[1].c.map((x, j) => x - W.DAY_ORIENT.door[j]);
            const sep = Math.acos(Math.min(1, (c0[0] * c1[0] + c0[1] * c1[1] + c0[2] * c1[2]) / (D * D)));
            if (sep <= L[0].alpha + L[1].alpha) touch++;
        }
    }
    ok("120 lives' worth of markers, both arms: at D from the door, at 10 and 25 degrees, at the life's azimuth, solid angle s x the 5-degree disk's", bad === 0, `worst ${worst.toExponential(2)}`);
    ok("seen from the door, the two never touch", touch === 0, `${touch} touch`);
    const life = new W.OrientLife().reset(TRY[0]), env = new CE.CompassEnv(); env.reset(TRY[0]);
    ok("a life's landmarks are compassEnv's own draws for its seed", eq(life.marks, env.marks) && life.marks.length === 2);
    ok("no third arm, and two landmarks a life", throws(() => W.landmarksOf(life.marks, "mid"), /no arm/) && throws(() => W.landmarksOf(life.marks.slice(0, 1), "far"), /two landmarks/));
    const sc = W.orientScene(W.landmarksOf(life.marks, "far"));
    ok("the scene: the ground and the two markers", sc.ground === true && sc.balls.length === 2 && sc.balls.every((b) => b.kind === "marker"));
}

sec("3. the pose and the frames (9.2)");
{
    const g = mulberry(7); let bad = 0;
    for (let k = 0; k < 40; k++) {
        const life = { x: 600 * (g() - 0.5), y: 600 * (g() - 0.5), th: 2 * Math.PI * g() }, P = W.poseOf(life);
        const eye = [0.7 + 0.02 * life.x, 2, 0.3 - 0.02 * life.y], f = [Math.cos(life.th), 0, -Math.sin(life.th)];
        if (P.eye.some((v, i) => Math.abs(v - eye[i]) > 1e-12) || P.f.some((v, i) => Math.abs(v - f[i]) > 1e-12) || Math.abs(P.u[1] - 1) > 1e-12) bad++;
        const gam = 2 * Math.PI * (g() - 0.5), wd = [Math.cos(life.th + gam), 0, -Math.sin(life.th + gam)], { az } = F.azelOf(V.toFly(P, wd));
        if (Math.abs(wrapPi(az * DEG + gam)) > 1e-9) bad++;   // counterclockwise gam is gam degrees to the LEFT: fly-frame azimuth -gam
        const c = Math.floor((az + 180) / W.DAY_ORIENT.band.pix) % W.NCOL; if (Math.abs(wrapPi(W.colEgo(c) - gam)) > 0.5 * DEG + 1e-9) bad++;
    }
    ok("40 poses: the eye at door + 0.02 (x, 0, -y), facing (cos th, 0, -sin th), upright; a direction gam counterclockwise of the heading is at fly azimuth -gam, in the column whose ego is gam", bad === 0, `${bad} off`);
    ok("the columns: centres -179.5 to 179.5 degrees; ego = -azimuth", W.colAzDeg(0) === -179.5 && W.colAzDeg(359) === 179.5 && W.colEgo(0) === 179.5 * DEG && W.colEgo(200) === -W.colAzDeg(200) * DEG);
    let vb = 0; for (const [c, j] of [[0, 0], [17, 141], [180, 281], [359, 7], [91, 200]]) if (!Object.is(W.VM[c * CE.NR + j], Math.exp(3 * (Math.cos(W.colEgo(c) - CE.PREF[j]) - 1)))) vb++;
    ok("the tuning table: VM[c x 282 + j] = exp(3 (cos(ego_c - PREF_j) - 1))", W.VM.length === W.NCOL * CE.NR && vb === 0);
}

sec("4. the ring view on the answer key: the formula at the door, and the skipping against the whole band");
{
    let worst = 0, nearFar = 0, peakOk = true;
    for (const seed of TRY) {
        const life = new W.OrientLife().reset(seed), P = W.poseOf(life), f = W.formulaRing(life.marks, life.th);
        const far = W.keyView(W.landmarksOf(life.marks, "far"))(P), near = W.keyView(W.landmarksOf(life.marks, "near"))(P);
        worst = Math.max(worst, W.maxAbsDiff(far, f)); nearFar = Math.max(nearFar, W.maxAbsDiff(near, far)); if (!(Math.max(...f) > 0.3)) peakOk = false;
        const s2 = R.s2Of(seed); if (s2.seed !== seed || !Object.is(s2.maxAbs, W.maxAbsDiff(far, f)) || s2.peak !== Math.max(...f)) peakOk = false;
    }
    ok("5 lives at the door, FAR: the ring view equals compassEnv's formula to within S2's 0.03 (the runner's s2Of says the same)", worst <= 0.03 && peakOk, `max ${worst.toFixed(4)}`);
    ok("at the door, NEAR looks like FAR (the same angular sizes and directions) to within a few samples", nearFar <= 0.002, `max ${nearFar.toExponential(2)}`);
    const g = mulberry(11), cases = [];
    for (let k = 0; k < 4; k++) { const seed = TRY[k], life = new W.OrientLife().reset(seed); cases.push({ lands: W.landmarksOf(life.marks, k % 2 ? "near" : "far"), P: W.poseOf({ x: 700 * (g() - 0.5), y: 700 * (g() - 0.5), th: 2 * Math.PI * g() }) }); }
    {   // the seam behind the fly, a landmark near the zenith, one at the band's foot, and a NEAR one close by
        const P0 = W.poseOf({ x: 0, y: 0, th: 0.3 }), at = (azD, elD, D, r) => ({ ...V.bodyAt(P0, azD, elD, D, r, "marker"), kind: "marker" });
        cases.push({ lands: [at(180, 20, 300, 20), at(-179.2, 40, 300, 10)], P: P0 }, { lands: [at(30, 84, 300, 40), at(-60, 88, 50, 5)], P: P0 }, { lands: [at(10, 1.5, 300, 15), at(100, 0.2, 20, 1)], P: P0 }, { lands: [at(-45, 30, 2, 1.2), at(135, 12, 20, 2)], P: P0 });
    }
    let same = 0, lit = 0, small = 0;
    for (const { lands, P } of cases) {
        const a = W.keyView(lands)(P), b = W.keyView(lands, { full: true })(P), m = W.bandMask(P, lands);
        if (bitEq(a, b)) same++; if (Math.max(...b) > 0) lit++; if (m.reduce((s, x) => s + x, 0) < 0.25 * m.length) small++;
    }
    ok(`${cases.length} poses (random, the seam, the zenith, the band's foot, near): the skipping ring view is bit-equal to the whole band's, and every one sees a landmark`, same === cases.length && lit === cases.length, `${same} equal, ${lit} lit`);
    const P = W.poseOf({ x: 0, y: 0, th: 1 }), L = W.landmarksOf(new W.OrientLife().reset(TRY[2]).marks, "far"), m = W.bandMask(P, L), cnt = m.reduce((s, x) => s + x, 0);
    ok("the skipping skips: FAR's box at the door covers under 2% of the band's pixels (and the cases above under a quarter)", cnt > 0 && cnt < 0.02 * m.length && small === cases.length, `${cnt} of ${m.length}`);
    {   // the box's margin, directly: every direction 0.45 degrees outside a landmark's disk (inside the 0.5-degree margin) falls in a kept pixel; the card's nearest texel can reach that far
        const gm = mulberry(23); let tried = 0, missed = 0;
        for (let k = 0; k < 30; k++) {
            const Pm = W.poseOf({ x: 600 * (gm() - 0.5), y: 600 * (gm() - 0.5), th: 2 * Math.PI * gm() }), lands = W.landmarksOf(new W.OrientLife().reset(TRY[k % 5]).marks, k % 2 ? "near" : "far"), mk = W.bandMask(Pm, lands);
            for (const Lm of lands) {
                const v = [Lm.c[0] - Pm.eye[0], Lm.c[1] - Pm.eye[1], Lm.c[2] - Pm.eye[2]], d = Math.hypot(...v), cf = V.toFly(Pm, v.map((x) => x / d)), ang = Math.asin(Lm.r / d) + 0.45 * DEG;
                const a0 = Math.abs(cf[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
                const e1r = cr(a0, cf), n1 = Math.hypot(...e1r), e1 = e1r.map((x) => x / n1), e2 = cr(cf, e1);
                for (let q = 0; q < 24; q++) {
                    const ph = (2 * Math.PI * q) / 24, dir = [0, 1, 2].map((i) => Math.cos(ang) * cf[i] + Math.sin(ang) * (Math.cos(ph) * e1[i] + Math.sin(ph) * e2[i])), { az, el } = F.azelOf(dir);
                    if (el < W.DAY_ORIENT.band.elLo || el >= W.DAY_ORIENT.band.elHi) continue;
                    const col = ((Math.floor(az + 180) % W.NCOL) + W.NCOL) % W.NCOL, row = Math.floor(el - W.DAY_ORIENT.band.elLo);
                    tried++; if (!mk[col * W.NROW + row]) missed++;
                }
            }
        }
        ok("the box's margin: directions 0.45 degrees outside each landmark's disk fall in kept pixels (30 poses x 2 landmarks x 24 directions)", missed === 0 && tried > 1000, `${missed} of ${tried} outside`);
    }
    const inside = [{ c: [...P.eye], r: 1, kind: "marker" }];
    ok("the eye inside a landmark: every pixel is kept", W.bandMask(P, inside).every((x) => x === 1));
    ok("no landmark: the ring is zero, exactly", W.keyView([])(P).every((x) => x === 0) && W.ringOf(new Float64Array(W.NCOL)).every((x) => x === 0));
    const col = new Float64Array(W.NCOL); col[37] = 0.25; const one = W.ringOf(col);
    ok("one column's sum x gives x VM[c x 282 + j] / ((1 - L_sky) x the 5-degree disk)", one.every((v, j) => Math.abs(v - (0.25 * W.VM[37 * CE.NR + j]) / W.NORM) <= 1e-15));
}

sec("5. the card's ring view: its sampler, its sky, and a cube made from the answer key");
{
    const g = mulberry(13), N = 16, cube = { size: N, faces: Array.from({ length: 6 }, () => Float32Array.from({ length: N * N * 3 }, () => Math.floor(256 * g()) / 255)) };
    const a = W.cubeLumaSampler(cube), b = V.cubeSampler(cube); let bad = 0;
    for (let k = 0; k < 4000; k++) { const d = [g() - 0.5, g() - 0.5, g() - 0.5]; if (!Object.is(a(d[0], d[1], d[2]), b(d[0], d[1], d[2]))) bad++; }
    ok("on a random 8-bit cube, the card's sampler is flyEngineView.cubeSampler's, bit for bit (4,000 directions)", bad === 0, `${bad} differ`);
    const sky = { size: 8, faces: Array.from({ length: 6 }, () => { const f = new Float32Array(8 * 8 * 3); for (let k = 0; k < 64; k++) f.set([140 / 255, 178 / 255, 242 / 255], 3 * k); return f; }) };
    const P = W.poseOf({ x: 3, y: -2, th: 2 });
    ok("a cube of nothing but sky gives a ring of zeros, exactly, on the whole band", W.cardRing(sky, P, [], { full: true }).every((x) => x === 0));
    const life = new W.OrientLife().reset(TRY[3]), lands = W.landmarksOf(life.marks, "far"), sc = W.orientScene(lands), Pq = W.poseOf({ x: 40, y: 25, th: life.th });
    const sample = CB.faceTexelDir(2, 17, 200, 256), kc = lazyKeyCube(sc, Pq.eye, 256), lz = kc.faces[2][3 * (200 * 256 + 17)], direct = Math.round(255 * V.radianceAlong(sc, Pq.eye, sample)[0]) / 255;
    const card = W.cardRing(kc, Pq, lands), key = W.keyView(lands)(Pq), dif = W.maxAbsDiff(card, key);
    ok("the stand-in cube casts a texel at its centre, as cubeBake places it", Math.fround(direct) === lz);
    ok("a cube at 256 made from the answer key (8-bit, as the capture stores it): the card's ring view is within 0.05 of the key's, and its peak is the key's", dif <= 0.05 && card.indexOf(Math.max(...card)) === key.indexOf(Math.max(...key)), `max ${dif.toFixed(4)}`);
    ok("on that cube, the card's skipping ring view is bit-equal to its whole band's", bitEq(card, W.cardRing(kc, Pq, lands, { full: true })));
}

sec("6. the life (9.2 and 9.3): homeEnv's, fed the formula, bit for bit");
{
    const seed = TRY[1], h = new HE.HomeEnv(), L = new W.OrientLife(); let o = h.reset(seed);
    ok("reset returns the life (its observation waits for the view), and its formula observation is homeEnv's first", L.reset(seed) === L && bitEq(L.formulaObs(), o));
    let bad = 0, steps = 0; const g = mulberry(17);
    for (;;) { const act = [(g() - 0.5) * 0.4], r = h.step(act), q = L.advance(act); steps++; if (r.reward !== q.reward || r.done !== q.done || (!r.done && !bitEq(L.formulaObs(), r.obs)) || L.x !== h.x || L.y !== h.y || L.th !== h.th) bad++; if (r.done) break; }
    ok("a scripted life of 1,500 random turns: the same rewards, positions, headings and observations as homeEnv's", bad === 0 && steps === 1500 && L.score() === h.score(), `${bad} ticks differ`);
    const ring = Float64Array.from({ length: CE.NR }, (_, j) => j / 1000), ob = L.observe(ring);
    ok("observe: [ring, goal, clock], and nothing but 282 activities is taken", ob.length === CE.NR + 2 && ob[5] === 0.005 && ob[CE.GOAL] === L.goal && ob[CE.CLOCK] === L.t && throws(() => L.observe(new Float64Array(3)), /282 ring/));
    let sb = 0, ob2 = 0;
    for (const fly of W.FLIES) for (const s of TRY.slice(0, 2)) {
        const w = WT[fly] || null, told = W.toldOf(fly), a = W.abstractLife(W.flyOf(fly, w), s, { told }), b = W.runLife({ seed: s, fly: W.flyOf(fly, w), told });
        if (!A.STAGE2.fields.every((k) => Object.is(a[k], b[k]))) sb++;
        if (!(a.orient >= -1 && a.orient <= 1 && a.home <= 1 && a.out > 0)) ob2++;
    }
    ok("all 7 flies on 2 lives: the world's life code fed the formula gives homeEnv's life bit for bit (orient, home, out, closest, offset, wobble)", sb === 0, `${sb} differ`);
    ok("and the scores are in range", ob2 === 0);
    {   // the orient score and the heading error, recomputed here on homeEnv itself
        const fly = W.flyOf("PLASTIC-1", WT["PLASTIC-1"]), hf = new HF.HomingFly(fly), env = new HE.HomeEnv(); let oo = env.reset(TRY[2]), done = false, sum = 0, sx = 0, sy = 0, nn = 0;
        while (!done) { const k = env.t, r = env.step(hf.act(oo)); oo = r.obs; done = r.done; if (k >= 500 && k < 1000) { sum += r.reward; const e = wrapPi(hf.phi - env.th); sx += Math.cos(e); sy += Math.sin(e); nn++; } }
        const a = W.abstractLife(W.flyOf("PLASTIC-1", WT["PLASTIC-1"]), TRY[2]), Rr = Math.hypot(sx, sy) / nn;
        ok("the orient score is 2 x the rewards of ticks 500 to 999 (their mean cos), and offset and wobble are the circular mean and spread of those 500 ticks' heading errors",
            nn === 500 && Math.abs(a.orient - 2 * sum) < 1e-12 && Math.abs(a.offset - Math.atan2(sy, sx) / DEG) < 1e-9 && Math.abs(a.wobble - Math.sqrt(-2 * Math.log(Rr)) / DEG) < 1e-9);
        ok("the home score is the homing round's own (tools/ship/flyHome.homeScore), the told one too", a.home === PF.homeScore(W.flyOf("PLASTIC-1", WT["PLASTIC-1"]), [TRY[2]]) && W.abstractLife(W.flyOf("TOLD"), TRY[2], { told: true }).home === PF.homeScore(W.flyOf("OFF"), [TRY[2]], true));
    }
    ok("errorOf: a steady error is its own offset with no wobble; the spread is clamped at a perfect lock", (() => { const e = W.errorOf(500 * Math.cos(0.2), 500 * Math.sin(0.2), 500); return Math.abs(e.offset - 0.2 / DEG) < 1e-9 && e.wobble < 1e-5 && W.errorOf(500, 0, 500).wobble === 0; })());
}

sec("7. the flies: the committed weights, the rules, and who reads the view");
{
    const text = fs.readFileSync(path.join(ENG, PF.COMPASS), "utf8"), cf = PF.fileOf(fs.readFileSync(path.join(ENG, PF.COMPASS))), bf = PF.fileOf(fs.readFileSync(path.join(ENG, PF.BALANCED)));
    ok("the compass round's file is the committed one (its sha256), and four PLASTIC draws are read from it", C.sha256 === PF.COMPASS_SHA256 && C.file === PF.COMPASS && eq(Object.keys(WT), ["PLASTIC-1", "PLASTIC-2", "PLASTIC-3", "PLASTIC-4"]) && Object.values(WT).every((w) => w.length === 3 && w.every(Number.isFinite)));
    ok("each draw's weights are its record's, read by node (paintingFly.unpackWeights) and by the page (flyDayOrientPage.weightsFromJsonl) alike", [1, 2, 3, 4].every((s) => { const r = PF.committed("PLASTIC", s, cf, bf), u = Array.from(PW.unpackWeights(r.weights)); return eq(u, WT[`PLASTIC-${s}`]) && eq(PG.weightsFromJsonl(text, s), u) && bitEq(W.decodeWeights(r.weights), u); }));
    ok("a changed compass file is refused", throws(() => R.committedWeights({ read: (rel) => (rel === PF.COMPASS ? Buffer.concat([fs.readFileSync(path.join(ENG, rel)), Buffer.from("\n")]) : fs.readFileSync(path.join(ENG, rel))) }), /not the committed file/));
    ok("decodeWeights refuses a byte count that is not whole float32s", throws(() => W.decodeWeights(btoa("abc")), /float32/));
    const p1 = W.flyOf("PLASTIC-1", WT["PLASTIC-1"]), hand = W.flyOf("HAND"), off = W.flyOf("OFF"), told = W.flyOf("TOLD");
    ok("PLASTIC: the real wiring, plastic, its three weights; HAND: a 0.01, b 0, c 1e-5; OFF and TOLD: not plastic, c 0", p1.plastic && bitEq(p1.p, Float32Array.from(WT["PLASTIC-1"])) && eq(hand.rates(), { a: 0.01, b: 0, c: 1e-5 }) && hand.plastic && !off.plastic && off.rates().c === 0 && !told.plastic && told.rates().c === 0);
    ok("a PLASTIC fly needs its weights; no other fly; only TOLD is told", throws(() => W.flyOf("PLASTIC-2"), /weights/) && throws(() => W.flyOf("BOLD"), /no fly/) && W.FLIES.filter(W.toldOf).join() === "TOLD");
    const g = mulberry(19), junk = () => Float64Array.from({ length: CE.NR }, () => 2 * g()), seed = TRY[4];
    const same = (fly) => { const w = WT[fly] || null, a = W.runLife({ seed, fly: W.flyOf(fly, w), told: W.toldOf(fly) }), b = W.runLife({ seed, fly: W.flyOf(fly, w), told: W.toldOf(fly), view: () => junk() }); return A.STAGE2.fields.every((k) => Object.is(a[k], b[k])); };
    ok("OFF and TOLD never read the view: a random ring gives their formula lives bit for bit", same("OFF") && same("TOLD"));
    ok("PLASTIC and HAND do read it: a random ring changes their lives", !same("PLASTIC-1") && !same("HAND"));
}

sec("8. the page's loop, on stand-ins for the device (brain/flyDayOrientPage.mjs; a cube made from the answer key)");
{
    let built = 0, destroyed = 0, captures = 0, clock = 0, keyCalls = 0;
    const opts = [], kit = {
        buildField: (dev, scene) => { built++; return { scene, destroy: () => { destroyed++; } }; },
        capture: async (dev, sc, eye, o) => { captures++; clock += 5; opts.push(o); return lazyKeyCube(sc.scene, eye, o.size); },
        keyView: (lands) => { const k = W.keyView(lands); return (P) => { keyCalls++; clock += 100; return k(P); }; },
    };
    const lives = [TRY[0], TRY[1]], r = await PG.orientActOnCard({ device: {}, weights: WT["PLASTIC-1"], lives, ticks: 120, now: () => clock, kit });
    const x = r.lives[0];
    ok("two lives cut at 120 ticks: the field built and destroyed once a life, one capture and one key-path view a tick", r.lives.length === 2 && built === 2 && destroyed === 2 && captures === 240 && keyCalls === 240 && r.lives.every((y) => y.early === true && y.ticks === 120), `${built} ${destroyed} ${captures} ${keyCalls}`);
    ok("the clock is the capture and the read and the step only (5 a tick here), not the key path (100 here)", x.ms.length === 120 && x.ms.every((m) => m === 5));
    ok("each capture is a cube at 256 at the field's near and far planes, on the sky's clear colour", opts.every((o) => o.size === 256 && o.near === V.FIELD.near && o.far === V.FIELD.far && eq(o.background, [140 / 255, 178 / 255, 242 / 255, 1])));
    ok("the card's difference from the key path every tick (small on this stand-in), and the whole band against the skipping band on ticks 0 and 100 (equal)", x.err.length === 120 && x.err.every((e) => e >= 0 && e < 0.05) && eq(x.full.map((f) => f.t), [0, 100]) && x.full.every((f) => f.diff === 0), `max ${Math.max(...x.err).toFixed(4)}`);
    ok("the registered card lives by default: 520000001 and 520007920 (k 0 and 1), FAR, cube 256", eq(PG.registeredCardLives(), [520000001, 520007920]) && r.arm === "far" && r.size === 256 && r.fly === "PLASTIC-1");
    {   // the page's loop is the node loop: on the same views, runLifeAsync gives runLife's life bit for bit
        const seed = TRY[2], fly = () => W.flyOf("PLASTIC-2", WT["PLASTIC-2"]), view = (P, life) => life.formulaObs().subarray(0, CE.NR);
        const a = W.runLife({ seed, fly: fly(), view }), b = await W.runLifeAsync({ seed, fly: fly(), view });
        ok("runLifeAsync (the page's loop) gives runLife's life bit for bit on the same views", A.STAGE2.fields.every((k) => Object.is(a[k], b[k])) && b.early === false && b.ticks === 1500);
        let k = 0; const c = await W.runLifeAsync({ seed, fly: fly(), view, stop: () => ++k >= 7 });
        ok("and a stopped life has no score", c.early === true && c.ticks === 7 && c.orient === null && c.home === null);
    }
    const g = { canvas: { width: 480, height: 270 } }; let calls = 0;
    const ctx = new Proxy(g, { get: (t, p) => (p in t ? t[p] : typeof p === "string" && /^[a-z]/.test(p) && !["fillStyle", "strokeStyle", "lineWidth", "font"].includes(p) ? () => { calls++; } : undefined), set: (t, p, v) => { t[p] = v; return true; } });
    let drew = true;
    try {
        const life = new W.OrientLife().reset(TRY[0]), lands = W.landmarksOf(life.marks, "far");
        SH.drawTop(ctx, { lands, trail: [[0, 0], [3, 4]], x: 3, y: 4, th: 1, phi: 1.1, hx: 3, hy: 4, arm: "far" }); SH.drawRing(ctx, { ring: W.formulaRing(life.marks, 1), th: 1, phi: 1.1, t: 600 }); SH.drawTrace(ctx, { err: [0.1, -0.2], dist: [0, 1] });
    } catch (e) { drew = false; }
    ok("the three pictures draw on a 2D context without throwing", drew && calls > 50);
}

sec("9. the runner (tools/flyDayOrientRun.mjs)");
{
    const jobs = R.jobsOf(W.FLIES, W.DAY_ORIENT.lives);
    ok("the registered jobs: 7 flies x 100 lives, fly by fly", jobs.length === 700 && eq(jobs[0], { fly: "PLASTIC-1", seed: 520000001 }) && eq(jobs[100], { fly: "PLASTIC-2", seed: 520000001 }) && eq(jobs[699], { fly: "TOLD", seed: 520000001 + 7919 * 99 }));
    ok("the try-out: two lives that are not registered, PLASTIC-1 and OFF", eq(R.TRYOUT.lives, [610000001, 610007920]) && eq(R.TRYOUT.flies, ["PLASTIC-1", "OFF"]));
    const seen = [];
    const stub = (lands) => { seen.push(lands.map((b) => Math.hypot(b.c[0] - 0.7, b.c[1] - 2, b.c[2] - 0.3))); let calls = 0; return (P) => { calls++; seen[seen.length - 1].calls = calls; return W.formulaRing(lands.map((b) => ({ az: b.az, s: b.s })), Math.atan2(-P.f[2], P.f[0])); }; };
    const j = R.runJob({ fly: "PLASTIC-3", seed: TRY[3] }, WT, { keyView: stub }), a = W.abstractLife(W.flyOf("PLASTIC-3", WT["PLASTIC-3"]), TRY[3]);
    ok("a job: the fly and the life, its abstract life and its formula life (bit-equal), then FAR (300 cm) and NEAR (20 cm), each viewed every tick", j.fly === "PLASTIC-3" && j.seed === TRY[3] && A.STAGE2.fields.every((k) => Object.is(j.abstract[k], a[k]) && Object.is(j.formula[k], a[k]))
        && seen.length === 2 && seen[0].every((d) => Math.abs(d - 300) < 1e-9) && seen[1].every((d) => Math.abs(d - 20) < 1e-9) && seen.every((s) => s.calls === 1500) && Math.abs(j.far.orient - a.orient) < 0.05);
    const jt = R.runJob({ fly: "TOLD", seed: TRY[3] }, WT, { keyView: stub }), at = W.abstractLife(W.flyOf("TOLD"), TRY[3], { told: true });
    ok("a TOLD job is run told, in all four", ["abstract", "formula", "far", "near"].every((k) => Object.is(jt[k].home, at.home)));
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "flyday2-")), out = path.join(dir, "t.json");
    const r = spawnSync(process.execPath, [path.join(ENG, "tools", "flyDayOrientRun.mjs"), "--tryout", "--workers", "2", "--out", out], { cwd: ENG, encoding: "utf8", timeout: 300000 });
    const f = r.status === 0 ? JSON.parse(fs.readFileSync(out, "utf8")) : null;
    ok("the runner's try-out: it says where it wrote and prints no row", r.status === 0 && /wrote .*4 jobs \(TRYOUT/.test(r.stdout) && !/HELD|MISSED|HOLDS|MISSES|VERDICT/.test(r.stdout), (r.stderr || "").slice(0, 200));
    ok("its file: stage 2's key path, a tryout, the committed compass file and weights, S2 a life, the jobs in order with whole lives", !!f && f.round === "fly-day-stage2" && f.section === 9 && f.path === "key" && f.tryout === true && eq(f.lives, R.TRYOUT.lives) && eq(f.flies, R.TRYOUT.flies)
        && f.compass.sha256 === PF.COMPASS_SHA256 && eq(f.weights, WT) && f.s2.length === 2 && f.s2.every((s, i) => s.seed === R.TRYOUT.lives[i] && s.maxAbs <= 0.03) && eq(f.results.map((x) => [x.fly, x.seed]), R.jobsOf(R.TRYOUT.flies, R.TRYOUT.lives).map((x) => [x.fly, x.seed]))
        && f.results.every((x) => A.STAGE2.fields.every((k) => Object.is(x.abstract[k], x.formula[k]))));
    ok("and the reader refuses it", !!f && A.integrity(f, C).some((m) => /TRYOUT/.test(m)) && /NOT WEIGHED/.test(A.rows(f, null, C).verdict));
    const u = spawnSync(process.execPath, [path.join(ENG, "tools", "flyDayOrientRun.mjs")], { cwd: ENG, encoding: "utf8", timeout: 60000 });
    ok("without --out it refuses (exit 2)", u.status === 2 && /usage/.test(u.stderr));
    fs.rmSync(dir, { recursive: true, force: true });
}

sec("10. the reader (tools/flyDayStage2Agg.mjs) on scripted files");
{
    const life = (o, h, x = {}) => ({ orient: o, home: h, out: 150, closest: 30, offset: 1, wobble: 20, ...x });
    const keyOf = ({ far = (r) => 0, near = (r) => 0, farHome = (r) => 0, nearHome = (r) => 0, home = () => 0.6 } = {}) => ({
        round: "fly-day-stage2", section: 9, path: "key", tryout: false, lives: [...W.DAY_ORIENT.lives], flies: [...W.FLIES], compass: { file: C.file, sha256: C.sha256 }, weights: WT,
        s2: W.DAY_ORIENT.lives.map((seed) => ({ seed, maxAbs: 0.01, peak: 1 })),
        results: R.jobsOf(W.FLIES, W.DAY_ORIENT.lives).map((j, i) => {
            const plastic = /^PLASTIC/.test(j.fly), base = life(0.7, home(i)), r = { fly: j.fly, seed: j.seed, abstract: base, formula: { ...base } };
            r.far = plastic ? life(0.7 + far(i), home(i) + farHome(i)) : { ...base }; r.near = plastic ? life(0.7 + near(i), home(i) + nearHome(i)) : { ...base }; return r;
        }),
    });
    const cardOf = ({ err = 0.01, full = 0, ms = 30, software = true } = {}) => ({ round: "fly-day-stage2-card", section: 9, tryout: false, arm: "far", draw: 1, size: 256, weights: WT["PLASTIC-1"], software, adapter: software ? "google swiftshader" : "a card",
        lives: PG.registeredCardLives().map((seed) => ({ seed, early: false, ticks: 1500, ...life(0.7, 0.6), err: Array(1500).fill(err), ms: Array(1500).fill(ms), full: Array.from({ length: 15 }, (_, i) => ({ t: 100 * i, diff: full })) })), pageErrors: [] });
    const v = (key, card) => A.rows(key, card, C);
    const good = keyOf();
    ok("a well-formed pair passes its checks, and with S1, O, R, R3 and C1 holding on software it is OPEN", A.integrity(good, C).length === 0 && A.cardIntegrity(cardOf(), C).length === 0 && /^OPEN/.test(v(good, cardOf()).verdict));
    ok("with no card file it is INCOMPLETE; on a hardware card within T's bounds SUPPORTED, outside them not named by 9.3", /^INCOMPLETE/.test(v(good, null).verdict) && v(good, cardOf({ software: false, ms: 10 })).verdict === "SUPPORTED" && /^NOT NAMED/.test(v(good, cardOf({ software: false, ms: 10.1 })).verdict));
    const bad = (mut) => { const k = keyOf(); mut(k); return A.integrity(k, C).length > 0 && /NOT WEIGHED/.test(v(k, cardOf()).verdict); };
    ok("refused: a tryout, other lives, other flies, another compass file, other weights, a result missing or out of order, a broken life, S2 missing", bad((k) => { k.tryout = true; }) && bad((k) => { k.lives[3]++; }) && bad((k) => { k.flies.pop(); }) && bad((k) => { k.compass.sha256 = "0"; })
        && bad((k) => { k.weights = { ...WT, "PLASTIC-2": [0, 0, 1] }; }) && bad((k) => { k.results.pop(); }) && bad((k) => { [k.results[0], k.results[1]] = [k.results[1], k.results[0]]; }) && bad((k) => { k.results[5].near.home = NaN; }) && bad((k) => { k.s2.pop(); }) && bad((k) => { k.path = "card"; }));
    const s1 = (mut) => { const k = keyOf(); mut(k); return /^NOT WEIGHED \(S1/.test(v(k, cardOf()).verdict); };
    ok("S1: a formula life one bit off, or OFF's or TOLD's world life off, and nothing is weighed; a difference outside the two scores is reported, not ruled", s1((k) => { k.results[3].formula.home += 1e-16; }) && s1((k) => { k.results[500].far.orient += 1e-9; }) && s1((k) => { k.results[650].near.home -= 1e-9; })
        && (() => { const k = keyOf(); k.results[2].formula.closest += 1; const o = v(k, cardOf()); return /^OPEN/.test(o.verdict) && o.s1.others.length === 1; })());
    const O1 = v(keyOf({ far: () => -0.0199 }), cardOf()), O2 = v(keyOf({ far: () => -0.0201 }), cardOf());
    ok("O: world 0.0199 below the abstract holds, 0.0201 below misses (NOT SUPPORTED)", O1.far.O.held && /^OPEN/.test(O1.verdict) && !O2.far.O.held && O2.verdict === "NOT SUPPORTED");
    const R1 = v(keyOf({ farHome: () => -0.0199 }), cardOf()), R2 = v(keyOf({ farHome: () => -0.0201 }), cardOf());
    ok("R: the same for the home score", R1.far.R.held && !R2.far.R.held && R2.verdict === "NOT SUPPORTED");
    const r3 = (h) => v(keyOf({ home: (i) => (i % 2 ? h + 0.1 : h - 0.1) }), cardOf()).far.R3;
    ok("R3: a median home score of 0.5 holds, 0.4999 misses, the median of all 400 PLASTIC lives", r3(0.5).held && Math.abs(r3(0.5).world - 0.5) < 1e-12 && !r3(0.4999).held);
    const skew = v(keyOf({ home: (i) => [0.1, 0.5, 0.5, 0.55][i % 4] }), cardOf()).far.R3;
    ok("R3 is a median, not a mean (a skewed spread: median 0.5, mean 0.41)", skew.held && Math.abs(skew.world - 0.5) < 1e-12);
    const lowW = v(keyOf({ farHome: () => -0.2 }), cardOf()), alone = v(keyOf({ home: () => 0.45 }), cardOf());
    ok("R3 is the world's median, not the abstract life's; R3 missing alone is NOT SUPPORTED", !lowW.far.R3.held && Math.abs(lowW.far.R3.abstract - 0.6) < 1e-12 && alone.far.O.held && alone.far.R.held && !alone.far.R3.held && alone.verdict === "NOT SUPPORTED");
    const c1 = (o) => v(good, cardOf(o));
    ok("C1: a median difference of 0.05 holds, 0.0501 misses; the whole band within 1e-9 holds, 2e-9 misses", c1({ err: 0.05 }).c1.held && !c1({ err: 0.0501 }).c1.held && c1({ err: 0.0501 }).verdict === "NOT SUPPORTED" && c1({ full: 1e-9 }).c1.held && !c1({ full: 2e-9 }).c1.held);
    const spiky = cardOf(); for (let i = 0; i < 1500; i += 10) spiky.lives[0].err[i] = 0.3;
    ok("C1 is the median over ticks of the per-tick difference, not its maximum", A.cardRows(spiky).C1.held && A.cardRows(spiky).C1.max === 0.3);
    ok("T is NOT READ on a software adapter whatever its times, and read against 10 and 20 ms on a hardware one", c1({ ms: 1 }).t.state === "NOT READ" && c1({ software: false, ms: 10 }).t.state === "HELD" && c1({ software: false, ms: 10.01 }).t.state === "MISSED"
        && (() => { const c = cardOf({ software: false, ms: 5 }); c.lives[0].ms[1499] = c.lives[1].ms[1499] = 21; for (let i = 0; i < 200; i++) c.lives[0].ms[i] = 21; return A.cardRows(c).T.state === "MISSED"; })());
    const cb = (mut) => { const c = cardOf(); mut(c); const o = v(good, c); return A.cardIntegrity(c, C).length > 0 && /^INCOMPLETE/.test(o.verdict) && o.c1 === null; };
    ok("a card file that fails its checks: C1 and T are not read, and the verdict is INCOMPLETE", cb((c) => { c.tryout = true; }) && cb((c) => { c.arm = "near"; }) && cb((c) => { c.weights = WT["PLASTIC-2"]; }) && cb((c) => { c.lives[1].seed++; }) && cb((c) => { c.lives[0].err.pop(); }) && cb((c) => { c.lives[0].full[3].t = 301; }) && cb((c) => { c.lives[1].early = true; }) && cb((c) => { c.pageErrors = ["x"]; }));
    const nr = (o) => v(keyOf(o), cardOf());
    ok("NEAR's prediction comes when O_N or R_N misses, and not when both hold; NEAR's rows rest no verdict", nr({ near: () => -0.03 }).came && nr({ nearHome: () => -0.03 }).came && !nr({ near: () => -0.01, nearHome: () => -0.01 }).came && /^OPEN/.test(nr({ near: () => -0.5 }).verdict));
    const lines = v(good, cardOf()).lines.join("\n");
    ok("the lines name every row and the verdict", ["S1:", "S2 (reported):", "O:", "R:", "R3:", "C1:", "T (rig only):", "O_N:", "R_N:", "R3_N:", "NEAR's prediction", "L (reported):", "G (reported):", "VERDICT (FAR"].every((s) => lines.includes(s)));
}

sec("11. the command: tools/ship/flyDay.mjs --stage 2 (a scripted page)");
{
    const ro = (v) => X.readOptions(v);
    ok("--stage 2 is read; its cube is 256 unless given; a lead is refused; no stage 9 (stage 3 came with section 10)", ro({ "--out": "o", "--stage": "2" }).ok && ro({ "--out": "o", "--stage": "2" }).opts.size === 256 && ro({ "--out": "o", "--stage": "2", "--size": "64" }).opts.size === 64
        && !ro({ "--out": "o", "--stage": "2", "--lead": "sky" }).ok && !ro({ "--out": "o", "--stage": "9" }).ok);
    ok("the lives: the registered card lives whole, or the try-out's one unregistered life cut to 30 ticks", eq(X.lives2Of(false), { lives: [520000001, 520007920], ticks: null }) && eq(X.lives2Of(true), { lives: [610000001], ticks: 30 }));
    const calls = [], page = { size: 256, arm: "far", fly: "PLASTIC-1", lives: [{ seed: 1 }] };
    const kit = (res) => ({ runPage: async (o) => { calls.push(o); return res; }, hardwareArgs: ["--hw"] });
    const r = await X.runDay2({ kit: kit({ ok: true, result: { r: page, errs: [] }, adapter: { vendor: "v" }, software: false, pageErrors: [] }) }), c0 = calls[0];
    ok("the page is asked for PLASTIC draw 1's committed weights, FAR, the registered lives whole, cube 256, by PAGE_SCRIPT_2, with no hardware flags", eq(c0.args, { size: 256, weights: WT["PLASTIC-1"], draw: 1, arm: "far", lives: [520000001, 520007920], ticks: null }) && c0.script === X.PAGE_SCRIPT_2 && !c0.launchArgs);
    ok("the record: stage 2's card round, the registration, not a tryout, the adapter and the page's lives", r.round === "fly-day-stage2-card" && r.section === 9 && r.registration === W.REGISTRATION && r.tryout === false && r.software === false && r.size === 256 && r.arm === "far" && r.draw === 1 && eq(r.weights, WT["PLASTIC-1"]) && r.lives === page.lives);
    await X.runDay2({ hardware: true, tryout: true, kit: kit({ ok: true, result: { r: page, errs: [] } }) });
    ok("--hardware passes the launch flags; --tryout the one unregistered life at 30 ticks", eq(calls[1].launchArgs, ["--hw"]) && eq(calls[1].args.lives, [610000001]) && calls[1].args.ticks === 30);
    ok("no page: skipped; the page's or the device's errors: failed", (await X.runDay2({ kit: kit({ skipped: true, reason: "none" }) })).skipped === true && (await X.runDay2({ kit: kit({ ok: false, reason: "x" }) })).failed === true && (await X.runDay2({ kit: kit({ ok: true, result: { r: page, errs: ["lost"] } }) })).failed === true);
    let wrote = null; const outs = [], errs = [];
    const code = await X.main(["--stage", "2", "--out", "o.json"], { out: (l) => outs.push(l), err: (l) => errs.push(l), writeFile: (p, s) => { wrote = [p, s]; }, kit: kit({ ok: true, result: { r: page, errs: [] }, software: true, pageErrors: [] }) });
    ok("main --stage 2 writes the record and prints where, and no row", code === 0 && wrote && wrote[0] === "o.json" && JSON.parse(wrote[1]).round === "fly-day-stage2-card" && outs.length === 1 && /wrote o\.json: 1 card lives, stage 2, adapter SOFTWARE/.test(outs[0]) && !/HELD|MISSED|HOLDS|MISSES|VERDICT/.test(outs.join()));
    const s = X.PAGE_SCRIPT_2;
    ok("PAGE_SCRIPT_2 plays brain/flyDayOrientPage.orientActOnCard with the weights, the fly by its draw, the lives, the arm, the cube and the cut it is given", /import\("\/brain\/flyDayOrientPage\.mjs"\)/.test(s) && /orientActOnCard\(\{ device: dev, weights: a\.weights, fly: "PLASTIC-" \+ a\.draw, lives: a\.lives, arm: a\.arm, size: a\.size, ticks: a\.ticks/.test(s) && /uncapturederror/.test(s));
}

sec("12. fly-day.html's orient act (its text)");
{
    const h = fs.readFileSync(path.join(ENG, "fly-day.html"), "utf8");
    ok("it imports the page module and the stage-2 module, and fetches the compass round's file for the weights", h.includes('import * as P2 from "/brain/flyDayOrientPage.mjs";') && h.includes('import * as W from "/brain/flyDayCompass.mjs";') && h.includes('fetch("/brain/flyCompassRound.jsonl")') && h.includes("P2.weightsFromJsonl(wt, s)"));
    ok("its life is a registered life by its number, its flies the registered ones (TOLD aside), and Measure plays the registered card lives with draw 1", h.includes("seed = W.DAY_ORIENT.lives[k]") && ["PLASTIC-1", "PLASTIC-2", "PLASTIC-3", "PLASTIC-4", "HAND", "OFF"].every((f) => h.includes(`<option value="${f}"`))
        && /P2\.orientActOnCard\(\{ device, weights: weights\["PLASTIC-1"\], canvases, onLife/.test(h));
    ok("Play shows a life without the key path (check: false), and Stop ends it", /P2\.orientActOnCard\(\{ device, weights: weights\[fly\] \|\| null, fly, lives: \[seed\], arm, canvases, pace, check: false, stop: \(\) => stopped \}\)/.test(h) && h.includes('el("stop").onclick = () => { stopped = true; }'));
}

finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
