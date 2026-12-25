// WebGLEngine/tools/ship/flyDayFollow-selfcheck.mjs -- UNNUMBERED. The PURE gate of A Day in the Life, stage 15b, the walk it learned in the day and on the page
// (brain/FLY_DAY_DEMO_WIP.md section 28): brain/flyDayFollow.mjs (the constants against values written here and against section 28's words; the day's walk; the seven-act clock; the record and its two
// comparisons; the rows, the claim and the Brier score), brain/flyDayFollowPage.mjs (its three views on stand-in canvases, the act end to end on a made-up plume and a made-up kit, the memory it is
// handed and leaves, and the day's act), the runner tools/flyDayFollowRun.mjs (its jobs, a day end to end, its command line and its refusals) and the reader tools/flyDayStage15bAgg.mjs end to end on
// made-up records (each row both ways, FILES's refusals, the lines).
// NOTHING HERE RUNS A WALK IN THE REAL COPY OF THE PLUME, READS A REGISTERED FORAGE LIFE, OR READS A RUN'S RECORD OF ANY STAGE: every plume is made up here (a pair of straight ribbons), every circuit,
// fly, day and record is made up here, and every life is one of stage 3's try-out lives or a made-up seed. The registered seeds are drawn from only to say which seed a walk or a life takes, and the
// made-up records carry them as data. One committed file is opened, section 28, read as text; the four held records are hashed and never read.
// SABOTAGE LOG: tools/flyDayFollowSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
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
const near = (a, b, tol = 1e-9) => typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= tol;
const why = (fn) => { try { fn(); return ""; } catch (e) { return String(e.message); } };
const awhy = async (fn) => { try { await fn(); return ""; } catch (e) { return String(e.message); } };
const sha = (b) => createHash("sha256").update(b).digest("hex");
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const J2 = (x) => JSON.parse(JSON.stringify(x));

const Y = await import("../../brain/flyDayFollow.mjs");
const D = await import("../../brain/flyDayLearnedPlume.mjs");
const F = await import("../../brain/flyDayForage.mjs");
const P = await import("../../brain/flyPlume.mjs");
const Pl = await import("../../brain/flyDayPlume.mjs");
const Wh = await import("../../brain/flyDayWhole.mjs");
const PG = await import("../../brain/flyDayFollowPage.mjs");
const RUN = await import("../flyDayFollowRun.mjs");
const AG = await import("../flyDayStage15bAgg.mjs");
const C = Y.DAY_FOLLOW;
const NOTE = read(C.registration.note), SEC = NOTE.slice(NOTE.indexOf("## 28. STAGE 15b REGISTRATION"), NOTE.indexOf("\n## 29.") < 0 ? NOTE.length : NOTE.indexOf("\n## 29."));

// ---- the made-up world ----------------------------------------------------------------------------------------------------------------------------------
/** A made-up mushroom body and its flies: 40 Kenyon cells, 4 output neurons, 6 dopamine neurons. Nothing committed is read (15a's gate's kit). */
const V = Object.freeze([0.9, -0.9, 0.4, -0.4]), BIAS = 2.5;
function fakeKit() {
    const nk = 40, nm = 4, nd = 6, edges = [], dm = [];
    for (let k = 0; k < nk; k++) for (let m = 0; m < nm; m++) if ((k + 2 * m) % 3 === 0) edges.push([k, m, 1 + ((k * 7 + m) % 5)]);
    for (let d = 0; d < nd; d++) for (let m = 0; m < nm; m++) if ((d + m) % 2 === 0) dm.push([d, m, 2 + ((d * 3 + m) % 4)]);
    const fam = Object.freeze([1, 1, 1, 2, 2, 2]), circuit = Object.freeze({ nk, nm, nd, types: Object.freeze(["a", "b", "c", "d"]), edges: Object.freeze(edges), dm: Object.freeze(dm), fam });
    const teach = F.teachOf(circuit), weights = { "PLASTIC-9": Float32Array.from([...V, BIAS, 1]), "FROZEN-9": Float32Array.from([...V, BIAS]) };
    for (const s of F.DAY_FORAGE.draws) { weights[`RECOV-${s}`] = Float32Array.from([...V, BIAS + (s - 9) * 0.6, 1, 1]); weights[`PLASTIC-${s}`] = weights["PLASTIC-9"]; weights[`FROZEN-${s}`] = weights["FROZEN-9"]; }
    return { circuit, teach, hand: F.handOf(circuit, teach), handB: F.handBOf(F.handOf(circuit, teach)), weights };
}
const KIT = fakeKit();
/** Two straight ribbons of steady odour, 30 pixels either side of each source's own column: a made-up plume a fly can actually climb (15a's gate's). */
const RIBBON = Object.freeze({ kind: "ribbon", rows: P.PLUME.frame.rows, cols: P.PLUME.frame.cols, frames: P.PLUME.frame.frames, at: (y, x) => (Math.abs(x - P.PLUME.frame.midCol) <= 30 ? 1 : 0) });
/** A stand-in 2D canvas: its paths, texts, images and rectangles, each with the style it was drawn in (11b's gate's). */
function standIn(w, h, { keep = true } = {}) {
    const cv = { width: w, height: h, ink: [], texts: [], images: [], rects: [], boxes: [], calls: 0, puts: 0, image: null }, o = {}; let pth = [], dash = [], depth = 0;
    const style = () => ({ stroke: o.strokeStyle, fill: o.fillStyle, width: o.lineWidth, alpha: o.globalAlpha, dash: dash.slice(), depth }), put = (op) => { if (keep) cv.ink.push({ op, path: pth, ...style() }); };
    const G = { beginPath: () => { pth = []; }, moveTo: (x, y) => { if (keep) pth.push(["M", x, y]); }, lineTo: (x, y) => { if (keep) pth.push(["L", x, y]); }, arc: (...a) => { if (keep) pth.push(["A", ...a]); }, rect: (...a) => { if (keep) pth.push(["R", ...a]); }, closePath: () => { if (keep) pth.push(["Z"]); },
        stroke: () => put("stroke"), fill: () => put("fill"), clip: () => put("clip"), save: () => { depth++; }, restore: () => { depth--; }, setLineDash: (a) => { dash = a.slice(); },
        fillText: (s, x, y) => { if (keep) cv.texts.push({ s, x, y, align: o.textAlign, fill: o.fillStyle }); }, fillRect: (...a) => { if (keep) cv.rects.push({ a, fill: o.fillStyle, alpha: o.globalAlpha }); }, strokeRect: (...a) => { if (keep) cv.boxes.push(a); },
        createImageData: (a, b) => ({ width: a, height: b, data: new Uint8ClampedArray(4 * a * b) }), putImageData: (im, x, y) => { cv.image = im; cv.puts++; cv.putAt = [x, y]; }, drawImage: (...a) => { if (keep) cv.images.push({ a, depth, smooth: o.imageSmoothingEnabled }); } };
    const ctx = new Proxy(o, { get: (t, k) => { if (k in G) { cv.calls++; return G[k]; } return t[k]; }, set: (t, k, v) => { t[k] = v; return true; } });
    cv.getContext = (kind) => (kind === "2d" ? ctx : null);
    return cv;
}
const three = (o) => ({ world: standIn(480, 270, o), eye: standIn(480, 270, o), gf: standIn(480, 120, o) });
const said = (cv, s) => cv.texts.find((t) => t.s === s);
/** A made-up copy of the plume, as the page's picture reads one. */
const PIC = Object.freeze({ ...RIBBON, nx: 12, ny: 10, block: 6, q: new Uint8Array(12 * 10 * 4) });

