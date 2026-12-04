// render/coinPusherSim-selfcheck.mjs
//
// Run: node render/coinPusherSim-selfcheck.mjs
// Gated by tools/ship/selfchecks.mjs (discovered by tree walk).
//
// The gate of render/coinPusherSim.mjs, the Jolt world behind coin-pusher.html. The page itself needs a browser; what it plays is this module.
//   1  THE PUSHER      pusherZAt sweeps a stroke of MACHINE.stroke around pusherZ with period MACHINE.period.
//   2  TOWERS          voxelsToTower keeps to maxCols and maxChunks, stacks a taller column higher, carries colours, and gives nothing for no voxels.
//   3  A FRESH MACHINE fill + settle: every pose finite, the score zeroed, coins resting on the floor or the shelf (none sunk, none flying).
//   4  PLAY            dropped coins land (a "land" event), the pile pays out at the front edge within 25 s of dropping, and the resting part of
//                      the pile is frozen (FREEZE) -- the machine's speed depends on it.
//   5  A TOWER         placed on the pile it stands (does not shatter) for 3 s; placed over the edge it shatters into its stacks, which pay out.
//   6  DETERMINISM     the same seed gives the same score and the same poses, twice.
//   8  PRIZES        dieFace reads the top face; every prize set on the pile stays put and sane for 4 s; every prize set at the edge falls off and
//                      pays: chips, bills, a gold bar and cash their value, a die its face (1-6), a gold die nothing but a multiplier equal to its face.
//   7  MUTANTS         the checks of 2 and 3 fail a broken tower and a broken pose list (a check that passes everything is no check).
"use strict";
// v4938 SABOTAGE, restored, each red by name and alone: gravity at 0.9 G -> the free-fall row (1.4686 vs 1.6350); the tower mass cap
// removed -> the cap row (960 vs 320); arming at half TOWER_ARM_S -> the arming row (armed at 1.483 s); addCoin stopping 5 short of
// LIMITS.pieces -> the limit row (1395); qrot's first cross term negated -> the qrot row and dieFace. The two shatter thresholds have no
// row: testing their thresholds needs the body interface, which the sim does not hand out.
import { COIN, CHUNK, MACHINE as M, PRIZES, PRIZE_KINDS, createCoinPusher, pusherZAt, voxelsToTower, tiltOf, dieFace, qrot, G, LIMITS, TOWER_ARM_S, TOWER_MASS_MAX } from "./coinPusherSim.mjs";

let fails = 0, passes = 0;
const ok = (c, msg) => { if (c) passes++; else { fails++; console.log("FAIL:", msg); } };
const Jolt = await (await import("../vendor/jolt/jolt-physics.wasm-compat.js")).default();
const lcg = (seed) => { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296); };

// 1 THE PUSHER
{
    let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 400; i++) { const z = pusherZAt(i * M.period / 400); lo = Math.min(lo, z); hi = Math.max(hi, z); }
    ok(Math.abs(hi - lo - 2 * M.stroke) < 0.01 || Math.abs(hi - lo - M.stroke) < 0.01, `pusher sweeps its stroke (range ${(hi - lo).toFixed(3)}, stroke ${M.stroke})`);
    ok(Math.abs(pusherZAt(1.234) - pusherZAt(1.234 + M.period)) < 1e-9, "pusher is periodic");
}

