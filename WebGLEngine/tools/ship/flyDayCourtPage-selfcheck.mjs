// WebGLEngine/tools/ship/flyDayCourtPage-selfcheck.mjs -- UNNUMBERED. The PURE gate of stage 13b, the courtship on the page (brain/FLY_DAY_DEMO_WIP.md section 26): brain/flyDayCourtPage.mjs
// (COURT_PAGE against values written here and against the note's section 26; the kit on made-up files, with its refusals; the page's courtship a tick at a time against flyDayCourt.runCourtship,
// bit for bit; a way's record against the 13a runner's, its sha256s by crypto.subtle; the samples and their sha256 against the ear's own; the act's loop: its ways, records, drives, tick times (the
// drawing inside them), yields, pace, stop and refusals; the views on recording canvases, for shape; PAGE's rule field by field, each way; the rows at their bounds, the claim, the Brier score), the
// reader tools/flyDayStage13bAgg.mjs end to end on made-up records (each row both ways, FILES's every refusal, the lines, the command line), tools/ship/flyDay.mjs --stage 13b (a scripted page:
// every call a try-out or a refusal) and fly-day.html's courtship act (its text; the page itself is tools/ship/flyDayRun-selfcheck.mjs's 1n and 2m).
// NOTHING HERE RUNS A REGISTERED COURTSHIP OR READS A FILE IN vendor/male-cns OR A RUN'S RECORD: every cell, edge, life and LIF seed is made up (the lives 880000001 + 7919 k and the LIF seeds
// 1900000001 + 7919 k, 13a's gate's). The registered seeds and sha256s appear only as numbers the records are checked against.
// SABOTAGE LOG: tools/flyDayCourtPageSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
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
const athrows = async (fn, re) => { try { await fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const clone = (x) => JSON.parse(JSON.stringify(x));
const sha = (s) => createHash("sha256").update(s).digest("hex");
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");
const finish = () => { finished = true; console.log(`\n${n - fails}/${n} checks pass`); if (fails) console.log(`${fails} FAILED`); process.exit(fails ? 1 : 0); };
/** Bit for bit: numbers by Object.is (so -0 and 0 differ), arrays and objects key by key in order. */
function same(a, b) {
    if (typeof a === "number" || typeof b === "number") return Object.is(a, b);
    if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return a === b;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every((k, i) => k === kb[i] && same(a[k], b[k]));
}
const sameF32 = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));

const CP = await import("../../brain/flyDayCourtPage.mjs");
const K = await import("../../brain/flyDayCourt.mjs");
const SG = await import("../../brain/flyDaySong.mjs");
const C = await import("../../brain/flyDayChase.mjs");
const SS = await import("../../brain/flyDaySongShow.mjs");
const RUN = await import("../flyDayCourtRun.mjs");
const AGG = await import("../flyDayStage13bAgg.mjs");
const XF = await import("./flyDay.mjs");
const X = CP.COURT_PAGE, D = C.DAY_CHASE, T = K.COURT.ticks, S = C.wiringOf("fly:medial").S;
const LIVES = Object.freeze(Array.from({ length: 100 }, (_, k) => 880000001 + 7919 * k)), LIF_SEEDS = Object.freeze(Array.from({ length: 100 }, (_, k) => 1900000001 + 7919 * k));

// ---- 1. COURT_PAGE, against values written here and the note ----------------------------------------------------------------------------------------------------------------------------------
sec("1. COURT_PAGE against values written here, 13a's, and section 26's words");
ok("the registration: section 26 of the note at eb0ba240d; integrity FILES; weighed PAGE, SOUND and D3-COURT; the claim ON-PAGE", X.registration.note === "brain/FLY_DAY_DEMO_WIP.md" && X.registration.section === 26
    && X.registration.registeredAt === "eb0ba240d" && eq(X.registration.integrity, ["FILES"]) && eq(X.registration.weighed, ["PAGE", "SOUND", "D3-COURT"]) && X.registration.claim === "ON-PAGE");
ok("the four rows in 26.3's order", eq(CP.ROWS, ["FILES", "PAGE", "SOUND", "D3-COURT"]));
ok("the forecasts, written here", eq(X.forecasts, { FILES: 0.97, PAGE: 0.85, SOUND: 0.92, "D3-COURT": 0.80, "ON-PAGE": 0.65 }));
ok("the page's courtships 0 to 9, 0 and 1 in full (13a's own list), the try-outs 0 and 1; drawn every 10 ticks; 1e-9; 10 and 20 ms on (b)", eq(X.courtships, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) && X.full === K.COURT.full
    && eq(X.full, [0, 1]) && eq(X.tryouts, [0, 1]) && X.every === 10 && X.tol === 1e-9 && eq(X.bounds, { median: 10, p95: 20 }) && X.timedWay === "b");
ok("the node record: 13a's file, committed at f8c411031, its sha256; the page's file; the round", X.node.file === "brain/flyDay-stage13a.node.json" && X.node.file === K.COURT.files.node && X.node.commit === "f8c411031"
    && X.node.sha256 === "96f94cfcd147165f2297e1f457204c73bec8529ecb268854b2a00768c1f9c5d2" && X.files.page === "brain/flyDay-stage13b-page.json" && X.round === "fly-day-stage13b");
ok("her GF's mark; the strip's four parts (26.2)", X.gfMark === "her Giant Fiber: no takeoff (13)" && X.strip.includes("He is the chase's circuit (stage 4a), and sings 12b's pips when she is within 1 cm.")
    && X.strip.includes("She is the chase's passer, with 12b's stand-in ear and the male CNS's circuit, (a) or (b): there is no female connectome.") && X.strip.includes("Her slowing is a stand-in rule (25.2).")
    && X.strip.includes("Her Giant Fiber fires to his song on every courtship in node (25.8); here it is drawn and moves nothing."));
ok("PAGE's rule by field (26.3): the whole numbers and calls exactly, every other number within 1e-9, the paths' sha256s not compared", eq(CP.RULE.scores, { exact: ["seed", "inFront", "scored", "first", "never", "stood", "sung", "sungScored"], near: ["share", "sumAbsE", "least"] })
    && eq(CP.RULE.windows, { exact: ["ticks", "inFront", "sung"], near: ["stepSum"] }) && eq(CP.RULE.her, { exact: ["late", "stepsOff", "heard"], near: ["stepSum", "lateSum", "H"] })
    && eq(CP.RULE.first, { exact: ["tick", "step", "sings"], near: ["r", "eh"] }) && eq(CP.RULE.trace, { exact: ["walk", "sings"], ear: ["relay", "gfL", "gfR", "sL", "sR"], near: ["e", "seen", "c", "th", "x", "y", "px", "py", "r", "ph", "eh", "v"] })
    && eq(CP.RULE.notCompared, ["c1Sha800", "pathSha", "chase4aSha800"]));
ok("the rule's columns are 13a's columns, each named once", eq([...CP.RULE.trace.exact, ...CP.RULE.trace.ear, ...CP.RULE.trace.near].sort(), [...K.COURT_FIELDS, ...K.EAR_FIELDS].sort()));
ok("the path's fields are the runner's", eq(CP.PATH_FIELDS, RUN.PATH_FIELDS));
{
    const reg = CP.courtshipsOf(false), tr = CP.courtshipsOf(true);
    ok("courtshipsOf: courtships 0 to 9 on DAY_CHASE.lives with 13a's LIF seeds (1600000001 + 7919 k), 0 and 1 in full", reg.length === 10 && reg.every((c, i) => c.k === i && c.seed === D.lives[i] && c.lifSeed === 1600000001 + 7919 * i && c.full === (i < 2)));
    ok("courtshipsOf(true): the try-outs 0 and 1 on DAY_CHASE.tryout, LIF seeds 1700000001 and 1700007920, in full", tr.length === 2 && tr.every((c, i) => c.k === i && c.seed === D.tryout[i] && c.full === true)
        && tr[0].lifSeed === 1700000001 && tr[1].lifSeed === 1700007920);
}
ok("the modules a page run records, written here: the page's, 13a's, the song's, the chase's and what they import, the command's, its harness, the page and the three circuit files", eq(CP.MODULES, ["brain/flyDayCourtPage.mjs",
    "brain/flyDayCourt.mjs", "brain/flyDaySong.mjs", "brain/flyDaySongShow.mjs", "brain/flyDayChaseShow.mjs", "brain/lifShiuWgsl.mjs", "brain/flyDayChase.mjs", "brain/lc10Topology.mjs", "brain/lc10Synapses.mjs", "brain/lc10Places.mjs",
    "brain/rl/odorEnv.mjs", "tools/ship/flyDay.mjs", "tools/ship/webgpuHarness.mjs", "fly-day.html", "vendor/male-cns/ear-circuit.json", "vendor/male-cns/gf-two-step.json", "vendor/male-cns/jo-outputs.json"])
    && CP.MODULES.every((m) => fs.existsSync(path.join(ENG, m))));