// ---- 1. the constants ------------------------------------------------------------------------------------------------------------------------------------
sec("1. the constants (28.2, 28.3, 28.4), against values written here");
{
    parts("the registration", [["section 28", C.registration.section === 28], ["registered at eb894d193", C.registration.registeredAt === "eb894d193"], ["the note", C.registration.note === "brain/FLY_DAY_DEMO_WIP.md"],
        ["FILES alone is integrity", eq(C.registration.integrity, ["FILES"])], ["the five weighed", eq(C.registration.weighed, ["SAME-15a", "WALKS", "DAY", "MEMORY", "D3-FOLLOW"])], ["the claim IN-DAY-15b", C.registration.claim === "IN-DAY-15b"]]);
    ok("the six rows, in the note's order", eq(Y.ROWS, ["FILES", "SAME-15a", "WALKS", "DAY", "MEMORY", "D3-FOLLOW"]));
    ok("28.4's forecasts", eq(C.forecasts, { FILES: 0.96, "SAME-15a": 0.90, WALKS: 0.90, DAY: 0.88, MEMORY: 0.92, "D3-FOLLOW": 0.92, "IN-DAY-15b": 0.67 }));
    parts("28.2's choices", [["the act is follow", C.act === "follow"], ["after forage", C.after === "forage"], ["100 days in node", C.nodeDays === 100], ["ten days on the page", eq(C.days, range(0, 9))],
        ["days 0 and 1 whole", eq(C.kept, [0, 1])], ["the day's own fly is LEARNED", C.arm === "LEARNED"], ["the try-out's two days", eq(C.tryDays, [0, 1])], ["20 try-out lives to choose from", C.tryout === 20],
        ["20.3's bounds, unchanged", eq(C.bounds, { median: 6.67, p95: 13.3, tol: 1e-9 })], ["the two files", eq(C.files, { node: "brain/flyDay-stage15b.node.json", page: "brain/flyDay-stage15b-page.json" })]]);
    parts("the four records it is held to", [["15a's", eq(C.held.node15a, { file: "brain/flyDay-stage15a.node.json", commit: "245d47320", sha256: "c92ccd2343d4be64bb85e019db79e8b34124ef5ad7c503a543946c930baed6c7" })],
        ["11b's", eq(C.held.node11b, { file: "brain/flyDay-stage11b.node.json", commit: "bef80ff38", sha256: "85922dbafe38958f1278a46f33ca2fc855deaf87fb545392c64fb0fb5abba511" })],
        ["stage 8's", eq(C.held.node8, { file: "brain/flyDay-stage8.node.json", commit: "81a3fee28", sha256: "78fb939449f55fb81a041b782ca2d870c97188c38c2e9eddf421994a059f9fec" })],
        ["stage 3's key, 15a's own", eq(C.held.stage3, D.LEARNED_PLUME.held.stage3)]]);
    ok("the four held records on disk are the committed ones (their bytes' sha256s, never their contents)", Object.values(C.held).every((h) => sha(fs.readFileSync(path.join(ENG, h.file))) === h.sha256));
    ok("the five arms are 15a's, in 15a's order", eq(Y.ARM_NAMES, D.ARM_NAMES) && Y.ARMS === D.ARMS);
}

// ---- 2. the day's walk -----------------------------------------------------------------------------------------------------------------------------------
sec("2. the day's walk, and the two runs' lists (28.2)");
{
    ok("day k's walk is 15a's walk 5k, the first of that day's five", range(0, 9).every((k) => Y.walkOfDay(k) === 5 * k) && Y.walkOfDay(99) === 495);
    const w0 = Y.dayWalk(0), w7 = Y.dayWalk(7), t0 = Y.dayWalk(0, { tryout: true });
    parts("dayWalk: the day, the walk, its two seeds and its arm", [["day 0", eq(w0, { k: 0, j: 0, arm: "LEARNED", seed: 1820000001, sniffSeed: 1850000001 })], ["day 7", eq(w7, { k: 7, j: 35, arm: "LEARNED", seed: 1820000036, sniffSeed: 1850000036 })],
        ["another arm", Y.dayWalk(3, { arm: "OPEN" }).arm === "OPEN"], ["the try-out's own family", eq(t0, { k: 0, j: 0, arm: "LEARNED", seed: 1810000001, sniffSeed: 1860000001 })],
        ["a day past the hundredth is refused", /a day is 0\.\.99/.test(why(() => Y.dayWalk(100)))], ["a try-out day past the twentieth is refused", /a day is 0\.\.19/.test(why(() => Y.dayWalk(20, { tryout: true })))]]);
    const rw = Y.runWalks(), pw = Y.pageWalks();
    parts("node's 140 walks: 100 days by the day's own fly, ten of them by the other four arms", [["140", rw.length === 140], ["the first hundred are the day's own fly", rw.slice(0, 100).every((w, k) => w.arm === C.arm && w.k === k)],
        ["then the other four arms on days 0 to 9", rw.slice(100).every((w) => w.arm !== C.arm && w.k < 10)], ["each arm once a day", new Set(rw.map((w) => `${w.k}:${w.arm}`)).size === 140],
        ["the try-out's two days", Y.runWalks(true).length === 10]]);
    parts("the page's 50 walks: ten days, five arms each", [["50", pw.length === 50], ["in the days' order", pw.every((w, i) => w.k === Math.floor(i / 5))], ["the arms in 15a's order", pw.every((w, i) => w.arm === Y.ARM_NAMES[i % 5])],
        ["only the day's own fly is shown", pw.filter((w) => w.show).length === 10 && pw.every((w) => w.show === (w.arm === C.arm))],
        ["days 0 and 1 of the day's own fly carry every sample", pw.filter((w) => w.every).length === 2 && pw.filter((w) => w.every).every((w) => w.arm === C.arm && C.kept.includes(w.k))],
        ["the try-out's ten", Y.pageWalks(true).length === 10 && Y.pageWalks(true).filter((w) => w.every).length === 2]]);
}

// ---- 3. the clock ----------------------------------------------------------------------------------------------------------------------------------------
sec("3. the day's clock: the act after forage, and the acts a day can carry");
const five = (f = 5707, t = 212) => [["morning", 1000], ["forage", f], ["threat", t], ["chase", 800], ["evening", 500]].reduce((a, [act, k]) => { const from = a.length ? a[a.length - 1].to + 1 : 0; a.push({ act, from, to: from + k - 1, ticks: k, absent: false }); return a; }, []);
{
    parts("actsOf: the acts of a day with either walk, both, or neither", [["neither", eq(Y.actsOf(), ["morning", "forage", "threat", "chase", "evening"])], ["the walk upwind only", eq(Y.actsOf({ walk: true }), ["morning", "walk", "forage", "threat", "chase", "evening"])],
        ["this act only", eq(Y.actsOf({ follow: true }), ["morning", "forage", "follow", "threat", "chase", "evening"])], ["both", eq(Y.ACTS7, ["morning", "walk", "forage", "follow", "threat", "chase", "evening"])],
        ["the five-act day is flyDayWhole's, unchanged", eq(Y.actsOf(), Wh.DAY_WHOLE.acts)], ["the six-act day is 11b's, unchanged", eq(Y.actsOf({ walk: true }), Pl.DAY_PLUME.acts)]]);
    const c5 = five(), before = JSON.stringify(c5), c6 = Y.clockWithFollow(c5, 640);
    const want = [["morning", 0, 999, 1000], ["forage", 1000, 6706, 5707], ["follow", 6707, 7346, 640], ["threat", 7347, 7558, 212], ["chase", 7559, 8358, 800], ["evening", 8359, 8858, 500]];
    parts("clockWithFollow: the act after forage, and every later act as many ticks later", [["the six acts, in order", eq(c6.map((s) => [s.act, s.from, s.to, s.ticks]), want)],
        ["the clock it was given is not changed", JSON.stringify(c5) === before], ["with 11b's walk too, seven acts", eq(Y.clockWithFollow(Pl.clockWithWalk(c5, 300), 640).map((s) => s.act), [...Y.ACTS7])],
        ["no forage act is refused", /no forage act in the clock/.test(why(() => Y.clockWithFollow(c5.filter((s) => s.act !== "forage"), 1)))], ["a walk of no ticks is still an act", Y.clockWithFollow(c5, 0).length === 6]]);
    const c7 = Y.clockWithFollow(Pl.clockWithWalk(c5, 300), 640);
    parts("clockOkActs: the acts asked for, in order, contiguous from tick 0", [["the seven-act clock", Y.clockOkActs(c7) === true], ["against another act list", Y.clockOkActs(c7, Y.actsOf({ follow: true })) === false],
        ["six acts against six", Y.clockOkActs(c6, Y.actsOf({ follow: true })) === true], ["a gap", Y.clockOkActs(c7.map((s, i) => (i === 3 ? { ...s, from: s.from + 1 } : s))) === false],
        ["an act out of order", Y.clockOkActs([c7[1], c7[0], ...c7.slice(2)]) === false], ["ticks that do not match from and to", Y.clockOkActs(c7.map((s, i) => (i === 3 ? { ...s, ticks: s.ticks + 1 } : s))) === false],
        ["an act said to be absent with ticks in it", Y.clockOkActs(c7.map((s, i) => (i === 3 ? { ...s, absent: true } : s))) === false], ["not an array", Y.clockOkActs(null) === false], ["too few acts", Y.clockOkActs(c7.slice(1)) === false],
        ["an act too many", Y.clockOkActs([...c7, { act: "evening", from: c7[6].to + 1, to: c7[6].to + 10, ticks: 10, absent: false }]) === false],
        ["an act too many with no act named at all", Y.clockOkActs([...c7, { from: c7[6].to + 1, to: c7[6].to + 10, ticks: 10, absent: false }]) === false],
        ["a gap before the last act alone, its ticks still right", Y.clockOkActs(c7.map((s, i) => (i === 6 ? { ...s, from: s.from + 1, to: s.to + 1 } : s))) === false]]);
    parts("walkTicks: 11b's ticksOf, on the samples that ran", [["a whole walk", Y.walkTicks({ n: 900 }) === Pl.ticksOf(900)], ["one stopped early, on what was shown", Y.walkTicks({ n: 900, shown: 10, early: true }) === Pl.ticksOf(10)],
        ["a sample is 1/15 s and a tick 10 ms", Y.walkTicks({ n: 3 }) === 20]]);
}

