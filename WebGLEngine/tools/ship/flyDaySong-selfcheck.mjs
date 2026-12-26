// WebGLEngine/tools/ship/flyDaySong-selfcheck.mjs -- UNNUMBERED. The PURE gate of stage 12b, the song in the day through the ear's circuit (brain/FLY_DAY_DEMO_WIP.md section 22): brain/flyDaySong.mjs
// (SONG against values written here and against brain/flyEar.mjs and the note's section 22; the timing and the tables computed here again; the antennae against Batchelor and Wilson's three facts; the
// cells, groups, sides and signs against flyEar's on a made-up circuit; the model's network; the ear against lifShiuWgsl.stepCpu called here a step at a time; node's loops; the rows at their bounds,
// the claims, the Brier score), brain/flyDaySongShow.mjs (the panel on a recording context, the sound on a stand-in WebAudio, the hashes, the kit), the song in brain/flyDayChasePage.mjs (the page's
// chase with the song against node's, tick for tick and hash for hash), tools/flyDaySongRun.mjs (its pure parts), tools/flyDayStage12bAgg.mjs (made-up records: every row both ways at its bound, the
// files' checks, the claims, the Brier score, its lines), tools/ship/flyDay.mjs --stage 12b (a scripted page) and fly-day.html's song (its text; the page itself is tools/ship/flyDayRun-selfcheck.mjs's).
// NOTHING HERE READS vendor/male-cns/ear-circuit.json OR A STAGE-12b RUN: every circuit, spike and record is made up; the chases are the chase's own try-out lives (DAY_CHASE.tryout), never a day's.
// SABOTAGE LOG: tools/flyDaySongSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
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
const athrows = async (fn, re) => { try { await fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");
const finish = () => { finished = true; console.log(`\n${n - fails}/${n} checks pass`); if (fails) console.log(`${fails} FAILED`); process.exit(fails ? 1 : 0); };
const sha = (b) => createHash("sha256").update(b).digest("hex");
const clone = (x) => JSON.parse(JSON.stringify(x));
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const f32 = Math.fround, D2R = Math.PI / 180, AX = 45 * Math.PI / 180;

const SG = await import("../../brain/flyDaySong.mjs");
const SS = await import("../../brain/flyDaySongShow.mjs");
const LIF = await import("../../brain/lifShiuWgsl.mjs");
const C = await import("../../brain/flyDayChase.mjs");
const Le = await import("../../brain/flyDayLesion.mjs");
const Wh = await import("../../brain/flyDayWhole.mjs");
const EAR = await import("../../brain/flyEar.mjs");
const P4 = await import("../../brain/flyDayChasePage.mjs");
const RUN = await import("../flyDaySongRun.mjs");
const AGG = await import("../flyDayStage12bAgg.mjs");
const XF = await import("./flyDay.mjs");
const X = SG.SONG, TK = C.DAY_CHASE.ticks, SIDE3 = ["L", "R", "none"];

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("1. SONG: section 22's fixed choices, written here again (not taken from the module), against brain/flyEar.mjs and the note");
const REG = { note: "brain/FLY_DAY_DEMO_WIP.md", section: 22, registeredAt: "3ee2b6e0b", integrity: ["NET", "CHASE-SAME"], weighed: ["HEARS", "SAFE", "PAGE", "D3-SONG"],
    predicted: ["GF-LEFT", "GF-FIRST", "RIGHT-QUIET", "VPN1", "PC1-QUIET", "DNA02-QUIET", "A1-QUIET"], claims: { HEARD: ["HEARS", "PAGE", "D3-SONG"], SAFE: ["SAFE"] } };
const FORE = { NET: 0.97, "CHASE-SAME": 0.97, HEARS: 0.80, SAFE: 0.03, PAGE: 0.93, "D3-SONG": 0.85, "GF-LEFT": 0.95, "GF-FIRST": 0.90, "RIGHT-QUIET": 0.85, VPN1: 0.15, "PC1-QUIET": 0.90,
    "DNA02-QUIET": 0.95, "A1-QUIET": 0.80, HEARD: 0.65 };
const ROWS = ["NET", "CHASE-SAME", "HEARS", "SAFE", "PAGE", "D3-SONG", "GF-LEFT", "GF-FIRST", "RIGHT-QUIET", "VPN1", "PC1-QUIET", "DNA02-QUIET", "A1-QUIET"];
const CIRCUIT = { file: "vendor/male-cns/ear-circuit.json", sha256: "ef3fe6370ebad6dab4c2f99a059f6f710331a5b2b79e0cc6c369efd5c2128e76", cells: 865, edges: 10483, fetch: "brain/flyDay-stage12a.fetch.json" };
ok("SONG's keys, in order", eq(Object.keys(X), ["registration", "forecasts", "pip", "loudness", "axisDeg", "joHz", "dtMs", "stepsPerTick", "tickMs", "audioHz", "audioGain", "seeds", "grid", "days", "fullDays",
    "pageDays", "stage10Full", "chase", "circuit", "driven", "recorded", "sizes", "bounds", "ear", "files", "gfMark", "strip"]), Object.keys(X).join(", "));
ok("the registration: the note's section 22, committed at 3ee2b6e0b; the integrity, weighed and predicted rows; the two claims' rows", eq(X.registration, REG));
ok("the forecasts (22.4): the thirteen rows and HEARD", eq(X.forecasts, FORE));
ok("ROWS: the thirteen rows in the note's order, every one integrity, weighed or predicted; SIDES", eq(SG.ROWS, ROWS) && eq(SG.SIDES, ["L", "R"]) && eq([...REG.integrity, ...REG.weighed, ...REG.predicted].sort(), [...ROWS].sort()));
ok("the pip: 225 Hz, one every 34 ms, two cycles; the near field (1 cm / r)^3; the axes at 45 degrees; the JO cells at 150 Hz", eq(X.pip, { hz: 225, intervalMs: 34, cycles: 2 }) && eq(X.loudness, { atCm: 1, power: 3 })
    && X.axisDeg === 45 && X.joHz === 150);
ok("the steps: 0.1 ms, 100 a tick of 10 ms; the sound at 44.1 kHz, times 0.5", X.dtMs === 0.1 && X.stepsPerTick === 100 && X.tickMs === 10 && X.audioHz === 44100 && X.audioGain === 0.5 && SG.SONG.dtMs === LIF.LIF_PARAMS.dt_ms);
ok("the seeds: the days' LIF 1200000001, the grid's 1400000001, the try-outs' 1300000001 and 1500000001, the stride 7919", eq(X.seeds, { day: 1200000001, grid: 1400000001, tryoutLife: 1300000001, tryoutGrid: 1500000001, stride: 7919 }));
ok("the grid: 0.3 to 3 cm outer, the bearings 0, 45, -45, 90, -90, 135, -135 and 180 (22.7's order), 100 ticks", eq(X.grid, { distancesCm: [0.3, 0.5, 0.75, 1, 1.25, 1.5, 2, 3], bearingsDeg: [0, 45, -45, 90, -90, 135, -135, 180], ticks: 100 }));
ok("the days: 100, days 0 to 19 in full and on the page, stage 10's traces on days 0 to 9", X.days === 100 && X.fullDays === 20 && eq(X.pageDays, range(0, 19)) && X.stage10Full === 10 && Object.isFrozen(X.pageDays));
ok("the chase: the fly's wiring at 30 ms, the card's and the day's", eq(X.chase, { wiring: "fly:medial", delay: 3 }) && X.chase.wiring === C.DAY_CHASE.card.wiring && X.chase.delay === C.DAY_CHASE.card.delay
    && X.chase.wiring === Wh.DAY_WHOLE.chase.wiring && X.chase.delay === Wh.DAY_WHOLE.chase.delay);
ok("the circuit: 12a's file, its sha256, 865 cells and 10483 edges, 12a's fetch record", eq(X.circuit, CIRCUIT));
ok("the driven cells (22.2, by rootSide): left JO-A 18 and JO-B 59, right 32 and 29; the recorded groups and their sizes", eq(X.driven, { L: { joA: 18, joB: 59 }, R: { joA: 32, joB: 29 } })
    && eq(X.recorded, ["relay", "gf", "a1", "vpn1", "pc1", "dna02"]) && eq(X.sizes, { relay: 24, gf: 2, a1: 6, vpn1: 11, pc1: 148, dna02: 2 }));
ok("the bounds (22.3): 95, 95, 50, 95, 95 and 95 days; 16.3's tick, 10 and 20 ms; 20 page days", eq(X.bounds, { hears: 95, safe: 95, vpn1: 50, pc1Quiet: 95, dna02Quiet: 95, a1Quiet: 95, tickMedianMs: 10, tickP95Ms: 20, pageDays: 20 }));
ok("the ear's names are brain/flyEar.mjs's EAR's", eq(Object.keys(X.ear), ["jo", "joA", "joB", "pc1", "relay", "gf", "a1", "vpn1", "dna02"]) && Object.keys(X.ear).every((k) => eq(X.ear[k], EAR.EAR[k])));
ok("the files: the node and page files, stage 10's two", eq(X.files, { node: "brain/flyDay-stage12b.node.json", page: "brain/flyDay-stage12b-page.json", stage10Node: "brain/flyDay-stage10.node.json", stage10Page: "brain/flyDay-stage10-page.json" }));
ok("the GF's mark and the hearing line (22.2's words)", X.gfMark === "the ear's Giant Fiber: no takeoff (12b)" && ["Batchelor and Wilson's synthetic pips (225 Hz, one every 34 ms)", "The ear is a stand-in: two figure-of-eight antennae, a near-field law and Poisson rates",
    "The ear's circuit is the male CNS's (12a), run by Shiu et al.'s rule", "Its Giant Fiber is drawn and not wired to the takeoff"].every((w) => X.strip.includes(w)));
const NOTE = read(REG.note), a22 = NOTE.indexOf("## 22. STAGE 12b REGISTRATION"), a23 = NOTE.indexOf("## 23. "), S22 = a22 >= 0 && a23 > a22 ? NOTE.slice(a22, a23) : "";
ok("the note has section 22, stage 12b's registration, with Keith's words, before section 23", S22.length > 20000 && S22.includes('Keith: "Register stage 12b"') && ["### 22.1 ", "### 22.2 Fixed choices", "### 22.3 Rows", "### 22.4 Forecasts", "### 22.5 ", "### 22.6 NOT CHECKED"].every((h) => S22.includes(h)));
ok("the note's 22.2 says the ear, the drives, the rates and the seeds as SONG does", ["G_L(e) = |cos(e + 45°)| and G_R(e) = |cos(e − 45°)|", "s_side = min(1, s₀(r_t) G_side(e_t))", "1200000001 + 7919", "1400000001 + 7919",
    "`brain/flyDay-stage12b.node.json`", "`brain/flyDay-stage12b-page.json`", "the ear's Giant Fiber: no takeoff (12b)"].every((w) => S22.includes(w)));
ok("the note's 22.3 has the thirteen rows, its bounds and the two claims", ROWS.every((r) => S22.includes(`| **${r}**`) || S22.includes(`| ${r} |`)) && S22.includes("At least 95 of the 100") && S22.includes("Equal on 20 of 20")
    && S22.includes("Median ≤ 10 ms and p95 ≤ 20 ms") && S22.includes("Predicted: at least 50 of the 100") && S22.includes("**SUPPORTED** if HEARS, PAGE and D3-SONG hold") && S22.includes("**SUPPORTED** if SAFE holds"));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("2. the timing and the tables, computed here again");
ok("TIMING: 10000 steps a second, 340 an interval; 441000 audio units a second (10 a sample), 14994 an interval, 3920 a pip; 441 samples a tick", eq(SG.TIMING, { stepsPerS: 10000, stepInterval: 340, au: 441000, auPerSample: 10,
    auInterval: 14994, auPip: 3920, samplesPerTick: 441 }));
const ENV2 = new Float32Array(340); for (let q = 0; q < 340; q++) { const s = Math.sin(Math.PI * ((q * 225) / 20000)); ENV2[q] = q * 225 < 20000 ? f32(s * s) : 0; }
ok("ENV: the Hann window at each step's start over the pip's two cycles (steps 1 to 88 above 0), 0 after; float32", SG.ENV instanceof Float32Array && SG.ENV.length === 340 && SG.ENV.every((v, q) => v === ENV2[q])
    && SG.ENV[0] === 0 && SG.ENV.filter((v) => v > 0).length === 88 && SG.ENV[88] > 0 && SG.ENV[89] === 0 && Math.max(...SG.ENV) === SG.ENV[44] && SG.ENV[44] < 1);
const WAVE2 = new Float32Array(3920); for (let m = 0; m < 3920; m++) { const s = Math.sin(Math.PI * (m / 3920)); WAVE2[m] = f32(s * s * Math.sin(2 * Math.PI * ((m * 225) / 441000))); }
ok("WAVE: the Hann window times a 225 Hz sine at each audio unit of a pip (3920 of 1/441000 s, two cycles); float32", SG.WAVE instanceof Float32Array && SG.WAVE.length === 3920 && SG.WAVE.every((v, m) => v === WAVE2[m])
    && SG.WAVE[0] === 0 && Math.max(...SG.WAVE) < 0.9 && Math.max(...SG.WAVE) > 0.85 && Math.min(...SG.WAVE) < -0.85);
ok("envAt repeats every interval of 340 steps from the chase's step 0", [0, 1, 44, 88, 89, 339, 340, 341, 724, 79999].every((s) => SG.envAt(s) === ENV2[s % 340]));
ok("waveAt: the pip's waveform at ten audio units a sample, 0 between pips, the pips 14994 units apart", SG.waveAt(0) === 0 && SG.waveAt(391) === WAVE2[3910] && SG.waveAt(392) === 0 && SG.waveAt(1499) === 0
    && SG.waveAt(1500) === WAVE2[6] && SG.waveAt(50) === WAVE2[500] && [0, 7, 100, 391, 392, 1499, 1500, 3000, 352799].every((i) => { const m = (10 * i) % 14994; return SG.waveAt(i) === (m < 3920 ? WAVE2[m] : 0); }));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("3. the near field and the two antennae (22.2): Batchelor and Wilson's three facts");
ok("loudnessOf: (1 cm / r)^3 by multiplication; Infinity at 0 and below", SG.loudnessOf(1) === 1 && SG.loudnessOf(2) === 0.125 && SG.loudnessOf(0.5) === 8 && SG.loudnessOf(3) === (1 / 3) * (1 / 3) * (1 / 3)
    && SG.loudnessOf(0.3) === (1 / 0.3) * (1 / 0.3) * (1 / 0.3) && SG.loudnessOf(0) === Infinity && SG.loudnessOf(-1) === Infinity);
const G = (d) => SG.gainsOf(d * D2R);
ok("in the front half, the far antenna moves more (a singer to the left: the right antenna; to the right: the left)", [5, 10, 30, 45, 60, 80, 89].every((d) => G(d).R > G(d).L && G(-d).L > G(-d).R));
ok("in the back half, the near one does", [91, 100, 120, 135, 150, 170, 179].every((d) => G(d).L > G(d).R && G(-d).R > G(-d).L));
ok("the two are equal at 0, 90 and 180 degrees", [0, 90, -90, 180].every((d) => Math.abs(G(d).L - G(d).R) < 1e-15));
ok("the axes: the left antenna's points 45 degrees to the right, the right's 45 to the left (gain 1 along them, about 0 across); G is |cos|", Math.abs(G(-45).L - 1) < 1e-15 && G(-45).R < 1e-15 && Math.abs(G(45).R - 1) < 1e-15 && G(45).L < 1e-15
    && [0, 17, -33, 120, -150, 200].every((d) => G(d).L === Math.abs(Math.cos(d * D2R + AX)) && G(d).R === Math.abs(Math.cos(d * D2R - AX))));
ok("drivesOf: min(1, s0 G) each side, float32: 1 at 0.3 cm, cos 45 degrees at 1 cm straight ahead, (1/3)^3 cos 45 at 3 cm", eq(SG.drivesOf(0.3, 0), { L: 1, R: 1 }) && SG.drivesOf(1, 0).L === f32(Math.cos(AX))
    && SG.drivesOf(1, 0).R === f32(Math.cos(AX)) && SG.drivesOf(1, 0).L === 0.7071067690849304 && SG.drivesOf(3, 0).L === f32(SG.loudnessOf(3) * Math.cos(AX)) && SG.drivesOf(3, 0).L === 0.026189139112830162);
ok("drivesOf on a grid of distances and bearings: each side min(1, s0 |cos(e +- 45)|) rounded to float32, in [0, 1]", [0.2, 0.4, 0.9, 1.3, 2.2, 5].every((r) => [0, 0.3, -1.1, 2.5, -3].every((e) => {
    const d = SG.drivesOf(r, e), q = 1 / r, s0 = q * q * q;
    return d.L === f32(Math.min(1, s0 * Math.abs(Math.cos(e + AX)))) && d.R === f32(Math.min(1, s0 * Math.abs(Math.cos(e - AX)))) && d.L >= 0 && d.L <= 1 && d.R >= 0 && d.R <= 1 && f32(d.L) === d.L;
})));
ok("a louder singer (nearer) never drives a side less", [0, 0.4, -0.9, 2].every((e) => [3, 2, 1.5, 1, 0.75, 0.5].every((r, i, a) => i === 0 || (SG.drivesOf(r, e).L >= SG.drivesOf(a[i - 1], e).L && SG.drivesOf(r, e).R >= SG.drivesOf(a[i - 1], e).R))));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("4. the cells, their groups, sides and signs, and the model's network, on a made-up circuit (against brain/flyEar.mjs and values written here)");
const cell = (bodyId, type, rootSide, somaSide, nt) => ({ bodyId, type, instance: `${type}_made`, somaSide, rootSide, statusLabel: "Traced", nt, ntConfidence: 0.9 });
const NEU = [
    cell(101, "JO-A1", "L", null, "acetylcholine"), cell(102, "JO-A2", "L", null, "acetylcholine"), cell(103, "JO-A3", "L", "R", null),                                   // left JO-A (103 by its root, not its soma)
    cell(111, "JO-B1", "L", null, "acetylcholine"), cell(112, "JO-B2", "L", null, "acetylcholine"), cell(113, "JO-B3", "L", null, "unclear"), cell(114, "JO-B4", "L", null, "acetylcholine"),
    cell(121, "JO-A1", "R", null, "acetylcholine"), cell(122, "JO-A-unclear", "R", null, null),
    cell(131, "JO-B1", "R", null, "acetylcholine"), cell(132, "JO-B2", "R", null, "acetylcholine"), cell(133, "JO-B3", "R", "L", "acetylcholine"),
    cell(141, "JO-C", "L", null, "acetylcholine"), cell(142, "JO-E", null, null, "acetylcholine"), cell(143, "JO-A9", null, null, "acetylcholine"), cell(144, "JO-B9", "M", null, "acetylcholine"),
    cell(201, "CB1078", null, "L", "acetylcholine"), cell(202, "SAD051_a", null, "L", "acetylcholine"), cell(203, "CB1542", null, "R", "acetylcholine"),
    cell(301, "DNp01", "L", "L", "acetylcholine"), cell(302, "DNp01", "R", "R", "acetylcholine"),
    cell(401, "AMMC-A1", null, "L", "gaba"), cell(402, "AMMC-A1", null, "R", "gaba"), cell(501, "AVLP761m", null, "L", "gaba"), cell(502, "AVLP763m", null, "R", "glutamate"),
    cell(601, "pC1_a", null, "L", "acetylcholine"), cell(602, "pC1_b", null, "R", "acetylcholine"), cell(603, "pC1_c", null, null, "acetylcholine"),
    cell(701, "DNa02", null, "L", "acetylcholine"), cell(702, "DNa02", null, "R", "acetylcholine"), cell(801, "Foo", null, "L", "glutamate"),
];
const EDG = [[111, 201, 40], [112, 201, 40], [113, 201, 40], [114, 201, 40], [111, 202, 25], [112, 202, 25], [111, 301, 60], [112, 301, 60], [113, 301, 60], [114, 301, 60], [101, 301, 30], [102, 301, 30], [103, 301, 30],
    [101, 401, 20], [121, 302, 50], [122, 302, 50], [131, 203, 40], [132, 203, 40], [133, 203, 40], [201, 501, 40], [501, 301, 30], [202, 601, 30], [203, 502, 30], [502, 302, 20], [141, 801, 10], [801, 201, 5],
    [301, 701, 20], [302, 702, 20], [143, 603, 10], [144, 602, 10], [401, 111, 3], [111, 143, 200], [112, 144, 200], [111, 141, 200], [112, 142, 200]];   // the last four: so that the JO-A and JO-B cells with no side, and the other JO cells, fire
const MADE = { neurons: NEU, edges: EDG }, M = SG.modelOf(MADE), NN = NEU.length, ix = (b) => NEU.findIndex((c) => c.bodyId === b), at = (bs) => bs.map(ix);
const odd = [{ type: "JO-A1", rootSide: "L", somaSide: "R" }, { type: "JO-B", rootSide: "R" }, { type: "JO-Bx", rootSide: "M" }, { type: "JO-", rootSide: null }, { type: "DNp01", somaSide: "L", rootSide: "R" },
    { type: "pC1_x", somaSide: "M" }, { type: "pC1", somaSide: "L" }, { type: "AVLP762m", somaSide: "R" }, { type: "CB1078", somaSide: "L" }, { type: "SAD051_b", somaSide: "R" }, { type: "DNa02", somaSide: null },
    { type: "AMMC-A1", somaSide: "L" }, { type: "AMMC-A2", somaSide: "L" }, { type: null, somaSide: "L" }, { type: 7 }];
ok("isJo, sideOf and groupOf are brain/flyEar.mjs's on the made-up cells and odd ones", [...NEU, ...odd].every((c) => SG.isJo(c.type) === EAR.isJo(c.type) && SG.sideOf(c) === EAR.sideOf(c) && SG.groupOf(c.type) === EAR.groupOf(c.type))
    && SG.groupOf("JO-A-unclear") === "joA" && SG.groupOf("JO-C") === "joOther" && SG.groupOf("pC1") === null && SG.sideOf({ type: "JO-A1", rootSide: "L", somaSide: "R" }) === "L" && SG.sideOf({ type: "DNp01", rootSide: "R", somaSide: "L" }) === "L");
ok("signOf (22.2): -1 for a source predicted GABA or glutamate, +1 for acetylcholine, none, unclear or anything else", SG.signOf("gaba") === -1 && SG.signOf("glutamate") === -1 && ["acetylcholine", null, undefined, "unclear", "GABA", "dopamine", ""].every((t) => SG.signOf(t) === 1));
ok("modelOf: the cells in the circuit's order, by bodyId", M.n === NN && M.E === EDG.length && eq(M.ids, NEU.map((c) => c.bodyId)) && NEU.every((c, i) => M.index.get(c.bodyId) === i));
ok("its edges in the file's order, each the synapse count signed by its source (three negative: from 501 gaba, 502 glutamate and 801 glutamate; 401 is gaba but its one edge is 401 onto 111)",
    EDG.every(([a, b, w], e) => M.pre[e] === ix(a) && M.post[e] === ix(b) && M.cnt[e] === ([501, 502, 801, 401].includes(a) ? -w : w)) && M.negatives === 4);
const NET2 = LIF.buildNet(NN, Uint32Array.from(EDG.map((x) => ix(x[0]))), Uint32Array.from(EDG.map((x) => ix(x[1]))), Int32Array.from(EDG.map(([a, , w]) => SG.signOf(NEU[ix(a)].nt) * w)));
ok("its network is lifShiuWgsl.buildNet's on those edges", Object.keys(NET2).every((k) => eq(ArrayBuffer.isView(NET2[k]) ? Array.from(NET2[k]) : NET2[k], ArrayBuffer.isView(M.net[k]) ? Array.from(M.net[k]) : M.net[k])) && Object.keys(M.net).length === Object.keys(NET2).length);
ok("the driven cells: JO-A and JO-B with a root side, by it (left JO-A 101 102 103, JO-B 111 to 114; right JO-A 121 122, JO-B 131 132 133); 143 and 144 have no side and are not driven",
    eq(M.driven, { L: { joA: at([101, 102, 103]), joB: at([111, 112, 113, 114]) }, R: { joA: at([121, 122]), joB: at([131, 132, 133]) } }) && eq(Array.from(M.drivenL), at([101, 102, 103, 111, 112, 113, 114]))
    && eq(Array.from(M.drivenR), at([121, 122, 131, 132, 133])));
const GG = EAR.groupsOf(MADE), byS = (ids, s) => ids.filter((b) => (EAR.sideOf(NEU[ix(b)]) || "none") === s).map(ix);
ok("the recorded groups' cells by side are flyEar.groupsOf's and sideOf's", X.recorded.every((g) => SIDE3.every((s) => eq(M.cells[g][s], byS(GG[g], s)))) && eq(M.cells.pc1, { L: at([601]), R: at([602]), none: at([603]) })
    && eq(M.cells.relay, { L: at([201, 202]), R: at([203]), none: [] }));
ok("the roles: 1 to 4 the driven (L JO-A, L JO-B, R JO-A, R JO-B); 5 to 7 another JO cell (L, R, none); 8 and 9 a JO-A or JO-B cell with no side; 16 + 3 g + s a recorded group; 0 any other",
    eq(Array.from(M.role), [1, 1, 1, 2, 2, 2, 2, 3, 3, 4, 4, 4, 5, 7, 8, 9, 16, 16, 17, 19, 20, 22, 23, 25, 26, 28, 29, 30, 31, 32, 0]));
ok("modelOf refuses a body twice, an edge to a body not in the circuit, a count that is not a whole number above 0, and no circuit", throws(() => SG.modelOf({ neurons: [...NEU, NEU[3]], edges: EDG }), /in the circuit twice/)
    && throws(() => SG.modelOf({ neurons: NEU, edges: [...EDG, [101, 999, 3]] }), /names a body not in the circuit/) && throws(() => SG.modelOf({ neurons: NEU, edges: [...EDG, [101, 102, 0]] }), /has 0 synapses/)
    && throws(() => SG.modelOf({ neurons: NEU, edges: [...EDG, [101, 102, 1.5]] }), /has 1\.5 synapses/) && throws(() => SG.modelOf({ neurons: NEU, edges: [...EDG, [101, 102, -2]] }), /has -2 synapses/) && throws(() => SG.modelOf({ neurons: NEU }), /a circuit/));
ok("netRecordOf: the network as the record keeps it", eq(SG.netRecordOf(M), { n: NN, E: EDG.length, ids: NEU.map((c) => c.bodyId), pre: EDG.map((x) => ix(x[0])), post: EDG.map((x) => ix(x[1])), cnt: Array.from(M.cnt) }));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("5. the ear against lifShiuWgsl.stepCpu called here a step at a time (the drives, the thresholds, the spikes, the counts, the samples)");
/** The ear written again: 150 Hz x the side's drive x the envelope at each step's start, as a Poisson threshold on the driven cells; one stepCpu step at a time under Brian2's rule. */
function earByHand(circuit, { seed, rs, es }) {
    const N = circuit.neurons, idx = new Map(N.map((c, i) => [c.bodyId, i])), n0 = N.length, k = LIF.constantsOf(), sideJ = (c) => ((c.type.startsWith("JO-A") || c.type.startsWith("JO-B")) && (c.rootSide === "L" || c.rootSide === "R") ? c.rootSide : null);
    const net = LIF.buildNet(n0, Uint32Array.from(circuit.edges.map((x) => idx.get(x[0]))), Uint32Array.from(circuit.edges.map((x) => idx.get(x[1]))),
        Int32Array.from(circuit.edges.map(([a, , w]) => (["gaba", "glutamate"].includes(N[idx.get(a)].nt) ? -w : w))));
    const rate = new Float64Array(n0); N.forEach((c, i) => { if (sideJ(c)) rate[i] = 150; });
    const inp = LIF.inputsOf(n0, { rate }), st = LIF.makeState(n0, k.L + 1), all = [], sL = [], sR = [], aL = [], aR = [];
    inp.thr.fill(0);
    for (let t = 0; t < rs.length; t++) {
        const q = 1 / rs[t], s0 = q * q * q, dL = f32(Math.min(1, s0 * Math.abs(Math.cos(es[t] + AX)))), dR = f32(Math.min(1, s0 * Math.abs(Math.cos(es[t] - AX))));
        sL.push(dL); sR.push(dR);
        for (let j = 0; j < 100; j++) {
            const env = ENV2[(t * 100 + j) % 340];
            N.forEach((c, i) => { const s = sideJ(c); if (s) inp.thr[i] = env > 0 ? LIF.thresholdOf(150 * (s === "L" ? dL : dR) * env) : 0; });
            LIF.stepCpu(net, inp, st, 1, { seed, rules: "brian2" });
        }
        for (const [step, i] of st.spikes) all.push({ step, i, t });
        st.spikes.length = 0;
        for (let u = 0; u < 441; u++) { const m = (10 * (t * 441 + u)) % 14994, w = m < 3920 ? WAVE2[m] : 0; aL.push(f32(0.5 * dL * w)); aR.push(f32(0.5 * dR * w)); }
    }
    return { all, sL, sR, aL, aR, inp, k };
}
const RS = range(0, 39).map((t) => 0.35 + 0.03 * t), ES = range(0, 39).map((t) => 0.6 * Math.sin(t / 5) - 0.3), HAND = earByHand(MADE, { seed: 4242, rs: RS, es: ES });
const ear = new SG.Ear(M, { seed: 4242, ticks: 40, joTicks: true }), outs = RS.map((r, t) => ear.tick(r, ES[t])), REC = ear.record();
const grp = (i) => SG.groupOf(NEU[i].type), sdk = (i) => SG.sideOf(NEU[i]) || "none";
const handSp = Object.fromEntries(X.recorded.map((g) => [g, Object.fromEntries(SIDE3.map((s) => [s, HAND.all.filter((x) => grp(x.i) === g && sdk(x.i) === s).map((x) => [NEU[x.i].bodyId, x.step])]))]));
const nDriven = HAND.all.filter((x) => M.role[x.i] >= 1 && M.role[x.i] <= 4).length;
ok("the made-up ear hears: the left relay and both GFs spike, the driven cells fire (a test that tests)", handSp.relay.L.length > 0 && handSp.gf.L.length > 0 && handSp.gf.R.length > 0 && nDriven > 40,
    `relay L ${handSp.relay.L.length}, gf L ${handSp.gf.L.length}, gf R ${handSp.gf.R.length}, driven ${nDriven}`);
ok("every recorded spike (cell, step) by group and side is stepCpu's, called here", eq(REC.spikes, handSp));
const handJo = { L: { joA: 0, joB: 0, joOther: 0 }, R: { joA: 0, joB: 0, joOther: 0 }, none: { joA: 0, joB: 0, joOther: 0 } };
for (const x of HAND.all) { const g = grp(x.i); if (g === "joA" || g === "joB" || g === "joOther") handJo[sdk(x.i)][g]++; }
ok("the JO counts by side (the driven, the other JO cells, and JO-A or JO-B with no side apart) are stepCpu's; each kind fired", eq(REC.jo, handJo) && handJo.none.joA > 0 && handJo.none.joB > 0 && handJo.L.joOther > 0 && handJo.none.joOther > 0,
    JSON.stringify(handJo));
const handJt = Object.fromEntries(["L", "R"].map((s) => [s, Object.fromEntries(["joA", "joB"].map((g) => [g, range(0, 39).map((t) => HAND.all.filter((x) => x.t === t && grp(x.i) === g && SG.sideOf(NEU[x.i]) === s && M.role[x.i] >= 1 && M.role[x.i] <= 4).length)]))]));
ok("the JO counts a tick are stepCpu's, the driven cells only; each tick's result gives its side's driven spikes", eq(REC.joTicks, handJt) && outs.every((o, t) => o.t === t && o.joL === handJt.L.joA[t] + handJt.L.joB[t] && o.joR === handJt.R.joA[t] + handJt.R.joB[t]));
ok("every tick's s_L and s_R (float32) are the drives computed here, and the tick's result says them", eq(REC.sL, HAND.sL) && eq(REC.sR, HAND.sR) && outs.every((o, t) => o.sL === HAND.sL[t] && o.sR === HAND.sR[t]) && REC.ticks === 40);
const handFirst = Object.fromEntries(X.recorded.map((g) => [g, Object.fromEntries(SIDE3.map((s) => { const x = HAND.all.find((y) => grp(y.i) === g && sdk(y.i) === s); return [s, x ? { step: x.step, tick: x.t, cell: NEU[x.i].bodyId, r: RS[x.t], e: ES[x.t] } : null]; }))]));
ok("each group's first spike on each side: its step, tick, cell, and that tick's distance and bearing", eq(REC.first, handFirst));
ok("each tick's result lists its recorded spikes (group, side, step)", eq(outs.flatMap((o) => o.spikes), HAND.all.filter((x) => X.recorded.includes(grp(x.i))).map((x) => [grp(x.i), sdk(x.i), x.step])));
ok("the samples: s_L and s_R times the pip's waveform times 0.5, float32, 441 a tick; audioBytes is the left channel's bytes, then the right's", eq(Array.from(ear.audio.L), HAND.aL) && eq(Array.from(ear.audio.R), HAND.aR)
    && (() => { const b = ear.audioBytes(); return b.length === 2 && b[0].length === 4 * 40 * 441 && eq(Array.from(new Float32Array(b[0].buffer.slice(0, b[0].length))), HAND.aL) && eq(Array.from(new Float32Array(b[1].buffer.slice(0, b[1].length))), HAND.aR); })());
ok("the driven cells have no refractory period (lifShiuWgsl.inputsOf's rule for activated cells), the others the model's", range(0, NN - 1).every((i) => ear.inp.rfc[i] === (M.role[i] >= 1 && M.role[i] <= 4 ? 0 : HAND.k.rfc)) && HAND.k.rfc === 22);
const ear2 = new SG.Ear(M, { seed: 4243, ticks: 40 }); RS.forEach((r, t) => ear2.tick(r, ES[t]));
ok("another seed, other spikes; no JO counts a tick unless asked; no samples when not asked", !eq(ear2.record().spikes, REC.spikes) && ear2.record().joTicks === null && new SG.Ear(M, { seed: 1, ticks: 3, samples: false }).audioBytes() === null);
ok("the ear refuses a 41st tick, a seed that is not a u32, no ticks, no model and steps that are not 0.1 ms", throws(() => ear.tick(1, 0), /has 40 ticks/) && throws(() => new SG.Ear(M, { seed: -1, ticks: 3 }), /u32/) && throws(() => new SG.Ear(M, { seed: 2 ** 32, ticks: 3 }), /u32/)
    && throws(() => new SG.Ear(M, { seed: 1.5, ticks: 3 }), /u32/) && throws(() => new SG.Ear(M, { seed: 1, ticks: 0 }), /ticks/) && throws(() => new SG.Ear(null, { seed: 1, ticks: 3 }), /a model/) && throws(() => new SG.Ear(M, { seed: 1, ticks: 3, p: { ...LIF.LIF_PARAMS, dt_ms: 0.2 } }), /0\.1 ms/));
const quiet = new SG.Ear(M, { seed: 7, ticks: 20 }); for (let t = 0; t < 20; t++) quiet.tick(50, 0.2);
ok("a singer 50 cm away drives nothing: no recorded spike, almost no JO spike", X.recorded.every((g) => SIDE3.every((s) => quiet.record().spikes[g][s].length === 0)) && quiet.record().jo.L.joB < 3);

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("6. node's loops: the LIF seeds, the grid, a grid case, a chase with the song (the chase's own try-out lives)");
const LV = C.DAY_CHASE.lives, TRY = C.DAY_CHASE.tryout;
ok("lifSeedOf: day k's chase 1200000001 + 7919 k; the try-out life k 1300000001 + 7919 k; any other seed refused", SG.lifSeedOf(LV[0]) === 1200000001 && SG.lifSeedOf(LV[1]) === 1200007920 && SG.lifSeedOf(LV[99]) === 1200000001 + 7919 * 99
    && SG.lifSeedOf(TRY[0]) === 1300000001 && SG.lifSeedOf(TRY[19]) === 1300000001 + 7919 * 19 && throws(() => SG.lifSeedOf(12345), /neither a day's chase nor a try-out life/));
const GC = SG.gridCases(false), GT = SG.gridCases(true);
ok("gridCases: 64, the distances outer and the bearings inner in 22.7's order, seeds 1400000001 + 7919 j (the try-out's 1500000001 + 7919 j)", GC.length === 64 && GC.every((c, j) => c.j === j && c.r === X.grid.distancesCm[Math.floor(j / 8)]
    && c.bearingDeg === X.grid.bearingsDeg[j % 8] && c.seed === 1400000001 + 7919 * j) && GT.every((c, j) => c.seed === 1500000001 + 7919 * j && c.r === GC[j].r && c.bearingDeg === GC[j].bearingDeg) && eq(Object.keys(GC[0]), ["j", "r", "bearingDeg", "seed"]));
const gcase = SG.runGridCase(M, { j: 9, r: 0.5, bearingDeg: -45, seed: 99, ticks: 30 }), gear = new SG.Ear(M, { seed: 99, ticks: 30, samples: false });
for (let t = 0; t < 30; t++) gear.tick(0.5, -45 * D2R);
ok("runGridCase: the singer held still from rest; each group's spikes by side, its first step, the JO counts, the drives", gcase.j === 9 && gcase.r === 0.5 && gcase.bearingDeg === -45 && gcase.seed === 99 && eq({ L: gcase.sL, R: gcase.sR }, SG.drivesOf(0.5, -45 * D2R))
    && X.recorded.every((g) => SIDE3.every((s) => gcase.counts[g][s] === gear.spikes[g][s].length && gcase.first[g][s] === (gear.first[g][s] ? gear.first[g][s].step : null))) && eq(gcase.jo, gear.jo) && gcase.counts.gf.L > 0
    && SG.runGridCase(M, { j: 0, r: 1, bearingDeg: 0, seed: 5 }).jo.L.joB > 0);
const LIB = Le.chaseLibOf([]), plain0 = C.runChase(TRY[0], LIB.S, { delay: 3, trace: true }), sc0 = SG.runSongChase(M, { seed: TRY[0], lifSeed: SG.lifSeedOf(TRY[0]), S: LIB.S, trace: true, joTicks: true });
ok("runSongChase: the chase is flyDayChase.runChase's, score for score and tick for tick (the song writes nothing the chase reads)", eq(sc0.scores, (({ trace, ...s }) => s)(plain0)) && eq(sc0.trace, C.columnsOf(plain0.trace)));
const e0 = new SG.Ear(M, { seed: SG.lifSeedOf(TRY[0]), ticks: TK, joTicks: true }); for (const k of plain0.trace) e0.tick(k.r, k.e);
ok("its song is an ear's fed each tick's distance and true bearing from before the moves; its samples' hash is that ear's", eq(sc0.song, e0.record()) && RUN.samplesSha(sc0.ear) === RUN.samplesSha(e0) && sc0.song.ticks === TK);
ok("runSongChase needs the read-out; without trace or JO counts a tick it keeps neither", throws(() => SG.runSongChase(M, { seed: TRY[0], lifSeed: 1 }), /the chase's read-out/)
    && (() => { const r = SG.runSongChase(M, { seed: TRY[1], lifSeed: 3, S: LIB.S, samples: false }); return r.trace === null && r.song.joTicks === null && r.ear.audio === null; })());

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("7. the song in the page's chase (brain/flyDayChasePage.chaseActOnPage with brain/flyDaySongShow.songOf), against node's");
let clock = 0; const tick = () => (clock += 0.125);
const song = SS.songOf({ model: M, canvas: null, now: tick });
const page2 = await P4.chaseActOnPage({ lives: TRY.slice(0, 2), lib: LIB, song, now: tick, yieldNow: async () => {} });
const node2 = TRY.slice(0, 2).map((seed) => SG.runSongChase(M, { seed, lifSeed: SG.lifSeedOf(seed), S: LIB.S, trace: true, joTicks: true }));
ok("the page's song is node's on the chase's try-out lives 0 and 1: every tick's s_L and s_R, every spike, the JO counts (whole and a tick), the first spikes", page2.lives.every((x, i) => eq((({ ms, ...s }) => s)(x.song), node2[i].song)));
ok("the page's chase with the song is node's, tick for tick, and the samples' sha256 (crypto.subtle) is node's", page2.lives.every((x, i) => eq(x.scores, node2[i].scores) && eq(x.trace, node2[i].trace) && x.samples === RUN.samplesSha(node2[i].ear) && /^[0-9a-f]{64}$/.test(x.samples)));
const bytesOf = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
ok("the page's samples are node's, byte for byte, each channel", page2.lives.every((x, i) => bytesOf(x.audio.L).equals(bytesOf(node2[i].ear.audio.L)) && bytesOf(x.audio.R).equals(bytesOf(node2[i].ear.audio.R))));
ok("each life's record: its LIF seed (22.2's), the song with every tick's whole time and the song's share, the samples kept but not written", page2.lives.every((x, i) => x.lifSeed === SG.lifSeedOf(TRY[i]) && x.song.ms.whole.length === TK && x.song.ms.song.length === TK
    && !Object.keys(x).includes("audio") && x.audio.L.length === TK * 441 && x.audio.R.length === TK * 441 && !JSON.stringify(x).includes('"audio"')));
ok("the clock: a tick's whole time runs from before the chase's step to after the ear and the drawing, the song's share is the ear's (a made-up clock, each read 0.125 ms on: four reads and one)", page2.lives.every((x) => x.song.ms.whole.every((w) => w === 0.5) && x.song.ms.song.every((s) => s === 0.125)));
const plain2 = await P4.chaseActOnPage({ lives: TRY.slice(0, 1), lib: LIB, now: tick, yieldNow: async () => {} });
ok("without a song, the page's chase record is stage 4a's: no song, no LIF seed, no samples", eq(Object.keys(plain2.lives[0]), ["seed", "early", "ticks", "scores", "trace", "msMedian", "msPP95".slice(0, 0) + "msP95"]) && eq(plain2.lives[0].trace, node2[0].trace));
const fakeCtx = () => { const c = { canvas: { width: 480, height: 270 } }; for (const m of ["fillText", "lineTo", "beginPath", "moveTo", "fillRect", "stroke", "fill", "arc", "closePath", "strokeRect", "save", "restore", "setLineDash", "clearRect"]) c[m] = () => {}; c.measureText = () => ({ width: 10 }); return c; };
const fakeCanvases = { world: { getContext: () => fakeCtx() }, eye: { getContext: () => fakeCtx() }, gf: { getContext: () => fakeCtx() } };
const hooks = [], stub = { life: (seed) => { hooks.push(["life", seed]); return { hear: (k) => hooks.push(["hear", k.t]), drawn: (drew, t0) => hooks.push(["drawn", drew, typeof t0]), done: async () => { hooks.push(["done"]); return { lifSeed: 77, song: { made: 1 }, samples: "ab", audio: { L: [1], R: [2] } }; } }; } };
const r3 = await P4.chaseActOnPage({ lives: [TRY[2]], lib: LIB, song: stub, canvases: fakeCanvases, every: 10, now: tick, yieldNow: async () => {} }), x3 = r3.lives[0];
const hearAt = hooks.filter((h) => h[0] === "hear").map((h) => h[1]), drawnAt = hooks.filter((h) => h[0] === "drawn"), seq = hooks.filter((h) => h[0] === "hear" || h[0] === "drawn").map((h) => h[0]);
ok("the hook: one life asked for each chase life; hear after each tick's step (800, in order), drawn after each tick's drawing, said drawn on the chase's drawing ticks (every 10th and the last), done at the end",
    eq(hooks[0], ["life", TRY[2]]) && eq(hearAt, range(0, TK - 1)) && drawnAt.length === TK && drawnAt.every((h, i) => h[1] === ((i + 1) % 10 === 0 || i === TK - 1) && h[2] === "number") && eq(hooks[hooks.length - 1], ["done"])
    && seq.every((h, i) => h === (i % 2 === 0 ? "hear" : "drawn")));
ok("the life's record takes the song's LIF seed, record and hash; the samples not enumerable", x3.lifSeed === 77 && eq(x3.song, { made: 1 }) && x3.samples === "ab" && eq(x3.audio, { L: [1], R: [2] }) && !Object.keys(x3).includes("audio"));
const stopAt = await P4.chaseActOnPage({ lives: [TRY[3]], lib: LIB, song: SS.songOf({ model: M, canvas: null, now: tick }), now: tick, yieldNow: async () => {}, stop: (() => { let k = 0; return () => ++k > 30; })() });
const sx = stopAt.lives[0];
ok("a stopped chase keeps the song it heard so far (30 ticks): its drives, times and samples, and the samples' hash over those 30 ticks alone", sx.early === true && sx.ticks === 30 && sx.song.ticks === 30 && sx.song.sL.length === 30 && sx.song.sR.length === 30
    && sx.song.ms.whole.length === 30 && sx.audio.L.length === 30 * 441 && sx.audio.R.length === 30 * 441 && sx.samples === sha(Buffer.concat([bytesOf(sx.audio.L), bytesOf(sx.audio.R)])));
const panelCtx = { ctx: null }, songP = SS.songOf({ model: M, canvas: { getContext: () => (panelCtx.ctx = recCtx()) }, now: tick });
const rP = await P4.chaseActOnPage({ lives: [TRY[4]], lib: LIB, song: songP, canvases: fakeCanvases, every: 10, now: tick, yieldNow: async () => {} }), xP = rP.lives[0], drawT = (i) => (i + 1) % 10 === 0 || i === TK - 1;
ok("with a panel, the song draws it on the chase's drawing ticks only (every 10th and the last): there the song's share holds the drawing too (made-up clock: 0.25 ms, else 0.125), the frame drawn once",
    xP.song.ms.song.every((v, i) => v === (drawT(i) ? 0.25 : 0.125)) && xP.song.ms.whole.every((v, i) => v === (drawT(i) ? 0.75 : 0.5)) && !!panelCtx.ctx && panelCtx.ctx.calls.filter((c) => c[0] === "rect" && c[1] === "#05070b").length === 1
    && panelCtx.ctx.calls.filter((c) => c[0] === "text" && c[2] === "the antennae's drives:").length === 1);
const CP = read("brain/flyDayChasePage.mjs"), CDs = read("brain/flyDayCpuDay.mjs"), WPs = read("brain/flyDayWholePage.mjs");
ok("in the text: the song option, its hook after the step and after the drawing, and the record's fields; dayOnCpu and dayOnCard hand their song to the chase act", CP.includes("lib: given = null, song = null } = {}) {")
    && CP.includes("const ear = song ? song.life(seed) : null;") && CP.includes("            const t0 = now(), k = life.advance(lib.S); ms.push(now() - t0);\n            if (ear) ear.hear(k);\n")
    && CP.includes("            if (g && (life.tick % every === 0 || life.done)) draw();\n            if (ear) ear.drawn(!!g && (life.tick % every === 0 || life.done), t0);\n")
    && CP.includes('if (ear) { const s = await ear.done(); Object.assign(rec, { lifSeed: s.lifSeed, song: s.song, samples: s.samples }); Object.defineProperty(rec, "audio", { value: s.audio, enumerable: false }); }')
    && CDs.includes('eyes = "one", both = null, song = null,\n    follow = null } = {}) {') && CDs.includes("lives: [s.chase], canvases, pace, stop, now, lib, song });") && WPs.includes("now = () => performance.now(), song = null,\n    follow = null }) {")
    && WPs.includes("lives: [s.chase], canvases, pace, stop, now, lib, song });"));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("8. brain/flyDaySongShow.mjs: the hashes, the kit, the panel (a recording context), the words, the sound (a stand-in WebAudio)");
const bytes = [new Uint8Array([1, 2, 3]), new Uint8Array([250, 0]), new Uint8Array([])];
ok("sha256Of: the bytes taken in order, by crypto.subtle, is node's sha256", (await SS.sha256Of(bytes)) === sha(Buffer.from([1, 2, 3, 250, 0])) && (await SS.sha256Of([])) === sha(Buffer.alloc(0)));
const madeText = JSON.stringify(MADE), madeBytes = new TextEncoder().encode(madeText);
let asked = null;
const kit = await SS.songKitOf({ url: "/made.json", fetchFn: async (u) => { asked = u; return { ok: true, status: 200, arrayBuffer: async () => madeBytes.buffer.slice(0) }; } });
ok("songKitOf: the circuit fetched, its sha256 over the bytes as served, the model modelOf's", asked === "/made.json" && kit.sha256 === sha(madeText) && eq(SG.netRecordOf(kit.model), SG.netRecordOf(M)));
ok("songKitOf: by default the ear's circuit from the engine's origin; a refusal is said", (await (async () => { let u = null; try { await SS.songKitOf({ fetchFn: async (x) => { u = x; return { ok: false, status: 404 }; } }); } catch (e) { return u === "/vendor/male-cns/ear-circuit.json" && /answered 404/.test(e.message); } return false; })()));
ok("songOf refuses no model", throws(() => SS.songOf({}), /a model/) && throws(() => SS.songOf({ model: {} }), /a model/));
function recCtx(w = 480, h = 280) {
    const calls = [], c = { canvas: { width: w, height: h }, calls, fillStyle: "", strokeStyle: "", font: "", textBaseline: "", textAlign: "left" };
    c.fillRect = (...a) => calls.push(["rect", c.fillStyle, ...a]); c.fillText = (t, x, y) => calls.push(["text", c.fillStyle, t, x, y, c.textAlign]);
    for (const m of ["beginPath", "moveTo", "lineTo"]) c[m] = () => {}; c.stroke = () => calls.push(["stroke"]);
    return c;
}
const RC = recCtx(), panel = SS.panelOf(RC, { ticks: 800 });
panel.push({ t: 0, sL: 1, sR: 0.5, joL: 3, joR: 0, spikes: [] }); panel.push({ t: 1, sL: 0.25, sR: 0, joL: 0, joR: 20, spikes: [["relay", "L", 150], ["pc1", "none", 170]] });
panel.draw();
const C0 = RC.calls.slice(), xOf = (t) => 58 + (t + 0.5) * (480 - 58 - 4) / 800;
ok("the panel's first draw: the background, the words, the twelve lanes (each group by side)", eq(C0[0], ["rect", "#05070b", 0, 0, 480, 280]) && C0.some((x) => x[0] === "text" && x[2] === "the antennae's drives:")
    && C0.some((x) => x[0] === "text" && x[2] === "JO-A and JO-B spikes a tick (left up, right down)") && ["relay", "GF", "AMMC-A1", "vPN1", "pC1", "DNa02"].every((g) => ["L", "R"].every((s) => C0.some((x) => x[0] === "text" && x[2] === `${g} ${s}`))));
const ticks0 = C0.filter((x) => x[0] === "rect" && (Math.abs(x[2] - (xOf(0) - 0.5)) < 1e-9 || Math.abs(x[2] - (xOf(1) - 0.5)) < 1e-9));
ok("each tick: both drives as dots at its place, the JO spikes as bars (left up, right down, at most 14 high), its recorded spikes in their lanes; a side 'none' not drawn",
    ticks0.filter((x) => x[1] === "#ffd166" && x[4] === 1.2).length === 2 && ticks0.filter((x) => x[1] === "#8fd0ff" && x[4] === 1.2).length === 2
    && ticks0.some((x) => x[1] === "#ffd166" && x[4] === 1 && x[5] === 3) && ticks0.some((x) => x[1] === "#8fd0ff" && x[4] === 1 && x[5] === 14) && ticks0.filter((x) => x[4] === 1 && x[5] > 3 && x[5] !== 14).length === 1 && !RC.calls.some((x) => x[0] === "text" && x[2] === X.gfMark));
const n1 = RC.calls.length; panel.draw();
ok("a draw with nothing new draws nothing", RC.calls.length === n1);
panel.push({ t: 2, sL: 1, sR: 1, joL: 0, joR: 0, spikes: [["gf", "L", 250]] }); panel.push({ t: 3, sL: 1, sR: 1, joL: 0, joR: 0, spikes: [["gf", "R", 351]] }); panel.draw();
const C1 = RC.calls.slice(n1);
ok("a GF spike is marked once, in the GF's colour: \"the ear's Giant Fiber: no takeoff (12b)\"; the frame is not drawn again", C1.filter((x) => x[0] === "text" && x[2] === X.gfMark).length === 1 && C1.some((x) => x[0] === "rect" && x[1] === "#ef6f8f")
    && panel.marked === true && !C1.some((x) => x[0] === "rect" && x[2] === 0 && x[3] === 0 && x[4] === 480));
{   // the layout on the page's 480 by 280 (the words are 10 pixels high, drawn about their middle): the JO words in their own row below the drives' strip (y 14 to 48) and above the JO bars; each lane at
    // least 12 high, its label in it; the GF mark between the JO bars and the lanes
    const T = (t) => C0.concat(C1).find((x) => x[0] === "text" && x[2] === t), joT = T("JO-A and JO-B spikes a tick (left up, right down)"), mk = T(X.gfMark);
    const lanes = ["relay", "GF", "AMMC-A1", "vPN1", "pC1", "DNa02"].flatMap((g) => ["L", "R"].map((s) => T(`${g} ${s}`)[4])), gaps = lanes.slice(1).map((y, i) => y - lanes[i]);
    const up = C0.find((x) => x[0] === "rect" && x[1] === "#ffd166" && x[4] === 1 && x[5] === 3), down = C0.find((x) => x[0] === "rect" && x[1] === "#8fd0ff" && x[4] === 1 && x[5] === 14);
    const laneTop = lanes[0] - gaps[0] / 2;
    ok("the panel's layout (480 by 280): the JO words in their own row, below the drives' strip and above the JO bars; the twelve lanes each at least 12 high; the GF mark between the JO bars and the lanes",
        joT[4] - 5 >= 14 + 34 + 2 && joT[4] + 5 <= up[3] - 2 && gaps.length === 11 && gaps.every((g) => g >= 12 && g === gaps[0]) && mk[4] - 5 >= down[3] + down[5] + 1 && mk[4] + 5 <= laneTop,
        JSON.stringify({ jo: joT[4], upTop: up[3], downEnd: down[3] + down[5], gaps: gaps[0], mark: mk[4], laneTop }));
}
const recW = { samples: "0123456789abcdef".repeat(4), song: { jo: { L: { joA: 5, joB: 7 }, R: { joA: 1, joB: 2 } }, spikes: Object.fromEntries(X.recorded.map((g) => [g, { L: g === "relay" ? [[1, 2], [1, 9]] : g === "gf" ? [[3, 4]] : [], R: [], none: g === "pc1" ? [[5, 6]] : [] }])) } };
ok("songWords: the relay and the GF by side (the GF drawn, not wired), the others, the JO spikes by side, the hash's start", SS.songWords(recW) === "the ear (stage 12b): the relay 2 left and 0 right spikes; the ear's Giant Fiber 1 left and 0 right (no takeoff: drawn, not wired); AMMC-A1 0, vPN1 0, pC1 1, DNa02 0; JO-A and JO-B spikes left 12, right 3; the samples' sha256 0123456789ab..."
    && SS.songWords(null) === "" && SS.songWords({}) === "");
const AU = []; class FakeAC { constructor(o) { this.o = o; AU.push(["ctx", o]); this.destination = "dest"; } createBuffer(ch, len, hz) { AU.push(["buffer", ch, len, hz]); return { copyToChannel: (a, c) => AU.push(["copy", Array.from(a), c]) }; }
    createBufferSource() { const s = { connect: (d) => AU.push(["connect", d]), start: () => AU.push(["start"]) }; return s; } close() { AU.push(["close"]); } }
const src = SS.playSound({ L: new Float32Array([0.25, -0.5]), R: new Float32Array([0.125, 0]) }, { AudioContextClass: FakeAC });
ok("playSound: two channels at 44.1 kHz, the left samples to channel 0 and the right to 1, connected and started; closed when it ends", eq(AU, [["ctx", { sampleRate: 44100 }], ["buffer", 2, 2, 44100], ["copy", [0.25, -0.5], 0], ["copy", [0.125, 0], 1], ["connect", "dest"], ["start"]])
    && typeof src.onended === "function" && (src.onended(), AU[AU.length - 1][0] === "close"));
ok("playSound refuses no samples and no WebAudio", throws(() => SS.playSound(null, { AudioContextClass: FakeAC }), /no samples/) && throws(() => SS.playSound({ L: new Float32Array(0), R: new Float32Array(0) }, { AudioContextClass: FakeAC }), /no samples/)
    && throws(() => SS.playSound({ L: new Float32Array(2), R: new Float32Array(2) }, { AudioContextClass: null }), /no WebAudio/));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("9. tools/flyDaySongRun.mjs: its pure parts (nothing registered is run here)");
ok("argsOf: --out with exactly one of --registered and --tryout; --workers a whole number from 1; anything else refused", eq(RUN.argsOf(["--out", "a.json", "--registered", "--workers", "3"]), { ok: true, out: "a.json", tryout: false, workers: 3 })
    && RUN.argsOf(["--out", "a.json", "--tryout"]).ok && RUN.argsOf(["--out", "a.json", "--tryout"]).tryout === true && !RUN.argsOf(["--out", "a.json"]).ok && !RUN.argsOf(["--out", "a.json", "--tryout", "--registered"]).ok
    && !RUN.argsOf(["--registered"]).ok && !RUN.argsOf(["--out", "--registered"]).ok && !RUN.argsOf(["--out", "a.json", "--registered", "--workers", "0"]).ok && !RUN.argsOf(["--out", "a.json", "--registered", "--workers", "1.5"]).ok
    && !RUN.argsOf(["--out", "a.json", "--registered", "--dry"]).ok);
const JR = RUN.jobsOf(false), JT = RUN.jobsOf(true);
ok("jobsOf: the registered days 0 to 99 on the days' chases (0 to 19 in full), then 22.2's grid; the try-out's 20 lives (0 and 1 in full), then its grid", JR.length === 164 && JR.slice(0, 100).every((j, k) => eq(j, { kind: "day", k, seed: LV[k], lifSeed: 1200000001 + 7919 * k, full: k < 20 }))
    && JR.slice(100).every((j, i) => eq(j, { kind: "grid", ...GC[i] })) && JT.length === 84 && JT.slice(0, 20).every((j, k) => eq(j, { kind: "day", k, seed: TRY[k], lifSeed: 1300000001 + 7919 * k, full: k < 2 })) && JT.slice(20).every((j, i) => eq(j, { kind: "grid", ...GT[i] })));
const MK = { model: M, S: LIB.S }, dj = RUN.runDayJob({ k: 0, seed: TRY[4], lifSeed: 321, full: true }, MK), dn = RUN.runDayJob({ k: 1, seed: TRY[4], lifSeed: 321, full: false }, MK);
const sc4 = SG.runSongChase(M, { seed: TRY[4], lifSeed: 321, S: LIB.S, trace: true, joTicks: true });
ok("runDayJob: the day, its chase's scores (and on a full day its every tick), the song (the JO counts a tick on a full day only), the samples' hash", eq(Object.keys(dj), ["kind", "k", "seed", "lifSeed", "full", "chase", "song", "samples"])
    && eq(dj.chase, { seed: TRY[4], scores: sc4.scores, trace: sc4.trace }) && eq(dj.song, sc4.song) && dj.samples === RUN.samplesSha(sc4.ear) && eq(dn.chase, { seed: TRY[4], scores: sc4.scores }) && dn.song.joTicks === null
    && eq({ ...dn.song, joTicks: sc4.song.joTicks }, sc4.song) && dn.samples === dj.samples);
const gj = RUN.runJob({ kind: "grid", j: 3, r: 0.75, bearingDeg: 90, seed: 11 }, MK);
ok("runJob: a grid job is runGridCase's; no other kind", eq(gj, { kind: "grid", ...SG.runGridCase(M, { j: 3, r: 0.75, bearingDeg: 90, seed: 11 }) }) && throws(() => RUN.runJob({ kind: "x" }, MK), /no job kind x/));
const jobs3 = [{ kind: "day", k: 0 }, { kind: "day", k: 1 }, { kind: "grid", j: 0 }], res3 = [{ kind: "grid", j: 0, v: 3 }, { kind: "day", k: 1, v: 2 }, { kind: "day", k: 0, v: 1 }];
ok("assemble: the results in the jobs' order; a result missing, twice, or not asked for is refused", eq(RUN.assemble(jobs3, res3), { days: [res3[2], res3[1]], grid: [res3[0]] }) && throws(() => RUN.assemble(jobs3, res3.slice(1)), /came back missing/)
    && throws(() => RUN.assemble(jobs3, [...res3, res3[0]]), /came back twice/) && throws(() => RUN.assemble(jobs3, [...res3, { kind: "day", k: 7 }]), /no job asked for/));
ok("circuitText refuses a circuit that is not 12a's (a made-up one), and reads the file at 22.2's path", (() => { let p = null; try { RUN.circuitText((rel) => { p = rel; return Buffer.from(madeText); }); } catch (e) { return p === CIRCUIT.file && e.message.includes(`is not 12a's circuit (sha256 ${sha(madeText)}`); } return false; })());
ok("MODULES: the song, the model, the chase and its read-out's modules, the runner and the circuit; shaOf hashes each as read", eq(RUN.MODULES, ["brain/flyDaySong.mjs", "brain/lifShiuWgsl.mjs", "brain/flyDayChase.mjs", "brain/flyDayLesion.mjs", "brain/lc10Topology.mjs",
    "brain/lc10Synapses.mjs", "brain/lc10Places.mjs", "brain/rl/odorEnv.mjs", "tools/flyDaySongRun.mjs", CIRCUIT.file]) && eq(RUN.shaOf(["a", "b"], (m) => Buffer.from("x" + m)), { a: sha("xa"), b: sha("xb") }));
const RT = read("tools/flyDaySongRun.mjs");
ok("in the text: the file says its round, section, registration, path, try-out, modules, circuit, network, driven and recorded cells, days, grid; the workers take every k-th job", RT.includes('round: "fly-day-stage12b", section: SG.SONG.registration.section, registration: SG.SONG.registration, path: "node", tryout, modules,')
    && RT.includes("circuit: { path: SG.SONG.circuit.file, sha256: M.sha }, net: SG.netRecordOf(m), negatives: m.negatives,") && RT.includes("for (let i = 0; i < jobs.length; i++) if (i % k === w) { process.send(runJob(jobs[i], M)); n++; }")
    && RT.includes("const modules = shaOf(MODULES), M = kitOf(), jobs = jobsOf(tryout);") && RT.includes("export function kitOf() { const c = circuitText(); return { model: SG.modelOf(JSON.parse(c.text)), S: L.chaseLibOf([]).S, sha: c.sha }; }"));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("10. tools/flyDayStage12bAgg.mjs on made-up records: the files' checks, every row both ways at its bound, the claims, the Brier score, the lines");
const WANT = { sha256: sha(madeText), cells: NN, edges: EDG.length }, FETCH = { circuit: { sha256: WANT.sha256 } };
const TRACE = C.columnsOf(C.runChase(TRY[5], LIB.S, { delay: 3, trace: true }).trace), SCORES = (k) => ({ inFront: 300 + k, scored: 700, sumAbsE: 12.5 + k / 8, first: 40, never: false, stood: 5, least: 0.3125 });
const RECD = X.recorded, emptySp = () => Object.fromEntries(RECD.map((g) => [g, { L: [], R: [], none: [] }]));
const firstOfSp = (sp) => Object.fromEntries(RECD.map((g) => [g, Object.fromEntries(SIDE3.map((s) => [s, sp[g][s].length ? { step: sp[g][s][0][1], tick: Math.floor(sp[g][s][0][1] / 100), cell: sp[g][s][0][0], r: 0.75, e: -0.25 } : null]))]));
/** A day's made-up spikes from a scenario: { relayL, relayR, gfL, gfR, vpn1, pc1, dna02, a1 } each a test of k; gfR's step: 'later', 'earlier' or 'same' as the left's. */
function spikesOf(k, sc) {
    const sp = emptySp(), on = (f) => !!(f && f(k));
    if (on(sc.relayL)) sp.relay.L.push([201, 900 + k], [202, 3000]);
    if (on(sc.relayR)) sp.relay.R.push([203, 5000]);
    if (on(sc.gfL)) sp.gf.L.push([301, 1000 + k]);
    if (on(sc.gfR)) sp.gf.R.push([302, sc.gfROrder === "earlier" ? 999 + k : sc.gfROrder === "same" ? 1000 + k : 2000 + k]);
    if (on(sc.vpn1)) sp.vpn1[k % 2 ? "R" : "L"].push([k % 2 ? 502 : 501, 4000]);
    if (on(sc.pc1)) sp.pc1.none.push([603, 7000]);
    if (on(sc.dna02)) sp.dna02.L.push([701, 7100]);
    if (on(sc.a1)) sp.a1.R.push([402, 7200]);
    return sp;
}
function madeSong(k, sc, full) {
    const sp = spikesOf(k, sc);
    return { ticks: TK, sL: range(0, TK - 1).map((t) => f32(((t * 7 + k) % 997) / 997)), sR: range(0, TK - 1).map((t) => f32(((t * 13 + k) % 991) / 991)),
        jo: { L: { joA: 100 + k, joB: 400 + k, joOther: 1 }, R: { joA: 30, joB: 20, joOther: 0 }, none: { joA: 0, joB: 2, joOther: 3 } },
        joTicks: full ? { L: { joA: range(0, TK - 1).map((t) => t % 3), joB: Array(TK).fill(1) }, R: { joA: Array(TK).fill(0), joB: range(0, TK - 1).map((t) => (t === 5 ? 2 : 0)) } } : null, spikes: sp, first: firstOfSp(sp) };
}
const lt = (m) => (k) => k < m;
const BASE = { relayL: lt(100), gfL: lt(4), vpn1: lt(60), pc1: lt(3), dna02: lt(1), a1: lt(5), gridGf: 1.5, gridRelay: 1 };
const gridCounts = (c, sc) => Object.fromEntries(RECD.map((g) => [g, { L: g === "gf" && c.bearingDeg === 0 && sc.gridGf !== null && c.r <= sc.gridGf ? 3 : g === "relay" && c.bearingDeg === 0 && c.r <= sc.gridRelay ? 2 : g === "relay" && c.bearingDeg === -45 ? 5 : 0, R: 0, none: 0 }]));
function nodeOf(sc = BASE) {
    const days = range(0, 99).map((k) => { const full = k < 20; return { kind: "day", k, seed: LV[k], lifSeed: 1200000001 + 7919 * k, full, chase: { seed: LV[k], scores: SCORES(k), ...(full ? { trace: clone(TRACE) } : {}) }, song: madeSong(k, sc, full), samples: sha("samples " + k) }; });
    const grid = GC.map((c) => ({ kind: "grid", ...c, sL: 0.5, sR: 0.25, counts: gridCounts(c, sc), first: {}, jo: { L: { joA: 1, joB: 2, joOther: 0 }, R: { joA: 0, joB: 0, joOther: 0 }, none: { joA: 0, joB: 0, joOther: 0 } } }));
    return { round: "fly-day-stage12b", section: 22, registration: clone(X.registration), path: "node", tryout: false, modules: Object.fromEntries(RUN.MODULES.map((m) => [m, sha("module " + m)])),
        circuit: { path: CIRCUIT.file, sha256: WANT.sha256 }, net: SG.netRecordOf(M), negatives: M.negatives, driven: { L: { joA: 3, joB: 4 }, R: { joA: 2, joB: 3 } },
        cells: Object.fromEntries(RECD.map((g) => [g, { L: M.cells[g].L.length, R: M.cells[g].R.length, none: M.cells[g].none.length }])), days, grid, workers: 4, machine: { cores: 4 }, seconds: 1 };
}
const s10Of = () => ({ days: range(0, 99).map((k) => ({ k, seeds: { chase: LV[k] }, chase: SCORES(k), ...(k < 10 ? { full: { chase: { seed: LV[k], scores: SCORES(k), trace: clone(TRACE) } } } : {}) })) });
const MSW = (fast) => range(0, TK - 1).map((t) => (t < fast ? 1 : 21)), MSS = () => Array(TK).fill(0.75);
function pageOf(node, { fast = 760 } = {}) {
    return { round: "fly-day-stage12b", section: 22, registration: clone(X.registration), path: "page", tryout: false, device: null, nUnits: { R: 57, L: 58 }, middleAt: Wh.DAY_WHOLE.homeAt, ticksCut: null, pageErrors: [],
        circuit: { path: CIRCUIT.file, sha256: WANT.sha256, cells: NN, edges: EDG.length },
        days: X.pageDays.map((k) => { const d = node.days[k]; return { k, seeds: Wh.daySeeds(k), eye: "cpu", eyes: "both", early: false, lesion: { chase: [], forage: [], gfCut: false }, threat: { eyes: "both" },
            chase: { seed: d.seed, early: false, ticks: TK, scores: clone(d.chase.scores), trace: clone(d.chase.trace), msMedian: 0.25, msP95: 0.5, lifSeed: d.lifSeed, song: { ...clone(d.song), ms: { whole: MSW(fast), song: MSS() } }, samples: d.samples } }; }) };
}
const N0 = nodeOf(), P0 = pageOf(N0), T10 = s10Of();
const readOf = (o = {}) => AGG.readStage12b({ node: N0, page: P0, s10: T10, circuitText: madeText, fetchRecord: FETCH, want: WANT, ...o });
ok("the made-up node file passes the files' checks, and so does the made-up page file", AGG.nodeIntegrity(N0).ok && AGG.pageIntegrity(P0, WANT).ok, JSON.stringify([AGG.nodeIntegrity(N0).bad, AGG.pageIntegrity(P0, WANT).bad]).slice(0, 300));
const nb = (f) => { const x = clone(N0); f(x); return AGG.nodeIntegrity(x); }, pb = (f) => { const x = clone(P0); f(x); return AGG.pageIntegrity(x, WANT); };
ok("songOk: 800 ticks; float32 drives in [0, 1]; the JO counts (a tick on a full day, none on another); the spikes in step order within the chase; the first spikes theirs", AGG.songOk(N0.days[0].song, true).ok && AGG.songOk(N0.days[30].song, false).ok
    && !AGG.songOk(N0.days[0].song, false).ok && !AGG.songOk(N0.days[30].song, true).ok && !AGG.songOk({ ...N0.days[0].song, ticks: 799 }, true).ok && !AGG.songOk({ ...N0.days[0].song, sL: [0.1, ...N0.days[0].song.sL.slice(1)] }, true).ok
    && !AGG.songOk({ ...N0.days[0].song, sR: [1.5, ...N0.days[0].song.sR.slice(1)] }, true).ok && !AGG.songOk({ ...N0.days[0].song, sR: [0.1, ...N0.days[0].song.sR.slice(1)] }, true).ok && !AGG.songOk({ ...N0.days[0].song, sL: N0.days[0].song.sL.slice(1) }, true).ok
    && !AGG.songOk((() => { const s = clone(N0.days[0].song); s.spikes.relay.L.reverse(); s.first = firstOfSp(s.spikes); return s; })(), true).ok && !AGG.songOk((() => { const s = clone(N0.days[0].song); s.spikes.relay.L.push([201, 80000]); return s; })(), true).ok
    && !AGG.songOk((() => { const s = clone(N0.days[0].song); s.first.relay.L.step++; return s; })(), true).ok && !AGG.songOk((() => { const s = clone(N0.days[0].song); s.first.relay.L.tick++; return s; })(), true).ok
    && !AGG.songOk((() => { const s = clone(N0.days[0].song); s.first.gf.R = { step: 1, tick: 0, cell: 302, r: 1, e: 0 }; return s; })(), true).ok && !AGG.songOk((() => { const s = clone(N0.days[0].song); s.jo.L.joA = -1; return s; })(), true).ok
    && !AGG.songOk((() => { const s = clone(N0.days[0].song); s.joTicks.R.joB[3] = 0.5; return s; })(), true).ok && !AGG.songOk((() => { const s = clone(N0.days[0].song); s.first.relay.L.r = null; return s; })(), true).ok);
ok("the node file refused: a try-out, another round or path, another registration, no module hashes, no circuit, the network not whole", !nb((x) => { x.tryout = true; }).ok && /TRYOUT/.test(nb((x) => { x.tryout = true; }).bad.join(" "))
    && !nb((x) => { x.round = "fly-day-stage10"; }).ok && !nb((x) => { x.path = "page"; }).ok && !nb((x) => { x.section = 21; }).ok && !nb((x) => { x.registration.registeredAt = "x"; }).ok && !nb((x) => { delete x.modules[RUN.MODULES[3]]; }).ok
    && !nb((x) => { x.circuit.path = "x.json"; }).ok && !nb((x) => { x.net.cnt.pop(); }).ok && !nb((x) => { x.net.ids.pop(); }).ok);
ok("the node file refused: days out of order, 99 days, a day's LIF seed or chase seed not its own, a full day without its trace or a day with one it should not have, a day's samples' hash missing, the grid out of order or short",
    !nb((x) => { [x.days[3], x.days[4]] = [x.days[4], x.days[3]]; }).ok && !nb((x) => { x.days.pop(); }).ok && !nb((x) => { x.days[7].lifSeed++; }).ok && !nb((x) => { x.days[7].chase.seed++; }).ok && !nb((x) => { delete x.days[19].chase.trace; }).ok
    && !nb((x) => { x.days[20].chase.trace = clone(TRACE); }).ok && !nb((x) => { x.days[2].full = false; }).ok && !nb((x) => { x.days[5].samples = "x"; }).ok && !nb((x) => { [x.grid[0], x.grid[1]] = [x.grid[1], x.grid[0]]; }).ok
    && !nb((x) => { x.grid.pop(); }).ok && !nb((x) => { x.grid[5].counts.gf.L = 0.5; }).ok && !nb((x) => { delete x.days[8].chase.scores.least; }).ok && !nb((x) => { x.days[7].seed++; x.days[7].chase.seed++; }).ok
    && !nb((x) => { x.grid[3].seed++; }).ok);
ok("the page file refused: a try-out, a device, another circuit, page errors, another units or middle, a day not BOTH on the CPU, lesioned, early, or without the song's times, LIF seed or hash",
    !pb((x) => { x.tryout = true; }).ok && !pb((x) => { x.device = "gpu"; }).ok && !pb((x) => { x.circuit.sha256 = CIRCUIT.sha256.replace("e", "f"); }).ok && !pb((x) => { x.pageErrors = ["boom"]; }).ok && !pb((x) => { x.nUnits.L = 57; }).ok
    && !pb((x) => { x.middleAt = 999; }).ok && !pb((x) => { x.ticksCut = 40; }).ok && !pb((x) => { x.days[3].eyes = "one"; }).ok && !pb((x) => { x.days[3].threat.eyes = "one"; }).ok && !pb((x) => { x.days[3].lesion.gfCut = true; }).ok
    && !pb((x) => { x.days[3].lesion.chase = [5]; }).ok && !pb((x) => { x.days[3].early = true; }).ok && !pb((x) => { x.days[3].chase.song.ms.whole.pop(); }).ok && !pb((x) => { x.days[3].chase.lifSeed++; }).ok
    && !pb((x) => { x.days[3].chase.samples = "x"; }).ok && !pb((x) => { x.days[3].seeds.forage++; }).ok && !pb((x) => { x.days.pop(); }).ok && !pb((x) => { x.days[4].k = 40; }).ok && !pb((x) => { x.days[4].chase.msMedian = null; }).ok
    && !pb((x) => { x.days[4].chase.song.joTicks = null; }).ok && !pb((x) => { x.days[3].eye = "gpu"; }).ok && !pb((x) => { x.days[3].chase.song.ms.song.pop(); }).ok);
const R0 = readOf();
ok("the made-up records as predicted: every row holds, both claims SUPPORTED", R0.rows && ROWS.every((r) => R0.rows[r] === true) && R0.claims.HEARD === "SUPPORTED" && R0.claims.SAFE === "SUPPORTED" && R0.claims.weighed === true, JSON.stringify(R0.rows));
const byHand = [...ROWS, "HEARD"].reduce((a, k) => a + (1 - FORE[k]) ** 2, 0) / 14;
ok("the Brier score over the 14 terms, by hand: 0.1388 when every row and HEARD come true", R0.brier.terms === 14 && Math.abs(R0.brier.score - byHand) < 1e-12 && Math.abs(byHand - 1.9426 / 14) < 1e-12 && R0.brier.each.SAFE === (1 - 0.03) ** 2);
const rowsWith = (sc) => readOf({ node: nodeOf(sc), page: pageOf(nodeOf(sc)) }).rows;
ok("HEARS: 95 days with a relay spike holds, 94 misses; a right relay spike alone counts", rowsWith({ ...BASE, relayL: lt(95) }).HEARS === true && rowsWith({ ...BASE, relayL: lt(94) }).HEARS === false
    && rowsWith({ ...BASE, relayL: lt(90), relayR: (k) => k >= 90 && k < 95 }).HEARS === true);
ok("SAFE: 95 days without a GF spike holds, 94 misses; a right GF spike counts", rowsWith({ ...BASE, gfL: lt(5) }).SAFE === true && rowsWith({ ...BASE, gfL: lt(6) }).SAFE === false && rowsWith({ ...BASE, gfL: lt(5), gfR: (k) => k === 50 }).SAFE === false);
ok("GF-LEFT: the left GF first or alone on every GF day holds; the right first, a tie or the right alone on one misses; no GF day at all holds (asks nothing)", rowsWith({ ...BASE, gfR: lt(2) })["GF-LEFT"] === true
    && rowsWith({ ...BASE, gfR: (k) => k === 2, gfROrder: "earlier" })["GF-LEFT"] === false && rowsWith({ ...BASE, gfR: (k) => k === 2, gfROrder: "same" })["GF-LEFT"] === false
    && rowsWith({ ...BASE, gfR: (k) => k === 70 })["GF-LEFT"] === false && rowsWith({ ...BASE, gfL: null })["GF-LEFT"] === true);
ok("GF-FIRST: the left GF at 0 degrees out to 1.5 cm and the left relay to 1 cm holds; the relay at 2 cm misses; to 1.5 cm (the same) holds; no left GF at 0 degrees misses; relay at -45 degrees ignored",
    rowsWith({ ...BASE, gridRelay: 2 })["GF-FIRST"] === false && rowsWith({ ...BASE, gridRelay: 1.5 })["GF-FIRST"] === true && rowsWith({ ...BASE, gridGf: null })["GF-FIRST"] === false && rowsWith(BASE)["GF-FIRST"] === true);
ok("RIGHT-QUIET: one right relay spike on one day misses", rowsWith({ ...BASE, relayR: (k) => k === 99 })["RIGHT-QUIET"] === false);
ok("VPN1: 50 days with a vPN1 spike (either side) holds, 49 misses", rowsWith({ ...BASE, vpn1: lt(50) }).VPN1 === true && rowsWith({ ...BASE, vpn1: lt(49) }).VPN1 === false);
ok("PC1-QUIET, DNA02-QUIET and A1-QUIET: 95 quiet days hold, 94 miss (pC1 with no side counts)", rowsWith({ ...BASE, pc1: lt(5) })["PC1-QUIET"] === true && rowsWith({ ...BASE, pc1: lt(6) })["PC1-QUIET"] === false
    && rowsWith({ ...BASE, dna02: lt(5) })["DNA02-QUIET"] === true && rowsWith({ ...BASE, dna02: lt(6) })["DNA02-QUIET"] === false && rowsWith({ ...BASE, a1: lt(5) })["A1-QUIET"] === true && rowsWith({ ...BASE, a1: lt(6) })["A1-QUIET"] === false);
const pageWith = (f) => { const p = clone(P0); f(p); return AGG.pageRow(N0, p); };
ok("PAGE: one tick's s_L or s_R, one spike, one JO count (whole or a tick), the samples' hash, each misses the day it is on", [(p) => { p.days[3].chase.song.sL[100] = f32(p.days[3].chase.song.sL[100] + 1e-6); }, (p) => { p.days[3].chase.song.sR[799] = 0; },
    (p) => { p.days[3].chase.song.spikes.relay.L[0][1]++; }, (p) => { p.days[3].chase.song.spikes.dna02.R.push([702, 9]); }, (p) => { p.days[3].chase.song.jo.R.joB++; }, (p) => { p.days[3].chase.song.joTicks.L.joB[7] = 2; },
    (p) => { p.days[3].chase.samples = sha("other"); }].every((f) => { const r = pageWith(f); return r.held === false && r.days.filter((x) => !x.held).length === 1 && r.days[3].held === false; }) && AGG.pageRow(N0, P0).held === true);
ok("PAGE's chase by C1': a position 2e-9 off misses, 5e-10 off holds; walk or stand, the in-front call and an exact score must match", pageWith((p) => { p.days[2].chase.trace.x[50] += 2e-9; }).held === false && pageWith((p) => { p.days[2].chase.trace.x[50] += 5e-10; }).held === true
    && pageWith((p) => { p.days[2].chase.trace.walk[60] = !p.days[2].chase.trace.walk[60]; }).held === false && pageWith((p) => { p.days[2].chase.scores.inFront++; }).held === false && pageWith((p) => { p.days[2].chase.trace.x[50] += 5e-10; }).days[2].largest > 4e-10);
ok("PAGE asks for 20 of 20: 19 days miss", AGG.pageRow(N0, { ...P0, days: P0.days.slice(0, 19) }).held === false);
const d3 = (fast, med) => AGG.d3SongRow(pageOf(N0, { fast }), med === undefined ? X.bounds : { ...X.bounds, tickMedianMs: med });
ok("D3-SONG: the whole ticks over the 20 days; p95 by nearest rank: 95% at 1 ms and 5% at 21 ms holds, one tick more at 21 misses; median at its bound holds and above misses", d3(760).held === true && d3(760).p95 === 1 && d3(759).held === false
    && d3(759).p95 === 21 && d3(760).n === 16000 && d3(760).median === 1 && d3(760).max === 21 && d3(760, 1).held === true && d3(760, 0.99).held === false && d3(760).song.median === 0.75 && d3(760).song.n === 16000);
const netWith = (f, g = (t) => t) => { const x = clone(N0); f(x); return AGG.netRow(x, g(madeText), FETCH, WANT); };
ok("NET holds on the made-up circuit; it misses on one edge's sign or count flipped, an edge's cell, a cell's order, the circuit's hash (not the one asked for, not the fetch record's, not the node run's), its cells or edges", netWith(() => {}).held === true
    && netWith((x) => { x.net.cnt[20] = -x.net.cnt[20]; }).held === false && netWith((x) => { x.net.cnt[0]++; }).held === false && netWith((x) => { x.net.post[3] = 0; }).held === false && netWith((x) => { [x.net.ids[0], x.net.ids[1]] = [x.net.ids[1], x.net.ids[0]]; }).held === false
    && AGG.netRow(N0, madeText, FETCH, { ...WANT, sha256: CIRCUIT.sha256 }).held === false && AGG.netRow(N0, madeText, { circuit: { sha256: "0".repeat(64) } }, WANT).held === false && netWith((x) => { x.circuit.sha256 = "1".repeat(64); }).held === false
    && AGG.netRow(N0, madeText, FETCH, { ...WANT, cells: NN + 1 }).held === false && AGG.netRow(N0, madeText, FETCH, { ...WANT, edges: 1 }).held === false && netWith(() => {}).negatives === 4
    && eq(netWith(() => {}).negativeSources, { "AMMC-A1": 1, AVLP761m: 1, AVLP763m: 1, Foo: 1 }));
const reorder = (x) => { const sw = (i) => (i === 0 ? 1 : i === 1 ? 0 : i); [x.net.ids[0], x.net.ids[1]] = [x.net.ids[1], x.net.ids[0]]; x.net.pre = x.net.pre.map(sw); x.net.post = x.net.post.map(sw); };
ok("NET misses on the cells' order alone: two cells swapped and every edge renumbered to match (each edge still the file's), the one miss names the order; the plain swap misses on its edges too", eq(netWith(reorder).miss, ["the model's cells are not the file's, in its order"])
    && netWith(reorder).held === false && [...N0.net.pre, ...N0.net.post].some((i) => i < 2) && netWith((x) => { [x.net.ids[0], x.net.ids[1]] = [x.net.ids[1], x.net.ids[0]]; }).miss.length === 2,
    JSON.stringify({ miss: netWith(reorder).miss, edgesTouched: [...N0.net.pre, ...N0.net.post].filter((i) => i < 2).length }).slice(0, 300));
const csWith = (f) => { const t = clone(T10); f(t); return AGG.chaseSameRow(N0, t); };
ok("CHASE-SAME holds; one score of one day, one tick of day 9's trace, or another chase seed misses; day 10's trace is not asked", csWith(() => {}).held === true && csWith((t) => { t.days[60].chase.least += 1e-15; }).held === false
    && csWith((t) => { t.days[9].full.chase.trace.e[400] += 1e-15; }).held === false && csWith((t) => { t.days[9].full.chase.trace.seen[7] = 0.5; }).held === false && csWith((t) => { t.days[30].seeds.chase++; }).held === false
    && csWith((t) => { t.days[10].full = { chase: { trace: { e: [] } } }; }).held === true && csWith((t) => { t.days[0].chase.never = true; }).held === false);
const RN = readOf({ s10: (() => { const t = clone(T10); t.days[1].chase.stood++; return t; })() }), RP = readOf({ page: pageWith2((p) => { p.days[0].chase.song.sL[0] = 0.5; }) });
function pageWith2(f) { const p = clone(P0); f(p); return p; }
ok("the claims: an integrity row missed, nothing is weighed and the Brier score is over NET and CHASE-SAME alone; PAGE missed, HEARD is NOT SUPPORTED and SAFE stays SUPPORTED", RN.claims.HEARD === "NOT WEIGHED" && RN.claims.SAFE === "NOT WEIGHED" && RN.claims.weighed === false
    && RN.brier.terms === 2 && Math.abs(RN.brier.score - ((1 - 0.97) ** 2 + 0.97 ** 2) / 2) < 1e-12 && RP.claims.HEARD === "NOT SUPPORTED" && RP.claims.SAFE === "SUPPORTED" && RP.rows.PAGE === false
    && readOf({ node: nodeOf({ ...BASE, gfL: lt(50) }), page: pageOf(nodeOf({ ...BASE, gfL: lt(50) })) }).claims.SAFE === "NOT SUPPORTED"
    && RP.brier.terms === 14 && RP.brier.each.HEARD === 0.65 * 0.65 && RP.brier.each.PAGE === 0.93 * 0.93 && RP.brier.each.SAFE === (1 - 0.03) * (1 - 0.03));
const rgf = () => readOf({ node: nodeOf({ ...BASE, gfL: lt(50) }), page: pageOf(nodeOf({ ...BASE, gfL: lt(50) })) }), RGF = rgf();
const ownVerdicts = RP.lines.includes("THE CLAIMS (22.3): HEARD NOT SUPPORTED; SAFE SUPPORTED")
    && RGF.claims.HEARD === "SUPPORTED" && RGF.lines.includes("THE CLAIMS (22.3): HEARD SUPPORTED; SAFE NOT SUPPORTED") && RN.lines.includes("THE CLAIMS (22.3): HEARD NOT WEIGHED; SAFE NOT WEIGHED");
// 2026-12-26: this row was red once on the rig (node 24.15, win32), where the same bytes had passed two days before, and has been green in every run here (node 22; node 24.15, 42 runs, 36 of them with the compiler's or the
// memory's settings moved). Nothing in it is measured or drawn by chance, and the log could not say what it had read. So a red says that now, and what the same sum gives when it is done once more.
const saidOf = (r) => `${r.claims.HEARD}/${r.claims.SAFE}${r.rows ? ", missed " + (Object.keys(r.rows).filter((k) => r.rows[k] !== true).join("+") || "none") : ""}`;
ok(`the claims' line gives each claim its own verdict${ownVerdicts ? "" : ` [IT READ ${[RP, RGF, RN].map(saidOf).join(" | ")}; the second once more: ${saidOf(rgf())}]`}: HEARD NOT SUPPORTED with SAFE SUPPORTED (PAGE missed), HEARD SUPPORTED with SAFE NOT SUPPORTED (50 days with a GF spike)`, ownVerdicts);
const RD = readOf({ page: pageOf(N0, { fast: 759 }) });
ok("D3-SONG missed in the read: its row MISSES and HEARD is NOT SUPPORTED, SAFE still SUPPORTED", RD.rows["D3-SONG"] === false && RD.rows.PAGE === true && RD.claims.HEARD === "NOT SUPPORTED" && RD.claims.SAFE === "SUPPORTED"
    && RD.lines.some((l) => l.startsWith("D3-SONG MISSES: ")));
ok("the claims' rule and the score, from rows alone: HEARD by HEARS, PAGE and D3-SONG; the predicted rows used by neither", SG.claimsOf({ ...R0.rows, "GF-LEFT": false, VPN1: false }).HEARD === "SUPPORTED" && SG.claimsOf({ ...R0.rows, "D3-SONG": false }).HEARD === "NOT SUPPORTED"
    && SG.claimsOf({ ...R0.rows, HEARS: false }).HEARD === "NOT SUPPORTED" && SG.claimsOf({ ...R0.rows, NET: false }).weighed === false && SG.claimsOf({ ...R0.rows, "CHASE-SAME": "yes" }).weighed === false
    && SG.brierOf({ ...R0.rows, VPN1: false }, SG.claimsOf({ ...R0.rows, VPN1: false })).each.VPN1 === 0.15 ** 2);
const L0 = R0.lines;
ok("its lines: the head; each row with HOLDS or MISSES and its count and bound; the claims; the score", L0[0] === "STAGE 12b (brain/FLY_DAY_DEMO_WIP.md section 22, registered at 3ee2b6e0b): the song in the day, through the ear's circuit"
    && L0.some((l) => l.startsWith("NET HOLDS (integrity): the circuit's sha256 ")) && L0.some((l) => l.startsWith("CHASE-SAME HOLDS (integrity): the chases with the song equal stage 10's on 100 of 100"))
    && L0.includes("HEARS HOLDS: days with a spike of the song relay (either side): 100 of 100 (bound 95)") && L0.includes("SAFE HOLDS: days with no spike of either Giant Fiber: 96 of 100 (bound 95)")
    && L0.some((l) => l.startsWith("PAGE HOLDS: the page's days 0 to 19 equal node's on 20 of 20")) && L0.includes("D3-SONG HOLDS: the page's chase ticks with the song, whole: median 1.00 ms (bound 10), p95 1.00 ms (bound 20), max 21.00 ms, over 16000 ticks")
    && L0.includes("GF-LEFT HOLDS: of the 4 days with a GF spike, the left GF spiked first or alone on 4") && L0.some((l) => l.startsWith("GF-FIRST HOLDS: the grid at 0 deg: the left GF spikes at 0.3, 0.5, 0.75, 1, 1.25, 1.5 cm; farthest 1.5 cm; a left relay cell spikes beyond it at no distance"))
    && L0.includes("RIGHT-QUIET HOLDS: days with a spike of the right relay (1 cells): 0") && L0.includes("VPN1 HOLDS: days with a vPN1 spike: 60 (bound 50)") && L0.includes("PC1-QUIET HOLDS: days with no pC1 spike: 97 (bound 95)")
    && L0.includes("DNA02-QUIET HOLDS: days with no DNa02 spike: 99 (bound 95)") && L0.includes("A1-QUIET HOLDS: days with no AMMC-A1 spike: 95 (bound 95)") && L0.includes("THE CLAIMS (22.3): HEARD SUPPORTED; SAFE SUPPORTED")
    && L0.some((l) => l.startsWith("THE BRIER SCORE (22.4) over 14 terms: 0.1388 ")), L0.slice(0, 4).join(" | ").slice(0, 300));
ok("its reported lines: each day's groups with their first spikes, the grid's every case, the tick times, the loudness", L0.includes("REPORTED (22.3; not rows):") && L0.filter((l) => /^ {2}day \d+: relay /.test(l)).length === 100 && L0.filter((l) => /^ {2}grid \d+ \(/.test(l)).length === 64
    && L0.some((l) => l.startsWith("  day 0: relay 2/0 (L t9 0.75 cm -14.3 deg); gf 1/0 (L t10 0.75 cm -14.3 deg);")) && L0.some((l) => l.startsWith("  the page's chase ticks with the song: whole median 1.00 ms, p95 1.00 ms; the song's share median 0.75 ms"))
    && L0.some((l) => /^ {2}the song's loudness over the 100 chases: \d+ of 80000 ticks with s_L or s_R at 1; median s_L /.test(l)));
const RF = readOf({ node: (() => { const x = clone(N0); x.tryout = true; return x; })() }), RG = readOf({ page: (() => { const x = clone(P0); x.days.pop(); return x; })() });
ok("a try-out or a file not whole: nothing is weighed, no row, no score", RF.rows === null && RF.brier === null && RF.claims.HEARD === "NOT WEIGHED" && RF.lines[1] === "THE FILES' CHECKS FAILED: nothing is weighed." && RF.lines.some((l) => l.includes("node: a TRYOUT node file"))
    && RG.rows === null && RG.lines.some((l) => l.startsWith("  page: the days are not 22.2's page days 0 to 19")));
ok("an integrity row missed is said in its line, with what missed", RN.lines.some((l) => l.startsWith("CHASE-SAME MISSES (integrity): the chases with the song equal stage 10's on 99 of 100") && l.includes("day 1 (the score stood)"))
    && readOf({ node: (() => { const x = clone(N0); x.net.cnt[2] = -x.net.cnt[2]; return x; })() }).lines.some((l) => l.startsWith("NET MISSES (integrity)") && l.includes("1 edges are not the file's with 22.2's sign (the first: edge 2)")));
ok("modulesChanged names a module whose file differs from the node run's hash", eq(AGG.modulesChanged({ modules: Object.fromEntries(RUN.MODULES.map((m) => [m, sha("same")])) }, (m) => (m === RUN.MODULES[2] ? "other" : "same")), [RUN.MODULES[2]]));
ok("the reader's main reads the two files named and the circuit, 12a's fetch record and stage 10's files at their fixed paths (in its text)", (() => { const t = read("tools/flyDayStage12bAgg.mjs"); return t.includes("const [nodePath, pagePath] = process.argv.slice(2);")
    && t.includes("circuitText: rd(X.circuit.file), fetchRecord: JSON.parse(rd(X.circuit.fetch).toString(\"utf8\")), modulesNow: modulesChanged(node) });") && t.includes("const s10 = JSON.parse(rd(X.files.stage10Node).toString(\"utf8\"))")
    && !/want:/.test(t.slice(t.indexOf("const isMain"))); })());

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("11. the command: tools/ship/flyDay.mjs --stage 12b (a scripted page; every call a try-out, so no broken kit can start the registered run)");
{
    const ro = (v, f = []) => XF.readOptions({ "--out": "x.json", ...v }, new Set(f));
    ok("stage 12b is a stage; --lead, --size and --hardware are refused (22.2), and --tryout is taken", ro({ "--stage": "12b" }).ok && ro({ "--stage": "12b" }).opts.stage === "12b" && ro({ "--stage": "12b" }).opts.tryout === false
        && !ro({ "--stage": "12b", "--lead": "sky" }).ok && /stage 12b's day is stage 10's/.test(ro({ "--stage": "12b", "--lead": "sky" }).message) && !ro({ "--stage": "12b", "--size": "256" }).ok && /stage 12b renders no cube/.test(ro({ "--stage": "12b", "--size": "256" }).message)
        && !ro({ "--stage": "12b" }, ["--hardware"]).ok && /stage 12b asks for no device/.test(ro({ "--stage": "12b" }, ["--hardware"]).message) && ro({ "--stage": "12b" }, ["--tryout"]).opts.tryout === true && !ro({ "--stage": "12" }).ok && !ro({ "--stage": "12a" }).ok && ro({ "--stage": "10" }).ok);
    const S = XF.PAGE_SCRIPT_12B;
    ok("the page script asks for no device; it fetches the retinotopy, the LC4 circuit and the ear's circuit itself (hashing the ear's), and runs stage 10's BOTH day with the song on six canvases, each day's seeds and lesion as sent, without the page's key",
        !/requestDevice|gfx\/device/.test(S) && S.includes('const CPU = await import("/brain/flyDayCpuDay.mjs"), FP = await import("/brain/flyDayForagePage.mjs"), BP = await import("/brain/flyDayEscapePage.mjs"), SS = await import("/brain/flyDaySongShow.mjs");')
        && S.includes('const kit = await FP.loadKit(), sk = await SS.songKitOf({ url: "/" + a.files.ear });') && S.includes('const both = BP.bothOf({ unitsR: a.units, unitsL: a.unitsL, retino: await getJson("/" + a.files.retinotopy), circuit: await getJson("/" + a.files.circuit) });')
        && S.includes("song = SS.songOf({ model: sk.model, canvas: canvas(480, 280) })") && S.includes("const views = { world: canvas(480, 270), eye: canvas(480, 270), eyeL: canvas(480, 270), gf: canvas(480, 120), gfL: canvas(480, 120) }")
        && S.includes("const k = a.days[i], seeds = a.seeds ? a.seeds[i] : null, lesion = a.lesions ? a.lesions[i] : {};")
        && S.includes('out.push(await CPU.dayOnCpu({ eyes: "both", both, song, units: a.units, weights: a.weights, kit, k, seeds, lesion, middleAt: a.middleAt, ticks: a.ticks, canvases: views, keyCheck: false,')
        && S.includes("return { r: { days: out, readouts, circuit: { path: a.files.ear, sha256: sk.sha256, cells: sk.model.n, edges: sk.model.E } }, browser: { userAgent: navigator.userAgent, cores: navigator.hardwareConcurrency, gpu: !!navigator.gpu } };"));
    const d12 = XF.days12bOf(false), t12 = XF.days12bOf(true);
    ok("the page's days: 22.2's page days 0 to 19 whole, or stage 10's first two try-out days (100 and 101: the chase's try-out lives 0 and 1) whole; a copy each time", eq(d12, { days: range(0, 19), seeds: null, middleAt: 1000, ticks: null })
        && eq(t12.days, [100, 101]) && t12.seeds[0].chase === TRY[0] && t12.seeds[1].chase === TRY[1] && t12.middleAt === 1000 && t12.ticks === null && (() => { d12.days.push(99); t12.seeds[0].chase = 1; return eq(X.pageDays, range(0, 19)) && XF.days12bOf(true).seeds[0].chase === TRY[0]; })());
    let askedP = null, calls = 0;
    const RO = { R: { units: 31, DNp02: 1, DNp11: 2 }, L: { units: 42, DNp02: 3, DNp11: 4 } }, fake = (a) => ({ days: a.days.map((k, i) => ({ k, seeds: a.seeds ? a.seeds[i] : null, eyes: "both" })), readouts: RO, circuit: { path: a.files.ear, sha256: "c".repeat(64), cells: 3, edges: 2 } });
    const UR = Array.from({ length: 57 }, (_, i) => ({ x: i, y: -i, extra: 1 })), UL = Array.from({ length: 58 }, (_, i) => ({ x: -i, y: i, extra: 2 })), WK = new Float32Array([0.5, 0.25]);
    const kitP = (extra = {}) => { let la = 0; return { units: (side) => (side === "R" ? UR : UL), weights: () => ({ "PLASTIC-1": WK }), loadavg: () => [0.5 + la++, 0.4, 0.3], cores: () => 4,
        runPage: async (o) => { askedP = o; calls++; return { ok: true, result: { r: fake(o.args), browser: { userAgent: "UA", cores: 4, gpu: false } }, pageErrors: [] }; }, ...extra }; };
    const t = await XF.runDay12b({ tryout: true, kit: kitP() });
    ok("runDay12b sends the try-out's days, both eyes' units (x and y), PLASTIC draw 1's weights, the three files' paths, the page script, no launch arguments, the hour's time-out", !!askedP && eq(askedP.args.days, [100, 101]) && eq(askedP.args.seeds, XF.days12bOf(true).seeds)
        && askedP.args.middleAt === 1000 && askedP.args.ticks === null && !("lesions" in askedP.args) && eq(askedP.args.units, UR.map((u) => ({ x: u.x, y: u.y }))) && eq(askedP.args.unitsL, UL.map((u) => ({ x: u.x, y: u.y }))) && eq(Array.from(askedP.args.weights), [0.5, 0.25])
        && eq(askedP.args.files, { retinotopy: "vendor/male-cns/giant-fiber-visual-retinotopy.json", circuit: (await import("../../brain/flyDayEscape.mjs")).ESCAPE.files.circuit, ear: CIRCUIT.file }) && askedP.script === S && !("launchArgs" in askedP) && askedP.timeoutMs === XF.DAY_PAGE_TIMEOUT_MS);
    ok("its file: stage 12b's page round, section 22, its registration, a try-out, no device, the browser and the machine, both eyes' units, the middle, no cut, the weights, the read-outs, the circuit as the page hashed it, the days", t.round === "fly-day-stage12b" && t.section === 22
        && eq(t.registration, X.registration) && t.path === "page" && t.tryout === true && t.device === null && t.browser.userAgent === "UA" && eq(t.machine, { cores: 4, load: { before: [0.5, 0.4, 0.3], after: [1.5, 0.4, 0.3] } }) && eq(t.nUnits, { R: 57, L: 58 })
        && t.middleAt === 1000 && t.ticksCut === null && eq(t.weights, [0.5, 0.25]) && eq(t.readouts, RO) && eq(t.circuit, { path: CIRCUIT.file, sha256: "c".repeat(64), cells: 3, edges: 2 }) && eq(t.days, fake({ ...XF.days12bOf(true), files: { ear: CIRCUIT.file } }).days)
        && eq(t.pageErrors, []) && t.skipped === false && t.failed === false);
    const les = [{ gfCut: true }], other = { days: [111], seeds: [TRY.slice(0, 1)], middleAt: 20, ticks: 40 };
    const t2 = await XF.runDay12b({ tryout: true, kit: kitP(), lesions: les, days: other });
    ok("on a try-out, the page gate's lesions and other days are sent as given", eq(askedP.args.lesions, les) && eq(askedP.args.days, [111]) && askedP.args.middleAt === 20 && askedP.args.ticks === 40 && t2.middleAt === 20 && t2.ticksCut === 40);
    calls = 0;
    ok("lesions or other days on the registered run are refused before the page is asked", await athrows(() => XF.runDay12b({ tryout: false, kit: kitP(), lesions: les }), /a try-out's only/) && await athrows(() => XF.runDay12b({ tryout: false, kit: kitP(), days: other }), /a try-out's only/) && calls === 0);
    const srcF = read("tools/ship/flyDay.mjs"), body = srcF.slice(srcF.indexOf("export async function runDay12b"), srcF.indexOf("/** The node re-run of a page run's Giant Fiber"));
    ok("without --tryout it asks for days12bOf(false), the registered page days (read in its text: nothing registered is run here)", body.length > 200 && body.includes("d = days || days12bOf(tryout)") && body.includes("tryout = false") && !body.includes("launchArgs") && body.includes("device: null")
        && srcF.includes(': o.opts.stage === "12b" ? await runDay12b({ tryout: o.opts.tryout, kit: io.kit || {} }) : await runDay({ ...o.opts, kit: io.kit || {} });'));
    ok("a skipped page and a failed page are said, not written", (await XF.runDay12b({ tryout: true, kit: kitP({ runPage: async () => ({ skipped: true, reason: "none" }) }) })).skipped === true
        && (await XF.runDay12b({ tryout: true, kit: kitP({ runPage: async () => ({ ok: false, reason: "bad" }) }) })).failed === true && (await XF.runDay12b({ tryout: true, kit: kitP({ runPage: async () => ({ ok: true, result: {} }) }) })).failed === true);
    const lines = [], wrote = {}, code = await XF.main(["--stage", "12b", "--tryout", "--out", "y.json"], { out: (l) => lines.push(l), err: (l) => lines.push(l), kit: kitP(), writeFile: (p, s) => { wrote[p] = s; } });
    ok("the command writes the file and prints no row", code === 0 && !!wrote["y.json"] && JSON.parse(wrote["y.json"]).round === "fly-day-stage12b"
        && /wrote y\.json: 2 page days with both eyes on the CPU and the song in the chase \(TRYOUT: not the registered run\), stage 12b, no device asked for; no row is printed here \(tools\/flyDayStage12bAgg\.mjs reads it with the node file\)/.test(lines.join("\n")) && !/HOLDS|MISSES|VERDICT/.test(lines.join("\n")));
    const l2 = [], c2 = await XF.main(["--stage", "12b", "--tryout", "--out", "z.json"], { out: (l) => l2.push(l), err: (l) => l2.push(l), kit: kitP({ runPage: async () => ({ skipped: true, reason: "no chromium" }) }), writeFile: () => { throw new Error("no write"); } });
    ok("no browser: exit 3, said as no browser page (stage 12b asks for no device)", c2 === 3 && /no browser page here \(stage 12b asks for no device\): no chromium/.test(l2.join("\n")) && !/WebGPU/.test(l2.join("\n")));
    const l3 = [], c3 = await XF.main(["--stage", "12b", "--tryout", "--hardware", "--out", "z.json"], { out: (l) => l3.push(l), err: (l) => l3.push(l), kit: kitP(), writeFile: () => { throw new Error("no write"); } });   // never written, refused or not
    const l4 = [], c4 = await XF.main(["--stage", "12b", "--tryout", "--out", "w.json"], { out: (l) => l4.push(l), err: (l) => l4.push(l), kit: kitP(), writeFile: () => { throw new Error("disk full"); } });
    ok("--hardware refused (exit 2); a file that cannot be written: exit 1, said", c3 === 2 && /asks for no device/.test(l3.join("\n")) && c4 === 1 && /could not write --out w\.json: disk full/.test(l4.join("\n")));
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("12. fly-day.html's song (its text; the page itself is tools/ship/flyDayRun-selfcheck.mjs's 2l)");
{
    const html = read("fly-day.html"), script = html.slice(html.indexOf('<script type="module">'));
    ok("the song's two switches, on by default: the chase act's and the day's", html.includes('<label><input id="chaseSong" type="checkbox" checked style="width:auto"> the passer sings (stage 12b)</label>\n  </span>')
        && html.includes('<label><input id="daySong" type="checkbox" checked style="width:auto"> the passer sings in the chase (stage 12b)</label>\n  </span>'));
    ok("the ear's panel (480 by 280) after the left Giant Fiber's, hidden until the song plays; a Listen button; the song's words and the hearing line", html.includes('<canvas id="gfL" width="480" height="120" style="display:none"></canvas>\n    <h2 id="h-ear" style="display:none">The ear (stage 12b): the antennae\'s drives, the JO cells by side, and the ear\'s circuit</h2>\n    <canvas id="ear" width="480" height="280" style="display:none"></canvas>')
        && html.includes('<button id="listen" disabled style="display:none">Listen</button>') && html.includes('<p id="songStrip" style="display:none"></p>') && html.includes("The ear's Giant\n       Fiber is drawn and not wired: it starts no takeoff, and nothing the ear does moves the fly.")
        && script.includes('el("songStrip").textContent = "The hearing (stage 12b): " + SG.SONG.strip;'));
    const words = html.slice(html.indexOf('<p id="songText"'), html.indexOf('<p id="songStrip"'));
    ok("the song's words give 22.2's axes: the left antenna strongest along 45 degrees to the right of straight ahead, the right along 45 degrees to the left (not to its own side)",
        words.includes("the left\n       one strongest along an axis 45 degrees to the right of straight ahead and the right one along 45 degrees to the left, louder as the passer nears;") && !/own side/.test(words));
    ok("the modules: the song and its show", script.includes('import * as SG from "/brain/flyDaySong.mjs";') && script.includes('import * as SS from "/brain/flyDaySongShow.mjs";'));
    ok("the panel, the words, the strip and Listen shown in the chase act and the day act while their switch is on", script.includes('const sing = (a === "chase" && el("chaseSong").checked) || (a === "day" && el("daySong").checked);')
        && script.includes('for (const id of ["h-ear", "ear", "songText", "songStrip", "listen"]) el(id).style.display = sing ? "" : "none";') && script.includes('el("chaseSong").onchange = showAct; el("daySong").onchange = showAct; el("listen").onclick = listen;'));
    ok("the song: the ear's circuit fetched once, a song drawn on the ear's canvas for each play", script.includes("if (!songKit) songKit = await SS.songKitOf();") && script.includes('return SS.songOf({ model: songKit.model, canvas: el("ear") });'));
    ok("the chase act plays with the song when its switch is on, and as before when it is off", script.includes('const song = el("chaseSong").checked ? await songOfPage() : null;')
        && script.includes("const r = song ? await P4.chaseActOnPage({ wiring, delay, lives: [seed], canvases, pace, every: pace ? 1 : 10, stop: () => stopped, song })\n    : await P4.chaseActOnPage({ wiring, delay, lives: [seed], canvases, pace, every: pace ? 1 : 10, stop: () => stopped }), x = r.lives[0];")
        && script.includes("  stats.textContent += heard(x);   // stopped early too: the song heard so far\n"));
    ok("the day plays with the song when its switch is on: with both eyes, on the CPU and on the card", script.includes('const song = el("daySong").checked ? await songOfPage() : null;') && script.includes('eyes: "both", both, song, onAct: (act) =>')
        && script.includes('const rs = onCpu ? await CD.dayOnCpu({ units, weights: weights["PLASTIC-1"], kit, k, lesion, canvases, pace, stop: () => stopped, picture: true, keyCheck: false, onAct, song })')
        && script.includes(': await PW.dayOnCard({ device, units, weights: weights["PLASTIC-1"], kit, k, lesion, canvases, pace, check: false, picture: true, stop: () => stopped, onAct, song });') && script.includes("daySummary(rb) + heard(rb.chase);") && script.includes("daySummary(rs) + heard(rs.chase);"));
    ok("Listen plays the last chase's samples and stops them", script.includes("playing = SS.playSound(sound);") && script.includes("if (x && x.audio) { sound = x.audio;") && script.includes('if (playing) { try { playing.stop(); }'));
}

finish();