// 2 TOWERS
function checkTower(t, maxCols, maxChunks) {
    if (!t.cols.length) return "no columns";
    const xs = new Set(t.cols.map((c) => c.x.toFixed(4))), zs = new Set(t.cols.map((c) => c.z.toFixed(4)));
    if (xs.size > maxCols || zs.size > maxCols) return `footprint ${xs.size}x${zs.size} over ${maxCols}`;
    const sum = t.cols.reduce((a, c) => a + c.chunks, 0);
    if (sum !== t.chunks) return `chunks ${t.chunks} but columns hold ${sum}`;
    if (t.chunks > maxChunks) return `chunks ${t.chunks} over ${maxChunks}`;
    for (const c of t.cols) if (!(c.chunks >= 1) || !Number.isFinite(c.x) || !Number.isFinite(c.z) || !Array.isArray(c.color)) return "a bad column";
    for (let i = 0; i < t.cols.length; i++) for (let j = i + 1; j < t.cols.length; j++) if (Math.hypot(t.cols[i].x - t.cols[j].x, t.cols[i].z - t.cols[j].z) < 2 * COIN.r) return "columns overlap";
    return null;
}
const pyramid = []; for (let y = 0; y < 5; y++) for (let x = y; x < 9 - y; x++) for (let z = y; z < 9 - y; z++) pyramid.push([x, y, z, 200, 10 * y, 0, 0]);
{
    const t = voxelsToTower(pyramid, { maxCols: 5, maxChunks: 110 });
    ok(checkTower(t, 5, 110) === null, "pyramid tower is well formed: " + checkTower(t, 5, 110));
    const mid = t.cols.reduce((a, c) => (Math.hypot(c.x, c.z) < Math.hypot(a.x, a.z) ? c : a)), edge = t.cols.reduce((a, c) => (Math.hypot(c.x, c.z) > Math.hypot(a.x, a.z) ? c : a));
    ok(mid.chunks > edge.chunks, `the pyramid's middle is taller than its corner (${mid.chunks} vs ${edge.chunks})`);
    ok(mid.color[0] === 200, "column colour comes from the voxels");
    const small = voxelsToTower(pyramid, { maxCols: 7, maxChunks: 20 });
    ok(checkTower(small, 7, 20) === null && small.chunks <= 20, "a tight chunk budget shrinks the footprint, not overflows it");
    ok(voxelsToTower([], {}).chunks === 0, "no voxels, no tower");
}

// 3 A FRESH MACHINE
const OUT = () => ({ maxCoins: 3000, maxChunks: 3000, coins: new Float32Array(21000), chunks: new Float32Array(21000), chunkColor: [] });
function checkPoses(out, n, label) {
    for (let i = 0; i < n * 7; i++) if (!Number.isFinite(out.coins[i])) return `${label}: non-finite pose`;
    for (let i = 0; i < n; i++) {
        const x = out.coins[i * 7], y = out.coins[i * 7 + 1], z = out.coins[i * 7 + 2];
        if (y < -0.01 && z < M.front - 0.05) return `${label}: a coin sunk through the floor (y ${y.toFixed(3)})`;
        if (Math.abs(x) > M.halfW + 0.01) return `${label}: a coin outside the walls (x ${x.toFixed(3)})`;
        if (y > M.pusherHalf[1] * 2 + 0.3) return `${label}: a coin in the air (y ${y.toFixed(3)})`;
    }
    return null;
}
const sim = createCoinPusher(Jolt, { rand: lcg(7) });
{
    ok(sim.fill(330) > 300, "fill places coins");
    sim.settle(2);
    const st = sim.stats(), out = OUT(), r = sim.read(out);
    ok(st.won === 0 && st.lost === 0 && sim.drainEvents().length === 0, "settle zeroes the score and the events");
    const bad = checkPoses(out, r.coins, "settled"); ok(bad === null, bad);
}

// 4 PLAY
{
    const ev = {}; let firstWon = -1;
    for (let k = 1; k <= 60 * 25; k++) {
        if (k % 20 === 0 && k <= 60 * 12) sim.drop(((k / 20) % 9 - 4) * 0.5);
        sim.step(1 / 60, 1);
        for (const e of sim.drainEvents()) { ev[e.type] = (ev[e.type] || 0) + e.value; if (e.type === "won" && firstWon < 0) firstWon = k / 60; }
    }
    const st = sim.stats(), out = OUT(), r = sim.read(out);
    ok(ev.drop === 36 && st.dropped === 36, `36 drops counted (${ev.drop}, ${st.dropped})`);
    ok((ev.land || 0) >= 18, `dropped coins land with a clink event (${ev.land})`);
    ok(st.won > 0 && ev.won === st.won, `the pile pays out at the front (won ${st.won}, first at ${firstWon.toFixed(1)} s)`);
    ok(st.frozen > 20, `the resting pile is frozen (${st.frozen} of ${st.pieces})`);
    const bad = checkPoses(out, r.coins, "after play"); ok(bad === null, bad);
}

