// WebGLEngine/tools/ship/flyDayWhole-selfcheck.mjs -- UNNUMBERED. The PURE gate of A Day in the Life, stage 4b (brain/FLY_DAY_DEMO_WIP.md section 12): brain/flyDayLesion.mjs, brain/flyDayWhole.mjs,
// brain/flyDayWholePage.mjs (its pure parts, in node), fly-day.html's day act (its text), the runner tools/flyDayWholeRun.mjs, the reader tools/flyDayStage4bAgg.mjs (scripted files) and
// tools/ship/flyDay.mjs --stage 4b (a scripted page). No browser: the page is tools/ship/flyDayRun-selfcheck.mjs's (sections 1f and 2e). EVERY DAY, CHASE AND FORAGE DAY RUN HERE IS ON A LIFE THAT IS NOT
// REGISTERED (each stage's try-out lives; the lesion try-outs 650000001 + 7919 k): nothing here runs a registered life. The reader's DAY row is checked on a scripted key file made of the committed
// stage-2, 3 and 4a key files' own records (read, not run). SABOTAGE LOG: tools/flyDayWholeSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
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
const bitEq = (a, b) => !!a && !!b && a.length === b.length && Array.from(a).every((x, i) => Object.is(x, b[i]));
const mulberry = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const L = await import("../../brain/flyDayLesion.mjs");
const Wh = await import("../../brain/flyDayWhole.mjs");
const WP = await import("../../brain/flyDayWholePage.mjs");
const C = await import("../../brain/flyDayChase.mjs");
const F = await import("../../brain/flyDayForage.mjs");
const W = await import("../../brain/flyDayCompass.mjs");
const FP = await import("../../brain/flyPortrait.mjs");
const PB = await import("../../fx/procBrush.mjs");
const LC = await import("../../brain/lc10Topology.mjs");
const SY = await import("../../brain/lc10Synapses.mjs");
const CF = await import("../../brain/rl/compassFly.mjs");
const HE = await import("../../brain/rl/homeEnv.mjs");
const RUN = await import("../flyDayWholeRun.mjs");
const AG = await import("../flyDayStage4bAgg.mjs");
const X = await import("./flyDay.mjs");
const { committedWeights, TRYOUT: TRY2 } = await import("../flyDayOrientRun.mjs");
const { committedKit } = await import("../flyDayForageRun.mjs");
const NOTE = fs.readFileSync(path.join(ENG, "brain/FLY_DAY_DEMO_WIP.md"), "utf8"), S12 = NOTE.slice(NOTE.indexOf("## 12. STAGE 4b REGISTRATION"));
const D = Wh.DAY_WHOLE, DL = L.DAY_LESION, TRY = RUN.TRYOUT, K = committedKit(), KIT = K.kit, WTS = committedWeights().weights["PLASTIC-1"];

sec("1. the registered constants (12.2 and 12.3) against the text");
{
    ok("the lesion lives 550000001 + 7919 k (200) and the try-outs 650000001 + 7919 k (20), apart from each other and from every stage's lives", DL.lives.length === 200 && DL.lives.every((s, k) => s === 550000001 + 7919 * k)
        && DL.tryout.length === 20 && DL.tryout.every((s, k) => s === 650000001 + 7919 * k) && !DL.lives.some((s) => DL.tryout.includes(s)) && !DL.lives.some((s) => C.DAY_CHASE.lives.includes(s) || F.DAY_FORAGE.lives.includes(s))
        && S12.includes("**The lesion rows' lives (new):** 550000001 + 7919k, k < 200, for the chase and forage both.") && S12.includes("**Try-outs (the gates only):** 650000001 + 7919k, k < 20."));
    ok("19 draws a class; the seeds 4100, 4200, 4300, 4400 (+ j) for the left eye, the right eye, FRONT and BACK, 4500 and 4600 (+ j) for PPL1 and PAM", DL.draws === 19 && eq(DL.drawSeeds, { "left eye": 4100, "right eye": 4200, FRONT: 4300, BACK: 4400, PPL1: 4500, PAM: 4600 })
        && S12.includes("Each class gets 19 draws: Fisher–Yates shuffles of the pool in ascending order, by mulberry(seed), taking the first n. The seeds are 4100 + j (left eye), 4200 + j (right eye), 4300 + j (FRONT) and 4400 + j (BACK), j = 1..19.")
        && S12.includes("19 draws each, by mulberry(4500 + j) for PPL1 and (4600 + j) for PAM."));
    ok("FRONT is place >= 2/3 and BACK place <= 1/3; the grid 720 (1,441 bearings)", DL.front === 2 / 3 && DL.back === 1 / 3 && DL.grid === 720 && S12.includes("FRONT, the 92 LC10a with place ≥ 2/3") && S12.includes("BACK, the 92 with place ≤ 1/3")
        && S12.includes("It is computed on the 1,441 bearings πk/720, k = −720..720, linear between them.") && S12.includes("S_les(e) = (odd(e) + raw_les(e) − raw(e)) / A"));
    ok("the chase lesions are run at fly:medial at 30 ms; forage at RECOV in the alternating order", eq(DL.chase, { wiring: "fly:medial", delay: 3 }) && eq(DL.forage, { arm: "RECOV", order: "alt" })
        && S12.includes("stage 4a's score, pooled over the lives, fly:medial at 30 ms") && S12.includes("**The cost** is RECOV's D in PRE (LEARN's measure: the mean over the 12 draws of D pooled over the lives)"));
    ok("the bounds: p 0.05, AOTU 0.2, DNA 0.2", eq(DL.bounds, { p: 0.05, aotu: 0.2, dna: 0.2 }) && S12.includes("With 19 draws the least p is 0.05.") && S12.includes("Predicted AOTU025's ≥ AOTU019's + 0.2") && S12.includes("Predicted IN FRONT < 0.2 for both"));
    ok("the day: 100 days, the acts in order, HOME_AT 1000, PLASTIC-1 on FAR, RECOV-9 alternating, a LOOM at 11 + (k mod 10) with the sky lead, fly:medial at 3 ticks, card days 0 and 1", D.days === 100
        && eq(D.acts, ["morning", "forage", "threat", "chase", "evening"]) && D.homeAt === 1000 && HE.HOME_AT === 1000 && eq(D.orient, { fly: "PLASTIC-1", draw: 1, arm: "far" }) && eq(D.forage, { fly: "RECOV-9", order: "alt" })
        && eq(D.threat, { kind: "loom", lead: "sky", seed0: 11, seeds: 10 }) && eq(D.chase, { wiring: "fly:medial", delay: 3 }) && eq(D.card, { days: [0, 1] })
        && S12.includes("PLASTIC draw 1 with its committed weights, the FAR landmarks, ticks 0 to 999 (up to homeEnv's HOME_AT)") && S12.includes("with RECOV draw 9 in the alternating order, the whole day (30 visits)")
        && S12.includes("A LOOM at seed 11 + (k mod 10), with stage 1b's sky lead-in (arm S), on the page's card chain.") && S12.includes("Stage 4a's life DAY_CHASE.lives[k], fly:medial at 30 ms.") && S12.includes("The orient life's ticks 1000 to 1499 (its homeward half)."));
    ok("day k's seeds: each stage's life k and the LOOM 11 + (k mod 10)", [0, 1, 9, 10, 57, 99].every((k) => eq(Wh.daySeeds(k), { orient: W.DAY_ORIENT.lives[k], forage: F.DAY_FORAGE.lives[k], threat: 11 + (k % 10), chase: C.DAY_CHASE.lives[k] }))
        && throws(() => Wh.daySeeds(100)) && throws(() => Wh.daySeeds(-1)) && throws(() => Wh.daySeeds(1.5)));
    const P = D.portrait;
    ok("the portrait: 720, the bands 0.08 to 0.46, 120 points a spoke, the swing 1.25 places, one swing every 9 points; the brushes ribbon, fur, sketchy, shaded, ribbon", P.size === 720 && P.inner === 0.08 && P.outer === 0.46 && P.points === 120
        && P.swing === 1.25 && P.wave === 9 && eq(P.brushes, { morning: "ribbon", forage: "fur", threat: "sketchy", chase: "shaded", evening: "ribbon" }) && new Set(Object.values(P.colours)).size === 5
        && S12.includes("The radius runs from 0.08 to 0.46 of the canvas in five equal bands: the morning innermost, the evening outermost.") && S12.includes("A spoke has at most 120 points: one every m ticks, m = ceil(ticks / 120).")
        && S12.includes("up to 1.25 places either side of the spoke at the act's largest activity, as the square root of the share, one swing every 9 points.") && S12.includes("ribbon for the morning and evening, fur for forage, sketchy for the threat, shaded for the chase."));
    ok("a point's time (the ribbon's speed) is flyPortrait's, 16 a point (not registered in 12.2: a build choice, copied)", P.tStep === 16 && fs.readFileSync(path.join(ENG, "brain/flyPortrait.mjs"), "utf8").includes("points.push({ x: c + r * Math.cos(ang), y: c + r * Math.sin(ang), t: t * 16 });"));
    ok("the brush options are flyPortrait's BRUSH_OPTS; the bump is exp(3(cos(angle_k - phi) - 1)) over the 46 compass neurons", eq(D.brushOpts, FP.BRUSH_OPTS) && CF.BUMP === 3 && CF.NE === 46 && S12.includes("B_k = exp(3(cos(angle_k − φ) − 1))"));
    ok("the registration's rows; the verdict rule as written", eq(Wh.REGISTRATION.rows, ["DAY", "CARD", "EYE", "PPL1", "REPLAY", "FRONT", "BACK", "AOTU", "DNA", "PAM", "PORTRAIT", "T"]) && Wh.REGISTRATION.section === 12 && D.section === 12 && DL.section === 12
        && S12.includes("- **SUPPORTED:** DAY, CARD, EYE and PPL1 hold.") && S12.includes("- **NOT SUPPORTED:** DAY holds, and CARD, EYE or PPL1 misses.") && S12.includes("- If DAY misses, nothing is weighed."));
}

