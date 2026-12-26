// WebGLEngine/tools/ship/bomberTrainer240-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberTrainer240.mjs (docs/BOMBER-TRAINER-240.md). Run: node tools/ship/bomberTrainer240-selfcheck.mjs (~7 s in four threads; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   N1 GRN-3 flown against middle gunners        -> 2 red (the arms row, seed 15)
//   N2 the fight flown at 200 s                  -> 2 red (the arms row, seed 15)
//   N3 the 90 s mark taken at 95 s               -> 1 red (seed 15)
//   N4 rammed bombers counted as survivors       -> 1 red (the rammed row)
//   N5 reading 1's 3 downs lowered to 2          -> 2 red (the readings, the rammed row)
//   N6 reading 1's 3 survivors lowered to 2      -> 2 red (the readings, the rammed row)
//   N7 reading 3 leaving behind out              -> 1 red (the readings)
//   N8 reading 3 looking at the bomber only      -> 1 red (the readings)
//   N9 reading 4's 3 raised to 10                -> 1 red (the readings)
//   N10 reading 5's 12 raised to 20              -> 1 red (the readings)
//   N11 the 90 s check never failing             -> 1 red (the check row)
// SABOTAGED 2026-12-22 (the fights shared by four threads; the output is the same word for word): P1 the refusal to fly twice commented out -> 1 red (the build row; 0 red while the tool was read with its comments);
//   P2 one thread's fights dropped -> stops, naming the first fight not flown; P3 a thread that dies -> stops, naming it; P4 the check fights flown on seed 16 -> 1 red (seed 15).
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./bomberTrainer240.mjs";
import * as TC from "./bomberTrainerChance.mjs";
import * as TH from "./bomberTrainerHeadon.mjs";
import * as PT from "./bomberPageTrainers.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
// the fights this gate flies, all on seed 15: each is its own, so four threads share them (one after another they took 18 to 20 s, on the ship sweep's 20 s limit)
const FLY = { fly: (a) => T.flyArm(15, a), check: (a) => T.checkOf(15, a), chance: (a) => TC.flyArm(15, a), trainers: (a) => PT.flyArm(15, a, "now"), headon: (a) => TH.flyArm(15, a) };
const JOBS = [...T.ARMS.flatMap((a) => [["fly", a], ["check", a]]), ...["reg-3", "mid-3", "mid-5"].flatMap((s) => [["headon", s], ...T.KINDS.map((k) => ["chance", `${s}-${k}`])]), ...T.KINDS.map((k) => ["trainers", `trainer-green-${k}`])], THREADS = 4;
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => (i % THREADS === workerData ? [[`${f} ${a}`, FLY[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }   // held here until the results are in and the thread is ended
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const of = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
ok("!! seeds 9301-9332, above every earlier bomber round's; REG-3, MID-3, MID-5, GRN-3 x four starts; 240 s read also at the page's 90; the shares are the seeds, each once; the check's seeds are the first four; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 9301 + i)) && Math.max(...TH.SEEDS) < T.SEEDS[0] && J(T.SETUPS) === J({ "reg-3": { fighters: 3, gunners: "regular" }, "mid-3": { fighters: 3, gunners: "middle" }, "mid-5": { fighters: 5, gunners: "middle" }, "grn-3": { fighters: 3, gunners: "green" } }) &&
    J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.ARMS.length === 16 && T.ARMS.every((a) => `${T.ARM_SPECS[a].setup}-${T.ARM_SPECS[a].kind}` === a) && T.SECONDS === 240 && T.TODAY === BF.SECONDS &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && J(T.CHECK_SEEDS) === J(T.SEEDS.slice(0, 4)) && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-trainer-240.json");
const N = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-TRAINER-240.md"), "utf8");
ok("the registration says the same", /Fresh seeds 9301-9332/.test(N) && /each of the four starts has at least 3 of its 32 bombers down and at least 3 survived/.test(N) && /every beam and stern fight has the same crafts flying at 240 s as at 90 s/.test(N) && /REG-3 at 240 s downs at most 3 of 128/.test(N) &&
    /fewer than 12 of GRN-3's 128 bombers survive at 240 s/.test(N) && /first 4 seeds of each arm, the fight is also flown at 90 s/.test(N));
const all = T.ARMS.map((a) => of("fly", a)), get = (a) => all.find((f) => f.arm === a), st = (s) => J([s.bomber, s.trainers, s.tick]);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): at 90 s every regular and middle arm is the trainer chance round's fight and every green one the trainers round's; the head-on ends are the head-on round's; the 90 s fight is the 240 s one at 90 s; the ends as written",
    ["reg-3", "mid-3", "mid-5"].every((s) => T.KINDS.every((k) => { const c = of("chance", `${s}-${k}`), f = get(`${s}-${k}`).at90; return J([f.bomber, f.trainers, f.hits, f.tick]) === J([c.bomberStatus, c.fighters, c.hits, c.tick]); })) && T.KINDS.every((k) => { const c = of("trainers", `trainer-green-${k}`); return st(get(`grn-3-${k}`).at90) === J([c.bomberStatus, c.jets, c.tick]); }) &&
    ["reg-3", "mid-3", "mid-5"].every((s) => { const h = of("headon", s); return h.tick < 7200 && st(get(`${s}-head-on`)) === st(h) && J(get(`${s}-head-on`).ends) === J(h.ends); }) && T.ARMS.every((a) => J(of("check", a).short) === J(get(a).at90)) &&
    J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.trainers.map((s) => s[0]).join("")}:${f.hits}:${f.tick}`)) === J("reg-3-beam:a:ddd:0:1319 reg-3-stern:a:ddd:0:1713 reg-3-head-on:a:ddd:0:4674 reg-3-mixed:a:ddd:0:1257 mid-3-beam:a:dcc:55:1911 mid-3-stern:d:daa:60:2166 mid-3-head-on:a:ddd:46:6248 mid-3-mixed:d:add:60:1881 mid-5-beam:a:cdccc:0:1585 mid-5-stern:d:aacdc:60:1881 mid-5-head-on:a:ddcdc:46:6248 mid-5-mixed:a:cddcd:26:1692 grn-3-beam:d:acc:60:1920 grn-3-stern:d:aaa:60:1881 grn-3-head-on:d:aaa:60:5528 grn-3-mixed:d:cca:60:6471".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: per setup [down per start], default the threshold; opt: rammed / fell / late (fights whose crafts change after 90 s) per arm
const D0 = { "reg-3": [0, 0, 2, 1], "mid-3": [3, 3, 3, 3], "mid-5": [29, 29, 29, 29], "grn-3": [32, 32, 29, 24] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[T.KINDS.indexOf(S.kind)], { rammed = 0, fell = 0, late = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne", now = { bomber, trainers: ["airborne", "destroyed"], hits: 0, tick: 1500 + i };
        return { seed, arm, ...now, ends: [null, null, 9], at90: i >= 32 - late ? { ...now, trainers: ["airborne", "airborne"] } : now }; }); });
const C = (w) => T.CHECK_SEEDS.flatMap((seed) => T.ARMS.map((arm) => ({ seed, arm, short: JSON.parse(J(w.find((f) => f.seed === seed && f.arm === arm).at90)) })));
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], R = (o, x) => { const w = W(o, x); return T.reading(w, C(w)); }, Y = ["EVERY START IS TWO-SIDED AT 240 S", "EVERY START IS TWO-SIDED AT 240 S (FIVE)", "THE BEAM AND BEHIND DO NOT CHANGE", "THE DEFAULT FIGHT STAYS HOPELESS", "GREEN GUNNERS LOSE NEARLY EVERY BOMBER"];
const Ry = R(), Rn = R({ "reg-3": [0, 0, 2, 2], "mid-3": [3, 3, 2, 3], "mid-5": [29, 29, 29, 30], "grn-3": [32, 32, 28, 24] }, { "reg-3-beam": { late: 1 }, "grn-3-stern": { late: 2 } }), Rh = R({}, { "mid-3-head-on": { late: 20 }, "mid-3-mixed": { late: 5 } });
const Rm = R({ "mid-3": [2, 3, 3, 3] }, { "mid-3-beam": { rammed: 5 }, "mid-5-mixed": { rammed: 1 }, "grn-3-head-on": { rammed: 3 } }), Ru = R({}, { "mid-3-stern": { fell: 4 } });
ok("the readings: 3 down everywhere, 3 surviving everywhere, no beam or stern change, 3 regular downs and 11 green survivors name all five; one short of each names none and says why; a change head-on or mixed does not touch reading 3; a fallen MID-3 stern arm VOIDs 1 and 3 only",
    J(rr(Ry)) === J(Y) && Ry.total["grn-3"].at240.survived === 11 && J(T.report(W())) === J(Ry.per) && Ry.per["mid-3-beam"].at240.open === 29 && J(rr(Rn)) === J(["NOT SHOWN (head-on: too few down)", "NOT SHOWN (mixed: too few survive)", "NOT SHOWN (3 of 256 differ)", "NOT SHOWN", "NOT SHOWN"]) && Rh.r3 === Y[2] && Rh.per["mid-3-head-on"].changed === 20 &&
    J(rr(Ru)) === J(["VOID (UNFLYABLE)", Y[1], "VOID (UNFLYABLE)", Y[3], Y[4]]), J([Rn, Ru].map(rr)));
ok("!! a rammed bomber is neither down nor a survivor: 5 rammed do not lift 2 downs to 3, 1 rammed leaves 2 survivors, and rammed green bombers are not survivors", Rm.r1 === "NOT SHOWN (beam: too few down)" && Rm.r2 === "NOT SHOWN (mixed: too few survive)" && Rm.total["grn-3"].at240.survived === 8 && Rm.total["grn-3"].at240.rammed === 3);
const w0 = W(), bad = C(w0); bad[5].short.tick++; const V = [T.reading(w0, bad), T.reading(w0, C(w0).slice(1)), T.reading(w0.slice(0, -1), C(w0))];
ok("!! one 90 s fight that is not the long fight at 90 s, a missing check or a missing fight VOIDs everything", !V[0].checkHolds && !V[1].checkHolds && V[2].checkHolds && V.every((r) => !r.valid && rr(r).every((x) => x === "VOID")));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberTrainer240.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the build is the page's trainer with only the number, the gunners and the length set; refuses to fly twice; this gate flies no seed of the round",
    /return BF\.build\(seed, S\.kind, \{ fighterClass: "trainer", fighters: S\.fighters, gunners: S\.gunners, seconds \}\);/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|checkOf)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
