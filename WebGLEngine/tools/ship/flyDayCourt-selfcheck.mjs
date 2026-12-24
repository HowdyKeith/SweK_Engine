// WebGLEngine/tools/ship/flyDayCourt-selfcheck.mjs -- UNNUMBERED. The PURE gate of stage 13a, the courtship (brain/FLY_DAY_DEMO_WIP.md section 25): brain/flyDayCourt.mjs (COURT against values
// written here and against the note's section 25; the life against flyDayChase.ChaseLife, bit for bit; her step; the seeds; circuit (b) on a made-up world, with each of its refusals; one courtship
// a tick at a time, against the rules recounted from its own trace; every row at its bound; the claims; the Brier score), the runner tools/flyDayCourtRun.mjs (its pure parts: the arguments, the jobs,
// the assembly, the files' refusals, the kit, a way's record and its sha256s), and the reader tools/flyDayStage13aAgg.mjs, end to end on a record that the runner's own functions make from a made-up
// world: each integrity row both ways, the file's refusals, the rows' facts and the lines.
// NOTHING HERE RUNS A REGISTERED COURTSHIP OR READS A FILE IN vendor/male-cns: every cell, edge, life and LIF seed is made up (the lives 880000001 + 7919 k and the LIF seeds 1900000001 + 7919 k
// are neither the chase's lives nor its try-outs). The registered lives appear only as numbers the seeds are checked against.
// SABOTAGE LOG: tools/flyDayCourtSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let n = 0, fails = 0, finished = false;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("unhandledRejection", (e) => { console.log(`  FAIL  the gate ended in an unhandled rejection   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const throws = (fn, re) => { try { fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const clone = (x) => JSON.parse(JSON.stringify(x));
const sha = (s) => createHash("sha256").update(s).digest("hex");
const finish = () => { finished = true; console.log(`\n${n - fails}/${n} checks pass`); if (fails) console.log(`${fails} FAILED`); process.exit(fails ? 1 : 0); };

const K = await import("../../brain/flyDayCourt.mjs");
const SG = await import("../../brain/flyDaySong.mjs");
const C = await import("../../brain/flyDayChase.mjs");
const RUN = await import("../flyDayCourtRun.mjs");
const AGG = await import("../flyDayStage13aAgg.mjs");
const X = K.COURT, D = C.DAY_CHASE, S = C.wiringOf("fly:medial").S, SINE = C.wiringOf("sine").S;
const LIVES = Object.freeze(Array.from({ length: 100 }, (_, k) => 880000001 + 7919 * k)), LIF_SEEDS = Object.freeze(Array.from({ length: 100 }, (_, k) => 1900000001 + 7919 * k));

// ---- 1. COURT, against values written here and the note ----------------------------------------------------------------------------------------------------------------------------------------
sec("1. COURT against values written here, the chase's and the song's, and section 25's words");
ok("the registration: section 25 at 138b2592b; integrity NET and CHASE-SAME; weighed FOLLOW, HEARD, SLOWS, STAYS; predicted SINGS, GF-12A, TWO-LESS, SAME-PATH, SAD109, PC1-QUIET",
    X.registration.section === 25 && X.registration.registeredAt === "138b2592b" && eq(X.registration.integrity, ["NET", "CHASE-SAME"]) && eq(X.registration.weighed, ["FOLLOW", "HEARD", "SLOWS", "STAYS"])
    && eq(X.registration.predicted, ["SINGS", "GF-12A", "TWO-LESS", "SAME-PATH", "SAD109", "PC1-QUIET"]) && eq(X.registration.claims, { COURTED: ["FOLLOW", "HEARD", "SLOWS"], UNDISTURBED: ["STAYS"] }));
ok("the twelve rows in 25.3's order", eq(K.ROWS, ["NET", "CHASE-SAME", "FOLLOW", "HEARD", "SLOWS", "STAYS", "SINGS", "GF-12A", "TWO-LESS", "SAME-PATH", "SAD109", "PC1-QUIET"]) && eq(K.WAYS, ["off", "a", "b"]));
ok("the sides of a group's spikes: L, R and none", eq(K.SIDE_KEYS, ["L", "R", "none"]));
ok("the forecasts, written here", eq(X.forecasts, { NET: 0.97, "CHASE-SAME": 0.95, FOLLOW: 0.75, HEARD: 0.92, SLOWS: 0.60, STAYS: 0.10, SINGS: 0.90, "GF-12A": 0.95, "TWO-LESS": 0.85, "SAME-PATH": 0.90,
    SAD109: 0.65, "PC1-QUIET": 0.90, COURTED: 0.45 }));
ok("the timing: 6000 ticks, scored 200 on, 10 s windows, SLOWS's 5000 on, CHASE-SAME's 800; the song within 1 cm; the gain 0.5 over 6000; fly:medial at 3 ticks",
    X.ticks === 6000 && X.scoredFrom === 200 && X.windowTicks === 1000 && X.lateFrom === 5000 && X.chaseTicks === 800 && X.singCm === 1 && X.gain === 0.5 && X.hWindow === 6000 && X.wiring === "fly:medial" && X.delay === 3);
ok("the chase's own: its 800 ticks, its scored 200, its delay 3, her 0.02 cm (DAY_CHASE)", D.ticks === X.chaseTicks && D.scoredFrom === X.scoredFrom && D.delay === X.delay && D.passerStepCm === 0.02);
ok("the courtships: 100, 0 and 1 in full, 20 try-outs; seeds 1600000001 and 1700000001 by 7919", X.courtships === 100 && eq(X.full, [0, 1]) && X.tryouts === 20 && eq(X.seeds, { court: 1600000001, tryout: 1700000001, stride: 7919 }));
ok("the bounds", eq(X.bounds, { follow: 0.85, heard: 95, slows: 0.019, stays: 95, sings: 0.5, gf12a: 95, sad109: 95, pc1Quiet: 95 }));
ok("the three files and their sha256s (25.2)", X.circuits.a.file === "vendor/male-cns/ear-circuit.json" && X.circuits.a.sha256 === "ef3fe6370ebad6dab4c2f99a059f6f710331a5b2b79e0cc6c369efd5c2128e76"
    && X.circuits.twoStep.file === "vendor/male-cns/gf-two-step.json" && X.circuits.twoStep.sha256 === "fd1e6813c88e94749e332b7ace96e840e554d206276e803ec36905f142816460"
    && X.circuits.joOut.file === "vendor/male-cns/jo-outputs.json" && X.circuits.joOut.sha256 === "b2237f203b556202571f85ac33f14a331f863e433491d042edff39b3d236a413" && SG.SONG.circuit.sha256 === X.circuits.a.sha256);
ok("25.1's counts: (a) 865 and 10,483, (b) 1,182 and 17,532, 317 added; SAD109; the node file", eq(X.counts, { a: { cells: 865, edges: 10483 }, b: { cells: 1182, edges: 17532 }, added: 317 }) && X.sad109 === "SAD109"
    && X.files.node === "brain/flyDay-stage13a.node.json");
const NOTE = fs.readFileSync(path.join(ENG, "brain/FLY_DAY_DEMO_WIP.md"), "utf8"), at25 = NOTE.indexOf("\n## 25. STAGE 13a REGISTRATION"), s25 = at25 < 0 ? "" : NOTE.slice(at25);
const at254 = s25.indexOf("\n### 25.4 "), s254 = at254 < 0 ? "" : s25.slice(at254, s25.indexOf("\n### 25.5 ", at254) < 0 ? s25.length : s25.indexOf("\n### 25.5 ", at254));
const fc = Object.fromEntries([...s254.matchAll(/^\| ([A-Z0-9-]+)(?: \(claim\))? \| (\d+)% \|$/gm)].map((m) => [m[1], Number(m[2]) / 100]));
ok("25.4's forecasts table, parsed: thirteen, each COURT's", Object.keys(fc).length === 13 && Object.entries(X.forecasts).every(([k, v]) => fc[k] === v), JSON.stringify(fc));
const has = (...ps) => ps.every((p) => s25.includes(p));
ok("25.2's words: 6000 ticks, 200 to 5999, 1 cm, her step, 6000, the seeds", has("**A courtship lasts 6000 ticks (60 s),**", "The scored ticks are 200 to 5999", "**He sings on tick t when r_t ≤ 1 cm,**",
    "v_t = 0.02 cm × (1 − 0.5 H_t)", "spiked, over 6000", "1600000001 + 7919 k", "1700000001 + 7919 k", "courtships 0 and 1 (the chase's card lives, 11.2) in full"));