sec("2. the chase with silenced cells (flyDayLesion), against stage 4a's fly:medial and the registered words written again");
{
    const S4 = C.wiringOf("fly:medial"), I = L.chaseLibOf([]), r = mulberry(91), G = DL.grid;
    const grid = Array.from({ length: 2 * G + 1 }, (_, k) => Math.PI * (k - G) / G), between = Array.from({ length: 3000 }, () => (r() * 2 - 1) * Math.PI);
    ok("nothing silenced is stage 4a's read-out bit for bit, on the 1,441 grid bearings and on 3,000 between them", [...grid, ...between].every((e) => Object.is(I.S(e), S4.S(e))) && I.amplitude === S4.amplitude && I.off.length === 0);
    const CL = L.CHASE_CLASSES, sz = Object.fromEntries(Object.entries(CL).map(([k, v]) => [k, v.length]));
    ok("the classes: the left eye 135, the right eye 140, FRONT 92, BACK 92, AOTU019 2, AOTU025 2, each DNa02 1", eq(sz, { "left eye": 135, "right eye": 140, FRONT: 92, BACK: 92, AOTU019: 2, AOTU025: 2, "DNa02 left": 1, "DNa02 right": 1 }), JSON.stringify(sz));
    const lc = [...CL["left eye"], ...CL["right eye"]].sort((a, b) => a - b);
    ok("the classes are the cells 12.1 names: AOTU019 275 and 276, AOTU025 277 and 278, DNa02 280 (left) and 279 (right); the eyes are the 275 LC10a; FRONT and BACK are LC10a by place, apart",
        eq(CL.AOTU019, [275, 276]) && eq(CL.AOTU025, [277, 278]) && eq(CL["DNa02 left"], [280]) && eq(CL["DNa02 right"], [279]) && eq(lc, Array.from({ length: 275 }, (_, i) => i)) && eq(L.LC10A_POOL, lc)
        && CL.FRONT.every((i) => C.CELLS.places[i] >= 2 / 3) && CL.BACK.every((i) => C.CELLS.places[i] <= 1 / 3) && eq(CL.FRONT, lc.filter((i) => C.CELLS.places[i] >= 2 / 3)) && eq(CL.BACK, lc.filter((i) => C.CELLS.places[i] <= 1 / 3))
        && !CL.FRONT.some((i) => CL.BACK.includes(i)) && eq(L.CHASE_MATCHED, ["left eye", "right eye", "FRONT", "BACK"]));
    // the circuit written again from 12.2's words: the matrix from the connectome's counts, a silenced cell 0 at the input and after each step
    const NN = C.CELLS.n, rows = Array.from({ length: NN }, () => new Map()), tot = new Float64Array(NN);
    LC.EDGES.forEach(([to, from], k) => { const c = SY.EDGE_COUNTS[k]; rows[to].set(from, (rows[to].get(from) || 0) + (SY.NEURON_NT[from] === "acetylcholine" ? 1 : -1) * c); tot[to] += c; });
    const again = (off, e) => {
        const dead = new Set(off), dl = C.CELLS.DNa02[0], dr = C.CELLS.DNa02[1], wl = Math.min(1, Math.max(0, 0.5 + e / (2 * C.OVERLAP))), wr = 1 - wl, p = 1 - Math.min(1, Math.abs(e) / Math.PI);
        let h = new Float64Array(NN);
        for (const i of C.CELLS.L) h[i] = wl > 0 ? wl * Math.exp(-((C.CELLS.places[i] - p) ** 2) / (2 * C.SIGMA * C.SIGMA)) : 0;
        for (const i of C.CELLS.R) h[i] = wr > 0 ? wr * Math.exp(-((C.CELLS.places[i] - p) ** 2) / (2 * C.SIGMA * C.SIGMA)) : 0;
        for (const i of dead) h[i] = 0;
        for (let s = 0; s < C.STEPS; s++) {
            const y = new Float64Array(NN);
            for (let i = 0; i < NN; i++) { if (dead.has(i)) continue; let a = h[i] + (i === dl || i === dr ? C.BASELINE : 0); for (const [j, v] of [...rows[i]].sort((x, z) => x[0] - z[0])) a += (v / tot[i]) * h[j]; y[i] = a > 0 ? a : 0; }
            h = y;
        }
        return h;
    };
    const offs = [CL["left eye"], CL.FRONT, CL.AOTU025, CL["DNa02 right"], [3, 140, 276]], es = [-2.6, -0.9, -0.2, -0.01, 0, 0.05, 0.3, 1.7, 3.0];
    const cmp = offs.flatMap((off) => { const c = L.chaseCircuitOf(off); return es.map((e) => bitEq(c.cells(e), again(off, e))); });
    ok("the silenced circuit is the registered words written again (the input zeroed, every step skipping the dead), bit for bit on 5 lesions x 9 bearings", cmp.every(Boolean), `${cmp.filter((x) => !x).length} differ`);
    const zero = offs.every((off) => { const c = L.chaseCircuitOf(off); return es.every((e) => { const h = c.cells(e); return off.every((i) => h[i] === 0); }); });
    ok("a silenced cell's activity is 0 after the steps; the circuit's raw is DNa02 right less left", zero && es.every((e) => { const c = L.chaseCircuitOf(CL.AOTU019), h = c.cells(e); return Object.is(c.raw(e), h[279] - h[280]); }));
    // the fixed read-out: S_les = (odd + raw_les - raw) / A on the grid, linear between, odd, raw and A the intact fly's
    const I0 = L.chaseCircuitOf([]), oddK = (k) => (I0.raw(Math.PI * k / G) - I0.raw(-Math.PI * k / G)) / 2;
    let A = 0; for (let k = 0; k <= G; k++) A = Math.max(A, Math.abs(oddK(k)));
    const fixed = [CL["left eye"], CL.AOTU025].every((off) => {
        const lib = L.chaseLibOf(off), c = L.chaseCircuitOf(off);
        const onGrid = [0, 1, 37, 359, 360, 361, 700, 719, 720].every((k) => { const e = Math.PI * k / G; return Object.is(lib.tp[k], oddK(k) + (c.raw(e) - I0.raw(e))) && Object.is(lib.tn[k], -oddK(k) + (c.raw(-e) - I0.raw(-e))); });
        const lin = [0.123, -0.123, 1.0, -2.2, 3.1].every((e) => { const x = Math.abs(e) / Math.PI * G, k = Math.floor(x), T = e < 0 ? lib.tn : lib.tp; return Object.is(lib.S(e), (T[k] + (T[k + 1] - T[k]) * (x - k)) / A); });
        return onGrid && lin && lib.amplitude === A;
    });
    ok("a lesion's read-out is the intact fly's stage, not re-calibrated: (odd + raw_les - raw) / A on the grid (both signs), linear between, A the intact peak", fixed);
    const le = L.chaseLibOf(CL["left eye"]);
    ok("the lesioned read-out is not made odd again (the left eye's: S(-0.5) is not -S(0.5)), and libs are memoised by the cell list", !Object.is(le.S(-0.5), -le.S(0.5)) && L.chaseLibOf([...CL["left eye"]].reverse()) === le);
    ok("a bad cell list is refused (not a cell, a cell twice)", throws(() => L.chaseLibOf([281])) && throws(() => L.chaseLibOf([-1])) && throws(() => L.chaseLibOf([1.5])) && throws(() => L.chaseLibOf([4, 4])));
}

