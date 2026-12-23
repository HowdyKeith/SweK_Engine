// WebGLEngine/tools/ship/flyDayEscape-selfcheck.mjs -- UNNUMBERED. The PURE gate of A Day in the Life, stage 10 (brain/FLY_DAY_DEMO_WIP.md section 18): brain/flyDayEscape.mjs (the constants, the day's
// side and path, stage 7's read-out copied, the call, the jump, runThreat3, the day's two-eyed threat, the rows), the two-eyed record and day in brain/flyDayWhole.mjs and brain/flyDayCpuDay.mjs
// (dayOnCpu's eyes option, run in node), the node runner tools/flyDayEscapeRun.mjs (its pure parts, and its try-out end to end with its workers) and the reader tools/flyDayStage10Agg.mjs (scripted
// files: every row, every branch of the verdict, the files' checks, the Brier score, the reported lines; and the runner's try-out file); the command tools/ship/flyDay.mjs --stage 10 on a scripted page,
// and fly-day.html's stage-10 text (sections 6b and 6c; the page itself is tools/ship/flyDayRun-selfcheck.mjs's 1l and 2k).
// EVERY FLIGHT FLOWN HERE IS A TRY-OUT: LOOM seeds 21 and 22 (18.2), in stage 4b's try-out lives. Sections 1 to 7 fly nothing, and if any of their checks fails the gate stops before section 8, so a change
// that turned the try-out into registered flights (the try-out's seeds, the days, the jobs) stops here unflown. The runner is spawned only as --tryout (its refusals are argsOf's, checked in section 7).
// SABOTAGE LOG: tools/flyDayEscapeSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as E from "../../brain/flyDayEscape.mjs";
import * as EP from "../../brain/flyDayEscapePage.mjs";
import * as BI from "../../brain/flyDayBinocular.mjs";
import * as DIR from "../../brain/flyDayDirection.mjs";
import * as D from "../../brain/flyDay.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as CD from "../../brain/flyDayCpuDay.mjs";
import * as Wh from "../../brain/flyDayWhole.mjs";
import * as RUN from "../flyDayEscapeRun.mjs";
import * as RUN8 from "../flyDayCpuDayRun.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";
import { createFastModel } from "../../brain/flyModelFast.mjs";
import { cardRows as card3Rows } from "../flyDayStage3Agg.mjs";
import { cardNear as card4Near } from "../flyDayStage4aAgg.mjs";
import { orientDiffs } from "../flyDayStage8Agg.mjs";
import * as AG from "../flyDayStage10Agg.mjs";
import { TRYOUT as TRY4B } from "../flyDayWholeRun.mjs";
import { committedWeights } from "../flyDayOrientRun.mjs";
import { committedKit } from "../flyDayForageRun.mjs";
import { loadUnits } from "./flyEyeLattice.mjs";
import * as XF from "./flyDay.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let n = 0, fails = 0, finished = false;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("unhandledRejection", (e) => { console.log(`  FAIL  the gate ended in an unhandled rejection   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}`);
const say = (s) => console.log(`  ....  ${s}`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const throws = (fn, re) => { try { fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const athrows = async (fn, re) => { try { await fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const bitEq = (a, b) => !!a && !!b && a.length === b.length && Array.from(a).every((x, i) => Object.is(x, b[i]));
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const clone = (x) => JSON.parse(JSON.stringify(x));
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");
const finish = () => { finished = true; console.log(`\n${n - fails}/${n} checks pass`); if (fails) console.log(`${fails} FAILED`); process.exit(fails ? 1 : 0); };
const X = E.ESCAPE, STEP = D.DAY_THREAT.step, LEAD = D.DAY_THREAT.leadFrames;
const lcg = (seed) => { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
const retino = JSON.parse(read(X.files.retinotopy)), circuit = JSON.parse(read(X.files.circuit));

sec("1. the constants (18.2 to 18.4) and the note's section 18");
{
    ok("the registration: section 18 of the note, committed at 84fdf0ec3, rows ACTS-SAME, THREAT-SAME, CALL-R, CALL-L, ESCAPE, PAGE, D3-BOTH",
        eq(E.REGISTRATION, { note: "brain/FLY_DAY_DEMO_WIP.md", section: 18, registeredAt: "84fdf0ec3", rows: ["ACTS-SAME", "THREAT-SAME", "CALL-R", "CALL-L", "ESCAPE", "PAGE", "D3-BOTH"] }) && X.note === "brain/FLY_DAY_DEMO_WIP.md");
    ok("the integrity rows ACTS-SAME and THREAT-SAME; the verdict's five", eq(X.integrity, ["ACTS-SAME", "THREAT-SAME"]) && eq(X.verdictRows, ["CALL-R", "CALL-L", "ESCAPE", "PAGE", "D3-BOTH"]));
    ok("the day's LOOM: PLAIN, the sky lead, the takeoff on; the sides R and L, in blocks of 10 days", X.arm === "plain" && X.kind === "loom" && X.lead === "sky" && X.takeoff === true && eq(X.sides, ["R", "L"]) && X.block === 10);
    ok("the seeds and days: the day's LOOMs 11 to 20 (stage 8's), node's 100 days with 0 to 9 in full, the page's 0 to 19, the try-outs 21 and 22",
        eq(X.daySeeds, range(11, 20)) && eq(X.daySeeds, CD.CPU_DAY.threat.seeds) && X.nodeDays === 100 && eq(X.fullDays, range(0, 9)) && eq(X.pageDays, range(0, 19)) && eq(X.tryoutSeeds, [21, 22]));
    ok("the calls, CALL's bound (9 of 10), the two jumps; the jump's speed and climb are takeoffVelocity's (60 cm/s, 30 degrees)", eq(X.calls, ["BACKWARD", "FORWARD", "NONE"]) && X.callMin === 9 && eq(X.jumps, ["circuit", "true"])
        && eq(X.jump, { speed: 60, climbDeg: 30 }) && X.jump.speed === D.DAY_THREAT.takeoff.speed && X.jump.climbDeg === D.DAY_THREAT.takeoff.climbDeg);
    ok("D3-BOTH's bounds are 16.3's (median 16.7 ms, p95 33 ms)", eq(X.bounds, { frameMedian: 16.7, frameP95: 33 }) && X.bounds.frameMedian === CD.CPU_DAY.bounds.frameMedian && X.bounds.frameP95 === CD.CPU_DAY.bounds.frameP95);
    ok("the files: the two runs, stage 8's node file, the retinotopy and the LC4 direction circuit", eq(X.files, { node: "brain/flyDay-stage10.node.json", page: "brain/flyDay-stage10-page.json", stage8: "brain/flyDay-stage8.node.json",
        retinotopy: "vendor/male-cns/giant-fiber-visual-retinotopy.json", circuit: "vendor/male-cns/lc4-direction-circuit.json" }));
    ok("the strip says the direction is the read-out's call through stand-in units, and that the jump has no sideways part, as no lateral DN is modelled: word for word (made exact after the sweep: 18.7)",
        /the call of LC4's synapses onto DNp02 \(backward\) and DNp11 \(forward\)/.test(X.strip) && /stand-in units/.test(X.strip) && /no sideways part/.test(X.strip)
        && X.strip === "The jump's fore-aft direction is the call of LC4's synapses onto DNp02 (backward) and DNp11 (forward), read through stand-in units on the side whose Giant Fiber fired (stages 7 and 10); the jump has no sideways part, as no lateral DN is modelled.");
    const NOTE = read(X.note), i18 = NOTE.indexOf("## 18. STAGE 10 REGISTRATION"), S18 = i18 >= 0 ? NOTE.slice(i18, NOTE.indexOf("### 18.6", i18)) : "";
    const f4 = S18.slice(S18.indexOf("### 18.4"), S18.indexOf("### 18.5")), table = Object.fromEntries([...f4.matchAll(/^\| ([A-Z0-9-]+) \| (\d+)% \|/gm)].map((m) => [m[1], Number(m[2]) / 100]));
    ok("the note's 18.4 table is ESCAPE's forecasts", eq(table, X.forecasts) && Object.keys(table).length === 8, JSON.stringify(table));
    ok("the note's 18.2: the side by the day's tens, the jump's three velocities, both fibers cut by gfCut", S18.includes("**on the right when ⌊k/10⌋ is even, and mirrored to the left when it is odd**")
        && S18.includes("(−51.96, 30, 0), (+51.96, 30, 0) and (0, 60, 0) cm/s") && S18.includes("the Giant Fibers' output cut (`gfCut`) cuts both") && S18.includes("BACKWARD if D02 > D11, FORWARD if D11 > D02, NONE if they are equal."));
    ok("the note's 18.3: the seven rows and their rules", ["| **ACTS-SAME** (integrity) |", "| **THREAT-SAME** (integrity) |", "| **CALL-R** |", "| **CALL-L** |", "| **ESCAPE** |", "| **PAGE** |", "| **D3-BOTH** |"].every((r) => S18.includes(r))
        && S18.includes("| BACKWARD on at least 9 |") && S18.includes("| Holds on 20 of 20 |") && S18.includes("Median ≤ 16.7 ms and p95 ≤ 33 ms (16.3's bounds)") && S18.includes("Equal on 100 of 100; or nothing is weighed"));
    const importsOf = (rel) => [...read(rel).matchAll(/^import .* from "([^"]+)";$/gm)].map((m) => m[1]);
    ok("brain/flyDayEscape.mjs and brain/flyDayEscapePage.mjs import no node module (the page loads them)", ["brain/flyDayEscape.mjs", "brain/flyDayEscapePage.mjs"].every((rel) => importsOf(rel).length > 0 && importsOf(rel).every((m) => m.startsWith("./"))));
    ok("flyDayCpuDay and flyDayWhole import neither (no cycle: the BOTH act is handed to dayOnCpu)", !/flyDayEscape/.test(read("brain/flyDayCpuDay.mjs").split("\n").filter((l) => l.startsWith("import")).join("\n"))
        && !/flyDayEscape/.test(read("brain/flyDayWhole.mjs").split("\n").filter((l) => l.startsWith("import")).join("\n")));
}

sec("2. the day's side and its path");
{
    ok("daySide: days 0 to 9 on the right, 10 to 19 on the left, 20 to 29 on the right, ... 99 on the left; 100 and 101 right, 110 and 111 left (the try-outs)",
        range(0, 9).every((k) => E.daySide(k) === "R") && range(10, 19).every((k) => E.daySide(k) === "L") && range(20, 29).every((k) => E.daySide(k) === "R") && E.daySide(99) === "L"
        && E.daySide(100) === "R" && E.daySide(101) === "R" && E.daySide(110) === "L" && E.daySide(111) === "L");
    ok("daySide refuses a day that is not a whole number from 0", [-1, 1.5, "3", null, NaN].every((k) => throws(() => E.daySide(k), /whole number/)));
    const per = {}; for (let k = 0; k < 100; k++) { const key = `${E.daySide(k)}/${Wh.daySeeds(k).threat}`; per[key] = (per[key] || 0) + 1; }
    ok("over the 100 days: 50 a side, each seed on 5 days a side (18.2)", Object.keys(per).length === 20 && Object.values(per).every((c) => c === 5) && X.daySeeds.every((s) => per[`R/${s}`] === 5 && per[`L/${s}`] === 5));
    const r = E.pathFor("R", 21), l = E.pathFor("L", 21), d = BI.pathOf("DAY", "loom", 21), lf = BI.pathOf("LEFT", "loom", 21), one = D.threatPath(D.threatSpec("loom", 21), V.makePose(), "sky");
    ok("the right path is stage 9's DAY path, and the one-eyed day's (flyDay.threatPath with the sky lead)", eq(r, d) && eq(r.rows, one.rows) && eq(r.centres, one.centres) && r.leadFrames === one.leadFrames && r.leadFrames === LEAD);
    ok("the left path is stage 9's LEFT path: every azimuth negated, the same rows otherwise, as many frames", eq(l, lf) && l.rows.length === r.rows.length && l.rows.every((row, i) => row.az === -r.rows[i].az && row.dist === r.rows[i].dist && row.theta === r.rows[i].theta));
    ok("pathFor refuses another side", throws(() => E.pathFor("X", 21), /R or L/));
}

sec("3. the read-out: stage 7's arithmetic copied (each copy held to brain/flyDayDirection.mjs's own, bit for bit, on both sides)");
{
    const rnd = lcg(7), cs = [{ x0: 0, y0: 0 }, { x0: 12.5, y0: -3.25 }], ps = Array.from({ length: 8 }, () => ({ x: 40 * rnd() - 20, y: 40 * rnd() - 20 }));
    ok("placeAbout equals stage 7's on 16 places", cs.every((c) => ps.every((p) => eq(E.placeAbout(c, p), DIR.placeAbout(c, p)))));
    const uR = E.lc4Units(retino, { side: "R" }), uL = E.lc4Units(retino, { side: "L" });
    ok("lc4Units on the right and on the left equal stage 7's on each side", eq(uR, DIR.lc4Units(retino, { side: "R" })) && eq(uL, DIR.lc4Units(retino, { side: "L" })));
    ok("the right's 31 LC4 units and the left's 42 inside their frames (18.1)", uR.units.length === 31 && uL.units.length === 42 && [uR, uL].every((u) => u.units.every((x) => x.x >= 0 && x.x <= 199 && x.y >= 0 && x.y <= 149)), `${uR.units.length} / ${uL.units.length}`);
    ok("lc4Units refuses no side and another side (stage 7's took the right by default)", throws(() => E.lc4Units(retino, {}), /R or L/) && throws(() => E.lc4Units(retino, { side: "X" }), /R or L/));
    const W1 = 201, size = W1 * 151, tab = () => ({ Ih: Float64Array.from({ length: size }, () => 10 * rnd() - 5), Iv: Float64Array.from({ length: size }, () => 10 * rnd() - 5) });
    const t1 = tab(), t2 = tab(), lR = E.createLc4Layer({ units: uR.units }), lL = E.createLc4Layer({ units: uL.units });
    ok("createLc4Layer's read equals stage 7's on two random tables, on both sides' units", [t1, t2].every((t) => bitEq(lR.read(t), DIR.createLc4Layer({ units: uR.units }).read(t)) && bitEq(lL.read(t), DIR.createLc4Layer({ units: uL.units }).read(t))));
    ok("the layer refuses tables of another size and an empty unit list", throws(() => lR.read({ Ih: new Float64Array(10), Iv: new Float64Array(10) }), /tables/) && throws(() => E.createLc4Layer({ units: [] }), /units/));
    const ids = { R: uR.units.map((u) => u.bodyId), L: uL.units.map((u) => u.bodyId) }, sum = (w) => Array.from(w).reduce((a, b) => a + b, 0);
    // the real circuit has no LC4 synapse onto the other side's DNp02 or DNp11 (0 of each, by code), so the side's filter is held on a scripted one (added after the sweep: 18.7)
    const C2 = { neurons: [{ type: "DNp02", somaSide: "R", bodyId: 1 }, { type: "DNp02", somaSide: "L", bodyId: 2 }], edges: [[10, 1, 3], [10, 2, 5]] };
    ok("weightsOf counts only the side's own DN: one scripted LC4 onto both sides' DNp02 weighs 3 on the right and 5 on the left", eq(Array.from(E.weightsOf(C2, [10], "DNp02", { side: "R" })), [3])
        && eq(Array.from(E.weightsOf(C2, [10], "DNp02", { side: "L" })), [5]));
    ok("weightsOf equals stage 7's for DNp02 and DNp11 on each side", ["R", "L"].every((s) => ["DNp02", "DNp11", "DNp01", "DNp04"].every((t) => bitEq(E.weightsOf(circuit, ids[s], t, { side: s }), DIR.weightsOf(circuit, ids[s], t, { side: s })))));
    ok("the weights' sums are 18.1's: the right 1,159 onto DNp02 and 826 onto DNp11; the left 1,395 and 1,054", sum(E.weightsOf(circuit, ids.R, "DNp02", { side: "R" })) === 1159 && sum(E.weightsOf(circuit, ids.R, "DNp11", { side: "R" })) === 826
        && sum(E.weightsOf(circuit, ids.L, "DNp02", { side: "L" })) === 1395 && sum(E.weightsOf(circuit, ids.L, "DNp11", { side: "L" })) === 1054);
    ok("weightsOf refuses no side, and bodies that repeat", throws(() => E.weightsOf(circuit, ids.R, "DNp02", {}), /R or L/) && throws(() => E.weightsOf(circuit, [ids.R[0], ids.R[0]], "DNp02", { side: "R" }), /distinct/));
    const acts = Array.from({ length: 30 }, () => Array.from({ length: 31 }, () => (rnd() < 0.3 ? 0 : 3 * rnd()))), w = E.weightsOf(circuit, ids.R, "DNp02", { side: "R" });
    ok("driveOf equals stage 7's on random windows, and is null as stage 7's on an empty window or weights that sum to 0", [[0, 29], [5, 17], [12, 12], [20, 3]].every(([a, b]) => Object.is(E.driveOf(acts, w, a, b), DIR.driveOf(acts, w, a, b)))
        && E.driveOf(acts, w, 20, 3) === null && E.driveOf(acts, new Float64Array(31), 0, 5) === null && Object.is(DIR.driveOf(acts, new Float64Array(31), 0, 5), null));
    ok("driveOf refuses a window off the flight and a frame of another length", throws(() => E.driveOf(acts, w, 0, 30), /frames/) && throws(() => E.driveOf([...acts.slice(0, 2), [1, 2]], w, 0, 2), /units/));
    const ro = E.readoutOf("L", retino, circuit);
    ok("readoutOf: the side's units, its layer and its weights onto that side's DNp02 and DNp11", ro.side === "L" && eq(ro.units, uL.units) && ro.layer.n === 42 && bitEq(ro.weights.DNp02, E.weightsOf(circuit, ids.L, "DNp02", { side: "L" }))
        && bitEq(ro.weights.DNp11, E.weightsOf(circuit, ids.L, "DNp11", { side: "L" })) && throws(() => E.readoutOf("X", retino, circuit), /R or L/));
}

sec("4. the call and the jump");
{
    const by = (r02, r11, l02, l11) => ({ R: { DNp02: r02, DNp11: r11 }, L: { DNp02: l02, DNp11: l11 } });
    ok("the call over the sides that spiked: BACKWARD if D02 > D11, FORWARD if D11 > D02, NONE if equal; a side that did not spike is not counted",
        E.callOfSides(by(2, 1, 0, 9), ["R"]) === "BACKWARD" && E.callOfSides(by(1, 2, 9, 0), ["R"]) === "FORWARD" && E.callOfSides(by(1.5, 1.5, 9, 0), ["R"]) === "NONE" && E.callOfSides(by(0, 9, 2, 1), ["L"]) === "BACKWARD");
    ok("with both sides spiked, their drives are summed (1 + 3 = 4 against 2 + 1 = 3: BACKWARD; 1 + 1 against 2 + 1: FORWARD)", E.callOfSides(by(1, 2, 3, 1), ["R", "L"]) === "BACKWARD" && E.callOfSides(by(1, 2, 1, 1), ["R", "L"]) === "FORWARD");
    ok("as stage 7's callOf: NONE when a spiked side's drive is null; NONE with no side", E.callOfSides(by(null, 1, 5, 1), ["R", "L"]) === "NONE" && E.callOfSides(by(2, null, 0, 0), ["R"]) === "NONE" && E.callOfSides(by(2, 1, 0, 0), []) === "NONE"
        && E.callOfSides(by(2, 1, null, null), ["R"]) === "BACKWARD");
    const rnd = lcg(11), pairs = Array.from({ length: 60 }, (_, i) => (i % 10 === 0 ? [null, rnd()] : i % 10 === 1 ? [0.5, 0.5] : [rnd(), rnd()]));
    ok("on one side, the call is stage 7's callOf on 60 pairs (nulls and ties among them)", pairs.every(([a, b]) => E.callOfSides(by(a, b, 0, 0), ["R"]) === DIR.callOf(a, b)));
    const J0 = (call) => E.jumpOf(call), near3 = (a, b) => a.length === 3 && a.every((x, i) => Math.abs(x - b[i]) < 1e-9);
    ok("the jump: BACKWARD (-51.96, 30, 0), FORWARD (+51.96, 30, 0), NONE (0, 60, 0) cm/s, as 18.2 writes them", near3(J0("BACKWARD"), [-51.96152422706632, 30, 0]) && near3(J0("FORWARD"), [51.96152422706632, 30, 0])
        && eq(J0("NONE"), [0, 60, 0]), JSON.stringify(["BACKWARD", "FORWARD", "NONE"].map(J0)));
    ok("its speed is 60 cm/s and it has no sideways part (z exactly 0)", ["BACKWARD", "FORWARD", "NONE"].every((k) => Math.abs(Math.hypot(...J0(k)) - 60) < 1e-12 && Object.is(Math.abs(J0(k)[2]), 0)));
    ok("along the pose's own axis: the same at a moved eye (makePose keeps +x forward); takeoffVelocity's climb", eq(E.jumpOf("BACKWARD", V.makePose({ eye: [3, 4, -2] })), J0("BACKWARD"))
        && Math.abs(Math.atan2(J0("FORWARD")[1], J0("FORWARD")[0]) * 180 / Math.PI - 30) < 1e-12);
    ok("jumpOf refuses another call", throws(() => E.jumpOf("UP"), /BACKWARD, FORWARD or NONE/));
}

sec("5. the two-eyed record (brain/flyDayWhole.mjs) and the day's eyes option (brain/flyDayCpuDay.mjs)");
{
    const call = { call: "BACKWARD", from: 1, to: 2, by: { R: { DNp02: 2, DNp11: 1 }, L: { DNp02: 0, DNp11: 0 } } };
    const t = { eyes: "both", seed: 21, side: "R", takeoff: true, frames: 3, call, nAct: "kept out", sides: [{ label: "R", active: ["000", "010", "011"], spikeFrames: [2], nAct: [0, 1, 2] }, { label: "L", active: ["0000", "0000", "1000"], spikeFrames: [], changed: [0, 0, 9] }] };
    ok("threatOk2 takes the two-eyed record of the LOOM at its seed on its side", Wh.threatOk2(t, 21, true, "R"));
    const bad = [["eyes", (x) => { x.eyes = "one"; }], ["seed", (x) => { x.seed = 22; }], ["side", (x) => { x.side = "L"; }], ["frames", (x) => { x.frames = 4; }], ["no sides", (x) => { x.sides = [x.sides[0]]; }],
        ["sides swapped", (x) => { x.sides.reverse(); }], ["a frame of another length", (x) => { x.sides[0].active[1] = "0100"; }], ["not 0 or 1", (x) => { x.sides[1].active[0] = "0020"; }],
        ["spike frames out of order", (x) => { x.sides[0].spikeFrames = [2, 1]; }], ["a spike frame twice", (x) => { x.sides[0].spikeFrames = [2, 2]; }], ["a spike frame off the flight", (x) => { x.sides[0].spikeFrames = [3]; }],
        ["another call", (x) => { x.call.call = "UP"; }], ["a missing frame", (x) => { x.sides[1].active.pop(); }]];
    ok("threatOk2 refuses each broken part: " + bad.map((b) => b[0]).join(", "), bad.every(([, f]) => { const x = clone(t); f(x); return !Wh.threatOk2(x, 21, true, "R"); }));
    ok("threatOk2 refuses a takeoff cut with a call, another seed or side asked, and a side that is not R or L", !Wh.threatOk2(t, 21, false, "R") && !Wh.threatOk2({ ...clone(t), takeoff: false }, 21, false, "R") && !Wh.threatOk2(t, 22, true, "R") && !Wh.threatOk2(t, 21, true, "L") && !Wh.threatOk2({ ...t, side: "X" }, 21, true, "X")
        && Wh.threatOk2({ ...clone(t), takeoff: false, call: null }, 21, false, "R"));
    const kept = Wh.twoEyedRecordOf(t);
    ok("the day's record keeps the side, frames and call (a copy) and each side's units and spike frames, nothing else", eq(kept, { eyes: "both", side: "R", frames: 3, call, sides: [{ label: "R", active: t.sides[0].active, spikeFrames: [2] }, { label: "L", active: t.sides[1].active, spikeFrames: [] }] })
        && kept.call !== call && kept.sides[0].active !== t.sides[0].active);
    const A = Wh.activityOf({ threat: kept }, "threat"), rows = range(0, 2).map((k) => Array.from(A.at(k)));
    ok("the portrait's threat ring on a two-eyed record: the right's units and its fiber, then the left's units and its fiber", A.n === 3 + 1 + 4 + 1 && A.T === 3
        && eq(rows, [[0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 0, 0, 0, 0]]));
    const one = Wh.activityOf({ threat: { frames: 2, active: ["01", "11"], spikeFrames: [1] } }, "threat");
    ok("the one-eyed record's ring is as before: its units, then the fiber", one.n === 3 && eq(Array.from(one.at(0)), [0, 1, 0]) && eq(Array.from(one.at(1)), [1, 1, 1]));
    const weights = committedWeights().weights[Wh.DAY_WHOLE.orient.fly], kit = committedKit().kit, seeds = { ...TRY4B.days[0] }, t21 = { ...clone(t), seed: seeds.threat };
    ok("dayInNode refuses a two-eyed threat of another seed, on another side, with the takeoff cut against its record, or with a one-eyed threat beside it (before any act runs)",
        throws(() => Wh.dayInNode(100, { weights, kit, seeds, threat2: { ...t21, seed: 22 }, threatSide: "R" }), /two-eyed threat is not its LOOM/)
        && throws(() => Wh.dayInNode(100, { weights, kit, seeds, threat2: t21, threatSide: "L" }), /two-eyed threat is not its LOOM/)
        && throws(() => Wh.dayInNode(100, { weights, kit, seeds, threat2: t21, threatSide: "R", lesion: { gfCut: true } }), /two-eyed threat is not its LOOM/)
        && throws(() => Wh.dayInNode(100, { weights, kit, seeds, threat2: t21, threatSide: "R", threat: { seed: 21, takeoff: true, frames: 1, active: ["0"], spikeFrames: [] } }), /or a one-eyed threat came with it/));
    // no caller reads the threat dayInNode hands back (the runner keeps the record's and its own flight's), so this checks the day's own contract (added after the sweep: 18.7)
    const dn = Wh.dayInNode(100, { weights, kit, seeds, threat2: t21, threatSide: "R", record: true });
    ok("dayInNode hands back the two-eyed threat it was given; the day's record keeps twoEyedRecordOf's, and its clock's threat is the record's frames (added after the sweep: 18.7)", dn.threat2 === t21 && !("threat" in dn) && eq(dn.record.threat, Wh.twoEyedRecordOf(t21))
        && dn.clock[2].act === "threat" && dn.clock[2].ticks === t21.frames);
    const units = loadUnits("R").map((u) => ({ x: u.x, y: u.y }));
    ok("dayOnCpu's eyes: one or both only; both needs the BOTH act, and the act goes with both only (before any act runs)",
        await athrows(() => CD.dayOnCpu({ units, weights, kit, eyes: "two" }), /eyes two -- one or both/) && await athrows(() => CD.dayOnCpu({ units, weights, kit, eyes: "both" }), /bothOf's act/)
        && await athrows(() => CD.dayOnCpu({ units, weights, kit, both: { act: async () => null } }), /bothOf's act/) && await athrows(() => CD.dayOnCpu({ units, weights, kit, eyes: "both", both: {} }), /bothOf's act/));
    const src = read("brain/flyDayCpuDay.mjs");
    ok("dayOnCpu's BOTH branch: the act on the day's seed with the takeoff as the lesion leaves it, its record checked by threatOk2, the day's record twoEyedRecordOf's, the clock its frames",
        src.includes("t2 = await both.act({ k, seed: s.threat, takeoff: !les.gfCut, canvases, now, pace, yieldEach });") && src.includes("if (!Wh.threatOk2(t2.record, s.threat, !les.gfCut, t2.record.side)) throw")
        && src.includes("rec.threat = Wh.twoEyedRecordOf(t2.record);") && src.includes('clock.push(Wh.spanOf("threat", at, t2.record.frames)); at += t2.record.frames;') && src.includes('if (eyes === "both") out.eyes = "both";'));
    ok("bothOf refuses missing units, retinotopy or circuit, in its own words (made exact after the sweep: 18.7)", throws(() => EP.bothOf({ unitsR: units, unitsL: [], retino, circuit }), /^flyDayEscapePage\.bothOf: unitsR and unitsL/)
        && throws(() => EP.bothOf({ unitsR: units, unitsL: units, retino: {}, circuit }), /^flyDayEscapePage\.bothOf: retino/) && throws(() => EP.bothOf({ unitsR: units, unitsL: units, retino, circuit: {} }), /^flyDayEscapePage\.bothOf: circuit/)
        && throws(() => EP.bothOf({ unitsR: units, unitsL: units, retino, circuit: { neurons: circuit.neurons } }), /^flyDayEscapePage\.bothOf: circuit/));
    ok("callWords: the call, the summed drives of the eyes that saw it, and which eyes", EP.callWords({ call: "BACKWARD", by: { R: { DNp02: 4.14, DNp11: 2.91 }, L: { DNp02: 0, DNp11: 0 } } }) === "BACKWARD: DNp02 4.1 > DNp11 2.9 (the right eye)"
        && EP.callWords({ call: "FORWARD", by: { R: { DNp02: 1, DNp11: 2 }, L: { DNp02: 1, DNp11: 3 } } }) === "FORWARD: DNp02 2.0 < DNp11 5.0 (the right eye and the left eye)" && EP.callWords(null) === "");
}

sec("6. the rows' helpers (18.3) on constructed flights");
{
    const side = (label, nAct, spikes, first) => ({ label, nAct, spikes, firstSpikeFrame: first });
    const fl = (o = {}) => ({ side: "R", seed: 11, jump: "circuit", frames: 6, takeoffFrame: 3, takeoffBy: ["R"], d4: { held: true, frame: 4 }, call: { call: "BACKWARD" },
        sides: [side("R", [0, 0, 1, 3, 5, 6], [0.0305, 0.055], 3), side("L", [0, 0, 0, 0, 0, 1], [0.0555], 5)], ...o });
    const a = fl(), b = fl({ jump: "true", call: null });
    ok("sameUntilTakeoff: equal flights hold", eq(E.sameUntilTakeoff(a, b), { held: true, nAct: true, spikes: true, first: true, takeoff: true, firstWhole: true }));
    const after = fl({ jump: "true", sides: [side("R", [0, 0, 1, 3, 9, 9], [0.0305, 0.0405], 3), side("L", [0, 0, 0, 0, 2, 2], [0.0455], 4)] });
    const s1 = E.sameUntilTakeoff(a, after);
    ok("differences after the takeoff frame are not compared (N_act, spikes, a first spike after it); the whole first-spike frames are reported apart", s1.held && s1.nAct && s1.spikes && s1.first && s1.firstWhole === false);
    const before = fl({ jump: "true", sides: [side("R", [0, 1, 1, 3, 5, 6], [0.0305, 0.055], 3), side("L", [0, 0, 0, 0, 0, 1], [0.0555], 5)] });
    const spk = fl({ jump: "true", sides: [side("R", [0, 0, 1, 3, 5, 6], [0.0295, 0.055], 3), side("L", [0, 0, 0, 0, 0, 1], [0.0555], 5)] });
    const fir = fl({ jump: "true", sides: [side("R", [0, 0, 1, 3, 5, 6], [0.0305, 0.055], 2), side("L", [0, 0, 0, 0, 0, 1], [0.0555], 5)] });
    ok("a difference up to the takeoff frame misses: N_act at frame 1, a spike moved into frame 2, the first spike, the takeoff frame, its fibers, the frames",
        !E.sameUntilTakeoff(a, before).held && !E.sameUntilTakeoff(a, before).nAct && !E.sameUntilTakeoff(a, spk).spikes && !E.sameUntilTakeoff(a, fir).first && !E.sameUntilTakeoff(a, fl({ takeoffFrame: 2 })).takeoff
        && !E.sameUntilTakeoff(a, fl({ takeoffBy: ["R", "L"] })).takeoff && !E.sameUntilTakeoff(a, fl({ frames: 7 })).held && !E.sameUntilTakeoff(a, null).held);
    ok("N_act at the takeoff frame itself is compared: a difference on frame 3 alone misses (added after the sweep: 18.7)", !E.sameUntilTakeoff(a, fl({ jump: "true", sides: [side("R", [0, 0, 1, 4, 5, 6], [0.0305, 0.055], 3), side("L", [0, 0, 0, 0, 0, 1], [0.0555], 5)] })).nAct
        && !E.sameUntilTakeoff(a, fl({ jump: "true", sides: [side("R", [0, 0, 1, 3, 5, 6], [0.0305, 0.055], 3), side("L", [0, 0, 0, 1, 0, 1], [0.0555], 5)] })).held);
    ok("a spike at the takeoff frame's end counts as the takeoff frame's (frame 3 spans (0.03, 0.04] s)", !E.sameUntilTakeoff(fl({ sides: [side("R", [0, 0, 1, 3, 5, 6], [0.0305, 0.04], 3), side("L", [0, 0, 0, 0, 0, 1], [], null)] }),
        fl({ sides: [side("R", [0, 0, 1, 3, 5, 6], [0.0305], 3), side("L", [0, 0, 0, 0, 0, 1], [], null)] })).held
        && E.sameUntilTakeoff(fl({ sides: [side("R", [0, 0, 1, 3, 5, 6], [0.0305, 0.0405], 3), side("L", [0, 0, 0, 0, 0, 1], [], null)] }), fl({ sides: [side("R", [0, 0, 1, 3, 5, 6], [0.0305], 3), side("L", [0, 0, 0, 0, 0, 1], [], null)] })).held);
    const flights = []; for (const s of X.sides) for (const seed of X.daySeeds) for (const jump of X.jumps) flights.push({ ...fl({ side: s, seed, jump, call: jump === "circuit" ? { call: "BACKWARD" } : null }) });
    const setCall = (fs_, s, seeds, c) => fs_.map((f) => (f.side === s && seeds.includes(f.seed) && f.jump === "circuit" ? { ...f, call: { call: c } } : f));
    ok("CALL-R and CALL-L: BACKWARD on 10 holds, on 9 holds, on 8 misses; a FORWARD or NONE call, no takeoff or a missing flight counts against", E.callRow(flights, "R").held && E.callRow(flights, "R").backward === 10 && E.callRow(setCall(flights, "R", [15], "FORWARD"), "R").held
        && !E.callRow(setCall(flights, "R", [15, 20], "FORWARD"), "R").held && !E.callRow(setCall(flights, "L", [12, 13], "NONE"), "L").held && E.callRow(setCall(flights, "L", [12, 13], "NONE"), "R").held
        && !E.callRow(flights.map((f) => (f.side === "L" && f.seed < 13 && f.jump === "circuit" ? { ...f, call: null } : f)), "L").held && E.callRow(flights.filter((f) => !(f.side === "R" && f.seed === 11)), "R").backward === 9
        && !E.callRow(flights.filter((f) => !(f.side === "R" && f.seed < 13)), "R").held);
    ok("ESCAPE: D4 on all 20 circuit flights holds; one miss, or one flight missing, misses (stage 9's jump does not count)", E.escapeRow(flights).held && E.escapeRow(flights).of === 20
        && !E.escapeRow(flights.map((f) => (f.side === "L" && f.seed === 17 && f.jump === "circuit" ? { ...f, d4: { held: false, frame: null } } : f))).held
        && E.escapeRow(flights.map((f) => (f.jump === "true" ? { ...f, d4: { held: false, frame: null } } : f))).held && !E.escapeRow(flights.filter((f) => !(f.side === "R" && f.seed === 20 && f.jump === "circuit"))).held);
    ok("THREAT-SAME: every side and seed's circuit flight against its stage-9 flight; one that differs before the takeoff misses", E.threatSameRow(flights).held && E.threatSameRow(flights).per.length === 20
        && !E.threatSameRow(flights.map((f) => (f.side === "L" && f.seed === 14 && f.jump === "true" ? { ...before, side: "L", seed: 14 } : f))).held
        && E.threatSameRow(flights.map((f) => (f.side === "L" && f.seed === 14 && f.jump === "true" ? { ...after, side: "L", seed: 14 } : f))).held);
    const rec = { eyes: "both", side: "R", frames: 3, call: { call: "BACKWARD", from: 1, to: 2, by: { R: { DNp02: 2, DNp11: 1 }, L: { DNp02: 0, DNp11: 0 } } }, sides: [{ label: "R", active: ["00", "01", "11"], spikeFrames: [2] }, { label: "L", active: ["000", "000", "000"], spikeFrames: [] }] };
    const pg = { record: rec, takeoffFrame: 2 }, nd = { record: clone(rec), takeoffFrame: 2 };
    ok("PAGE's day: the record (the side, frames, both sides' units and spike frames, the call with its window and drives) and the takeoff frame", E.sameThreat(pg, nd)
        && [(x) => { x.record.sides[1].active[2] = "001"; }, (x) => { x.record.sides[0].spikeFrames = [1]; }, (x) => { x.record.call.by.R.DNp11 = 1.0000000001; }, (x) => { x.record.call.to = 1; }, (x) => { x.takeoffFrame = 1; }, (x) => { x.record.side = "L"; }]
            .every((f) => { const y = clone(nd); f(y); return !E.sameThreat(pg, y); }) && !E.sameThreat(pg, null));
    const all = { actsSame: true, threatSame: true, callR: true, callL: true, escape: true, page: true, d3: true };
    ok("the verdict: SUPPORTED with all seven; any of the five missing NOT SUPPORTED; an integrity row missing NOT WEIGHED", E.verdictOf(all) === "SUPPORTED"
        && ["callR", "callL", "escape", "page", "d3"].every((k) => E.verdictOf({ ...all, [k]: false }) === "NOT SUPPORTED") && ["actsSame", "threatSame"].every((k) => E.verdictOf({ ...all, [k]: false, callR: false }) === "NOT WEIGHED"));
}

sec("6b. the command: tools/ship/flyDay.mjs --stage 10 (a scripted page; every call a try-out, so no broken kit can start the registered run)");
{
    const ro = (v, f = []) => XF.readOptions({ "--out": "x.json", ...v }, new Set(f));
    ok("stage 10 is a stage; --lead, --size and --hardware are refused (18.2), and --tryout is taken", ro({ "--stage": "10" }).ok && ro({ "--stage": "10" }).opts.stage === "10" && ro({ "--stage": "10" }).opts.tryout === false
        && !ro({ "--stage": "10", "--lead": "sky" }).ok && /stage 10's threat has the day's lead-in, sky/.test(ro({ "--stage": "10", "--lead": "sky" }).message) && !ro({ "--stage": "10", "--size": "256" }).ok
        && /stage 10 renders no cube/.test(ro({ "--stage": "10", "--size": "256" }).message) && !ro({ "--stage": "10" }, ["--hardware"]).ok && /stage 10 asks for no device/.test(ro({ "--stage": "10" }, ["--hardware"]).message)
        && ro({ "--stage": "10" }, ["--tryout"]).ok && ro({ "--stage": "10" }, ["--tryout"]).opts.tryout === true && !ro({ "--stage": "9" }).ok && !ro({ "--stage": "11" }).ok);
    const S = XF.PAGE_SCRIPT_10;
    ok("the page script asks for no device; it fetches the retinotopy and the circuit itself, builds BOTH from the units sent, and runs the day with both eyes on five canvases, each day's seeds and lesion as sent, without the page's key",
        !/requestDevice|gfx\/device/.test(S) && S.includes('const P = await import("/brain/flyDayCpuDay.mjs"), P3 = await import("/brain/flyDayForagePage.mjs"), EP = await import("/brain/flyDayEscapePage.mjs");')
        && S.includes('retino = await json("/" + a.files.retinotopy), circuit = await json("/" + a.files.circuit);') && S.includes("const both = EP.bothOf({ unitsR: a.units, unitsL: a.unitsL, retino, circuit })")
        && S.includes("const canvases = { world: mk(480, 270), eye: mk(480, 270), eyeL: mk(480, 270), gf: mk(480, 120), gfL: mk(480, 120) }, days = [];")
        && S.includes('P.dayOnCpu({ eyes: "both", both, units: a.units, weights: a.weights, kit, k: a.days[i], seeds: a.seeds ? a.seeds[i] : null, middleAt: a.middleAt, ticks: a.ticks,')
        && S.includes("lesion: a.lesions ? a.lesions[i] : {}, canvases, keyCheck: false,") && S.includes("const kit = await P3.loadKit()")
        && S.includes('const readouts = Object.fromEntries(["R", "L"].map((s) => [s, { units: both.readouts[s].units.length, DNp02: sum(both.readouts[s].weights.DNp02), DNp11: sum(both.readouts[s].weights.DNp11) }]));')
        && S.includes("return { r: { days, readouts }, browser: { userAgent: navigator.userAgent, cores: navigator.hardwareConcurrency, gpu: !!navigator.gpu } };"));
    const d10 = XF.days10Of(false), t10 = XF.days10Of(true);
    ok("the page's days: 18.2's registered page days 0 to 19 whole, or the try-out's four (stage 4b's two lives on each side, as days 100, 101, 110 and 111) whole; a copy each time", eq(d10, { days: range(0, 19), seeds: null, middleAt: 1000, ticks: null })
        && eq(t10, { days: [100, 101, 110, 111], seeds: [TRY4B.days[0], TRY4B.days[1], TRY4B.days[0], TRY4B.days[1]], middleAt: 1000, ticks: null }) && (() => { d10.days.push(99); t10.seeds[0].threat = 11; return eq(X.pageDays, range(0, 19)) && eq(RUN.TRYOUT.days[0].seeds, TRY4B.days[0]); })());
    const WTS = committedWeights().weights, WK = WTS[Wh.DAY_WHOLE.orient.fly], UR = loadUnits("R"), UL = loadUnits("L"), xy = (us) => us.map((u) => ({ x: u.x, y: u.y }));
    let asked = null, calls = 0;
    const RO = { R: { units: 31, DNp02: 1159, DNp11: 826 }, L: { units: 42, DNp02: 1395, DNp11: 1054 } }, fake = (a) => ({ days: a.days.map((k, i) => ({ k, seeds: a.seeds ? a.seeds[i] : null, eyes: "both" })), readouts: RO });
    const kit = (extra = {}) => { let la = 0; return { units: (side) => loadUnits(side), weights: () => WTS, loadavg: () => [0.5 + la++, 0.4, 0.3], cores: () => 4,
        runPage: async (o) => { asked = o; calls++; return { ok: true, result: { r: fake(o.args), browser: { userAgent: "UA", cores: 4, gpu: false } }, pageErrors: [] }; }, ...extra }; };
    const t = await XF.runDay10({ tryout: true, kit: kit() });
    ok("runDay10 sends the try-out's days, the right eye's 57 units and the left's 58, PLASTIC draw 1's weights, the two files' paths, the page script, no launch arguments, the hour's time-out", !!asked && eq(asked.args.days, [100, 101, 110, 111])
        && eq(asked.args.seeds, XF.days10Of(true).seeds) && asked.args.middleAt === 1000 && asked.args.ticks === null && !("lesions" in asked.args) && eq(asked.args.units, xy(UR)) && eq(asked.args.unitsL, xy(UL)) && UR.length === 57 && UL.length === 58
        && eq(Array.from(asked.args.weights), Array.from(WK)) && eq(asked.args.files, { retinotopy: X.files.retinotopy, circuit: X.files.circuit }) && asked.script === S && !("launchArgs" in asked) && asked.timeoutMs === XF.DAY_PAGE_TIMEOUT_MS);
    ok("its file: stage 10's page round, section 18, its registration, a try-out, no device, the browser and the machine, both eyes' units, the middle, no cut, the weights, the read-outs, the page's days", !!t && t.round === "fly-day-stage10" && t.section === 18
        && eq(t.registration, E.REGISTRATION) && t.path === "page" && t.tryout === true && t.device === null && t.browser.userAgent === "UA" && eq(t.machine, { cores: 4, load: { before: [0.5, 0.4, 0.3], after: [1.5, 0.4, 0.3] } })
        && eq(t.nUnits, { R: 57, L: 58 }) && t.middleAt === 1000 && t.ticksCut === null && eq(t.weights, Array.from(WK)) && eq(t.readouts, RO) && eq(t.days, fake(XF.days10Of(true)).days) && eq(t.pageErrors, []) && t.skipped === false && t.failed === false);
    const les = [{ gfCut: true }], other = { days: [111], seeds: [TRY4B.days[1]], middleAt: 20, ticks: 40 };
    const t2 = await XF.runDay10({ tryout: true, kit: kit(), lesions: les, days: other });
    ok("on a try-out, the page gate's lesions and other days are sent as given", eq(asked.args.lesions, les) && eq(asked.args.days, [111]) && asked.args.middleAt === 20 && asked.args.ticks === 40 && t2.middleAt === 20 && t2.ticksCut === 40);
    calls = 0;
    ok("lesions or other days on the registered run are refused before the page is asked", await athrows(() => XF.runDay10({ tryout: false, kit: kit(), lesions: les }), /a try-out's only/) && await athrows(() => XF.runDay10({ tryout: false, kit: kit(), days: other }), /a try-out's only/) && calls === 0);
    const src = read("tools/ship/flyDay.mjs"), body = src.slice(src.indexOf("export async function runDay10"), src.indexOf("/** The node re-run of a page run's Giant Fiber"));
    ok("without --tryout it asks for days10Of(false), the registered page days (read in its text: nothing registered is run here)", body.length > 200 && body.includes("d = days || days10Of(tryout)") && body.includes("tryout = false") && !body.includes("launchArgs") && body.includes("device: null")
        && src.includes(': o.opts.stage === "10" ? await runDay10({ tryout: o.opts.tryout, kit: io.kit || {} })'));
    ok("a skipped page and a failed page are said, not written", (await XF.runDay10({ tryout: true, kit: kit({ runPage: async () => ({ skipped: true, reason: "none" }) }) })).skipped === true
        && (await XF.runDay10({ tryout: true, kit: kit({ runPage: async () => ({ ok: false, reason: "bad" }) }) })).failed === true && (await XF.runDay10({ tryout: true, kit: kit({ runPage: async () => ({ ok: true, result: {} }) }) })).failed === true);
    const lines = [], wrote = {}, code = await XF.main(["--stage", "10", "--tryout", "--out", "y.json"], { out: (l) => lines.push(l), err: (l) => lines.push(l), kit: kit(), writeFile: (p, s) => { wrote[p] = s; } });
    ok("the command writes the file and prints no row", code === 0 && !!wrote["y.json"] && JSON.parse(wrote["y.json"]).round === "fly-day-stage10"
        && /wrote y\.json: 4 page days with both eyes on the CPU \(TRYOUT: not the registered run\), stage 10, no device asked for; no row is printed here \(tools\/flyDayStage10Agg\.mjs reads it with the node file\)/.test(lines.join("\n")) && !/HOLDS|MISSES|VERDICT/.test(lines.join("\n")));
    const l2 = [], c2 = await XF.main(["--stage", "10", "--tryout", "--out", "z.json"], { out: (l) => l2.push(l), err: (l) => l2.push(l), kit: kit({ runPage: async () => ({ skipped: true, reason: "no chromium" }) }), writeFile: () => { throw new Error("no write"); } });
    ok("no browser: exit 3, said as no browser page (stage 10 asks for no device), not as no WebGPU", c2 === 3 && /no browser page here \(stage 10 asks for no device\): no chromium/.test(l2.join("\n")) && !/WebGPU/.test(l2.join("\n")));
    const l3 = [], c3 = await XF.main(["--stage", "10", "--tryout", "--hardware", "--out", "z.json"], { out: (l) => l3.push(l), err: (l) => l3.push(l), kit: kit() });
    ok("--hardware with stage 10: refused (exit 2)", c3 === 2 && /asks for no device/.test(l3.join("\n")));
    const l4 = [], c4 = await XF.main(["--stage", "10", "--tryout", "--out", "w.json"], { out: (l) => l4.push(l), err: (l) => l4.push(l), kit: kit(), writeFile: () => { throw new Error("disk full"); } });
    ok("a file that cannot be written: exit 1, said", c4 === 1 && /could not write --out w\.json: disk full/.test(l4.join("\n")));
}

sec("6c. fly-day.html's stage-10 text: the eyes switch on the day, the left eye's canvases, BOTH's words and strip, the day played and measured with both eyes (the page itself is tools/ship/flyDayRun-selfcheck.mjs's 2k)");
{
    const html = read("fly-day.html"), script = html.slice(html.indexOf('<script type="module">'));
    const sw = '<label>eyes <select id="dayEyes"><option value="one">one, the right (stage 8)</option><option value="both">both, with the circuit\'s direction (stage 10)</option></select></label>';
    const dc = html.indexOf('<span id="dayControls" style="display:none">'), dcEnd = html.indexOf("</span>", html.indexOf(sw));
    ok("the eyes switch is the day's own control, once, inside the day's controls, one eye first", html.split(sw).length === 2 && dc > 0 && dc < html.indexOf(sw) && html.slice(dc, html.indexOf(sw)).split("<span").length === 2);
    ok("the left eye's canvases, hidden: the eye 480 by 270 and the fiber 480 by 120, each with its heading", html.includes('<h2 id="h-eyeL" style="display:none">During the threat, with both eyes: the fly\'s left eye, and the frame its looming circuit sees</h2>\n    <canvas id="eyeL" width="480" height="270" style="display:none"></canvas>')
        && html.includes('<h2 id="h-gfL" style="display:none">During the threat, with both eyes: the left Giant Fiber</h2>\n    <canvas id="gfL" width="480" height="120" style="display:none"></canvas>'));
    ok("BOTH's words: the side by tens, the mirror, either fiber, the connectome's call by DNp02 and DNp11, the jump along the body's axis with no sideways part, the stand-in, the CPU eye", html.includes('<p id="bothText" style="display:none">With both eyes (stage 10), the day\'s threat comes from the right on days 0 to 9, from the left on days 10 to 19, and so on by tens')
        && html.includes("the fly jumps when either fiber spikes") && html.includes("cells' synapses onto DNp02 (backward takeoffs) and DNp11 (forward ones)") && html.includes("no lateral DN is modelled, so it has no sideways part")
        && html.includes("The LC4 cells' motion is LPLC2's measure standing in for LC4's, and the\n       read-out's call is the circuit's, not a measured fly's. It runs on the CPU eye, with or without a card.</p>") && html.includes('<p id="bothStrip" style="display:none"></p>'));
    ok("the modules and the canvases: flyDayEscape and flyDayEscapePage imported; the five canvases BOTH draws on", script.includes('import * as ES from "/brain/flyDayEscape.mjs";') && script.includes('import * as EP from "/brain/flyDayEscapePage.mjs";')
        && script.includes('const bothCanvases = { world: el("world"), eye: el("eye"), eyeL: el("eyeL"), gf: el("gf"), gfL: el("gfL") };'));
    ok("showAct: the left eye's canvases and BOTH's words shown on the day with both eyes only, with the twenty days' measurement; the day's own headings kept; the switch calls it", script.includes('const both = a === "day" && el("dayEyes").value === "both";')
        && script.includes('for (const id of ["h-eyeL", "eyeL", "h-gfL", "gfL", "bothText", "bothStrip"]) el(id).style.display = both ? "" : "none";') && script.includes('if (both) el("measure").textContent = "Measure the 20 days with both eyes";')
        && !/el\("h-eye"\)\.textContent = "Through the fly's right eye, and its frame"/.test(script) && script.includes('el("dayEyes").onchange = showAct;'));
    ok("the strip is the module's (flyDayEscape.ESCAPE.strip)", script.includes('el("bothStrip").textContent = "The threat with both eyes (stage 10): " + ES.ESCAPE.strip;'));
    ok("BOTH is built once from the retinotopy the page loads (the right eye's units from it, the left's from it) and the circuit's file", script.includes("retino = await res.json(); units = M.latticeUnits(retino, { side: \"R\" }).units.map((u) => ({ x: u.x, y: u.y }));")
        && script.includes('const res = await fetch("/" + ES.ESCAPE.files.circuit);') && script.includes('const unitsL = M.latticeUnits(retino, { side: "L" }).units.map((u) => ({ x: u.x, y: u.y }));')
        && script.includes("bothKit = EP.bothOf({ unitsR: units, unitsL, retino, circuit: await res.json() });") && script.includes("if (bothKit) return bothKit;"));
    const pb = script.indexOf('if (el("dayEyes").value === "both") {   // stage 10'), p1 = script.indexOf('const onCpu = el("eyeKind").value === "cpu", onAct');
    ok("Play with both eyes: dayOnCpu with eyes both and BOTH's act on the chosen day and lesions, stopped by Stop, without the page's key, before the one-eyed day", pb > 0 && p1 > pb
        && script.includes('rb = await CD.dayOnCpu({ units, weights: weights["PLASTIC-1"], kit, k, lesion, canvases: bothCanvases, pace, stop: () => stopped, picture: true, keyCheck: false,\n      eyes: "both", both,'));
    const mb = script.slice(script.indexOf("async function measureDayBoth() {"), script.indexOf("async function measureDayBoth() {") + 1500);
    ok("Measure with both eyes: 18.2's twenty page days, intact, each printing its side, call and jump; dispatched before the one-eyed measurements", mb.includes("for (const k of ES.ESCAPE.pageDays) {")
        && mb.includes('const r = await CD.dayOnCpu({ units, weights: weights["PLASTIC-1"], kit, k, canvases: bothCanvases, picture: true, keyCheck: false, eyes: "both", both,') && !/lesion/.test(mb.slice(0, mb.indexOf("onAct")))
        && script.includes('if (el("act").value === "day" && el("dayEyes").value === "both") { try { await measureDayBoth(); }'));
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    ok("every id is the page's once", ids.length === new Set(ids).size && ["dayEyes", "h-eyeL", "eyeL", "h-gfL", "gfL", "bothText", "bothStrip"].every((x) => ids.includes(x)));
}

sec("7. the runner's pure parts (tools/flyDayEscapeRun.mjs): its modules, its try-out, its jobs, its arguments and its assembly; nothing is flown");
{
    ok("the modules it records: stage 10's, stage 9's, the day's and the chain's, the units' lattice, the retinotopy and the circuit", eq(RUN.MODULES, ["brain/flyDayEscape.mjs", "brain/flyDayBinocular.mjs", "brain/flyDayWhole.mjs", "brain/flyDayCpuDay.mjs",
        "brain/flyDayCpuEye.mjs", "brain/flyDayStealth.mjs", "brain/flyDay.mjs", "brain/flyEngineView.mjs", "brain/flyEyeView.mjs", "brain/flyEyeToFrame.mjs", "brain/flyModelFast.mjs", "brain/flyEmdLplc2Gf.mjs", "brain/flyDayCompass.mjs",
        "brain/flyDayForage.mjs", "brain/flyDayChase.mjs", "brain/flyDayLesion.mjs", "render/litSphere.mjs", "fx/procBrush.mjs", "tools/ship/flyEyeLattice.mjs", X.files.retinotopy, X.files.circuit]));
    ok("the try-out: stage 4b's two try-out lives (LOOMs 21 and 22) as days 100 and 101 on the right and 110 and 111 on the left", eq(RUN.TRYOUT.days, [{ k: 100, seeds: TRY4B.days[0] }, { k: 101, seeds: TRY4B.days[1] }, { k: 110, seeds: TRY4B.days[0] }, { k: 111, seeds: TRY4B.days[1] }])
        && eq(RUN.TRYOUT.seeds, [21, 22]) && eq(RUN.TRYOUT.seeds, X.tryoutSeeds) && eq(TRY4B.days.map((s) => s.threat), [21, 22]) && eq(RUN.TRYOUT.days.map((d) => E.daySide(d.k)), ["R", "R", "L", "L"]));
    const jt = RUN.jobsOf(true), jr = RUN.jobsOf(false), want = (seeds) => { const o = []; for (const side of X.sides) for (const seed of seeds) for (const jump of X.jumps) o.push({ kind: "flight", side, seed, jump }); return o; };
    ok("the try-out's jobs: its 8 flights (each side, seeds 21 and 22, each jump), then its 4 days in full", eq(jt.slice(0, 8), want([21, 22])) && jt.length === 12 && eq(jt.slice(8), RUN.TRYOUT.days.map((d) => ({ kind: "day", k: d.k, seeds: d.seeds, full: true }))));
    ok("no try-out job is a registered flight or day: its LOOMs are not 11 to 20, its days not 0 to 99", jt.every((j) => (j.kind === "flight" ? !X.daySeeds.includes(j.seed) : !X.daySeeds.includes(j.seeds.threat) && j.k >= 100)));
    ok("the registered jobs (listed, not run): the 40 flights, then days 0 to 99 by their own seeds, 0 to 9 in full", eq(jr.slice(0, 40), want(X.daySeeds)) && jr.length === 140
        && jr.slice(40).every((j, k) => j.kind === "day" && j.k === k && j.seeds === null && j.full === (k < 10)));
    const A = RUN.argsOf;
    ok("argsOf: --out with exactly one of --registered and --tryout, and whole --workers; anything else refused", eq(A(["--out", "x.json", "--tryout"]), { ok: true, out: "x.json", tryout: true, workers: Math.min(4, os.cpus().length) })
        && eq(A(["--registered", "--out", "y", "--workers", "2"]), { ok: true, out: "y", tryout: false, workers: 2 }) && [[], ["--tryout"], ["--out", "x"], ["--out", "x", "--tryout", "--registered"], ["--out", "--tryout"],
            ["--out", "x", "--tryout", "--workers", "0"], ["--out", "x", "--tryout", "--workers", "1.5"], ["--out", "x", "--tryout", "--fast"]].every((a) => A(a).ok === false));
    const jobs = RUN.jobsOf(true), res = jobs.map((j) => ({ ...j, x: 1 }));
    ok("assemble: the results in the jobs' order; one missing, doubled or unasked for refused", eq(RUN.assemble(jobs, [...res].reverse()).flights.map((f) => [f.side, f.seed, f.jump]), jobs.slice(0, 8).map((f) => [f.side, f.seed, f.jump]))
        && RUN.assemble(jobs, res).days.length === 4 && throws(() => RUN.assemble(jobs, res.slice(1)), /missing/) && throws(() => RUN.assemble(jobs, [...res, res[0]]), /twice/)
        && throws(() => RUN.assemble(jobs, [...res, { kind: "day", k: 7 }]), /no job asked for/));
    ok("distancesOf: the least distance after the takeoff frame and the last", eq(RUN.distancesOf([9, 8, 7, 3, 4, 5], 2), { dist: [9, 8, 7, 3, 4, 5], closest: 3, last: 5 }) && RUN.distancesOf([9, 8], null).closest === null);
    if (fails) { say("a check above failed: the gate stops here, before any flight is flown"); finish(); }
}

sec("8. runThreat3's, eyesOf's and dayThreat2's refusals (each before any frame is flown)");
const unitsR = loadUnits("R"), unitsL = loadUnits("L"), eyes = E.eyesOf({ unitsR, unitsL, retino, circuit }), RO = eyes.readouts, [sR, sL] = eyes.sides;
const W1 = committedWeights().weights[Wh.DAY_WHOLE.orient.fly], KIT = committedKit().kit, DW = Wh.DAY_WHOLE;
{
    ok("eyesOf: the right eye's chain on its 57 LPLC2 units, the left's on its 58, and both read-outs built from the two files", sR.label === "R" && sL.label === "L" && sR.chain.name === "R" && sL.chain.name === "L"
        && sR.nUnits === 57 && sL.nUnits === 58 && eyes.chains.R === sR.chain && eyes.chains.L === sL.chain && RO.R.side === "R" && RO.L.side === "L" && RO.R.layer.n === 31 && RO.L.layer.n === 42);
    ok("eyesOf takes given read-outs as they are, and refuses them swapped", E.eyesOf({ unitsR, unitsL, readouts: RO, chainOf: (nm) => eyes.chains[nm] }).readouts === RO
        && throws(() => E.eyesOf({ unitsR, unitsL, readouts: { R: RO.L, L: RO.R }, chainOf: (nm) => eyes.chains[nm] }), /readouts/));
    const base = { path: E.pathFor("R", 21), sides: eyes.sides, readouts: RO };
    const bad = [["a path that is not pathFor's", { ...base, path: { rows: [] } }, /path/], ["no sides", { ...base, sides: [] }, /sides/], ["three sides", { ...base, sides: [sR, sL, sR] }, /sides/],
        ["two sides on one chain", { ...base, sides: [sR, { ...sL, chain: sR.chain }] }, /one chain or one label/], ["two sides with one label", { ...base, sides: [sR, { ...sL, label: "R" }] }, /one chain or one label/],
        ["a read-out missing", { ...base, readouts: { R: RO.R } }, /readouts/], ["the read-outs swapped", { ...base, readouts: { R: RO.L, L: RO.R } }, /readouts/],
        ["another jump", { ...base, jump: "sideways" }, /circuit or true/], ["a takeoff that is not true or false", { ...base, takeoff: 1 }, /true or false/]];
    const res = []; for (const [name, a, re] of bad) res.push([name, await athrows(() => E.runThreat3(a), re)]);
    ok("runThreat3 refuses " + bad.map((b) => b[0]).join(", "), res.every((r) => r[1]), JSON.stringify(res.filter((r) => !r[1]).map((r) => r[0])));
    ok("dayThreat2 refuses a seed that is not whole, eyes that are not eyesOf's (one side, or the two swapped) and another side", await athrows(() => E.dayThreat2(21.5, "R", { eyes }), /^flyDayEscape\.dayThreat2: seed/)
        && await athrows(() => E.dayThreat2(21, "R", { eyes: { sides: [sR], readouts: RO } }), /eyesOf's/) && await athrows(() => E.dayThreat2(21, "R", { eyes: { sides: [sL, sR], readouts: RO } }), /eyesOf's/)
        && await athrows(() => E.dayThreat2(21, "X", { eyes }), /R or L/));
}

sec("9. the try-out flights in node (LOOM 21 on the right, LOOM 22 mirrored to the left): stage 9's jump unchanged, the circuit's flight the same up to the takeoff, the drives, the call and the jump");
const strip = (t) => ({ ...t, sides: t.sides.map(({ acts, ...x }) => x) }), LBL = ["R", "L"];
const pR = E.pathFor("R", 21), pL = E.pathFor("L", 22);
let t9 = null, tc = null, tl = null, d21 = null, pa = null, trail = [];
{
    t9 = await BI.runThreat2({ path: pR, sides: eyes.sides });
    const tt = await E.runThreat3({ path: pR, sides: eyes.sides, readouts: RO, jump: "true" }), K9 = ["label", "nAct", "changed", "spikes", "firstSpikeFrame"];
    ok("runThreat3 with stage 9's jump is flyDayBinocular.runThreat2 bit for bit (each side's N_act, changed pixels, spikes and first spike; the frames, lead, takeoff, its fibers and the angles)",
        t9.takeoffFrame !== null && tt.frames === t9.frames && tt.leadFrames === t9.leadFrames && tt.takeoffFrame === t9.takeoffFrame && eq(tt.takeoffBy, t9.takeoffBy) && bitEq(tt.theta, t9.theta)
        && tt.sides.length === 2 && tt.sides.every((x, i) => K9.every((f) => eq(x[f], t9.sides[i][f]))), `takeoff ${t9.takeoffFrame} by ${t9.takeoffBy}`);
    ok("its velocity is takeoffVelocity's, from the eye at the takeoff frame away from the ball's centre", eq(tt.vel, D.takeoffVelocity(pR.P0.eye, pR.centres[tt.takeoffFrame])));
    // the lead's frames are all one image, so the sky frame is checked on LOOM 21's frames from the lead's end on (no lead), whose first two frames differ (added after the sweep: 18.7)
    const pN = { ...pR, rows: pR.rows.slice(pR.leadFrames), centres: pR.centres.slice(pR.leadFrames), leadFrames: 0 };
    const n9 = await BI.runThreat2({ path: pN, sides: eyes.sides }), n3 = await E.runThreat3({ path: pN, sides: eyes.sides, readouts: RO, jump: "true" });
    ok("with no lead (LOOM 21's frames from the lead's end on), runThreat3's changed pixels are runThreat2's on both sides: each side's sky frame is its first frame", n9.sides[0].changed[1] > 0
        && n3.sides.length === 2 && n3.sides.every((x, i) => eq(x.changed, n9.sides[i].changed) && eq(x.nAct, n9.sides[i].nAct)), `right ${n9.sides[0].changed.slice(0, 4).join(" ")}..., left ${n9.sides[1].changed.slice(0, 4).join(" ")}...`);
    // on LOOM 21 the left eye never sees the ball, so the left side is checked on the mirrored LOOM 22, where only it does (added after the sweep: 18.7)
    const VR = [], VL = [], t9L = await BI.runThreat2({ path: pL, sides: eyes.sides }), ttL = await E.runThreat3({ path: pL, sides: eyes.sides, readouts: RO, jump: "true", onFrame: (k, st) => { VR.push(st.V[0]); VL.push(st.V[1]); } });
    ok("on the mirrored LOOM 22 too, runThreat3 with stage 9's jump is runThreat2 bit for bit (each side's N_act, changed pixels, spikes and first spike; the takeoff by the left fiber, the angles)",
        t9L.takeoffFrame !== null && eq(t9L.takeoffBy, ["L"]) && ttL.frames === t9L.frames && ttL.takeoffFrame === t9L.takeoffFrame && eq(ttL.takeoffBy, t9L.takeoffBy) && bitEq(ttL.theta, t9L.theta)
        && ttL.sides.length === 2 && ttL.sides.every((x, i) => K9.every((f) => eq(x[f], t9L.sides[i][f]))), `takeoff ${t9L.takeoffFrame} by ${t9L.takeoffBy}`);
    // the fiber's spikes fall on the integrator's sub-steps, so a slightly larger input can leave them where they were: the potentials are compared too (added after the sweep: 18.7)
    const feed = (nAct, nUnits) => { const g = D.createGfOnline(), sc = (B.FRAME.w * B.FRAME.h) / nUnits; return nAct.map((n) => g.step(n * sc).V); };
    ok("on the mirrored LOOM 22, each fiber's potential at every frame is a fresh fiber's fed the side's N_act times the frame's pixels over the side's own units (57 on the right, 58 on the left; 57 on the left would differ) (added after the sweep: 18.7)",
        VL.length === ttL.frames && bitEq(VR, feed(ttL.sides[0].nAct, 57)) && bitEq(VL, feed(ttL.sides[1].nAct, 58)) && !bitEq(VL, feed(ttL.sides[1].nAct, 57)),
        `the left's potential at the takeoff frame ${VL[ttL.takeoffFrame]}, with 57 units ${feed(ttL.sides[1].nAct, 57)[ttL.takeoffFrame]}`);
    ok("each side's spike frames begin at its first spike's frame, the takeoff frame on the side that fired; a side that never spiked has none (added after the sweep: 18.7)",
        [tt, ttL].every((r) => r.sides.every((x) => x.firstSpikeFrame === null ? x.spikeFrames.length === 0 : x.spikeFrames[0] === x.firstSpikeFrame)
            && r.takeoffBy.every((b) => r.sides.find((x) => x.label === b).spikeFrames[0] === r.takeoffFrame)), [tt, ttL].map((r) => r.sides.map((x) => `${x.label} ${x.spikeFrames.join(",")}`).join(" ")).join(" | "));
    const framesR = [], framesL = [], keep = (img) => ({ w: img.w, h: img.h, data: Float32Array.from(img.data) });
    tc = await E.runThreat3({ path: pR, sides: eyes.sides, readouts: RO, jump: "circuit", keepActs: true, onFrame: (k, st) => { trail.push(st.P.eye.slice()); framesR.push(keep(st.imgs[0])); framesL.push(keep(st.imgs[1])); } });
    const K = tc.takeoffFrame, same = E.sameUntilTakeoff(tc, tt);
    ok("the circuit's flight: the same as stage 9's up to and including the takeoff frame (THREAT-SAME's rule, on a try-out), the takeoff by the right fiber alone", same.held && K === tt.takeoffFrame && eq(tc.takeoffBy, ["R"]), JSON.stringify(same));
    ok("the angles are the same up to the takeoff frame and differ after it (the two jumps differ)", eq(tc.theta.slice(0, K + 1), tt.theta.slice(0, K + 1)) && tc.theta.slice(K + 1).some((x, i) => x !== tt.theta[K + 1 + i]));
    const replay = (side, frames, ro) => { const m = createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units: side.units }); return frames.map((img) => { m.step(img); return Array.from(ro.layer.read(m.tables())); }); };
    ok("each side's LC4 activities are its own layer read off its own model's tables after that frame's step, at every frame (a fresh model fed the side's frames gives them bit for bit)",
        tc.sides[0].acts.length === tc.frames && eq(replay(sR, framesR, RO.R), tc.sides[0].acts) && eq(replay(sL, framesL, RO.L), tc.sides[1].acts));
    framesR.length = 0; framesL.length = 0;
    const drives = (t) => Object.fromEntries(LBL.map((l, i) => [l, { DNp02: E.driveOf(t.sides[i].acts, RO[l].weights.DNp02, LEAD, t.takeoffFrame), DNp11: E.driveOf(t.sides[i].acts, RO[l].weights.DNp11, LEAD, t.takeoffFrame) }]));
    ok("the call's window is the lead's end to the takeoff frame, inclusive, and its drives each side's, recomputed from its activities with its own weights (stage 7's driveOf)", tc.call.from === LEAD && tc.call.to === K && eq(tc.call.by, drives(tc))
        && LBL.every((l, i) => Object.is(tc.call.by[l].DNp02, DIR.driveOf(tc.sides[i].acts, RO[l].weights.DNp02, LEAD, K)) && Object.is(tc.call.by[l].DNp11, DIR.driveOf(tc.sides[i].acts, RO[l].weights.DNp11, LEAD, K))));
    ok("the call is the right side's: BACKWARD (a try-out fact, 18.7), the left eye's drives 0 (it saw nothing of a LOOM on the right)", tc.call.call === E.callOfSides(tc.call.by, tc.takeoffBy) && tc.call.call === "BACKWARD"
        && tc.call.by.L.DNp02 === 0 && tc.call.by.L.DNp11 === 0 && tc.call.by.R.DNp02 > tc.call.by.R.DNp11, `R ${tc.call.by.R.DNp02.toFixed(1)} / ${tc.call.by.R.DNp11.toFixed(1)}`);
    ok("the jump is jumpOf's for the call, from the sitting pose: backward and climbing, no sideways part", eq(tc.vel, E.jumpOf(tc.call.call, pR.P0)) && tc.vel[0] < 0 && tc.vel[1] > 0 && tc.vel[2] === 0);
    ok("the fly sits until the takeoff frame, then moves by the jump each 10 ms", trail.length === tc.frames && trail.slice(0, K + 1).every((e) => eq(e, pR.P0.eye)) && trail.slice(K + 1).every((e, i) => e.every((x, j) => x === trail[K + i][j] + tc.vel[j] * STEP)));
    const d4 = E.d4Of3(tc);
    ok("D4 holds on the frame after the takeoff (a try-out fact); d4Of3 is flyDay.d4Of on the flight's angles", d4.held && d4.frame === K + 1 && eq(d4, D.d4Of({ takeoffFrame: K, records: tc.theta.map((theta) => ({ theta })), thetaLoom: pR.rows.map((r) => r.theta) })));
    tl = await E.runThreat3({ path: pL, sides: eyes.sides, readouts: RO, jump: "circuit", keepActs: true });
    ok("the mirrored LOOM: the takeoff by the left fiber alone; the call the left side's drives (the right eye's 0), BACKWARD (a try-out fact); the jump jumpOf's", tl.takeoffFrame !== null && eq(tl.takeoffBy, ["L"]) && eq(tl.call.by, drives(tl))
        && tl.call.by.R.DNp02 === 0 && tl.call.by.R.DNp11 === 0 && tl.call.call === E.callOfSides(tl.call.by, ["L"]) && tl.call.call === "BACKWARD" && eq(tl.vel, E.jumpOf("BACKWARD", pL.P0)), `takeoff ${tl.takeoffFrame}`);
    ok("the other fiber never spikes: the right on the mirrored LOOM, the left on the right's (try-out facts)", tl.sides[0].firstSpikeFrame === null && tc.sides[1].firstSpikeFrame === null && !tl.sides[0].spikes.length && !tc.sides[1].spikes.length);
    // on LOOM 21 the ball's angle shrinks on the frame after the takeoff, where D4 holds against any step; on the mirrored LOOM 22 it still grows, so D4 is checked there against the loom's own (added after the sweep: 18.7)
    const d4L = E.d4Of3(tl), KL = tl.takeoffFrame, stepOf = (a) => a[KL + 1] - a[KL];
    ok("on the mirrored LOOM 22 the ball's angle still grows on the frame after the takeoff, by less than D4's share of the loom's own step, and D4 holds on that frame: d4Of3 is flyDay.d4Of against the loom's angles (try-out facts)",
        stepOf(tl.theta) > 0 && stepOf(tl.theta) <= D.DAY_THREAT.d4.ratio * stepOf(tl.thetaLoom) && d4L.held && d4L.frame === KL + 1
        && eq(d4L, D.d4Of({ takeoffFrame: KL, records: tl.theta.map((theta) => ({ theta })), thetaLoom: pL.rows.map((r) => r.theta) })), `the angle's step ${stepOf(tl.theta).toFixed(4)}, the loom's ${stepOf(tl.thetaLoom).toFixed(4)}`);
    // the stand-in LC4 activities weigh nothing on the lead's end frame of LOOM 21, so the window's first frame is checked with the window begun 10 frames before the takeoff (added after the sweep: 18.7)
    const pW = { ...pR, leadFrames: K - 10 }, tw = await E.runThreat3({ path: pW, sides: eyes.sides, readouts: RO, jump: "circuit", keepActs: true });
    const termOf = (t, f) => RO.R.weights.DNp02.reduce((a, w, i) => a + w * t.sides[0].acts[f][i], 0);
    const drivesW = Object.fromEntries(LBL.map((l, i) => [l, { DNp02: E.driveOf(tw.sides[i].acts, RO[l].weights.DNp02, K - 10, K), DNp11: E.driveOf(tw.sides[i].acts, RO[l].weights.DNp11, K - 10, K) }]));
    ok("with LOOM 21's window begun 10 frames before the takeoff, the flight is the same up to the takeoff and the call's window and drives are that window's: its first frame counts (its DNp02 term is not 0)",
        tw.takeoffFrame === K && eq(tw.theta.slice(0, K + 1), tc.theta.slice(0, K + 1)) && tw.call.from === K - 10 && tw.call.to === K && eq(tw.call.by, drivesW) && termOf(tw, K - 10) > 0,
        `the DNp02 term on the lead's end frame (${LEAD}): ${termOf(tc, LEAD)}, at frame ${K - 10}: ${termOf(tw, K - 10).toFixed(1)}; the call ${tw.call.call}`);
    d21 = await E.dayThreat2(21, "R", { eyes });
    ok("dayThreat2: runThreat3's flight of the LOOM on its side with the circuit's jump, with its seed, side, takeoff, jump and D4", d21.eyes === "both" && d21.seed === 21 && d21.side === "R" && d21.takeoff === true && d21.jump === "circuit"
        && ["frames", "leadFrames", "takeoffFrame", "takeoffBy", "call", "vel", "theta", "thetaLoom"].every((f) => eq(d21[f], tc[f])) && eq(d21.sides, strip(tc).sides) && eq(d21.d4, d4));
    ok("flyDayWhole.threatOk2 takes it on its side and refuses it on the other", Wh.threatOk2(d21, 21, true, "R") && !Wh.threatOk2(d21, 21, true, "L"));
    const dOff = await E.dayThreat2(22, "L", { eyes, takeoff: false });
    ok("with the takeoff cut, the left fiber still spikes and nothing moves: no takeoff, call or velocity; the angles are the path's", dOff.takeoffFrame === null && dOff.takeoffBy === null && dOff.call === null && dOff.vel === null
        && dOff.sides[1].spikeFrames.length > 0 && dOff.sides[1].firstSpikeFrame === tl.sides[1].firstSpikeFrame && dOff.theta.every((x, i) => Math.abs(x - dOff.thetaLoom[i]) < 1e-9) && Wh.threatOk2(dOff, 22, false, "L"));
    ok("threatOk2 refuses the record with the takeoff cut when a takeoff is asked: its call is null, so only its takeoff tells (added after the sweep: 18.7)", dOff.call === null && !Wh.threatOk2(dOff, 22, true, "L"));
    const both = EP.bothOf({ unitsR, unitsL, retino, circuit }), paced = [];
    let clk = 0;
    pa = await both.act({ k: 111, seed: 22, now: () => (clk += 0.25), pace: async (fk) => { paced.push(fk); } });
    ok("bothOf's read-outs are readoutOf's on each side", eq(both.readouts.R.units, RO.R.units) && eq(both.readouts.L.units, RO.L.units) && bitEq(both.readouts.L.weights.DNp11, RO.L.weights.DNp11) && bitEq(both.readouts.R.weights.DNp02, RO.R.weights.DNp02));
    ok("the page's BOTH act (bothOf's, in node with no canvas): day 111 is on the left; its record is the circuit's flight of the mirrored LOOM, and the flight the day keeps is its", pa.flight.side === "L" && pa.record.side === "L"
        && eq(Wh.twoEyedRecordOf(pa.record), Wh.twoEyedRecordOf({ ...strip(tl), side: "L" })) && pa.record.takeoffFrame === tl.takeoffFrame
        && eq({ ...pa.flight, ms: null, setupMs: null }, { eyes: "both", side: "L", seed: 22, takeoff: true, frames: tl.frames, leadFrames: tl.leadFrames, takeoffFrame: tl.takeoffFrame, takeoffBy: ["L"], call: tl.call, vel: tl.vel,
            d4: E.d4Of3(tl), sides: tl.sides.map((x) => ({ label: x.label, nAct: x.nAct, spikes: x.spikes, spikeFrames: x.spikeFrames, firstSpikeFrame: x.firstSpikeFrame })), ms: null, setupMs: null }));
    ok("each frame's times: the frame's work on the clock, then the drawing, whole the two; the two CPU eyes' build timed before the first frame (setupMs); pace after each frame",
        pa.flight.ms.length === tl.frames && pa.flight.ms.every((m) => m.frame === 0.25 && m.draw === 0.25 && m.whole === 0.5) && pa.setupMs === 0.25 && pa.flight.setupMs === 0.25 && eq(paced, range(0, tl.frames - 1)));
}

sec("10. the node runner's try-out end to end (tools/flyDayEscapeRun.mjs --tryout, its workers), against this gate's own flights; the day with both eyes in node (flyDayCpuDay.dayOnCpu); stage 8's day on the same life");
let kj = null, day111 = null;
{
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "flyday10-")), out = path.join(dir, "tryout10.json");
    const r = spawnSync(process.execPath, [path.join(ENG, "tools", "flyDayEscapeRun.mjs"), "--tryout", "--out", out], { cwd: ENG, encoding: "utf8", timeout: 900000 });
    ok("the try-out exits 0, says it is the try-out, and prints no row", r.status === 0 && /wrote .*: 8 flights and 4 days \(TRYOUT: not the registered experiment\)/.test(r.stdout) && !/HOLDS|MISSES|VERDICT/.test(r.stdout), (r.stderr || "").slice(0, 300));
    kj = r.status === 0 ? JSON.parse(fs.readFileSync(out, "utf8")) : null;
    fs.rmSync(dir, { recursive: true, force: true });
    if (!kj) { say("no try-out file: the gate stops here"); finish(); }
    const sum = (w) => Array.from(w).reduce((a, b) => a + b, 0), s8sha = createHash("sha256").update(fs.readFileSync(path.join(ENG, X.files.stage8))).digest("hex");
    ok("the file: stage 10's node round, section 18, its registration, a try-out; the modules' sha256s as they are now; stage 8's node file by its sha256", kj.round === "fly-day-stage10" && kj.section === 18 && eq(kj.registration, E.REGISTRATION)
        && kj.path === "node" && kj.tryout === true && eq(kj.modules, RUN.shaOf(RUN.MODULES)) && eq(kj.stage8, { path: X.files.stage8, sha256: s8sha }));
    ok("the chains: the forage kit's files, PLASTIC draw 1's weights, the units (57 and 58), the LC4 units (31 and 42) and their weights' sums (18.1's)", eq(kj.files, committedKit().files) && eq(kj.weights, Array.from(W1))
        && eq(kj.nUnits, { R: 57, L: 58 }) && eq(kj.nLc4, { R: 31, L: 42 }) && eq(kj.weightSums, { R: { DNp02: 1159, DNp11: 826 }, L: { DNp02: 1395, DNp11: 1054 } })
        && eq(kj.weightSums, Object.fromEntries(LBL.map((l) => [l, { DNp02: sum(RO[l].weights.DNp02), DNp11: sum(RO[l].weights.DNp11) }]))));
    ok("the try-out's full days, the workers, the machine", eq(kj.fullDays, [100, 101, 110, 111]) && Number.isInteger(kj.workers) && kj.workers >= 1 && kj.machine.cores > 0 && kj.machine.load.before.length === 3 && kj.seconds > 0);
    const js = RUN.jobsOf(true).filter((j) => j.kind === "flight");
    ok("the 8 flights in the jobs' order, each whole (the reader's flightOk)", kj.flights.length === 8 && kj.flights.every((f, i) => f.side === js[i].side && f.seed === js[i].seed && f.jump === js[i].jump && AG.flightOk(f, f.side, f.seed, f.jump)));
    const F = (side, seed, jump) => kj.flights.find((f) => f.side === side && f.seed === seed && f.jump === jump), fc = F("R", 21, "circuit"), ft = F("R", 21, "true"), fl = F("L", 22, "circuit");
    const KS = ["label", "nAct", "spikes", "spikeFrames", "firstSpikeFrame"], sideOfRun = (x) => Object.fromEntries(KS.map((f) => [f, f === "spikeFrames" ? x.spikeFrames || null : x[f]]));
    ok("R 21 with the circuit's jump is this gate's flight: the takeoff, its fibers, the call and its drives, the velocity, each side's N_act and spikes, the angles, D4", fc.frames === tc.frames && fc.takeoffFrame === tc.takeoffFrame && eq(fc.takeoffBy, tc.takeoffBy)
        && eq(fc.call, tc.call) && eq(fc.vel, tc.vel) && eq(fc.sides, tc.sides.map(sideOfRun)) && eq(fc.theta, tc.theta) && eq(fc.thetaLoom, tc.thetaLoom) && eq(fc.d4, E.d4Of3(tc)));
    const dist = trail.map((e, k) => Math.hypot(pR.centres[k][0] - e[0], pR.centres[k][1] - e[1], pR.centres[k][2] - e[2]));
    ok("its distances: the eye to the ball's centre at every frame before the frame's move, the least after the takeoff, the last", eq(fc.dist, dist) && fc.closest === Math.min(...dist.slice(tc.takeoffFrame + 1)) && fc.last === dist[dist.length - 1]);
    ok("R 21 with stage 9's jump is flyDayBinocular.runThreat2's flight (no call, no velocity, no spike frames kept), its D4 flyDay.d4Of's", ft.takeoffFrame === t9.takeoffFrame && eq(ft.sides, t9.sides.map(sideOfRun)) && eq(ft.theta, t9.theta) && ft.call === null && ft.vel === null
        && eq(ft.d4, D.d4Of({ takeoffFrame: t9.takeoffFrame, records: t9.theta.map((theta) => ({ theta })), thetaLoom: pR.rows.map((x) => x.theta) })));
    ok("L 22 with the circuit's jump is this gate's mirrored flight", fl.takeoffFrame === tl.takeoffFrame && eq(fl.call, tl.call) && eq(fl.vel, tl.vel) && eq(fl.sides, tl.sides.map(sideOfRun)) && eq(fl.theta, tl.theta));
    ok("THREAT-SAME's rule holds on the try-out's 8 flights (each side, LOOMs 21 and 22): the circuit's jump equal to stage 9's up to the takeoff", E.threatSameRow(kj.flights, [21, 22]).held && E.threatSameRow(kj.flights, [21, 22]).per.length === 4);
    const D10 = (k) => kj.days.find((d) => d.k === k);
    ok("the 4 days: 100 and 101 on the right, 110 and 111 on the left, stage 4b's try-out lives; each whole, its two-eyed threat on its side, its clock's threat its frames, each in full",
        eq(kj.days.map((d) => d.k), [100, 101, 110, 111]) && kj.days.every((d, i) => d.kind === "day" && d.side === E.daySide(d.k) && eq(d.seeds, RUN.TRYOUT.days[i].seeds) && Wh.clockOk(d.clock) && d.clock[2].act === "threat"
            && d.clock[2].ticks === d.threat.record.frames && Wh.threatOk2({ ...d.threat.record, seed: d.seeds.threat, takeoff: true }, d.seeds.threat, true, d.side) && !!d.full && !!d.portrait && typeof d.portrait.hash === "string"));
    ok("day 100's threat is this gate's R 21 (its record twoEyedRecordOf's, its takeoff and D4), day 111's the mirrored 22", eq(D10(100).threat.record, Wh.twoEyedRecordOf(d21)) && D10(100).threat.takeoffFrame === d21.takeoffFrame && eq(D10(100).threat.d4, d21.d4)
        && eq(D10(111).threat.record, Wh.twoEyedRecordOf({ ...strip(tl), side: "L" })) && D10(111).threat.takeoffFrame === tl.takeoffFrame);
    ok("each day's threat is its seed's flight on its side (the takeoff frame and the call with its drives)", kj.days.every((d) => { const f = F(d.side, d.seeds.threat, "circuit"); return f.takeoffFrame === d.threat.takeoffFrame && eq(f.call, d.threat.record.call)
        && eq(f.sides.map((x) => x.spikeFrames), d.threat.record.sides.map((x) => x.spikeFrames)); }));
    const rest = (d) => ({ seeds: d.seeds, clock: d.clock, orient: d.orient, forage: d.forage, chase: d.chase, full: d.full });
    ok("the side changes nothing else: days 100 and 110 (one life, the LOOM on either side) have the same seeds, clock, orient life, forage, chase and full records; and 101 and 111", eq(rest(D10(100)), rest(D10(110))) && eq(rest(D10(101)), rest(D10(111))));
    // stage 8's day on the same life (ACTS-SAME's comparison, on a try-out life)
    const d8 = await RUN8.runDayJob({ k: 0, seeds: TRY4B.days[1], full: true }, RUN8.chainOf()), as = AG.actsSameRow({ days: [{ ...D10(111), k: 0 }] }, { days: [{ ...d8, k: 0 }] });
    ok("ACTS-SAME's comparison on a try-out life: stage 10's day 111 against stage 8's runner's day on the same life (the seeds, the clock, orient, forage, the chase, and in full)", as.days.length === 1 && as.days[0].held, JSON.stringify(as.days[0].miss));
    // the day with both eyes in node: dayOnCpu's BOTH branch, the act handed in (the page act's flight and record above)
    const calls = [], onActs = [], stub = { act: async (a) => { calls.push({ k: a.k, seed: a.seed, takeoff: a.takeoff, yieldEach: a.yieldEach }); return { flight: pa.flight, record: pa.record, setupMs: pa.setupMs }; } };
    day111 = await CD.dayOnCpu({ units: unitsR.map((u) => ({ x: u.x, y: u.y })), weights: W1, kit: KIT, k: 111, seeds: TRY4B.days[1], eyes: "both", both: stub, keyCheck: false, yieldEach: false, picture: false, onAct: (a, x) => { onActs.push([a, x]); } });
    ok("dayOnCpu with eyes both: the BOTH act once, on the day's LOOM with the takeoff on; its flight the day's threat, its record the day's (twoEyedRecordOf), its build the day's threatCpu", eq(calls, [{ k: 111, seed: 22, takeoff: true, yieldEach: false }])
        && day111.eyes === "both" && day111.threat === pa.flight && eq(day111.threatCpu, { setupMs: 0.25 }) && eq(day111.record.threat, Wh.twoEyedRecordOf(pa.record)) && onActs.some(([a, x]) => a === "threat" && x === pa.flight));
    ok("its acts' wall times: morning, forage, the threat, the chase and the evening, each a time (added after the sweep: 18.7)", ["morning", "forage", "threat", "chase", "evening"].every((a) => Number.isFinite(day111.actMs[a]) && day111.actMs[a] >= 0),
        JSON.stringify(day111.actMs));
    ok("its clock: the threat's span is its frames, between forage and the chase; the clock node's", Wh.clockOk(day111.clock) && day111.clock[2].act === "threat" && day111.clock[2].ticks === pa.record.frames && eq(day111.clock, D10(111).clock));
    ok("PAGE's rule on the try-out: the day's threat record and takeoff equal node's day 111", E.sameThreat({ record: day111.record.threat, takeoffFrame: day111.threat.takeoffFrame }, { record: D10(111).threat.record, takeoffFrame: D10(111).threat.takeoffFrame }));
    const n111 = D10(111), fo = card3Rows({ card: { days: [n111.full.forage] } }, { lives: [day111.forage] }), ch = card4Near({ card: { lives: [n111.full.chase] } }, { lives: [day111.chase] }), od = orientDiffs(day111, n111);
    ok("its other acts: forage by 10.3's C1 and the chase by 11.7's C1' equal node's day 111; the orient life's out bit for bit, the rest within 1e-9 (16.7's ORIENT)", fo.held && ch.held && od.outEqual && AG.SIX.every((f) => f === "out" || od.fields[f] <= 1e-9),
        `phi's largest ${od.phi.largest.toExponential(2)}`);
    const st = { ...stub, act: async () => ({ flight: pa.flight, record: { ...pa.record, seed: 21 }, setupMs: 1 }) };
    ok("dayOnCpu refuses an act whose record is not the day's LOOM (another seed), and with the Giant Fiber's output cut asks the act for no takeoff", await athrows(() => CD.dayOnCpu({ units: unitsR, weights: W1, kit: KIT, k: 111, seeds: TRY4B.days[1], eyes: "both", both: st,
        keyCheck: false, yieldEach: false, ticks: 30, middleAt: 20 }), /two-eyed threat is not its LOOM/) && await (async () => { const c2 = []; try { await CD.dayOnCpu({ units: unitsR, weights: W1, kit: KIT, k: 111, seeds: TRY4B.days[1], lesion: { gfCut: true }, eyes: "both",
        both: { act: async (a) => { c2.push(a.takeoff); throw new Error("stop here"); } }, keyCheck: false, yieldEach: false, ticks: 30, middleAt: 20 }); } catch (e) { return /stop here/.test(e.message) && eq(c2, [false]); } return false; })());
}

sec("11. the reader (tools/flyDayStage10Agg.mjs) on scripted files built from the try-out's flights and days: every row and branch of the verdict, the files' checks, the Brier score, the reported lines");
{
    // node's 40 flights: the try-out's flights of LOOM 22 on each side, relabelled; its 100 days: the try-out's day 111 relabelled (its record on the day's side); the page's 20: the day above, relabelled
    const tf = (side, jump) => kj.flights.find((f) => f.side === side && f.seed === 22 && f.jump === jump), nd = kj.days.find((d) => d.k === 111), sha8 = "ab".repeat(32);
    const flights = []; for (const side of X.sides) for (const seed of X.daySeeds) for (const jump of X.jumps) flights.push({ ...clone(tf(side, jump)), seed });
    const { full: ndFull, ...ndLite } = nd;
    const nodeDay = (k) => { const d = clone(ndLite), side = E.daySide(k); d.k = k; d.seeds = Wh.daySeeds(k); d.side = side; d.threat.record.side = side; if (X.fullDays.includes(k)) d.full = clone(ndFull); return d; };
    const pageDay = (k) => { const d = clone(day111), side = E.daySide(k); d.k = k; d.seeds = Wh.daySeeds(k); d.threat.seed = d.seeds.threat; d.threat.side = side; d.record.threat.side = side;
        d.threat.ms = d.threat.ms.map(() => ({ frame: 2, draw: 3, whole: 5 })); d.threat.setupMs = 400 + k; return d; };
    const node = { ...kj, tryout: false, stage8: { path: X.files.stage8, sha256: sha8 }, fullDays: X.fullDays.slice(), flights, days: range(0, 99).map(nodeDay) };
    const s8 = { round: "fly-day-stage8", section: 16, path: "node", tryout: false, days: node.days.map((d) => ({ kind: "day", k: d.k, seeds: d.seeds, clock: d.clock, orient: d.orient, forage: d.forage, chase: d.chase,
        portrait: { hash: "s8-" + d.k, segments: 1 }, ...(d.full ? { full: d.full } : {}) })) };
    const page = { skipped: false, failed: false, round: "fly-day-stage10", section: 18, registration: E.REGISTRATION, path: "page", tryout: false, device: null, browser: { userAgent: "scripted" },
        machine: { cores: 4, load: { before: [0.5, 0.5, 0.5], after: [1, 1, 1] } }, nUnits: { R: 57, L: 58 }, middleAt: DW.homeAt, ticksCut: null, days: X.pageDays.map(pageDay), pageErrors: [] };
    const rd10 = (o = {}) => AG.readStage10({ node, page, s8, s8Sha: sha8, s8page: null, modulesNow: [], ...o });
    const setF = (pred, f) => ({ node: { ...node, flights: node.flights.map((x) => (pred(x) ? f(clone(x)) : x)) } }), setND = (pred, f) => ({ node: { ...node, days: node.days.map((x) => (pred(x) ? f(clone(x)) : x)) } });
    const setPD = (pred, f) => ({ page: { ...page, days: page.days.map((x) => (pred(x) ? f(clone(x)) : x)) } }), setS8 = (pred, f) => ({ s8: { ...s8, days: s8.days.map((x) => (pred(x) ? f(clone(x)) : x)) } });
    const circ = (side, seeds) => (x) => x.side === side && seeds.includes(x.seed) && x.jump === "circuit", atK = (k) => (d) => d.k === k, callTo = (c) => (x) => { x.call.call = c; return x; };
    const f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2);

    const R0 = rd10(), L0 = R0.lines;
    ok("as built, every file's check passes and every row holds: SUPPORTED", R0.verdict === "SUPPORTED" && !!R0.rows && eq(Object.keys(R0.rows), X.rows) && Object.values(R0.rows).every((x) => x === true) && L0.includes("VERDICT: SUPPORTED"),
        L0.slice(0, 9).join(" | ").slice(0, 600));
    ok("the header, then the rows' lines in 18.3's order, each HOLDS, then the verdict and the Brier score", L0[0].startsWith("STAGE 10 (brain/FLY_DAY_DEMO_WIP.md section 18, registered at 84fdf0ec3)") && X.rows.every((r, i) => L0[1 + i].startsWith(r + " HOLDS"))
        && L0[8] === "VERDICT: SUPPORTED" && L0[9].startsWith("Brier score of 18.4's forecasts: 0.0600 over 8 (ACTS-SAME 0.97 -> 1, THREAT-SAME 0.98 -> 1, CALL-R 0.85 -> 1, CALL-L 0.7 -> 1, ESCAPE 0.93 -> 1, PAGE 0.95 -> 1, D3-BOTH 0.85 -> 1, SUPPORTED 0.42 -> 1)") && L0[10] === "Reported, not rows:");
    ok("the rows' counts: 100 of 100 days, 20 of 20 flights, BACKWARD on 10 of 10 each side with each seed's call, D4 on 20 of 20, 20 of 20 page days; D3-BOTH's median, p95, max and frames",
        L0[1].endsWith("on 100 of 100") && L0[2].endsWith("on 20 of 20") && L0[3] === `CALL-R HOLDS: BACKWARD on 10 of 10 right day LOOMs (bound 9): ${X.daySeeds.map((s) => s + " BACKWARD").join(", ")}`
        && L0[4] === `CALL-L HOLDS: BACKWARD on 10 of 10 mirrored day LOOMs (bound 9): ${X.daySeeds.map((s) => s + " BACKWARD").join(", ")}` && L0[5] === "ESCAPE HOLDS: D4 on 20 of 20 flights with the circuit's jump"
        && L0[6] === "PAGE HOLDS: the page's threat record, call, drives and takeoff equal node's on 20 of 20 days"
        && L0[7] === `D3-BOTH HOLDS: the page's whole threat frames with both eyes: median 5.00 ms (bound 16.7), p95 5.00 ms (bound 33), max 5.00 ms, 0 over 16.7 ms, over ${20 * day111.threat.frames} frames`, L0.slice(1, 8).join(" | ").slice(0, 400));
    // the reported lines
    const flightLine = (side, seed) => {
        const c = tf(side, "circuit"), t = tf(side, "true"), by = c.call.by, sp = c.takeoffBy.reduce((a, l) => ({ d02: a.d02 + by[l].DNp02, d11: a.d11 + by[l].DNp11 }), { d02: 0, d11: 0 });
        return `  ${side} ${seed}: takeoff ${c.takeoffFrame} by ${c.takeoffBy.join("+")}; drives (DNp02/DNp11) R ${f1(by.R.DNp02)}/${f1(by.R.DNp11)}, L ${f1(by.L.DNp02)}/${f1(by.L.DNp11)}; D02/D11 ${(sp.d02 / sp.d11).toFixed(4)}; ${c.call.call}`
            + `; D4 frame ${c.d4.frame} (stage 9's jump: ${t.d4.frame}); closest after the takeoff ${f2(c.closest)} cm (${f2(t.closest)}); last ${f2(c.last)} cm (${f2(t.last)}) [eye to the ball's centre]`;
    };
    ok("reported: each flight's takeoff, fibers, drives on each side, D02/D11 over the fibers that spiked, call, D4 frame and distances beside stage 9's jump's, in the sides' and seeds' order", L0[11] === flightLine("R", 11) && L0[30] === flightLine("L", 20)
        && X.sides.every((s, i) => X.daySeeds.every((seed, j) => L0[11 + 10 * i + j].startsWith(`  ${s} ${seed}: takeoff`))), `${L0[11]} || ${flightLine("R", 11)}`.slice(0, 600));
    const pairSame = (s) => tf(s, "circuit").sides.every((x, i) => x.firstSpikeFrame === tf(s, "true").sides[i].firstSpikeFrame), fwN = 10 * ((pairSame("R") ? 1 : 0) + (pairSame("L") ? 1 : 0));
    ok("reported: THREAT-SAME with the whole flights' first-spike frames", L0[31].startsWith(`  THREAT-SAME with the whole flights' first-spike frames (after the takeoff the jumps differ): equal on ${fwN} of 20`), L0[31]);
    ok("reported: the 100 days' calls by side and day by day; each day's threat against its seed's flight on its side (the try-out's mirrored day on the 50 left days only)", L0[32] === `  the 100 days: right {"BACKWARD":50}, left {"BACKWARD":50}; each day's call: ${"B".repeat(100)}`
        && L0[33] === "  each day's threat against its seed's flight on its side (the takeoff frame and the call with its drives): equal on 50 of 100", `${L0[32]} | ${L0[33]}`);
    const Ld = rd10(setND(atK(10), (d) => { d.threat.record.call.by.L.DNp02 += 1; return d; })).lines;
    ok("reported: a left day whose call's drive is not its flight's, at the same takeoff frame, is not counted (49 of 100; added after the sweep: 18.7)",
        Ld[33] === "  each day's threat against its seed's flight on its side (the takeoff frame and the call with its drives): equal on 49 of 100", Ld[33]);
    ok("reported: the two-eyed portraits, and against stage 8's one-eyed ones", L0[34] === `  the two-eyed portraits (day: hash/segments): ${range(0, 99).map((k) => `${k}:${nd.portrait.hash}/${nd.portrait.segments}`).join(" ")}`
        && L0[35] === "  the portraits against stage 8's one-eyed ones: the same hash on 0 of 100");
    const od = orientDiffs(pageDay(0), nodeDay(0)), oN = od.outEqual && AG.SIX.filter((x) => x !== "out").every((x) => od.fields[x] <= 1e-9) && od.phi.largest <= 1e-9 ? 10 : 0;
    ok("reported: the page's other acts against node's on the 10 days node ran in full (forage by C1, the chase by C1', the orient life by 16.7's ORIENT)", L0[36].startsWith(`  the page's other acts against node's, on the 10 page days node ran in full (0 to 9): forage (C1) 10, the chase (C1') 10, the orient life (16.7's ORIENT) ${oN}; out bit for bit on ${od.outEqual ? 10 : 0}; phi's largest angle `), L0[36]);
    ok("reported: the page's ticks and frames and the two CPU eyes' build; no stage-8 page line without its file; the machines", /^ {2}the page's ticks \(the morning and the evening, whole\): median [0-9.]+ ms, p95 [0-9.]+ ms over 30000; the threat's frames 5\.00 \/ 5\.00 ms over \d+; the two CPU eyes' build 400\.0 to 419\.0 ms$/.test(L0[37])
        && L0[38].startsWith(`  the machines: node's run ${kj.machine.cores} cores, load `) && L0[38].endsWith(`s on ${kj.workers} workers; the page's 4 cores, load 0.50/0.50/0.50 before, 1.00/1.00/1.00 after; the page's browser scripted`) && L0.length === 39, `${L0[37]} | ${L0[38]}`);
    const Rp = rd10({ s8page: { days: [{ orient: { whole: [1, 2, 3] }, threat: { ms: [{ whole: 4 }] } }] }, modulesNow: ["brain/flyDay.mjs"] });
    ok("reported: the node run's modules that differ from the files now (first, not a row), and stage 8's one-eyed page beside", Rp.verdict === "SUPPORTED" && Rp.lines[1] === "(reported) the node run's modules that differ from the files as they are now: brain/flyDay.mjs"
        && Rp.lines.includes("  beside stage 8's one-eyed page (its 10 days): ticks 2.00 / 3.00 ms over 3; the threat's frames 4.00 / 4.00 ms over 1"));
    ok("pageRow counts the page's days itself: the scripted 20 hold, and 19 of them, each held, miss (added after the sweep: 18.7)", AG.pageRow(node, page).held === true && AG.pageRow(node, page).days.length === 20
        && AG.pageRow(node, { ...page, days: page.days.slice(1) }).held === false && AG.pageRow(node, { ...page, days: page.days.slice(1) }).days.every((x) => x.held));
    ok("modulesChanged: none on the try-out's file; a sha256 that is not the file's now is named", eq(AG.modulesChanged(kj), []) && eq(AG.modulesChanged({ modules: { ...kj.modules, "brain/flyDay.mjs": "0".repeat(64) } }), ["brain/flyDay.mjs"]));

    // each row's branches
    const fwFlip = setF((x) => x.side === "L" && x.seed === 13 && x.jump === "true", (x) => { const s = x.sides[0]; s.firstSpikeFrame = x.frames - 1; s.spikes = [...s.spikes, (x.frames - 1) * STEP + 0.0005]; return x; });
    const ms = (fn) => setPD(() => true, (d) => { d.threat.ms = d.threat.ms.map((m, i) => ({ frame: 1, draw: 1, whole: fn(d, i) })); return d; });
    const flipUnit = (d) => { const a = d.record.threat.sides[1].active, s = a[100]; a[100] = (s[0] === "1" ? "0" : "1") + s.slice(1); return d; };
    const RV = [
        ["two right calls FORWARD: CALL-R misses (8 of 10)", setF(circ("R", [15, 20]), callTo("FORWARD")), { "CALL-R": false, "CALL-L": true }, "NOT SUPPORTED", (L) => L[3].startsWith("CALL-R MISSES: BACKWARD on 8 of 10") && L[3].includes("15 FORWARD")],
        ["one right call FORWARD: CALL-R holds (9 of 10)", setF(circ("R", [15]), callTo("FORWARD")), { "CALL-R": true }, "SUPPORTED", (L) => L[3].startsWith("CALL-R HOLDS: BACKWARD on 9 of 10")],
        ["two mirrored calls NONE: CALL-L misses", setF(circ("L", [11, 12]), callTo("NONE")), { "CALL-L": false, "CALL-R": true }, "NOT SUPPORTED", (L) => L[4].startsWith("CALL-L MISSES: BACKWARD on 8 of 10") && L[4].includes("11 NONE")],
        ["one D4 missed with the circuit's jump: ESCAPE misses", setF(circ("L", [17]), (x) => { x.d4.held = false; return x; }), { ESCAPE: false }, "NOT SUPPORTED", (L) => L[5] === "ESCAPE MISSES: D4 on 19 of 20 flights with the circuit's jump; missed: L 17"],
        ["a D4 missed with stage 9's jump counts for nothing", setF((x) => x.jump === "true" && x.seed === 12, (x) => { x.d4.held = false; return x; }), { ESCAPE: true }, "SUPPORTED", null],
        ["a stage-9 flight's N_act changed in the lead: THREAT-SAME misses: NOT WEIGHED", setF((x) => x.side === "R" && x.seed === 16 && x.jump === "true", (x) => { x.sides[0].nAct[LEAD] = x.sides[0].nAct[LEAD] === 0 ? 1 : 0; return x; }),
            { "THREAT-SAME": false }, "NOT WEIGHED", (L) => L[2] === "THREAT-SAME MISSES (integrity): the circuit's jump against stage 9's, up to and including the takeoff frame, on 19 of 20; missed: R 16 (nAct)"],
        ["a circuit flight's spike at the takeoff moved a frame on: THREAT-SAME misses", setF(circ("L", [19]), (x) => { x.sides[1].spikes[0] += 0.01; return x; }), { "THREAT-SAME": false }, "NOT WEIGHED", (L) => L[2].endsWith("missed: L 19 (spikes)")],
        ["a circuit flight's first spike a frame earlier, within the window, its spikes unchanged: THREAT-SAME misses", setF(circ("R", [14]), (x) => { x.sides[0].firstSpikeFrame -= 1; return x; }), { "THREAT-SAME": false }, "NOT WEIGHED",
            (L) => L[2].endsWith("missed: R 14 (first)")],
        ["a first spike after the takeoff, on stage 9's jump only: THREAT-SAME holds, the whole first spikes are reported", fwFlip, { "THREAT-SAME": true }, "SUPPORTED", (L) => L[31].includes(`equal on ${fwN - (pairSame("L") ? 1 : 0)} of 20`) && (!pairSame("L") || L[31].endsWith("; differ: L 13"))],
        ["stage 8's day 42 with another forage return: ACTS-SAME misses: NOT WEIGHED", setS8(atK(42), (d) => { d.forage.ret += 1; return d; }), { "ACTS-SAME": false }, "NOT WEIGHED", (L) => L[1].endsWith("on 99 of 100; missed: day 42 (forage)")],
        ["stage 8's day 3 with one tick's phi apart by 1e-12: ACTS-SAME misses on the full record", setS8(atK(3), (d) => { d.full.phi.morning[500] += 1e-12; return d; }), { "ACTS-SAME": false }, "NOT WEIGHED", (L) => L[1].endsWith("missed: day 3 (full)")],
        ["stage 8's day 60 with another threat span: ACTS-SAME misses on the clock", setS8(atK(60), (d) => { d.clock[2].ticks += 1; return d; }), { "ACTS-SAME": false }, "NOT WEIGHED", (L) => L[1].endsWith("missed: day 60 (clock)")],
        ["stage 8's day 70's seeds, 71's orient life, 72's chase: ACTS-SAME misses on each", { s8: { ...s8, days: s8.days.map((d) => (d.k === 70 ? { ...d, seeds: { ...d.seeds, chase: d.seeds.chase + 1 } } : d.k === 71 ? { ...d, orient: { ...d.orient, home: d.orient.home + 1e-9 } }
            : d.k === 72 ? { ...d, chase: { ...d.chase, inFront: d.chase.inFront + 1 } } : d)) } }, { "ACTS-SAME": false }, "NOT WEIGHED", (L) => L[1].endsWith("missed: day 70 (seeds), day 71 (orient), day 72 (chase)")],
        ["a page day's left unit at one frame: PAGE misses", setPD(atK(13), flipUnit), { PAGE: false }, "NOT SUPPORTED", (L) => L[6].endsWith("on 19 of 20 days; missed: days 13")],
        ["a page day's drive, takeoff frame or spike frames: PAGE misses on each", { page: { ...page, days: page.days.map((d) => { if (![5, 8, 2].includes(d.k)) return d; const x = clone(d); if (x.k === 5) x.record.threat.call.by.L.DNp02 *= 1.0000001; if (x.k === 8) x.threat.takeoffFrame += 1;
            if (x.k === 2) x.record.threat.sides[1].spikeFrames = x.record.threat.sides[1].spikeFrames.slice(1); return x; }) } }, { PAGE: false }, "NOT SUPPORTED", (L) => L[6].endsWith("on 17 of 20 days; missed: days 2, 5, 8")],
        ["D3-BOTH at the bounds: every frame 16.7 ms", ms(() => 16.7), { "D3-BOTH": true }, "SUPPORTED", (L) => L[7].includes("median 16.70 ms (bound 16.7), p95 16.70 ms (bound 33), max 16.70 ms, 0 over 16.7 ms")],
        ["D3-BOTH's median over: every frame 16.71 ms", ms(() => 16.71), { "D3-BOTH": false }, "NOT SUPPORTED", (L) => L[7].startsWith("D3-BOTH MISSES") && L[7].includes(`${20 * day111.threat.frames} over 16.7 ms`)],
        ["D3-BOTH's p95: one day's frames all 34 ms (5% of them) holds, two days' misses", ms((d) => (d.k === 4 ? 34 : 5)), { "D3-BOTH": true }, "SUPPORTED", (L) => L[7].includes("median 5.00 ms (bound 16.7), p95 5.00 ms (bound 33), max 34.00 ms")],
        ["D3-BOTH's p95 over: two days' frames all 34 ms", ms((d) => (d.k === 4 || d.k === 9 ? 34 : 5)), { "D3-BOTH": false }, "NOT SUPPORTED", (L) => L[7].includes(`p95 34.00 ms (bound 33), max 34.00 ms, ${2 * day111.threat.frames} over 16.7 ms`)],
    ];
    const rvBad = [];
    for (const [name, args, rows, verdict, lineOk] of RV) { const r = rd10(args); if (r.verdict !== verdict || !r.rows || Object.entries(rows).some(([k, v]) => r.rows[k] !== v) || (lineOk && !lineOk(r.lines))) rvBad.push(`${name} -> ${r.verdict} | ${r.lines.slice(1, 8).join(" | ").slice(0, 300)}`); }
    ok(`each row's branches and the verdict's (${RV.length}): ` + RV.map((x) => x[0]).join("; "), rvBad.length === 0, rvBad.join(" || ").slice(0, 900));
    const B1 = AG.brierOf({ ...R0.rows }, "SUPPORTED"), B2 = AG.brierOf({ ...R0.rows, "ACTS-SAME": false }, "NOT WEIGHED"), B3 = AG.brierOf({ ...R0.rows, "CALL-R": false }, "NOT SUPPORTED");
    ok("the Brier score: (1 - p)^2 averaged over the seven rows and SUPPORTED's; SUPPORTED's term only when the verdict is weighed (0.0600125, 0.1548143 over 7, 0.1275125)", B1.n === 8 && Math.abs(B1.score - 0.0600125) < 1e-12
        && B2.n === 7 && !B2.terms.some((t) => t.row === "SUPPORTED") && Math.abs(B2.score - 1.0837 / 7) < 1e-12 && B3.n === 8 && Math.abs(B3.score - 0.1275125) < 1e-12 && eq(B3.terms.map((t) => t.row), [...X.rows, "SUPPORTED"]),
        `${B1.score} ${B2.score} ${B3.score}`);

    // the files' checks: each refused file is weighed not at all
    const NV = [
        ["a try-out", { node: { ...node, tryout: true } }, "a TRYOUT node file"], ["another round", { node: { ...node, round: "fly-day-stage9" } }, "not stage 10's node run"], ["another section", { node: { ...node, section: 17 } }, "not stage 10's node run"],
        ["the page's path", { node: { ...node, path: "page" } }, "not stage 10's node run"], ["another registration", { node: { ...node, registration: { ...node.registration, registeredAt: "2f819e461" } } }, "registration is not section 18's"],
        ["a module's sha256 that is not one", { node: { ...node, modules: { ...node.modules, "brain/flyDayEscape.mjs": "x" } } }, "modules' sha256s"], ["another stage-8 file", { node: { ...node, stage8: { path: "brain/flyDay-stage9.json", sha256: sha8 } } }, "stage 8's node file and its sha256"],
        ["other full days", { node: { ...node, fullDays: range(0, 8) } }, "full days are not 0 to 9"], ["other units", { node: { ...node, nUnits: { R: 57, L: 57 } } }, "units are not the right's 57"],
        ["other LC4 units", { node: { ...node, nLc4: { R: 31, L: 41 } } }, "units are not the right's 57"], ["a flight missing", { node: { ...node, flights: node.flights.slice(1) } }, "the flights are not"],
        ["two flights swapped", { node: { ...node, flights: [node.flights[1], node.flights[0], ...node.flights.slice(2)] } }, "the flights are not"],
        ["a circuit flight's call window", setF(circ("R", [11]), (x) => { x.call.from = 0; return x; }), "the flights are not"], ["a call without the left side's drives", setF(circ("R", [12]), (x) => { delete x.call.by.L; return x; }), "the flights are not"],
        ["a circuit flight with no velocity", setF(circ("L", [13]), (x) => { x.vel = null; return x; }), "the flights are not"], ["a stage-9 flight with a call", setF((x) => x.jump === "true" && x.seed === 14, (x) => { x.call = clone(tf("R", "circuit").call); return x; }), "the flights are not"],
        ["a flight's lead", setF(circ("L", [15]), (x) => { x.leadFrames = 0; return x; }), "the flights are not"], ["N_act over the side's units", setF(circ("R", [16]), (x) => { x.sides[0].nAct[60] = 58; return x; }), "the flights are not"],
        ["no distances", setF(circ("R", [17]), (x) => { delete x.dist; return x; }), "the flights are not"], ["a spike frame off the flight", setF(circ("L", [18]), (x) => { x.sides[1].spikeFrames = [x.frames]; return x; }), "the flights are not"],
        ["a takeoff by no side", setF(circ("R", [19]), (x) => { x.takeoffBy = ["X"]; return x; }), "the flights are not"],
        ["a stage-9 flight with a velocity", setF((x) => x.side === "R" && x.seed === 18 && x.jump === "true", (x) => { x.vel = [0, 60, 0]; return x; }), "the flights are not"],
        ["a stage-9 flight with no takeoff that names its fibers", setF((x) => x.side === "L" && x.seed === 15 && x.jump === "true", (x) => { x.takeoffFrame = null; return x; }), "the flights are not"],
        ["a stage-9 flight's lead (no call to tell it)", setF((x) => x.side === "R" && x.seed === 13 && x.jump === "true", (x) => { x.leadFrames = 0; return x; }), "the flights are not"],
        ["a circuit flight's drive that is not a number", setF(circ("L", [14]), (x) => { x.call.by.L.DNp02 = String(x.call.by.L.DNp02); return x; }), "the flights are not"],
        ["a day's forage flowers a visit short", setND(atK(3), (d) => { d.forage.flowers = d.forage.flowers.slice(1); return d; }), "the days are not 0 to 99"],
        ["a day's threat span a tick longer than its record, the clock still whole (the chase and the evening a tick later)", setND(atK(6), (d) => { const c = d.clock; c[2].ticks += 1; c[2].to += 1;
            for (const x of c.slice(3)) { x.from += 1; x.to += 1; } if (!Wh.clockOk(c)) throw new Error("the scripted clock is not whole"); return d; }), "the days are not 0 to 99"],
        ["a full day's chase trace a tick short", setND(atK(1), (d) => { d.full.chase.trace.e = d.full.chase.trace.e.slice(1); return d; }), "the days are not 0 to 99"], ["the angles a frame short", setF(circ("R", [20]), (x) => { x.theta = x.theta.slice(1); return x; }), "the flights are not"],
        ["a day missing", { node: { ...node, days: node.days.slice(0, 99) } }, "the days are not 0 to 99"], ["day 12 on the right", setND(atK(12), (d) => { d.side = "R"; d.threat.record.side = "R"; return d; }), "the days are not 0 to 99"],
        ["day 30's seeds", setND(atK(30), (d) => { d.seeds = { ...d.seeds, threat: d.seeds.threat === 20 ? 11 : d.seeds.threat + 1 }; return d; }), "the days are not 0 to 99"], ["day 5's threat span", setND(atK(5), (d) => { d.clock[2].ticks += 1; return d; }), "the days are not 0 to 99"],
        ["day 6's record on the other side", setND(atK(6), (d) => { d.threat.record.side = "L"; return d; }), "the days are not 0 to 99"],
        ["day 7's record with 58 right units", setND(atK(7), (d) => { d.threat.record.sides[0].active = d.threat.record.sides[0].active.map((a) => a + "0"); return d; }), "the days are not 0 to 99"],
        ["day 8's call window", setND(atK(8), (d) => { d.threat.record.call.to -= 1; return d; }), "the days are not 0 to 99"], ["day 9's takeoff not whole", setND(atK(9), (d) => { d.threat.takeoffFrame += 0.5; return d; }), "the days are not 0 to 99"],
        ["day 10 in full", setND(atK(10), (d) => { d.full = clone(ndFull); return d; }), "the days are not 0 to 99"], ["day 9 not in full", setND(atK(9), (d) => { delete d.full; return d; }), "the days are not 0 to 99"],
        ["day 3's orient life a field short", setND(atK(3), (d) => { delete d.orient.wobble; return d; }), "the days are not 0 to 99"], ["day 4's forage decisions a visit short", setND(atK(4), (d) => { d.forage.g = d.forage.g.slice(1); return d; }), "the days are not 0 to 99"],
        ["day 11's chase a score short", setND(atK(11), (d) => { delete d.chase.least; return d; }), "the days are not 0 to 99"], ["day 13 with no portrait", setND(atK(13), (d) => { delete d.portrait; return d; }), "the days are not 0 to 99"],
        ["day 14 with no D4", setND(atK(14), (d) => { delete d.threat.d4; return d; }), "the days are not 0 to 99"], ["day 2's full record a tick short", setND(atK(2), (d) => { d.full.phi.morning = d.full.phi.morning.slice(1); return d; }), "the days are not 0 to 99"],
        ["day 15 a flight", setND(atK(15), (d) => { d.kind = "flight"; return d; }), "the days are not 0 to 99"],
    ];
    const PV = [
        ["a try-out", { page: { ...page, tryout: true } }, "a TRYOUT page file"], ["another round", { page: { ...page, round: "fly-day-stage8" } }, "not stage 10's page run"], ["node's path", { page: { ...page, path: "node" } }, "not stage 10's page run"],
        ["another section", { page: { ...page, section: 16 } }, "not stage 10's page run"], ["another registration", { page: { ...page, registration: { ...page.registration, registeredAt: "x" } } }, "the page file's registration"],
        ["a device", { page: { ...page, device: "webgpu" } }, "asked for a device"], ["other units", { page: { ...page, nUnits: { R: 57, L: 57 } } }, "units, middle or cut"], ["another middle", { page: { ...page, middleAt: 20 } }, "units, middle or cut"],
        ["a cut", { page: { ...page, ticksCut: 40 } }, "units, middle or cut"], ["an error", { page: { ...page, pageErrors: ["boom"] } }, "the page reported errors"], ["no error list", { page: { ...page, pageErrors: undefined } }, "the page reported errors"],
        ["a day missing", { page: { ...page, days: page.days.slice(0, 19) } }, "the days are not 18.2's page days"], ["two days swapped", { page: { ...page, days: [page.days[1], page.days[0], ...page.days.slice(2)] } }, "the days are not 18.2's page days"],
        ["one eye", setPD(atK(3), (d) => { d.eyes = "one"; return d; }), "the days are not 18.2's page days"], ["the card", setPD(atK(4), (d) => { d.eye = "card"; return d; }), "the days are not 18.2's page days"],
        ["stopped early", setPD(atK(5), (d) => { d.early = true; return d; }), "the days are not 18.2's page days"], ["the fiber's output cut", setPD(atK(6), (d) => { d.lesion.gfCut = true; return d; }), "the days are not 18.2's page days"],
        ["a chase class silenced", setPD(atK(6), (d) => { d.lesion.chase = [1]; return d; }), "the days are not 18.2's page days"], ["forage's teachers silenced", setPD(atK(7), (d) => { d.lesion.forage = [1]; return d; }), "the days are not 18.2's page days"],
        ["day 12's threat on the right", setPD(atK(12), (d) => { d.threat.side = "R"; return d; }), "the days are not 18.2's page days"], ["another seed", setPD(atK(7), (d) => { d.threat.seed += 1; return d; }), "the days are not 18.2's page days"],
        ["a frame's time missing", setPD(atK(8), (d) => { d.threat.ms.pop(); return d; }), "the days are not 18.2's page days"], ["a frame's whole missing", setPD(atK(9), (d) => { delete d.threat.ms[10].whole; return d; }), "the days are not 18.2's page days"],
        ["no build time", setPD(atK(10), (d) => { delete d.threat.setupMs; return d; }), "the days are not 18.2's page days"], ["the record's frames", setPD(atK(11), (d) => { d.record.threat.frames += 1; return d; }), "the days are not 18.2's page days"],
        ["the orient life a tick short", setPD(atK(13), (d) => { d.orient.whole.pop(); return d; }), "the days are not 18.2's page days"], ["the morning a tick short", setPD(atK(14), (d) => { d.record.morning.phi.pop(); return d; }), "the days are not 18.2's page days"],
        ["the evening a tick short", setPD(atK(14), (d) => { d.record.evening.phi.pop(); return d; }), "the days are not 18.2's page days"], ["the threat's span", setPD(atK(15), (d) => { d.clock[2].ticks -= 1; return d; }), "the days are not 18.2's page days"],
        ["day 16's seeds", setPD(atK(16), (d) => { d.seeds = { ...d.seeds, chase: d.seeds.chase + 1 }; return d; }), "the days are not 18.2's page days"], ["a forage visit short", setPD(atK(17), (d) => { d.forage.visits.pop(); return d; }), "the days are not 18.2's page days"],
        ["no chase trace", setPD(atK(18), (d) => { delete d.chase.trace; return d; }), "the days are not 18.2's page days"], ["no portrait segments", setPD(atK(19), (d) => { delete d.portrait.segments; return d; }), "the days are not 18.2's page days"],
        ["the record's left units 57", setPD(atK(0), (d) => { d.record.threat.sides[1].active = d.record.threat.sides[1].active.map((a) => a.slice(1)); return d; }), "the days are not 18.2's page days"],
        ["day 12's threat and its record both on the right (the record agreeing with the threat)", setPD(atK(12), (d) => { d.threat.side = "R"; d.record.threat.side = "R"; return d; }), "the days are not 18.2's page days"],
        ["the record a frame shorter than the threat, the record whole", setPD(atK(11), (d) => { const r = d.record.threat; r.frames -= 1; for (const x of r.sides) { x.active = x.active.slice(0, r.frames); x.spikeFrames = x.spikeFrames.filter((f) => f < r.frames); }
            if (!Wh.threatOk2({ ...r, seed: d.seeds.threat, takeoff: true }, d.seeds.threat, true, d.threat.side)) throw new Error("the scripted record is not whole"); return d; }), "the days are not 18.2's page days"],
        ["the threat's eyes", setPD(atK(1), (d) => { d.threat.eyes = "one"; return d; }), "the days are not 18.2's page days"],
    ];
    const SV = [["stage 8's file not the one recorded", { s8Sha: "cd".repeat(32) }, "its sha256 differs"], ["stage 8's another round", { s8: { ...s8, round: "fly-day-stage4b" } }, "not stage 8's registered node run of 100 days"],
        ["stage 8's a try-out", { s8: { ...s8, tryout: true } }, "not stage 8's registered node run of 100 days"], ["stage 8's the page's path", { s8: { ...s8, path: "page" } }, "not stage 8's registered node run of 100 days"],
        ["stage 8's 99 days", { s8: { ...s8, days: s8.days.slice(1) } }, "not stage 8's registered node run of 100 days"]];
    const refused = (args, who, text) => { const r = rd10(args); return r.verdict === "NOT WEIGHED" && r.rows === null && r.lines[1] === "THE FILES' CHECKS FAILED: nothing is weighed." && r.lines.some((l) => l.startsWith(`  ${who}: `) && l.includes(text)) && !r.lines.some((l) => /HOLDS|MISSES|^VERDICT/.test(l)); };
    const nvBad = NV.filter(([, a, t]) => !refused(a, "node", t)).map((x) => x[0]), pvBad = PV.filter(([, a, t]) => !refused(a, "page", t)).map((x) => x[0]), svBad = SV.filter(([, a, t]) => !refused(a, "stage 8", t)).map((x) => x[0]);
    ok(`the node file's checks refuse each (${NV.length}): ` + NV.map((x) => x[0]).join(", "), nvBad.length === 0, JSON.stringify(nvBad));
    ok(`the page file's checks refuse each (${PV.length}): ` + PV.map((x) => x[0]).join(", "), pvBad.length === 0, JSON.stringify(pvBad));
    ok(`stage 8's file's checks refuse each (${SV.length}): ` + SV.map((x) => x[0]).join(", "), svBad.length === 0, JSON.stringify(svBad));
    const rn = rd10({ node: { ...node, tryout: true }, s8Sha: "cd".repeat(32), page: { ...page, tryout: true } });
    ok("with the node file refused, stage 8's is not checked (no line of it); the page's lines come too", rn.verdict === "NOT WEIGHED" && rn.lines.some((l) => l.startsWith("  node: a TRYOUT")) && rn.lines.some((l) => l.startsWith("  page: a TRYOUT"))
        && !rn.lines.some((l) => l.startsWith("  stage 8: ")));
    ok("the reader's integrity functions answer as the reading does: the scripted files pass, the try-out's are refused", AG.nodeIntegrity(node).ok && AG.pageIntegrity(page).ok && AG.stage8Ok(s8, sha8, node).ok && !AG.nodeIntegrity(kj).ok
        && AG.nodeIntegrity(kj).bad[0] === "a TRYOUT node file: not the registered experiment");
    // the command: its arguments and its files (stage 8's committed node file read by its bytes' sha256)
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "flyday10r-")), np = path.join(dir, "node.json"), pp = path.join(dir, "page.json"), AGP = path.join(ENG, "tools", "flyDayStage10Agg.mjs");
    fs.writeFileSync(pp, JSON.stringify(page)); fs.writeFileSync(np, JSON.stringify(kj));
    const r1 = spawnSync(process.execPath, [AGP, np, pp], { cwd: ENG, encoding: "utf8", timeout: 300000 }), r0 = spawnSync(process.execPath, [AGP], { cwd: ENG, encoding: "utf8", timeout: 60000 });
    fs.writeFileSync(np, JSON.stringify({ ...node, stage8: kj.stage8 }));
    const r2 = spawnSync(process.execPath, [AGP, np, pp], { cwd: ENG, encoding: "utf8", timeout: 300000 });
    fs.writeFileSync(np, JSON.stringify({ ...node, stage8: { ...kj.stage8, sha256: "ab".repeat(32) } }));
    const r3 = spawnSync(process.execPath, [AGP, np, pp], { cwd: ENG, encoding: "utf8", timeout: 300000 });
    fs.rmSync(dir, { recursive: true, force: true });
    ok("the command: the try-out's node file is refused and nothing weighed; with no files, the usage and exit 2", r1.status === 0 && r1.stdout.includes("THE FILES' CHECKS FAILED: nothing is weighed.") && r1.stdout.includes("  node: a TRYOUT node file: not the registered experiment")
        && !/VERDICT/.test(r1.stdout) && r0.status === 2 && /usage: node tools\/flyDayStage10Agg\.mjs <node json> <page json>/.test(r0.stderr), (r1.stderr || "").slice(0, 200));
    ok("the command reads stage 8's committed node file by its bytes: with the sha256 the try-out recorded, stage 8's check passes and the rows are read (the scripted days are not stage 8's: ACTS-SAME misses)",
        r2.status === 0 && !r2.stdout.includes("THE FILES' CHECKS FAILED") && r2.stdout.includes("ACTS-SAME MISSES (integrity)") && r2.stdout.includes("VERDICT: NOT WEIGHED"), (r2.stderr || r2.stdout.split("\n").slice(0, 3).join(" | ")).slice(0, 300));
    ok("the command: with a sha256 that is not stage 8's committed file's, stage 8's check refuses it and nothing is weighed (added after the sweep: 18.7)", r3.status === 0 && r3.stdout.includes("THE FILES' CHECKS FAILED: nothing is weighed.")
        && r3.stdout.includes("  stage 8: stage 8's node file is not the one the node run recorded (its sha256 differs)") && !/VERDICT/.test(r3.stdout), (r3.stderr || r3.stdout.split("\n").slice(0, 3).join(" | ")).slice(0, 300));
}

finish();