// ---- 4. the record and its two comparisons ---------------------------------------------------------------------------------------------------------------
sec("4. what a run keeps of a walk, and the two ways two walks are the same");
{
    const walk = D.walkOf(RIBBON, { fly: null, odors: [new Uint8Array(KIT.circuit.nk), new Uint8Array(KIT.circuit.nk)], seed: 1820000001, sniffSeed: 1850000001, samples: 200, trace: true });
    const ps = Y.partsOf(walk), bytes = ps.reduce((s, p) => s + p.length, 0);
    parts("partsOf: the six columns' float64s, then the turns, then the sniff bytes", [["eight parts", ps.length === 8], ["six of float64s", ps.slice(0, 6).every((p) => p.length === 8 * walk.n)],
        ["the turns, a byte a sample", ps[6].length === walk.n], ["the sniff bytes, a byte a sample", ps[7].length === walk.n], ["50 bytes a sample in all", bytes === 50 * walk.n],
        ["a walk with nothing kept is refused", /was not kept whole/.test(why(() => Y.partsOf({ n: 3 })))],
        ["a walk with a trace but no sniff bytes is refused", /was not kept whole/.test(why(() => Y.partsOf({ n: walk.n, trace: walk.trace })))], ["the columns are 15a's", eq(Y.COLUMNS, D.COLUMNS)]]);
    const rec = Y.recordOf(walk, { k: 4, j: 20, arm: "LEARNED", good: 1, sha256: "a".repeat(64) });
    ok("recordOf: 15a's record with the day, the arm and the sha256 over every sample", eq(Object.keys(rec).sort(), ["arm", "found", "good", "j", "k", "n", "セ".slice(0, 0) + "seed", "sha256", "sniffSeed", "sniffs", "through", "who"].sort())
        && rec.k === 4 && rec.arm === "LEARNED" && rec.j === 20 && rec.n === walk.n && rec.sniffs === walk.sniffs);
    const mine = { ...rec }, theirs = { j: 20, seed: rec.seed, sniffSeed: rec.sniffSeed, good: 1, n: rec.n, who: rec.who, found: rec.found, sniffs: rec.sniffs, through: rec.through };
    parts("sameAs15a: the five whole numbers, with the walk's own seeds and its day's food", [["the same walk", Y.sameAs15a(mine, theirs) === true],
        ...["n", "who", "found", "sniffs", "through"].map((f) => [`${f} changed`, Y.sameAs15a(mine, { ...theirs, [f]: f === "found" ? !theirs[f] : theirs[f] + 1 }) === false]),
        ["another walk number", Y.sameAs15a(mine, { ...theirs, j: 21 }) === false], ["another seed", Y.sameAs15a(mine, { ...theirs, seed: rec.seed + 1 }) === false],
        ["another sniff stream", Y.sameAs15a(mine, { ...theirs, sniffSeed: rec.sniffSeed + 1 }) === false], ["another source carrying the food", Y.sameAs15a(mine, { ...theirs, good: 0 }) === false],
        ["a field that is not there at all", Y.sameAs15a({ ...mine, n: undefined }, { ...theirs, n: undefined }) === false], ["nothing", Y.sameAs15a(null, theirs) === false || Y.sameAs15a(mine, null) === false],
        ["the sha256 is not asked for here", Y.sameAs15a(mine, theirs) === true && theirs.sha256 === undefined], ["the fields are the five", eq(Y.SAME_FIELDS, ["n", "who", "found", "sniffs", "through"])]]);
    parts("sameWalk: bit for bit, the sha256 over every sample included", [["the same record", Y.sameWalk(mine, { ...mine }) === true], ["another sha256", Y.sameWalk(mine, { ...mine, sha256: "b".repeat(64) }) === false],
        ["another day", Y.sameWalk(mine, { ...mine, k: 5 }) === false], ["another arm", Y.sameWalk(mine, { ...mine, arm: "OPEN" }) === false], ["one sniff more", Y.sameWalk(mine, { ...mine, sniffs: mine.sniffs + 1 }) === false],
        ["a missing field", Y.sameWalk({ ...mine, sha256: undefined }, { ...mine, sha256: undefined }) === false]]);
}

// ---- 5. the rows, the claim and the Brier score ----------------------------------------------------------------------------------------------------------
sec("5. the rows (28.3), the claim and the Brier score");
const FULL = { files: true, same: 190, sameOf: 190, walks: 50, walksOf: 50, days: 10, daysOf: 10, memory: 10, memoryOf: 10, median: 0.4, p95: 0.6 };
{
    const all = Y.rowsOf(FULL);
    ok("every row holds on a run that held", eq(all, { FILES: true, "SAME-15a": true, WALKS: true, DAY: true, MEMORY: true, "D3-FOLLOW": true }));
    parts("SAME-15a asks for all 190 walks, node's 140 and the page's 50", [["one short", Y.rowsOf({ ...FULL, same: 189 })["SAME-15a"] === false], ["one fewer asked", Y.rowsOf({ ...FULL, same: 189, sameOf: 189 })["SAME-15a"] === false],
        ["more than asked", Y.rowsOf({ ...FULL, same: 191, sameOf: 191 })["SAME-15a"] === false], ["none", Y.rowsOf({ ...FULL, same: 0 })["SAME-15a"] === false],
        ["one more held than there are walks", Y.rowsOf({ ...FULL, same: 191 })["SAME-15a"] === false]]);
    parts("WALKS, DAY and MEMORY ask for all of theirs", [["49 of 50 walks", Y.rowsOf({ ...FULL, walks: 49 }).WALKS === false], ["9 of 10 days", Y.rowsOf({ ...FULL, days: 9 }).DAY === false],
        ["9 of 10 memories", Y.rowsOf({ ...FULL, memory: 9 }).MEMORY === false], ["a day not looked at", Y.rowsOf({ ...FULL, days: 9, daysOf: 9 }).DAY === false],
        ["a walk not looked at", Y.rowsOf({ ...FULL, walksOf: 49 }).WALKS === false], ["a day fewer looked at", Y.rowsOf({ ...FULL, daysOf: 9 }).DAY === false],
        ["one more day held than there are days", Y.rowsOf({ ...FULL, memory: 11 }).MEMORY === false]]);
    parts("D3-FOLLOW: 20.3's two bounds, unchanged", [["just inside", Y.rowsOf({ ...FULL, median: 6.67, p95: 13.3 })["D3-FOLLOW"] === true], ["a median over", Y.rowsOf({ ...FULL, median: 6.671 })["D3-FOLLOW"] === false],
        ["a p95 over", Y.rowsOf({ ...FULL, p95: 13.31 })["D3-FOLLOW"] === false], ["no times at all", Y.rowsOf({ ...FULL, median: null, p95: null })["D3-FOLLOW"] === false],
        ["not a number", Y.rowsOf({ ...FULL, median: NaN })["D3-FOLLOW"] === false], ["a time written as text", Y.rowsOf({ ...FULL, median: "0.4" })["D3-FOLLOW"] === false],
        ["a p95 written as text", Y.rowsOf({ ...FULL, p95: "0.6" })["D3-FOLLOW"] === false]]);
    const w = { draw: [1, 2, 3, 4], computeMs: 8, n: 4 };
    parts("drawOf: a sample's drawing with its share of the walk's computing", [["each sample's own time plus the computing shared out", eq(Y.drawOf(w), [3, 4, 5, 6])],
        ["a walk computed in no time is its drawing alone", eq(Y.drawOf({ ...w, computeMs: 0 }), [1, 2, 3, 4])], ["as many times as samples drawn", Y.drawOf(w).length === w.draw.length]]);
    parts("goodOf: the source carrying the food is the one the forage act ended on", [["the END of the act, as 15a reads it", [0, 1].every((b) => Y.goodOf(b) === D.goodAt("END", b))],
        ["not where it stood at noon, the meanings having swapped", [0, 1].every((b) => Y.goodOf(b) !== D.goodAt("NOON", b))], ["the two odours put the food on different sources", Y.goodOf(0) !== Y.goodOf(1)]]);
    const c1 = Y.claimOf(all), c2 = Y.claimOf({ ...all, DAY: false }), c3 = Y.claimOf({ ...all, FILES: false });
    parts("the claim", [["SUPPORTED when the five hold", eq(c1, { weighed: true, "IN-DAY-15b": "SUPPORTED" })], ["NOT SUPPORTED when one misses", eq(c2, { weighed: true, "IN-DAY-15b": "NOT SUPPORTED" })],
        ["NOT WEIGHED when FILES misses", eq(c3, { weighed: false, "IN-DAY-15b": "NOT WEIGHED" })], ["D3-FOLLOW counts towards it", Y.claimOf({ ...all, "D3-FOLLOW": false })["IN-DAY-15b"] === "NOT SUPPORTED"]]);
    const b1 = Y.brierOf(all, c1), b2 = Y.brierOf({ ...all, DAY: false }, c2), b3 = Y.brierOf({ ...all, FILES: false }, c3);
    const sq = (p) => (1 - p) ** 2, miss = (p) => p ** 2;
    ok("brierOf: 7 terms when it is weighed, FILES alone when it is not", b1.terms === 7 && b2.terms === 7 && b3.terms === 1
        && near(b1.score, [0.96, 0.9, 0.9, 0.88, 0.92, 0.92, 0.67].reduce((s, p) => s + sq(p), 0) / 7, 1e-12)
        && near(b2.score, (sq(0.96) + sq(0.9) + sq(0.9) + miss(0.88) + sq(0.92) + sq(0.92) + miss(0.67)) / 7, 1e-12) && near(b3.score, miss(0.96), 1e-12) && eq(Object.keys(b1.each), [...Y.ROWS, "IN-DAY-15b"]));
}