ok("25.3's rules: the bounds as COURT's", has("HOLDS if ≥ 0.85", "HOLDS on ≥ 95 of the 100 |", "over ticks 5000 to 5999, pooled over the 100. HOLDS if ≤ 0.019 cm", "neither of her GFs spikes. HOLDS on ≥ 95 of the 100",
    "he sings on at least half the scored ticks, pooled", "a GF spikes on ≥ 95 of the 100", "summed over the 100, are fewer than on (a)", "On all 100, her relay spikes on the same ticks on (b) as on (a)",
    "spikes on ≥ 95 of the 100 |", "no pC1 cell spikes, on ≥ 95 of the 100"));
ok("25.1's counts in its words", has("so circuit (b) has 1,182 cells and 17,532 edges", "(a) 865 cells and 10,483 edges, (b) 1,182 cells and 17,532 edges", "317 of those are not in 12a's circuit", "SAD109 is one of them: one cell, body 11391, GABA"));
ok("the Brier score's terms in its words (the twelve rows and COURTED)", has("over the twelve rows and COURTED (13 terms)"));

// ---- 2. the life --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("2. CourtLife: the chase's tick with her step");
const lifeTrace = (seed, Sf, vOf, ticks = X.ticks) => { const L = new K.CourtLife({ delay: X.delay, ticks }).reset(seed), tr = []; while (!L.done) tr.push(L.advance(Sf, vOf(L.tick))); return { L, tr }; };
let chaseEq = 0;
for (const [i, seed] of LIVES.slice(0, 8).entries()) {
    const Sf = i % 2 ? SINE : S, a = C.runChase(seed, Sf, { delay: X.delay, trace: true }).trace, { tr } = lifeTrace(seed, Sf, () => 0.02, 900);
    if (a.length === 800 && a.every((k, t) => C.TRACE_FIELDS.every((f) => Object.is(k[f], tr[t][f])))) chaseEq++;
}
ok("with her step 0.02 cm, the first 800 ticks are flyDayChase.ChaseLife's, bit for bit, on 8 made-up lives (fly:medial and sine)", chaseEq === 8, `${chaseEq} of 8`);
{
    const base = lifeTrace(LIVES[9], S, () => 0.02, 300).tr, slow = lifeTrace(LIVES[9], S, (t) => (t >= 100 ? 0.01 : 0.02), 300).tr;
    ok("her step is v: a slower step from tick 100 moves her less, and the ticks before it are unchanged", base.slice(0, 100).every((k, t) => C.TRACE_FIELDS.every((f) => Object.is(k[f], slow[t][f])))
        && slow[100].px !== base[100].px && Math.abs(Math.hypot(slow[100].px - slow[99].px, slow[100].py - slow[99].py) - 0.01) < 1e-15);
    ok("her meander is the chase's draw, whatever her step: her heading is the same tick for tick", base.every((k, t) => Object.is(k.ph, slow[t].ph)));
}
{
    const { L, tr } = lifeTrace(LIVES[10], S, (t) => 0.02 * (1 - (t % 7) / 20));
    let prevPh = new K.CourtLife({ delay: 3 }).reset(LIVES[10]).ph, okEh = true, okR = true, okSing = true;
    let x0 = 0, y0 = 0, px0 = 0, py0 = 0;
    { const L0 = new K.CourtLife({ delay: 3 }).reset(LIVES[10]); x0 = L0.x; y0 = L0.y; px0 = L0.px; py0 = L0.py; }
    for (const [t, k] of tr.entries()) {
        const eh = C.wrap(Math.atan2(y0 - py0, x0 - px0) - prevPh), r = Math.sqrt((px0 - x0) ** 2 + (py0 - y0) ** 2);
        if (!Object.is(eh, k.eh)) okEh = false;
        if (!Object.is(r, k.r)) okR = false;
        if (k.sings !== (k.r <= 1)) okSing = false;
        prevPh = k.ph; x0 = k.x; y0 = k.y; px0 = k.px; py0 = k.py;
    }
    ok("her bearing of him is wrap(atan2(y - py, x - px) - phi_t) at the tick's start, every tick", okEh);
    ok("r is the tick's start distance, and he sings exactly when r <= 1 cm", okR && okSing);
    const win = Array.from({ length: 6 }, (_, w) => tr.slice(w * 1000, (w + 1) * 1000)), sc = K.courtScoresOf(L);
    ok("the 10 s windows: 1000 ticks each, their in-front, sung and step sums recounted from the trace", L.win.length === 6 && L.win.every((w, i) => w.ticks === 1000 && w.inFront === win[i].filter((k) => Math.abs(k.e) <= D.overlap).length
        && w.sung === win[i].filter((k) => k.sings).length && w.stepSum === win[i].reduce((s, k) => s + k.v, 0)));
    const scored = tr.filter((k) => k.t >= 200), late = tr.filter((k) => k.t >= 5000);
    ok("the scores over ticks 200 to 5999: in front, |e|, sung, least, stood; her late steps over 5000 to 5999", sc.scored === 5800 && sc.inFront === scored.filter((k) => Math.abs(k.e) <= D.overlap).length
        && sc.sumAbsE === scored.reduce((s, k) => s + Math.abs(k.e), 0) && sc.sungScored === scored.filter((k) => k.sings).length && sc.sung === tr.filter((k) => k.sings).length
        && sc.least === Math.min(...scored.map((k) => k.r)) && sc.stood === tr.filter((k) => !k.walk).length && L.late === 1000 && L.lateSum === late.reduce((s, k) => s + k.v, 0)
        && L.stepSum === tr.reduce((s, k) => s + k.v, 0));
    ok("his in-front share: in front over the scored ticks, or none if none was scored", sc.share === sc.inFront / sc.scored && sc.share === sc.inFront / 5800 && K.courtScoresOf({ ...L, scored: 0 }).share === null);
    ok("6000 ticks, then done; another tick throws", tr.length === 6000 && L.done && throws(() => L.advance(S, 0.02), /over/));
    ok("the first in-front tick, or the courtship's length if none", sc.first === tr.findIndex((k) => Math.abs(k.e) <= D.overlap) && K.courtScoresOf({ ...L, first: -1 }).first === 6000 && K.courtScoresOf({ ...L, first: -1 }).never === true
        && K.courtScoresOf({ ...L, first: 0 }).first === 0 && K.courtScoresOf({ ...L, first: 0 }).never === false);
}
{
    const at = (px) => { const L = new K.CourtLife({ delay: 3 }).reset(LIVES[0]); L.x = 0; L.y = 0; L.px = px; L.py = 0; return L.advance(S, 0.02); }, k1 = at(1), k2 = at(1 + 1e-12);
    ok("he sings at exactly 1 cm, and not just past it", k1.r === 1 && k1.sings === true && k2.r > 1 && k2.sings === false);
}
ok("her step must be a number of cm, 0 or more", throws(() => new K.CourtLife().reset(LIVES[0]).advance(S, -0.01)) && throws(() => new K.CourtLife().reset(LIVES[0]).advance(S, NaN)) && throws(() => new K.CourtLife().reset(LIVES[0]).advance(S, "0.02"))
    && !throws(() => new K.CourtLife().reset(LIVES[0]).advance(S, 0)));
ok("ticks a whole number above 0; the default 6000 and delay 3", throws(() => new K.CourtLife({ ticks: 0 })) && throws(() => new K.CourtLife({ ticks: 1.5 })) && new K.CourtLife().T === 6000 && new K.CourtLife().delay === 3);

// ---- 3. her step and the seeds -------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("3. her step and the seeds");
ok("stepOf: 0.02 cm at none heard (exactly), 0.019 at 600, 0.018 at 1200, 0.01 at 6000", K.stepOf(0) === 0.02 && Math.abs(K.stepOf(600) - 0.019) < 1e-15 && Math.abs(K.stepOf(1200) - 0.018) < 1e-15 && K.stepOf(6000) === 0.01);
ok("stepOf falls by 0.02 x 0.5 / 6000 a heard tick", Math.abs((K.stepOf(1) - K.stepOf(2)) - 0.02 * 0.5 / 6000) < 1e-18 && K.stepOf(3000) === 0.015);
ok("courtSeedOf: courtship k on DAY_CHASE.lives[k] has 1600000001 + 7919 k, 0 to 99", K.courtSeedOf(D.lives[0]) === 1600000001 && K.courtSeedOf(D.lives[99]) === 1600000001 + 7919 * 99 && K.courtSeedOf(D.lives[37]) === 1600000001 + 7919 * 37);
ok("courtSeedOf: the try-out k on DAY_CHASE.tryout[k] has 1700000001 + 7919 k, 0 to 19", K.courtSeedOf(D.tryout[0]) === 1700000001 && K.courtSeedOf(D.tryout[19]) === 1700000001 + 7919 * 19);
ok("courtSeedOf throws on a life past the 100, and on any other", throws(() => K.courtSeedOf(D.lives[100]), /neither/) && throws(() => K.courtSeedOf(LIVES[0]), /neither/));

