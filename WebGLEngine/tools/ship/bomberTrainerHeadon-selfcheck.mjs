// WebGLEngine/tools/ship/bomberTrainerHeadon-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberTrainerHeadon.mjs (docs/BOMBER-TRAINER-HEADON.md). Run: node tools/ship/bomberTrainerHeadon-selfcheck.mjs (~5 s; seeds 15 and 16 and one of the trainer chance round's, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   L1 MID-3 flown against regular gunners           -> 2 red (the arms row, seeds 15/16)
//   L2 the fight flown at 90 s                       -> 2 red (the arms row, seeds 15/16)
//   L3 the log stopping a trainer it sees on target  -> 1 red (the shot row)
//   L4 the log never counting a solution             -> 1 red (the shot row)
//   L5 hits read as the pass ends                    -> 1 red (the shot row)
//   L6 rammed bombers counted as survivors           -> 1 red (the rammed row)
//   L7 reading 1's 8 downs lowered to 7              -> 2 red (the readings, the rammed row)
//   L8 reading 4 counting trainers lost in the pass  -> 1 red (the readings)
//   L9 the 90 s check never failing                  -> 1 red (the check row)
//   L10 reading 3's 2 raised to 5                    -> 1 red (the readings)
//   L11 the 90 s mark taken at 95 s                  -> 1 red (seeds 15/16)
// L11 first went 0 red once a planted-reading error was fixed: nothing happens between 90 and 95 s on those seeds. The marks now carry their tick, and the check compares it.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberTrainerHeadon.mjs";
import * as TC from "./bomberTrainerChance.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
ok("!! seeds 9201-9264, above every earlier bomber round's; REG-3, MID-3, MID-5; 300 s with marks at 90 and 180; the pass is the trigger's reach to the guidance's break; the shares are the seeds, each once; the check's seeds are the first eight; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 64 }, (_, i) => 9201 + i)) && Math.max(...TC.SEEDS) < T.SEEDS[0] && J(T.SETUPS) === J({ "reg-3": { fighters: 3, gunners: "regular" }, "mid-3": { fighters: 3, gunners: "middle" }, "mid-5": { fighters: 5, gunners: "middle" } }) && J(T.ARMS) === J(Object.keys(T.SETUPS)) &&
    T.SECONDS === 300 && J(T.MARKS) === "[90,180]" && T.REACH === D.MAX_RANGE && T.BREAK === D.BREAK_RANGE && T.AFTER_S === 2 && J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && J(T.CHECK_SEEDS) === J(T.SEEDS.slice(0, 8)) &&
    T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-trainer-headon.json");
const NRaw = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-TRAINER-HEADON.md"), "utf8"), N = NRaw.replace(/\s+/g, " ");
ok("the registration says the same", /Fresh seeds 9201-9264/.test(N) && /in MID-3 at 300 s, at least 8 bombers are down and at least 8 survive/.test(N) && /REG-3 at 300 s downs at most 2/.test(N) && /at least half had no tick with a solution/.test(N) && /VOID if fewer than 40 trainers finish it/.test(N) &&
    /first 8 seeds of each setup, the fight is also flown at 90 s/.test(N) && /the range passes 140 m, the range starts to open, or the trainer is lost/.test(N));
const seen = [15, 16].flatMap((s) => T.ARMS.map((a) => T.flyArm(s, a)));
ok("!! seeds 15 and 16 as flown when this tool was written (seen before the round, said in the RESULT): each logged fight ends as the same fight flown without the log, the 90 s fight is the 300 s one at 90 s, and at 90 s REG-3 is the trainer chance round's",
    seen.every((f) => { const p = A.runArena(T.armArena(f.seed, f.arm).arena); return p.i === f.tick && J(p.crafts.map((c) => c.status)) === J([f.bomber, ...f.trainers]) && J(T.checkOf(f.seed, f.arm).short) === J(f.at[90]); }) &&
    [15, 16].every((s) => { const f = seen.find((x) => x.seed === s && x.arm === "reg-3"), c = TC.flyArm(s, "reg-3-head-on"); return J([f.at[90].bomber, f.at[90].trainers, f.at[90].hits]) === J([c.bomberStatus, c.fighters, c.hits]); }) &&
    J(seen.map((f) => `${f.seed}:${f.arm}:${f.bomber[0]}:${f.trainers.map((s) => s[0]).join("")}:${f.hits}:${f.tick}`)) === J("15:reg-3:a:ddd:0:4674 15:mid-3:a:ddd:46:6248 15:mid-5:a:ddcdc:46:6248 16:reg-3:a:ddd:0:388 16:mid-3:a:ddd:0:6476 16:mid-5:d:aaaaa:60:5299".split(" ")), J(seen.map((f) => f.tick)));
const shot = T.flyArm(9006, "reg-3"), fired = shot.passes.filter((p) => p && p.fired > 0);
ok("!! the pass log sees a shot: the trainer chance round's seed 9006 (three trainers, regular) logs a pass with a solution on every tick it could fire from, its rounds, a best miss inside one part radius, and hits that are the fight's own; passes that never fire log no solution and a best miss outside one",
    fired.length === 1 && fired.every((p) => p.solution > 0 && p.best <= 1 && p.hits <= p.firedAll && p.fired <= p.firedAll && p.fired <= Math.ceil((p.solution - p.held) / 2) + 1) && shot.passes.reduce((n, p) => n + (p ? p.hits : 0), 0) === shot.at[90].hits && shot.at[90].hits === 10 && J(shot.passes) === J([{"from":215,"end":"through","ticks":103,"solution":0,"held":0,"fired":0,"firedAll":0,"hits":0,"best":26.65014250757204},{"from":208,"end":"through","ticks":101,"solution":17,"held":0,"fired":8,"firedAll":10,"hits":10,"best":0.7970933799559308},{"from":218,"end":"through","ticks":108,"solution":0,"held":0,"fired":0,"firedAll":0,"hits":0,"best":27.072666123488794}]) &&
    seen.every((f) => f.passes.every((p) => p === null || (p.solution > 0) === (p.best <= 1))), J(shot.passes));
// planted worlds
const pass = (solution, end = "through") => ({ from: 1, end, ticks: 90, solution, held: 0, fired: solution >> 1, firedAll: solution >> 1, hits: 0, best: solution ? 0.5 : 5 });
const W = ({ "reg-3": r = [2, 0, 0], "mid-3": m = [8, 0, 0], "mid-5": f = [8, 0, 0], shots = 96, lost = 0 } = {}) => T.ARMS.flatMap((arm) => { const [d, rammed, fell] = { "reg-3": r, "mid-3": m, "mid-5": f }[arm]; let k = 0;
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne", early = { bomber: "airborne", trainers: ["airborne"], hits: 0 };
        return { seed, arm, bomber, trainers: ["airborne", "airborne", "destroyed"], hits: 0, ends: [bomber === "airborne" ? null : 100 + i, null, null, 9], tick: 9000, at: { 90: early, 180: early }, passes: [0, 1, 2].map(() => { const n = k++; return n < lost ? pass(0, "lost") : pass(n - lost < shots ? 3 : 0); }) }; }); });
