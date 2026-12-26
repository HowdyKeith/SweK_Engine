// WebGLEngine/tools/ship/bomberSyncDive-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberSyncDive.mjs (docs/BOMBER-SYNC-DIVE.md).
// Run: node tools/ship/bomberSyncDive-selfcheck.mjs      (~1.7-3.8 s; IT NEVER FLIES THE ROUND -- it flies seed 9 only, and reads no record of the round's)
// SABOTAGED 2026-12-09, before any fight of the round, each restored after:
//   Q1 a trainer on its way counted as waiting (the bug this gate was written beside) -> 2 red
//   Q2 GO when ANY trainer waits, not every one                                      -> 4 red
//   Q3 WAIT_MAX 450 s, not 45                                                        -> 2 red
//   Q4 check 2 never voids                                                           -> 1 red
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberSyncDive.mjs";
import * as GD from "./bomberGunDive.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }

console.log("1. THE NUMBERS");
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1301, 1303]];
ok("!! seeds 1201-1232, fresh", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 1201 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)));
ok("!! hold +300, wait under 340 m, station 320 m at 0.05 per metre, go at 45 s; DIVE the gun-dive round's; four arms; bars 8, x1.5 and +20, 4; shares a half and a quarter",
    T.HOLD === 300 && T.WAIT_RANGE === 340 && T.WAIT_POINT === 320 && T.WAIT_GAIN === 0.05 && T.WAIT_MAX === 45 && T.SHAPES.dive === GD.SHAPES.dive && T.SHAPES.sync.release === 340 &&
    J(T.ARMS) === J(["dive", "sync", "silent+dive", "silent+sync"]) && J(T.BARS) === J({ lives: 8, moreHits: 1.5, moreHitsMin: 20, down: 4 }) && T.TOGETHER_SHARE === 0.5 && T.CRASH_SHARE === 0.25);
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SYNC-DIVE.md"), "utf8");
ok("the registration says the same", /Fresh seeds 1201-1232/.test(note) && /WAIT_RANGE = 340 m/.test(note) && /WAIT_POINT = 320 m/.test(note) && /WAIT_MAX = 45 s/.test(note) && /at least half again as many second-pass hits/.test(note.replace(/\s+/g, " ")));

console.log("\n2. THE COORDINATOR (planted crafts)");
const craft = (id, phase, mode, status = "airborne") => ({ id, status, pilot: { phase: () => phase }, sync: { mode } });
const co = (cs, firstWait = null) => ({ crafts: cs, go: false, goAt: null, firstWait });
ok("!! GO only when EVERY trainer back from its first pass is waiting; one still coming holds it", T.goNow(co([craft(2, "released", "wait"), craft(3, "released", "wait"), craft(4, "first", "coming")]), 100) &&
    !T.goNow(co([craft(2, "released", "wait"), craft(3, "held", "coming")]), 100));
ok("a dead trainer does not hold it; a trainer not yet back (phase first) does not count", T.goNow(co([craft(2, "released", "wait"), craft(3, "held", "coming", "destroyed")]), 100));
ok("!! or the first waiter has waited 45 s", T.goNow(co([craft(2, "released", "wait"), craft(3, "held", "coming")], 55), 100) && !T.goNow(co([craft(2, "released", "wait"), craft(3, "held", "coming")], 56), 100));
{   // syncPilot on a planted bomber and two crafts sharing coordinatorOf(bomber): the first to call waits; the GO comes when the second waits
    const bomber = { state: { pos: [0, 0, 500], vel: [43, 0, 0] } }, mk = (id) => ({ id, status: "airborne", clock: () => 100, pilot: { phase: () => "released" } }), asked = [];
    const a = mk(2), b = mk(3), own = (st, t) => { asked.push(Math.round(t.altitude)); return {}; };
    const pa = T.syncPilot(bomber, own, a), pb = T.syncPilot(bomber, own, b), s = { pos: [-330, 0, 800], vel: [43, 0, 0], q: [1, 0, 0, 0], w: [0, 0, 0] };
    const coordinator = T.coordinatorOf(bomber);
    pa(s, { altitude: 111, heading: 0, airspeed: 45 }, [0, 0, 0]); const m1 = [a.sync.mode, b.sync.mode];
    pb(s, { altitude: 111, heading: 0, airspeed: 45 }, [0, 0, 0]);
    const m2 = [a.sync.mode, b.sync.mode]; pa(s, { altitude: 111, heading: 0, airspeed: 45 }, [0, 0, 0]);   // the first acts on the GO at its own next call (in a fight, the next tick)
    ok("!! syncPilot with coordinatorOf: one fight's crafts share one coordinator; the first waits (held at +300), the GO comes when the second arrives (it dives at once), and the first dives at its next call",
        coordinator.crafts.length === 2 && J(m1) === J(["wait", "coming"]) && J(m2) === J(["wait", "dive"]) && J(asked) === J([800]) && coordinator.go === true && a.sync.mode === "dive" && b.sync.mode === "dive" && a.sync.waitAt === 100, J({ m1, asked, go: coordinator.go }));
}
ok("a group is the most trainers diving within one second", T.groupSize({ fighters: [{ extra: { diveAt: 10 } }, { extra: { diveAt: 10.5 } }, { extra: { diveAt: 12 } }] }) === 2 && T.groupSize({ fighters: [{ extra: { diveAt: null } }, {}] }) === 0);