sec("3. the forage teachers and the draws");
{
    const cir = KIT.circuit, fc = L.forageClassesOf(cir), pool = L.dopaminePool(cir);
    ok("nothing silenced is flyDayForage's teachers bit for bit", eq(L.teachLesioned(cir, []), KIT.teach) && L.teachLesioned(cir, []).every((t, m) => bitEq(t, KIT.teach[m])));
    ok("the classes: 16 PPL1 and 316 PAM of the 340 dopamine neurons (the families 1 and 2)", fc.PPL1.length === 16 && fc.PAM.length === 316 && pool.length === 340 && cir.nd === 340
        && fc.PPL1.every((d) => cir.fam[d] === 1) && fc.PAM.every((d) => cir.fam[d] === 2) && eq(pool, Array.from({ length: 340 }, (_, d) => d)));
    // written again: a silenced teacher leaves the numerators; each denominator stays the intact total of that output neuron's dopamine synapses
    const againT = (off) => {
        const dead = new Set(off), all = Array.from({ length: cir.nm }, () => [0, 0, 0]), live = Array.from({ length: cir.nm }, () => [0, 0, 0]);
        for (const [dd, m, k] of cir.dm) { all[m][cir.fam[dd]] += k; if (!dead.has(dd)) live[m][cir.fam[dd]] += k; }
        return all.map((t, m) => { const s = t[0] + t[1] + t[2]; return s ? [live[m][1] / s, live[m][2] / s] : [0, 0]; });
    };
    const sets = [fc.PPL1, fc.PAM, [0, 5, 77, 339], L.drawSet(pool, 16, 4501)];
    ok("silenced teachers are the registered words written again, bit for bit (PPL1, PAM, a few, a draw)", sets.every((off) => { const a = L.teachLesioned(cir, off), b = againT(off); return a.every((t, m) => bitEq(t, b[m])); }));
    const p1 = L.teachLesioned(cir, fc.PPL1), pa = L.teachLesioned(cir, fc.PAM);
    ok("with PPL1 silenced no output neuron has a PPL1 share left, and every PAM share is as before; the same the other way", p1.every((t, m) => t[0] === 0 && Object.is(t[1], KIT.teach[m][1])) && pa.every((t, m) => t[1] === 0 && Object.is(t[0], KIT.teach[m][0])));
    ok("a bad teacher list is refused", throws(() => L.teachLesioned(cir, [340])) && throws(() => L.teachLesioned(cir, [2, 2])) && throws(() => L.teachLesioned(cir, [0.5])));
    // the draws written again: Fisher-Yates over the pool as given, by mulberry(seed), the first n, ascending
    const fy = (p, k, seed) => { const r = mulberry(seed), a = Array.from(p); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, k).sort((x, y) => x - y); };
    const chaseDraws = L.CHASE_MATCHED.every((nm) => { const ds = L.drawsOf(nm, L.CHASE_CLASSES[nm], L.LC10A_POOL); return ds.length === 19 && ds.every((d, j) => eq(d, fy(L.LC10A_POOL, L.CHASE_CLASSES[nm].length, DL.drawSeeds[nm] + j + 1))); });
    const forDraws = ["PPL1", "PAM"].every((nm) => { const ds = L.drawsOf(nm, fc[nm], pool); return ds.length === 19 && ds.every((d, j) => eq(d, fy(pool, fc[nm].length, DL.drawSeeds[nm] + j + 1))); });
    ok("every class's 19 draws are the registered shuffles written again (seeds base + 1..19), each of the class's size, from its pool, all different", chaseDraws && forDraws
        && L.CHASE_MATCHED.every((nm) => new Set(L.drawsOf(nm, L.CHASE_CLASSES[nm], L.LC10A_POOL).map((d) => d.join(","))).size === 19));
    ok("drawSet refuses a size the pool cannot give; drawsOf refuses a class with no draws", throws(() => L.drawSet([1, 2, 3], 4, 1)) && throws(() => L.drawSet([1, 2, 3], 0, 1)) && throws(() => L.drawsOf("AOTU019", [275, 276], L.LC10A_POOL)));
    ok("p = (1 + draws costing at least as much) / (1 + draws): a tie counts, 19 cheaper draws read 0.05, 19 dearer read 1", L.pOf(0.5, Array(19).fill(0.1)) === 0.05 && L.pOf(0.5, Array(19).fill(0.9)) === 1
        && L.pOf(0.5, [0.5, ...Array(18).fill(0.1)]) === 0.1 && throws(() => L.pOf(0.5, [])) && throws(() => L.pOf(NaN, [0.1])));
}

sec("4. the day in node (flyDayWhole.dayInNode) on try-out lives, against each act's own module");
const TD = TRY.days[0], key0 = W.keyView(W.landmarksOf(new W.OrientLife().reset(TD.orient).marks, "far"));
const day0 = Wh.dayInNode(0, { weights: WTS, kit: KIT, record: true, seeds: TD, full: true });
{
    ok("the try-out day's lives are every stage's try-outs, and the LOOM seed 21 is not one of the registered 11..20", eq(TD, { orient: TRY2.lives[0], forage: F.DAY_FORAGE.tryout[0], threat: 21, chase: C.DAY_CHASE.tryout[0] })
        && TD.orient === 610000001 && TD.forage === 630000001 && TD.chase === 640000001 && !W.DAY_ORIENT.lives.includes(TD.orient) && !F.DAY_FORAGE.lives.includes(TD.forage) && !C.DAY_CHASE.lives.includes(TD.chase));
    const phis = [], o = W.runLife({ seed: TD.orient, fly: W.flyOf("PLASTIC-1", WTS), view: (P) => key0(P), told: false, onTick: (life, h) => phis.push(h.phi) });
    ok("the orient life, held at HOME_AT while the middle acts run, is the same life run alone (every field), and the record holds its heading every tick", eq(day0.orient, o)
        && bitEq(day0.record.morning.phi, phis.slice(0, 1000)) && bitEq(day0.record.evening.phi, phis.slice(1000)));
    const fd = F.runDay({ seed: TD.forage, fly: F.flyOf("RECOV-9", KIT), order: "alt", nk: KIT.circuit.nk });
    ok("the forage day is flyDayForage's day alone (RECOV-9, alternating): every visit, the return, the ticks", eq(day0.forage, fd));
    const cr = C.runChase(TD.chase, C.wiringOf("fly:medial").S, { delay: 3, trace: true }), { trace, ...scores } = cr;
    ok("the chase is flyDayChase's chase alone (fly:medial at 3 ticks): the scores and every tick", eq(day0.chase, scores) && eq(day0.chaseTrace, C.columnsOf(trace)));
    const ck = day0.clock;
    ok("the clock: the morning 0-999, forage from 1000, node's threat absent (0 ticks), the chase's 800, the evening's 500, each starting the tick after the last", Wh.clockOk(ck) && eq(ck.map((s) => s.act), D.acts)
        && ck[0].from === 0 && ck[0].to === 999 && ck[1].from === 1000 && ck[1].ticks === fd.ticks && ck[2].absent && ck[2].ticks === 0 && ck[2].from === 1000 + fd.ticks && ck[3].ticks === 800 && ck[3].from === ck[2].from && ck[4].ticks === 500 && ck[4].from === ck[3].to + 1);
    ok("the record: forage's 91 output neurons at each of the 30 decisions (on the visits' ticks), the chase's seen bearing every tick (none for the first 3), no threat", day0.record.forage.events.length === 30
        && day0.record.forage.events.every((e, i) => e.tick === fd.visits[i].tick && e.resp.length === 91) && day0.record.chase.seen.length === 800 && day0.record.chase.seen.slice(0, 3).every((x) => x === null)
        && day0.record.chase.seen.slice(3).every((x, t) => Object.is(x, trace[t + 3].seen)) && day0.record.threat === null);
    ok("the clock rule refuses a gap, a wrong order, a present act of 0 ticks marked absent wrongly", !Wh.clockOk(ck.map((s, i) => (i === 3 ? { ...s, from: s.from + 1, to: s.to + 1 } : s))) && !Wh.clockOk([ck[1], ck[0], ...ck.slice(2)])
        && !Wh.clockOk(ck.map((s, i) => (i === 1 ? { ...s, absent: true } : s))) && !Wh.clockOk(ck.slice(0, 4)));
    const les = { chase: L.CHASE_CLASSES["left eye"], forage: L.forageClassesOf(KIT.circuit).PPL1, gfCut: true }, TD1 = TRY.days[1];
    const d1 = Wh.dayInNode(1, { weights: WTS, kit: KIT, seeds: TD1, lesion: les, middleAt: 20 });
    const { trace: t1, ...c1 } = C.runChase(TD1.chase, L.chaseLibOf(les.chase).S, { delay: 3 }), f1 = F.runDay({ seed: TD1.forage, fly: F.flyOf("RECOV-9", { ...KIT, teach: L.teachLesioned(KIT.circuit, les.forage) }), order: "alt", nk: KIT.circuit.nk });
    const key1 = W.keyView(W.landmarksOf(new W.OrientLife().reset(TD1.orient).marks, "far")), o1 = W.runLife({ seed: TD1.orient, fly: W.flyOf("PLASTIC-1", WTS), view: (P) => key1(P), told: false });
    ok("a lesioned day (the left eye, PPL1, the Giant Fiber's output cut) is each act on the lesioned circuit; the orient life is untouched, also when the middle acts come at tick 20", eq(d1.chase, c1) && eq(d1.forage, f1) && eq(d1.orient, o1)
        && d1.clock[0].ticks === 20 && d1.clock[4].ticks === 1480 && d1.lesion.gfCut === true && eq(d1.lesion.chase, les.chase) && eq(d1.lesion.forage, les.forage));
    ok("lesionOf names chase, forage and gfCut only, whole cells, each once, sorted; the middle acts come at a tick 1..1499", throws(() => Wh.lesionOf({ eye: [1] })) && throws(() => Wh.lesionOf({ chase: [1.5] })) && throws(() => Wh.lesionOf({ chase: [5, 2, 5] })) && eq(Wh.lesionOf({ chase: [5, 2] }).chase, [2, 5])
        && eq(Wh.lesionOf(), { chase: [], forage: [], gfCut: false }) && throws(() => Wh.dayInNode(0, { weights: WTS, kit: KIT, seeds: TD, middleAt: 0 })) && throws(() => Wh.dayInNode(0, { weights: WTS, kit: KIT, seeds: TD, middleAt: 1500 })));
}