// 5 A TOWER
{
    const t = voxelsToTower(pyramid, { maxCols: 4, maxChunks: 60 });
    const tw = sim.addTower(t.cols, 0, -0.45, 0.35);
    ok(tw && sim.towers.length === 1, "tower added");
    // v4938 -- the rows below name TOWER_MASS_MAX and TOWER_ARM_S, which definitionGates found exported and named by no gate.
    const twMass = 1 / tw.body.GetMotionProperties().GetInverseMass();
    ok(t.chunks * CHUNK * COIN.mass > TOWER_MASS_MAX && Math.abs(twMass - TOWER_MASS_MAX) < 1e-3 * TOWER_MASS_MAX, `a tower heavier than TOWER_MASS_MAX is capped at it (${twMass.toFixed(3)} vs ${TOWER_MASS_MAX}, uncapped ${(t.chunks * CHUNK * COIN.mass).toFixed(3)})`);
    const before = Math.floor(TOWER_ARM_S * 60) - 1;
    for (let k = 0; k < before; k++) sim.step(1 / 60, 1);
    ok(!tw.armed && tw.age < TOWER_ARM_S, `a tower is not armed before TOWER_ARM_S (${TOWER_ARM_S} s): age ${tw.age.toFixed(3)}, armed ${tw.armed}`);
    for (let k = before; k < 180; k++) sim.step(1 / 60, 1);
    const sh = sim.drainEvents().filter((e) => e.type === "shatter");
    ok(sh.length === 0 && sim.towers.length === 1 && tw.armed, `a tower on the pile stands 3 s (shattered ${sh.length}, armed ${tw.armed})`);
    const Q = tw.body.GetRotation(); ok(tiltOf([Q.GetX(), Q.GetY(), Q.GetZ(), Q.GetW()]) < 0.3, "and stands upright");
    const sim2 = createCoinPusher(Jolt, { rand: lcg(9) }); sim2.fill(240); sim2.settle(1);
    const won0 = sim2.stats().won; sim2.addTower(t.cols, 0, M.front + 0.05, 0.35);
    const ev = {}; for (let k = 0; k < 240; k++) { sim2.step(1 / 60, 1); for (const e of sim2.drainEvents()) ev[e.type] = (ev[e.type] || 0) + e.value; }
    ok(ev.shatter === t.chunks, `a tower over the edge shatters into its ${t.chunks} stacks (${ev.shatter})`);
    ok(sim2.stats().won - won0 >= CHUNK * 3, `and its stacks pay out (${sim2.stats().won - won0})`);
    // v4938 -- G and LIMITS, which definitionGates found exported and named by no gate.
    const pc = sim2.drop(0), vy0 = pc.body.GetLinearVelocity().GetY(); sim2.step(1 / 60, 1); const dv = vy0 - pc.body.GetLinearVelocity().GetY();
    ok(Math.abs(dv - G / 60) < 0.03 * G / 60, `a dropped coin in free fall gains G/60 of downward speed in a 1/60 s step (${dv.toFixed(4)} vs ${(G / 60).toFixed(4)})`);
    let added = 0; while (added < 2 * LIMITS.pieces && sim2.drop(0)) added++;
    const full = sim2.stats();
    ok(full.pieces + sim2.towers.length === LIMITS.pieces && sim2.drop(0) === null, `drops stop at LIMITS.pieces (${full.pieces} pieces + ${sim2.towers.length} towers, limit ${LIMITS.pieces})`);
    sim2.destroy();
}
// v4938 -- qrot, exported and named by no gate
{
    const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-12), h = Math.SQRT1_2;
    const q = [0.1, -0.7, 0.3, 0.2], n = Math.hypot(...q), u = q.map((v) => v / n), r = qrot(u, [0.3, -1.2, 2.0]);
    ok(near(qrot([0, 0, 0, 1], [1, 2, 3]), [1, 2, 3]) && near(qrot([0, 0, h, h], [1, 0, 0]), [0, 1, 0]) && near(qrot([h, 0, 0, h], [0, 1, 0]), [0, 0, 1]) && Math.abs(Math.hypot(...r) - Math.hypot(0.3, -1.2, 2.0)) < 1e-12,
        "qrot: the identity leaves a vector alone, a quarter turn about z takes x to y and about x takes y to z, and a rotation keeps length");
}
sim.destroy();

// 6 DETERMINISM
{
    const run = () => { const s = createCoinPusher(Jolt, { rand: lcg(11) }); s.fill(160); s.settle(1); for (let k = 1; k <= 240; k++) { if (k % 30 === 0) s.drop(0.3 * (k / 30) - 1); s.step(1 / 60, 1); } const out = OUT(), r = s.read(out), st = s.stats(); s.destroy(); return { st, pose: Array.from(out.coins.slice(0, r.coins * 7)) }; };
    const a = run(), b = run();
    ok(a.st.won === b.st.won && a.st.pieces === b.st.pieces && a.pose.length === b.pose.length && a.pose.every((v, i) => v === b.pose[i]), "the same seed plays the same game");
}

