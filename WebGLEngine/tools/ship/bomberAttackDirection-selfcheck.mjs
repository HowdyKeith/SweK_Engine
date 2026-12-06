// WebGLEngine/tools/ship/bomberAttackDirection-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/bomberAttackDirection-selfcheck.mjs      (seconds; IT NEVER FLIES THE ROUND -- it flies seed 9 only, which is in no set of the round, and reads no record of the round's)
//
// THE GATE OF tools/ship/bomberAttackDirection.mjs (registered first in docs/BOMBER-ATTACK-DIRECTION.md).
//   1 THE NUMBERS (seeds, arms, bars, the reach) and the registration says the same   2 THE ARENA (the kind is build()'s, the gunners silenced only in SILENT arms, the parts trigger on in every arm, nothing else)
//   3 ONE FIGHT (seed 9): the record's fields, the seconds in reach   4 THE READINGS on planted fights, every branch   5 THE COMMAND (never flies twice; no flight in this gate of a round seed)
// SABOTAGE LOG (2026-12-06, before any fight of the round; byte-safe worktree runner, this gate alone): X01 a seed short 2 | X02 the gunners silenced in every arm 1 | X03 the parts trigger off 6 | X04 the stern
//   placement for every arm 5 | X05 the lives bar 7 2 | X06 the hurts bar against the arm's own 1 | X07 lives read on the silent arm 2 | X09 reach 1000 1 | X12 an aim part set 2 (rows red, the
//   registration row left out: the worktree has no docs/, so it threw in every mutant). FIRST PASS: X10 (a collision with the bomber called a fighter's) and X11 (no refusal to fly twice) went red only on
//   that row: two source rows were added and both re-ran RED (1 each). X08 (seconds in reach counted after the bomber falls) is EQUIVALENT and declared: the arena ends the fight as the bomber falls, so no
//   tick is flown after it; the row that would have caught it now checks that the fight does end then.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./bomberAttackDirection.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), ROOT = path.resolve(ENG, "..");
let fails = 0;
const ok = (n, c, d = "") => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "  -- " + d : ""}`); if (!c) fails++; };
const section = (fn) => { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } };
const J = JSON.stringify;
console.log("bomberAttackDirection-selfcheck -- the trainers' attack direction against the gunners: the numbers, the arena, one fight, the readings, the command\n");

console.log("1. THE NUMBERS");
section(() => {
    ok("!! seeds 401-432, the six arms, the bars 8 of 96 and 6 of 32, the reach 600 m", J(W.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 401 + i)) && J(W.ARMS) === J(["stern", "silent+stern", "beam", "silent+beam", "head-on", "silent+head-on"]) && W.BARS.lives === 8 && W.BARS.hurts === 6 && W.REACH_M === 600);
    ok("!! the kinds are bomberFight's own", W.KINDS.every((k) => BF.KINDS.includes(k)) && W.kindOf("silent+head-on") === "head-on" && W.kindOf("beam") === "beam");
    const note = noComments(fs.readFileSync(path.join(ROOT, "docs", "BOMBER-ATTACK-DIRECTION.md"), "utf8")).replace(/\s+/g, " ");   // noComments leaves this note unchanged (it has no // or /*); it marks the read as unwrapped for gateQuality
    ok("the registration says the same: the seeds, the arms, the bars, the reach, the parts trigger in every arm", /Fresh seeds 401-432/.test(note) && /Six arms over the same 32 seeds/.test(note) && /at least 8 fewer of 96/.test(note) && /at least 6 more of 32/.test(note) && /inside 600 m/.test(note) && /Every arm uses the parts trigger/.test(note));
});

console.log("\n2. THE ARENA (seed 9)");
section(() => {
    for (const arm of W.ARMS) {
        const a = W.armArena(9, arm).arena, base = BF.build(9, W.kindOf(arm), { fighterClass: "trainer", scale: 2, gunners: "regular" }).arena;
        const same = a.crafts.length === base.crafts.length && a.crafts.every((c, i) => J(c.state.pos) === J(base.crafts[i].state.pos) && J(c.state.vel) === J(base.crafts[i].state.vel));
        ok(`!! ${arm}: build()'s placement for ${W.kindOf(arm)}, the parts trigger on every fighter, aimPart untouched`, same && a.crafts.slice(1).every((c) => c.partsTrigger === true && !c.aimPart));
    }
    const gunnersFire = (arm) => { const a = W.armArena(9, arm).arena, b = a.crafts[0].id; let seen = false; while (!a.done && !seen) { A.stepArena(a); seen = a.rounds.some((r) => r.owner === b); } return seen; };
    ok("!! FLOWN (seed 9): the bomber's gunners put rounds in the air in STERN, BEAM and HEAD-ON, and none in any SILENT arm", ["stern", "beam", "head-on"].every(gunnersFire) && !["silent+stern", "silent+beam", "silent+head-on"].some(gunnersFire));
});

