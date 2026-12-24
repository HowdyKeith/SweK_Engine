// WebGLEngine/tools/ship/flyDayBinocular-selfcheck.mjs -- UNNUMBERED. The PURE gate of A Day in the Life, stage 9 (brain/FLY_DAY_DEMO_WIP.md section 17): brain/flyDayBinocular.mjs (the constants,
// the flights and their paths, the mirrored path, the chains and sides, runThreat2 and the day's one-eyed flight, the rows), the node runner tools/flyDayBinocularRun.mjs (its pure parts, and its try-out end
// to end with its workers) and the reader tools/flyDayStage9Agg.mjs (scripted files: every row, every branch of the verdict, the file's checks, the reported lines; and the runner's try-out file).
// EVERY FLIGHT FLOWN HERE IS A TRY-OUT: the day's try-out LOOM 21 and seed 123. Sections 1 to 6 fly nothing, and if any of their checks fails the gate stops before section 7, so a change that turned the
// try-out into registered flights (the try-out's seeds, the flights, the jobs) stops here unflown. The runner is spawned only as --tryout (its refusals are argsOf's, checked in section 5).
// SABOTAGE LOG: tools/flyDayBinocularSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as BI from "../../brain/flyDayBinocular.mjs";
import * as D from "../../brain/flyDay.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as Cpu from "../../brain/flyDayCpuEye.mjs";
import * as CD from "../../brain/flyDayCpuDay.mjs";
import * as RUN from "../flyDayBinocularRun.mjs";
import * as AG from "../flyDayStage9Agg.mjs";
import { loadUnits } from "./flyEyeLattice.mjs";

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
const bitEq = (a, b) => !!a && !!b && a.length === b.length && Array.from(a).every((x, i) => Object.is(x, b[i]));
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const clone = (x) => JSON.parse(JSON.stringify(x));
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");
const finish = () => { finished = true; console.log(`\n${n - fails}/${n} checks pass`); if (fails) console.log(`${fails} FAILED`); process.exit(fails ? 1 : 0); };
const BN = BI.BINOCULAR, KINDS = ["loom", "recede", "pass"], STEP = D.DAY_THREAT.step, PIX = B.FRAME.w * B.FRAME.h;

sec("1. the constants (17.2 to 17.4) and the note's section 17");
{
    ok("the registration: section 17 of the note, committed at 2f819e461, rows DAY-SAME, MIRROR, BLIND, LEFT, CROSS, AHEAD",
        eq(BI.REGISTRATION, { note: "brain/FLY_DAY_DEMO_WIP.md", section: 17, registeredAt: "2f819e461", rows: ["DAY-SAME", "MIRROR", "BLIND", "LEFT", "CROSS", "AHEAD"] }) && BN.note === "brain/FLY_DAY_DEMO_WIP.md");
    ok("the integrity rows DAY-SAME, MIRROR and BLIND; the verdict's LEFT and CROSS", eq(BN.integrity, ["DAY-SAME", "MIRROR", "BLIND"]) && eq(BN.verdictRows, ["LEFT", "CROSS"]));
    ok("the PLAIN arm, the sky lead, the takeoff on, the three kinds; the groups and side labels", BN.arm === "plain" && BN.lead === "sky" && BN.takeoff === true && eq(BN.kinds, KINDS)
        && eq(BN.groups, ["DAY", "RIGHT", "LEFT", "AHEAD"]) && eq(BN.labels, ["R", "L", "Lr"]));
    ok("the seeds: the day's LOOMs 11 to 20, 111 to 120 registered, the try-outs 121 to 125, the throwaways 106 to 110; the try-out flies 21 and 123",
        eq(BN.daySeeds, range(11, 20)) && eq(BN.seeds, range(111, 120)) && eq(BN.tryoutSeeds, range(121, 125)) && eq(BN.throwaways, range(106, 110)) && eq(BN.tryout, { day: 21, seed: 123 }));
    ok("AHEAD turns the LOOM by -60 degrees", BN.aheadShift === -60);
    ok("17.4's forecasts", eq(BN.forecasts, { "DAY-SAME": 0.97, MIRROR: 0.88, BLIND: 0.99, LEFT: 0.85, CROSS: 0.88, AHEAD: 0.40, SUPPORTED: 0.63 }));
    ok("17.1's far-frame lists: every PASS, RECEDEs 115 and 118, 111 at the edge; the try-outs' PASSes and RECEDE 123",
        eq(BN.seen, { pass: range(111, 120), recede: [115, 118], recedeEdge: [111] }) && eq(BN.seenTryout, { pass: range(121, 125), recede: [123], recedeEdge: [] }));
    ok("the run's file", eq(BN.files, { run: "brain/flyDay-stage9.json" }));
    const NOTE = read("brain/FLY_DAY_DEMO_WIP.md"), i17 = NOTE.indexOf("## 17. STAGE 9 REGISTRATION"), S17 = i17 >= 0 ? NOTE.slice(i17, NOTE.indexOf("### 17.6", i17)) : "";
    const f4 = S17.slice(S17.indexOf("### 17.4"), S17.indexOf("### 17.5")), table = Object.fromEntries([...f4.matchAll(/^\| ([A-Z-]+) \| (\d+)% \|/gm)].map((m) => [m[1], Number(m[2]) / 100]));
    ok("the note's 17.4 table is BINOCULAR's forecasts", eq(table, BN.forecasts), JSON.stringify(table));
    ok("the note's 17.2 and 17.3: the 150 flights, the seeds, the rows", S17.includes("- **150 flights in all:** DAY 20, RIGHT 60, LEFT 60, AHEAD 10.") && S17.includes("111 to 120 are registered. The try-outs are 121 to 125.")
        && ["| **DAY-SAME** (integrity) |", "| **MIRROR** (integrity) |", "| **BLIND** (integrity) |", "| **LEFT** |", "| **CROSS** |", "| **AHEAD** |"].every((r) => S17.includes(r))
        && S17.includes("- **AHEAD is scored on its own.** It is not in the verdict."));
}

sec("2. the flights (17.2) and their paths (drawn, not flown)");
{
    const FL = BI.flightsOf(false), FT = BI.flightsOf(true), keys = FL.map(BI.keyOf), by = (g) => FL.filter((f) => f.group === g);
    ok("150 flights: DAY 20, RIGHT 60, LEFT 60, AHEAD 10, each named once", FL.length === 150 && by("DAY").length === 20 && by("RIGHT").length === 60 && by("LEFT").length === 60 && by("AHEAD").length === 10 && new Set(keys).size === 150);
    ok("a flight's name: group/kind/seed/eyes", BI.keyOf({ group: "LEFT", kind: "pass", seed: 117, eyes: "mirror" }) === "LEFT/pass/117/mirror");
    ok("DAY: the day's 10 LOOMs, each with one eye and then both", eq(by("DAY").map(BI.keyOf), range(11, 20).flatMap((s) => [`DAY/loom/${s}/one`, `DAY/loom/${s}/both`])));
    ok("RIGHT: kind by kind, seed by seed, with both eyes and then the right eye alone", eq(by("RIGHT").map(BI.keyOf), KINDS.flatMap((k) => range(111, 120).flatMap((s) => [`RIGHT/${k}/${s}/both`, `RIGHT/${k}/${s}/right`]))));
    ok("LEFT: the same, with both eyes and then the left eye alone with the right's units", eq(by("LEFT").map(BI.keyOf), KINDS.flatMap((k) => range(111, 120).flatMap((s) => [`LEFT/${k}/${s}/both`, `LEFT/${k}/${s}/mirror`]))));
    ok("AHEAD: the 10 LOOMs, with both eyes", eq(by("AHEAD").map(BI.keyOf), range(111, 120).map((s) => `AHEAD/loom/${s}/both`)));
    ok("the order: DAY, RIGHT, LEFT, AHEAD", eq([...new Set(FL.map((f) => f.group))], ["DAY", "RIGHT", "LEFT", "AHEAD"]) && keys.indexOf("RIGHT/loom/111/both") === 20 && keys.indexOf("LEFT/loom/111/both") === 80 && keys.indexOf("AHEAD/loom/111/both") === 140);
    ok("the try-out: 15 flights in the same order, on 21 and 123 only", eq(FT.map(BI.keyOf), ["DAY/loom/21/one", "DAY/loom/21/both", ...KINDS.flatMap((k) => [`RIGHT/${k}/123/both`, `RIGHT/${k}/123/right`]),
        ...KINDS.flatMap((k) => [`LEFT/${k}/123/both`, `LEFT/${k}/123/mirror`]), "AHEAD/loom/123/both"]));
    ok("no registered seed among the try-out's flights, and no try-out seed among the registered", FT.every((f) => ![...BN.daySeeds, ...BN.seeds].includes(f.seed)) && FL.every((f) => ![21, 22, ...BN.tryoutSeeds, ...BN.throwaways].includes(f.seed)));
    // the paths: on the try-out seed 123 and the throwaway 106
    const P0 = V.makePose(), r = D.DAY_THREAT.r, z0 = P0.eye[2];
    let rightOk = true, leftOk = true, mirrorOk = true, bodyOk = true;
    for (const kind of KINDS) for (const seed of [123, 106]) {
        const spec = D.threatSpec(kind, seed), ref = D.threatPath(spec, P0, "sky"), pr = BI.pathOf("RIGHT", kind, seed), pl = BI.pathOf("LEFT", kind, seed);
        rightOk = rightOk && eq(pr.spec, spec) && eq(pr.rows, ref.rows) && eq(pr.centres, ref.centres) && pr.leadFrames === 50 && eq(pr.P0, P0);
        leftOk = leftOk && eq(pl.spec, spec) && pl.rows.length === ref.rows.length && pl.leadFrames === 50 && eq(pl.P0, P0)
            && pl.rows.every((row, k) => Object.is(row.az, -ref.rows[k].az) && row.el === ref.rows[k].el && row.dist === ref.rows[k].dist && row.theta === ref.rows[k].theta && row.lead === ref.rows[k].lead)
            && pl.rows.slice(0, 50).every((row) => row.az === 120 && row.dist === 1000);
        mirrorOk = mirrorOk && pl.centres.every((c, k) => { const a = ref.centres[k]; return Math.abs(c[0] - a[0]) < 1e-12 && Math.abs(c[1] - a[1]) < 1e-12 && Math.abs((c[2] - z0) + (a[2] - z0)) < 1e-12; });
        bodyOk = bodyOk && pl.centres.every((c, k) => eq(c, V.bodyAt(P0, pl.rows[k].az, pl.rows[k].el, pl.rows[k].dist, r).c));
    }
    ok("RIGHT's path is flyDay.threatPath's from the fly's first pose with the sky lead (try-out seed 123 and throwaway 106, each kind)", rightOk);
    ok("LEFT's path: every row's azimuth negated (the hidden ball's to +120), its elevation, distance and angle kept", leftOk);
    ok("LEFT's centres are bodyAt's at its rows, each the RIGHT centre mirrored about the eye's plane (z), within 1e-12", mirrorOk && bodyOk);
    const pd = BI.pathOf("DAY", "loom", 21), rd = D.threatPath(D.threatSpec("loom", 21), P0, "sky");
    ok("DAY's path is threatPath's too (the try-out LOOM 21)", eq(pd.rows, rd.rows) && eq(pd.centres, rd.centres) && pd.leadFrames === 50);
    const pa = BI.pathOf("AHEAD", "loom", 123), sa = D.threatSpec("loom", 123), ra = D.threatPath({ ...sa, az: sa.az - 60 }, P0, "sky");
    ok("AHEAD's path: the LOOM turned by -60 degrees, the day's hidden ball at -120", pa.spec.az === sa.az - 60 && pa.spec.el === sa.el && pa.spec.speed === sa.speed && eq(pa.rows, ra.rows) && eq(pa.centres, ra.centres) && pa.rows[0].az === -120);
    ok("pathOf refuses another group, and a RECEDE or PASS for DAY or AHEAD", throws(() => BI.pathOf("BACK", "loom", 123), /group BACK/) && throws(() => BI.pathOf("DAY", "pass", 21), /LOOMs only/)
        && throws(() => BI.pathOf("AHEAD", "recede", 123), /LOOMs only/));
}