sec("5. the portrait (the night), the registered rule written again");
const P0 = Wh.portraitOf(day0.record);
{
    const rec = JSON.parse(JSON.stringify(day0.record)), u = 57, frames = 212, r = mulberry(7);
    rec.threat = { frames, active: Array.from({ length: frames }, (_, t) => Array.from({ length: u }, (_, i) => (t > 150 && (i + t) % 5 === 0 ? "1" : "0")).join("")), spikeFrames: [180, 190, 200] };
    const B = Wh.bandsOf(rec), S = Wh.strokesOf(rec), P = Wh.portraitOf(rec);
    ok("one line a recorded cell: 46 compass neurons, 91 output neurons, 57 LPLC2 and the Giant Fiber, 281 chase cells, 46 compass neurons; node's day (no threat) 464", eq(B.map((b) => b.n), [46, 91, 58, 281, 46]) && S.length === 522 && P0.strokes.length === 464);
    ok("m = ceil(ticks / 120) and at most 120 points a spoke", B.every((b) => b.m === Math.max(1, Math.ceil(b.T / 120)) && b.P === Math.ceil(b.T / b.m) && b.P <= 120) && B[0].T === 1000 && B[4].T === 500 && B[3].T === 800 && B[2].T === frames);
    // the bands, the spokes, the swing: written again from 12.2
    const R = D.portrait, size = 720, c = 360, w = (0.46 - 0.08) / 5 * size;
    const againPts = (b, bi, i) => {
        const r0 = 0.08 * size + bi * w, place = 2 * Math.PI / b.n, home = -Math.PI / 2 + i * place;
        return Array.from({ length: b.P }, (_, j) => { const a = b.values[i * b.P + j], rr = r0 + ((r0 + w) - r0) * (b.P > 1 ? j / (b.P - 1) : 0), ang = home + (b.max > 0 ? 1.25 * place * Math.sqrt(a / b.max) * Math.sin(2 * Math.PI * j / 9) : 0); return { x: c + rr * Math.cos(ang), y: c + rr * Math.sin(ang), t: j * R.tStep }; });
    };
    let at = 0, same = true;
    B.forEach((b, bi) => { for (let i = 0; i < b.n; i++, at++) { const s = S[at], q = againPts(b, bi, i); if (s.act !== b.act || s.unit !== i || s.brush !== R.brushes[b.act] || !eq(s.points, q)) same = false; } });
    ok("every line's points are 12.2's rule written again: five equal bands outward, spokes from -90 degrees, time outward, the swing 1.25 places x sqrt(share) x sin(2 pi j / 9)", same);
    // a point is the largest activity over its m ticks; the bump is exp(3(cos(angle_k - phi) - 1))
    const am = Wh.activityOf(rec, "morning"), bm = B[0];
    const maxOk = [0, 7, 45].every((i) => [0, 5, bm.P - 1].every((j) => { let m = 0; for (let t = j * bm.m; t < Math.min(bm.T, (j + 1) * bm.m); t++) m = Math.max(m, am.at(t)[i]); return Object.is(bm.values[i * bm.P + j], m); }));
    ok("a point carries the largest activity over its m ticks; the compass bump is exp(3(cos(angle_k - phi) - 1))", maxOk && [0, 300, 999].every((t) => am.at(t).every((v, k) => Object.is(v, Math.exp(3 * (Math.cos(CF.ANGLE[k] - rec.morning.phi[t]) - 1))))));
    const af = Wh.activityOf(rec, "forage"), ev = rec.forage.events[4], ac = Wh.activityOf(rec, "chase"), lib = L.chaseLibOf([]);
    ok("forage's units are the decision's responses on its tick and 0 on others; the chase's are the 281 cells at the seen bearing, 0 before the delay; the threat's the 0/1 units and the spike frames",
        eq(Array.from(af.at(ev.tick - 1)), ev.resp) && af.at(ev.tick).every((x) => x === 0) && ac.at(1).every((x) => x === 0) && bitEq(ac.at(10), lib.cells(rec.chase.seen[10]))
        && Wh.activityOf(rec, "threat").at(190)[57] === 1 && Wh.activityOf(rec, "threat").at(191)[57] === 0 && Wh.activityOf(rec, "threat").at(155)[0] === 1);
    const silentOk = S.filter((s) => s.silent).every((s) => { const home = -Math.PI / 2 + s.unit * 2 * Math.PI / B[D.acts.indexOf(s.act)].n; return s.points.every((p) => Math.abs(Math.atan2(p.y - c, p.x - c) - Math.atan2(Math.sin(home), Math.cos(home))) < 1e-9); });
    ok("a cell that never fires is a straight spoke", S.some((s) => s.silent) && silentOk);
    let h = 0x811c9dc5, segs = 0;
    const brushOk = P.strokes.every((st, i) => { const g = PB.strokeSegments(S[i].points, S[i].brush, FP.BRUSH_OPTS); segs += g.length; for (const x of g) h = FP.hashFloats([x.x1, x.y1, x.x2, x.y2, x.alpha, x.width], h); return eq(st.segments, g); });
    ok("the ink is procBrush's strokes with flyPortrait's options, and the hash is flyPortrait.hashFloats folded over every segment's six numbers", brushOk && P.segments === segs && P.hash === (h >>> 0).toString(16).padStart(8, "0"));
    const vals = Array.from({ length: 999 }, () => (r() - 0.5) * 1e3);
    ok("the hash's copy is flyPortrait.hashFloats (999 values, two seeds)", Wh.hashFloats(vals) === FP.hashFloats(vals) && Wh.hashFloats(vals, 12345) === FP.hashFloats(vals, 12345));
    ok("the same record makes the same portrait, also through JSON", Wh.portraitOf(JSON.parse(JSON.stringify(rec))).hash === P.hash && Wh.portraitOf(rec).hash === P.hash);
    const Q = JSON.parse(JSON.stringify(P)), Q2 = JSON.parse(JSON.stringify(P)); Q.strokes[400].segments[3].x1 += 1e-7; Q2.strokes[400].segments.pop(); Q2.segments--;
    const d0 = Wh.portraitDiff(P, P), d1 = Wh.portraitDiff(P, Q), d2 = Wh.portraitDiff(P, Q2);
    ok("portraitDiff: a portrait against itself is equal; one number moved 1e-7 is seen (largest, one segment); a segment fewer is a different count", d0.sameCount && d0.largest === 0 && d0.bits === 0 && d0.hashEqual
        && d1.sameCount && Math.abs(d1.largest - 1e-7) < 1e-9 && d1.bits === 1 && d2.sameCount === false && d2.largest === null);
    ok("the rule's lines say what the picture is not", Wh.ruleLines().some((l) => /Not the fly expressing itself: the rule from activity to ink was chosen by a person/.test(l)) && Wh.ruleLines().length >= 4);
}

