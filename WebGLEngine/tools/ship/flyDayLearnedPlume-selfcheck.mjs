// WebGLEngine/tools/ship/flyDayLearnedPlume-selfcheck.mjs -- UNNUMBERED. The PURE gate of A Day in the Life, stage 15a, the smell it learned choosing the plume it follows
// (brain/FLY_DAY_DEMO_WIP.md section 27): brain/flyDayLearnedPlume.mjs (the constants against values written here and against section 27's words; the sniff and the read-out against the fly's own act;
// the two-source world; the walk; the memory; the rows, the claim and the Brier score), the runner tools/flyDayLearnedPlumeRun.mjs (its jobs, its arm and draw jobs end to end on a made-up kit and a
// made-up plume, its kept walks' bytes, its command line and its refusals) and the reader tools/flyDayStage15aAgg.mjs end to end on made-up records (each row both ways, FILES's and SAME-DRIVE's
// refusals, the lines).
// NOTHING HERE RUNS A WALK IN THE REAL COPY OF THE PLUME, READS A REGISTERED FORAGE LIFE, OR READS A RUN'S RECORD OF STAGE 15a: every plume is made up here (11a's synthetic one, or a pair of straight
// ribbons), every circuit and fly is made up here, and every life is one of stage 3's try-out lives (630000001 + 7919 k) or a made-up seed. The registered seeds are drawn from only to say which seed a
// walk or a life takes, and the made-up records carry them as data. Two committed files are opened: section 27, read as text, and stage 3's key record, which is hashed and never read.
// SABOTAGE LOG: tools/flyDayLearnedPlumeSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), T00 = performance.now();
let n = 0, fails = 0, finished = false;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("unhandledRejection", (e) => { console.log(`  FAIL  the gate ended in an unhandled rejection   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}   (${((performance.now() - T00) / 1000).toFixed(1)} s in)`);
const finish = () => { finished = true; console.log(`\n${n - fails}/${n} checks pass`); if (fails) console.log(`${fails} FAILED`); process.exit(fails ? 1 : 0); };
const parts = (name, list) => { const bad = list.filter(([, r]) => r !== true).map(([what]) => what); ok(`${name} (${list.length})`, bad.length === 0, bad.join("; ").slice(0, 400)); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const why = (fn) => { try { fn(); return ""; } catch (e) { return String(e.message); } };
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const clone = (x) => JSON.parse(JSON.stringify(x));

const D = await import("../../brain/flyDayLearnedPlume.mjs");
const F = await import("../../brain/flyDayForage.mjs");
const L = await import("../../brain/flyDayLesion.mjs");
const P = await import("../../brain/flyPlume.mjs");
const O = await import("../../brain/rl/odorEnv.mjs");
const RUN = await import("../flyDayLearnedPlumeRun.mjs");
const AG = await import("../flyDayStage15aAgg.mjs");
const X = D.LEARNED_PLUME;

// ---- the made-up world ----------------------------------------------------------------------------------------------------------------------------------
/** A made-up mushroom body and its flies: 40 Kenyon cells, 4 output neurons, 6 dopamine neurons (3 PPL1, 3 PAM). Nothing committed is read. */
const V = Object.freeze([0.9, -0.9, 0.4, -0.4]), BIAS = 2.5;   // a bias that lets most of one made-up odour through and little of the other, so an arm's memory shows in its walks
function fakeKit() {
    const nk = 40, nm = 4, nd = 6, edges = [], dm = [];
    for (let k = 0; k < nk; k++) for (let m = 0; m < nm; m++) if ((k + 2 * m) % 3 === 0) edges.push([k, m, 1 + ((k * 7 + m) % 5)]);
    for (let d = 0; d < nd; d++) for (let m = 0; m < nm; m++) if ((d + m) % 2 === 0) dm.push([d, m, 2 + ((d * 3 + m) % 4)]);
    const fam = Object.freeze([1, 1, 1, 2, 2, 2]), circuit = Object.freeze({ nk, nm, nd, types: Object.freeze(["a", "b", "c", "d"]), edges: Object.freeze(edges), dm: Object.freeze(dm), fam });
    const teach = F.teachOf(circuit), v = V, B = BIAS;
    const weights = { "PLASTIC-9": Float32Array.from([...v, B, 1]), "FROZEN-9": Float32Array.from([...v, B]) };
    for (const s of F.DAY_FORAGE.draws) { weights[`RECOV-${s}`] = Float32Array.from([...v, B + (s - 9) * 0.6, 1, 1]); weights[`PLASTIC-${s}`] = weights["PLASTIC-9"]; weights[`FROZEN-${s}`] = weights["FROZEN-9"]; }
    return { circuit, teach, hand: F.handOf(circuit, teach), handB: F.handBOf(F.handOf(circuit, teach)), weights };
}
const KIT = fakeKit();
/** Two straight ribbons of constant odour, one down each source's own column: a made-up plume a fly can actually walk up. */
const RIBBON = Object.freeze({ kind: "ribbon", rows: P.PLUME.frame.rows, cols: P.PLUME.frame.cols, frames: P.PLUME.frame.frames, at: (y, x) => (Math.abs(x - P.PLUME.frame.midCol) <= 30 ? 1 : 0) });
/** 11a's synthetic plume, for a walk with gaps in it. */
const SYNTH = P.synthPlume(P.PLUME.frame.frames);
/** A made-up pair of odours over the made-up circuit's cells. */
const odorsOf = (seed) => { const r = O.stream(seed), nk = KIT.circuit.nk; return [0, 1].map(() => { const s = new Uint8Array(nk); for (let k = 0; k < nk; k++) if (r() < 0.25) s[k] = 1; return s; }); };
const ODORS = odorsOf(11);
/** A fly whose memory lets everything through (a big bias), and one that lets nothing through. */
function tunedFly(name, bias) { const fly = F.flyOf(name, KIT), p = Float32Array.from(fly.p); p[KIT.circuit.nm] = bias; return fly.setParams(p); }

// ---- 1. the constants and the note ----------------------------------------------------------------------------------------------------------------------
sec("1. the constants (brain/flyDayLearnedPlume.mjs) and section 27's words");
{
    parts("27.2's choices, as values written here", [
        ["the note and the section", X.registration.note === "brain/FLY_DAY_DEMO_WIP.md" && X.registration.section === 27],
        ["the registration's commit", X.registration.registeredAt === "19ecf90a0"],
        ["100 days of five walks, at two times", X.days === 100 && X.walksADay === 5 && eq(D.TIMES, ["NOON", "END"])],
        ["the sources 34 pixels apart, the west plume 900 frames later", X.sourcePx === 34 && X.shiftFrames === 900],
        ["3 min a walk", X.samples === 2700 && X.samples === P.PLUME.scoreAt],
        ["the seeds", X.walkSeed0 === 1820000001 && X.sniffSeed0 === 1850000001 && X.tryWalkSeed0 === 1810000001 && X.trySniffSeed0 === 1860000001],
        ["the bounds", X.bounds.choose === 0.70 && X.bounds.chanceLo === 0.40 && X.bounds.chanceHi === 0.60 && X.bounds.stuck === 0.02],
        ["the forecasts", eq(X.forecasts, { FILES: 0.96, "SAME-DRIVE": 0.92, CHOOSES: 0.92, NOON: 0.88, CHANCE: 0.90, STUCK: 0.93, SWITCH: 0.40, PPL1: 0.85, OPEN: 0.88, FEWER: 0.95, FOLLOWS: 0.68 })],
        ["the rows, the integrity rows, the weighed ones and the claim", eq(D.ROWS, ["FILES", "SAME-DRIVE", "CHOOSES", "NOON", "CHANCE", "STUCK", "SWITCH", "PPL1", "OPEN", "FEWER"])
            && eq(X.registration.integrity, ["FILES", "SAME-DRIVE"]) && eq(X.registration.weighed, ["CHOOSES", "NOON", "CHANCE", "STUCK"]) && X.registration.claim === "FOLLOWS"],
        ["the five arms, in 27.2's order", eq(D.ARM_NAMES, ["LEARNED", "FROZEN", "RECOVOFF", "PPL1", "OPEN"]) && eq(D.ARMS.map((a) => a.fly), ["RECOV-9", "FROZEN-9", "RECOVOFF-9", "RECOV-9", null])
            && eq(D.ARMS.map((a) => a.lesion), [null, null, null, "PPL1", null])],
        ["the kept walks and the reported draws", X.kept.arm === "LEARNED" && eq(X.kept.days, [0, 1]) && X.kept.inDay === 0 && X.reported.days === 20],
        ["the record it is held to", X.held.stage3.file === "brain/flyDay-stage3.key.json" && X.held.stage3.commit === "c8bc82ac0" && /^[0-9a-f]{64}$/.test(X.held.stage3.sha256)],
        ["the day's fly is 12.2's and the sources keep the forage act's spacing", D.ARMS[0].fly === "RECOV-9" && Math.abs(2 * D.SOURCES[1].cm - 2 * F.DAY_FORAGE.flowers[1][0]) < 0.04],
        ["the reported windows are 10.3's four, the forage act's own", X.windows === F.DAY_FORAGE.windows && eq(Object.keys(X.windows), ["E1", "PRE", "E2", "POST"])],
        ["a kept walk's columns are 11a's own trace", eq(D.COLUMNS, ["x", "y", "heading", "odour", "on", "off"]) && eq(D.SNIFF, { NONE: 0, BLOCKED: 1, THROUGH: 2 })],
        ["the reader's WANT is the registered run's", AG.WANT.days === X.days && AG.WANT.walksADay === X.walksADay && AG.WANT.jobs.length === 5 * X.days + 12 * X.reported.days
            && AG.WANT.held === X.held && eq(AG.WANT.forage, F.DAY_FORAGE.sha256)],
    ]);
    const note = read("brain/FLY_DAY_DEMO_WIP.md"), at = note.indexOf("## 27. STAGE 15a REGISTRATION"), sec27 = at < 0 ? "" : note.slice(at, note.indexOf("\n## ", at + 10) < 0 ? note.length : note.indexOf("\n## ", at + 10));
    ok("section 27 is in the note, and nothing follows it yet", at > 0 && sec27.includes("### 27.6 NOT CHECKED"));
    const miss = ["34 pixels either side of the frame's midline:** ±2.516 cm", "Source 1's plume is the recording as 11a reads it. Source 0's is the same recording 900 frames (60 s) later",
        "**Walk j's seed is 1820000001 + j and its sniff stream's seed is 1850000001 + j.**", "walks 1810000001 + j and sniffs 1860000001 + j",
        "**day k takes walks 5k to 5k + 4**", "the share that ended at the **food's** source is **at least 0.70**", "that share is **0.40 to 0.60**", "**at most 2%** of its 500 walks",
        "**more than half** ended at different sources", "**Nothing is taught and nothing drifts during a walk.**", "the Kenyon cells of the **stronger** plume's odour fire",
        "the fly teaches a visit's lesson at the start of its next decision", "over the ten rows and FOLLOWS (11 terms)"].filter((s) => !sec27.includes(s));
    ok("27.2's and 27.3's words are the module's rules", miss.length === 0, miss.join(" | ").slice(0, 300));
    const fc = [...sec27.matchAll(/^\| (FILES|SAME-DRIVE|CHOOSES|NOON|CHANCE|STUCK|SWITCH|PPL1|OPEN|FEWER|FOLLOWS \(claim\)) \| (\d+)% \|$/gm)].map((m) => [m[1].replace(" (claim)", ""), Number(m[2]) / 100]);
    ok("27.4's forecast table is the module's forecasts", fc.length === 11 && fc.every(([k, v]) => Math.abs(X.forecasts[k] - v) < 1e-12), `${fc.length} rows: ${fc.map(([k, v]) => `${k} ${v}`).join(", ")}`);
    const b3 = fs.readFileSync(path.join(ENG, X.held.stage3.file)), sha3 = createHash("sha256").update(b3).digest("hex");
    ok("the record the rows are held to is the committed one, by its sha256 (hashed here, never read)", sha3 === X.held.stage3.sha256, `${sha3.slice(0, 16)}... against ${X.held.stage3.sha256.slice(0, 16)}...`);
    ok("the module names no file of a run it has not got, and 27.5's new files are these five", X.files.node === "brain/flyDay-stage15a.node.json"
        && ["brain/flyDayLearnedPlume.mjs", "tools/flyDayLearnedPlumeRun.mjs", "tools/flyDayStage15aAgg.mjs", "tools/ship/flyDayLearnedPlume-selfcheck.mjs", "tools/flyDayLearnedPlumeSweep.mjs"].every((f) => sec27.includes(f)));
}

// ---- 2. the sniff and the read-out ----------------------------------------------------------------------------------------------------------------------
sec("2. the sniff and the read-out (the fly's own drive, without teaching or drift)");
{
    const nm = KIT.circuit.nm, cells = [];
    const bad = [];
    for (const name of ["RECOV-9", "PLASTIC-9", "FROZEN-9", "RECOVOFF-9"]) for (let s = 0; s < 8; s++) {
        const a = F.flyOf(name, KIT), b = F.flyOf(name, KIT), r = O.stream(500 + s), x = D.sniffCells(ODORS[s % 2], r, []);
        const mine = D.driveOf(a, x), his = b.act({ t: 0, x, us: 0 })[0];
        if (!Object.is(mine, his)) bad.push(`${name} draw ${s}: ${mine} against ${his}`);
    }
    ok("driveOf is the fly's own drive, bit for bit, on a fly nothing has taught (32 flies and cell sets)", bad.length === 0, bad.join("; ").slice(0, 300));
    const fly = F.flyOf("FROZEN-9", KIT), seen = [];
    for (let t = 0; t < 12; t++) { const x = D.sniffCells(ODORS[t % 2], O.stream(900 + t), []); seen.push(Object.is(D.driveOf(fly, x), fly.act({ t, x, us: t % 2 ? 1 : -1 })[0])); }
    ok("a still fly's read-out stays its own through a whole life, whatever it is told", seen.every(Boolean), `${seen.filter(Boolean).length} of 12`);
    const learner = F.flyOf("RECOV-9", KIT), x0 = D.sniffCells(ODORS[0], O.stream(7), []);
    learner.act({ t: 0, x: x0, us: 0 }); const before = D.driveOf(learner, x0);
    learner.act({ t: 1, x: x0, us: -1 }); const after = D.driveOf(learner, x0);
    ok("a punishment moves a learning fly's drive, and the read-out sees it", before !== after && Number.isFinite(before) && Number.isFinite(after), `${before} then ${after}`);
    ok("stillFly: the frozen fly never changes, the three others can", D.stillFly(F.flyOf("FROZEN-9", KIT)) === true
        && ["RECOV-9", "RECOVOFF-9", "PLASTIC-9"].every((nn) => D.stillFly(F.flyOf(nn, KIT)) === false) && D.stillFly(null) === false);
    const drifter = (a, b) => F.flyOf("RECOV-9", KIT).setParams(Float32Array.from([...V, BIAS, a, b]));
    ok("a fly that is taught nothing but still drifts back is not still either", D.stillFly(drifter(0, 1)) === false && D.stillFly(drifter(1, 0)) === false && D.stillFly(drifter(0, 0)) === true);
    const r1 = O.stream(31), r2 = O.stream(31), od = ODORS[0];
    const want = []; for (let k = 0; k < od.length; k++) if (od[k] ? r2() < O.P_ON : r2() < O.P_BG) want.push(k);
    const got = D.sniffCells(od, r1, cells);
    ok("sniffCells draws the forage act's own presentation, cell by cell in order, into the array given", eq(got, want) && got === cells && want.length > 0
        && got.every((k, i) => i === 0 || k > got[i - 1]), `${got.length} cells`);
    const twice = D.sniffCells(od, O.stream(31), cells);
    ok("sniffCells empties the array it is given first", eq(twice, want) && twice.length === want.length);
    const on = D.sniffCells(new Uint8Array(od.length).fill(1), O.stream(5), []), off = D.sniffCells(new Uint8Array(od.length), O.stream(5), []);
    ok("an odour every cell belongs to fires nearly all of them, and one no cell belongs to nearly none", on.length > 0.6 * od.length && off.length < 0.2 * od.length, `${on.length} and ${off.length} of ${od.length}`);
}

// ---- 3. the two-source world ----------------------------------------------------------------------------------------------------------------------------
sec("3. the two-source world");
{
    parts("the sources and the arrival", [
        ["source 0 is west and source 1 east, 34 pixels out", D.sourceAt(0).px === -34 && D.sourceAt(1).px === 34 && Math.abs(D.sourceAt(1).cm - 2.516) < 1e-12 && D.SOURCES[0].cm === -D.SOURCES[1].cm],
        ["a source is 0 or 1", why(() => D.sourceAt(2)).includes("a source is 0 or 1")],
        ["farOf is the distance from each, downwind counted", eq(D.farOf(D.SOURCES[0].cm, 0), [0, 2 * D.SOURCES[1].cm]) && Math.abs(D.farOf(0, 0)[0] - D.SOURCES[1].cm) < 1e-12
            && Math.abs(D.farOf(0, -3)[0] - Math.sqrt(D.SOURCES[1].cm ** 2 + 9)) < 1e-12 && D.reached(D.SOURCES[1].cm, -20) === -1],
        ["reached: within 2 cm of one, and -1 elsewhere", D.reached(D.SOURCES[0].cm, 0) === 0 && D.reached(D.SOURCES[1].cm, 0) === 1 && D.reached(0, 0) === -1 && D.reached(0, -20) === -1],
        ["the bound is 11a's own 2 cm", D.reached(D.SOURCES[1].cm - P.PLUME.successCm, 0) === 1 && D.reached(D.SOURCES[1].cm - P.PLUME.successCm - 1e-6, 0) === -1],
        ["halfway between them the fly has reached neither", D.reached(0, 0) === -1 && D.SOURCES[1].cm > P.PLUME.successCm],
    ]);
    const mid = P.PLUME.frame.midCol, FLAT = Object.freeze({ ...SYNTH, at: () => 0.5 });
    parts("each source's odour is the recording shifted to its own column, the west one 900 frames later", [
        ["source 1 reads the recording's own column and frame", D.sourceOdour(SYNTH, 1, 7, mid + 34, 3) === P.maxM0(P.synthAt(7, mid, 3))],
        ["source 0 reads it 900 frames later", D.sourceOdour(SYNTH, 0, 7, mid - 34, 3) === P.maxM0(P.synthAt(7, mid, 903))],
        ["the shift wraps at 3600", D.sourceOdour(SYNTH, 0, 7, mid - 34, 2701) === P.maxM0(P.synthAt(7, mid, 1))],
        ["a column off the frame is 0, at either edge (on a made-up plume that is positive everywhere)", D.sourceOdour(FLAT, 1, 7, 10, 3) === 0 && D.sourceOdour(FLAT, 0, 7, 210, 3) === 0
            && D.sourceOdour(FLAT, 1, 7, mid + 34, 3) === 0.5 && D.sourceOdour(FLAT, 0, 7, mid - 34, 3) === 0.5],
        ["a negative value is 0, as 11a reads it", D.sourceOdour({ ...SYNTH, at: () => -5 }, 1, 7, mid + 34, 3) === 0 && D.sourceOdour({ ...SYNTH, at: () => NaN }, 1, 7, mid + 34, 3) === 0],
        ["the ribbon stands over each source's own column, and the two do not meet", D.sourceOdour(RIBBON, 0, 1, mid - 34, 1) === 1 && D.sourceOdour(RIBBON, 1, 1, mid + 34, 1) === 1 && D.sourceOdour(RIBBON, 1, 1, mid, 1) === 0 && D.sourceOdour(RIBBON, 0, 1, mid, 1) === 0],
    ]);
    const stateOf = () => ({ i: 0, n: 0, who: -1, sniffs: 0, through: 0, sniff: null });
    const openState = stateOf(), open = D.twoPlumeOf(RIBBON, { fly: null, odors: ODORS, draw: O.stream(1), state: openState });
    const openGot = open.at(1, mid + 34, 1);
    const allState = stateOf(), all = D.twoPlumeOf(RIBBON, { fly: tunedFly("FROZEN-9", 50), odors: ODORS, draw: O.stream(1), state: allState }), allGot = all.at(1, mid + 34, 1);
    const noneState = stateOf(), none = D.twoPlumeOf(RIBBON, { fly: tunedFly("FROZEN-9", -50), odors: ODORS, draw: O.stream(1), state: noneState }), noneGot = none.at(1, mid + 34, 1);
    const quietState = stateOf(), quiet = D.twoPlumeOf(RIBBON, { fly: null, odors: ODORS, draw: O.stream(1), state: quietState }), quietGot = quiet.at(1, mid, 1);
    parts("the wrapper gates the smell by the fly's memory", [
        ["OPEN lets the odour through and counts the sniff", openGot === 1 && openState.sniffs === 1 && openState.through === 1],
        ["a memory that says go lets it through", allGot === 1 && allState.sniffs === 1 && allState.through === 1],
        ["a memory that says stay away blocks it, and the sniff is still counted", noneGot === 0 && noneState.sniffs === 1 && noneState.through === 0],
        ["no odour from either source is no sniff at all", quietGot === 0 && quietState.sniffs === 0],
        ["once the walk has ended nothing more is smelled", (() => { allState.n = 5; return all.at(1, mid + 34, 1) === 0 && allState.sniffs === 1; })()],
        ["it looks like a plume to 11a", ["rows", "cols", "frames"].every((k) => open[k] === RIBBON[k]) && typeof open.at === "function"],
    ]);
    {   // a fly and a draw whose drive on the life's two odours straddles 0, so that the source whose odour is asked about decides the sniff
        const SD = 404, f0 = F.flyOf("FROZEN-9", KIT), da = D.driveOf(f0, D.sniffCells(ODORS[0], O.stream(SD), [])), db = D.driveOf(f0, D.sniffCells(ODORS[1], O.stream(SD), []));
        const p = Float32Array.from(f0.p); p[KIT.circuit.nm] += -(da + db) / 2; const picky = () => F.flyOf("FROZEN-9", KIT).setParams(p);
        const sniffAt = (odors, xi) => { const st = stateOf(); return [D.twoPlumeOf(RIBBON, { fly: picky(), odors, draw: O.stream(SD), state: st }).at(1, xi, 1), st]; };
        const east = mid + 34, west = mid - 34, [e0] = sniffAt(ODORS, east), [e1] = sniffAt([ODORS[1], ODORS[0]], east), [w0] = sniffAt(ODORS, west), [w1] = sniffAt([ODORS[1], ODORS[0]], west);
        ok("the sniff asks the memory about the smell of the source it came from, not the other", da > db && w0 > 0 && e0 === 0 && e1 > 0 && w1 === 0,
            `drives ${da.toFixed(3)} and ${db.toFixed(3)}; east ${e0}/${e1}, west ${w0}/${w1}`);
        const zero = F.flyOf("FROZEN-9", KIT).setParams(new Float32Array(KIT.circuit.nm + 1)), zs = stateOf();
        const zw = D.twoPlumeOf(RIBBON, { fly: zero, odors: ODORS, draw: O.stream(1), state: zs });
        ok("a drive of exactly 0 is not above 0, so that sniff is blocked", D.driveOf(zero, [0, 1, 2]) === 0 && zw.at(1, mid + 34, 1) === 0 && zs.sniffs === 1 && zs.through === 0);
    }
    const s2 = stateOf(), w2 = D.twoPlumeOf(SYNTH, { fly: null, odors: ODORS, draw: O.stream(1), state: s2 }), deep = 300;   // deep enough that both cones reach the midline
    const both = range(1, 60).map((t) => w2.at(deep, mid, t)), want = range(1, 60).map((t) => Math.max(P.maxM0(P.synthAt(deep, mid - 34, t)), P.maxM0(P.synthAt(deep, mid + 34, (t - 1 + 900) % 3600 + 1))));
    ok("where both sources reach the fly, the stronger one is the one smelled", eq(both, want) && both.filter((v) => v > 0).length > 20 && !eq(both, range(1, 60).map((t) => P.maxM0(P.synthAt(deep, mid - 34, t)))), `${both.filter((v) => v > 0).length} of 60 above 0`);
}

// ---- 4. a walk ------------------------------------------------------------------------------------------------------------------------------------------
sec("4. a walk (11a's runTrial in the two-source plume, unchanged)");
{
    const fly = () => tunedFly("FROZEN-9", 50), walk = (opts = {}) => D.walkOf(RIBBON, { fly: fly(), odors: ODORS, seed: 4242, sniffSeed: 99, ...opts });
    const a = walk({ trace: true }), b = walk();
    ok("the same walk twice is the same walk", ["n", "who", "found", "sniffs", "through"].every((f) => a[f] === b[f]) && eq(a.left, b.left), `n ${a.n}, who ${a.who}, sniffs ${a.sniffs}`);
    ok("its trace is as long as the walk, with 11a's own columns and a sniff byte a sample", D.COLUMNS.every((f) => a.trace[f].length === a.n) && a.trace.turn.length === a.n && a.sniff.length === a.n);
    let agree = true, counted = [0, 0];
    for (let i = 0; i < a.n; i++) { if ((a.trace.odour[i] > 0) !== (a.sniff[i] === D.SNIFF.THROUGH)) agree = false; if (a.sniff[i] > 0) counted[0]++; if (a.sniff[i] === D.SNIFF.THROUGH) counted[1]++; }
    ok("a sample's smell is above 0 exactly where its sniff got through, and the bytes count the sniffs", agree && counted[0] === a.sniffs && counted[1] === a.through, `${counted.join("/")} against ${a.sniffs}/${a.through}`);
    const arrived = range(0, 40).map((k) => walk({ seed: 4242 + k })).filter((w) => w.who >= 0);
    ok("in two ribbons of odour the fly reaches a source on most walks, and the walk stops there", arrived.length > 10 && arrived.every((w) => w.n < X.samples && w.found === true && D.farOf(0, 0).length === 2), `${arrived.length} of 41`);
    const one = arrived[0], at = D.walkOf(RIBBON, { fly: fly(), odors: ODORS, seed: one.seed, sniffSeed: 99, trace: true });
    ok("the walk ends at the first sample within 2 cm of a source, and at no sample before it", D.reached(at.trace.x[at.n - 1], at.trace.y[at.n - 1]) === at.who
        && range(0, at.n - 2).every((i) => D.reached(at.trace.x[i], at.trace.y[i]) < 0), `walk ${one.seed} ended at sample ${at.n} by source ${at.who}`);
    const blind = D.walkOf(RIBBON, { fly: tunedFly("FROZEN-9", -50), odors: ODORS, seed: one.seed, sniffSeed: 99, trace: true });
    ok("a fly whose memory blocks every smell sniffs as often and reaches neither source", blind.who === -1 && blind.n === X.samples && blind.through === 0 && blind.sniffs > 0, `${blind.sniffs} sniffs, ${blind.through} through`);
    ok("and every one of its sniffs is written down as blocked, with no smell at that sample", Array.from(blind.sniff).every((v) => v !== D.SNIFF.THROUGH)
        && Array.from(blind.sniff).filter((v) => v === D.SNIFF.BLOCKED).length === blind.sniffs && Array.from(blind.trace.odour).every((o) => o === 0));
    ok("a walk that reached neither says so, and its last distances are from its own last sample", blind.found === false && at.found === true
        && Math.min(...at.left) <= P.PLUME.successCm && Math.min(...blind.left) > P.PLUME.successCm, `${at.left.map((d) => d.toFixed(2)).join("/")} and ${blind.left.map((d) => d.toFixed(2)).join("/")}`);
    const empty = D.walkOf({ ...RIBBON, at: () => 0 }, { fly: fly(), odors: ODORS, seed: one.seed, sniffSeed: 99 });
    ok("with nothing to smell there is no sniff, and the walk is 11a's own NO-ODOUR trial", empty.sniffs === 0 && empty.who === -1 && empty.n === X.samples);
    parts("a walk's record and its refusals", [
        ["recordOf keeps 27.2's fields", eq(Object.keys(D.recordOf(a, 7, 1)), ["j", "seed", "sniffSeed", "n", "who", "good", "found", "sniffs", "through"]) && D.recordOf(a, 7, 1).j === 7 && D.recordOf(a, 7, 1).good === 1],
        ["two odours are needed", why(() => D.walkOf(RIBBON, { fly: fly(), odors: [ODORS[0]], seed: 1, sniffSeed: 1 })).includes("the life's two Kenyon-cell sets")],
        ["samples is a whole number from 1, refused here and not downstream", why(() => D.walkOf(RIBBON, { fly: fly(), odors: ODORS, seed: 1, sniffSeed: 1, samples: 0 }))
            === "flyDayLearnedPlume.walkOf: samples is a whole number from 1 (got 0)"],
        ["a shorter walk is the same walk's first samples", (() => { const s = D.walkOf(RIBBON, { fly: fly(), odors: ODORS, seed: one.seed, sniffSeed: 99, samples: 50, trace: true }); return s.n === Math.min(50, at.n) && range(0, s.n - 1).every((i) => Object.is(s.trace.x[i], at.trace.x[i])); })()],
        ["the words say which source and when", D.walkWords({ ...D.recordOf(at, 3, at.who), left: null }, at.who).includes(at.who === 0 ? "west" : "east")
            && D.walkWords({ ...D.recordOf(blind, 3, 0), left: [4, 5] }, 0).includes("neither source")],
        ["and whether that source carried the food", D.walkWords({ ...D.recordOf(at, 3, at.who), left: null }, at.who).includes("which carried the food")
            && D.walkWords({ ...D.recordOf(at, 3, 1 - at.who), left: null }, 1 - at.who).includes("the other smell")
            && !D.walkWords({ ...D.recordOf(at, 3, at.who), left: null }).includes("carried")],
    ]);
}

// ---- 5. the memory --------------------------------------------------------------------------------------------------------------------------------------
sec("5. the memory (the forage act, and what it leaves)");
{
    const nk = KIT.circuit.nk, seed = F.DAY_FORAGE.tryout[0];
    const fg = D.forageOf({ seed, fly: F.flyOf("RECOV-9", KIT), nk }), own = F.runDay({ seed, fly: F.flyOf("RECOV-9", KIT), order: "alt", nk });
    ok("the forage act is stage 3's own day on that life, bit for bit", eq(fg.day, own) && fg.day.visits.length === F.DAY_FORAGE.visits, `${fg.day.visits.length} visits`);
    ok("its bad flower and its two odours are the life's", fg.bad === own.bad && fg.odors.length === 2 && fg.odors[0].length === nk);
    const atNoon = (() => { const fly = F.flyOf("RECOV-9", KIT), life = new F.ForageLife({ order: "alt", nk }).reset(seed); while (!life.done && life.t < O.SWAP_AT) life.advance(fly); return Float64Array.from(fly.w); })();
    ok("the NOON memory is the connections as they stand when the 15th visit begins", eq([...fg.memory.NOON], [...atNoon]) && O.SWAP_AT === 15);
    ok("the END memory is the connections the act leaves, and the two differ for a fly that learns", fg.memory.END.length === fg.memory.NOON.length && !eq([...fg.memory.END], [...fg.memory.NOON]));
    const frozen = D.forageOf({ seed, fly: F.flyOf("FROZEN-9", KIT), nk });
    ok("a still fly's two memories are the same, and are its untouched connections", eq([...frozen.memory.NOON], [...frozen.memory.END]) && frozen.still === true && eq([...frozen.memory.END], [...F.flyOf("FROZEN-9", KIT).w]));
    parts("the read-out checked against the fly's own act (SAME-DRIVE)", [
        ["a still fly is checked at every visit, all equal", frozen.drive.visits === F.DAY_FORAGE.visits && frozen.drive.equal === frozen.drive.visits && frozen.drive.worst === 0],
        ["a learning fly is checked at its first visit only, equal there", fg.drive.visits === 1 && fg.drive.equal === 1 && fg.drive.worst === 0],
        ["forced at every visit, a learning fly's later visits do not agree (the act has taught since)", (() => { const e = D.forageOf({ seed, fly: F.flyOf("RECOV-9", KIT), nk, checkEvery: true }); return e.drive.visits === F.DAY_FORAGE.visits && e.drive.equal < e.drive.visits && e.drive.worst > 0; })()],
        ["a still fly forced the other way is checked once", (() => { const e = D.forageOf({ seed, fly: F.flyOf("FROZEN-9", KIT), nk, checkEvery: false }); return e.drive.visits === 1 && e.drive.equal === 1; })()],
        ["on all 20 made-up lives the learning fly's first visit agrees, every time", range(0, 19).every((k) => { const e = D.forageOf({ seed: D.lifeSeed(k, true), fly: F.flyOf("RECOV-9", KIT), nk }); return e.drive.visits === 1 && e.drive.equal === 1 && e.drive.worst === 0; })],
        ["and the first visit whose read-out can differ at all is visit 2, for every fly: at visit 0 and visit 1 nothing has been taught and no weight has moved", (() => {
            const firstOff = (sd, fly) => { const life = new F.ForageLife({ order: "alt", nk }).reset(sd), s2 = new Float64Array(fly.nm); let t = -1;
                while (!life.done) { const v = life.advance(fly); if (v && v.tick === life.tick && t < 0 && !Object.is(D.driveOf(fly, life.lastX, s2), v.drive)) t = v.t; } return t; };
            const ts = []; for (const nn of ["RECOV-9", "RECOVOFF-9", "PLASTIC-9", "FROZEN-9"]) for (let k = 0; k < 20; k++) ts.push(firstOff(D.lifeSeed(k, true), F.flyOf(nn, KIT)));
            for (let k = 0; k < 20; k++) ts.push(firstOff(D.lifeSeed(k, true), F.flyOf("RECOV-9", KIT).setParams(Float32Array.from([...V, BIAS, 1, 20]))));
            return ts.every((t) => t === -1 || t >= 2) && ts.some((t) => t === 2);
        })()],
        ["a fly whose drift is tiny is caught all the same: the read-out is held bit for bit, not nearly", (() => {
            const tiny = F.flyOf("RECOV-9", KIT).setParams(Float32Array.from([...V, BIAS, 1, 1e-12]));
            const e = D.forageOf({ seed, fly: tiny, nk, checkEvery: true });
            return e.drive.visits === F.DAY_FORAGE.visits && e.drive.equal < e.drive.visits && e.drive.worst > 0 && e.drive.worst < 1e-9;
        })()],
    ]);
    const open = D.forageOf({ seed, fly: null, nk });
    ok("OPEN takes no visit: it has the life's odours and bad flower and no forage day", open.day === null && open.memory.NOON === null && open.bad === fg.bad && eq([...open.odors[0]], [...fg.odors[0]]) && open.drive.visits === 0);
    const w = D.walkerOf(D.armOf("LEARNED"), KIT, fg.memory.END);
    ok("walkerOf is a fresh fly with the memory put back, and nothing else of the forage act", eq([...w.w], [...fg.memory.END]) && w.last === null && D.walkerOf(D.armOf("OPEN"), KIT, null) === null);
    ok("a memory of the wrong size is refused", why(() => D.walkerOf(D.armOf("LEARNED"), KIT, new Float64Array(3))).includes("connections for"));
    const ppl1 = D.kitFor(D.armOf("PPL1"), KIT), cls = L.forageClassesOf(KIT.circuit);
    ok("the PPL1 arm's teachers are 12.2's lesioned ones, and the others' are the kit's", eq(ppl1.teach, L.teachLesioned(KIT.circuit, cls.PPL1)) && !eq(ppl1.teach, KIT.teach) && D.kitFor(D.armOf("LEARNED"), KIT) === KIT && cls.PPL1.length === 3);
    const lesionedDays = range(0, 19).map((k) => [D.lifeSeed(k, true)]).map(([sd]) => [F.goOf(D.forageOf({ seed: sd, fly: D.flyFor(D.armOf("PPL1"), KIT), nk }).day), F.goOf(D.forageOf({ seed: sd, fly: D.flyFor(D.armOf("LEARNED"), KIT), nk }).day)]);
    ok("so the PPL1 arm's fly lives a different forage day from the day's own fly, and the LEARNED arm's fly is the day's own",
        lesionedDays.filter(([a2, b2]) => a2 !== b2).length >= 2 && eq(D.forageOf({ seed, fly: D.flyFor(D.armOf("LEARNED"), KIT), nk }).day, fg.day),
        `${lesionedDays.filter(([a2, b2]) => a2 !== b2).length} of 20 lives differ`);
    parts("the seeds and the lives", [
        ["day k takes walks 5k to 5k+4", eq(D.walksOfDay(0), [0, 1, 2, 3, 4]) && eq(D.walksOfDay(99), [495, 496, 497, 498, 499])],
        ["a day is 0..99", why(() => D.walksOfDay(100)).includes("a day is 0..99")],
        ["the walk and sniff seeds", D.walkSeed(0) === 1820000001 && D.walkSeed(499) === 1820000500 && D.sniffSeed(0) === 1850000001 && D.walkSeed(0, true) === 1810000001 && D.sniffSeed(0, true) === 1860000001],
        ["a walk is 0..499", why(() => D.walkSeed(500)).includes("a walk is 0..499") && why(() => D.sniffSeed(-1)).includes("a walk is 0..499")],
        ["the lives are the day's, and the try-out's are stage 3's", D.lifeSeed(0) === F.DAY_FORAGE.lives[0] && D.lifeSeed(99) === F.DAY_FORAGE.lives[99] && D.lifeSeed(0, true) === F.DAY_FORAGE.tryout[0]],
        ["a day is 0..99, or 0..19 for a try-out", why(() => D.lifeSeed(100)).includes("a day is 0..99") && why(() => D.lifeSeed(20, true)).includes("a day is 0..19")],
        ["the food's source flips at the swap", D.goodAt("NOON", 0) === 1 && D.goodAt("END", 0) === 0 && D.goodAt("NOON", 1) === 0 && D.goodAt("END", 1) === 1],
        ["a time is NOON or END, and a bad flower 0 or 1", why(() => D.goodAt("DUSK", 0)).includes("a time is NOON or END") && why(() => D.goodAt("END", 2)).includes("the bad flower is 0 or 1")],
    ]);
}

// ---- 6. the rows (27.3) ---------------------------------------------------------------------------------------------------------------------------------
sec("6. the rows, the claim and the Brier score");
{
    const mk = (food, other, none) => ({ walks: food + other + none, food, other, none });
    const base = { LEARNED: { NOON: mk(80, 20, 400), END: mk(90, 10, 400) }, FROZEN: { NOON: mk(60, 60, 380), END: mk(60, 60, 380) }, RECOVOFF: { NOON: mk(0, 0, 500), END: mk(3, 2, 495) },
        PPL1: { NOON: mk(70, 70, 360), END: mk(70, 70, 360) }, OPEN: { NOON: mk(200, 200, 100), END: mk(200, 200, 100) } };
    const good = { files: true, counts: base, switches: { both: 60, differed: 40 }, drive: { visits: 3300, equal: 3300, worst: 0 }, want: 3300 };
    const all = D.rowsOf(good);
    ok("every row holds on counts made to hold", D.ROWS.every((r) => all[r] === true), D.ROWS.filter((r) => all[r] !== true).join(", "));
    const claim = D.claimOf(all), brier = D.brierOf(all, claim);
    ok("the claim is SUPPORTED and the Brier score is over the ten rows and FOLLOWS", claim.weighed === true && claim.FOLLOWS === "SUPPORTED" && brier.terms === 11
        && Math.abs(brier.score - D.ROWS.concat("FOLLOWS").reduce((s, k) => s + (X.forecasts[k] - 1) ** 2, 0) / 11) < 1e-12, `${brier.score.toFixed(4)} over ${brier.terms}`);
    const off = (f) => { const g = clone(good); f(g); return D.rowsOf(g); };
    parts("each row misses when its own rule is broken, and no other row moves", [
        ["CHOOSES, just below 0.70", off((g) => { g.counts.LEARNED.END = mk(69, 31, 400); }).CHOOSES === false && off((g) => { g.counts.LEARNED.END = mk(70, 30, 400); }).CHOOSES === true],
        ["NOON, just below 0.70", off((g) => { g.counts.LEARNED.NOON = mk(699, 301, 0); }).NOON === false && off((g) => { g.counts.LEARNED.NOON = mk(70, 30, 0); }).NOON === true],
        ["CHANCE, outside 0.40 to 0.60", off((g) => { g.counts.FROZEN.END = mk(61, 39, 0); }).CHANCE === false && off((g) => { g.counts.FROZEN.END = mk(39, 61, 0); }).CHANCE === false
            && off((g) => { g.counts.FROZEN.END = mk(60, 40, 0); }).CHANCE === true && off((g) => { g.counts.FROZEN.END = mk(40, 60, 0); }).CHANCE === true],
        ["STUCK, above 2% of the walks", off((g) => { g.counts.RECOVOFF.END = mk(6, 5, 489); }).STUCK === false && off((g) => { g.counts.RECOVOFF.END = mk(6, 4, 490); }).STUCK === true],
        ["SWITCH, half or fewer", off((g) => { g.switches = { both: 60, differed: 30 }; }).SWITCH === false && off((g) => { g.switches = { both: 60, differed: 31 }; }).SWITCH === true
            && off((g) => { g.switches = { both: 0, differed: 0 }; }).SWITCH === false],
        ["PPL1, outside 0.40 to 0.60", off((g) => { g.counts.PPL1.END = mk(70, 29, 0); }).PPL1 === false],
        ["OPEN, outside at either time", off((g) => { g.counts.OPEN.NOON = mk(300, 100, 0); }).OPEN === false && off((g) => { g.counts.OPEN.END = mk(100, 300, 0); }).OPEN === false],
        ["FEWER, when LEARNED reaches a source as often as OPEN", off((g) => { g.counts.OPEN.END = mk(90, 10, 400); g.counts.OPEN.NOON = mk(80, 20, 400); }).FEWER === false],
        ["SAME-DRIVE, a visit unchecked, one unequal, or a difference above 0", off((g) => { g.drive.visits = 3299; })["SAME-DRIVE"] === false && off((g) => { g.drive.equal = 3299; })["SAME-DRIVE"] === false
            && off((g) => { g.drive.worst = 1e-18; })["SAME-DRIVE"] === false],
        ["FILES", off((g) => { g.files = false; }).FILES === false],
        ["a row with no walks at all is not held", D.rowsOf({ ...good, counts: { ...base, LEARNED: { NOON: mk(0, 0, 10), END: mk(0, 0, 10) } } }).CHOOSES === false],
    ]);
    parts("the claim and the score", [
        ["one weighed row missing is NOT SUPPORTED", D.claimOf({ ...all, CHOOSES: false }).FOLLOWS === "NOT SUPPORTED"],
        ["a predicted row missing leaves it SUPPORTED", D.claimOf({ ...all, SWITCH: false }).FOLLOWS === "SUPPORTED"],
        ["FILES missing weighs nothing", D.claimOf({ ...all, FILES: false }).weighed === false && D.claimOf({ ...all, FILES: false }).FOLLOWS === "NOT WEIGHED"],
        ["SAME-DRIVE missing weighs nothing", D.claimOf({ ...all, "SAME-DRIVE": false }).weighed === false],
        ["then the score is over the two integrity rows alone", (() => { const r = { ...all, FILES: false }, c = D.claimOf(r), b = D.brierOf(r, c); return b.terms === 2 && Math.abs(b.score - ((0.96 - 0) ** 2 + (0.92 - 1) ** 2) / 2) < 1e-12; })()],
        ["a missed row scores its forecast against 0", (() => { const r = { ...all, SWITCH: false }, b = D.brierOf(r, D.claimOf(r)); return Math.abs(b.each.SWITCH - 0.40 ** 2) < 1e-12 && Math.abs(b.each.FOLLOWS - (0.68 - 1) ** 2) < 1e-12; })()],
    ]);
    const w = (j, who, good2) => ({ j, who, good: good2 });
    ok("countsOf counts by each walk's own food source", eq(D.countsOf([w(0, 1, 1), w(1, 0, 1), w(2, -1, 1), w(3, 0, 0)]), { walks: 4, food: 2, other: 1, none: 1 }));
    ok("shareOf is the share of those that ended at a source, and null when none did", D.shareOf(mk(3, 1, 9)) === 0.75 && D.shareOf(mk(0, 0, 9)) === null);
    const noon = [w(0, 0, 1), w(1, 1, 1), w(2, -1, 1), w(3, 0, 1)], end = [w(0, 1, 0), w(1, 1, 0), w(2, 0, 0), w(3, -1, 0)];
    ok("switchesOf pairs the two times' walks and counts those that went elsewhere", eq(D.switchesOf(noon, end), { both: 2, differed: 1 })
        && why(() => D.switchesOf(noon, end.slice(1))).includes("NOON walks and") && why(() => D.switchesOf(noon, [...end.slice(1), w(9, 0, 0)])).includes("walk 0 against 1"));
}

// ---- 7. the runner --------------------------------------------------------------------------------------------------------------------------------------
sec("7. the runner (tools/flyDayLearnedPlumeRun.mjs)");
{
    const jobs = RUN.jobsOf(false);
    parts("the jobs", [
        ["the registered run is five arms of 100 days, then 12 draws of 20", jobs.length === 5 * 100 + 12 * 20 && jobs.filter((j) => j.kind === "arm").length === 500],
        ["arm jobs come first, in 27.2's order of arms and days", eq(jobs.slice(0, 3), [{ kind: "arm", arm: "LEARNED", k: 0 }, { kind: "arm", arm: "LEARNED", k: 1 }, { kind: "arm", arm: "LEARNED", k: 2 }])
            && eq(jobs[499], { kind: "arm", arm: "OPEN", k: 99 }) && eq(jobs[500], { kind: "draw", draw: 1, k: 0 })],
        ["the try-out is 20 days, and its draws only as many", RUN.jobsOf(true).filter((j) => j.kind === "arm").length === 5 * 20 && RUN.jobsOf(true).filter((j) => j.kind === "draw").length === 12 * 20],
        ["fewer days asked for gives fewer of both", RUN.jobsOf(true, { days: 3 }).length === 5 * 3 + 12 * 3],
        ["every job has its own id", new Set(jobs.map(RUN.idOf)).size === jobs.length && RUN.idOf(jobs[0]) === "arm:LEARNED:0" && RUN.idOf(jobs[500]) === "draw:1:0"],
        ["assemble puts them back in order", eq(RUN.assemble(jobs.slice(0, 3), [jobs[2], jobs[0], jobs[1]].map((j) => ({ ...j }))).map(RUN.idOf), jobs.slice(0, 3).map(RUN.idOf))],
        ["a result that came twice, one missing, or one no job asked for, is refused", why(() => RUN.assemble(jobs.slice(0, 2), [jobs[0], jobs[0]])).includes("came back twice")
            && why(() => RUN.assemble(jobs.slice(0, 2), [jobs[0]])).includes("came back missing") && why(() => RUN.assemble(jobs.slice(0, 1), [jobs[0], jobs[1]])).includes("a result no job asked for")],
    ]);
    const M = { kit: KIT, plume: RIBBON, tryout: true, walks: 2 };
    const arm = RUN.runArmJob({ arm: "LEARNED", k: 0 }, M), frozen = RUN.runArmJob({ arm: "FROZEN", k: 0 }, M), open = RUN.runArmJob({ arm: "OPEN", k: 0 }, M), draw = RUN.runDrawJob({ draw: 3, k: 0 }, M);
    parts("an arm's day, end to end on a made-up kit and a made-up plume", [
        ["its fields", eq(Object.keys(arm).sort(), ["arm", "bad", "day", "drive", "k", "kept", "kind", "seed", "still", "walks"]) && arm.kind === "arm" && arm.seed === F.DAY_FORAGE.tryout[0]],
        ["two times of as many walks as asked, on their own seeds", D.TIMES.every((t) => arm.walks[t].length === 2) && arm.walks.NOON[0].seed === D.walkSeed(0, true) && arm.walks.END[1].j === 1],
        ["each walk knows the food's source at its time", D.TIMES.every((t) => arm.walks[t].every((w) => w.good === D.goodAt(t, arm.bad)))],
        ["its forage day is stage 3's, as a bit string with its return and ticks", (() => { const own = F.runDay({ seed: arm.seed, fly: F.flyOf("RECOV-9", KIT), order: "alt", nk: KIT.circuit.nk });
            return arm.day.g === F.goOf(own) && arm.day.ret === own.ret && arm.day.ticks === own.ticks; })()],
        ["a fly that learns walks different walks at the two times", !eq(arm.walks.NOON.map((w) => [w.n, w.who, w.through]), arm.walks.END.map((w) => [w.n, w.who, w.through]))],
        ["the still arm is still, the learning one is not", frozen.still === true && arm.still === false && frozen.drive.visits === F.DAY_FORAGE.visits && arm.drive.visits === 1],
        ["a still fly walks the same walk at both times", eq(frozen.walks.NOON.map((w) => w.n), frozen.walks.END.map((w) => w.n))],
        ["OPEN has no forage day and lets every sniff through", open.day === null && open.walks.END.every((w) => w.sniffs === w.through) && eq(open.walks.NOON.map((w) => w.n), open.walks.END.map((w) => w.n))],
        ["day 0 of the LEARNED arm keeps its first walk at each time, and the others keep none", D.TIMES.every((t) => arm.kept[t] && arm.kept[t].j === 0) && eq(frozen.kept, {}) && eq(open.kept, {})],
        ["a day no walk is kept from keeps none", eq(RUN.runArmJob({ arm: "LEARNED", k: 2 }, M).kept, {})],
        ["a draw's day is counted only", eq(Object.keys(draw).sort(), ["bad", "counts", "draw", "k", "kind", "seed"]) && D.TIMES.every((t) => draw.counts[t].walks === 2)],
        ["each draw walks on its own fly: draw 9 is the day's own fly, and draw 3 is another", eq(RUN.runDrawJob({ draw: 9, k: 0 }, M).counts.END, D.countsOf(arm.walks.END))
            && !eq(RUN.runDrawJob({ draw: 3, k: 0 }, M).counts, RUN.runDrawJob({ draw: 9, k: 0 }, M).counts)],
        ["the kit is refused unless the three forage files are the committed ones", why(() => RUN.kitOf(() => Buffer.from("{}"))).includes("is not the committed file")],
        ["an unknown job kind is refused", why(() => RUN.runJob({ kind: "what" }, M)).includes("no job kind what")],
    ]);
    const kept = arm.kept.END, cols = Object.fromEntries(D.COLUMNS.map((f) => { const b = Buffer.from(kept.columns[f], "base64"); return [f, new Float64Array(b.buffer, b.byteOffset, kept.n)]; }));
    const sniff = Buffer.from(kept.sniff, "base64"), turn = Buffer.from(kept.turn, "base64");
    const w0 = arm.walks.END[0];
    ok("a kept walk's bytes are its own samples: six columns of float64, a turn byte and a sniff byte each, the smell above 0 exactly where the sniff got through",
        kept.n === w0.n && sniff.length === kept.n && turn.length === kept.n && D.COLUMNS.every((f) => cols[f].length === kept.n)
        && range(0, kept.n - 1).every((i) => (cols.odour[i] > 0) === (sniff[i] === D.SNIFF.THROUGH)) && sniff.reduce((s, x) => s + (x > 0 ? 1 : 0), 0) === w0.sniffs);
    const A = (a) => RUN.argsOf(a);
    parts("the command line, and its refusals (nothing is run here)", [
        ["the registered run", eq(A(["--registered", "--out", "x.json"]), { ok: true, out: "x.json", tryout: false, workers: Math.min(4, (await import("node:os")).cpus().length), days: 100, walks: 5 })],
        ["the try-out, with its own days and walks", eq(A(["--tryout", "--days", "3", "--walks", "2", "--workers", "2", "--out", "x"]), { ok: true, out: "x", tryout: true, workers: 2, days: 3, walks: 2 })],
        ["one of --registered and --tryout, not both and not neither", A(["--out", "x"]).ok === false && A(["--registered", "--tryout", "--out", "x"]).ok === false],
        ["--out is needed, and is not a flag, known or not", A(["--registered"]).ok === false && A(["--registered", "--out", "--tryout"]).ok === false
            && A(["--registered", "--out", "--registered"]).ok === false && A(["--registered", "--out", "--nope"]).ok === false],
        ["the registered run takes no --days or --walks: it is 27.2's", A(["--registered", "--out", "x", "--days", "3"]).ok === false && A(["--registered", "--out", "x", "--walks", "1"]).ok === false],
        ["--days and --walks are bounded", A(["--tryout", "--out", "x", "--days", "21"]).ok === false && A(["--tryout", "--out", "x", "--walks", "6"]).ok === false && A(["--tryout", "--out", "x", "--days", "0"]).ok === false],
        ["--workers is a whole number from 1", A(["--registered", "--out", "x", "--workers", "0"]).ok === false && A(["--registered", "--out", "x", "--workers", "two"]).ok === false],
        ["an unknown flag is refused", A(["--registered", "--out", "x", "--fast"]).ok === false],
    ]);
    const src = read("tools/flyDayLearnedPlumeRun.mjs");
    ok("the runner refuses to overwrite a run file, and writes it only if it is not there", src.includes("exists; a run file is not overwritten") && src.includes('{ flag: "wx" }'));
    ok("the runner prints no row", !/HOLDS|MISSES|SUPPORTED/.test(src.replace(/^\/\/.*$/gm, "")));
    const headOn = (o) => RUN.headOf(o, { sha: F.DAY_FORAGE.sha256, gzip: { bytes: 1, sha256: "a" }, unpacked: { bytes: 2, sha256: "b" }, modules: {} }), head = headOn({ tryout: false, days: 100, walks: 5 });
    ok("the file's head says what was run, on what", head.round === X.round && head.stage === "15a" && head.tryout === false && head.days === 100 && eq(head.arms, D.ARM_NAMES)
        && head.seeds.walk0 === D.walkSeed(0) && head.forage.circuit.sha256 === F.DAY_FORAGE.sha256.circuit && eq(head.sources, D.SOURCES));
    const small = headOn({ tryout: true, days: 3, walks: 2 });
    ok("and says the days and the walks a day it was actually given, and whose seeds they were", small.days === 3 && small.walksADay === 2 && small.tryout === true
        && small.seeds.walk0 === D.walkSeed(0, true) && small.seeds.sniff0 === D.sniffSeed(0, true) && small.seeds.life0 === D.lifeSeed(0, true));
}

// ---- 8. the reader --------------------------------------------------------------------------------------------------------------------------------------
sec("8. the reader (tools/flyDayStage15aAgg.mjs) end to end on made-up records");
{
    const DAYS = 3, WANT = Object.freeze({ ...AG.WANT, days: DAYS, jobs: RUN.jobsOf(false, { days: DAYS }) });
    const SHA3 = AG.WANT.held.stage3.sha256;
    /** A made-up stage 3 record: the days' flowers and bad flowers, and the three committed flies' decisions on them. */
    function fakeStage3(runJobs) {
        const days = range(0, DAYS - 1).map((k) => ({ seed: D.lifeSeed(k), bad: k % 2, alt: "01".repeat(15) })), results = [];
        for (const job of runJobs) if (job.kind === "arm" && job.day) { const fly = AG.committedFly(D.armOf(job.arm)); if (fly) results.push({ fly, seed: job.seed, alt: { ...job.day } }); }
        return { days, results };
    }
    /** A made-up registered-shaped record whose counts are made to hold, with real bytes for its kept walks. */
    function fakeRun(tweak = () => {}) {
        const jobs = [];
        for (const a of D.ARMS) for (let k = 0; k < DAYS; k++) {
            const bad = k % 2, arm = a.name, job = { kind: "arm", arm, k, seed: D.lifeSeed(k), bad, still: arm === "FROZEN", drive: { visits: arm === "FROZEN" ? 30 : a.fly === null ? 0 : 1, equal: arm === "FROZEN" ? 30 : a.fly === null ? 0 : 1, worst: 0 }, walks: {}, kept: {} };
            job.day = a.fly === null ? null : { g: "01".repeat(15), ret: 0.1, ticks: 5000 };
            for (const t of D.TIMES) {
                const good = D.goodAt(t, bad);
                job.walks[t] = D.walksOfDay(k).map((j, i) => {
                    const who = arm === "LEARNED" ? (i < 2 ? good : -1) : arm === "FROZEN" ? (i < 2 ? i : -1) : arm === "RECOVOFF" ? -1 : arm === "PPL1" ? (i < 2 ? i : -1) : (i < 4 ? i % 2 : -1);
                    const n = who < 0 ? X.samples : 500 + i;
                    return { j, seed: D.walkSeed(j), sniffSeed: D.sniffSeed(j), n, who, good, found: who >= 0, sniffs: 100, through: 40 };
                });
                if (arm === X.kept.arm && X.kept.days.includes(k)) {
                    const w = job.walks[t][X.kept.inDay], nn = w.n, odour = new Float64Array(nn), sniff = new Uint8Array(nn), x = new Float64Array(nn), y = new Float64Array(nn);
                    for (let i = 0; i < w.sniffs; i++) { sniff[i] = i < w.through ? D.SNIFF.THROUGH : D.SNIFF.BLOCKED; odour[i] = i < w.through ? 0.5 : 0; }
                    x[nn - 1] = D.SOURCES[w.who].cm; y[nn - 1] = 0;
                    const b64 = (a2) => Buffer.from(a2.buffer, a2.byteOffset, a2.byteLength).toString("base64");
                    job.kept[t] = { j: w.j, good, n: nn, columns: Object.fromEntries(D.COLUMNS.map((f) => [f, b64(f === "odour" ? odour : f === "x" ? x : f === "y" ? y : new Float64Array(nn))])),
                        turn: Buffer.from(new Uint8Array(nn)).toString("base64"), sniff: Buffer.from(sniff).toString("base64") };
                }
            }
            jobs.push(job);
        }
        for (const s of F.DAY_FORAGE.draws) for (let k = 0; k < DAYS; k++)
            jobs.push({ kind: "draw", draw: s, k, seed: D.lifeSeed(k), bad: k % 2, counts: Object.fromEntries(D.TIMES.map((t) => [t, { walks: 5, food: 3, other: 1, none: 1 }])) });
        const run = { round: X.round, stage: "15a", section: 27, registration: X.registration, path: "node", tryout: false, copy: { file: "vendor/plume/x", gzip: { ...AG.WANT.copy.gzip }, unpacked: { ...AG.WANT.copy.unpacked } },
            forage: Object.fromEntries(Object.entries(F.DAY_FORAGE.files).map(([k, rel]) => [k, { file: rel, sha256: F.DAY_FORAGE.sha256[k] }])), days: DAYS, walksADay: 5, arms: D.ARM_NAMES, times: D.TIMES,
            sources: D.SOURCES, samples: X.samples, seeds: { life0: D.lifeSeed(0), walk0: D.walkSeed(0), sniff0: D.sniffSeed(0) }, modules: {}, jobs, workers: 4,
            machine: { cores: 4, load: { before: [1, 1, 1], after: [1, 1, 1] } }, seconds: 12, node: "v22", commit: "abc", dirty: false };
        tweak(run);
        return run;
    }
    const run = fakeRun(), st3 = fakeStage3(run.jobs);   // the committed record is fixed: a doctored run is held to this one, not to itself
    const r = AG.readStage15a({ run, stage3: st3, sha3: SHA3, bytes: 99, want: WANT });
    ok("FILES holds on a made-up record built to hold", r.rows.FILES === true, r.lines[1].slice(0, 300));
    ok("SAME-DRIVE holds, counting every visit of the still arm and the first of the rest", r.rows["SAME-DRIVE"] === true, r.lines[2]);
    ok("every other row holds, and the claim is SUPPORTED", D.ROWS.every((k) => r.rows[k] === true) && r.claim.FOLLOWS === "SUPPORTED" && r.brier.terms === 11,
        D.ROWS.filter((k) => r.rows[k] !== true).join(", ") || r.claim.FOLLOWS);
    const bad = (f) => AG.readStage15a({ run: fakeRun(f), stage3: st3, sha3: SHA3, bytes: 1, want: WANT });
    parts("FILES refuses every way the file can be wrong", [
        ["another round or section", bad((x) => { x.round = "other"; }).rows.FILES === false && bad((x) => { x.section = 26; }).rows.FILES === false],
        ["another registration commit", bad((x) => { x.registration = { ...x.registration, registeredAt: "0000" }; }).rows.FILES === false],
        ["a try-out", bad((x) => { x.tryout = true; }).rows.FILES === false],
        ["another number of days or walks", bad((x) => { x.days = 2; }).rows.FILES === false && bad((x) => { x.walksADay = 4; }).rows.FILES === false],
        ["another copy of the plume: either file, either its size or its sha256", bad((x) => { x.copy.gzip = { bytes: 1, sha256: "x" }; }).rows.FILES === false
            && bad((x) => { x.copy.gzip.bytes += 1; }).rows.FILES === false && bad((x) => { x.copy.unpacked.sha256 = "x"; }).rows.FILES === false
            && bad((x) => { x.copy.unpacked.bytes += 1; }).rows.FILES === false && bad((x) => { delete x.copy.unpacked; }).rows.FILES === false],
        ["a forage file that is not the committed one", bad((x) => { x.forage.circuit.sha256 = "x"; }).rows.FILES === false && bad((x) => { x.forage.recover.file = "other"; }).rows.FILES === false],
        ["a job missing, doubled or out of order", bad((x) => { x.jobs.pop(); }).rows.FILES === false && bad((x) => { x.jobs = [x.jobs[1], x.jobs[0], ...x.jobs.slice(2)]; }).rows.FILES === false],
        ["a life that is not the day's", bad((x) => { x.jobs[0].seed += 1; }).rows.FILES === false],
        ["a bad flower that is not stage 3's, on an arm's day or a draw's", bad((x) => { x.jobs[0].bad = 1 - x.jobs[0].bad; }).rows.FILES === false
            && bad((x) => { x.jobs[5 * DAYS].bad = 1 - x.jobs[5 * DAYS].bad; }).rows.FILES === false],
        ["a forage day that is not stage 3's committed day for that fly", bad((x) => { x.jobs[0].day.g = "1" + x.jobs[0].day.g.slice(1); }).rows.FILES === false
            && bad((x) => { x.jobs[0].day.ticks += 1; }).rows.FILES === false],
        ["OPEN given a forage day, or an arm without one", bad((x) => { x.jobs[4 * DAYS].day = { g: "0".repeat(30), ret: 0, ticks: 1 }; }).rows.FILES === false && bad((x) => { x.jobs[0].day = null; }).rows.FILES === false],
        ["a still flag on the wrong arm", bad((x) => { x.jobs[0].still = true; }).rows.FILES === false && bad((x) => { x.jobs[DAYS].still = false; }).rows.FILES === false],
        ["a walk on the wrong seed or sniff stream, or out of order", bad((x) => { x.jobs[0].walks.END[0].seed += 1; }).rows.FILES === false
            && bad((x) => { x.jobs[0].walks.END[0].sniffSeed += 1; }).rows.FILES === false && bad((x) => { x.jobs[0].walks.END.reverse(); }).rows.FILES === false],
        ["a walk missing from a time, one too many, or a time missing", bad((x) => { x.jobs[0].walks.END.pop(); }).rows.FILES === false
            && bad((x) => { x.jobs[0].walks.END.push({ ...x.jobs[0].walks.END[0] }); }).rows.FILES === false && bad((x) => { delete x.jobs[0].walks.NOON; }).rows.FILES === false],
        ["a walk whose outcome is not one", bad((x) => { x.jobs[0].walks.END[0].who = 2; }).rows.FILES === false && bad((x) => { x.jobs[0].walks.END[0].found = !x.jobs[0].walks.END[0].found; }).rows.FILES === false
            && bad((x) => { x.jobs[0].walks.END[4].n = 10; }).rows.FILES === false],
        ["a walk that reached neither source and yet stopped early", bad((x) => { x.jobs[0].walks.END[3].n = 200; }).rows.FILES === false],
        ["a walk told the wrong food source, kept or not", bad((x) => { x.jobs[0].walks.END[0].good = 1 - x.jobs[0].walks.END[0].good; }).rows.FILES === false
            && bad((x) => { x.jobs[0].walks.END[3].good = 1 - x.jobs[0].walks.END[3].good; }).rows.FILES === false],
        ["more through than sniffed, or more sniffs than samples", bad((x) => { x.jobs[0].walks.END[3].through = 500; }).rows.FILES === false && bad((x) => { x.jobs[0].walks.END[3].sniffs = 99999; }).rows.FILES === false],
        ["a kept walk missing, mismatched, or whose bytes do not agree", bad((x) => { delete x.jobs[0].kept.END; }).rows.FILES === false && bad((x) => { x.jobs[0].kept.END.n += 1; }).rows.FILES === false
            && bad((x) => { x.jobs[0].kept.END.sniff = Buffer.from(new Uint8Array(1)).toString("base64"); }).rows.FILES === false
            && bad((x) => { x.jobs[0].kept.END.turn = ""; }).rows.FILES === false && bad((x) => { x.jobs[0].kept.END.columns.on = ""; }).rows.FILES === false
            && bad((x) => { const k0 = x.jobs[0].kept.END; k0.turn = Buffer.alloc(k0.n + 5).toString("base64"); }).rows.FILES === false
            && bad((x) => { const k0 = x.jobs[0].kept.END; k0.columns.on = Buffer.alloc(8 * (k0.n + 5)).toString("base64"); }).rows.FILES === false],
        ["a kept walk whose bytes count different sniffs from the walk", bad((x) => { x.jobs[0].walks.END[0].through -= 1; }).rows.FILES === false
            && bad((x) => { x.jobs[0].walks.END[0].sniffs -= 1; }).rows.FILES === false],
        ["a kept walk whose smell and sniff disagree", bad((x) => { const k0 = x.jobs[0].kept.END, b = Buffer.from(k0.columns.odour, "base64"), v = new Float64Array(b.buffer, b.byteOffset, k0.n); v[0] = 0; k0.columns.odour = b.toString("base64"); }).rows.FILES === false],
        ["a kept walk that did not end where the walk says", bad((x) => { const k0 = x.jobs[0].kept.END, b = Buffer.from(k0.columns.x, "base64"), v = new Float64Array(b.buffer, b.byteOffset, k0.n); v[k0.n - 1] = 20; k0.columns.x = b.toString("base64"); }).rows.FILES === false],
        ["a kept walk on a day none was asked for", bad((x) => { x.jobs[2].kept = clone(x.jobs[0].kept); }).rows.FILES === false],
        ["a draw's counts that do not add up", bad((x) => { x.jobs[5 * DAYS].counts.END.food = 9; }).rows.FILES === false],
        ["stage 3's record that is not the committed one", AG.readStage15a({ run, stage3: st3, sha3: "x".repeat(64), bytes: 1, want: WANT }).rows.FILES === false],
    ]);
    const nf = bad((x) => { x.jobs.pop(); });
    ok("when FILES misses, nothing else is weighed and the score is over the two integrity rows", nf.rows.FILES === false && nf.claim.FOLLOWS === "NOT WEIGHED" && nf.brier.terms === 2
        && nf.counts === null && nf.lines.some((l) => l.includes("FILES MISSED")));
    const nd = bad((x) => { x.jobs[0].drive.equal = 0; });
    ok("SAME-DRIVE misses when the read-out is not the fly's own, and nothing else is weighed", nd.rows.FILES === true && nd.rows["SAME-DRIVE"] === false && nd.claim.FOLLOWS === "NOT WEIGHED"
        && nd.brier.terms === 2 && nd.lines.some((l) => l.includes("SAME-DRIVE MISSED")));
    const nw = bad((x) => { x.jobs[0].drive.worst = 1e-20; });
    ok("a difference above 0 misses it too", nw.rows["SAME-DRIVE"] === false);
    const miss = bad((x) => { for (const job of x.jobs) if (job.kind === "arm" && job.arm === "LEARNED") for (const w of job.walks.END) if (w.who >= 0 && w.j !== job.k * X.walksADay + X.kept.inDay) w.who = 1 - w.good; });
    ok("CHOOSES misses when the learned fly goes to the other source, and the claim is NOT SUPPORTED", miss.rows.CHOOSES === false && miss.claim.FOLLOWS === "NOT SUPPORTED" && miss.rows.FILES === true);
    ok("the read's lines name every row once, in the note's order", D.ROWS.concat("FOLLOWS").every((k) => r.lines.some((l) => l.startsWith(k + " ") || l.startsWith("THE CLAIM: FOLLOWS"))));
    const want2 = ["(reported) each arm, at each time", "the west source", "sniffs a walk", "D (the approach rate on good visits", "all 12 RECOV draws", "(reported) kept:", "(reported) the file:"];
    ok("it reports what 27.3 says it reports", want2.every((s) => r.lines.some((l) => l.includes(s))), want2.filter((s) => !r.lines.some((l) => l.includes(s))).join(" | "));
    const dw = AG.dWindows(run, "LEARNED", st3);
    ok("the reported D uses stage 3's own flowers and windows", dw.n === DAYS && Object.keys(dw.d).join(",") === Object.keys(X.windows).join(",") && Object.values(dw.d).every((v) => v === null || Number.isFinite(v)));
    ok("the standard error is the share's own", Math.abs(AG.seOf({ food: 90, other: 10 }) - Math.sqrt(0.9 * 0.1 / 100)) < 1e-12 && AG.seOf({ food: 0, other: 0 }) === null);
    ok("committedFly names the three arms stage 3 ran and no other", D.ARM_NAMES.map((a) => AG.committedFly(D.armOf(a))).join(",") === "RECOV-9,FROZEN-9,RECOVOFF-9,,");
    const src = read("tools/flyDayStage15aAgg.mjs");
    ok("the reader reads one file and the committed record, and runs nothing", src.includes("<node json>") && !/runTrial|walkOf\(/.test(src.replace(/^\/\/.*$/gm, "")));
}

finish();