sec("3. the chains, the sides, the changed pixels");
const R = BI.chainOf("R"), L = BI.chainOf("L"), uR = loadUnits("R"), uL = loadUnits("L");
const sR = BI.sideOf("R", R, uR), sL = BI.sideOf("L", L, uL), sLr = BI.sideOf("Lr", L, uR);
{
    const eR = F.makeEye(), eL = F.mirrorEye(F.makeEye());
    ok("the right chain: the generic right eye and its mosaic map", R.name === "R" && R.eye.side === "right" && bitEq(R.eye.dirs, eR.dirs) && bitEq(R.map.idx, B.makeFrameMap(eR, "mosaic").idx));
    ok("the left chain: the right eye's mirror image (each direction's y negated) and its own mosaic map, the right's pixel for pixel (the mirror is exact in the frame)", L.name === "L" && L.eye.side === "left"
        && bitEq(L.eye.dirs, eL.dirs) && Array.from({ length: eR.n }, (_, k) => Object.is(L.eye.dirs[3 * k + 1], -eR.dirs[3 * k + 1])).every(Boolean) && bitEq(L.map.idx, B.makeFrameMap(eL, "mosaic").idx) && bitEq(L.map.idx, R.map.idx));
    // each chain's CPU eye is its own eye's: a ball at a throwaway place (azimuth 40, elevation 10, 20 cm) and its mirror
    const P = V.makePose(), ball = (az) => D.worldScene(V.bodyAt(P, az, 10, 20, D.DAY_THREAT.r).c);
    const vR = R.cpu.view(ball(40), P).values, vL = L.cpu.view(ball(-40), P).values;
    ok("each chain's CPU eye is stage 6's on its own eye (a throwaway ball and its mirror)", bitEq(vR, Cpu.makeCpuEye(eR).view(ball(40), P).values) && bitEq(vL, Cpu.makeCpuEye(eL).view(ball(-40), P).values)
        && !bitEq(R.cpu.view(ball(-40), P).values, vL));
    ok("chainOf refuses another name", throws(() => BI.chainOf("X"), /R or L/));
    ok("the units: the right's 57 and the left's 58 (loadUnits)", uR.length === 57 && uL.length === 58);
    ok("a side: its label, chain, units (their x and y, copied) and count", sR.label === "R" && sR.chain === R && sR.nUnits === 57 && eq(sR.units, uR.map((u) => ({ x: u.x, y: u.y }))) && sR.units[0] !== uR[0]
        && sL.chain === L && sL.nUnits === 58 && eq(sL.units, uL.map((u) => ({ x: u.x, y: u.y }))) && sLr.chain === L && sLr.nUnits === 57 && eq(sLr.units, sR.units));
    ok("sideOf refuses R on the left eye, L or Lr on the right, another label, no units, no chain", throws(() => BI.sideOf("R", L, uR)) && throws(() => BI.sideOf("L", R, uL)) && throws(() => BI.sideOf("Lr", R, uR))
        && throws(() => BI.sideOf("X", R, uR), /label X/) && throws(() => BI.sideOf("R", R, []), /units/) && throws(() => BI.sideOf("R", null, uR), /chain/));
    ok("changedOf counts the pixels that differ, a NaN equal to a NaN, 0 to -0", BI.changedOf([1, 2, 3], [1, 2, 3]) === 0 && BI.changedOf([1, 2, 4], [1, 2, 3]) === 1 && BI.changedOf([1, 2, 3], [1, 2, 4]) === 1
        && BI.changedOf([NaN, 2], [NaN, 2]) === 0 && BI.changedOf([NaN, 2], [1, 2]) === 1 && BI.changedOf([1, 2], [NaN, 2]) === 1 && BI.changedOf([0, 5], [-0, 6]) === 1 && BI.changedOf(new Float32Array([9, 9, 9]), new Float32Array([1, 9, 2])) === 2);
}

// ---- made-up flights (sections 4 and 6): 60 frames, the lead 50; a near side on a LOOM spikes once; the far frame sees part of the ball on 17.1's flights; one spike a frame at (k + 0.25) steps ----------
const FR = 60, at = (k) => (k + 0.25) * STEP;
const series = (o = {}) => Array.from({ length: FR }, (_, k) => (k in o ? o[k] : 0));
const seenFrom = (a, b, v = 100) => Object.fromEntries(range(a, b).map((k) => [k, v]));
const side = (label, o = {}) => ({ label, nAct: series(o.nAct || {}), changed: series(o.changed || {}), spikes: (o.spikes || []).map(at), firstSpikeFrame: o.spikes && o.spikes.length ? o.spikes[0] : null });
function flight(group, kind, seed, eyes, sides, extra = {}) {
    const firsts = sides.map((s) => s.firstSpikeFrame).filter((x) => x !== null), off = firsts.length ? Math.min(...firsts) : null;
    return { group, kind, seed, eyes, frames: FR, leadFrames: 50, takeoffFrame: off, takeoffBy: off === null ? null : sides.filter((s) => s.firstSpikeFrame === off).map((s) => s.label),
        theta: group === "DAY" && eyes === "one" ? null : new Array(FR).fill(10), sides, ...extra };
}
const retake = (f) => { const g = flight(f.group, f.kind, f.seed, f.eyes, f.sides); f.takeoffFrame = g.takeoffFrame; f.takeoffBy = g.takeoffBy; return f; };   // after a side was changed
const near = (lb, kind, k = 55) => (kind === "loom" ? side(lb, { nAct: { [k]: 1, [k + 1]: 1 }, changed: seenFrom(50, FR - 1), spikes: [k] }) : side(lb, { changed: seenFrom(50, FR - 1) }));
function mkRun({ tryout = false } = {}) {
    const S = AG.seedsOf(tryout), fl = [], far = (lb, kind, seed) => ((kind === "pass" && S.seen.pass.includes(seed)) || (kind === "recede" && S.seen.recede.includes(seed)) ? side(lb, { changed: seenFrom(50, 52) }) : side(lb));
    for (const seed of S.days) { fl.push(flight("DAY", "loom", seed, "one", [near("R", "loom")])); fl.push(flight("DAY", "loom", seed, "both", [near("R", "loom"), side("L")])); }
    for (const kind of KINDS) for (const seed of S.seeds) { fl.push(flight("RIGHT", kind, seed, "both", [near("R", kind), far("L", kind, seed)])); fl.push(flight("RIGHT", kind, seed, "right", [near("R", kind)])); }
    for (const kind of KINDS) for (const seed of S.seeds) {
        fl.push(flight("LEFT", kind, seed, "both", [far("R", kind, seed), near("L", kind, 56)]));
        fl.push(flight("LEFT", kind, seed, "mirror", [near("Lr", kind)], { valueDiff: { max: 1e-3, frame: 55, cell: 7, frames: FR } }));
    }
    for (const seed of S.seeds) fl.push(flight("AHEAD", "loom", seed, "both", [side("R", { changed: seenFrom(50, FR - 1) }), near("L", "loom", 57)]));
    return { round: "fly-day-stage9", section: 17, registration: clone(BI.REGISTRATION), path: "node", tryout, modules: RUN.shaOf(RUN.MODULES), nUnits: { R: 57, L: 58 }, flights: fl, workers: 4, seconds: 321.5 };
}
const fOf = (run, g, k, s, e) => run.flights.find((f) => f.group === g && f.kind === k && f.seed === s && f.eyes === e);
const sOf = (f, lb) => f.sides.find((s) => s.label === lb);