sec("6. the honesty strip, against the note");
{
    const chk = Wh.stripChecks(NOTE);
    ok("every verdict the strip quotes is in its section of the note", chk.length === 7 && chk.every((x) => x.found), JSON.stringify(chk.filter((x) => !x.found)));
    ok("a line an act, and lines for the arbiter, the day and the portrait", eq(Wh.STRIP.map((s) => s.act), ["morning and evening", "forage", "threat", "chase", "the arbiter", "the day", "the night's portrait"]));
    ok("what drives each: connectome-wired and learned in our rounds (the compass, forage), a published model (the threat), connectome-wired (the chase), a stand-in (the arbiter), a rule chosen by a person (the portrait)",
        eq(Wh.STRIP.map((s) => s.drives), ["connectome-wired, learned in our rounds", "connectome-wired, learned in our rounds", "a published model on the connectome's positions", "connectome-wired", "a stand-in", "the acts as they are, on one clock", "a rule chosen by a person"]));
    ok("the quotes: 9.8 OPEN, 10.8 SUPPORTED, 6.3 NOT SUPPORTED and 7.2 OPEN, 11.9 both readings, and the day's 12.8 SUPPORTED (stage 5's text edit, 13.7)", eq(Wh.STRIP.flatMap((s) => s.verdicts.map((v) => v.section)), ["9.8", "10.8", "6.3", "7.2", "11.9", "11.9", "12.8"])
        && Wh.STRIP[5].verdicts[0].quote === "VERDICT: SUPPORTED." && Wh.stripLines().length === 7 && Wh.stripLines().filter((l) => / Registered: /.test(l)).length === 5);
    ok("the strip check is not fooled: a quote moved to another section is not found", !Wh.sectionText(NOTE, "9.7")?.includes("VERDICT for FAR, the demo's world: OPEN.") && Wh.sectionText(NOTE, "12.4").includes("| DAY | 95% |"));
}

sec("7. the runner (tools/flyDayWholeRun.mjs)");
{
    const A = RUN.argsOf;
    ok("its refusals, as a pure function: --out and exactly one of --registered and --tryout; --workers a whole number >= 1; no other flag", !A([]).ok && !A(["--out", "x"]).ok && !A(["--out", "x", "--tryout", "--registered"]).ok && !A(["--tryout"]).ok
        && !A(["--out", "--tryout"]).ok && !A(["--out", "x", "--tryout", "--workers", "0"]).ok && !A(["--out", "x", "--tryout", "--workers", "1.5"]).ok && !A(["--out", "x", "--tryout", "--fast"]).ok
        && eq(A(["--out", "x", "--tryout", "--workers", "3"]), { ok: true, out: "x", tryout: true, workers: 3 }) && A(["--out", "x", "--registered"]).ok && A(["--out", "x", "--registered"]).tryout === false);
    ok("the modules and the committed key files it records", eq(RUN.MODULES, ["brain/flyDayWhole.mjs", "brain/flyDayLesion.mjs", "brain/flyDayChase.mjs", "brain/flyDayForage.mjs", "brain/flyDayCompass.mjs", "fx/procBrush.mjs"])
        && eq(RUN.KEY_FILES, ["brain/flyDay-stage2.key.json", "brain/flyDay-stage3.key.json", "brain/flyDay-stage4a.key.json"]));
    const cc = RUN.chaseConditions(), fc = RUN.forageConditions(KIT.circuit), fcl = L.forageClassesOf(KIT.circuit);
    ok("the chase conditions: intact, the 8 classes, then 19 draws of each matched class (85)", cc.length === 85 && cc[0].name === "intact" && cc[0].off.length === 0 && eq(cc.slice(1, 9).map((c) => c.name), Object.keys(L.CHASE_CLASSES).map((k) => `class:${k}`))
        && cc.slice(1, 9).every((c) => eq(c.off, L.CHASE_CLASSES[c.name.slice(6)])) && L.CHASE_MATCHED.every((nm, i) => cc.slice(9 + 19 * i, 28 + 19 * i).every((c, j) => c.name === `draw:${nm}:${j + 1}` && eq(c.off, L.drawsOf(nm, L.CHASE_CLASSES[nm], L.LC10A_POOL)[j]))));
    ok("the forage conditions: intact, PPL1, PAM, then 19 draws of each (41)", fc.length === 41 && eq(fc.slice(0, 3).map((c) => c.name), ["intact", "class:PPL1", "class:PAM"]) && eq(fc[1].off, fcl.PPL1) && eq(fc[2].off, fcl.PAM)
        && ["PPL1", "PAM"].every((nm, i) => fc.slice(3 + 19 * i, 22 + 19 * i).every((c, j) => c.name === `draw:${nm}:${j + 1}` && eq(c.off, L.drawsOf(nm, fcl[nm], L.dopaminePool(KIT.circuit))[j]))));
    const J = RUN.jobsOf(KIT.circuit), JT = RUN.jobsOf(KIT.circuit, true), days = J.filter((j) => j.kind === "day");
    ok("the registered jobs: 41 forage, 85 chase, the 100 days with node's whole acts kept for the card days 0 and 1 only; the try-out's are its own", J.length === 226 && days.length === 100 && days.every((j, k) => j.k === k && !j.seeds && j.card === (k < 2))
        && JT.length === 9 && eq(JT.filter((j) => j.kind === "day").map((j) => j.seeds), TRY.days) && eq(TRY.lesionLives, DL.tryout.slice(0, 4)) && !JT.some((j) => j.kind === "day" && !j.seeds));
    const lv = TRY.lesionLives.slice(0, 2), cj = RUN.runChaseJob({ name: "class:left eye", off: L.CHASE_CLASSES["left eye"] }, lv), lib = L.chaseLibOf(L.CHASE_CLASSES["left eye"]);
    ok("a chase job is the chase on the condition's read-out at 3 ticks, each life's in-front and scored ticks", eq(cj.inFront, lv.map((s) => C.runChase(s, lib.S, { delay: 3 }).inFront)) && eq(cj.scored, [600, 600]) && eq(cj.off, lib.off));
    const fj = RUN.runForageJob({ name: "class:PPL1", off: fcl.PPL1 }, lv.slice(0, 1), KIT), k2 = { ...KIT, teach: L.teachLesioned(KIT.circuit, fcl.PPL1) };
    const want = F.DAY_FORAGE.draws.map((s) => { const day = F.runDay({ seed: lv[0], fly: F.flyOf(`RECOV-${s}`, k2), order: "alt", nk: KIT.circuit.nk }), fl = F.flowersOf(day), go = F.goOf(day); return { s, pre: F.countsOf(fl, go, day.bad, F.DAY_FORAGE.windows.PRE), post: F.countsOf(fl, go, day.bad, F.DAY_FORAGE.windows.POST) }; });
    ok("a forage job is RECOV draws 1..12 on the condition's teachers, the counts pooled in PRE and in POST", eq(fj.draws, want) && fj.draws.length === 12);
    const rj = RUN.runDayJob({ k: 0, seeds: TD, card: true }, WTS, KIT);
    ok("a day job is dayInNode's day: the six fields, the decisions, the scores, the clock and the portrait's hash, and node's whole acts on a card day", eq(rj.orient, Object.fromEntries(["orient", "home", "out", "closest", "offset", "wobble"].map((f) => [f, day0.orient[f]])))
        && rj.forage.g === F.goOf(day0.forage) && rj.forage.ret === day0.forage.ret && eq(rj.clock, day0.clock) && rj.portrait.hash === P0.hash && eq(rj.card.forage, day0.forage) && eq(rj.card.chase.trace, day0.chaseTrace));
    const jj = [{ kind: "day", k: 0 }, { kind: "chase", name: "intact" }], rr = [{ kind: "chase", name: "intact", v: 1 }, { kind: "day", k: 0, v: 2 }];
    ok("assemble puts results in the jobs' order and refuses one missing, one twice, one no job asked for", eq(RUN.assemble(jj, rr), { days: [rr[1]], chase: [rr[0]], forage: [] }) && throws(() => RUN.assemble(jj, rr.slice(0, 1)))
        && throws(() => RUN.assemble(jj, [...rr, rr[0]])) && throws(() => RUN.assemble(jj.slice(0, 1), rr)));
    // the try-out command, run: it names --tryout only, so a broken refusal cannot start the registered run
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "flyday4b-")), out = path.join(dir, "try.json");
    const r = spawnSync(process.execPath, [path.join(ENG, "tools/flyDayWholeRun.mjs"), "--out", out, "--tryout", "--workers", "2"], { cwd: ENG, encoding: "utf8", timeout: 240000 });
    const j = r.status === 0 ? JSON.parse(fs.readFileSync(out, "utf8")) : null;
    ok("the try-out command exits 0, says it is a TRYOUT and prints no row", r.status === 0 && /TRYOUT: not the registered experiment/.test(r.stdout) && !/HOLDS|MISSES|VERDICT|CAME/.test(r.stdout), (r.stderr || "").slice(0, 200));
    ok("its file: stage 4b's key round, a tryout, the two try-out days (node's day 0 the same as here), 4 chase and 3 forage conditions on 4 lives, the sha256s", !!j && j.round === "fly-day-stage4b" && j.section === 12 && j.tryout === true && j.path === "key"
        && j.days.length === 2 && j.days[0].portrait.hash === P0.hash && eq(j.days[0].chase, rj.chase) && j.chase.length === 4 && j.forage.length === 3 && eq(j.lesion.lives, TRY.lesionLives) && j.chase.every((c) => c.inFront.length === 4)
        && eq(Object.keys(j.modules), RUN.MODULES) && eq(Object.keys(j.keyFiles), RUN.KEY_FILES) && eq(j.weights, Array.from(WTS)));
    fs.rmSync(dir, { recursive: true, force: true });
    globalThis.__TRY_KEY = j;
}