const NOTE = read("brain/FLY_DAY_DEMO_WIP.md"), at26 = NOTE.indexOf("\n## 26. STAGE 13b REGISTRATION"), end26 = at26 < 0 ? -1 : NOTE.indexOf("\n## 27. ", at26), s26 = at26 < 0 ? "" : NOTE.slice(at26, end26 < 0 ? NOTE.length : end26);
const at264 = s26.indexOf("\n### 26.4 "), s264 = at264 < 0 ? "" : s26.slice(at264, s26.indexOf("\n### 26.5 ", at264) < 0 ? s26.length : s26.indexOf("\n### 26.5 ", at264));
const fc = Object.fromEntries([...s264.matchAll(/^\| ([A-Z0-9-]+)(?: \(claim\))? \| (\d+)% \|$/gm)].map((m) => [m[1], Number(m[2]) / 100]));
ok("26.4's forecasts table, parsed: five, each COURT_PAGE's", Object.keys(fc).length === 5 && Object.entries(X.forecasts).every(([k, v]) => fc[k] === v), JSON.stringify(fc));
const has = (...ps) => { const miss = ps.filter((p) => !s26.includes(p)); return { ok: miss.length === 0, miss }; };
{
    const h = has("the courtship k (0 to 99: `DAY_CHASE.lives[k]` with LIF seed 1600000001 + 7919 k, 13a's), and her circuit: (b) with the two-step cells (the default), (a), or no song",
        "A GF spike is marked \"her Giant Fiber: no takeoff (13)\".", "It is not paced, and it draws every 10 ticks, as the chase act does unpaced.", "**Courtships 0 to 9,** each three ways (no song, (a), (b)). Courtships 0 and 1 carry every tick, as 13a kept them. Every way with the song also carries every tick's two drives.",
        "**Written to `brain/flyDay-stage13b-page.json`,** with every tick's time (the whole tick, and the ear's share)", "(`DAY_CHASE.tryout[0]` and `[1]`, LIF seeds 1700000001 and 1700007920), three ways, every tick. The file says it is a try-out.",
        "`brain/flyDay-stage13a.node.json` (f8c411031, sha256 96f94cfc…)", "the three circuit files are fetched from the engine's origin, and refused unless their sha256s are 25.2's");
    ok("26.2's words: the controls, the GF's mark, unpaced every 10 ticks, courtships 0 to 9, the file, the try-out, the node record, the files", h.ok, h.miss.join(" | ").slice(0, 300));
}
{
    const h = has("Its (a) has 865 cells and 10,483 edges, and its (b) 1,182 cells, 17,532 edges and 317 added. The node record is 13a's, by its sha256. The page file holds courtships 0 to 9 in order, three ways each, 0 and 1 with every tick, and is not a try-out",
        "by C1′ widened to the courtship (below). HOLDS on 10 of 10, all three ways", "the page's samples' sha256 equals the one node computes from the page's own drives. HOLDS on 20 of 20",
        "over the 60,000 ticks of courtships 0 to 9", "HOLDS if the median ≤ 10 ms and the p95 ≤ 20 ms (16.3's tick bounds, the nearest rank)", "in-front call (|e| ≤ 15°)", "**Within 1e-9:** every other number:",
        "**Not compared:** the sha256s of the paths and of the first 800 ticks.", "the samples are 0.5 × the drive × flyDaySong's waveAt, as float32, left channel then right, the sha256 over their bytes (12b's)",
        "**SUPPORTED** if PAGE, SOUND and D3-COURT hold;", "**not weighed** if FILES misses.", "**The Brier score:** over the four rows and ON-PAGE (5 terms). If FILES misses, over FILES alone.");
    ok("26.3's words: FILES, PAGE, SOUND and D3-COURT's rules, C1′ widened, the claim and the Brier score", h.ok, h.miss.join(" | ").slice(0, 300));
}
ok("the in-front call's bound is the chase's 15 degrees", Math.abs(D.overlap - 15 * Math.PI / 180) < 1e-15);