// 7 MUTANTS
{
    const t = voxelsToTower(pyramid, { maxCols: 5, maxChunks: 110 });
    const m1 = { cols: t.cols.map((c) => ({ ...c })), chunks: t.chunks + 1 };
    const m2 = { cols: t.cols.map((c, i) => (i === 1 ? { ...c, x: t.cols[0].x, z: t.cols[0].z } : c)), chunks: t.chunks };
    const m3 = { cols: [...t.cols, ...t.cols.map((c) => ({ ...c, x: c.x + 5 }))], chunks: 2 * t.chunks };
    ok(checkTower(m1, 5, 110) !== null && checkTower(m2, 5, 110) !== null && checkTower(m3, 5, 220) !== null, "mutant towers (miscounted, overlapping, too wide) are caught");
    const out = OUT(); out.coins.set([0, -0.5, -1, 0, 0, 0, 1]); ok(checkPoses(out, 1, "m") !== null, "a sunk coin is caught");
    out.coins.set([0, 2.5, -1, 0, 0, 0, 1]); ok(checkPoses(out, 1, "m") !== null, "a flying coin is caught");
    out.coins.set([NaN, 0.01, -1, 0, 0, 0, 1]); ok(checkPoses(out, 1, "m") !== null, "a NaN pose is caught");
}

// 8 PRIZES
{
    const rq = (ax, ang) => { const s = Math.sin(ang / 2); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(ang / 2)]; };
    ok(dieFace([0, 0, 0, 1]) === 2 && dieFace(rq([0, 0, 1], Math.PI / 2)) === 1 && dieFace(rq([0, 0, 1], -Math.PI / 2)) === 6 && dieFace(rq([1, 0, 0], -Math.PI / 2)) === 3 && dieFace(rq([1, 0, 0], Math.PI / 2)) === 4 && dieFace(rq([1, 0, 0], Math.PI)) === 5,
        "dieFace reads each of the six faces");
    const s3 = createCoinPusher(Jolt, { rand: lcg(21) }); s3.fill(330);
    PRIZE_KINDS.forEach((k, i) => s3.placePrize(k, -2 + (i % 5) * 1.0, -0.9 + Math.floor(i / 5) * 0.6));
    s3.settle(4);
    const out = { ...OUT(), maxPrizes: 64, prizes: new Float32Array(512) }, r = s3.read(out);
    let sane = r.prizes === PRIZE_KINDS.length;
    for (let i = 0; i < r.prizes; i++) { const o = i * 8; for (let j = 1; j < 8; j++) if (!Number.isFinite(out.prizes[o + j])) sane = false; const y = out.prizes[o + 2]; if (y < 0 || y > 0.4) sane = false; }
    ok(sane, `every prize rests on the pile (${r.prizes} of ${PRIZE_KINDS.length})`);
    s3.destroy();
    const s4 = createCoinPusher(Jolt, { rand: lcg(23) }); s4.fill(330); s4.settle(1);
    PRIZE_KINDS.forEach((k, i) => s4.placePrize(k, -2 + (i % 5) * 1.0, M.front - 0.05 + Math.floor(i / 5) * 0.1));
    const got = {}; for (let k = 0; k < 360; k++) { s4.step(1 / 60, 1); for (const e of s4.drainEvents()) if (e.type === "won" && PRIZES[e.kind]) got[e.kind] = e; }
    for (const k of PRIZE_KINDS) {
        const e = got[k], P = PRIZES[k];
        if (!e) { ok(false, `${k} set at the edge pays out`); continue; }
        if (P.multiplier) ok(e.value === 0 && e.face >= 1 && e.face <= 6 && e.multiplier === e.face, `gold die gives a x${e.multiplier} multiplier and no coins`);
        else if (P.die) ok(e.face >= 1 && e.face <= 6 && e.value === e.face, `die pays its face (${e.value})`);
        else ok(e.value === P.value, `${k} pays ${P.value} (${e.value})`);
    }
    s4.destroy();
}

console.log(`coinPusherSim-selfcheck: ${passes} passed, ${fails} failed`);
if (fails) process.exit(1);