sec("8. the reader (tools/flyDayStage4bAgg.mjs) on scripted files");
{
    const ref = AG.committedFiles(), tk = globalThis.__TRY_KEY;
    const bad = tk ? AG.integrity(tk, { ref }) : ["no file"];
    ok("the try-out key file is refused, and nothing is weighed", bad.includes("a TRYOUT file: not the registered experiment") && /NOT WEIGHED/.test(AG.rows(tk, null, { ref }).verdict));
    ok("the committed files it holds the runs to: stages 2, 3 and 4a's key files, and the card files of 2, 3, 4a and 1b (sky)", eq(AG.COMMITTED.keys, RUN.KEY_FILES) && eq(AG.COMMITTED.cards, { orient: "brain/flyDay-stage2-card.swiftshader.json",
        forage: "brain/flyDay-stage3-card.swiftshader.json", chase: "brain/flyDay-stage4a-card.swiftshader.json", threat: "brain/flyDay-stage1b-sky.swiftshader.json" }) && eq(AG.CLOCK_FIELDS, ["ms", "msMedian", "msP95"]));
    // DAY on a key file scripted from the committed records themselves (read, not run)
    const arm4 = ref.k4.arms.find((a) => a.wiring === "fly:medial" && a.delay === 3), SIX = ["orient", "home", "out", "closest", "offset", "wobble"], SEVEN = ["inFront", "scored", "sumAbsE", "first", "never", "stood", "least"];
    const sdays = Array.from({ length: 100 }, (_, k) => {
        const s = Wh.daySeeds(k), r2 = ref.k2.results.find((x) => x.fly === "PLASTIC-1" && x.seed === s.orient).far, r3 = ref.k3.results.find((x) => x.fly === "RECOV-9" && x.seed === s.forage), d3 = ref.k3.days.find((x) => x.seed === s.forage), i = ref.k4.lives.indexOf(s.chase);
        return { k, seeds: s, orient: Object.fromEntries(SIX.map((f) => [f, r2[f]])), forage: { g: r3.alt.g, flowers: d3.alt, bad: d3.bad, ret: r3.alt.ret, ticks: r3.alt.ticks }, chase: Object.fromEntries(SEVEN.map((f) => [f, arm4[f][i]])) };
    });
    const dr = AG.dayRow({ days: sdays }, ref), alt = JSON.parse(JSON.stringify(sdays)); alt[57].chase.least += 1e-15; alt[3].forage.flowers = "x";
    const dr2 = AG.dayRow({ days: alt }, ref), alt2 = JSON.parse(JSON.stringify(sdays)); alt2[9].orient.wobble = -alt2[9].orient.wobble; alt2[10].forage.g = alt2[10].forage.g.replace(/^./, (c) => (c === "1" ? "0" : "1"));
    const dr3 = AG.dayRow({ days: alt2 }, ref);
    ok("DAY holds on days made of the committed records, and misses on one chase score moved 1e-15 (the flowers are reported, not graded)", dr.held && dr.equal === 100 && dr.flowers === 100 && !dr2.held && dr2.equal === 99 && dr2.flowers === 99 && /day 57: chase least/.test(dr2.miss.join(";")));
    ok("DAY names an orient field and the forage decisions", !dr3.held && dr3.equal === 98 && /day 9: orient wobble/.test(dr3.miss.join(";")) && /day 10: forage decisions/.test(dr3.miss.join(";")));
    // the lesion rows on a scripted key: IN FRONT pooled, costs, p, the rows
    const nl = 200, life = (v) => Array(nl).fill(v), ch = [], fo = [];
    const push = (name, inF) => ch.push({ name, inFront: life(inF), scored: life(600) });
    push("intact", 540);
    const clsIn = { "left eye": 60, "right eye": 66, FRONT: 300, BACK: 540, AOTU019: 510, AOTU025: 360, "DNa02 left": 119, "DNa02 right": 121 };
    for (const nm of Object.keys(L.CHASE_CLASSES)) push(`class:${nm}`, clsIn[nm]);
    for (const nm of L.CHASE_MATCHED) for (let j = 1; j <= 19; j++) push(`draw:${nm}:${j}`, nm === "right eye" && j === 4 ? 66 : nm === "BACK" ? 500 : 480);
    const cnt = (pre, post) => ({ pre, post }), dset = (pre, post) => F.DAY_FORAGE.draws.map((s) => ({ s, ...cnt(pre, post) }));
    fo.push({ name: "intact", draws: dset([80, 100, 20, 100], [60, 100, 30, 100]) }, { name: "class:PPL1", draws: dset([80, 100, 70, 100], [60, 100, 55, 100]) }, { name: "class:PAM", draws: dset([60, 100, 20, 100], [50, 100, 30, 100]) });
    for (let j = 1; j <= 19; j++) fo.push({ name: `draw:PPL1:${j}`, draws: dset([80, 100, 21, 100], [60, 100, 30, 100]) });
    for (let j = 1; j <= 19; j++) fo.push({ name: `draw:PAM:${j}`, draws: dset([30, 100, 60, 100], [30, 100, 50, 100]) });
    const X1 = AG.lesionFigures({ chase: ch, forage: fo }), R1 = AG.lesionRows(X1);
    ok("IN FRONT pooled and costs: intact 0.9, the left eye costs 0.8 against draws costing 0.1 (p 0.05); a draw that ties the right eye's cost counts (p 0.1)", Math.abs(X1.chase.intact - 0.9) < 1e-12 && Math.abs(X1.chase.matched["left eye"].cost - 0.8) < 1e-12
        && X1.chase.matched["left eye"].p === 0.05 && X1.chase.matched["right eye"].count === 1 && X1.chase.matched["right eye"].p === 0.1);
    ok("the rows: EYE misses on that tie, FRONT comes, BACK comes (every draw costs at least as much), AOTU's difference 0.25 comes, DNA misses (0.2017 is not below 0.2)", !R1.EYE.held && R1.FRONT.came && R1.BACK.came && R1.AOTU.came && Math.abs(R1.AOTU.diff - 0.25) < 1e-12 && !R1.DNA.came);
    ok("forage: D in PRE is the mean over the 12 draws of D pooled; PPL1 costs 0.5 against draws costing 0.01 (p 0.05), PAM 0.2 against draws costing 0.9 (p 1); POST reported", Math.abs(X1.forage.intact.pre - 0.6) < 1e-12 && Math.abs(X1.forage.classes.PPL1.cost - 0.5) < 1e-12
        && X1.forage.classes.PPL1.p === 0.05 && R1.PPL1.held && X1.forage.classes.PAM.p === 1 && R1.PAM.came && Math.abs(X1.forage.classes.PPL1.costPost - 0.25) < 1e-12 && Math.abs(AG.dOf(fo[0], "post") - 0.3) < 1e-12);
    ok("the verdict: DAY missed weighs nothing; EYE, PPL1 or CARD missed is NOT SUPPORTED; no card is INCOMPLETE; all four SUPPORTED", AG.verdictOf({ day: false, eye: true, ppl1: true, card: { held: true } }) === "NOT WEIGHED (DAY missed)"
        && AG.verdictOf({ day: true, eye: false, ppl1: true, card: null }) === "NOT SUPPORTED" && AG.verdictOf({ day: true, eye: true, ppl1: false, card: { held: true } }) === "NOT SUPPORTED"
        && AG.verdictOf({ day: true, eye: true, ppl1: true, card: { held: false } }) === "NOT SUPPORTED" && AG.verdictOf({ day: true, eye: true, ppl1: true, card: null }) === "INCOMPLETE (no card run: CARD not read)"
        && AG.verdictOf({ day: true, eye: true, ppl1: true, card: { held: true } }) === "SUPPORTED");
    const a = { ms: [1, 2], x: { ms: 3, y: [1, 2, { z: -0 }] }, msMedian: 4 }, b = { ms: [9], x: { ms: 3, y: [1, 2, { z: 0 }] }, msMedian: 5 };
    ok("REPLAY's comparison skips an act record's own clock readings only, and holds every other number by Object.is", AG.diffOf(a, b).n === 1 && AG.diffOf(a, { ...b, x: { ms: 4, y: [1, 2, { z: -0 }] } }).n === 1 && AG.diffOf(a, { ...a, ms: 7 }).n === 0
        && AG.diffOf({ q: 1 }, { q: 1, r: 2 }).n === 1 && AG.diffOf({ v: [1, 2] }, { v: [1, 2, 3] }).n === 1);
    // CARD, REPLAY and PORTRAIT on a scripted card day: node's try-out day as the page's, with a scripted orient record and threat
    const nAct = Array.from({ length: 212 }, (_, t) => (t > 150 ? 30 : 0)), Mg = await import("../../brain/flyEmdLplc2Gf.mjs"), Bf = await import("../../brain/flyEyeToFrame.mjs");
    const spikes = Mg.gfSimulate(nAct.map((v) => v * (Bf.FRAME.w * Bf.FRAME.h) / 57)).spikes;
    const pg = WP.segmentsOf(P0), page = { k: 0, seeds: TD, orient: { seed: TD.orient, err: Array(1500).fill(0.01), full: Array.from({ length: 15 }, (_, i) => ({ t: i * 100, diff: 0 })), ms: Array(1500).fill(1) },
        forage: JSON.parse(JSON.stringify(day0.forage)), chase: { seed: TD.chase, scores: day0.chase, trace: JSON.parse(JSON.stringify(day0.chaseTrace)), msMedian: 1 },
        threat: { kind: "loom", seed: 21, lead: "sky", nAct, spikes, takeoffFrame: 160, frames: 212, ms: [1] }, record: day0.record, portrait: { hash: P0.hash, segments: P0.segments, counts: pg.counts, flat: WP.f64ToB64(pg.flat) } };
    const kd = { card: { forage: day0.forage, chase: { seed: TD.chase, scores: day0.chase, trace: day0.chaseTrace } } }, key = { days: [kd, kd] }, card = { software: true, nUnits: 57, days: [page, { ...page, k: 1 }] };
    const c0 = AG.cardRow(key, card);
    ok("CARD holds when the page's acts are node's on both days (the orient C1 at 0.01, every visit and tick equal, the Giant Fiber re-run equal, a takeoff), and not on one day alone", spikes.length > 0 && c0.held && !AG.cardRow(key, { ...card, days: [page] }).held && c0.days[0].orient.held && c0.days[0].forage.held && c0.days[0].chase.held && c0.days[0].threat.held);
    const mut = (f) => { const c = JSON.parse(JSON.stringify(card)); f(c.days[0]); return AG.cardRow(key, c); };
    ok("CARD misses on: the orient median at 0.06; a visit's drive moved 1e-12; a chase value moved 1e-8 (1e-10 is within C1'); a spike moved; no takeoff", !mut((d) => { d.orient.err.fill(0.06); }).held && !mut((d) => { d.forage.visits[7].drive += 1e-12; }).held
        && !mut((d) => { d.chase.trace.x[400] += 1e-8; }).held && mut((d) => { d.chase.trace.x[400] += 1e-10; }).held && !mut((d) => { d.threat.spikes[0] += 1; }).held && !mut((d) => { d.threat.takeoffFrame = null; }).held);
    const pr = AG.portraitRow(card), cp = JSON.parse(JSON.stringify(card)), fl = WP.b64ToF64(cp.days[0].portrait.flat); fl[100] += 2e-6; cp.days[0].portrait.flat = WP.f64ToB64(fl);
    const cq = JSON.parse(JSON.stringify(card)), fq = WP.b64ToF64(cq.days[0].portrait.flat); fq[100] += 5e-7; cq.days[0].portrait.flat = WP.f64ToB64(fq);
    ok("PORTRAIT holds on the page's segments equal to node's, misses on one number moved 2e-6, holds on 5e-7 (one segment not bit-equal, said)", pr.held && pr.days[0].diff.hashEqual && pr.days[0].diff.largest === 0 && !AG.portraitRow(cp).held && AG.portraitRow(cq).held && AG.portraitRow(cq).days[0].diff.bits === 1);
    const cref = { c2: { lives: [{ ...page.orient, ms: [5] }] }, c3: { lives: [page.forage] }, c4: { lives: [{ ...page.chase, msMedian: 9 }] }, c1b: { page: { runs: [{ ...page.threat, ms: [] }] } } };
    const rp = AG.replayRow(card, cref), rq = AG.replayRow(card, { ...cref, c4: { lives: [{ ...page.chase, scores: { ...page.chase.scores, stood: page.chase.scores.stood + 1 } }] } }), rm = AG.replayRow(card, { ...cref, c1b: { page: { runs: [] } } });
    ok("REPLAY: equal but for the clock readings holds; a score off by one misses; a run not in the committed file misses", rp.held && !rq.held && rq.days[0].acts.chase.n === 1 && !rm.held && rm.days[0].acts.threat.n === null && rp.days.length === 2);
    const fz = WP.b64ToF64(page.portrait.flat); fz[0] += 1e-3;
    ok("the page's stored segments are checked against its own hash and count", AG.portraitStoredOk(page.portrait) && !AG.portraitStoredOk({ ...page.portrait, flat: WP.f64ToB64(fz) }) && !AG.portraitStoredOk({ ...page.portrait, segments: page.portrait.segments + 1 }));
    const ci = AG.cardIntegrity({ round: "fly-day-stage4b-card", section: 12, tryout: true, days: [] });
    ok("a try-out card file is refused", ci.includes("a TRYOUT card file: not the registered run"));
}