// ---- 6. the page module, in node ---------------------------------------------------------------------------------------------------------------------------
sec("6. the page module in node: the three views, the act, and the memory it is handed");
const END = (k, arm) => { const m = PG.memoryOf({ kit: KIT, k, arm, tryout: true }); return { fly: { w: Float32Array.from(m.fly.w) }, odors: m.odors, bad: m.bad }; };
{
    ok("the two sources are 15a's, west then east; the food is told apart by its ring, not by its hue", eq(PG.SIDES, ["west", "east"]) && PG.SRC.food !== PG.SRC.other && PG.SRC.food === "#ffd166");
    parts("framesAt: source 1 the walk's own frame, source 0 the one 15a shifts to, both wrapped at the loop", [["sample 0", eq(PG.framesAt(0), [(D.LEARNED_PLUME.shiftFrames % Y.FRAMES) + 1, 1])],
        ["a sample inside the loop", eq(PG.framesAt(10), [(10 + D.LEARNED_PLUME.shiftFrames) % Y.FRAMES + 1, 11])], ["past the loop, round again", eq(PG.framesAt(Y.FRAMES), PG.framesAt(0))],
        ["every frame is one the recording has", range(0, 50).every((i) => PG.framesAt(i).every((f) => f >= 1 && f <= Y.FRAMES))]]);
    const m0 = PG.memoryOf({ kit: KIT, k: 0, arm: "LEARNED", tryout: true });
    const walk = Y.walkOf(RIBBON, { fly: m0.fly, odors: m0.odors, seed: 1, sniffSeed: 2, samples: 300, trace: true });
    const cvs = three(), V = PG.viewsOf(cvs, { plume: PIC, walk, good: m0.good, canvasOf: (a, b) => standIn(a, b, { keep: false }) });
    V.draw(0); V.draw(120);
    parts("viewsOf: the three views, the scales of the whole walk, and the fly drawn up to the sample asked for", [["the fly's own view from above", V.view && typeof V.draw === "function"],
        ["a top for each of the three traces", Object.keys(V.tops).length === 3 && Object.values(V.tops).every((t) => t > 0)], ["a distance for each source", V.far.length === 2 && V.far.every((a) => a.length === walk.n)],
        ["the distance panel's top holds the farthest", V.top >= Math.max(...V.far[0], ...V.far[1])], ["something was drawn on each canvas", [cvs.world, cvs.eye, cvs.gf].every((c) => c.calls > 0)]]);
    const wc = standIn(480, 270), own = new (Object.getPrototypeOf(V.view).constructor)(480, 270); own.take(walk.trace.x[0], walk.trace.y[0]);
    PG.drawAbove(wc.getContext("2d"), { w: 480, h: 270, view: own, picture: { at: () => null }, plume: PIC, walk, good: 1, i: 5 });
    ok("from above: the wind, the two sources named, and which one of them the food is on", !!said(wc, "\u2190 the wind, 10 cm/s; the fly is not told which source carries the food")
        && !!said(wc, "the west source") && !!said(wc, "the east source: the food") && !!said(wc, "5 cm"));
    const sc = standIn(480, 270); PG.drawSmell(sc.getContext("2d"), { w: 480, h: 270, walk, i: 50, tops: V.tops });
    ok("the smell panel: four rows -- the odour, its ON, its OFF, and the memory's answer at each sniff", ["the smell the walker took in", "ON", "OFF"].every((s) => sc.texts.some((t) => t.s.startsWith(s)))
        && !!said(sc, "the memory at each sniff: filled, it let the smell through; hollow, it blocked it") && !!said(sc, "through") && !!said(sc, "blocked") && !!said(sc, "now"));
    const dc = standIn(480, 120); PG.drawDistance(dc.getContext("2d"), { w: 480, h: 120, walk, good: 1, i: 50, far: V.far, top: V.top });
    ok("the distance panel: a line for each source, and the 2 cm that count as reaching one", !!said(dc, "2 cm: reached") && !!said(dc, "1 min") && dc.ink.filter((k) => k.op === "stroke").length >= 2);
}
{
    const asks = [{ ...Y.dayWalk(0, { tryout: true }), show: false }, { ...Y.dayWalk(1, { arm: "OPEN", tryout: true }), show: false, every: true }], got = [];
    const r = await PG.followActOnPage({ plume: RIBBON, kit: KIT, walks: asks, tryout: true, yieldEach: false, onWalk: (w) => got.push(`${w.k} ${w.arm}`) });
    parts("followActOnPage: a walk for each asked, in order, with its memory run here", [["two walks", r.walks.length === 2], ["said in order as each finished", eq(got, ["0 LEARNED", "1 OPEN"])],
        ["each is 15a's record with the day and the arm", r.walks.every((w) => typeof w.sha256 === "string" && w.sha256.length === 64 && typeof w.n === "number" && typeof w.sniffs === "number")],
        ["the time the walk took, and the time its forage act took", r.walks.every((w) => w.computeMs > 0 && w.forageMs >= 0)], ["only the one asked carries every sample", !r.walks[0].every && typeof r.walks[1].every === "string"],
        ["the bytes are 50 a sample", Buffer.from(r.walks[1].every, "base64").length === 50 * r.walks[1].n], ["no memory was handed to it, so none is said to be kept", r.walks.every((w) => w.memoryKept === undefined)],
        ["the sha256 is over those very bytes", sha(Buffer.from(r.walks[1].every, "base64")) === r.walks[1].sha256]]);
    const e0 = END(0, "LEARNED"), r2 = await PG.followActOnPage({ plume: RIBBON, kit: KIT, walks: [{ ...Y.dayWalk(0, { tryout: true }), show: false }], ends: { 0: e0 }, tryout: true, yieldEach: false });
    parts("the memory a day hands it: the same walk, and every connection left as the forage act left it", [["the same walk as the act ran on its own", Y.sameWalk({ ...r.walks[0], memoryKept: undefined }, { ...r2.walks[0], memoryKept: undefined })],
        ["the walk is said to have kept it", r2.walks[0].memoryKept === true], ["its forage act took no time, because the day had already run it", r2.walks[0].forageMs === 0],
        ["an end with no fly in it is refused", /the forage act's \{ fly, odors, bad \}/.test(why(() => PG.memoryFromDay({ kit: KIT, arm: "LEARNED", end: { odors: e0.odors } })))]]);
    const mine = PG.memoryFromDay({ kit: KIT, arm: "LEARNED", end: e0 });
    parts("memoryKeptOf: the walker's connections against the act's", [["kept", PG.memoryKeptOf(mine) === true], ["one moved", PG.memoryKeptOf({ ...mine, fly: { w: Float32Array.from(mine.fly.w, (v, i) => (i === 3 ? v + 1 : v)) } }) === false],
        ["null when no day handed it on", PG.memoryKeptOf({ fly: mine.fly }) === null], ["an arm with no fly of its own is kept by definition", PG.memoryKeptOf({ ...mine, fly: null }) === true],
        ["the fly handed on is a copy: the act's own is a different object", mine.fly.w !== e0.fly.w]]);
    const cvs = three({ keep: false }), stopAt = 7; let asked = 0;
    const s = await PG.followActOnPage({ plume: RIBBON, kit: KIT, walks: [{ ...Y.dayWalk(0, { tryout: true }), show: true }, { ...Y.dayWalk(1, { tryout: true }), show: true }], canvases: cvs, tryout: true, yieldEach: false,
        stop: () => ++asked > stopAt, canvasOf: (a, b) => standIn(a, b, { keep: false }) });
    parts("the act shown and stopped", [["one walk only, the one that was stopped", s.walks.length === 1], ["it was stopped early", s.walks[0].early === true && s.walks[0].shown === stopAt],
        ["a drawing time for each sample shown", s.walks[0].draw.length === stopAt], ["the wall time of the whole showing", s.walks[0].wallMs >= 0], ["the walk itself was computed whole", s.walks[0].n > stopAt]]);
    parts("followActOnPage's refusals", [["no plume", /the copy/.test(await awhy(() => PG.followActOnPage({ kit: KIT, walks: asks })))], ["no kit", /the forage act's circuit/.test(await awhy(() => PG.followActOnPage({ plume: RIBBON, walks: asks })))],
        ["no walks", /at least one/.test(await awhy(() => PG.followActOnPage({ plume: RIBBON, kit: KIT, walks: [] })))]]);
}
{
    const day = PG.dayFollowOf({ plume: RIBBON, kit: KIT, tryout: true, canvasOf: (a, b) => standIn(a, b, { keep: false }) });
    const e0 = END(0, "LEARNED"), u = await day.act({ k: 0, end: e0, yieldEach: false });
    const alone = await day.act({ k: 1, yieldEach: false, stop: () => true });
    parts("dayFollowOf: the day's act, the memory its own forage act left, and the ticks it takes of the clock", [["the day's own walk, its own fly", u.walk.k === 0 && u.walk.arm === C.arm && u.walk.j === 0],
        ["on the try-out's own seeds, not the registered run's", u.walk.seed === Y.dayWalk(0, { tryout: true }).seed && u.walk.sniffSeed === Y.dayWalk(0, { tryout: true }).sniffSeed && u.walk.seed !== Y.dayWalk(0).seed],
        ["the memory was kept", u.walk.memoryKept === true], ["the ticks are the walk's samples at 1/15 s", u.ticks === Y.walkTicks(u.walk)],
        ["with no memory handed on it runs the forage act itself", alone.walk.memoryKept === undefined && alone.walk.forageMs >= 0], ["stopped before its first sample", alone.walk.early === true && alone.walk.shown === 0],
        ["a stopped walk still takes the ticks it was shown", alone.ticks === Pl.ticksOf(0)]]);
}

// ---- 7. the runner --------------------------------------------------------------------------------------------------------------------------------------
sec("7. the runner: its jobs, a day end to end, its command line and its refusals");
{
    const jobs = RUN.jobsOf(), tj = RUN.jobsOf(true);
    parts("jobsOf: a job a day, with the arms that walk it", [["100 days", jobs.length === 100], ["the ten shown days have all five arms", jobs.slice(0, 10).every((j) => eq(j.arms, Y.ARM_NAMES))],
        ["the rest have the day's own fly alone", jobs.slice(10).every((j) => eq(j.arms, [C.arm]))], ["140 walks in all", jobs.reduce((s, j) => s + j.arms.length, 0) === 140],
        ["the try-out's two days, five arms each", tj.length === 2 && tj.every((j) => j.arms.length === 5)], ["a job's id is its day", RUN.idOf(jobs[7]) === "day:7"]]);
    const asm = RUN.assemble(jobs.slice(0, 3), [{ kind: "day", k: 2 }, { kind: "day", k: 0 }, { kind: "day", k: 1 }]);
    parts("assemble: the results put back in the jobs' order", [["in order", eq(asm.map((r) => r.k), [0, 1, 2])],
        ["one missing is refused", /day:1 came back missing/.test(why(() => RUN.assemble(jobs.slice(0, 3), [{ kind: "day", k: 0 }, { kind: "day", k: 2 }])))],
        ["one twice is refused", /day:0 came back twice/.test(why(() => RUN.assemble(jobs.slice(0, 2), [{ kind: "day", k: 0 }, { kind: "day", k: 0 }])))]]);
    const d0 = RUN.runDay({ kind: "day", k: 0, arms: ["LEARNED", "OPEN"] }, { kit: KIT, plume: RIBBON, tryout: true });
    parts("runDay: each arm's forage act, then its walk, with the sha256 over every sample", [["a walk for each arm", d0.walks.length === 2 && eq(d0.walks.map((w) => w.arm), ["LEARNED", "OPEN"])],
        ["every walk says the memory was kept", d0.walks.every((w) => w.memoryKept === true)], ["the drive each arm's memory answered with", eq(Object.keys(d0.drive), ["LEARNED", "OPEN"])],
        ["the bad odour of the day's own fly", d0.bad === 0 || d0.bad === 1], ["no clock unless the committed clocks are handed in", d0.clock === undefined],
        ["the same walk as the page's act", Y.sameWalk({ ...d0.walks[0], memoryKept: undefined }, { ...(await PG.followActOnPage({ plume: RIBBON, kit: KIT, walks: [{ ...Y.dayWalk(0, { tryout: true }), show: false }], tryout: true, yieldEach: false })).walks[0], memoryKept: undefined })]]);
    const made5 = five(4000, 200), clocks = { five: [made5], walk: [600] }, dc = RUN.runDay({ kind: "day", k: 0, arms: ["LEARNED"] }, { kit: KIT, plume: RIBBON, tryout: true, clocks });
    parts("runDay with the two committed records' ticks: the seven-act clock", [["seven acts, in order", eq(dc.clock.map((s) => s.act), [...Y.ACTS7])], ["contiguous from 0", Y.clockOkActs(dc.clock) === true],
        ["the walk's own ticks are 11b's", dc.clock[1].ticks === 600], ["this act's are its walk's", dc.clock[3].ticks === Y.walkTicks(dc.walks[0])],
        ["a day with no stage-8 clock is refused", /no stage-8 clock for day 1/.test(why(() => RUN.runDay({ kind: "day", k: 1, arms: ["LEARNED"] }, { kit: KIT, plume: RIBBON, tryout: true, clocks })))],
        ["the walk upwind's ticks are kept beside the clock", dc.walkUp === 600],
        // 28.7's amendment: 11b's committed run walked days 0 to 19, so a day past it carries the six-act day, the act still after forage
        ["a day with no 11b walk takes the six-act day, this act after forage", (() => { const d = RUN.runDay({ kind: "day", k: 1, arms: ["LEARNED"] }, { kit: KIT, plume: RIBBON, tryout: true, clocks: { five: [made5, made5], walk: [600] } });
            return eq(d.clock.map((s) => s.act), [...Y.ACTS6]) && Y.clockOkActs(d.clock, Y.ACTS6) === true && Y.clockOkActs(d.clock) === false && d.walkUp === null
                && d.clock[2].ticks === Y.walkTicks(d.walks[0]) && d.clock[1].act === "forage"; })()]]);
    const A = (s) => RUN.argsOf(s.split(" ").filter(Boolean));
    parts("argsOf: the command line, checked without running anything", [["the registered run", eq(A("--registered --out f.json"), { ok: true, out: "f.json", tryout: false, workers: Math.min(4, (await import("node:os")).cpus().length), days: 100 })],
        ["a try-out", A("--tryout --out f.json --days 3 --workers 2").days === 3], ["no --out", A("--registered").ok === false], ["--out with a flag after it", A("--registered --out --tryout").ok === false],
        ["neither --registered nor --tryout", A("--out f.json").ok === false], ["both", A("--registered --tryout --out f.json").ok === false], ["an unknown flag", A("--registered --out f.json --wild").ok === false],
        ["--days on the registered run", A("--registered --out f.json --days 3").ok === false], ["more try-out days than there are lives", A("--tryout --out f.json --days 21").ok === false],
        ["no days at all", A("--tryout --out f.json --days 0").ok === false], ["half a worker", A("--registered --out f.json --workers 1.5").ok === false], ["no workers", A("--registered --out f.json --workers 0").ok === false]]);
    const head = RUN.headOf({ tryout: false, days: 100 }, { sha: { recover: "a", mushroom: "b", circuit: "c" }, gzip: { bytes: 1 }, unpacked: { bytes: 2 }, modules: {} });
    parts("headOf: what was run, on what", [["the round and the stage", head.round === C.round && head.stage === "15b" && head.section === 28], ["the registration itself", eq(head.registration, C.registration)],
        ["node's path, not a try-out", head.path === "node" && head.tryout === false], ["the three forage files and their sha256s", eq(Object.keys(head.forage), ["recover", "mushroom", "circuit"])],
        ["the four records it is held to", eq(head.held, C.held)], ["the seven acts and the five arms", eq(head.acts, [...Y.ACTS7]) && eq(head.arms, Y.ARM_NAMES)],
        ["the two sources and the samples, 15a's", eq(head.sources, D.SOURCES) && head.samples === D.LEARNED_PLUME.samples], ["the first seed of each family", eq(head.seeds, { life0: 530000001, walk0: 1820000001, sniff0: 1850000001 })]]);
    parts("heldOf: a record whose bytes are not the committed ones is refused", [["another file's bytes", /is sha256 [0-9a-f]{64}, not the committed/.test(why(() => RUN.heldOf("node15a", () => Buffer.from("not it"))))],
        ["one that is not there", /ENOENT|not the committed/.test(why(() => RUN.heldOf("node15a", () => { throw new Error("ENOENT"); })))],
        ["a name that is not held", /node15a, node11b, node8, stage3/.test(why(() => RUN.heldOf("nope", () => Buffer.from(""))))]]);
}

// ---- 8. the reader, end to end on made-up records ---------------------------------------------------------------------------------------------------------
sec("8. the one reader, end to end on made-up records of all five files");
/** A made-up walk for day k's arm: the numbers a run would keep, with noise in them so that a change of one shows. */
const bytesOf = new Map();
const madeBytes = (k, arm, m) => { const key = `${k} ${arm}`; if (!bytesOf.has(key)) { const b = Buffer.alloc(49 * m, (17 * k + arm.length) % 251); bytesOf.set(key, { b64: b.toString("base64"), sha256: sha(b) }); } return bytesOf.get(key); };
function madeWalk(k, arm) {
    const spec = Y.dayWalk(k, { arm }), i = Y.ARM_NAMES.indexOf(arm), n = 600 + ((97 * k + 31 * i) % 2100), got = (k + i) % 4 !== 0, good = k % 2;
    const sniffs = Math.max(1, n - 10 * i), through = Math.floor(sniffs * (0.2 + 0.1 * i));
    const keep = C.kept.includes(k) && arm === C.arm;
    return { k, j: spec.j, arm, seed: spec.seed, sniffSeed: spec.sniffSeed, n, who: got ? (k + i) % 2 : -1, found: got, good, sniffs, through, sha256: keep ? madeBytes(k, arm, n).sha256 : sha(`walk ${k} ${arm}`) };
}
const ALL = Y.ARM_NAMES.flatMap((arm) => range(0, C.nodeDays - 1).map((k) => madeWalk(k, arm))), byKA = new Map(ALL.map((w) => [`${w.k}:${w.arm}`, w]));
/** 15a's made-up record: its LEARNED-at-END walk for each day and arm, the same numbers. */
const made15a = () => ({ stage: "15a", jobs: Y.ARM_NAMES.flatMap((arm) => range(0, C.nodeDays - 1).map((k) => ({ kind: "arm", k, arm, walks: { END: [{ ...byKA.get(`${k}:${arm}`) }] } }))) });
/** 11b's made-up record: the whole walker's walk for each of the ten days. */
const made11b = () => ({ stage: "11b", walks: range(0, 9).flatMap((k) => [{ k, seed: 1800000001 + k, cond: "FULL", n: 900 + k, found: true, ticks: 6000 + 10 * k, left: 1.5, sha256: sha(`11b ${k}`) }, { k, seed: 1800000001 + k, cond: "ONx0", n: 50, found: false, ticks: 333, left: 9, sha256: sha(`11b off ${k}`) }]) });
/** Stage 8's made-up node days 0 to 9, whole; f64 noise in every field, so that a bit's change is one (11b's gate's). */
function made8() {
    return { days: range(0, 9).map((k) => {
        const seeds = Wh.daySeeds(k), fT = 5000 + 10 * k, th = 60 + k, phi = (t) => Math.sin(0.01 * t + k), act = (t) => "01".repeat(28) + (t % 2), tr = (f, a) => Array.from({ length: 800 }, (_, t) => a * Math.sin(0.013 * t + f + k));
        const threat = { seed: seeds.threat, takeoff: true, leadFrames: 20, frames: th, spikes: [0.5, 0.51], nAct: Array.from({ length: th }, (_, t) => t % 7), firstSpikeFrame: 50, takeoffFrame: 50, d1: true, active: Array.from({ length: th }, (_, t) => act(t)), spikeFrames: [50] };
        const visits = Array.from({ length: 30 }, (_, t) => ({ t, flower: t % 2, bad: false, tick: 100 + 160 * t, drive: Math.cos(t + k), go: t % 3 === 0, us: t % 2 })), forage = { seed: seeds.forage, order: "alt", bad: 1, visits, ret: 0.25 + k / 7, ticks: fT };
        const scores = { seed: seeds.chase, inFront: 590, scored: 600, share: 590 / 600, sumAbsE: 58.3 + k / 9, first: 35, never: false, stood: 33, least: 0.297 + k / 1000 };
        const trace = { e: tr(0, 0.1), seen: Array.from({ length: 800 }, (_, t) => (t < 10 ? null : 0.001 * t)), c: tr(1, 1), th: tr(2, 3), walk: Array.from({ length: 800 }, (_, t) => t % 9 !== 0), x: tr(3, 5), y: tr(4, 5), px: tr(5, 5), py: tr(6, 5) };
        return { kind: "day", k, seeds, clock: five(fT, th), orient: { orient: 0.83 + k / 1000, home: 0.69, out: 133.2 + k, closest: 40.7, offset: -13.5 + k, wobble: 20.3 }, forage: { g: "0".repeat(30), flowers: "01".repeat(15), bad: 1, ret: forage.ret, ticks: fT },
            chase: scores, portrait: { hash: "c3afbc79", segments: 124789 }, threat, full: { phi: { morning: Array.from({ length: 1000 }, (_, t) => phi(t)), evening: Array.from({ length: 500 }, (_, t) => phi(1000 + t)) }, forage, chase: { seed: seeds.chase, scores, trace } } };
    }) };
}
const HEAD = { round: C.round, stage: "15b", section: 28, registration: C.registration, tryout: false, copy: { file: AG.WANT.copy.file, gzip: { ...AG.WANT.copy.gzip }, unpacked: { ...AG.WANT.copy.unpacked } },
    forage: Object.fromEntries(Object.entries(F.DAY_FORAGE.files).map(([k, rel]) => [k, { file: rel, sha256: F.DAY_FORAGE.sha256[k] }])) };
function madeNode(n11) {
    const up = new Map(n11.walks.filter((w) => w.cond === "FULL").map((w) => [w.k, w]));
    return { ...HEAD, path: "node", held: C.held, days: 100, act: "follow", after: "forage", acts: [...Y.ACTS7], arm: C.arm, arms: Y.ARM_NAMES, seconds: 11.3, workers: 4, modules: {},
        jobs: RUN.jobsOf().map(({ k, arms }) => { const walks = arms.map((a) => ({ ...byKA.get(`${k}:${a}`), memoryKept: true })), mine = walks.find((w) => w.arm === C.arm);
            const five5 = five(5000 + 10 * (k % 10), 60 + (k % 10)), w11 = up.get(k);   // 28.7's amendment: the walk upwind only where 11b's record holds that day's walk
            return { kind: "day", k, walks, drive: Object.fromEntries(arms.map((a) => [a, 0.5])), bad: k % 2 ? 0 : 1, walkUp: w11 ? w11.ticks : null,
                clock: Y.clockWithFollow(w11 ? Pl.clockWithWalk(five5, w11.ticks) : five5, Y.walkTicks(mine)) }; }) };
}
function madePage(node, n8, n11) {
    const up = new Map(n11.walks.filter((w) => w.cond === "FULL").map((w) => [w.k, w]));
    const shown = (ask) => { const w = byKA.get(`${ask.k}:${ask.arm}`), r = { ...w, computeMs: 0.4 * w.n, forageMs: ask.arm === C.arm ? 0 : 12 };
        if (ask.show) Object.assign(r, { shown: w.n, early: false, draw: Array.from({ length: w.n }, (_, i) => 0.3 + ((7 * i + w.k) % 11) * 0.2), wallMs: 3 * w.n }); if (ask.every) r.every = madeBytes(w.k, w.arm, w.n).b64;
        if (ask.arm === C.arm) r.memoryKept = true; return r; };
    return { ...HEAD, path: "page", device: null, browser: { userAgent: "UA-15b", cores: 4, gpu: false }, machine: { cores: 4, load: { before: [0.5, 0.25, 0.125], after: [2, 1, 0.5] } }, seconds: 548.6, modules: {},
        copy: { gzip: { ...HEAD.copy.gzip }, unpacked: { ...HEAD.copy.unpacked }, ms: { fetch: 30, check: 6, unpack: 70, checkUnpacked: 20, total: 126 } }, walks: Y.pageWalks().map(shown), nUnits: 57, middleAt: 1000, ticksCut: null, pageErrors: [],
        days: n8.days.map((d) => { const w = up.get(d.k), fw = byKA.get(`${d.k}:${C.arm}`), t = d.threat, c = Y.clockWithFollow(Pl.clockWithWalk(d.clock, w.ticks), Y.walkTicks(fw));
            return J2({ k: d.k, seeds: d.seeds, lesion: { chase: [], forage: [], gfCut: false }, middleAt: 1000, ticksCut: null, eye: "cpu", clock: c, early: false,
                walk: { ...w, computeMs: 4, shown: w.n, early: false, draw: [], wallMs: 9 }, follow: { ...fw, computeMs: 5, forageMs: 0, shown: fw.n, early: false, draw: Array(fw.n).fill(0.4), wallMs: 2 * fw.n, memoryKept: true },
                orient: { ...d.orient, whole: Array(1500).fill(4), ms: Array(1500).fill(3), draw: Array(1500).fill(1) }, forage: { ...d.full.forage }, threat: { seed: t.seed, leadFrames: t.leadFrames, frames: t.frames, spikes: t.spikes, nAct: t.nAct,
                    firstSpikeFrame: t.firstSpikeFrame, takeoffFrame: t.takeoffFrame, ms: Array.from({ length: t.frames }, () => ({ whole: 6 })), stored: range(0, t.frames - 1).filter((f) => f === 50 || (f >= 20 && (f - 20) % 10 === 0)).map((f) => ({ k: f, key: { equal: true } })) },
                threatCpu: { setupMs: 20, keySeconds: 1 }, chase: d.full.chase, record: { morning: { phi: d.full.phi.morning }, evening: { phi: d.full.phi.evening }, threat: { seed: t.seed, frames: t.frames, active: t.active, spikeFrames: t.spikeFrames } },
                portrait: { hash: "c3afbc79", segments: 124789 }, actMs: { morning: 1000, walk: 500, forage: 2000, follow: 2500, threat: 3000, chase: 1500, evening: 1000, portrait: 1000 } }); }) };
}
const N11 = made11b(), N8 = made8(), R15A = made15a(), NODE0 = madeNode(N11), PAGE0 = madePage(NODE0, N8, N11), NODE_S = JSON.stringify(NODE0), PAGE_S = JSON.stringify(PAGE0);
const SHAS = Object.fromEntries(Object.entries(C.held).map(([k, h]) => [k, h.sha256]));
/** The read on the made-up files, one of them changed: f(node, page, shas). */
const readOf = (f = null, o = {}) => { const nd = f ? JSON.parse(NODE_S) : NODE0, pg = f ? JSON.parse(PAGE_S) : PAGE0, s = { ...SHAS }; if (f) f(nd, pg, s);
    return AG.readStage15b({ node: nd, page: pg, node15a: o.r15 || R15A, node11b: o.n11 || N11, node8: o.n8 || N8, sha: s, bytes: { node: 200123, page: 8000456 }, modulesNow: [] }); };
{
    const r = readOf();
    ok("every row holds on made-up files that held, and the claim is SUPPORTED", eq(r.rows, { FILES: true, "SAME-15a": true, WALKS: true, DAY: true, MEMORY: true, "D3-FOLLOW": true }) && r.claim["IN-DAY-15b"] === "SUPPORTED", r.parts.files.why.slice(0, 2).join(" | "));
    ok("the counts: 190 walks against 15a, 50 against node, ten days, ten memories", r.parts.same.n === 190 && r.parts.same.of === 190 && r.parts.walks.n === 50 && r.parts.day.n === 10 && r.parts.mem.n === 10);
    parts("FILES: node's file", [["a try-out", /TRYOUT file/.test(readOf((nd) => { nd.tryout = true; }).parts.files.why.join(" "))],
        ["another registration", /registration at/.test(readOf((nd) => { nd.registration = { ...nd.registration, registeredAt: "0000" }; }).parts.files.why.join(" "))],
        ["another plume copy", /plume copy is not the committed one/.test(readOf((nd) => { nd.copy.gzip.sha256 = "0".repeat(64); }).parts.files.why.join(" "))],
        ["another forage file", /forage file .* is not the committed one/.test(readOf((nd) => { nd.forage.circuit.sha256 = "0".repeat(64); }).parts.files.why.join(" "))],
        ["99 days", /holds 99 days, not 100/.test(readOf((nd) => { nd.jobs.pop(); }).parts.files.why.join(" "))],
        ["a day out of its place", /node's day 3 says k/.test(readOf((nd) => { nd.jobs[3].k = 93; }).parts.files.why.join(" "))],
        ["a walk missing", /is missing/.test(readOf((nd) => { nd.jobs[0].walks.pop(); }).parts.files.why.join(" "))],
        ["a walk of another day", /seed/.test(readOf((nd) => { nd.jobs[5].walks[0].seed += 1; }).parts.files.why.join(" "))],
        ["more sniffs than samples", /sniffs in/.test(readOf((nd) => { nd.jobs[0].walks[0].sniffs = nd.jobs[0].walks[0].n + 1; }).parts.files.why.join(" "))],
        ["more through than sniffs", /through of/.test(readOf((nd) => { nd.jobs[0].walks[1].through = nd.jobs[0].walks[1].sniffs + 1; }).parts.files.why.join(" "))],
        ["found and who at odds", /found .* with who/.test(readOf((nd) => { nd.jobs[0].walks[0].found = !nd.jobs[0].walks[0].found; }).parts.files.why.join(" "))],
        ["no sha256", /sha256/.test(readOf((nd) => { nd.jobs[0].walks[0].sha256 = "nope"; }).parts.files.why.join(" "))],
        ["a six-act clock", /no seven-act clock/.test(readOf((nd) => { nd.jobs[0].clock = nd.jobs[0].clock.filter((s) => s.act !== "follow"); }).parts.files.why.join(" "))],
        // 28.7's amendment: which clock a day must carry is 11b's committed record's to say, day by day
        ["no walk upwind on a day 11b walked", /node's day 0 has no seven-act clock/.test(readOf((nd) => { nd.jobs[0].clock = nd.jobs[20].clock; nd.jobs[0].walkUp = null; }).parts.files.why.join(" "))],
        ["a walk upwind on a day 11b never walked", /node's day 20 has no six-act clock/.test(readOf((nd) => { nd.jobs[20].clock = nd.jobs[0].clock; nd.jobs[20].walkUp = 600; }).parts.files.why.join(" "))],
        ["the walk upwind's ticks dropped", /day 0 says the walk upwind took null ticks, and 11b's committed record holds/.test(readOf((nd) => { nd.jobs[0].walkUp = null; }).parts.files.why.join(" "))]]);
    parts("FILES: the page's file and the four held records", [["49 walks", /holds 49 walks, not 50/.test(readOf((nd, pg) => { pg.walks.pop(); }).parts.files.why.join(" "))],
        ["a walk shown short", /was shown \d+ of/.test(readOf((nd, pg) => { pg.walks[0].shown -= 1; pg.walks[0].early = true; }).parts.files.why.join(" "))],
        ["a shown walk with no time for a sample", /no time for every sample/.test(readOf((nd, pg) => { pg.walks[0].draw.pop(); }).parts.files.why.join(" "))],
        ["a walk shown that 28.2 asks computed only", /was shown, and 28\.2 asks it computed only/.test(readOf((nd, pg) => { pg.walks[1].draw = [1]; }).parts.files.why.join(" "))],
        ["a kept walk whose bytes are not its own", /bytes do not give its own sha256/.test(readOf((nd, pg) => { pg.walks[0].every = Buffer.alloc(49 * pg.walks[0].n, 3).toString("base64"); }).parts.files.why.join(" "))],
        ["a walk carrying every sample that should not", /carries every sample/.test(readOf((nd, pg) => { pg.walks[10].every = "AA=="; }).parts.files.why.join(" "))],
        ["nine days", /holds 9 days, not 10/.test(readOf((nd, pg) => { pg.days.pop(); }).parts.files.why.join(" "))],
        ["a day with no follow act", /has no follow act/.test(readOf((nd, pg) => { delete pg.days[2].follow; }).parts.files.why.join(" "))],
        ["a day with no walk upwind", /has no walk upwind/.test(readOf((nd, pg) => { delete pg.days[2].walk; }).parts.files.why.join(" "))],
        ...Object.entries(C.held).map(([k, h]) => [`${h.file} is not the committed one`, new RegExp(`${h.file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} is not the record committed at ${h.commit}`).test(readOf((nd, pg, s) => { s[k] = "0".repeat(64); }).parts.files.why.join(" "))])]);
}
{
    const one = (f) => readOf(f);
    parts("SAME-15a: a walk that is not 15a's", [["node's", one((nd) => { nd.jobs[4].walks[0].sniffs -= 1; }).parts.same.n === 189], ["the page's", one((nd, pg) => { pg.walks[7].through += 1; }).parts.same.n === 189],
        ["15a has no such walk", /15a's record has no/.test(readOf(null, { r15: { jobs: R15A.jobs.slice(1) } }).parts.same.why.join(" "))],
        ["the reason says which field and both numbers", /sniffs \d+ against 15a's \d+/.test(one((nd) => { nd.jobs[4].walks[0].sniffs -= 1; }).parts.same.why.join(" "))],
        ["the row misses when one of the 190 does", one((nd) => { nd.jobs[4].walks[0].sniffs -= 1; }).rows["SAME-15a"] === false]]);
    parts("WALKS: the page's walks against node's", [["another sha256", one((nd, pg) => { pg.walks[3].sha256 = sha("other"); }).parts.walks.n === 49],
        ["the reason says both sha256s", /is not node's \(sha256 [0-9a-f]{8} against [0-9a-f]{8}\)/.test(one((nd, pg) => { pg.walks[3].sha256 = sha("other"); }).parts.walks.why.join(" "))],
        ["node has no such walk", /node's file has no/.test(one((nd, pg) => { nd.jobs[1].walks = nd.jobs[1].walks.filter((w) => w.arm !== "OPEN"); pg.walks[9].arm = "OPEN"; }).parts.walks.why.join(" "))],
        ["the row misses when one of the 50 does", one((nd, pg) => { pg.walks[3].sha256 = sha("other"); }).rows.WALKS === false]]);
    const dayWhy = (f) => readOf(f).parts.day.days.filter((x) => !x.held).flatMap((x) => x.why).join(" ");
    parts("DAY: each page day against stage 8's, 11b's and node's", [["a clock that is not seven acts", /not seven acts/.test(dayWhy((nd, pg) => { pg.days[0].clock.splice(3, 1); }))],
        ["a clock with other ticks in it", /not stage 8's with the walk's/.test(dayWhy((nd, pg) => { const c = pg.days[0].clock; c[3] = { ...c[3], to: c[3].to + 0 }; pg.days[0].clock = Y.clockWithFollow(Pl.clockWithWalk(N8.days[0].clock, N11.walks[0].ticks), Y.walkTicks(pg.days[0].follow) + 1); }))],
        ["another walk upwind", /not 11b's walk/.test(dayWhy((nd, pg) => { pg.days[1].walk.sha256 = sha("other"); }))],
        ["another follow walk", /is not node's day/.test(dayWhy((nd, pg) => { pg.days[1].follow.n += 1; }))],
        ["another forage life", /forage \(C1\)/.test(dayWhy((nd, pg) => { pg.days[2].forage.visits[3].drive += 1e-6; }))],
        ["another threat", /the threat \(firstSpikeFrame\)/.test(dayWhy((nd, pg) => { pg.days[2].threat.firstSpikeFrame = 51; }))],
        ["another chase", /the chase \(C1'\)/.test(dayWhy((nd, pg) => { pg.days[2].chase.trace.e[5] += 1e-3; }))],
        ["an orient life that drifted", /the orient life's out/.test(dayWhy((nd, pg) => { pg.days[3].orient.out += 1e-6; }))],
        ["a phi that drifted", /phi \(by/.test(dayWhy((nd, pg) => { pg.days[3].record.morning.phi[10] += 1e-6; }))],
        ["no such day in the records", /no such day in stage 8's record/.test(readOf(null, { n8: { days: N8.days.slice(0, 9) } }).parts.day.days.filter((x) => !x.held).flatMap((x) => x.why).join(" "))],
        ["the row misses when one of the ten does", readOf((nd, pg) => { pg.days[1].walk.sha256 = sha("other"); }).rows.DAY === false]]);
    const memWhy = (f) => readOf(f).parts.mem.days.filter((x) => !x.held).flatMap((x) => x.why).join(" ");
    parts("MEMORY: the forage act's record, the connections, and 15a's sniffs", [["the forage act's record is not the day's", /not the day's without this act \(C1\)/.test(memWhy((nd, pg) => { pg.days[0].forage.visits[2].drive += 1e-7; }))],
        ["a connection moved", /did not leave every connection/.test(memWhy((nd, pg) => { pg.days[0].follow.memoryKept = false; }))],
        ["no word on the connections at all", /memoryKept undefined/.test(memWhy((nd, pg) => { delete pg.days[0].follow.memoryKept; }))],
        ["sniffs that are not 15a's", /sniffs \d+ against 15a's/.test(memWhy((nd, pg) => { pg.days[1].follow.sniffs -= 1; }))],
        ["through that is not 15a's", /through \d+ against 15a's/.test(memWhy((nd, pg) => { pg.days[1].follow.through -= 1; }))],
        ["the row misses when one of the ten does", readOf((nd, pg) => { pg.days[0].follow.memoryKept = false; }).rows.MEMORY === false]]);
    const slow = readOf((nd, pg) => { for (const w of pg.walks) if (w.draw) w.draw = w.draw.map(() => 20); });
    parts("D3-FOLLOW: every shown sample's time", [["the samples are the shown walks'", readOf().parts.d3.n === Y.pageWalks().filter((w) => w.show).reduce((s, w) => s + byKA.get(`${w.k}:${w.arm}`).n, 0)],
        ["the median and the p95 are the 50th and the 95th of them all", (() => { const r = readOf(), a = PAGE0.walks.filter((w) => w.draw).flatMap((w) => Y.drawOf(w)).sort((x, y) => x - y);
            return near(r.parts.d3.median, a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2, 1e-12) && near(r.parts.d3.p95, a[Math.ceil(0.95 * a.length) - 1], 1e-12) && r.parts.d3.p95 > r.parts.d3.median; })()],
        ["20 ms a sample misses the bounds", slow.rows["D3-FOLLOW"] === false],
        ["and the claim with it", slow.claim["IN-DAY-15b"] === "NOT SUPPORTED"]]);
}
{
    const r = readOf(), text = r.lines.join("\n"), bad = readOf((nd) => { nd.jobs[0].walks[0].through -= 1; });
    parts("the lines", [["the stage, the section and where it was registered", /STAGE 15b \(brain\/FLY_DAY_DEMO_WIP\.md section 28, registered at eb894d193\)/.test(r.lines[0])],
        ["a line for each of the six rows, in the note's order", Y.ROWS.every((k, i) => r.lines[i + 1].startsWith(`${k} HOLDS`))],
        ["the claim, and the five it rests on", /THE CLAIM: IN-DAY-15b SUPPORTED \(SAME-15a, WALKS, DAY, MEMORY, D3-FOLLOW all hold\)/.test(text)],
        ["the Brier line, over the six rows and the claim", /BRIER over 7 \(the six rows and IN-DAY-15b\): 0\.\d{4} \(FILES 0\.96 -> 1,/.test(text)],
        ["a row that missed scores 0 in it", /SAME-15a 0\.9 -> 0/.test(bad.lines.join("\n"))],
        ["what is reported is marked", r.lines.filter((l) => l.startsWith("(reported)")).length >= 8],
        ["the day's own fly's own line, against 27.8's", /the day's own fly reached a source on \d+ walks and the food's on \d+ of them/.test(text)],
        ["a line for each arm", Y.ARM_NAMES.every((a) => new RegExp(`\\(reported\\) ${a}`).test(text))],
        ["what each act took of the day", /the page's day 0, act by act: morning \d+/.test(text)],
        ["how long a day is with both walks, with one, and with neither", /a day with both walks ran [\d,]+ ticks on the clock; without this act [\d,]+; without either walk [\d,]+/.test(text)],
        ["the day's walk in words", /the page's day 0: /.test(text)], ["the files, their sizes and their times", /node's 200,123 bytes in 11 s on 4 workers; the page's 8,000,456 bytes in 549 s/.test(text)],
        ["the browser", /the browser: UA-15b/.test(text)], ["the modules that differ from the files as they are now", /differ from the files as they are now: none/.test(text)]]);
    const nw = readOf((nd) => { nd.tryout = true; });
    parts("a file that is not the registered run stops the read", [["FILES misses", nw.rows.FILES === false], ["the claim is NOT WEIGHED", nw.claim["IN-DAY-15b"] === "NOT WEIGHED"],
        ["the Brier score is FILES's alone", nw.brier.terms === 1], ["the line says what is wrong", /FILES MISSES/.test(nw.lines[1])]]);
}

// ---- 9. the note's own words -----------------------------------------------------------------------------------------------------------------------------
sec("9. section 28's words, read as text");
{
    ok("section 28 is in the note, with its title", SEC.length > 2000 && /## 28\. STAGE 15b REGISTRATION/.test(SEC));
    parts("28.2's choices are the module's", [["the act is called follow", /`follow`/.test(SEC)], ["it sits between forage and the threat", /between (the )?forage( act)? and the threat/.test(SEC)],
        ["100 days in node", /100 days/.test(SEC)], ["ten days on the page", /ten days/.test(SEC)], ["the walk is 15a's LEARNED walk at END", /LEARNED/.test(SEC) && /END/.test(SEC)],
        ["the two files are named", Object.values(C.files).every((f) => SEC.includes(f))], ["the four held records are named", Object.values(C.held).every((h) => SEC.includes(h.file))]]);
    parts("28.3's rows and 28.4's forecasts are the module's", [...Y.ROWS.map((r) => [`${r} is in the note`, SEC.includes(r)]), ["the claim is in the note", SEC.includes("IN-DAY-15b")],
        ["every forecast is written there, as a percentage", Object.entries(C.forecasts).every(([k, v]) => SEC.includes(`| ${k}${k === C.registration.claim ? " (claim)" : ""} | ${Math.round(100 * v)}% |`))],
        ["the two bounds are written there", SEC.includes("6.67") && SEC.includes("13.3")]]);
    parts("28.5's build list is what was built", [...Object.values({ a: "brain/flyDayFollow.mjs", b: "brain/flyDayFollowPage.mjs", c: "tools/flyDayFollowRun.mjs", d: "tools/flyDayStage15bAgg.mjs", e: "tools/ship/flyDayFollow-selfcheck.mjs", f: "tools/flyDayFollowSweep.mjs" })
        .map((f) => [`${f} is named in the note and is on disk`, SEC.includes(f) && fs.existsSync(path.join(ENG, f))])]);
}

finish();