// ---- 4. circuit (b) on a made-up world -----------------------------------------------------------------------------------------------------------------------------------------------------------
sec("4. circuit (b) by 25.2's rule, on a made-up world");
const cell = (bodyId, type, side, nt = "acetylcholine") => ({ bodyId, type, instance: `${type}_${side}`, somaSide: String(type).startsWith("JO-") ? null : side, rootSide: String(type).startsWith("JO-") ? side : null, nt });
function worldOf() {
    const N = [];
    for (let i = 0; i < 6; i++) N.push(cell(100 + i, "JO-B1", "L", null));
    for (let i = 0; i < 4; i++) N.push(cell(120 + i, "JO-A2", "L", null));
    for (let i = 0; i < 6; i++) N.push(cell(140 + i, "JO-B1", "R", null));
    for (let i = 0; i < 2; i++) N.push(cell(150 + i, "JO-A2", "R", null));
    N.push(cell(160, "JO-CM", "L", null), cell(170, "JO-A3", null, null));
    N.push(cell(200, "CB1078", "L"), cell(201, "CB1542", "R"), cell(300, "DNp01", "L"), cell(301, "DNp01", "R"), cell(400, "AMMC-A1", "L"), cell(500, "pC1_a", "L"), cell(600, "AVLP761m", "L", "gaba"),
        cell(700, "DNa02", "L"), cell(800, "CB9999", "L"));
    const E = [];
    for (let i = 0; i < 6; i++) E.push([100 + i, 200, 30], [100 + i, 300, 40], [140 + i, 201, 30]);
    for (let i = 0; i < 4; i++) E.push([120 + i, 800, 5]);
    E.push([800, 300, 3], [300, 400, 2], [301, 400, 2], [300, 301, 1], [600, 200, 2]);
    const ear = { neurons: N, edges: E };
    const joCells = N.filter((c) => c.type.startsWith("JO-")).map((c) => ({ bodyId: c.bodyId, type: c.type, instance: c.instance, somaSide: null, rootSide: c.rootSide, nt: null }));
    const joEdges = [];
    for (let i = 0; i < 4; i++) joEdges.push([120 + i, 900, 20]);
    for (let i = 0; i < 6; i++) joEdges.push([100 + i, 300, 40], [100 + i, 900, 15], [100 + i, 902, 9]);
    for (let i = 0; i < 6; i++) joEdges.push([140 + i, 901, 4]);
    joEdges.push([121, 905, 6], [150, 905, 3], [160, 200, 1], [140, 201, 30]);
    const jo = { cells: joCells, edges: joEdges };
    const inp = (bodyId, type, side, nt) => ({ bodyId, type, instance: `${type}_${side}`, somaSide: side, rootSide: null, typePre: type, nt, inSynapses: 100, inRows: 3 });
    const two = { gfs: [cell(300, "DNp01", "L"), cell(301, "DNp01", "R")],
        inputs: [inp(800, "CB9999", "L", "acetylcholine"), inp(905, "CB0905", "R", "glutamate"), inp(900, "SAD109", "M", "gaba"), inp(901, "CB0901", "R", "acetylcholine"), inp(904, "CB0904", "L", "gaba"),
            { ...inp(100, "JO-B1", null, null), rootSide: "L" }, inp(301, "DNp01", "R", "acetylcholine"), inp(300, "DNp01", "L", "acetylcholine"), inp(201, "CB1542", "R", "acetylcholine")],
        rows: [[100, 300, 40], [800, 300, 3], [900, 300, 60], [905, 300, 5], [900, 301, 50], [901, 301, 10], [904, 300, 7], [301, 300, 1], [300, 301, 1], [201, 300, 2]] };
    return { ear, two, jo };
}
const W = worldOf(), CB = K.circuitBOf(W.ear, W.two, W.jo);
ok("the added cells: the GF inputs with JO input that are not in (a), by bodyId (900, 901, 905); not the relay cell 201 (in (a), with JO input), 800 (in (a)), 904 (no JO input), the JO cell or the GFs", eq(CB.added, [900, 901, 905])
    && W.jo.edges.some((e) => e[1] === 201) && W.two.inputs.some((x) => x.bodyId === 201));
ok("(a)'s cells first, in its order, then the added with their type, sides and transmitter", eq(CB.neurons.slice(0, W.ear.neurons.length), W.ear.neurons)
    && eq(CB.neurons.slice(W.ear.neurons.length).map((c) => [c.bodyId, c.type, c.somaSide, c.rootSide, c.nt]), [[900, "SAD109", "M", null, "gaba"], [901, "CB0901", "R", null, "acetylcholine"], [905, "CB0905", "R", null, "glutamate"]]));
const wantE1 = W.jo.edges.filter((e) => [900, 901, 905].includes(e[1])), wantE2 = W.two.rows.filter((r) => [900, 901, 905].includes(r[0]));
ok("the edges: (a)'s, then the JO cells' onto the added in the JO file's order, then the added cells' rows in the two-step file's order", eq(CB.edges, [...W.ear.edges, ...wantE1, ...wantE2])
    && wantE1.length === 18 && wantE2.length === 4);