sec("9. the page's half in node (brain/flyDayWholePage.mjs): the stored segments and the drawing");
{
    const r = mulberry(5), v = Float64Array.from({ length: 70001 }, () => (r() - 0.5) * 1e6); v[3] = -0; v[4] = NaN; v[5] = 5e-324;
    ok("float64s go to base64 and back bit for bit (70,001 values, past one chunk; -0, NaN and the least subnormal)", bitEq(WP.b64ToF64(WP.f64ToB64(v)), v) && Object.is(WP.b64ToF64(WP.f64ToB64(v))[3], -0));
    const g = WP.segmentsOf(P0), back = WP.portraitFromSegments(P0, g.counts, WP.b64ToF64(WP.f64ToB64(g.flat)), P0.hash);
    ok("a portrait's segments, stored flat and read back, are the portrait (every number, the counts)", g.flat.length === 6 * P0.segments && eq(g.counts, P0.strokes.map((s) => s.segments.length)) && Wh.portraitDiff(P0, back).bits === 0 && Wh.portraitDiff(P0, back).sameCount);
    const calls = { fill: 0, stroke: 0, widths: [] }, ctx = { canvas: { width: 360, height: 360 }, save() {}, restore() {}, fillRect() { calls.fill++; }, beginPath() {}, moveTo() {}, lineTo() {}, stroke() { calls.stroke++; calls.widths.push(this.lineWidth); } };
    WP.drawPortrait(ctx, P0);
    ok("drawPortrait draws every segment once on the background, scaled to its canvas", calls.fill === 1 && calls.stroke === P0.segments && Math.abs(calls.widths[0] - P0.strokes.find((s) => s.segments.length).segments[0].width / 2) < 1e-12);
    ok("the registered card days are 0 and 1", eq(WP.registeredCardDays(), [0, 1]));
}