sec("4. the rows' helpers (17.3) on made-up flights");
{
    const base = mkRun().flights;
    const ds = BI.daySameRow(base), mi = BI.mirrorRow(base), bl = BI.blindRow(base), le = BI.leftRow(base), cr = BI.crossRow(base), ah = BI.aheadRow(base);
    ok("on the made-up flights every row holds", ds.held && mi.held && bl.held && le.held && cr.held && ah.held && ds.per.length === 10 && mi.per.length === 30 && le.per.length === 10 && cr.per.length === 60 && ah.per.length === 10);
    ok("BLIND counts the sides whose frame never changed: 46 here (each LOOM's far side, and each RECEDE's but 115's and 118's)", bl.sides === 46 && bl.miss.length === 0);
    const mut = (fn) => { const x = clone(base); fn(x); return x; }, F2 = (x, g, k, s, e) => x.find((f) => f.group === g && f.kind === k && f.seed === s && f.eyes === e);
    ok("DAY-SAME misses on one frame's N_act, on the spikes, on the takeoff frame, on a left spike; each part named", (() => {
        const a = BI.daySameRow(mut((x) => { sOf(F2(x, "DAY", "loom", 13, "both"), "R").nAct[52] = 1; })), b = BI.daySameRow(mut((x) => { sOf(F2(x, "DAY", "loom", 14, "both"), "R").spikes.push(at(58)); }));
        const c = BI.daySameRow(mut((x) => { F2(x, "DAY", "loom", 15, "both").takeoffFrame = 54; })), d = BI.daySameRow(mut((x) => { sOf(F2(x, "DAY", "loom", 16, "both"), "L").spikes = [at(58)]; }));
        return !a.held && !a.per.find((p) => p.seed === 13).nAct && !b.held && !b.per.find((p) => p.seed === 14).spikes && !c.held && !c.per.find((p) => p.seed === 15).takeoff && !d.held && !d.per.find((p) => p.seed === 16).leftSilent
            && a.per.filter((p) => !p.held).length === 1;
    })());
    ok("DAY-SAME misses when a flight is not there", !BI.daySameRow(base.filter((f) => BI.keyOf(f) !== "DAY/loom/20/one")).held && !BI.daySameRow([]).held);
    ok("MIRROR misses on one frame's N_act, on the spikes, on the takeoff frame (each named); and when the mirror flight is not there", (() => {
        const a = BI.mirrorRow(mut((x) => { sOf(F2(x, "LEFT", "recede", 112, "mirror"), "Lr").nAct[57] = 1; })), b = BI.mirrorRow(mut((x) => { sOf(F2(x, "LEFT", "loom", 113, "mirror"), "Lr").spikes.push(at(59)); }));
        const c = BI.mirrorRow(mut((x) => { F2(x, "LEFT", "pass", 114, "mirror").takeoffFrame = 51; })), d = BI.mirrorRow(base.filter((f) => BI.keyOf(f) !== "LEFT/pass/120/mirror"));
        return !a.held && !a.per.find((p) => p.kind === "recede" && p.seed === 112).nAct && !b.held && !b.per.find((p) => p.kind === "loom" && p.seed === 113).spikes
            && !c.held && !c.per.find((p) => p.kind === "pass" && p.seed === 114).takeoff && !d.held && a.per.filter((p) => !p.held).length === 1;
    })());
    ok("BLIND misses on a blind side that counts a unit, or that spikes; a side that saw the ball may count", (() => {
        const a = BI.blindRow(mut((x) => { sOf(F2(x, "RIGHT", "loom", 111, "both"), "L").nAct[53] = 1; })), b = BI.blindRow(mut((x) => { sOf(F2(x, "LEFT", "loom", 119, "both"), "R").spikes = [at(58)]; }));
        const c = BI.blindRow(mut((x) => { const s = sOf(F2(x, "RIGHT", "pass", 111, "both"), "L"); s.nAct[51] = 2; }));
        return !a.held && eq(a.miss, ["RIGHT/loom/111/both:L"]) && !b.held && eq(b.miss, ["LEFT/loom/119/both:R"]) && c.held && c.sides === 46;
    })());
    ok("LEFT misses with no takeoff, or a takeoff by the right fiber alone; it holds on one by both", (() => {
        const a = BI.leftRow(mut((x) => { const f = F2(x, "LEFT", "loom", 114, "both"); f.takeoffFrame = null; f.takeoffBy = null; })), b = BI.leftRow(mut((x) => { F2(x, "LEFT", "loom", 115, "both").takeoffBy = ["R"]; }));
        const c = BI.leftRow(mut((x) => { F2(x, "LEFT", "loom", 116, "both").takeoffBy = ["R", "L"]; }));
        return !a.held && !a.per.find((p) => p.seed === 114).held && !b.held && b.per.find((p) => p.seed === 115).takeoffFrame === 56 && c.held && a.per.find((p) => p.seed === 111).beforeLast;
    })());
    ok("CROSS misses on a far spike, on either side's flights; a near spike is no miss; the far frames seen and the far N_act on them", (() => {
        const a = BI.crossRow(mut((x) => { sOf(F2(x, "RIGHT", "pass", 117, "both"), "L").spikes = [at(52)]; })), b = BI.crossRow(mut((x) => { sOf(F2(x, "LEFT", "recede", 118, "both"), "R").spikes = [at(51)]; }));
        const c = BI.crossRow(mut((x) => { sOf(F2(x, "RIGHT", "recede", 113, "both"), "R").spikes = [at(58)]; })), d = BI.crossRow(mut((x) => { sOf(F2(x, "LEFT", "pass", 112, "both"), "R").nAct[51] = 3; }));
        const p = d.per.find((q) => q.group === "LEFT" && q.kind === "pass" && q.seed === 112);
        return !a.held && a.per.find((q) => q.group === "RIGHT" && q.kind === "pass" && q.seed === 117).spikes === 1 && !b.held && c.held && eq(p.seenFrames, [50, 51, 52]) && p.nActSeen === 3
            && eq(d.per.find((q) => q.group === "RIGHT" && q.kind === "loom" && q.seed === 111).seenFrames, []) && cr.per.filter((q) => q.seenFrames.length > 0).length === 24;
    })());
    ok("AHEAD misses with no takeoff; its first frames per side", (() => {
        const a = BI.aheadRow(mut((x) => { const f = F2(x, "AHEAD", "loom", 116, "both"); f.takeoffFrame = null; f.takeoffBy = null; }));
        return !a.held && !a.per.find((p) => p.seed === 116).held && eq(ah.per[0].first, { R: null, L: 57 }) && ah.per[0].takeoffFrame === 57 && eq(ah.per[0].takeoffBy, ["L"]);
    })());
    const V0 = (o) => BI.verdictOf({ daySame: true, mirror: true, blind: true, left: true, cross: true, ...o });
    ok("the verdict: SUPPORTED; NOT SUPPORTED on LEFT or CROSS missing; NOT WEIGHED on any integrity row missing", V0({}) === "SUPPORTED" && V0({ left: false }) === "NOT SUPPORTED" && V0({ cross: false }) === "NOT SUPPORTED"
        && V0({ left: false, cross: false }) === "NOT SUPPORTED" && V0({ daySame: false }) === "NOT WEIGHED" && V0({ mirror: false }) === "NOT WEIGHED" && V0({ blind: false }) === "NOT WEIGHED" && V0({ blind: false, left: false }) === "NOT WEIGHED");
    ok("finderOf finds a flight by its name, or null", BI.finderOf(base)("AHEAD", "loom", 117, "both") === base.find((f) => BI.keyOf(f) === "AHEAD/loom/117/both") && BI.finderOf(base)("AHEAD", "loom", 121, "both") === null);
}