ok("the counts: 32 cells, 49 edges, 3 added, 18 JO edges, 4 GF rows (worked here: (a) has 29 cells and 27 edges)", eq(CB.counts, { cells: 32, edges: 49, added: 3, joEdges: 18, gfRows: 4 }) && W.ear.neurons.length === 29 && W.ear.edges.length === 27);
{
    const mA = SG.modelOf(W.ear), mB = SG.modelOf(CB);
    ok("modelOf (b) keeps (a)'s indices, roles and driven cells; the added are role 0, and their edges are signed by their transmitter", mA.ids.every((id, i) => mB.ids[i] === id) && Array.from(mA.role).every((r, i) => mB.role[i] === r)
        && eq(Array.from(mA.drivenL), Array.from(mB.drivenL)) && eq(Array.from(mA.drivenR), Array.from(mB.drivenR)) && Array.from(mB.role).slice(29).every((r) => r === 0)
        && eq(Array.from(mB.cnt).slice(27 + 18), [-60, -5, -50, 10]));
}
const breakW = (f) => { const w = clone(W); f(w); return () => K.circuitBOf(w.ear, w.two, w.jo); };
ok("it throws on a JO cell of the JO file not in (a)", throws(breakW((w) => { w.jo.cells.push({ bodyId: 999, type: "JO-B1", rootSide: "L" }); }), /JO cell 999 is not in 12a's circuit/));
ok("it throws on an edge of the JO file from a body that is not one of its JO cells", throws(breakW((w) => { w.jo.edges.push([800, 905, 2]); }), /not a JO cell/));
ok("it throws on a GF of the two-step file not in (a)", throws(breakW((w) => { w.two.gfs.push(cell(302, "DNp01", "L")); }), /GF 302 is not in 12a's circuit/));
ok("it throws on a row of the two-step file onto a body that is not a GF", throws(breakW((w) => { w.two.rows.push([905, 200, 2]); }), /not a GF/));
ok("it throws on an added cell of a JO type", throws(breakW((w) => { w.two.inputs.push({ bodyId: 902, type: "JO-B2", instance: "x", somaSide: null, rootSide: "L", nt: null }); }), /added cell 902 is of type JO-B2/));
ok("it throws on an added cell of a recorded group's type", throws(breakW((w) => { w.two.inputs.push({ bodyId: 902, type: "CB1078", instance: "x", somaSide: "L", rootSide: null, nt: "acetylcholine" }); }), /added cell 902 is of type CB1078 \(group relay\)/));
ok("it throws on an added cell of any recorded group's type, not only the relay's", throws(breakW((w) => { w.two.inputs.push({ bodyId: 902, type: "DNa02", instance: "x", somaSide: "L", rootSide: null, nt: "acetylcholine" }); }), /added cell 902 is of type DNa02 \(group dna02\)/));
ok("it throws on a two-step file without its GFs", throws(() => K.circuitBOf(W.ear, { rows: [], inputs: [] }, W.jo), /two-step/));
ok("it throws on a file of the wrong shape", throws(() => K.circuitBOf({ neurons: [] }, W.two, W.jo), /12a's circuit/) && throws(() => K.circuitBOf(W.ear, { gfs: [] }, W.jo), /two-step/) && throws(() => K.circuitBOf(W.ear, W.two, {}), /JO outputs/));

// ---- 5. one courtship, a tick at a time ---------------------------------------------------------------------------------------------------------------------------------------------------------
sec("5. runCourtship on the made-up world (made-up lives and seeds)");
const MA = SG.modelOf(W.ear), MB = SG.modelOf(CB);
const RA = K.runCourtship(MA, { seed: LIVES[0], lifSeed: LIF_SEEDS[0], S, trace: true });
const RB = K.runCourtship(MB, { seed: LIVES[0], lifSeed: LIF_SEEDS[0], S, trace: true, countsFrom: MA.n });
const RO = K.runCourtship(null, { seed: LIVES[0], S, trace: true });
{
    const T = RA.trace, rl = T.relay, heardBefore = []; let h = 0;
    for (let t = 0; t < X.ticks; t++) { heardBefore.push(h); if (rl[t] > 0) h++; }
    ok("the made-up world is heard: the relay spiked, and she slowed", RA.relay.ticks > 100 && RA.her.lateSum / RA.her.late < 0.0199, `${RA.relay.ticks} ticks; late ${RA.her.lateSum / RA.her.late}`);
    ok("her step on each tick is stepOf(the ticks before it on which the relay spiked)", T.v.every((v, t) => v === K.stepOf(heardBefore[t])));
    ok("her steps off 0.02 cm: the ticks whose step was not 0.02", RA.her.stepsOff === T.v.filter((v) => v !== 0.02).length && RA.her.stepsOff > 0);
    ok("the courtship's 10 s windows, recounted from its trace", RA.windows.length === 6 && RA.windows.every((w, i) => { const sl = (f) => T[f].slice(i * 1000, (i + 1) * 1000);
        return w.ticks === 1000 && w.inFront === sl("e").filter((e) => Math.abs(e) <= D.overlap).length && w.sung === sl("sings").filter(Boolean).length && w.stepSum === sl("v").reduce((s, v) => s + v, 0); }));
    ok("the relay's ticks are the ticks with a relay spike; heard and H at the end", eq(RA.relay.list, rl.map((x, t) => (x > 0 ? t : -1)).filter((t) => t >= 0)) && RA.relay.ticks === RA.her.heard && RA.her.H === RA.her.heard / 6000);
    const silent = T.sings.map((s, t) => [s, t]).filter(([s]) => !s).map(([, t]) => t), loud = T.sings.map((s, t) => [s, t]).filter(([s]) => s).map(([, t]) => t);
    ok("silent ticks: the ear hears nothing (s_L = s_R = 0); sung ticks: flyDaySong.drivesOf(r, her bearing)", silent.length > 0 && silent.every((t) => T.sL[t] === 0 && T.sR[t] === 0)
        && loud.length > 0 && loud.every((t) => { const d = SG.drivesOf(T.r[t], T.eh[t]); return d.L === T.sL[t] && d.R === T.sR[t]; }), `${silent.length} silent, ${loud.length} sung`);
    ok("the groups' counts: the GF columns sum to the GF's spikes by side; the relay's to its", T.gfL.reduce((s, x) => s + x, 0) === RA.groups.gf.L && T.gfR.reduce((s, x) => s + x, 0) === RA.groups.gf.R
        && T.relay.reduce((s, x) => s + x, 0) === RA.groups.relay.L + RA.groups.relay.R + RA.groups.relay.none && RA.groups.gf.L > 0);
    const fg = RA.first.gf.L, t1 = T.gfL.findIndex((x) => x > 0);
    ok("the first spike: the GF's first tick, with that tick's distance, her bearing and whether he sang", !!fg && fg.tick === t1 && fg.r === T.r[t1] && fg.eh === T.eh[t1] && fg.sings === T.sings[t1] && Math.floor(fg.step / 100) === t1
        && RA.first.gf.R === null);
    {
        const earF = new SG.Ear(MA, { seed: LIF_SEEDS[0], ticks: X.ticks, samples: false }), want = {}, tally = {};
        for (let t = 0; t < X.ticks; t++) for (const [g, s, step] of earF.tick(T.sings[t] ? T.r[t] : Infinity, T.eh[t]).spikes) {
            want[g] = want[g] || {}; if (!want[g][s]) want[g][s] = { tick: t, step, r: T.r[t], eh: T.eh[t], sings: T.sings[t] };
            tally[g] = tally[g] || { L: 0, R: 0, none: 0 }; tally[g][s]++;
        }
        ok("every group's spikes on every side, against the ear's own", SG.SONG.recorded.every((g) => eq(RA.groups[g], tally[g] || { L: 0, R: 0, none: 0 })));
        ok("every group's first spike on every side, against the ear's own spikes: its tick, step, distance, bearing and song", SG.SONG.recorded.every((g) => K.SIDE_KEYS.every((s) => eq(RA.first[g][s], (want[g] || {})[s] || null))));
    }
    ok("the trace's columns: the chase's C1 fields, r, ph, eh, v, sings, then s_L, s_R, relay, gfL, gfR", eq(Object.keys(T), [...C.TRACE_FIELDS, "r", "ph", "eh", "v", "sings", "sL", "sR", "relay", "gfL", "gfR"])
        && Object.values(T).every((c) => c.length === 6000) && RA.ticks === 6000);
    ok("on (b), the added cells' spikes, from the model's counts (countsFrom (a)'s size)", Array.isArray(RB.counts) && RB.counts.length === 3 && RB.counts.every((x) => Number.isInteger(x) && x >= 0) && RA.counts === null);
    ok("on (b) the made-up SAD109 (900) spikes and holds the GF back: fewer GF spikes than on (a)", RB.counts[0] > 0 && RB.groups.gf.L < RA.groups.gf.L, `SAD109 ${RB.counts[0]}; GF L ${RB.groups.gf.L} against ${RA.groups.gf.L}`);
    ok("without the song: no ear fields, no group, her step 0.02 cm on every tick, nothing heard", eq(Object.keys(RO.trace), [...C.TRACE_FIELDS, "r", "ph", "eh", "v", "sings"]) && RO.groups === null && RO.first === null
        && RO.her.stepsOff === 0 && RO.trace.v.every((v) => v === 0.02) && RO.relay.ticks === 0 && RO.counts === null);
    ok("without the song his path is the chase's: its first 800 ticks are stage 4a's", C.runChase(LIVES[0], S, { delay: 3, trace: true }).trace.every((k, t) => C.TRACE_FIELDS.every((f) => Object.is(k[f], RO.trace[f][t]))));
    {
        const earA = new SG.Ear(MA, { seed: LIF_SEEDS[0], ticks: X.ticks, samples: false }), earB = new SG.Ear(MB, { seed: LIF_SEEDS[0], ticks: X.ticks, samples: false }), TB = RB.trace;
        let same = true, sameB = true;
        const per = (x, g, s) => x.spikes.filter((q) => q[0] === g && (s === null || q[1] === s)).length;
        for (let t = 0; t < X.ticks; t++) {
            const x = earA.tick(T.sings[t] ? T.r[t] : Infinity, T.eh[t]), y = earB.tick(TB.sings[t] ? TB.r[t] : Infinity, TB.eh[t]);
            if (per(x, "relay", null) !== T.relay[t] || per(x, "gf", "L") !== T.gfL[t] || per(x, "gf", "R") !== T.gfR[t] || x.sL !== T.sL[t] || x.sR !== T.sR[t]) same = false;
            if (per(y, "relay", null) !== TB.relay[t] || per(y, "gf", "L") !== TB.gfL[t] || per(y, "gf", "R") !== TB.gfR[t]) sameB = false;
        }
        ok("the ear is flyDaySong.Ear at the LIF seed, hearing r (Infinity when he is silent) at her bearing: its spikes and drives tick for tick", same);
        ok("on (b) too, and its added cells' spikes are that ear's counts from (a)'s size on", sameB && eq(Array.from(earB.st.counts.subarray(MA.n)), RB.counts));
    }
    ok("a courtship needs a read-out", throws(() => K.runCourtship(null, { seed: LIVES[0] }), /read-out/));
    const short = K.runCourtship(MA, { seed: LIVES[1], lifSeed: LIF_SEEDS[1], S, ticks: 50, trace: true });
    ok("ticks is the ear's length too: a 50-tick courtship runs 50 ticks", short.ticks === 50 && short.trace.e.length === 50);
}

// ---- 6. the rows, the claims, the score ----------------------------------------------------------------------------------------------------------------------------------------------------------
sec("6. rowsOf at each bound, the claims, the Brier score");
const zg = () => Object.fromEntries(SG.SONG.recorded.map((g) => [g, { L: 0, R: 0, none: 0 }]));
const fact = ({ inFront = 5000, sung = 4000, late = 0.018, relay = 10, gfA = 5, gfB = 0, sad = 1, pc1 = 0, same = true } = {}) => {
    const gA = zg(), gB = zg(); gA.gf.L = gfA; gB.gf.L = gfB; gB.pc1.L = pc1; gB.relay.L = relay;
    const way = (g, rel) => ({ scores: { inFront, scored: 5800, sungScored: sung }, her: { lateSum: late * 1000, late: 1000 }, relay: { ticks: rel }, groups: g });
    return { a: way(gA, relay), b: { ...way(gB, relay), sad109: sad }, samePath: same };
};
const many = (k, f) => Array.from({ length: 100 }, (_, i) => fact(i < k ? f : {}));
const R0 = K.rowsOf({ net: true, chaseSame: true, courtships: many(0, {}) });
ok("a made-up set where every row holds", K.ROWS.every((r) => R0.rows[r] === true), JSON.stringify(R0.rows));
ok("NET and CHASE-SAME are the reader's results, true only if true", K.rowsOf({ net: 1, chaseSame: true, courtships: many(0, {}) }).rows.NET === false && K.rowsOf({ net: true, chaseSame: "yes", courtships: many(0, {}) }).rows["CHASE-SAME"] === false);
const follow = (x) => K.rowsOf({ net: true, chaseSame: true, courtships: Array.from({ length: 100 }, () => fact({ inFront: x })) });
ok("FOLLOW: pooled in front over scored, holds at 0.85 (4930 of 5800), misses at 4929", follow(4930).rows.FOLLOW === true && follow(4929).rows.FOLLOW === false && follow(4930).counts.follow === 0.85);
const pooled = K.rowsOf({ net: true, chaseSame: true, courtships: [...Array.from({ length: 50 }, () => fact({ inFront: 5800 })), ...Array.from({ length: 50 }, () => fact({ inFront: 4060 }))] });
ok("FOLLOW pools the ticks over the 100 (5800 and 4060 halves: 0.85)", pooled.rows.FOLLOW === true && pooled.counts.inFront === 50 * 5800 + 50 * 4060);
ok("HEARD: the relay spiked on 95 holds, on 94 misses", K.rowsOf({ net: true, chaseSame: true, courtships: many(5, { relay: 0 }) }).rows.HEARD === true && K.rowsOf({ net: true, chaseSame: true, courtships: many(6, { relay: 0 }) }).rows.HEARD === false);
const slows = (x) => K.rowsOf({ net: true, chaseSame: true, courtships: Array.from({ length: 100 }, () => fact({ late: x })) }).rows.SLOWS;
ok("SLOWS: her pooled late step at 0.019 holds, above it misses", slows(0.019) === true && slows(0.0190001) === false && slows(0.01) === true);
ok("STAYS: neither GF spiked on 95 holds, on 94 misses (b's GFs)", K.rowsOf({ net: true, chaseSame: true, courtships: many(5, { gfB: 1 }) }).rows.STAYS === true && K.rowsOf({ net: true, chaseSame: true, courtships: many(6, { gfB: 1 }) }).rows.STAYS === false);
ok("SINGS: sung on half the scored ticks holds (2900 of 5800), 2899 misses", K.rowsOf({ net: true, chaseSame: true, courtships: Array.from({ length: 100 }, () => fact({ sung: 2900 })) }).rows.SINGS === true
    && K.rowsOf({ net: true, chaseSame: true, courtships: Array.from({ length: 100 }, () => fact({ sung: 2899 })) }).rows.SINGS === false);
ok("GF-12A: a GF spiked on (a) on 95 holds, on 94 misses", K.rowsOf({ net: true, chaseSame: true, courtships: many(5, { gfA: 0 }) }).rows["GF-12A"] === true && K.rowsOf({ net: true, chaseSame: true, courtships: many(6, { gfA: 0 }) }).rows["GF-12A"] === false);
ok("TWO-LESS: (b)'s summed GF spikes fewer than (a)'s; equal misses", K.rowsOf({ net: true, chaseSame: true, courtships: Array.from({ length: 100 }, () => fact({ gfA: 3, gfB: 3 })) }).rows["TWO-LESS"] === false
    && K.rowsOf({ net: true, chaseSame: true, courtships: [...Array.from({ length: 99 }, () => fact({ gfA: 3, gfB: 3 })), fact({ gfA: 4, gfB: 3 })] }).rows["TWO-LESS"] === true);
{
    const sides = (a, b) => { const c = many(0, {}); for (const x of c) { x.a.groups.gf = { L: 0, R: 0, none: 0, ...a }; x.b.groups.gf = { L: 0, R: 0, none: 0, ...b }; } return K.rowsOf({ net: true, chaseSame: true, courtships: c }); };
    ok("the GF's spikes are both sides' and none's: (a)'s on R, or with no side, outnumber (b)'s on L", sides({ R: 3 }, { L: 2 }).rows["TWO-LESS"] === true && sides({ none: 3 }, { L: 2 }).rows["TWO-LESS"] === true
        && sides({ R: 3 }, { R: 3 }).rows["TWO-LESS"] === false && sides({ L: 1 }, { none: 1 }).rows.STAYS === false);
    const c = many(0, {}); for (const x of c.slice(0, 6)) x.b.groups.pc1.none = 1;
    ok("a pC1 spike with no side counts", K.rowsOf({ net: true, chaseSame: true, courtships: c }).rows["PC1-QUIET"] === false);
    const h = many(0, {}); for (const x of h) x.a.relay.ticks = 0;
    ok("HEARD reads (b)'s relay: (a)'s silent leaves it", K.rowsOf({ net: true, chaseSame: true, courtships: h }).rows.HEARD === true);
}
ok("SAME-PATH counts a courtship only if its path is the same (true), not merely not different", K.rowsOf({ net: true, chaseSame: true, courtships: many(1, { same: null }) }).rows["SAME-PATH"] === false);
ok("SAME-PATH: on all 100; one courtship apart misses", K.rowsOf({ net: true, chaseSame: true, courtships: many(1, { same: false }) }).rows["SAME-PATH"] === false && K.rowsOf({ net: true, chaseSame: true, courtships: [] }).rows["SAME-PATH"] === false);
ok("SAD109: spiked on 95 holds, on 94 misses", K.rowsOf({ net: true, chaseSame: true, courtships: many(5, { sad: 0 }) }).rows.SAD109 === true && K.rowsOf({ net: true, chaseSame: true, courtships: many(6, { sad: 0 }) }).rows.SAD109 === false);
ok("PC1-QUIET: no pC1 spike on 95 holds, on 94 misses", K.rowsOf({ net: true, chaseSame: true, courtships: many(5, { pc1: 2 }) }).rows["PC1-QUIET"] === true && K.rowsOf({ net: true, chaseSame: true, courtships: many(6, { pc1: 2 }) }).rows["PC1-QUIET"] === false);
{
    const all = Object.fromEntries(K.ROWS.map((r) => [r, true]));
    ok("the claims: COURTED by FOLLOW, HEARD and SLOWS; UNDISTURBED by STAYS", K.claimsOf(all).COURTED === "SUPPORTED" && K.claimsOf(all).UNDISTURBED === "SUPPORTED" && K.claimsOf({ ...all, SLOWS: false }).COURTED === "NOT SUPPORTED"
        && K.claimsOf({ ...all, HEARD: false }).COURTED === "NOT SUPPORTED" && K.claimsOf({ ...all, FOLLOW: false }).COURTED === "NOT SUPPORTED" && K.claimsOf({ ...all, STAYS: false }).UNDISTURBED === "NOT SUPPORTED"
        && K.claimsOf({ ...all, SINGS: false, "SAME-PATH": false }).COURTED === "SUPPORTED");
    ok("NET or CHASE-SAME missed: nothing is weighed", K.claimsOf({ ...all, NET: false }).weighed === false && K.claimsOf({ ...all, "CHASE-SAME": false }).COURTED === "NOT WEIGHED");
    const b = K.brierOf(all, K.claimsOf(all)), want = (0.03 ** 2 + 0.05 ** 2 + 0.25 ** 2 + 0.08 ** 2 + 0.40 ** 2 + 0.90 ** 2 + 0.10 ** 2 + 0.05 ** 2 + 0.15 ** 2 + 0.10 ** 2 + 0.35 ** 2 + 0.10 ** 2 + 0.55 ** 2) / 13;
    ok("the Brier score: 13 terms, all came: worked here", b.terms === 13 && Math.abs(b.score - want) < 1e-12 && Object.keys(b.each).join() === [...K.ROWS, "COURTED"].join(), b.score.toFixed(6));
    const bn = K.brierOf({ ...all, NET: false }, K.claimsOf({ ...all, NET: false }));
    ok("an integrity row missed: NET and CHASE-SAME alone", bn.terms === 2 && Math.abs(bn.score - (0.97 ** 2 + 0.05 ** 2) / 2) < 1e-12);
    const bs = K.brierOf({ ...all, STAYS: false }, K.claimsOf({ ...all, STAYS: false })), bf = K.brierOf({ ...all, FOLLOW: false }, K.claimsOf({ ...all, FOLLOW: false }));
    ok("COURTED's term is COURTED's own verdict, when the two claims differ", Math.abs(bs.each.COURTED - 0.55 ** 2) < 1e-12 && Math.abs(bs.each.STAYS - 0.10 ** 2) < 1e-12 && Math.abs(bf.each.COURTED - 0.45 ** 2) < 1e-12
        && Math.abs(bf.each.FOLLOW - 0.75 ** 2) < 1e-12);
    const none = Object.fromEntries(K.ROWS.map((r) => [r, r === "NET" || r === "CHASE-SAME"])), bz = K.brierOf(none, K.claimsOf(none));
    ok("nothing else came: each term the forecast squared", bz.terms === 13 && Math.abs(bz.each.STAYS - 0.01) < 1e-12 && Math.abs(bz.each.COURTED - 0.45 ** 2) < 1e-12 && Math.abs(bz.each.FOLLOW - 0.75 ** 2) < 1e-12);
}

// ---- 7. the runner's pure parts --------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("7. the runner's pure parts");
ok("argsOf: --out with exactly one of --registered and --tryout", RUN.argsOf(["--out", "x.json", "--registered"]).ok && RUN.argsOf(["--out", "x.json", "--tryout"]).tryout === true && RUN.argsOf(["--out", "x.json", "--registered", "--workers", "3"]).workers === 3);
ok("argsOf refuses: no --out, both, neither, a flag for the out, bad workers, an unknown flag", !RUN.argsOf(["--registered"]).ok && !RUN.argsOf(["--out", "x", "--registered", "--tryout"]).ok && !RUN.argsOf(["--out", "x"]).ok
    && !RUN.argsOf(["--out", "--registered"]).ok && !RUN.argsOf(["--out", "x", "--tryout", "--workers", "0"]).ok && !RUN.argsOf(["--out", "x", "--tryout", "--workers", "1.5"]).ok && !RUN.argsOf(["--out", "x", "--tryout", "--fast"]).ok);
{
    const J = RUN.jobsOf(false), T = RUN.jobsOf(true);
    ok("the registered jobs: 100 courtships on DAY_CHASE.lives, their LIF seeds, 0 and 1 in full", J.length === 100 && J.every((j, k) => j.kind === "court" && j.k === k && j.seed === D.lives[k] && j.lifSeed === 1600000001 + 7919 * k && j.full === (k < 2)));
    ok("the try-out jobs: 20 on DAY_CHASE.tryout, seeds 1700000001 + 7919 k, 0 and 1 in full", T.length === 20 && T.every((j, k) => j.seed === D.tryout[k] && j.lifSeed === 1700000001 + 7919 * k && j.full === (k < 2)));
    ok("assemble: in the jobs' order; a doubled, a missing or an extra result throws", eq(RUN.assemble(J.slice(0, 3), [{ k: 2 }, { k: 0 }, { k: 1 }]).map((r) => r.k), [0, 1, 2]) && throws(() => RUN.assemble(J.slice(0, 2), [{ k: 0 }, { k: 0 }]), /twice/)
        && throws(() => RUN.assemble(J.slice(0, 2), [{ k: 0 }]), /missing/) && throws(() => RUN.assemble(J.slice(0, 2), [{ k: 0 }, { k: 1 }, { k: 5 }]), /no job/));
    ok("the modules: the court, song, LIF, chase modules, the chase's data and stream, the runner and the three circuit files", eq(RUN.MODULES, ["brain/flyDayCourt.mjs", "brain/flyDaySong.mjs", "brain/lifShiuWgsl.mjs", "brain/flyDayChase.mjs",
        "brain/lc10Topology.mjs", "brain/lc10Synapses.mjs", "brain/lc10Places.mjs", "brain/rl/odorEnv.mjs", "tools/flyDayCourtRun.mjs", "vendor/male-cns/ear-circuit.json", "vendor/male-cns/gf-two-step.json", "vendor/male-cns/jo-outputs.json"]));
}
const TXT = { a: JSON.stringify(W.ear), twoStep: JSON.stringify(W.two), joOut: JSON.stringify(W.jo) }, SH = Object.fromEntries(Object.entries(TXT).map(([k, v]) => [k, sha(v)]));
const FILES = { a: { file: "made/ear.json", sha256: SH.a }, twoStep: { file: "made/two.json", sha256: SH.twoStep }, joOut: { file: "made/jo.json", sha256: SH.joOut } };
const READ = (rel) => Buffer.from(rel === "made/ear.json" ? TXT.a : rel === "made/two.json" ? TXT.twoStep : rel === "made/jo.json" ? TXT.joOut : "?");
const MK = RUN.kitOf(READ, FILES);
ok("kitOf: both models, the added bodies and counts, fly:medial's read-out, the files' sha256s", MK.a.n === 29 && MK.b.n === 32 && eq(MK.added, [900, 901, 905]) && MK.counts.edges === 49 && MK.S === S && eq(MK.shas, SH));
ok("headOf records the try-out flag it is given", RUN.headOf(MK, true, {}).tryout === true && RUN.headOf(MK, false, {}).tryout === false);
ok("fileText refuses a file whose sha256 is not the one wanted, naming it", throws(() => RUN.fileText({ file: "made/ear.json", sha256: SH.twoStep }, READ), /made\/ear.json is not 25.2's/));
{
    const w = RUN.wayOf(RA, false), wf = RUN.wayOf(RA, true);
    ok("wayOf: the record without the ticks, with the relay's count and sha256 and the path's sha256s", w.trace === undefined && w.relay.ticks === RA.relay.ticks && w.relay.sha256 === sha(JSON.stringify(RA.relay.list))
        && w.c1Sha800 === sha(JSON.stringify(Object.fromEntries(C.TRACE_FIELDS.map((f) => [f, RA.trace[f].slice(0, 800)])))) && w.pathSha === sha(JSON.stringify(Object.fromEntries([...C.TRACE_FIELDS, "ph", "v"].map((f) => [f, RA.trace[f]]))))
        && wf.trace === RA.trace && w.ticks === 6000);
    ok("chaseSha is stage 4a's chase's 800 ticks, as columns", RUN.chaseSha(LIVES[0], S) === sha(JSON.stringify(C.columnsOf(C.runChase(LIVES[0], S, { delay: 3, trace: true }).trace))) && RUN.chaseSha(LIVES[0], S) === RUN.c1Sha(RO.trace));
    ok("the path's sha256 changes with her step: (a) and the song-off way differ", RUN.pathSha(RA.trace) !== RUN.pathSha(RO.trace) && RUN.c1Sha(RA.trace) !== RUN.c1Sha(RO.trace));
}

// ---- 8. the reader, end to end ------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("8. the reader on a record the runner's own functions make from the made-up world");
const WANT = { shas: SH, counts: { a: { cells: 29, edges: 27 }, b: { cells: 32, edges: 49 }, added: 3 }, lives: LIVES, lifSeeds: LIF_SEEDS };
const job = (k) => ({ kind: "court", k, seed: LIVES[k], lifSeed: LIF_SEEDS[k], full: X.full.includes(k) });
const real = [0, 1, 2].map((k) => RUN.runCourtJob(job(k), MK));
const courtships = LIVES.map((seed, k) => {
    if (k < 3) return real[k];
    const off = K.runCourtship(null, { seed, S, trace: true });
    return { kind: "court", k, seed, lifSeed: LIF_SEEDS[k], full: false, off: { ...RUN.wayOf(off, false), chase4aSha800: RUN.chaseSha(seed, S) }, a: clone(real[2].a), b: clone(real[2].b) };
});
ok("runCourtJob: its three ways are runCourtship's on (a), (b) and without the song, at the job's seeds, as wayOf records them", eq(real[0].a, RUN.wayOf(RA, true)) && eq(real[0].b, RUN.wayOf(RB, true))
    && eq(real[0].off, { ...RUN.wayOf(RO, true), chase4aSha800: RUN.chaseSha(LIVES[0], S) }) && real[0].k === 0 && real[0].seed === LIVES[0] && real[0].lifSeed === LIF_SEEDS[0] && real[0].full === true && real[2].full === false);
ok("the reader's own WANT: 25.2's files, 25.1's counts, the 100 lives and their LIF seeds", eq(AGG.WANT.shas, { a: X.circuits.a.sha256, twoStep: X.circuits.twoStep.sha256, joOut: X.circuits.joOut.sha256 }) && eq(AGG.WANT.counts, X.counts)
    && eq(AGG.WANT.lives, D.lives.slice(0, 100)) && eq(AGG.WANT.lifSeeds, Array.from({ length: 100 }, (_, k) => 1600000001 + 7919 * k)));
const REC = { ...RUN.headOf(MK, false, Object.fromEntries(RUN.MODULES.map((m) => [m, "0".repeat(64)]))), courtships, workers: 1, machine: {}, seconds: 0 };
const REC_TEXT = JSON.stringify(REC), fresh = () => JSON.parse(REC_TEXT);
const R1 = AGG.readOf(fresh(), TXT, WANT);
ok("the made-up record is whole, and read", R1.ok === true, R1.ok ? "" : R1.lines.join(" | ").slice(0, 300));
ok("NET holds on it: the reader's own count, (a) 29 cells and 27 edges, (b) 32 and 49, 3 added", R1.rows.NET === true && eq(R1.net.a, { cells: 29, edges: 27 }) && eq(R1.net.b, { cells: 32, edges: 49 }) && R1.net.added === 3, R1.net.miss.join("; "));
ok("CHASE-SAME holds on it: 100 of 100", R1.rows["CHASE-SAME"] === true && R1.chaseSame.same === 100, R1.chaseSame.miss.slice(0, 2).join("; "));
ok("the reader's networks are circuitBOf's and modelOf's, edge for edge (its own code)", eq(AGG.netsOf(W.ear, W.two, W.jo).b, { n: 32, E: 49, ids: MK.b.ids, pre: Array.from(MK.b.pre), post: Array.from(MK.b.post), cnt: Array.from(MK.b.cnt) }));
ok("the rows on it are rowsOf on its courtships, and the claims and score follow", eq(R1.rows, K.rowsOf({ net: true, chaseSame: true, courtships: AGG.factsOf(fresh(), W.two).courtships }).rows) && R1.brier.terms === 13 && R1.rows["SAME-PATH"] === true);
ok("SAD109's facts: the spikes of the added cells of type SAD109 (one, 900)", eq(AGG.addedOfType([900, 901, 905], W.two, "SAD109"), [0]) && AGG.factsOf(fresh(), W.two).courtships[0].b.sad109 === real[0].b.counts[0] && AGG.factsOf(fresh(), W.two).sad109Cells === 1);
const line = (R, start) => R.lines.find((l) => l.startsWith(start)) || "";
ok("its lines: every row's verdict, the claims and the score", K.ROWS.every((r) => R1.lines.some((l) => l.startsWith(`  ${r}${r === "NET" || r === "CHASE-SAME" ? " (integrity)" : ""}: ${R1.rows[r] ? "HOLDS" : "MISSES"}.`)))
    && line(R1, "  THE CLAIMS: ").includes(`COURTED ${R1.claims.COURTED}; UNDISTURBED ${R1.claims.UNDISTURBED}`) && line(R1, "  THE BRIER SCORE: ").startsWith(`  THE BRIER SCORE: ${R1.brier.score.toFixed(4)} over 13 terms`));
ok("its FOLLOW line: in front on the pooled ticks of (b)", line(R1, "  FOLLOW: ").includes(`On (b) he was in front on ${R1.counts.inFront} of 580000 scored ticks`));
ok("its reported lines: both circuits, the added types, without the song, courtships 0 and 1 by the window", R1.lines.includes("  circuit (a):") && R1.lines.includes("  circuit (b):")
    && R1.lines.some((l) => l.startsWith("    the 20 most active added types (spikes over the 100; cells): SAD109 ")) && R1.lines.some((l) => l.startsWith("  without the song: his in-front share "))
    && R1.lines.filter((l) => /^  courtship [01], /.test(l)).length === 6);
const readWith = (f, txt = TXT, want = WANT) => { const r = fresh(); f(r); return AGG.readOf(r, txt, want); };
// NET's faults
ok("NET misses: an edge of (b) with its sign flipped", readWith((r) => { r.nets.b.cnt[45] = -r.nets.b.cnt[45]; }).rows.NET === false);
ok("NET misses: (b)'s edges in another order", readWith((r) => { const e = r.nets.b; [e.pre[43], e.pre[44]] = [e.pre[44], e.pre[43]]; [e.post[43], e.post[44]] = [e.post[44], e.post[43]]; [e.cnt[43], e.cnt[44]] = [e.cnt[44], e.cnt[43]]; }).rows.NET === false);
ok("NET misses: (a)'s network a cell short", readWith((r) => { r.nets.a.ids.pop(); r.nets.a.n--; }).rows.NET === false);
ok("NET misses: the added bodies not (b)'s", readWith((r) => { r.added = [900, 905, 901]; }).rows.NET === false);
ok("NET misses: a file whose sha256 is not the one wanted", AGG.readOf(fresh(), TXT, { ...WANT, shas: { ...SH, joOut: "0".repeat(64) } }).rows.NET === false);
ok("NET misses: the run's file not the one read", readWith((r) => { r.circuits.twoStep.sha256 = "f".repeat(64); }).rows.NET === false);
ok("NET misses: (b)'s edges from another cell (the pre column alone changed)", readWith((r) => { r.nets.b.pre[45] += 1; }).rows.NET === false);
ok("NET misses: (a)'s edges not the count wanted", AGG.readOf(fresh(), TXT, { ...WANT, counts: { ...WANT.counts, a: { cells: 29, edges: 26 } } }).rows.NET === false);
ok("its NET line says MISSES when NET misses", line(readWith((r) => { r.nets.b.cnt[45] = -r.nets.b.cnt[45]; }), "  NET (integrity): ").startsWith("  NET (integrity): MISSES."));
ok("NET misses: counts other than 25.1's", AGG.readOf(fresh(), TXT, { ...WANT, counts: { ...WANT.counts, added: 4 } }).rows.NET === false && AGG.readOf(fresh(), TXT, { ...WANT, counts: { ...WANT.counts, b: { cells: 32, edges: 48 } } }).rows.NET === false);
ok("NET misses: a made-up file changed and its want with it (the run's network is then not the file's)", (() => { const w2 = clone(W.two); w2.rows[2][2] = 61; const t2 = { ...TXT, twoStep: JSON.stringify(w2) }; return AGG.readOf(fresh(), t2, { ...WANT, shas: { ...SH, twoStep: sha(t2.twoStep) } }).rows.NET === false; })());
// CHASE-SAME's faults
ok("CHASE-SAME misses: one courtship's song-off path not stage 4a's chase", readWith((r) => { r.courtships[40].off.c1Sha800 = "a".repeat(64); }).rows["CHASE-SAME"] === false);
ok("CHASE-SAME misses: the run's own sha256 of stage 4a's chase not the reader's", readWith((r) => { r.courtships[41].off.chase4aSha800 = r.courtships[40].off.chase4aSha800; }).rows["CHASE-SAME"] === false);
ok("CHASE-SAME misses: her step not 0.02 cm on a tick", readWith((r) => { r.courtships[42].off.her.stepsOff = 1; }).rows["CHASE-SAME"] === false);
ok("CHASE-SAME misses: a full courtship's tick not stage 4a's, or its step not 0.02", readWith((r) => { r.courtships[0].off.trace.x[500] += 1e-12; }).rows["CHASE-SAME"] === false
    && readWith((r) => { r.courtships[1].off.trace.v[5999] = 0.019; }).rows["CHASE-SAME"] === false);
ok("an integrity miss weighs nothing: the claims NOT WEIGHED, the score over 2", (() => { const r = readWith((x) => { x.courtships[40].off.c1Sha800 = "a".repeat(64); }); return r.claims.COURTED === "NOT WEIGHED" && r.brier.terms === 2; })());
// the file's refusals
const refused = (f, re) => { const r = readWith(f); return r.ok === false && r.lines.some((l) => l.startsWith("  REFUSED: ") && re.test(l)) && r.lines.includes("  Nothing is weighed."); };
ok("refused: a try-out file", refused((r) => { r.tryout = true; }, /TRYOUT/));
ok("refused: another stage's file, or another registration", refused((r) => { r.round = "fly-day-stage12b"; }, /not stage 13a's/) && refused((r) => { r.registration.registeredAt = "3ee2b6e0b"; }, /registration/));
ok("refused: a courtship missing, out of order, on another life or seed, or full where it is not", refused((r) => { r.courtships.pop(); }, /99 courtships/) && refused((r) => { [r.courtships[5], r.courtships[6]] = [r.courtships[6], r.courtships[5]]; }, /first wrong is 5/)
    && refused((r) => { r.courtships[7].seed = LIVES[8]; }, /first wrong is 7/) && refused((r) => { r.courtships[8].lifSeed++; }, /first wrong is 8/) && refused((r) => { r.courtships[9].full = true; }, /first wrong is 9/));
ok("refused: a courtship marked kept in full where it is not, even carrying ticks", refused((r) => { const c = r.courtships[9]; c.full = true; for (const w of K.WAYS) c[w].trace = r.courtships[0][w].trace; }, /first wrong is 9/));
ok("refused: a way not 6000 ticks, without its windows, with its relay count not its heard", refused((r) => { r.courtships[10].a.ticks = 5999; }, /a: not 6000 ticks/) && refused((r) => { r.courtships[11].b.windows.pop(); }, /b: the 10 s windows/)
    && refused((r) => { r.courtships[12].a.relay.ticks++; }, /a: the relay's ticks/));
ok("refused: a first spike where its group has none, or none where it has", refused((r) => { r.courtships[13].a.first.pc1.L = { tick: 1, step: 100, r: 1, eh: 0, sings: true }; }, /a: the groups' spikes/)
    && refused((r) => { r.courtships[14].b.first.relay.L = null; }, /b: the groups' spikes/));
ok("refused: the added cells' spikes the wrong length, or on (a)", refused((r) => { r.courtships[15].b.counts.pop(); }, /b: the added cells' spikes/) && refused((r) => { r.courtships[16].a.counts = [0, 0, 0]; }, /a: the added cells' spikes/));
ok("refused: the song-off way with a model's facts, or without stage 4a's sha256", refused((r) => { r.courtships[17].off.groups = zg(); }, /off: a model's facts/) && refused((r) => { delete r.courtships[18].off.chase4aSha800; }, /off: stage 4a's sha256/));
ok("refused: ticks in a courtship not kept in full, or a full one without them", refused((r) => { r.courtships[19].a.trace = r.courtships[0].a.trace; }, /not kept in full/) && refused((r) => { delete r.courtships[0].b.trace; }, /b: the ticks of a courtship kept in full/));
ok("refused: a first spike on the none side where that side has none", refused((r) => { r.courtships[24].a.first.relay.none = { tick: 1, step: 100, r: 1, eh: 0, sings: true }; }, /a: the groups' spikes/));
ok("refused: scores not over the 5800 scored ticks, or a first tick not whole", refused((r) => { r.courtships[25].b.scores.scored = 5799; }, /b: the scores/) && refused((r) => { r.courtships[26].a.scores.first = 0.5; }, /a: the scores/));
ok("refused: a window not 1000 ticks", refused((r) => { r.courtships[27].a.windows[2].ticks = 999; }, /a: the 10 s windows/));
ok("refused: the song-off way with a first spike recorded", refused((r) => { r.courtships[28].off.first = {}; }, /off: a model's facts/));
ok("refused: a first spike whose step is not in its tick", refused((r) => { r.courtships[29].a.first.relay.L.step += 100; }, /a: the groups' spikes/));
ok("refused: a way without its path's sha256", refused((r) => { delete r.courtships[30].b.pathSha; }, /b: the path's sha256s/));
ok("refused: a full courtship's ticks short of 6000", refused((r) => { r.courtships[0].a.trace.e.pop(); }, /a: the ticks of a courtship kept in full/));
ok("refused: circuit (b)'s added bodies not whole numbers", refused((r) => { r.added = ["900", 901, 905]; }, /added bodies/));
ok("refused: a courtship numbered other than its place", refused((r) => { r.courtships[31].k = 32; }, /first wrong is 31/));
ok("refused: H not heard over 6000, or her late ticks not 1000", refused((r) => { r.courtships[20].a.her.H += 1e-9; }, /a: her steps/) && refused((r) => { r.courtships[21].b.her.late = 999; }, /b: her steps/));
ok("refused: the modules or the networks not recorded", refused((r) => { delete r.modules["brain/flyDayCourt.mjs"]; }, /modules/) && refused((r) => { r.nets.b.cnt.pop(); }, /networks whole/));
ok("refused: equal relay ticks on (a) and (b) but not the same path (a broken run)", (() => { const r = readWith((x) => { x.courtships[22].b.pathSha = "c".repeat(64); }); return r.ok === false && r.lines.some((l) => /courtships 22 have the same relay ticks/.test(l)); })());
// the rows' facts
ok("SAME-PATH misses when one courtship's relay ticks differ on (b)", (() => { const r = readWith((x) => { x.courtships[23].b.relay.sha256 = "d".repeat(64); x.courtships[23].b.pathSha = "e".repeat(64); }); return r.ok && r.rows["SAME-PATH"] === false && r.counts.samePath === 99; })());
ok("SAD109's count is by type: with the made-up 900 renamed, no SAD109 cell spikes", (() => { const w2 = clone(W.two); w2.inputs.find((x) => x.bodyId === 900).type = "SAD110"; const t2 = { ...TXT, twoStep: JSON.stringify(w2) }; const r = AGG.readOf(fresh(), t2, WANT); return r.counts.sad109 === 0 && r.rows.SAD109 === false; })());
ok("the rows read (b) where they should: STAYS from (b)'s GF, GF-12A from (a)'s", (() => { const r = readWith((x) => { for (const c of x.courtships) { c.b.groups.gf = { L: 0, R: 0, none: 0 }; c.b.first.gf = { L: null, R: null, none: null }; } }); return r.rows.STAYS === true && r.rows["GF-12A"] === R1.rows["GF-12A"] && r.counts.gfB === 0; })());
ok("its claims line names each claim's own verdict (here COURTED NOT SUPPORTED, UNDISTURBED SUPPORTED)", (() => { const r = readWith((x) => { for (const c of x.courtships) { c.b.groups.gf = { L: 0, R: 0, none: 0 }; c.b.first.gf = { L: null, R: null, none: null }; c.b.scores.inFront = 0; } });
    return r.ok && r.claims.COURTED === "NOT SUPPORTED" && r.claims.UNDISTURBED === "SUPPORTED" && line(r, "  THE CLAIMS: ") === "  THE CLAIMS: COURTED NOT SUPPORTED; UNDISTURBED SUPPORTED"; })());
ok("FOLLOW and SLOWS read (b): (a)'s scores changed leave them", (() => { const r = readWith((x) => { for (const c of x.courtships) { c.a.scores.inFront = 0; c.a.her.lateSum = 1000; } }); return r.counts.follow === R1.counts.follow && r.counts.slows === R1.counts.slows; })());
ok("modulesChanged names a module whose file differs from the run's sha256", eq(AGG.modulesChanged({ modules: Object.fromEntries(RUN.MODULES.map((m) => [m, "0".repeat(64)])) }, () => Buffer.from("x")), RUN.MODULES)
    && AGG.modulesChanged({ modules: Object.fromEntries(RUN.MODULES.map((m) => [m, sha("x")])) }, () => Buffer.from("x")).length === 0);

finish();