sec("10. the command: tools/ship/flyDay.mjs --stage 4b (a scripted page)");
{
    const ro = (v) => X.readOptions({ "--out": "x", ...v });
    ok("stage 4b is a stage; --size and --lead are refused (the acts' own)", ro({ "--stage": "4b" }).ok && ro({ "--stage": "4b" }).opts.size === 256 && !ro({ "--stage": "4b", "--size": "128" }).ok && !ro({ "--stage": "4b", "--lead": "sky" }).ok && /4b \(section 12\)/.test(ro({ "--stage": "7" }).message));   // "7" since stage 6 became a stage (14.7), as "6" since stage 5 did (13.7)
    ok("the days: the registered card days whole, at HOME_AT; the try-out's one day on try-out lives, its middle acts at tick 20, cut at 40", eq(X.days4bOf(false), { days: [0, 1], seeds: null, middleAt: 1000, ticks: null }) && eq(X.days4bOf(true), { days: [0], seeds: [TD], middleAt: 20, ticks: 40 }));
    let got = null;
    const fake = { runPage: async (o) => { got = o; return { ok: true, software: true, adapter: { vendor: "x" }, result: { r: { days: [{ k: 0, early: false }] }, errs: [] }, pageErrors: [] }; }, units: () => Array.from({ length: 57 }, (_, i) => ({ x: i, y: i })), weights: () => ({ "PLASTIC-1": WTS }) };
    const r = await X.runDay4b({ tryout: true, kit: fake });
    ok("the page is asked for the try-out's day with the cube at 256, hearing off on software, the 57 units and PLASTIC-1's weights, every segment kept", !!got && eq(got.args.days, [0]) && eq(got.args.seeds, [TD]) && got.args.middleAt === 20 && got.args.ticks === 40 && got.args.size === 256
        && got.args.hear === false && got.args.units.length === 57 && eq(got.args.weights, Array.from(WTS)) && /flyDayWholePage\.mjs/.test(got.script) && /keepSegments: true/.test(got.script) && got.timeoutMs === X.DAY_PAGE_TIMEOUT_MS);
    ok("the file: stage 4b's card round, section 12, the try-out flag, the middle tick and the cut, the page's days as they came", r.round === "fly-day-stage4b-card" && r.section === 12 && r.tryout === true && r.middleAt === 20 && r.ticksCut === 40 && r.days.length === 1 && r.software === true && eq(r.registration, Wh.REGISTRATION));
    const r2 = await X.runDay4b({ tryout: false, kit: fake });
    ok("the registered card run asks for days 0 and 1 at HOME_AT, uncut, and names no lesion", eq(got.args.days, [0, 1]) && got.args.seeds === null && got.args.middleAt === 1000 && got.args.ticks === null && r2.tryout === false && !("lesions" in got.args));
    let refused = false; try { await X.runDay4b({ tryout: false, lesions: [{ gfCut: true }, {}], kit: fake }); } catch (e) { refused = /try-out's only/.test(e.message); }
    await X.runDay4b({ tryout: true, lesions: [{ gfCut: true }], kit: fake });
    ok("a lesion is the page gate's, on a try-out only: refused on the registered run; on a try-out it reaches the page, which passes each day its own (and nothing silenced when none is named)", refused && eq(got.args.lesions, [{ gfCut: true }])
        && X.PAGE_SCRIPT_4B.includes("lesion: a.lesions ? a.lesions[i] : {},"));
    const lines = [], wrote = {}, code = await X.main(["--stage", "4b", "--tryout", "--out", "y.json"], { out: (l) => lines.push(l), err: (l) => lines.push(l), kit: fake, writeFile: (p, s) => { wrote[p] = s; } });
    ok("main writes the file and prints no row", code === 0 && !!wrote["y.json"] && /stage 4b/.test(lines.join(" ")) && /no row is printed here/.test(lines.join(" ")) && !/HOLDS|MISSES|VERDICT/.test(lines.join(" ")));
    const bad = await X.runDay4b({ tryout: true, kit: { ...fake, runPage: async () => ({ ok: true, result: { r: { days: [] }, errs: ["boom"] } }) } });
    ok("a device error fails the run", bad.failed === true && /boom/.test(bad.reason));
}

sec("11. fly-day.html's day act (its text)");
{
    const H = fs.readFileSync(path.join(ENG, "fly-day.html"), "utf8");
    ok("the act is offered, with its controls: the day 0..99, the chase classes, the forage teachers, the Giant Fiber's output", H.includes('<option value="day">the day (stage 4b)</option>') && H.includes('<input id="dayK" type="number" min="0" max="99" value="0">')
        && H.includes('<select id="dayChase"><option value="">nothing</option></select>') && H.includes('<select id="dayForage"><option value="">nothing</option></select>') && H.includes('<input id="dayGf" type="checkbox"'));
    ok("the portrait's canvas (720), the day's text and the strip, shown only in the day act", H.includes('<canvas id="portrait" width="720" height="720" style="display:none"></canvas>') && H.includes('<p id="dayText" style="display:none">') && H.includes('<div id="dayStrip" style="display:none"></div>')
        && H.includes('for (const id of ["dayControls", "dayText", "dayStrip", "h-portrait", "portrait"]) el(id).style.display = a === "day" ? "" : "none";'));
    // The texts follow stage 8's edit (section 16.7): Play and Measure now take the CPU's day when the eye switch says "cpu", and the card's otherwise. This check pins the card's branch, whole
    ok("Play runs the page module's day with the switches, a stop and the picture; Measure the two registered card days", H.includes("import * as PW from \"/brain/flyDayWholePage.mjs\";") && H.includes('const onCpu = el("eyeKind").value === "cpu", onAct = ')
        && /const r = onCpu \? await CD\.dayOnCpu\(\{[^\n]*\n {4}: await PW\.dayOnCard\(\{ device, units, weights: weights\["PLASTIC-1"\], kit, k, lesion, canvases, pace, check: false, stop: \(\) => stopped, picture: true, onAct \}\);\n/.test(H)
        && H.includes("for (const k of PW.registeredCardDays()) {") && H.includes('if (el("act").value === "day") { try { await playDay(); }') && H.includes('if (el("act").value === "day") { try { await (el("eyeKind").value === "cpu" ? measureDayCpu() : measureDay()); }'));
    ok("the switches are the registered classes, and the strip is the module's own lines", H.includes("for (const [n, cells] of Object.entries(LS.CHASE_CLASSES))") && H.includes("forageClasses = LS.forageClassesOf(kit.circuit);") && H.includes("for (const l of Wh.stripLines()) add(l);")
        && H.includes('const lesion = { chase: ch ? LS.CHASE_CLASSES[ch] : [], forage: fo ? forageClasses[fo] : [], gfCut: el("dayGf").checked };')
        && H.includes("for (const l of Wh.ruleLines()) add(l);") && H.includes('day: ["The act, from outside", "The act\'s circuit", "The act\'s trace", "Measure the 2 card days"]'));
    ok("the text says what the day is and is not", H.includes("Each act is its own world with its own seed: nothing carries between them but the clock and the record, and the order is a script.") && H.includes("The chase's read-out stays the intact fly's, so a lesion is not hidden by re-calibrating."));
}

finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