console.log("\n3. FOUR FIGHTS (seed 9)");
const four = T.ARMS.map((a) => T.flyArm(9, a)), ck = T.checks(four);
ok("!! check 1 holds on seed 9; the coordinator groups SYNC's two returners into one dive at 254.833 s", T.firstPass(four).length === 0 && T.groupSize(four[1]) === 2 && J(four[1].fighters.map((x) => x.extra.diveAt)) === J([null, 254.833, 254.833]), J(four[1].fighters.map((x) => x.extra)));
ok("!! the first to arrive waited: fighter 4 began to wait at 234.533 s and dove 20.3 s later with fighter 3", four[1].fighters[2].extra.waitAt === 234.533);
ok("DIVE here is the gun-dive round's DIVE", J(GD.flyArm(9, "dive").fighters) === J(four[0].fighters));
ok("seed 9 as flown when this gate was written: in SILENT SYNC two waiters collided with each other (the rule does not space them; reported, not changed)", four[3].fighters.filter((x) => x.status === "collided" && x.collidedWith === "fighter").length === 2);

console.log("\n4. THE READINGS AND CHECKS (planted)");
const fx = (id, o) => ({ id, status: "airborne", fired: 0, killedAt: null, collidedWith: null, leftAt: 20, backAt: 150, releasedAt: 160, firstSecondShot: null, firedSecond: 0, extra: { waitAt: 160, diveAt: 170 }, ...o });
const plant = ({ lostSync = 22, hitsSync = 30, down = 4, apart = false }) => T.ARMS.flatMap((a) => Array.from({ length: 12 }, (_, i) => ({ seed: i, arm: a, t: 400, roundsHit: 0, losses: [],
    secondHits: a === "dive" ? (i < 10 ? 2 : 0) : a === "sync" ? (i < 10 ? hitsSync / 10 * 1 : 0) : 0, bomberStatus: a === "sync" && i < down ? "destroyed" : "airborne",
    fighters: [1, 2, 3].map((id) => fx(id, { status: (a === "dive" && i * 3 + id <= 30) || (a === "sync" && i * 3 + id <= lostSync) ? "destroyed" : "airborne", extra: { waitAt: 160, diveAt: apart && a === "sync" ? 170 + id * 5 : 170 } })) })));
let R = T.reading(plant({}));
ok("at the bars: 8 fewer lost; 30 second-pass hits against 20 (x1.5, +10 -- under the +20 minimum, so NOT SHOWN); 4 down", R.r1 === "IT LIVES LONGER" && R.r2 === "NOT SHOWN" && R.r3 === "IT BRINGS THE BOMBER DOWN", J([R.r1, R.r2, R.r3]));
R = T.reading(plant({ hitsSync: 40 }));
ok("40 against 20 (x2, +20) -> IT HURTS THE BOMBER MORE", R.r2 === "IT HURTS THE BOMBER MORE");
R = T.reading(plant({ apart: true }));
ok("!! check 2: if SYNC's trainers dive seconds apart, SYNC is VOID", R.r1 === "VOID" && R.r2 === "VOID" && R.r3 === "VOID" && R.checks.goesTogether === false);

console.log("\n5. THE COMMAND");
const src = fs.readFileSync(path.join(HERE, "bomberSyncDive.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it refuses to fly again once its record exists; it dives with the gun-dive law, imported", /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && /GD\.diveLaw\(bomber\)/.test(src));
ok("this gate flies no seed of the round (only seed 9)", ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