const C = () => T.CHECK_SEEDS.flatMap((seed) => T.ARMS.map((arm) => ({ seed, arm, short: { bomber: "airborne", trainers: ["airborne"], hits: 0 } })));
const rr = (r) => [r.r1, r.r2, r.r3, r.r4], R = (w, c = C()) => T.reading(W(w), c), Y = ["TIME MAKES HEAD-ON TWO-SIDED", "TIME MAKES HEAD-ON TWO-SIDED (FIVE)", "REGULAR GUNNERS STILL STOP THEM", "MOST FIRST PASSES NEVER GET A SHOT"];
const Ry = R(), Rn = R({ "reg-3": [3, 0, 0], "mid-3": [7, 0, 0], "mid-5": [7, 0, 0], shots: 97 }), Rt = R({ "mid-3": [57, 0, 0], "mid-5": [57, 0, 0] }), Rm = R({ "mid-3": [7, 9, 0], "mid-5": [50, 7, 0] }), Ru = R({ "mid-3": [8, 0, 4] }), Rf = R({ lost: 153, shots: 0 }), bad = C(); bad[3].short.hits = 1;
const Rc = R({}, bad), Rs = T.reading(W().slice(0, -1), C()), Rk = R({}, C().slice(1));
ok("the readings: 8 down of 64, 2 against regular and half of 192 passes without a shot name all four; 7, 7, 3 and one pass fewer name none; 57 down is the trainers' win; a fallen MID-3 VOIDs 1 and 4 only; 39 finished passes are too few",
    J(rr(Ry)) === J(Y) && J(T.report(W())) === J(Ry.per) && Ry.per["mid-3"].medianDownS === 103.5 && Ry.per["mid-3"].passes.finished === 192 && rr(Rn).every((x) => x === "NOT SHOWN") && Rt.r1 === "TIME WINS IT FOR THE TRAINERS" && Rt.r2 === "TIME WINS IT FOR THE TRAINERS (FIVE)" &&
    J(rr(Ru)) === J(["VOID (UNFLYABLE)", Y[1], Y[2], "VOID (UNFLYABLE)"]) && Rf.r4 === "VOID (TOO FEW)" && Rf.per["mid-3"].passes.finished === 39, J([Ry, Rn, Rt, Ru, Rf].map(rr)));
ok("!! a rammed bomber is neither down nor a survivor: 9 rammed do not lift MID-3's 7 downs to 8, and 7 rammed leave MID-5 7 survivors of 50 downs, the trainers' win", Rm.r1 === "NOT SHOWN" && Rm.per["mid-3"].at300.rammed === 9 && Rm.r2 === "TIME WINS IT FOR THE TRAINERS (FIVE)" && Rm.per["mid-5"].at300.survived === 7);
ok("!! one 90 s fight that is not the 300 s fight at 90 s, a missing check or a missing fight VOIDs everything", !Rc.checkHolds && !Rk.checkHolds && Rs.checkHolds === true && [Rc, Rs, Rk].every((r) => !r.valid && rr(r).every((x) => x === "VOID")));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberTrainerHeadon.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the build is the page's trainer head-on with only the number, the gunners and the length set; refuses to fly twice; this gate flies no seed of the round",
    /return BF\.build\(seed, "head-on", \{ fighterClass: "trainer", fighters: S\.fighters, gunners: S\.gunners, seconds \}\);/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|checkOf)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