// ---- 2. the kit on made-up files ------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("2. courtKitOf on made-up files (13a's gate's made-up world), with its refusals");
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
const TXT = { a: JSON.stringify(W.ear), twoStep: JSON.stringify(W.two), joOut: JSON.stringify(W.jo) };
const FAKE = { a: { file: "made/up/ear.json", sha256: sha(TXT.a) }, twoStep: { file: "made/up/two.json", sha256: sha(TXT.twoStep) }, joOut: { file: "made/up/jo.json", sha256: sha(TXT.joOut) } };
const asked = [];
const fetchOf = (texts, status = 200) => async (url) => {
    asked.push(url);
    const key = Object.keys(FAKE).find((k) => "/" + FAKE[k].file === url);
    if (!key || status !== 200) return { ok: false, status: key ? status : 404 };
    const b = new TextEncoder().encode(texts[key]);
    return { ok: true, status: 200, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) };
};
const kit = await CP.courtKitOf({ fetchFn: fetchOf(TXT), files: FAKE });
ok("the three files asked for at the origin's root, in order", eq(asked, ["/made/up/ear.json", "/made/up/two.json", "/made/up/jo.json"]));
ok("their sha256s by crypto.subtle are node's", eq(kit.files, { a: { file: FAKE.a.file, sha256: FAKE.a.sha256 }, twoStep: { file: FAKE.twoStep.file, sha256: FAKE.twoStep.sha256 }, joOut: { file: FAKE.joOut.file, sha256: FAKE.joOut.sha256 } }));
{
    const mA = SG.modelOf(W.ear), mB = SG.modelOf(CB);
    ok("(a) is flyDaySong.modelOf of the ear's file; (b) of flyDayCourt.circuitBOf of the three; the added and their counts", kit.a.n === mA.n && kit.a.E === mA.E && eq(kit.a.ids, mA.ids) && eq(Array.from(kit.a.cnt), Array.from(mA.cnt))
        && kit.b.n === mB.n && kit.b.E === mB.E && eq(kit.b.ids, mB.ids) && eq(Array.from(kit.b.cnt), Array.from(mB.cnt)) && eq(kit.added, CB.added) && eq(kit.counts, CB.counts) && kit.b.n === 32 && kit.b.E === 49);
}
ok("the read-out is the chase's (fly:medial), with its library", kit.S === S && kit.lib === C.wiringOf("fly:medial") && K.COURT.wiring === "fly:medial");
ok("a file whose bytes are not the ones asked for is refused", await athrows(() => CP.courtKitOf({ fetchFn: fetchOf({ ...TXT, twoStep: TXT.twoStep + " " }), files: FAKE }), /made\/up\/two\.json is not 25\.2's/));
ok("a file the origin does not serve is refused", await athrows(() => CP.courtKitOf({ fetchFn: fetchOf(TXT, 500), files: FAKE }), /made\/up\/ear\.json answered 500/));
{
    const urls = [];
    const r = await athrows(() => CP.courtKitOf({ fetchFn: async (u) => { urls.push(u); return { ok: false, status: 404 }; } }), /vendor\/male-cns\/ear-circuit\.json answered 404/);
    ok("by default it asks for 25.2's file at the origin's root", r && eq(urls, ["/vendor/male-cns/ear-circuit.json"]));
}

// ---- 3. the courtship a tick at a time, against runCourtship ----------------------------------------------------------------------------------------------------------------------------------------
sec("3. Courtship a tick at a time against flyDayCourt.runCourtship, bit for bit (the made-up world, made-up lives and seeds)");
const optsOf = (w, i = 0) => ({ seed: LIVES[i], lifSeed: w === "off" ? null : LIF_SEEDS[i], S, trace: true, countsFrom: w === "b" ? kit.a.n : null });
const modelOfWay = (w) => (w === "off" ? null : kit[w]);
const NODE = {}, PAGEC = {};
for (const w of K.WAYS) {
    NODE[w] = K.runCourtship(modelOfWay(w), optsOf(w));
    const c = new CP.Courtship(modelOfWay(w), { ...optsOf(w), samples: w !== "off" }), steps = [];
    while (!c.done) { const t = c.tick, st = c.step(); steps.push(st.k.t === t); }
    PAGEC[w] = { c, r: c.result(), steps };
}
ok("without the song: the page's courtship is runCourtship's, bit for bit", same(PAGEC.off.r, NODE.off));
ok("on (a): the page's courtship is runCourtship's, bit for bit (filling the samples too)", same(PAGEC.a.r, NODE.a));
ok("on (b): the page's courtship is runCourtship's, bit for bit, the added cells' spikes too", same(PAGEC.b.r, NODE.b) && Array.isArray(PAGEC.b.r.counts) && PAGEC.b.r.counts.length === 3);
ok("every tick is listened to on the tick just walked; 6000 ticks; done at the end", K.WAYS.every((w) => PAGEC[w].steps.length === T && PAGEC[w].steps.every(Boolean) && PAGEC[w].c.done && PAGEC[w].c.tick === T));
ok("the made-up world is heard: her relay spiked and her GF too (on (a))", NODE.a.relay.ticks > 100 && NODE.a.groups.gf.L > 0 && NODE.a.her.stepsOff > 0, `${NODE.a.relay.ticks} relay ticks, GF L ${NODE.a.groups.gf.L}`);
ok("with the samples, the ear filled them: some are not 0", Array.from(PAGEC.a.c.ear.audio.L.subarray(0, T * 441)).some((x) => x !== 0) && PAGEC.off.c.ear === null);
{
    const c = new CP.Courtship(kit.a, optsOf("a")), k0 = c.walk();
    ok("walk() is her step from the heard ticks before, then the life's tick; listen(k) the ear on it", k0.t === 0 && k0.v === D.passerStepCm && c.tick === 1 && c.heard === 0 && c.listen(k0).k === k0 && c.last.k === k0);
}
ok("a courtship needs a read-out", throws(() => new CP.Courtship(null, { seed: LIVES[0] }), /read-out/));
{
    const short = new CP.Courtship(kit.a, { ...optsOf("a", 1), ticks: 50 }); while (!short.done) short.step();
    const r = short.result(), nr = K.runCourtship(kit.a, { ...optsOf("a", 1), ticks: 50 });
    ok("ticks is the courtship's length: a 50-tick courtship, runCourtship's too", r.ticks === 50 && r.trace.e.length === 50 && same(r, nr));
}

// ---- 4. a way's record --------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("4. wayRecordOf against the 13a runner's wayOf, its sha256s by crypto.subtle");
const PW = {}, NW = {};
for (const w of K.WAYS) { PW[w] = await CP.wayRecordOf(PAGEC[w].r, true); NW[w] = RUN.wayOf(NODE[w], true); }
ok("kept whole: the runner's record, field for field, each way", K.WAYS.every((w) => same(PW[w], NW[w])));
ok("not kept whole: the runner's record without every tick", (await Promise.all(K.WAYS.map(async (w) => same(await CP.wayRecordOf(PAGEC[w].r, false), RUN.wayOf(NODE[w], false))))).every(Boolean) && !("trace" in await CP.wayRecordOf(PAGEC.a.r, false)));
ok("the sha256s: the relay's list, the first 800 ticks and the path, by the runner's own functions", PW.a.relay.sha256 === RUN.listSha(NODE.a.relay.list) && PW.a.c1Sha800 === RUN.c1Sha(NODE.a.trace) && PW.a.pathSha === RUN.pathSha(NODE.a.trace));
ok("a record needs every tick to hash", await athrows(() => CP.wayRecordOf({ ...PAGEC.a.r, trace: null }, false), /traced/));
ok("shaText is node's sha256 of the string's UTF-8 bytes", (await CP.shaText("courtship \u00e9 13b")) === sha("courtship \u00e9 13b"));

// ---- 5. the samples ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("5. the samples and their sha256 against the ear's own");
{
    const ear = PAGEC.a.c.ear, sL = Array.from(ear.sL), sR = Array.from(ear.sR), sm = CP.samplesOf(sL, sR);
    ok("samplesOf: each tick's 441 samples, 0.5 x the drive x waveAt, as float32, as the ear filled them", sm.L instanceof Float32Array && sm.L.length === T * 441 && sameF32(sm.L, ear.audio.L) && sameF32(sm.R, ear.audio.R));
    ok("samplesShaOf: the ear's own samples' sha256 (the left channel's float32 bytes, then the right's)", (await CP.samplesShaOf(sL, sR)) === (await SS.sha256Of(ear.audioBytes()))
        && (await CP.samplesShaOf(sL, sR)) === createHash("sha256").update(Buffer.from(sm.L.buffer)).update(Buffer.from(sm.R.buffer)).digest("hex"));
    const t = sL.findIndex((x) => x > 0 && x < 1), up = sL.slice(); up[t] = Math.fround(sL[t] * (1 + 2 ** -20));
    ok("one drive one float32 step away: another sha256", t >= 0 && up[t] !== sL[t] && (await CP.samplesShaOf(up, sR)) !== (await CP.samplesShaOf(sL, sR)));
    ok("left and right are not interchangeable", (await CP.samplesShaOf(sR, sL)) !== (await CP.samplesShaOf(sL, sR)) && !eq(sL, sR));
    ok("samplesOf refuses drives that are not two a tick", throws(() => CP.samplesOf([0], [0, 1]), /as many left as right/) && throws(() => CP.samplesOf(null, []), /two drives/));
}

// ---- 6. the act's loop --------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("6. courtActOnPage: its ways, records, drives, tick times, yields, pace, stop and refusals");
const clockOf = () => { let t = 0; return { now: () => t++, add: (d) => { t += d; } }; };
const CS = [{ k: 0, seed: LIVES[0], lifSeed: LIF_SEEDS[0], full: true }, { k: 5, seed: LIVES[1], lifSeed: LIF_SEEDS[1], full: false }];
let yields = 0;
const onWays = [], clk = clockOf();
const ACT = await CP.courtActOnPage({ kit, courtships: CS, now: clk.now, yieldNow: async () => { yields++; }, onWay: (rec, w) => { onWays.push(`${rec.k} ${w} ${!!rec[w]}`); } });
const NODE5 = Object.fromEntries(K.WAYS.map((w) => [w, K.runCourtship(modelOfWay(w), optsOf(w, 1))]));
const strip = (x) => { const y = { ...x }; for (const f of ["early", "ms", "drives", "samples"]) delete y[f]; return y; };
ok("each courtship's three ways in order, onWay after each with its record", eq(onWays, ["0 off true", "0 a true", "0 b true", "5 off true", "5 a true", "5 b true"])
    && eq(ACT.courtships.map((c) => [c.k, c.seed, c.lifSeed, c.full]), CS.map((c) => [c.k, c.seed, c.lifSeed, c.full])));
ok("each way's record is wayRecordOf of runCourtship's, kept whole on the full courtship only", K.WAYS.every((w) => same(strip(ACT.courtships[0][w]), NW[w]) && same(strip(ACT.courtships[1][w]), RUN.wayOf(NODE5[w], false))));
ok("whole: not stopped early, 6000 ticks", ACT.courtships.every((c) => K.WAYS.every((w) => c[w].early === false && c[w].ticks === T)));
ok("the song's ways carry every tick's two drives (the ear's float32s) and the samples' sha256; the way without the song neither", ACT.courtships.every((c, i) => ["a", "b"].every((w) => {
    const nr = i === 0 ? NODE[w] : NODE5[w], x = c[w];
    return Array.isArray(x.drives.sL) && same(x.drives.sL, nr.trace.sL) && same(x.drives.sR, nr.trace.sR) && /^[0-9a-f]{64}$/.test(x.samples);
}) && c.off.drives === undefined && c.off.samples === undefined));
ok("the samples' sha256 is the one samplesShaOf gives from the way's own drives", (await Promise.all(ACT.courtships.flatMap((c) => ["a", "b"].map(async (w) => (await CP.samplesShaOf(c[w].drives.sL, c[w].drives.sR)) === c[w].samples)))).every(Boolean));
ok("every tick timed whole: the walk, the ear and the views between the first clock read and the last (3 a tick here); the ear's share apart (1); none apart without the song", ACT.courtships.every((c) => K.WAYS.every((w) => c[w].ms.whole.length === T
    && c[w].ms.whole.every((x) => x === 3) && (w === "off" ? c[w].ms.ear === null : c[w].ms.ear.length === T && c[w].ms.ear.every((x) => x === 1)))));
ok("unpaced, it yields to the page every 10 ticks: 600 a way", yields === 6 * 600, `${yields}`);
{
    let q = 0, paced = 0, ys = 0;
    const r = await CP.courtActOnPage({ kit, courtships: [CS[1]], ways: ["b"], now: clockOf().now, stop: () => ++q > 123, pace: async () => { paced++; }, yieldNow: async () => { ys++; }, keepAudio: true });
    const x = r.courtships[0].b, c = new CP.Courtship(kit.b, { ...optsOf("b", 1), samples: true });
    for (let t = 0; t < 123; t++) c.step();
    ok("stopped: early, at the tick it was stopped, its record of the ticks run (only the way asked for)", x.early === true && x.ticks === 123 && x.ms.whole.length === 123 && x.drives.sL.length === 123 && same(strip(x), await CP.wayRecordOf(c.result(), false))
        && r.courtships[0].off === undefined && r.courtships[0].a === undefined);
    ok("its samples' sha256 is of the ticks run", x.samples === await SS.sha256Of(c.ear.audioBytes()));
    ok("paced: pace after every tick, and no other yield", paced === 123 && ys === 0);
    ok("stopped early, its words say so, and of the ticks run (no scored tick before tick 200, no last 10 s)", CP.courtWords({ k: 5, b: x }, "b").startsWith("courtship 5 on her circuit (b) (stopped after 123 ticks): no scored tick yet; he sang on ")
        && !CP.courtWords({ k: 5, b: x }, "b").includes("her mean step"));
    ok("keepAudio: the samples kept, not enumerable (never written to a file)", !!x.audio && x.audio.L.length === 123 * 441 && sameF32(x.audio.L, c.ear.audio.L.subarray(0, 123 * 441)) && !Object.keys(x).includes("audio") && !JSON.stringify(x).includes("\"audio\""));
}
ok("it needs a kit", await athrows(() => CP.courtActOnPage({ kit: null, courtships: CS }), /a kit/) && await athrows(() => CP.courtActOnPage({ kit: { a: kit.a, b: kit.b }, courtships: CS }), /a kit/));
ok("it refuses a way that is not 13a's", await athrows(() => CP.courtActOnPage({ kit, courtships: CS, ways: ["a", "c"] }), /no way c/));

// ---- 7. the views, for shape ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("7. the views on recording canvases (shape only), drawn inside the timed tick");
const canvasOf = (w, h, clock = null) => {
    const log = { calls: 0, texts: [], arcs: [] }, store = {};
    const cv = { width: w, height: h, log };
    const ctx = new Proxy(store, {
        get: (o, k) => (k === "canvas" ? cv : k in o ? o[k] : (...args) => { log.calls++; if (k === "fillText") log.texts.push(String(args[0])); if (k === "arc") log.arcs.push(args); if (k === "fillRect" && clock) clock.add(1000); return { width: 10 }; }),
        set: (o, k, v) => { o[k] = v; return true; },
    });
    cv.getContext = () => ctx;
    return cv;
};
{
    const clk2 = clockOf(), cvs = { world: canvasOf(480, 270, clk2), eye: canvasOf(480, 270), gf: canvasOf(480, 120), ear: canvasOf(480, 280) };
    let q = 0;
    const r = await CP.courtActOnPage({ kit, courtships: [CS[0]], ways: ["a"], canvases: cvs, now: clk2.now, stop: () => ++q > 400, yieldNow: async () => {} }), x = r.courtships[0].a;
    const drawTicks = x.ms.whole.map((v, t) => [v, t]).filter(([v]) => v > 3).map(([, t]) => t);
    ok("drawn every 10 ticks, inside the tick's time: the drawing ticks are the 10th, 20th, ...", drawTicks.length === 40 && drawTicks.every((t, i) => t === 10 * (i + 1) - 1) && x.ms.whole.filter((v) => v === 3).length === 360, `${drawTicks.slice(0, 5)}`);
    ok("the four views drew: the top view, his circuit, her step and her ear's panel", Object.values(cvs).every((c) => c.log.calls > 0));
    const apart = cvs.world.log.texts.filter((s) => s.includes(" cm apart; "));
    ok("the top view's words at each of its 41 drawings (every 10 ticks, and once at the stop): the time of 60 s, the distance and whether he sings (both said here); the legend", apart.length === 41 && apart.every((s) => /^\d+\.\d\d s of 60 s; \d+\.\d\d cm apart; (he sings|he is silent \(more than 1 cm away\))$/.test(s))
        && apart.some((s) => s.endsWith("; he sings")) && apart.some((s) => s.endsWith("; he is silent (more than 1 cm away)")) && cvs.world.log.texts.some((s) => s.includes("green ring: 1 cm round her, where he sings")), apart.slice(0, 2).join(" | "));
    ok("the ring round her: 1 cm (K.COURT.singCm) at the top view's scale, 480 / 6 px a cm", cvs.world.log.arcs.length === 41 && cvs.world.log.arcs.every((a) => a[2] === 80 * K.COURT.singCm && a[3] === 0 && a[4] === 2 * Math.PI));
    ok("her step's view: H as heard ticks over 6000, and her step now", cvs.gf.log.texts.some((s) => /^H = \d+ heard ticks \/ 6000 = \d\.\d{4}; her step now 0\.0\d{4} cm$/.test(s)));
    const gfAt = NODE.a.trace.gfL.findIndex((v) => v > 0);
    ok("her ear's panel marks her GF's first spike with 26.2's words, once", gfAt >= 0 && gfAt < 400 && cvs.ear.log.texts.filter((s) => s === "her Giant Fiber: no takeoff (13)").length === 1, `first GF tick ${gfAt}`);
    const cvs2 = { world: canvasOf(480, 270), eye: canvasOf(480, 270), gf: canvasOf(480, 120), ear: canvasOf(480, 280) };
    q = 0; await CP.courtActOnPage({ kit, courtships: [CS[0]], ways: ["off"], canvases: cvs2, now: clockOf().now, stop: () => ++q > 37, yieldNow: async () => {} });
    ok("without the song, no ear panel; stopped early, the views are drawn at the stop", cvs2.ear.log.calls === 0 && cvs2.world.log.texts.some((s) => s.startsWith("0.37 s of 60 s") && s.endsWith("no song")));
    {
        const c7 = new CP.Courtship(kit.a, { ...optsOf("a"), samples: true }), v7 = CP.viewsOf({ world: canvasOf(480, 270), eye: canvasOf(480, 270), gf: canvasOf(480, 120), ear: canvasOf(480, 280) }, { way: "a", lib: kit.lib, court: c7 });
        const at0 = [c7.life.x, c7.life.y], pat0 = [c7.life.px, c7.life.py], tr = NODE.a.trace;
        for (let t = 0; t < 301; t++) v7.push(c7, c7.step());
        const st = v7.state, heard = tr.relay.slice(0, 301).map((r, t) => [r, t]).filter(([r]) => r > 0).map(([, t]) => t);
        ok("the views' trails start where the flies start and take every second tick (151 points after 301 ticks), his and hers", st.trail.length === 151 && st.ptrail.length === 151 && eq(st.trail[0], at0) && eq(st.ptrail[0], pat0)
            && st.trail.slice(1).every(([x, y], j) => x === tr.x[2 * j + 1] && y === tr.y[2 * j + 1]) && st.ptrail.slice(1).every(([x, y], j) => x === tr.px[2 * j + 1] && y === tr.py[2 * j + 1]));
        ok("her step each tick, and the ticks her relay spiked", eq(st.vs, tr.v.slice(0, 301)) && heard.length > 0 && eq(st.heardAt, heard), `${heard.length} heard ticks`);
    }
    const p = CP.courtPanelOf(canvasOf(480, 280).getContext("2d"));
    p.push({ sL: 0.5, sR: 0.2, joL: 3, joR: 1, spikes: [["relay", "L", 5]] }); p.draw();
    ok("the panel: nothing marked before a GF spike, marked after one", p.marked === false && (p.push({ sL: 0.5, sR: 0.2, joL: 3, joR: 1, spikes: [["gf", "L", 105]] }), p.draw(), p.marked === true));
}
{
    const rec = { k: 5, ...ACT.courtships[1] }, sp = (g) => g.L + g.R + g.none;
    const songWords = (w) => { const x = rec[w], s = x.scores, G = x.groups;
        return `courtship 5 on her circuit (${w}): he was in front on ${s.inFront} of ${s.scored} scored ticks (${(100 * s.inFront / s.scored).toFixed(1)}%); he sang on ${s.sung} ticks; her relay spiked on ${x.relay.ticks} ticks `
            + `(H ${x.her.H.toFixed(4)}); her mean step in the last 10 s ${(x.her.lateSum / x.her.late).toFixed(5)} cm\nher Giant Fiber: ${G.gf.L} left and ${G.gf.R} right spikes (her Giant Fiber: no takeoff (13): drawn, not wired); `
            + `AMMC-A1 ${sp(G.a1)}, vPN1 ${sp(G.vpn1)}, pC1 ${sp(G.pc1)}, DNa02 ${sp(G.dna02)}` + (w === "b" ? `; ${x.counts.filter((n) => n > 0).length} of the 3 two-step cells spiked` : "") + `; the samples' sha256 ${x.samples.slice(0, 12)}...`; };
    const o = rec.off.scores;
    ok("courtWords, word for word (written here): (a) and (b), her GF drawn and not wired, (b)'s two-step cells; without the song, her step and the ticks standing", rec.a.her.late > 0 && rec.a.scores.scored > 0
        && CP.courtWords(rec, "a") === songWords("a") && CP.courtWords(rec, "b") === songWords("b") && rec.b.counts.length === 3
        && CP.courtWords(rec, "off") === `courtship 5 without the song: he was in front on ${o.inFront} of ${o.scored} scored ticks (${(100 * o.inFront / o.scored).toFixed(1)}%); her step 0.02 cm throughout; ${o.stood} ticks standing`
        && CP.courtWords(rec, "x") === "", CP.courtWords(rec, "a").slice(0, 120));
    // the two-step cells that spiked, from counts set here: a cell that spiked once counts, one that never spiked does not (the made-up world has no cell that spikes exactly once)
    const rc = { ...rec, b: { ...rec.b, counts: [0, 1, 7] } };
    ok("courtWords counts the two-step cells that spiked at all: counts 0, 1 and 7 are 2 of the 3", CP.courtWords(rc, "b").includes("; 2 of the 3 two-step cells spiked; the samples' sha256 "),
        CP.courtWords(rc, "b").split("\n")[1].slice(-90));
}

// ---- 8. PAGE's rule, field by field ---------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("8. compareWays: PAGE's rule field by field, on made-up records");
const N0 = NW.a, NB = NW.b, NO = NW.off;
const cmpOf = (base, f, opts = { full: true, song: true }) => { const p = clone(base); f(p); return CP.compareWays(base, p, opts); };
const getAt = (o, pth) => pth.reduce((x, k) => x[k], o), setAt = (o, pth, v) => { getAt(o, pth.slice(0, -1))[pth[pth.length - 1]] = v; };
{
    const r = CP.compareWays(N0, clone(N0), { full: true, song: true });
    ok("the same record holds, every difference 0", r.ok && r.why.length === 0 && Object.values(r.worst).every((x) => x.d === 0) && Object.keys(r.worst).length > 10);
    ok("the way without the song and the way on (b) hold against themselves", CP.compareWays(NO, clone(NO), { full: true, song: false }).ok && CP.compareWays(NB, clone(NB), { full: true, song: true }).ok);
}
const gfT = N0.trace.gfL.findIndex((v) => v > 0), sungT = N0.trace.sL.findIndex((v) => v > 0 && v < 1), seenT = N0.trace.seen.findIndex((v) => v !== null);
const EXACT_PATHS = [["scores", "seed"], ["scores", "inFront"], ["scores", "scored"], ["scores", "first"], ["scores", "stood"], ["scores", "sung"], ["scores", "sungScored"], ["windows", 2, "ticks"], ["windows", 4, "inFront"],
    ["windows", 1, "sung"], ["her", "late"], ["her", "stepsOff"], ["her", "heard"], ["relay", "ticks"], ["groups", "relay", "L"], ["groups", "gf", "R"], ["groups", "pc1", "none"], ["first", "gf", "L", "tick"],
    ["first", "gf", "L", "step"], ["ticks"], ["trace", "relay", gfT], ["trace", "gfL", gfT], ["trace", "gfR", gfT], ["trace", "walk", 300]];
{
    const bad = EXACT_PATHS.filter((pth) => cmpOf(N0, (p) => setAt(p, pth, getAt(p, pth) + 1)).ok);
    ok("every whole number one off is a miss: the scores, windows, her steps, relay, groups, first spikes, ticks and every tick's counts", bad.length === 0 && gfT >= 0, bad.map((x) => x.join(".")).join(", "));
    ok("the added cells' spikes one off are a miss (on (b))", !cmpOf(NB, (p) => { p.counts[0]++; }).ok && !cmpOf(NB, (p) => { p.counts.push(0); }).ok);
    ok("a flipped call is a miss: never, a first spike's song, a tick's walk and song", !cmpOf(N0, (p) => { p.scores.never = !p.scores.never; }).ok && !cmpOf(N0, (p) => { p.first.gf.L.sings = !p.first.gf.L.sings; }).ok
        && !cmpOf(N0, (p) => { p.trace.walk[400] = !p.trace.walk[400]; }).ok && !cmpOf(N0, (p) => { p.trace.sings[400] = !p.trace.sings[400]; }).ok);
    ok("the relay list's sha256 is compared exactly", !cmpOf(N0, (p) => { p.relay.sha256 = "0".repeat(64); }).ok);
    ok("a drive one float32 step away is a miss (both sides)", sungT >= 0 && !cmpOf(N0, (p) => { p.trace.sL[sungT] = Math.fround(p.trace.sL[sungT] * (1 + 2 ** -20)); }).ok
        && !cmpOf(N0, (p) => { p.trace.sR[sungT] = Math.fround(p.trace.sR[sungT] * (1 + 2 ** -20) + 2 ** -30); }).ok);
}
const NEAR_PATHS = [["scores", "share"], ["scores", "sumAbsE"], ["scores", "least"], ["windows", 3, "stepSum"], ["her", "stepSum"], ["her", "lateSum"], ["her", "H"], ["first", "gf", "L", "r"], ["first", "gf", "L", "eh"],
    ...CP.RULE.trace.near.map((f) => ["trace", f, f === "seen" ? seenT : 1234])];
{
    const tooFar = NEAR_PATHS.filter((pth) => cmpOf(N0, (p) => setAt(p, pth, getAt(p, pth) + 2e-9)).ok), close = NEAR_PATHS.filter((pth) => !cmpOf(N0, (p) => setAt(p, pth, getAt(p, pth) + 5e-10)).ok);
    ok("every other number 2e-9 off is a miss: the scores' share, sum of |e| and least distance, the windows' and her steps' sums, H, a first spike's distance and bearing, every tick's continuous fields", tooFar.length === 0 && seenT >= 0, tooFar.map((x) => x.join(".")).join(", "));
    ok("and 5e-10 off holds (11.7's C1′: within 1e-9)", close.length === 0, close.map((x) => x.join(".")).join(", "));
    const r = cmpOf(N0, (p) => { p.trace.x[100] += 5e-10; });
    ok("the largest difference by field, and where", r.ok && Math.abs(r.worst["trace.x"].d - 5e-10) < 1e-15 && r.worst["trace.x"].where === "tick 100 x" && r.worst["trace.y"].d === 0);
}
{
    const t = 500, nn = clone(N0), pp = clone(N0); nn.trace.e[t] = D.overlap + 1e-12; pp.trace.e[t] = D.overlap - 1e-12;
    const r = CP.compareWays(nn, pp, { full: true, song: true });
    ok("the in-front call is compared exactly: |e| on either side of 15 degrees by 1e-12 is a miss though within 1e-9", !r.ok && r.why.some((w) => w.includes("tick 500 in front")));
    ok("a number against null is a miss (a seen bearing, a share)", !cmpOf(N0, (p) => { p.trace.seen[seenT] = null; }).ok && !cmpOf(N0, (p) => { p.scores.share = null; }).ok);
}
ok("a field the rule does not name is a miss, not passed over (the scores, her steps, a window, a column)", !CP.compareWays({ ...clone(N0), scores: { ...N0.scores, extra: 1 } }, { ...clone(N0), scores: { ...N0.scores, extra: 1 } }, { full: true, song: true }).ok
    && !CP.compareWays({ ...clone(N0), her: { ...N0.her, more: 0 } }, clone(N0), { full: true, song: true }).ok
    && (() => { const a = clone(N0); a.windows[0].extra = 2; const b = clone(a); return !CP.compareWays(a, b, { full: true, song: true }).ok; })()
    && (() => { const a = clone(N0); a.trace.extra = a.trace.e.slice(); const b = clone(a); return !CP.compareWays(a, b, { full: true, song: true }).ok; })());
ok("a column of another length is a miss; so is a missing first spike's record and a missing window", !cmpOf(N0, (p) => { p.trace.x.pop(); }).ok && !cmpOf(N0, (p) => { p.first.gf.L = null; }).ok && !cmpOf(N0, (p) => { p.windows.pop(); }).ok);
ok("a page with a window more, or a column a tick longer, is a miss; so is a page without its scores or her steps", !cmpOf(N0, (p) => { p.windows.push(clone(p.windows[0])); }).ok && !cmpOf(N0, (p) => { p.trace.x.push(0); }).ok
    && !cmpOf(N0, (p) => { p.scores = null; }).ok && !cmpOf(N0, (p) => { delete p.her; }).ok && !cmpOf(N0, (p) => { p.windows[2] = 7; }).ok);
ok("the first tick and the last are compared too", !cmpOf(N0, (p) => { p.trace.walk[0] = !p.trace.walk[0]; }).ok && !cmpOf(N0, (p) => { p.trace.x[T - 1] += 2e-9; }).ok && !cmpOf(N0, (p) => { p.trace.sL[0] = 0.5; }).ok);
ok("a first spike on no side (none) is compared, as L and R are", !cmpOf(N0, (p) => { p.first.pc1.none = p.first.pc1.none === null ? { tick: 1, step: 0, r: 1, eh: 0, sings: true } : null; }).ok
    && !cmpOf(N0, (p) => { p.first.relay.none = p.first.relay.none === null ? { tick: 2, step: 0, r: 1, eh: 0, sings: true } : null; }).ok);
ok("on a courtship not kept whole, every tick is not compared; kept whole, its absence is a miss", cmpOf(N0, (p) => { delete p.trace; }, { full: false, song: true }).ok && !cmpOf(N0, (p) => { delete p.trace; }).ok);
ok("without the song, the groups, first spikes and added cells' spikes are compared too (all null)", !cmpOf(NO, (p) => { p.groups = {}; }, { full: true, song: false }).ok && !cmpOf(NO, (p) => { p.counts = []; }, { full: true, song: false }).ok
    && !cmpOf(NO, (p) => { p.first = {}; }, { full: true, song: false }).ok);
ok("the sha256s of the paths and of the first 800 ticks are not compared (11.7)", cmpOf(N0, (p) => { p.pathSha = "0".repeat(64); p.c1Sha800 = "1".repeat(64); }).ok);
{
    const r = cmpOf(N0, (p) => { for (let t = 0; t < 20; t++) p.trace.walk[t] = !p.trace.walk[t]; });
    ok("the reasons: the first eight and an ellipsis, each naming the courtship, way, tick and field", !r.ok && r.why.length === 9 && r.why[8] === "..." && cmpOf(N0, (p) => { p.trace.walk[7] = !p.trace.walk[7]; }, { full: true, song: true }).why[0].startsWith("tick 7 walk: node ")
        && CP.compareWays(N0, { ...clone(N0), ticks: 1 }, { full: false, song: true, k: 4, way: "b" }).why[0].startsWith("courtship 4 b ticks: node 6000, page 1"));
}
ok("no record is a miss", !CP.compareWays(N0, null, { full: true, song: true }).ok && !CP.compareWays(undefined, N0, { full: true, song: true }).ok);

// ---- 9. the rows, the claim, the score ------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("9. rowsOf at each bound, the claim, the Brier score");
const R0 = { files: true, page: 10, pageOf: 10, sound: 20, soundOf: 20, median: 10, p95: 20 };
ok("at the bounds: every row holds (10 of 10, 20 of 20, the median 10 ms and the p95 20 ms)", eq(CP.rowsOf(R0), { FILES: true, PAGE: true, SOUND: true, "D3-COURT": true }));
ok("past them, each misses", !CP.rowsOf({ ...R0, files: false }).FILES && !CP.rowsOf({ ...R0, files: "yes" }).FILES && !CP.rowsOf({ ...R0, page: 9 }).PAGE && !CP.rowsOf({ ...R0, pageOf: 9, page: 9 }).PAGE
    && !CP.rowsOf({ ...R0, sound: 19 }).SOUND && !CP.rowsOf({ ...R0, soundOf: 19, sound: 19 }).SOUND && !CP.rowsOf({ ...R0, median: 10.0001 })["D3-COURT"] && !CP.rowsOf({ ...R0, p95: 20.0001 })["D3-COURT"]
    && !CP.rowsOf({ ...R0, median: null })["D3-COURT"] && !CP.rowsOf({ ...R0, p95: undefined })["D3-COURT"]
    && !CP.rowsOf({ ...R0, p95: null })["D3-COURT"]);   // null, unlike undefined, compares as 0 (null <= 20 is true), so only a number check refuses it
{
    const all = CP.rowsOf(R0), c = CP.claimOf(all), b = CP.brierOf(all, c);
    ok("all hold: ON-PAGE SUPPORTED; Brier over 5, 0.03846 (worked here: (0.03² + 0.15² + 0.08² + 0.2² + 0.35²) / 5)", c.weighed && c["ON-PAGE"] === "SUPPORTED" && b.terms === 5 && Math.abs(b.score - 0.03846) < 1e-12);
    for (const r of ["PAGE", "SOUND", "D3-COURT"]) {
        const rows = { ...all, [r]: false }, cc = CP.claimOf(rows), bb = CP.brierOf(rows, cc);
        ok(`${r} misses: ON-PAGE NOT SUPPORTED; its term and ON-PAGE's by their own outcomes`, cc["ON-PAGE"] === "NOT SUPPORTED" && Math.abs(bb.each[r] - X.forecasts[r] ** 2) < 1e-12 && Math.abs(bb.each["ON-PAGE"] - 0.65 ** 2) < 1e-12
            && Math.abs(bb.each.FILES - 0.03 ** 2) < 1e-12 && bb.terms === 5);
    }
    const nf = CP.rowsOf({ ...R0, files: false }), cn = CP.claimOf(nf), bn = CP.brierOf(nf, cn);
    ok("FILES misses: not weighed; the Brier score over FILES alone, 0.9409", cn.weighed === false && cn["ON-PAGE"] === "NOT WEIGHED" && bn.terms === 1 && Math.abs(bn.score - 0.9409) < 1e-12 && eq(Object.keys(bn.each), ["FILES"]));
}

// ---- 10. the reader, end to end -------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("10. the reader on made-up records: each row both ways, FILES's every refusal, the lines, the command line");
const pageWay = (x, w, full) => { const y = clone(x); if (!full) delete y.trace; return y; };
function recordsOf() {
    const node = { round: "fly-day-stage13a", courtships: [] }, page = { round: X.round, section: 26, registration: X.registration, path: "page", tryout: false, device: null, browser: { userAgent: "made up", cores: 4, gpu: false },
        machine: { cores: 4, load: { before: [0.1, 0.2, 0.3], after: [1, 2, 3] } }, seconds: 300, modules: {}, files: clone(K.COURT.circuits), circuits: { a: { cells: 865, edges: 10483 }, b: { cells: 1182, edges: 17532, added: 317 } },
        courtships: [], pageErrors: [] };
    for (const k of X.courtships) {
        const full = k < 2, src = full ? ACT.courtships[0] : ACT.courtships[1], seed = D.lives[k], lifSeed = K.courtSeedOf(seed);
        const nodeWays = full ? NW : Object.fromEntries(K.WAYS.map((w) => [w, RUN.wayOf(NODE5[w], false)]));
        node.courtships.push({ kind: "court", k, seed, lifSeed, full, off: { ...clone(nodeWays.off), chase4aSha800: "c".repeat(64) }, a: clone(nodeWays.a), b: clone(nodeWays.b) });
        page.courtships.push({ k, seed, lifSeed, full, ...Object.fromEntries(K.WAYS.map((w) => [w, pageWay(src[w], w, full)])) });
    }
    return { node, page };
}
const RD = recordsOf(), NSHA = X.node.sha256;
const readOf = async (f = () => {}, nodeSha = NSHA) => { const r = recordsOf(); f(r.node, r.page); return AGG.readStage13b({ node: r.node, page: r.page, nodeSha, pageBytes: 1234567 }); };
const lineOf = (r, head) => r.lines.find((l) => l.startsWith(head)) || "";
const RDL = (await readOf()).lines;
{
    const r = await readOf();
    ok("the made-up records: FILES HOLDS", lineOf(r, "FILES ").startsWith("FILES HOLDS (integrity): her three files' sha256s are 25.2's; (a) 865 cells and 10,483 edges; (b) 1,182 cells, 17,532 edges and 317 added; the node record's sha256 is 13a's (96f94cfcd147165f...)"), lineOf(r, "FILES ").slice(0, 200));
    ok("PAGE HOLDS: 10 of 10, each way's 10", lineOf(r, "PAGE ") === "PAGE HOLDS: courtships on which all three ways held 26.3's rule: 10 of 10 (by way: off 10, a 10, b 10)");
    ok("SOUND HOLDS: 20 of 20", lineOf(r, "SOUND ") === "SOUND HOLDS: ways with the song whose samples' sha256 is the one node computes from the page's own drives: 20 of 20");
    ok("D3-COURT HOLDS on (b)'s 60,000 ticks (3 ms each by the made-up clock)", lineOf(r, "D3-COURT ").startsWith("D3-COURT HOLDS: the whole tick on (b) over 60,000 ticks: median 3.000 ms, p95 3.000 ms (bounds 10 and 20); max 3.000 ms; the ear's share: median 1.000"));
    ok("the claim and the Brier score", lineOf(r, "THE CLAIM") === "THE CLAIM: ON-PAGE SUPPORTED (PAGE, SOUND and D3-COURT all hold)" && lineOf(r, "BRIER") === "BRIER over 5 (the four rows and ON-PAGE): 0.0385 (FILES 0.97 -> 1, PAGE 0.85 -> 1, SOUND 0.92 -> 1, D3-COURT 0.8 -> 1, ON-PAGE 0.65 -> 1)");
    ok("reported: each way's tick times, the largest differences, the paths' sha256s, the file's size and the browser, the machine", r.lines.includes("  b: 3.000 / 3.000 / 3.000 over 60,000 ticks; the ear 1.000 / 1.000 / 1.000") && r.lines.includes("  off: 3.000 / 3.000 / 3.000 over 60,000 ticks")
        && r.lines.some((l) => /^  trace\.x: 0\.00e\+0 \(courtship 0 off tick 0 x\)$/.test(l)) && r.lines.includes("(reported) paths whose sha256 equals node's: 30 of 30; first 800 ticks: 30 of 30 (not compared: they hash the doubles' last bits, 11.7)")
        && r.lines.includes("(reported) the page file: 1,234,567 bytes; the browser: made up (4 cores, navigator.gpu false)") && r.lines.includes("(reported) the machine: 4 cores; load before 0.10 0.20 0.30, after 1.00 2.00 3.00; 300 s"));
}
{
    const r = await readOf((nd, pg) => { pg.courtships[3].a.scores.sung++; });
    ok("one way's count one off: PAGE MISSES 9 of 10, the courtship and field named; ON-PAGE NOT SUPPORTED; the Brier score 0.2385, each term's outcome", lineOf(r, "PAGE ") === "PAGE MISSES: courtships on which all three ways held 26.3's rule: 9 of 10 (by way: off 10, a 9, b 10)"
        && r.lines.some((l) => l.startsWith("  missed: courtship 3 a: courtship 3 a scores.sung: node ")) && r.claim["ON-PAGE"] === "NOT SUPPORTED"
        && lineOf(r, "BRIER") === "BRIER over 5 (the four rows and ON-PAGE): 0.2385 (FILES 0.97 -> 1, PAGE 0.85 -> 0, SOUND 0.92 -> 1, D3-COURT 0.8 -> 1, ON-PAGE 0.65 -> 0)"
        && lineOf(r, "THE CLAIM") === "THE CLAIM: ON-PAGE NOT SUPPORTED (PAGE, SOUND and D3-COURT do not all hold)");
    const rm = await readOf((nd, pg) => { const sc = pg.courtships[3].a.scores; sc.sung++; sc.inFront++; sc.scored++; sc.stood++; sc.seed++; });
    const ml = rm.lines.find((l) => l.startsWith("  missed: courtship 3 a: ")) || "";
    ok("a way's missed line names its first four reasons", (ml.match(/; courtship 3 a scores\./g) || []).length === 3, ml.slice(0, 200));
    const r2 = await readOf((nd, pg) => { pg.courtships[1].b.trace.x[5000] += 3e-9; });
    ok("a full courtship's tick 3e-9 off: PAGE MISSES", lineOf(r2, "PAGE ").startsWith("PAGE MISSES") && r2.lines.some((l) => l.includes("courtship 1 b tick 5000 x")));
    const r3 = await readOf((nd, pg) => { pg.courtships[7].b.samples = "f".repeat(64); });
    ok("a way's samples' sha256 not its drives': SOUND MISSES 19 of 20, named", lineOf(r3, "SOUND ") === "SOUND MISSES: ways with the song whose samples' sha256 is the one node computes from the page's own drives: 19 of 20 (missed: 7 b)" && r3.rows.PAGE === true);
    const r4 = await readOf((nd, pg) => { const d = pg.courtships[6].a.drives.sL, t = d.findIndex((v) => v > 0 && v < 1); d[t] = Math.fround(d[t] * (1 + 2 ** -20)); });
    ok("a drive changed and the sha256 not: SOUND MISSES (PAGE does not compare a courtship's drives past 0 and 1)", r4.rows.SOUND === false && r4.rows.PAGE === true);
    const setMs = (pg, f) => pg.courtships.forEach((c, i) => { c.b.ms.whole = c.b.ms.whole.map((_, t) => f(i * T + t)); });
    const r5 = await readOf((nd, pg) => setMs(pg, (j) => (j < 60000 - 3001 ? 10 : 20)));
    ok("D3-COURT at its bounds: median 10, p95 20 (the nearest rank) holds", r5.rows["D3-COURT"] === true && r5.d3.median === 10 && r5.d3.p95 === 20
        && lineOf(r5, "D3-COURT ") === "D3-COURT HOLDS: the whole tick on (b) over 60,000 ticks: median 10.000 ms, p95 20.000 ms (bounds 10 and 20); max 20.000 ms; the ear's share: median 1.000, p95 1.000, max 1.000 ms");
    const r9 = await readOf((nd, pg) => setMs(pg, (j) => (j % 2 ? 15 : 5)));
    ok("the median of an even count is the mean of the middle two (flyDayStage1Agg.medianOf): 5 and 15 give 10", r9.d3.median === 10 && r9.d3.p95 === 15 && r9.rows["D3-COURT"] === true);
    const r6 = await readOf((nd, pg) => setMs(pg, () => 10.001)), r7 = await readOf((nd, pg) => setMs(pg, (j) => (j < 60000 - 3001 ? 10 : 20.001)));
    ok("past them: the median 10.001 ms misses; the p95 20.001 ms misses", r6.rows["D3-COURT"] === false && r7.rows["D3-COURT"] === false && r7.d3.median === 10 && lineOf(r7, "D3-COURT ").startsWith("D3-COURT MISSES")
        && lineOf(r7, "THE CLAIM") === "THE CLAIM: ON-PAGE NOT SUPPORTED (PAGE, SOUND and D3-COURT do not all hold)" && r7.rows.PAGE && r7.rows.SOUND);
    const r10 = await readOf((nd, pg) => { pg.courtships[2].a.pathSha = "0".repeat(64); pg.courtships[5].off.pathSha = "0".repeat(64); pg.courtships[4].b.c1Sha800 = "1".repeat(64); });
    ok("the paths' sha256s are counted, not compared: two paths and one first 800 ticks unlike node's, and PAGE holds", r10.rows.PAGE === true
        && r10.lines.includes("(reported) paths whose sha256 equals node's: 28 of 30; first 800 ticks: 29 of 30 (not compared: they hash the doubles' last bits, 11.7)"));
    const i0 = RDL.indexOf("(reported) each continuous field's largest difference from node, and where:"), fl = RDL.slice(i0 + 1).filter((l, i, a) => a.slice(0, i + 1).every((m) => m.startsWith("  "))).map((l) => l.trim().split(":")[0]);
    ok("the largest differences are reported by field, in the fields' order", i0 > 0 && fl.length > 10 && fl.every((f, i) => i === 0 || fl[i - 1].localeCompare(f) < 0), fl.slice(0, 4).join(", "));
    const pr = AGG.pageRow({ courtships: RD.node.courtships.map((c) => (c.k === 3 ? { ...c, seed: c.seed + 1 } : c)) }, RD.page);
    ok("a page courtship whose seeds are not the node record's is not compared: missed", pr.n === 9 && pr.of === 10 && !pr.courtships[3].held && pr.courtships[3].ways.a.why[0] === "courtship 3: not in the node record with the page's seeds");
    const r8 = await readOf((nd, pg) => { pg.courtships.forEach((c) => { c.a.ms.whole = c.a.ms.whole.map(() => 99); c.off.ms.whole = c.off.ms.whole.map(() => 99); }); });
    ok("D3-COURT is (b)'s ticks: slow ticks on (a) and without the song are reported, not weighed", r8.rows["D3-COURT"] === true && r8.lines.includes("  a: 99.000 / 99.000 / 99.000 over 60,000 ticks; the ear 1.000 / 1.000 / 1.000"));
}
{
    const FILES_BREAKS = [
        ["a try-out", (nd, pg) => { pg.tryout = true; }, /a TRYOUT page file/],
        ["another round", (nd, pg) => { pg.round = "fly-day-stage12b"; }, /not stage 13b's page run/],
        ["another registration", (nd, pg) => { pg.registration = { ...pg.registration, registeredAt: "3ee2b6e0b" }; }, /not stage 13b's page run/],
        ["another section", (nd, pg) => { pg.section = 22; }, /not stage 13b's page run/],
        ["the node path", (nd, pg) => { pg.path = "node"; }, /not stage 13b's page run/],
        ["a file's sha256", (nd, pg) => { pg.files.twoStep.sha256 = "0".repeat(64); }, /the page's twoStep file is not 25\.2's/],
        ["a file's name", (nd, pg) => { pg.files.joOut.file = "vendor/male-cns/jo-outputs-v2.json"; }, /the page's joOut file is not 25\.2's/],
        ["(a)'s cells", (nd, pg) => { pg.circuits.a.cells = 864; }, /\(a\) is not 865 cells and 10483 edges/],
        ["(a)'s edges", (nd, pg) => { pg.circuits.a.edges = 10484; }, /\(a\) is not 865 cells/],
        ["(b)'s cells", (nd, pg) => { pg.circuits.b.cells = 1181; }, /\(b\) is not 1182 cells, 17532 edges and 317 added/],
        ["(b)'s added", (nd, pg) => { pg.circuits.b.added = 316; }, /\(b\) is not 1182 cells/],
        ["nine courtships", (nd, pg) => { pg.courtships.pop(); }, /9 courtships, not 10/],
        ["two swapped", (nd, pg) => { const c = pg.courtships; [c[2], c[3]] = [c[3], c[2]]; }, /courtship 2 is not courtship 2/],
        ["a seed", (nd, pg) => { pg.courtships[4].seed = D.lives[40]; }, /courtship 4 is not courtship 4/],
        ["a LIF seed", (nd, pg) => { pg.courtships[4].lifSeed++; }, /courtship 4 is not courtship 4/],
        ["kept whole where it is not", (nd, pg) => { pg.courtships[9].full = true; }, /courtship 9 is not courtship 9/],
        ["every tick on courtship 4", (nd, pg) => { pg.courtships[4].a.trace = clone(pg.courtships[0].a.trace); }, /courtship 4 a: every tick, on a courtship that is not 0 or 1/],
        ["a column missing on courtship 0", (nd, pg) => { delete pg.courtships[0].b.trace.gfR; }, /courtship 0 b: every tick/],
        ["courtship 1 without every tick", (nd, pg) => { delete pg.courtships[1].off.trace; }, /courtship 1 off: every tick/],
        ["a way missing", (nd, pg) => { delete pg.courtships[5].b; }, /courtship 5 b: no record/],
        ["a way stopped early", (nd, pg) => { pg.courtships[5].a.early = true; }, /courtship 5 a: not 6000 ticks, whole/],
        ["a way of 5999 ticks", (nd, pg) => { pg.courtships[5].off.ticks = 5999; }, /courtship 5 off: not 6000 ticks/],
        ["a tick's time missing", (nd, pg) => { pg.courtships[2].b.ms.whole.pop(); }, /courtship 2 b: the tick times/],
        ["the ear's share without the song", (nd, pg) => { pg.courtships[2].off.ms.ear = pg.courtships[2].a.ms.ear; }, /courtship 2 off: the tick times/],
        ["a drive that is not a float32", (nd, pg) => { pg.courtships[8].a.drives.sR[10] = 0.1; }, /courtship 8 a: the drives/],
        ["a drive past 1", (nd, pg) => { pg.courtships[8].b.drives.sL[10] = 1.5; }, /courtship 8 b: the drives/],
        ["a drive missing", (nd, pg) => { pg.courtships[8].b.drives.sL.pop(); }, /courtship 8 b: the drives/],
        ["the samples' sha256 missing", (nd, pg) => { delete pg.courtships[8].a.samples; }, /courtship 8 a: the samples' sha256/],
        ["song fields without the song", (nd, pg) => { pg.courtships[8].off.samples = "a".repeat(64); }, /courtship 8 off: song fields on the way without the song/],
        ["a path's sha256 missing", (nd, pg) => { pg.courtships[3].b.pathSha = null; }, /courtship 3 b: the paths' sha256s/],
        ["a window missing", (nd, pg) => { pg.courtships[3].b.windows.pop(); }, /courtship 3 b: the scores, windows/],
        ["the page's errors", (nd, pg) => { pg.pageErrors = ["TypeError: x"]; }, /the page reported errors/],
        ["no try-out flag", (nd, pg) => { delete pg.tryout; }, /a TRYOUT page file/],
        ["no list of the page's errors", (nd, pg) => { delete pg.pageErrors; }, /the page reported errors/],
        ["(b)'s edges", (nd, pg) => { pg.circuits.b.edges = 17531; }, /\(b\) is not 1182 cells, 17532 edges/],
        ["a courtship's k", (nd, pg) => { pg.courtships[6].k = 60; }, /courtship 6 is not courtship 6/],
        ["the relay's sha256", (nd, pg) => { pg.courtships[3].a.relay.sha256 = "made up"; }, /courtship 3 a: the scores, windows, her steps or relay/],
        ["a right drive missing", (nd, pg) => { pg.courtships[8].a.drives.sR.pop(); }, /courtship 8 a: the drives/],
        ["the samples' sha256 not a sha256", (nd, pg) => { pg.courtships[8].b.samples = "made up"; }, /courtship 8 b: the samples' sha256/],
        ["the first spikes missing", (nd, pg) => { pg.courtships[8].b.first = null; }, /courtship 8 b: the groups or first spikes/],
        ["a column a tick short on courtship 1", (nd, pg) => { pg.courtships[1].a.trace.x.pop(); }, /courtship 1 a: every tick/],
        ["the first 800 ticks' sha256 missing", (nd, pg) => { pg.courtships[3].b.c1Sha800 = null; }, /courtship 3 b: the paths' sha256s/],
    ];
    const bad = [];
    for (const [name, f, re] of FILES_BREAKS) {
        const r = await readOf(f);
        if (!(r.rows && r.rows.FILES === false && r.claim["ON-PAGE"] === "NOT WEIGHED" && lineOf(r, "FILES ").startsWith("FILES MISSES (integrity): ") && re.test(lineOf(r, "FILES ")) && r.lines.includes("FILES MISSED: nothing else is weighed (26.3).")
            && r.lines.includes("(reported) the page file: 1,234,567 bytes")
            && lineOf(r, "BRIER") === "BRIER over 1 (FILES alone): 0.9409 (FILES 0.97 -> 0)" && !r.lines.some((l) => l.startsWith("PAGE ")))) bad.push(name);
    }
    ok(`FILES misses, and nothing else is weighed, on each of ${FILES_BREAKS.length} broken files`, bad.length === 0, bad.join(", "));
    const r = await readOf(() => {}, "0".repeat(64));
    ok("the node record that is not 13a's (its sha256): FILES misses", r.rows.FILES === false && /the node record is not 13a's \(sha256 0000000000000000\.\.\., not 96f94cfcd147165f\.\.\.\)/.test(lineOf(r, "FILES ")));
}
{
    const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), "court13b-")), nf = path.join(dir, "node.json"), pf = path.join(dir, "page.json");
    fs.writeFileSync(nf, JSON.stringify(RD.node) + "\n"); fs.writeFileSync(pf, JSON.stringify(RD.page) + "\n");
    const out = execFileSync(process.execPath, [path.join(ENG, "tools/flyDayStage13bAgg.mjs"), nf, pf], { encoding: "utf8" });
    ok("the command line: the files' bytes hashed and sized; a made-up node record is not 13a's, so FILES misses and nothing else is weighed", out.split("\n")[0].startsWith("STAGE 13b (brain/FLY_DAY_DEMO_WIP.md section 26, registered at eb0ba240d)")
        && out.includes(`the node record is not 13a's (sha256 ${sha(fs.readFileSync(nf)).slice(0, 16)}...`) && out.includes("FILES MISSED: nothing else is weighed (26.3).") && !out.includes("\nPAGE ")
        && out.includes(`(reported) the page file: ${fs.statSync(pf).size.toLocaleString("en-US")} bytes`));
    let code = 0; try { execFileSync(process.execPath, [path.join(ENG, "tools/flyDayStage13bAgg.mjs"), nf], { encoding: "utf8", stdio: "pipe" }); } catch (e) { code = e.status; }
    ok("the command line wants both files", code === 2);
}
ok("the reader's modules check names the files that differ", eq(AGG.modulesChanged({ modules: Object.fromEntries(CP.MODULES.map((m) => [m, m === "brain/flyDayCourtPage.mjs" ? "0".repeat(64) : sha(fs.readFileSync(path.join(ENG, m)))])) }), ["brain/flyDayCourtPage.mjs"]));

// ---- 11. the command ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("11. the command: tools/ship/flyDay.mjs --stage 13b (a scripted page; every call a try-out or a refusal, so no broken kit can start the registered run)");
{
    const ro = (v, f = []) => XF.readOptions({ "--out": "x.json", ...v }, new Set(f));
    ok("--stage 13b is accepted, a try-out too", ro({ "--stage": "13b" }).ok && ro({ "--stage": "13b" }).opts.stage === "13b" && ro({ "--stage": "13b" }, ["--tryout"]).opts.tryout === true);
    ok("--size, --hardware and --lead are refused on stage 13b", /stage 13b renders no cube/.test(ro({ "--stage": "13b", "--size": "64" }).message) && /stage 13b asks for no device/.test(ro({ "--stage": "13b" }, ["--hardware"]).message)
        && /stage 13b is the courtship, which has no threat/.test(ro({ "--stage": "13b", "--lead": "sky" }).message));
    const Sx = XF.PAGE_SCRIPT_13B;
    ok("the page script: the page module's kit and act, all three ways, unpaced every 10 ticks, the four canvases; the files and both circuits' counts returned", Sx.includes('await import("/brain/flyDayCourtPage.mjs")') && Sx.includes("CP.courtKitOf()")
        && Sx.includes("CP.courtActOnPage({ kit, courtships: a.courtships, canvases,") && !/ways:|every:|pace:|stop:|keepAudio/.test(Sx) && Sx.includes("world: canvas(480, 270), eye: canvas(480, 270), gf: canvas(480, 120), ear: canvas(480, 280)")
        && Sx.includes("files: kit.files") && Sx.includes("a: { cells: kit.a.n, edges: kit.a.E }") && Sx.includes("b: { cells: kit.b.n, edges: kit.b.E, added: kit.added.length }") && Sx.includes("userAgent: navigator.userAgent"));
    let asked13 = null;
    const kitP = (o = {}) => ({ runPage: async (a) => { asked13 = a; return { ok: true, result: { r: { courtships: [{ k: 0 }], files: { a: 1 }, circuits: { a: 2 } }, browser: { userAgent: "u" } }, pageErrors: [] }; },
        loadavg: (() => { let i = 0; return () => [++i, 0, 0]; })(), cores: () => 7, read: (rel) => Buffer.from("made up " + rel), now: (() => { let t = 1000; return () => (t += 2500); })(), ...o });
    const t = await XF.runDay13b({ tryout: true, kit: kitP() });
    ok("runDay13b sends the try-out's courtships, the page script, no launch arguments, the hour's time-out", !!asked13 && eq(asked13.args.courtships, CP.courtshipsOf(true)) && asked13.script === XF.PAGE_SCRIPT_13B && !("launchArgs" in asked13)
        && asked13.timeoutMs === XF.DAY_PAGE_TIMEOUT_MS && asked13.timeoutMs === 3600000);
    ok("its record: the round, section, registration, path, try-out, no device, the browser, the machine's load before and after, the time, the modules' sha256s, the page's files, circuits and courtships", t.round === "fly-day-stage13b" && t.section === 26
        && t.registration === X.registration && t.path === "page" && t.tryout === true && t.device === null && eq(t.browser, { userAgent: "u" }) && eq(t.machine, { cores: 7, load: { before: [1, 0, 0], after: [2, 0, 0] } }) && t.seconds === 2.5
        && eq(Object.keys(t.modules), CP.MODULES) && t.modules["fly-day.html"] === sha("made up fly-day.html") && eq(t.files, { a: 1 }) && eq(t.circuits, { a: 2 }) && eq(t.courtships, [{ k: 0 }]) && eq(t.pageErrors, []));
    const other = [{ k: 3, seed: 1, lifSeed: 2, full: false }];
    const t2 = await XF.runDay13b({ tryout: true, kit: kitP(), courtships: other });
    ok("a try-out may ask for other courtships; the registered run may not, refused before the page is asked", eq(asked13.args.courtships, other) && t2.tryout === true
        && await athrows(() => XF.runDay13b({ tryout: false, kit: kitP({ runPage: async () => { throw new Error("asked"); } }), courtships: other }), /a try-out's only/));
    const src = read("tools/ship/flyDay.mjs"), body = src.slice(src.indexOf("export async function runDay13b"), src.indexOf("export async function main"));
    ok("without --tryout it asks for courtshipsOf(false), the registered courtships (read in its text: nothing registered is run here)", body.length > 200 && body.includes("const cs = courtships || CP.courtshipsOf(tryout)") && body.includes("tryout = false")
        && !body.includes("launchArgs") && body.includes("device: null") && src.includes(': o.opts.stage === "13b" ? await runDay13b({ tryout: o.opts.tryout, kit: io.kit || {} })'));
    const t3 = await XF.runDay13b({ tryout: true, kit: kitP({ runPage: async () => ({ ok: true, result: { r: { courtships: [] } }, pageErrors: ["made up: an error"] }) }) });
    ok("the page's errors are written as the page gave them", eq(t3.pageErrors, ["made up: an error"]) && t3.files === null && t3.circuits === null && t3.browser === null);
    ok("a skipped page and a failed page are said, not written", (await XF.runDay13b({ tryout: true, kit: kitP({ runPage: async () => ({ skipped: true, reason: "none" }) }) })).skipped === true
        && (await XF.runDay13b({ tryout: true, kit: kitP({ runPage: async () => ({ ok: false, reason: "bad" }) }) })).failed === true && (await XF.runDay13b({ tryout: true, kit: kitP({ runPage: async () => ({ ok: true, result: {} }) }) })).failed === true);
    const outs = [], errs = [], files = [];
    const io = { out: (l) => outs.push(l), err: (l) => errs.push(l), writeFile: (f, s) => files.push([f, s]), kit: kitP() };
    const code = await XF.main(["--stage", "13b", "--tryout", "--out", "made-up.json"], io);
    ok("main: the file written as the run's record, one line said, exit 0", code === 0 && files.length === 1 && files[0][0] === "made-up.json" && JSON.parse(files[0][1]).round === "fly-day-stage13b"
        && outs.length === 1 && outs[0].includes("1 page courtships, each three ways (TRYOUT: not the registered run), stage 13b, no device asked for") && errs.length === 0);
    const errs2 = [];
    const code2 = await XF.main(["--stage", "13b", "--tryout", "--out", "x.json"], { out: () => {}, err: (l) => errs2.push(l), writeFile: () => { throw new Error("no"); }, kit: kitP({ runPage: async () => ({ skipped: true, reason: "no browser" }) }) });
    ok("main: no browser page here is exit 3, said", code2 === 3 && errs2.some((l) => l.includes("no browser page here (stage 13b asks for no device): no browser")));
}

// ---- 12. fly-day.html ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("12. fly-day.html's courtship act (its text; the page itself is tools/ship/flyDayRun-selfcheck.mjs's 1n and 2m)");
{
    const html = read("fly-day.html"), script = html.slice(html.indexOf('<script type="module">'));
    ok("the act: \"the courtship (stage 13)\"", html.includes('<option value="court">the courtship (stage 13)</option></select>'));
    ok("its controls: the courtship k 0 to 99; her ear (b) by default, (a), or no song", html.includes('<input id="courtK" type="number" min="0" max="99" value="0">')
        && html.includes('<select id="courtWay"><option value="b" selected>her circuit (b): the ear and the two-step cells</option><option value="a">her circuit (a): the ear (12a\'s 865 cells)</option><option value="off">no song</option></select>'));
    ok("its words: the stand-ins, her GF drawn and not wired, 60 s at the fly's time, Listen", html.includes("because there is no female one") && html.includes("Her Giant Fiber is drawn and not wired") && html.includes("A courtship is 6000 ticks, 60 s at the fly's time.")
        && html.includes("Listen plays what her antennae heard, left and right."));
    ok("the honesty strip's courtship line, from COURT_PAGE", script.includes('el("courtStrip").textContent = "The courtship (stage 13): " + CP.COURT_PAGE.strip;') && html.includes('<p id="courtStrip" style="display:none"></p>'));
    ok("play: the courtship k of DAY_CHASE.lives with 13a's LIF seed, the way chosen, drawn every 10 ticks (every tick paced), Stop heard, the samples kept for Listen", script.includes("const k = Math.max(0, Math.min(99, Math.round(Number(el(\"courtK\").value) || 0))), way = el(\"courtWay\").value, song = way === \"off\" ? \"pips\" : el(\"courtSong\").value, seed = S4.DAY_CHASE.lives[k];")
        && script.includes("const courtships = [{ k, seed, lifSeed: KC.courtSeedOf(seed), full: false }], canvases = {") && script.includes("CP.courtActOnPage({ kit: courtKit, courtships, ways: [way], canvases, ...how })") && script.includes("every: pace ? 1 : CP.COURT_PAGE.every, pace, stop: () => stopped, keepAudio: true")
        && script.includes('if (el("act").value === "court") { try { await playCourt(); }') && script.includes("if (x.audio) { sound = x.audio; el(\"listen\").disabled = false; }"));
    ok("the kit fetched once, when the courtship is first played", script.includes("if (!courtKit) { stats.textContent = \"fetching and checking her three circuit files...\"; courtKit = await CP.courtKitOf(); }"));
    ok("showAct: her ear's panel and Listen with the song; no Measure (the registered courtships are the command's)", script.includes('const court = a === "court", courtSings = court && el("courtWay").value !== "off";')
        && script.includes('for (const id of ["h-ear", "ear", "listen"]) if (courtSings) el(id).style.display = "";') && script.includes('el("measure").style.display = court ? "none" : "";')
        && script.includes('if (busy || el("act").value === "court") return; lock(true);') && script.includes('el("courtWay").onchange = showAct;'));
}

finish();