sec("5. the runner's pure parts (tools/flyDayBinocularRun.mjs)");
{
    const JR = RUN.jobsOf(false), JT = RUN.jobsOf(true);
    ok("the registered jobs: the 10 day LOOMs, the 30 kind-and-seed pairs, the 10 AHEAD LOOMs", JR.length === 50 && eq(JR.slice(0, 10), range(11, 20).map((seed) => ({ kind: "day", seed })))
        && eq(JR.slice(10, 40), KINDS.flatMap((threat) => range(111, 120).map((seed) => ({ kind: "pair", threat, seed })))) && eq(JR.slice(40), range(111, 120).map((seed) => ({ kind: "ahead", seed }))));
    ok("the try-out's jobs: the day's 21, the three kinds at 123, AHEAD 123", eq(JT, [{ kind: "day", seed: 21 }, ...KINDS.map((threat) => ({ kind: "pair", threat, seed: 123 })), { kind: "ahead", seed: 123 }]));
    const FT = BI.flightsOf(true), fake = FT.map((f) => ({ ...f, x: 1 }));
    ok("assemble puts the results in flightsOf's order", eq(RUN.assemble(FT, [...fake].reverse()).map(BI.keyOf), FT.map(BI.keyOf)) && RUN.assemble(FT, fake)[3] === fake[3]);
    ok("assemble refuses a missing flight, a doubled one, and one no job asked for", throws(() => RUN.assemble(FT, fake.slice(1)), /came back missing/) && throws(() => RUN.assemble(FT, [...fake, fake[4]]), /came back twice/)
        && throws(() => RUN.assemble(FT, [...fake, { group: "AHEAD", kind: "loom", seed: 124, eyes: "both" }]), /no job asked for/));
    const A = RUN.argsOf, cores = Math.min(4, os.cpus().length);
    ok("argsOf takes --registered or --tryout with --out, and --workers", eq(A(["--registered", "--out", "x.json"]), { ok: true, out: "x.json", tryout: false, workers: cores })
        && eq(A(["--tryout", "--out", "y.json", "--workers", "2"]), { ok: true, out: "y.json", tryout: true, workers: 2 }) && eq(A(["--out", "z.json", "--tryout"]), { ok: true, out: "z.json", tryout: true, workers: cores }));
    const refused = [[], ["--out", "x"], ["--tryout"], ["--registered", "--tryout", "--out", "x"], ["--tryout", "--out", "--workers", "2"], ["--tryout", "--out", "x", "--workers", "0"], ["--tryout", "--out", "x", "--workers", "1.5"],
        ["--tryout", "--out", "x", "--workers"], ["--tryout", "--out", "x", "--fast"]].filter((a) => A(a).ok !== false);
    ok("argsOf refuses: neither or both of --registered and --tryout, no --out, --out followed by a flag, --workers 0, 1.5 or none, an unknown flag", refused.length === 0, refused.map((a) => a.join(" ")).join(" | "));
    ok("valueDiff: the largest difference, its frame and cell; a NaN against a NaN none, against a number Infinity; frames of another length refused", eq(RUN.valueDiff([[0, 1], [2, 3]], [[0, 1.5], [2, 3]]), { max: 0.5, frame: 0, cell: 1, frames: 2 })
        && eq(RUN.valueDiff([[1, 2], [3, 5]], [[1.25, 2], [3, 4]]), { max: 1, frame: 1, cell: 1, frames: 2 }) && eq(RUN.valueDiff([[NaN]], [[NaN]]), { max: 0, frame: null, cell: null, frames: 1 })
        && RUN.valueDiff([[NaN, 1]], [[1, 1]]).max === Infinity && RUN.valueDiff([[1, 1]], [[1, NaN]]).cell === 1 && throws(() => RUN.valueDiff([[1]], [[1, 2]]), /frame 0/) && throws(() => RUN.valueDiff([[1]], [])));
    ok("the file's modules: the stage's own and every module a flight is made of, the units' file among them", eq(RUN.MODULES, ["brain/flyDayBinocular.mjs", "brain/flyDayCpuDay.mjs", "brain/flyDayCpuEye.mjs", "brain/flyDayStealth.mjs",
        "brain/flyDay.mjs", "brain/flyEngineView.mjs", "brain/flyEyeView.mjs", "brain/flyEyeToFrame.mjs", "brain/flyModelFast.mjs", "brain/flyEmdLplc2Gf.mjs", "tools/ship/flyEyeLattice.mjs", "vendor/male-cns/giant-fiber-visual-retinotopy.json"])
        && Object.values(RUN.shaOf(RUN.MODULES)).every((h) => /^[0-9a-f]{64}$/.test(h)) && RUN.shaOf(["brain/flyDay.mjs"], () => "abc")["brain/flyDay.mjs"] === "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    const imports = [...read("brain/flyDayBinocular.mjs").matchAll(/^import .* from "\.\/([^"]+)";$/gm)].map((m) => `brain/${m[1]}`);
    ok("every module brain/flyDayBinocular.mjs imports is in the list", imports.length === 7 && imports.every((m) => RUN.MODULES.includes(m)), imports.join(", "));
    const src = read("tools/flyDayBinocularRun.mjs");
    ok("the worker's last word counts its results, and the parent waits for each worker's close and refuses a short count (read in its text)", src.includes('process.send({ kind: "done", w, n }, () => process.disconnect());')
        && src.includes('ch.on("close", (code) => (code === 0 && done && done.n === got.length ? resolve(got)') && src.includes('[w, k, tryout] = [Number(a[1]), Number(a[2]), a[3] === "1"]') && src.includes('String(workers), tryout ? "1" : "0"]'));
    ok("the command's main refuses by argsOf before it builds anything", src.indexOf('if (!A.ok) { console.error("usage:') > src.indexOf("const A = argsOf(a);") && src.indexOf('if (!A.ok) { console.error("usage:') < src.indexOf("const { out, tryout, workers } = A"));
}

sec("6. the reader (tools/flyDayStage9Agg.mjs) on scripted files: every row, every branch of the verdict, the file's checks, the reported lines");
{
    const run = mkRun(), integ = AG.runIntegrity(run);
    ok("the made-up file passes the file's checks", integ.ok, integ.bad.join(" | "));
    const R0 = AG.readStage9({ run, modulesNow: [] }), L0 = R0.lines.join("\n");
    ok("on it every row holds, and the verdict is SUPPORTED", R0.verdict === "SUPPORTED" && ["daySame", "mirror", "blind", "left", "cross", "ahead"].every((r) => R0.rows[r].held));
    const want = ["[flyDayStage9Agg] stage 9 (section 17): both eyes, both Giant Fibers", "THE RUN FILE:", "  ok     the file is stage 9's registered run: 150 flights, whole, in 17.2's order",
        "  the run's modules are the files as they are now: yes (reported, not checked)",
        "DAY-SAME (integrity) HOLDS: the day's 10 LOOMs with both eyes against one eye: the right's N_act equal at every frame on 10, its spikes on 10, the takeoff frame on 10; the left fiber silent on 10",
        "MIRROR (integrity) HOLDS: the left eye alone with the right's 57 units on the 30 LEFT flights against the right eye alone on RIGHT's: N_act equal at every frame on 30, the spikes on 30, the takeoff frame on 30",
        "BLIND (integrity) HOLDS: 46 of the 230 sides never saw the ball (their frame equal to its sky frame on every frame); every one with N_act 0 at every frame and no spike",
        "LEFT HOLDS: the 10 LEFT LOOMs with both eyes: took off on 10, on a frame on which the left fiber spiked on 10",
        "CROSS HOLDS: no far-fiber spike on 60 of 60 (the left on RIGHT's 30: 30; the right on LEFT's 30: 30)",
        "AHEAD HOLDS: the 10 AHEAD LOOMs with both eyes took off on 10 (scored on its own, not in the verdict)", "VERDICT: SUPPORTED", "REPORTED:"];
    ok("the reading's lines: the file, the six rows, the verdict, then the reported lines", eq(R0.lines.slice(0, want.length), want), R0.lines.slice(0, want.length).find((l, i) => l !== want[i]));
    ok("the reported lines: RIGHT's LOOMs, the RECEDEs' and PASSes' takeoffs, each LOOM LEFT against RIGHT, the difference", L0.includes(`  RIGHT's LOOMs, the takeoff frame with the right eye alone / with both (by): ${range(111, 120).map((s) => `${s} 55/55 (R)`).join(", ")}; the same on 10 of 10`)
        && L0.includes(`  the RECEDEs' takeoffs with both eyes, RIGHT/LEFT (frame, or none): ${range(111, 120).map((s) => `${s} none/none`).join(", ")}; took off: RIGHT 0, LEFT 0 of 10`) && L0.includes("  the PASSes' takeoffs with both eyes")
        && L0.includes(`  each LOOM with both eyes, LEFT / RIGHT on the same seed: the takeoff frame (the first spike's), its fiber and the predator's angle there: ${range(111, 120).map((s) => `${s} 56 by L at 10.0 deg / 55 by R at 10.0 deg`).join("; ")}`)
        && L0.includes(`  LEFT's takeoff frame less RIGHT's, by seed: ${range(111, 120).map((s) => `${s} 1`).join(", ")}; from 1 to 1`));
    ok("the reported lines: each side's N_act peak, by group, kind and eyes (15 lines)", L0.includes("  each side's N_act peak, by seed:\n    DAY loom one: R 1 1 1 1 1 1 1 1 1 1\n    DAY loom both: R 1 1 1 1 1 1 1 1 1 1; L 0 0 0 0 0 0 0 0 0 0\n    RIGHT loom both:")
        && R0.lines.filter((l) => /^ {4}(DAY|RIGHT|LEFT|AHEAD) (loom|recede|pass) (one|both|right|mirror): /.test(l)).length === 15 && L0.includes("    LEFT loom mirror: Lr 1 1 1 1 1 1 1 1 1 1") && L0.includes("    AHEAD loom both: R 0 0 0 0 0 0 0 0 0 0; L 1 1 1 1 1 1 1 1 1 1"));
    ok("the reported lines: CROSS's far frames, each against 17.1's list", L0.includes("  CROSS's far frames that differ from their sky frame (with both eyes): on 24 of 60 flights")
        && L0.includes("    RIGHT recede 115: the L frame on 3 frames (50 to 52); its N_act at most 0 on them and 0 on the flight; 0 spikes") && L0.includes("    LEFT pass 120: the R frame on 3 frames (50 to 52);")
        && L0.includes("  against 17.1's list (every PASS, RECEDEs 115 and 118, 111 at the edge): the same; at the edge: RIGHT recede 111 not seen, LEFT recede 111 not seen"));
    ok("the reported lines: AHEAD's first fibers, its angle, MIRROR's largest difference, the run", L0.includes(`  AHEAD, the first spike frame R/L and which fiber spiked first: ${range(111, 120).map((s) => `${s} none/57 L first`).join(", ")}; R first on 0, L first on 10, the same frame on 0, neither on 0; both fibers spiked on 0`)
        && L0.includes("  AHEAD's angle at the takeoff: 10.0 to 10.0 deg") && L0.includes("  MIRROR's largest difference between a left cell's value on a mirrored flight and the right cell's on the original: 0.00100 (loom 111, frame 55, cell 7); by kind loom 0.00100, recede 0.00100, pass 0.00100")
        && R0.lines[R0.lines.length - 1] === "  the run: 321.5 s on 4 workers");
    // the reported lines move with the flights
    const V2 = mkRun();
    retake(Object.assign(fOf(V2, "RIGHT", "loom", 112, "both"), { sides: [near("R", "loom", 54), side("L")] }));
    retake(Object.assign(fOf(V2, "RIGHT", "recede", 113, "both"), { sides: [side("R", { changed: seenFrom(50, FR - 1), nAct: { 58: 1 }, spikes: [58] }), side("L")] }));
    retake(Object.assign(fOf(V2, "AHEAD", "loom", 114, "both"), { sides: [near("R", "loom", 53), near("L", "loom", 57)] }));
    retake(Object.assign(fOf(V2, "AHEAD", "loom", 115, "both"), { sides: [near("R", "loom", 57), near("L", "loom", 57)] }));
    fOf(V2, "LEFT", "pass", 117, "mirror").valueDiff = { max: 0.25, frame: 53, cell: 99, frames: FR };
    fOf(V2, "RIGHT", "loom", 114, "both").sides[1] = side("L", { changed: { 55: 5 } });
    fOf(V2, "LEFT", "pass", 120, "both").sides[0] = side("R");
    fOf(V2, "RIGHT", "recede", 111, "both").sides[1] = side("L", { changed: { 50: 2 } });
    const R2 = AG.readStage9({ run: V2, modulesNow: ["brain/flyDay.mjs"] }), L2 = R2.lines.join("\n");
    ok("... the variant is still whole, still SUPPORTED", AG.runIntegrity(V2).ok && R2.verdict === "SUPPORTED", AG.runIntegrity(V2).bad.join(" | "));
    ok("... RIGHT's LOOM 112 one frame apart, RECEDE 113's takeoff, a changed module", L2.includes("112 55/54 (R)") && L2.includes("; the same on 9 of 10") && L2.includes(", 113 58/none,") && L2.includes("took off: RIGHT 1, LEFT 0 of 10")
        && L2.includes("  the run's modules are the files as they are now: NO (brain/flyDay.mjs) (reported, not checked)") && L2.includes("112 56 by L at 10.0 deg / 54 by R at 10.0 deg") && L2.includes("112 2, "));
    ok("... AHEAD R first on one, the same frame on one, both spiked on two", L2.includes(", 114 53/57 R first, 115 57/57 the same frame,") && L2.includes("; R first on 1, L first on 8, the same frame on 1, neither on 0; both fibers spiked on 2"));
    ok("... MIRROR's largest difference found where it is", L2.includes("on the original: 0.250 (pass 117, frame 53, cell 99); by kind loom 0.00100, recede 0.00100, pass 0.250"));
    ok("... a far frame seen off 17.1's list, one on it not seen, the edge seen", L2.includes("  against 17.1's list (every PASS, RECEDEs 115 and 118, 111 at the edge): NOT the same; also seen: RIGHT loom 114; not seen: LEFT pass 120; at the edge: RIGHT recede 111 seen, LEFT recede 111 not seen")
        && L2.includes("    RIGHT loom 114: the L frame on 1 frame (55); its N_act at most 0 on them and 0 on the flight; 0 spikes") && !L2.includes("    LEFT pass 120:"));
    // every branch of the verdict, through the reader
    const RV = (fn) => { const x = mkRun(); fn(x); return AG.readStage9({ run: x, modulesNow: null }); };
    const noRows = (r) => !r.lines.some((l) => /^(LEFT|CROSS|AHEAD) (HOLDS|MISSES)/.test(l)) && r.lines.includes("VERDICT: NOT WEIGHED (an integrity row missed)") && r.lines.includes("REPORTED:");
    const a = RV((x) => { sOf(fOf(x, "DAY", "loom", 13, "both"), "R").nAct[52] = 1; }), b = RV((x) => { sOf(fOf(x, "LEFT", "loom", 113, "mirror"), "Lr").nAct[57] = 1; });
    const c = RV((x) => { sOf(fOf(x, "RIGHT", "loom", 111, "both"), "L").nAct[53] = 1; }), d = RV((x) => { const f = fOf(x, "DAY", "loom", 16, "both"); f.sides[1] = side("L", { changed: seenFrom(50, 52), nAct: { 58: 1 }, spikes: [58] }); });
    ok("an integrity row missing (DAY-SAME, MIRROR, BLIND; DAY-SAME by a left spike): NOT WEIGHED, the rows after it not printed, the reported lines printed", a.verdict === "NOT WEIGHED" && noRows(a) && a.lines.some((l) => l.startsWith("DAY-SAME (integrity) MISSES:") && l.endsWith("; missed on 13"))
        && b.verdict === "NOT WEIGHED" && noRows(b) && b.lines.some((l) => l.startsWith("MIRROR (integrity) MISSES:") && l.endsWith("; missed on loom 113")) && c.verdict === "NOT WEIGHED" && noRows(c)
        && c.lines.some((l) => l === "BLIND (integrity) MISSES: 46 of the 230 sides never saw the ball (their frame equal to its sky frame on every frame); moved on RIGHT/loom/111/both:L") && d.verdict === "NOT WEIGHED" && noRows(d)
        && d.lines.some((l) => l.includes("the left fiber silent on 9; missed on 16")) && !a.rows.left);
    const e = RV((x) => { const f = fOf(x, "LEFT", "loom", 114, "both"); f.sides[1] = side("L", { changed: seenFrom(50, FR - 1) }); retake(f); });
    const g = RV((x) => { const f = fOf(x, "RIGHT", "pass", 117, "both"); f.sides[1] = side("L", { changed: seenFrom(50, 52), nAct: { 52: 1 }, spikes: [52] }); retake(f); });
    const h = RV((x) => { const f = fOf(x, "AHEAD", "loom", 116, "both"); f.sides[1] = side("L", { changed: seenFrom(50, FR - 1) }); retake(f); });
    ok("LEFT missing: NOT SUPPORTED, the miss named", e.verdict === "NOT SUPPORTED" && e.lines.includes("LEFT MISSES: the 10 LEFT LOOMs with both eyes: took off on 9, on a frame on which the left fiber spiked on 9; missed on 114 (no takeoff)") && e.lines.includes("VERDICT: NOT SUPPORTED"));
    ok("CROSS missing: NOT SUPPORTED, the far spike named", g.verdict === "NOT SUPPORTED" && g.lines.includes("CROSS MISSES: no far-fiber spike on 59 of 60 (the left on RIGHT's 30: 29; the right on LEFT's 30: 30); spiked on RIGHT pass 117 (1 spikes)"));
    ok("AHEAD missing: still SUPPORTED, AHEAD scored on its own", h.verdict === "SUPPORTED" && h.lines.includes("AHEAD MISSES: the 10 AHEAD LOOMs with both eyes took off on 9 (scored on its own, not in the verdict); no takeoff on 116") && h.lines.includes("VERDICT: SUPPORTED"));
    // the file's checks: each part named
    const ib = (fn, tryout = false) => { const x = mkRun({ tryout: tryout === "file" }); fn(x); return AG.runIntegrity(x, tryout === true || tryout === "file"); }, has = (r, re) => !r.ok && r.bad.some((s) => re.test(s));
    const parts = (name, list) => { const bad = list.filter(([, r]) => !r).map(([what]) => what); ok(name, bad.length === 0, bad.join(", ")); };
    const fl = (x, i) => x.flights[i < 0 ? x.flights.length + i : i];
    parts("the file refused: a try-out, no try-out field, another round, section or path, another registration, a module's hash, other units, 149 flights, two flights swapped, the last flight broken", [
        ["a try-out", has(ib((x) => { x.tryout = true; }), /a TRYOUT file/)], ["no try-out field", has(ib((x) => { delete x.tryout; }), /a TRYOUT file/)], ["another round", has(ib((x) => { x.round = "fly-day-stage8"; }), /not stage 9's run/)],
        ["another section", has(ib((x) => { x.section = 16; }), /not stage 9's run/)], ["another path", has(ib((x) => { x.path = "page"; }), /not stage 9's run/)],
        ["another registration", has(ib((x) => { x.registration.registeredAt = "2f819e462"; }), /registration is not section 17's/)], ["a module's hash", has(ib((x) => { delete x.modules["brain/flyDayCpuEye.mjs"]; }), /sha256s/)],
        ["other units", has(ib((x) => { x.nUnits.L = 57; }), /units are not/)], ["149 flights", has(ib((x) => { x.flights.pop(); }), /149 flights, not 150/)],
        ["two flights swapped", has(ib((x) => { const t = x.flights[3]; x.flights[3] = x.flights[2]; x.flights[2] = t; }), /flight 2: not DAY\/loom\/12\/one/)],
        ["the last flight broken", has(ib((x) => { fl(x, -1).sides[1].nAct.pop(); }), /flight 149: AHEAD\/loom\/120\/both: L's N_act is not 60 counts/)]]);
    parts("a flight refused: its frames or lead, its sides' labels, N_act's length or range, the changed pixels' length, range or first frame", [
        ["frames", has(ib((x) => { fl(x, 5).frames = 61; }), /flight 5: .*N_act is not 61/)], ["the lead", has(ib((x) => { fl(x, 5).leadFrames = 49; }), /its frames and lead are not whole/)],
        ["sides' labels", has(ib((x) => { fl(x, 3).sides[1].label = "Lr"; }), /its sides are not R and L/)], ["a side missing", has(ib((x) => { fl(x, 3).sides.pop(); }), /its sides are not R and L/)],
        ["the mirror's side", has(ib((x) => { fOf(x, "LEFT", "pass", 116, "mirror").sides[0].label = "L"; }), /LEFT\/pass\/116\/mirror: its sides are not Lr/)],
        ["N_act over the units", has(ib((x) => { fl(x, 0).sides[0].nAct[55] = 58; }), /R's N_act is not 60 counts of 0 to 57/)], ["L's 58", ib((x) => { fl(x, 1).sides[1].nAct[55] = 58; fl(x, 1).sides[1].changed[55] = 3; }).ok],
        ["N_act not whole", has(ib((x) => { fl(x, 0).sides[0].nAct[55] = 0.5; }), /N_act/)], ["N_act below 0", has(ib((x) => { fl(x, 0).sides[0].nAct[55] = -1; }), /N_act/)],
        ["changed's length", has(ib((x) => { fl(x, 0).sides[0].changed.push(0); }), /changed pixels/)], ["changed over 30,000", has(ib((x) => { fl(x, 0).sides[0].changed[51] = PIX + 1; }), /changed pixels/)],
        ["30,000 changed", ib((x) => { fl(x, 0).sides[0].changed[51] = PIX; }).ok], ["the first frame changed", has(ib((x) => { fl(x, 0).sides[0].changed[0] = 1; }), /none on the first frame/)]]);
    parts("a flight refused: the spikes' order and place, the first spike frame, the takeoff frame and its sides, the angles, the value difference", [
        ["spikes out of order", has(ib((x) => { fl(x, 0).sides[0].spikes = [at(57), at(55)]; }), /spikes are not ascending/)], ["a spike twice", has(ib((x) => { fl(x, 0).sides[0].spikes = [at(55), at(55)]; }), /spikes are not ascending/)],
        ["a spike past the flight", has(ib((x) => { fl(x, 0).sides[0].spikes.push((FR + 0.5) * STEP); }), /inside the flight/)], ["a spike at 0", has(ib((x) => { const s = fl(x, 0).sides[0]; s.spikes = [0, at(55)]; }), /spikes are not/)],
        ["the first spike a frame early", has(ib((x) => { fl(x, 0).sides[0].firstSpikeFrame = 54; }), /first spike frame is not the frame of its first spike/)],
        ["the first spike a frame late", has(ib((x) => { fl(x, 0).sides[0].firstSpikeFrame = 56; }), /first spike frame/)], ["a first spike frame with no spike", has(ib((x) => { fl(x, 1).sides[1].firstSpikeFrame = 55; }), /first spike frame/)],
        ["the takeoff frame", has(ib((x) => { fl(x, 0).takeoffFrame = 56; }), /its takeoff frame is not the first frame on which a side spiked/)], ["no takeoff", has(ib((x) => { fl(x, 0).takeoffFrame = null; }), /its takeoff frame/)],
        ["the takeoff's sides", has(ib((x) => { fl(x, 1).takeoffBy = ["R", "L"]; }), /the sides it took off by/)], ["the takeoff's sides missing", has(ib((x) => { fl(x, 1).takeoffBy = null; }), /the sides it took off by/)],
        ["angles on the one-eyed day flight", has(ib((x) => { fl(x, 0).theta = new Array(FR).fill(10); }), /its angles/)], ["no angles", has(ib((x) => { fl(x, 1).theta = null; }), /its angles/)],
        ["an angle short", has(ib((x) => { fl(x, 1).theta.pop(); }), /its angles/)], ["an angle of 180", has(ib((x) => { fl(x, 1).theta[3] = 180; }), /its angles/)],
        ["no value difference", has(ib((x) => { delete fOf(x, "LEFT", "loom", 111, "mirror").valueDiff; }), /its value difference is not whole/)],
        ["the value difference's frames", has(ib((x) => { fOf(x, "LEFT", "loom", 111, "mirror").valueDiff.frames = 59; }), /value difference/)],
        ["a zero difference with a cell", has(ib((x) => { fOf(x, "LEFT", "loom", 111, "mirror").valueDiff.max = 0; }), /value difference/)],
        ["a zero difference, no cell", ib((x) => { fOf(x, "LEFT", "loom", 111, "mirror").valueDiff = { max: 0, frame: null, cell: null, frames: FR }; }).ok],
        ["a value difference off a mirror flight", has(ib((x) => { fOf(x, "LEFT", "loom", 111, "both").valueDiff = { max: 0.1, frame: 1, cell: 1, frames: FR }; }), /not a mirror flight/)]]);
    parts("the try-out's file read as the try-out: 15 flights, refused as the registered run; a registered file refused as the try-out", [
        ["the try-out file", AG.runIntegrity(mkRun({ tryout: true }), true).ok], ["read as registered", has(AG.runIntegrity(mkRun({ tryout: true }), false), /a TRYOUT file/)],
        ["the registered read as a try-out", has(AG.runIntegrity(mkRun(), true), /not the try-out's file/)]]);
    const bad = AG.readStage9({ run: mkRun({ tryout: true }) });
    ok("a file that fails its checks: nothing weighed, no row printed", bad.verdict === "NOT WEIGHED" && bad.rows === null && bad.lines.includes("VERDICT: NOT WEIGHED (the file is not the registered run)") && !bad.lines.some((l) => /HOLDS|MISSES/.test(l)) && bad.lines.some((l) => l.startsWith("  FAIL   a TRYOUT file")));
    const tr = AG.readStage9({ run: mkRun({ tryout: true }), tryout: true });
    ok("the try-out read as the try-out: every row line and the verdict say TRYOUT", tr.verdict === "SUPPORTED" && tr.lines[0] === "[flyDayStage9Agg] TRYOUT stage 9 (section 17): both eyes, both Giant Fibers"
        && tr.lines.filter((l) => /HOLDS|MISSES|VERDICT/.test(l)).every((l) => l.startsWith("TRYOUT ")) && tr.lines.includes("  against 17.1's list (every PASS, RECEDEs 123): the same"));
    ok("modulesChanged: none on the files' own hashes; the one whose hash differs", eq(AG.modulesChanged(mkRun()), []) && eq(AG.modulesChanged({ modules: { ...RUN.shaOf(RUN.MODULES), "brain/flyDay.mjs": "0".repeat(64) } }), ["brain/flyDay.mjs"]));
    ok("the sides each flight carries, and each label's units", eq(AG.SIDES, { "DAY/one": ["R"], "DAY/both": ["R", "L"], "RIGHT/both": ["R", "L"], "RIGHT/right": ["R"], "LEFT/both": ["R", "L"], "LEFT/mirror": ["Lr"], "AHEAD/both": ["R", "L"] })
        && eq(AG.UNITS, { R: 57, L: 58, Lr: 57 }) && eq(AG.seedsOf(false), { days: range(11, 20), seeds: range(111, 120), seen: BN.seen }) && eq(AG.seedsOf(true), { days: [21], seeds: [123], seen: BN.seenTryout }));
    const u0 = spawnSync(process.execPath, [path.join(ENG, "tools/flyDayStage9Agg.mjs")], { encoding: "utf8" }), u2 = spawnSync(process.execPath, [path.join(ENG, "tools/flyDayStage9Agg.mjs"), "a.json", "b.json"], { encoding: "utf8" });
    ok("the reader's command wants one file: none or two, exit 2 and the usage", u0.status === 2 && u2.status === 2 && /usage: node tools\/flyDayStage9Agg\.mjs <run json>/.test(u0.stderr) && /usage/.test(u2.stderr));
}

if (fails) { ok("no flight is flown while a check above fails: sections 7 and 8 are not run", false); finish(); }

// ---- the flights: every one a try-out ---------------------------------------------------------------------------------------------------------------
const SC = (nUnits) => (B.FRAME.w * B.FRAME.h) / nUnits;
const gfOf = (nAct, nUnits) => { const g = D.createGfOnline(), sc = SC(nUnits); for (const x of nAct) g.step(x * sc); return g.spikes.slice(); };
const sameFrame = (a, b) => a === b || (a !== a && b !== b);
const thetaOf = (path0, Ps) => Ps.map((P, k) => B.ballAngleDeg(D.DAY_THREAT.r, Math.hypot(path0.centres[k][0] - P.eye[0], path0.centres[k][1] - P.eye[1], path0.centres[k][2] - P.eye[2])));
/** The eye's place at each frame: the first pose's until the takeoff frame, then a step of takeoffVelocity's (from the eye and the predator there) each frame. */
function posesOf(path0, off) {
    const out = [path0.P0.eye.slice()]; let vel = null;
    for (let k = 0; k < path0.rows.length - 1; k++) {
        const e = out[k]; if (off !== null && k === off) vel = D.takeoffVelocity(e, path0.centres[k]);
        out.push(vel ? [e[0] + vel[0] * STEP, e[1] + vel[1] * STEP, e[2] + vel[2] * STEP] : e.slice());
    }
    return out.map((eye) => ({ eye }));
}
const firstsOf = (run) => run.sides.map((s) => s.firstSpikeFrame).filter((x) => x !== null);
const byOf = (run) => (run.takeoffFrame === null ? null : run.sides.filter((s) => s.firstSpikeFrame === run.takeoffFrame).map((s) => s.label));

sec("7. the flights, in this process: the try-out's LOOM 21 and seed 123 (no registered seed is flown)");
const pathD = BI.pathOf("DAY", "loom", 21), pathA = BI.pathOf("AHEAD", "loom", 123);
let one, duo, ahead;
{
    // the day's own flight, on a fresh CPU eye watched here
    const fresh = Cpu.makeCpuEye(R.eye), seenG = []; let skyG = null;
    const watch = { view: (scene, P) => { const o = fresh.view(scene, P), d = B.eyeFrame(R.map, o.values).data; if (!skyG) skyG = Float32Array.from(d); let c = 0; for (let p = 0; p < d.length; p++) if (!sameFrame(d[p], skyG[p])) c++; seenG.push(c); return o; } };
    const ref = await CD.dayThreat(21, { takeoff: true, eye: R.eye, units: uR, map: R.map, cpu: watch });
    one = await BI.dayThreatSeen(21, sR);
    const o = one.sides[0];
    ok("dayThreatSeen(21) is the day's flight (flyDayCpuDay.dayThreat on a fresh CPU eye): N_act at every frame, the spikes, the first-spike and takeoff frames, the frames and the lead",
        bitEq(o.nAct, ref.nAct) && bitEq(o.spikes, ref.spikes) && o.firstSpikeFrame === ref.firstSpikeFrame && one.takeoffFrame === ref.takeoffFrame && one.frames === ref.frames && one.leadFrames === ref.leadFrames);
    ok("... its changed pixels at every frame are the gate's own count against the first frame (none in the lead)", bitEq(o.changed, seenG) && o.changed.slice(0, 50).every((c) => c === 0) && o.changed.some((c) => c > 0));
    ok("... it took off at 216 of 223, as stage 8's try-out did (16.7); its record: the R side, by R, no angles", one.takeoffFrame === 216 && one.frames === 223 && eq(one.sides.map((s) => s.label), ["R"]) && eq(one.takeoffBy, ["R"]) && one.theta === null);
    ok("dayThreatSeen refuses a side that is not R", await athrows(() => BI.dayThreatSeen(21, sL), /the R side/));
    // the same flight by runThreat2, the right side alone, every frame seen
    const Ps = [], vals = [], scenes = [];
    const solo = await BI.runThreat2({ path: pathD, sides: [sR], onFrame: (k, s) => { Ps.push(s.P); vals.push(s.values); scenes.push(s.scene); } }), s0 = solo.sides[0];
    ok("runThreat2 with the right side alone is the day's flight: N_act at every frame, the spikes, the first-spike and takeoff frames, the changed pixels", bitEq(s0.nAct, o.nAct) && bitEq(s0.spikes, o.spikes)
        && s0.firstSpikeFrame === o.firstSpikeFrame && solo.takeoffFrame === one.takeoffFrame && bitEq(s0.changed, o.changed) && solo.frames === 223 && solo.leadFrames === 50 && eq(solo.takeoffBy, ["R"]) && s0.label === "R");
    const f2 = Cpu.makeCpuEye(R.eye);
    ok("... onFrame sees every frame with one value list a side, the frame's scene (the predator at the path's centre) and pose; the values the CPU eye's (frames 0, 50, the takeoff, the last)",
        vals.length === 223 && vals.every((v) => v.length === 1) && scenes.every((sc, k) => sc.balls.length === 1 && !sc.ground && eq(sc.balls[0].c, pathD.centres[k]))
        && [0, 50, solo.takeoffFrame, 222].every((k) => bitEq(vals[k][0], f2.view(scenes[k], Ps[k]).values)));
    const frames = vals.map((v) => B.eyeFrame(R.map, v[0]).data);
    ok("... the changed pixels are each frame's against the first", s0.changed.every((c, k) => c === BI.changedOf(frames[k], frames[0])));
    const want = posesOf(pathD, solo.takeoffFrame);
    ok("... the pose: the first until the takeoff frame, then a step of takeoffVelocity's (away from the predator there) each frame", Ps.every((P, k) => eq(P.eye, want[k].eye)) && !eq(Ps[222].eye, Ps[0].eye) && eq(Ps[216].eye, Ps[0].eye));
    ok("... the angle at every frame is the predator's full angle from the eye there", bitEq(solo.theta, thetaOf(pathD, Ps)) && solo.theta.length === 223);
    ok("... the fiber's spikes are createGfOnline's on N_act x 30,000 / 57", bitEq(gfOf(s0.nAct, 57), s0.spikes) && s0.spikes.length === 5);
    const still = await BI.runThreat2({ path: pathD, sides: [sR], takeoff: false });
    ok("with the takeoff off: no takeoff, the fly stays, N_act the same up to the takeoff frame", still.takeoffFrame === null && still.takeoffBy === null && bitEq(still.sides[0].nAct.slice(0, 217), s0.nAct.slice(0, 217))
        && bitEq(still.theta, thetaOf(pathD, posesOf(pathD, null))) && bitEq(gfOf(still.sides[0].nAct, 57), still.sides[0].spikes));
    duo = await BI.runThreat2({ path: pathD, sides: [sR, sL] });
    const dR = duo.sides[0], dL = duo.sides[1];
    ok("with both eyes on the day's LOOM 21: the right side is the right's alone (N_act, spikes, changed, first spike), the takeoff the same, by R", dR.label === "R" && bitEq(dR.nAct, s0.nAct) && bitEq(dR.spikes, s0.spikes)
        && bitEq(dR.changed, s0.changed) && dR.firstSpikeFrame === s0.firstSpikeFrame && duo.takeoffFrame === 216 && eq(duo.takeoffBy, ["R"]) && bitEq(duo.theta, solo.theta));
    ok("... the left side: N_act 0 at every frame, no spike, its frame never changed (17.1: the far frame does not see a day LOOM)", dL.label === "L" && dL.nAct.length === 223 && dL.nAct.every((x) => x === 0) && dL.spikes.length === 0 && dL.firstSpikeFrame === null && dL.changed.every((c) => c === 0));
    const valsA = [], valsB = [];
    ahead = await BI.runThreat2({ path: pathA, sides: [sR, sL], onFrame: (k, s) => { valsA.push(s.values); } });
    const back = await BI.runThreat2({ path: pathA, sides: [sL, sR], onFrame: (k, s) => { valsB.push(s.values); } });
    const aR = ahead.sides[0], aL = ahead.sides[1], bL = back.sides[0], bR = back.sides[1];
    ok("AHEAD 123 with both eyes: each side's fiber its own (createGfOnline on its N_act: R's x 30,000 / 57, L's x 30,000 / 58)", bitEq(gfOf(aR.nAct, 57), aR.spikes) && bitEq(gfOf(aL.nAct, 58), aL.spikes) && aL.spikes.length > 0);
    const src9 = read("brain/flyDayBinocular.mjs");
    ok("... each side's drive is N_act x 30,000 / its own units, into its own fiber (read in its text: on the try-outs one unit at one frame spikes a fiber on the same sub-steps at 30,000 / 57 and / 58)",
        src9.includes("S = sides.map((s) => ({ s, scale: (w * h) / s.nUnits, model: createFastModel({ w, h, units: s.units }), gf: D.createGfOnline(),") && src9.includes("g = x.gf.step(st.nAct * x.scale);"));
    ok("... the takeoff at the first frame on which a side spiked, by the sides that spiked on it", ahead.takeoffFrame === Math.min(...firstsOf(ahead)) && eq(ahead.takeoffBy, byOf(ahead)));
    ok("... the sides are independent: run in the other order, each side's N_act, changed and spikes are the same, and so are the takeoff and the angles", bitEq(aR.nAct, bR.nAct) && bitEq(aL.nAct, bL.nAct) && bitEq(aR.changed, bR.changed)
        && bitEq(aL.changed, bL.changed) && bitEq(aR.spikes, bR.spikes) && bitEq(aL.spikes, bL.spikes) && back.takeoffFrame === ahead.takeoffFrame && eq(back.takeoffBy, ahead.takeoffBy) && bitEq(back.theta, ahead.theta)
        && valsA.every((v, k) => v.length === 2 && bitEq(v[0], valsB[k][1]) && bitEq(v[1], valsB[k][0])));
    ok("... the left side's values are the left eye's (its CPU eye's at the takeoff frame), and its changed pixels its own frames' (every frame)", bitEq(valsA[ahead.takeoffFrame][1], Cpu.makeCpuEye(L.eye).view(D.worldScene(pathA.centres[ahead.takeoffFrame]), { ...V.makePose({ eye: posesOf(pathA, ahead.takeoffFrame)[ahead.takeoffFrame].eye }) }).values)
        && aL.changed.every((c, k) => c === BI.changedOf(B.eyeFrame(L.map, valsA[k][1]).data, B.eyeFrame(L.map, valsA[0][1]).data)));
    ok("... it took off at 177 by the left fiber, at 14.9 degrees, as the runner's try-out did (17.7)", ahead.takeoffFrame === 177 && eq(ahead.takeoffBy, ["L"]) && ahead.theta[177].toFixed(1) === "14.9" && aR.spikes.length === 0);
    ok("runThreat2 refuses: no path, no side or three, two sides on one eye or one label, a takeoff not true or false", await athrows(() => BI.runThreat2({ sides: [sR] }), /path/) && await athrows(() => BI.runThreat2({ path: pathD, sides: [] }), /sides/)
        && await athrows(() => BI.runThreat2({ path: pathD, sides: [sR, sL, sLr] }), /sides/) && await athrows(() => BI.runThreat2({ path: pathD, sides: [sL, sLr] }), /one chain or one label/)
        && await athrows(() => BI.runThreat2({ path: pathD, sides: [sR, sR] }), /one chain or one label/) && await athrows(() => BI.runThreat2({ path: pathD, sides: [sR], takeoff: 1 }), /takeoff/)
        && await athrows(() => BI.runThreat2({ path: { ...pathD, centres: pathD.centres.slice(1) }, sides: [sR] }), /path/));
}

sec("8. the runner's try-out end to end (tools/flyDayBinocularRun.mjs --tryout --workers 2), and the reader on its file");
{
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fly9-")), tf = path.join(dir, "try.json");
    const cli = spawnSync(process.execPath, [path.join(ENG, "tools/flyDayBinocularRun.mjs"), "--tryout", "--workers", "2", "--out", tf], { cwd: ENG, encoding: "utf8", timeout: 300000 });
    ok("the try-out ran: exit 0, its one line, no row", cli.status === 0 && cli.stdout.trim() === `[flyDayBinocularRun] wrote ${tf}: 15 flights (TRYOUT: not the registered experiment); no row is printed here (tools/flyDayStage9Agg.mjs reads it)`,
        `${cli.status} ${(cli.stderr || "").slice(0, 300)}`);
    const T = cli.status === 0 && fs.existsSync(tf) ? JSON.parse(fs.readFileSync(tf, "utf8")) : { flights: [] };
    const find = BI.finderOf(T.flights), named = (g, k, s, e, r) => ({ group: g, kind: k, seed: s, eyes: e, ...r });
    ok("its file passes the reader's checks as the try-out's, and is refused as the registered run", AG.runIntegrity(T, true).ok && AG.runIntegrity(T, false).bad.some((b) => /a TRYOUT file/.test(b)), AG.runIntegrity(T, true).bad.join(" | "));
    ok("its modules are the files as they are now; its units the right's 57 and the left's 58; 2 workers; its registration section 17's", T.modules && AG.modulesChanged(T).length === 0 && eq(T.nUnits, { R: 57, L: 58 }) && T.workers === 2 && eq(T.registration, BI.REGISTRATION));
    ok("its DAY 21 flights are this process's (one eye: dayThreatSeen's; both: runThreat2's), and its AHEAD 123", eq(find("DAY", "loom", 21, "one"), named("DAY", "loom", 21, "one", one))
        && eq(find("DAY", "loom", 21, "both"), named("DAY", "loom", 21, "both", duo)) && eq(find("AHEAD", "loom", 123, "both"), named("AHEAD", "loom", 123, "both", ahead)));
    ok("every flight's frames are its path's rows; every side's fiber its own (createGfOnline on its N_act); every takeoff the first spike's, by the sides that spiked then", T.flights.length === 15
        && T.flights.every((f) => f.frames === BI.pathOf(f.group, f.kind, f.seed).rows.length && f.sides.every((s) => bitEq(gfOf(s.nAct, s.label === "L" ? 58 : 57), s.spikes))
            && f.takeoffFrame === (firstsOf(f).length ? Math.min(...firstsOf(f)) : null) && eq(f.takeoffBy, byOf(f))));
    ok("every angle is the predator's from the eye that moved from the takeoff frame on", T.flights.filter((f) => f.theta).every((f) => { const p = BI.pathOf(f.group, f.kind, f.seed); return bitEq(f.theta, thetaOf(p, posesOf(p, f.takeoffFrame))); }));
    ok("RIGHT with both eyes: the right side is the right eye's alone (N_act, changed, spikes) wherever the takeoffs agree", KINDS.every((k) => { const b = find("RIGHT", k, 123, "both"), r = find("RIGHT", k, 123, "right");
        return !!b && !!r && b.takeoffFrame === r.takeoffFrame && bitEq(b.sides[0].nAct, r.sides[0].nAct) && bitEq(b.sides[0].changed, r.sides[0].changed) && bitEq(b.sides[0].spikes, r.sides[0].spikes); }));
    // MIRROR's value difference, again here on the PASS
    const vr = [], vm = [];
    await BI.runThreat2({ path: BI.pathOf("RIGHT", "pass", 123), sides: [sR], onFrame: (k, s) => { vr.push(s.values[0]); } });
    const lm = await BI.runThreat2({ path: BI.pathOf("LEFT", "pass", 123), sides: [sLr], onFrame: (k, s) => { vm.push(s.values[0]); } });
    const fm = find("LEFT", "pass", 123, "mirror");
    ok("the mirror flight is this process's (the left eye with the right's units on the mirrored PASS 123), and its value difference is the left values' against the right's at every frame",
        !!fm && eq(fm, named("LEFT", "pass", 123, "mirror", { ...lm, valueDiff: RUN.valueDiff(vm, vr) })) && fm.valueDiff.frames === 212);
    // ... and on the LOOM, where the units decide (on the PASS no unit is ever active, so the left's own 58 units would pass for the right's 57 there)
    const vr2 = [], vm2 = [];
    await BI.runThreat2({ path: BI.pathOf("RIGHT", "loom", 123), sides: [sR], onFrame: (k, s) => { vr2.push(s.values[0]); } });
    const lm2 = await BI.runThreat2({ path: BI.pathOf("LEFT", "loom", 123), sides: [sLr], onFrame: (k, s) => { vm2.push(s.values[0]); } });
    const fm2 = find("LEFT", "loom", 123, "mirror");
    ok("... and on the mirrored LOOM 123, where a unit is active: the mirror flight is this process's, the left eye with the right's 57 units (not the left's own 58), and so is its value difference",
        !!fm2 && fm2.sides[0].nAct.some((n) => n > 0) && eq(fm2, named("LEFT", "loom", 123, "mirror", { ...lm2, valueDiff: RUN.valueDiff(vm2, vr2) })));
    const RD = AG.readStage9({ run: T, modulesNow: AG.modulesChanged(T), tryout: true }), LD = RD.lines.join("\n");
    const rows = { daySame: BI.daySameRow(T.flights, [21]).held, mirror: BI.mirrorRow(T.flights, [123]).held, blind: BI.blindRow(T.flights).held, left: BI.leftRow(T.flights, [123]).held, cross: BI.crossRow(T.flights, [123]).held };
    const r123 = find("RIGHT", "loom", 123, "right"), b123 = find("RIGHT", "loom", 123, "both"), l123 = find("LEFT", "loom", 123, "both");
    ok("the reader reads it as the try-out: its rows' own verdict, every row line TRYOUT; RIGHT's LOOM, LEFT's against RIGHT's and AHEAD's first fibers are the file's", RD.verdict === BI.verdictOf(rows)
        && RD.lines.filter((l) => /HOLDS|MISSES|VERDICT/.test(l)).every((l) => l.startsWith("TRYOUT ")) && LD.includes(`with both (by): 123 ${r123.takeoffFrame ?? "none"}/${b123.takeoffFrame ?? "none"} (`)
        && LD.includes(`123 ${l123.takeoffFrame === null ? "none" : `${l123.takeoffFrame} by ${l123.takeoffBy.join("+")} at ${l123.theta[l123.takeoffFrame].toFixed(1)} deg`} / `) && LD.includes(`123 ${ahead.sides[0].firstSpikeFrame === null ? "none" : ahead.sides[0].firstSpikeFrame}/${ahead.sides[1].firstSpikeFrame === null ? "none" : ahead.sides[1].firstSpikeFrame} `));
    const c2 = spawnSync(process.execPath, [path.join(ENG, "tools/flyDayStage9Agg.mjs"), tf], { encoding: "utf8" });
    ok("the reader's command refuses the try-out's file: nothing weighed", c2.status === 0 && c2.stdout.includes("a TRYOUT file: not the registered experiment") && c2.stdout.includes("VERDICT: NOT WEIGHED (the file is not the registered run)")
        && !/HOLDS|MISSES/.test(c2.stdout));
    fs.rmSync(dir, { recursive: true, force: true });
}

finish();