console.log("\n3. ONE FIGHT (seed 9, in no set of the round)");
let rec = null;
section(() => {
    rec = W.flyArm(9, "head-on");
    ok("!! the record: the seed, the arm, the end, the hits on the bomber, the bomber's status, each fighter's status, rounds, kill time, seconds in reach and collision partner", rec.seed === 9 && rec.arm === "head-on" && Number.isFinite(rec.t) && Number.isInteger(rec.roundsHit) && typeof rec.bomberStatus === "string" &&
        rec.fighters.length === 3 && rec.fighters.every((f) => typeof f.status === "string" && Number.isFinite(f.fired) && Number.isFinite(f.inReachS) && f.inReachS >= 0 && f.inReachS <= rec.t + 1e-9 && (f.collidedWith === null || ["fighter", "bomber"].includes(f.collidedWith))), J(rec.fighters.map((f) => [f.status, f.inReachS])));
    ok("!! a fighter that fired at the bomber was in reach for some time (the gun's range is inside 600 m)", rec.fighters.filter((f) => f.fired > 0).every((f) => f.inReachS > 0));
    ok("!! the same fight flown twice is the same record", J(W.flyArm(9, "head-on")) === J(rec));
    const sil = W.flyArm(9, "silent+stern");
    ok("!! THE SECONDS IN REACH END WITH THE BOMBER: silent+stern seed 9 brings it down, the fight ends as it falls, and no fighter's time in reach passes that moment", sil.bomberStatus === "destroyed" && Number.isFinite(sil.bomberDownAt) && sil.t === sil.bomberDownAt && sil.fighters.every((f) => f.inReachS <= sil.bomberDownAt + 1e-9), J([sil.bomberDownAt, sil.t, sil.fighters.map((f) => f.inReachS)]));
});

console.log("\n4. THE READINGS (planted fights)");
section(() => {
    const fighter = (status, hit) => ({ id: 0, status, fired: hit ? 10 : 0, held: 0, killedAt: null, inReachS: 5, collidedWith: null });
    const plant = (gun, hit) => W.ARMS.flatMap((a) => W.SEEDS.map((s) => { const k = W.kindOf(a), d = gun[a] || 0, h = hit[a] || 0; const i = s - 401;
        return { seed: s, arm: a, over: "time", t: 90, roundsHit: i < h ? 3 : 0, bomberStatus: "airborne", fighters: [0, 1, 2].map((j) => fighter(i * 3 + j < d ? "destroyed" : "airborne", i < h)) }; void k; }));
    const base = { stern: 80, beam: 80, "head-on": 80 }, hb = { stern: 4, beam: 4, "head-on": 4 };
    const R0 = W.reading(plant(base, hb)), R1 = W.reading(plant({ ...base, beam: 72, "head-on": 73 }, { ...hb, beam: 10, "head-on": 9 }));
    ok("!! nothing moved: NOT SHOWN both ways for both directions", J(R0.r1) === J({ beam: "NOT SHOWN", "head-on": "NOT SHOWN" }) && J(R0.r2) === J({ beam: "NOT SHOWN", "head-on": "NOT SHOWN" }));
    ok("!! 8 fewer to the gunners LIVES LONGER, 7 NOT SHOWN; a hit in 6 more fights HURTS MORE, 5 NOT SHOWN", R1.r1.beam === "IT LIVES LONGER" && R1.r1["head-on"] === "NOT SHOWN" && R1.r2.beam === "IT HURTS THE BOMBER MORE" && R1.r2["head-on"] === "NOT SHOWN", J([R1.r1, R1.r2]));
    ok("!! the SILENT arms move no reading", J(W.reading(plant({ ...base, "silent+beam": 0 }, { ...hb, "silent+beam": 32 })).r1) === J(R0.r1) && J(W.reading(plant({ ...base, "silent+beam": 0 }, { ...hb, "silent+beam": 32 })).r2) === J(R0.r2));
    ok("the report counts each arm's fights, hits, losses and the median seconds in reach", R0.per.stern.of === 32 && R0.per.stern.toGunners === 80 && R0.per.stern.fightsWithHit === 4 && R0.per.stern.medianInReachS === 5);
});

console.log("\n5. THE COMMAND");
section(() => {
    const src = fs.readFileSync(path.join(HERE, "bomberAttackDirection.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
    ok("!! it refuses to fly a second time, and prints nothing of what it found when it flies", /is already there -- the round has been flown once/.test(src) && !/console\.log/.test(src.split("if (fs.existsSync(OUT))")[1] || "x"));
    ok("!! a collision is named by its partner: with the bomber's id \"bomber\", any other \"fighter\"", /withWhom\.get\(f\.id\) === bomber\.id \? "bomber" : "fighter"/.test(src));
    ok("!! the refusal is the first thing the flight does", /\n    if \(fs\.existsSync\(OUT\)\) \{ console\.error/.test(src) && src.indexOf("if (fs.existsSync(OUT))") < src.indexOf("const fights = [];"));
    ok("!! this gate flies seed 9 only and reads no record of the round's", !/W\.flyArm\((?!9,)/.test(me) && !/W\.OUT/.test(me));
});
console.log(`\nbomberAttackDirection-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
