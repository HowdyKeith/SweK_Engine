// WebGLEngine/tools/ship/bomberSecondPass-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberSecondPass.mjs (docs/BOMBER-HEAD-ON-SECOND-PASS.md).
// Run: node tools/ship/bomberSecondPass-selfcheck.mjs      (~2 s; IT NEVER FLIES THE ROUND -- it flies seed 9 only, in no set of the round, and reads no record of the round's)
//   1 THE NUMBERS and the registration says the same   2 THE ARENA (head-on, the length, the parts trigger, the silence)   3 ONE SEED'S FOUR FIGHTS (seed 9): the determinism check, the record
//   4 THE RE-ENTRY RULE on planted ranges   5 THE READINGS on planted fights, every branch, and the void   6 THE COMMAND (never flies twice; no round seed in this gate)
// SABOTAGED 2026-12-08, before any fight of the round, each restored after:
//   Y1 a seed short                                    -> 1 red
//   Y2 the 300 s arm flown at 90 s                      -> 2 red
//   Y3 the gunners silenced in every arm               -> 1 red
//   Y4 a re-entry counted on the first entry          -> 3 red
//   Y5 reading 1's bar at a quarter, not half          -> 2 red
"use strict";
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberSecondPass.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }

console.log("1. THE NUMBERS");
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432]];
ok("!! seeds 501-532, fresh: none in any earlier bomber round's set", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 501 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)));
ok("!! the four arms, 90 s and 300 s, the bars 6 of 32, 8 of 96 and half, the reach 600 m", J(T.ARMS) === J(["head-on-90", "head-on-300", "silent+head-on-90", "silent+head-on-300"]) && T.SHORT === 90 && T.LONG === 300 &&
    J(T.BARS) === J({ hurts: 6, costs: 8, comeBack: 0.5 }) && T.REACH_M === 600 && T.secondsOf("silent+head-on-300") === 300 && T.secondsOf("head-on-90") === 90 && T.silentArm("silent+head-on-90") && !T.silentArm("head-on-300"));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-HEAD-ON-SECOND-PASS.md"), "utf8");
ok("the registration says the same: the seeds, the change, the arms, the bars, the reach", /Fresh seeds 501-532/.test(note) && /the fight's length, 90 s to 300 s/.test(note) && /Four arms over the same 32 seeds/.test(note) &&
    /at least 6 more of 32/.test(note) && /at least 8 more of 96/.test(note) && /at least half of the trainers still flying at 90 s/.test(note) && /600 m/.test(note));

console.log("\n2. THE ARENA (seed 9)");
const b90 = T.armArena(9, "head-on-90"), b300 = T.armArena(9, "head-on-300"), bs = T.armArena(9, "silent+head-on-300");
ok("head-on, as bomberFight places it, three trainers, the parts trigger on every fighter (the default)", b90.scenario.kind === "head-on" && b90.arena.crafts.length === 4 && b90.partsTrigger === true && b90.arena.crafts.slice(1).every((c) => c.partsTrigger === true) && b90.fighterClass === "trainer");
ok("the ONE change: the arena's length is 90 s or 300 s, and the starts are the same", b90.arena.seconds === 90 && b300.arena.seconds === 300 && J(b90.scenario) === J(b300.scenario));
const seatFires = (b) => b.arena.crafts[0].seats.map((st) => st.silenced === true);
ok("the gunners are silenced in the SILENT arms only", seatFires(bs).every(Boolean) && !seatFires(b300).some(Boolean) && !seatFires(b90).some(Boolean));

console.log("\n3. ONE SEED'S FOUR FIGHTS (seed 9)");
const four = T.ARMS.map((a) => T.flyArm(9, a));
ok("!! the determinism check holds on seed 9: each 300 s fight at 90 s is its 90 s fight's end, firing and silent", T.determinism(four).length === 0, J(T.determinism(four)));
ok("a 90 s fight's state at 90 s is its end", four.filter((f) => f.seconds === 90).every((f) => J(f.at90.fighters) === J(f.fighters.map(({ id, status, fired, held, killedAt }) => ({ id, status, fired, held, killedAt })))));
ok("the record: each fight's arm, seconds, rounds hit, hits after 90 s (none in a 90 s fight), and each fighter's status and re-entries", four.every((f) => ["seed", "arm", "seconds", "roundsHit", "hitsAfter90", "at90", "fighters"].every((k) => k in f) && f.fighters.every((x) => Array.isArray(x.reentries))) && four.filter((f) => f.seconds === 90).every((f) => f.hitsAfter90 === 0));
const planted = J([four[0]].map((f) => ({ ...f, roundsHit: f.roundsHit + 1 })));
ok("the check catches a difference: one more hit in a 90 s fight voids that seed", T.determinism([JSON.parse(planted)[0], ...four.slice(1)]).includes("head-on-300 seed 9"));

console.log("\n4. THE RE-ENTRY RULE");
ok("in, out, in again is one re-entry, with when it left and when it came back", J(T.reentries([[0, 900], [1, 500], [2, 700], [3, 650], [4, 590]])) === J([{ left: 2, back: 4 }]));
ok("never in is none; in and staying out is none; approaching once is none", T.reentries([[0, 900], [1, 800]]).length === 0 && T.reentries([[0, 500], [1, 900], [2, 2000]]).length === 0 && T.reentries([[0, 900], [1, 500], [2, 400]]).length === 0);
ok("two returns are two", T.reentries([[0, 500], [1, 700], [2, 500], [3, 700], [4, 500]]).length === 2);

console.log("\n5. THE READINGS (planted)");
const fighter = (id, status, back, flyingAt90 = true) => ({ id, status, fired: 0, held: 0, killedAt: null, collidedWith: null, reentries: back ? [{ left: 20, back }] : [], _a: flyingAt90 });
const fight = (seed, arm, roundsHit, fs3) => ({ seed, arm, seconds: T.secondsOf(arm), roundsHit, hitsAfter90: arm.endsWith("-300") ? roundsHit : 0, bomberStatus: "airborne", t: 90, fighters: fs3.map(({ _a, ...x }) => x),
    at90: { roundsHit: arm.endsWith("-300") ? 0 : roundsHit, bomber: "airborne", fighters: fs3.map(({ id, _a }) => ({ id, status: _a ? "airborne" : "destroyed", fired: 0, held: 0, killedAt: null })) } });
const set = (r300, k300, back) => T.ARMS.flatMap((a) => Array.from({ length: 4 }, (_, i) => fight(i, a, a === "head-on-300" ? r300[i] : 0,
    [1, 2, 3].map((id) => fighter(id, a === "head-on-300" && id <= k300 ? "destroyed" : "airborne", a === "head-on-300" && id <= back ? 150 : null)))));
let R = T.reading(set([1, 1, 1, 1], 3, 2));
ok("reading 1 THEY COME BACK at 2 of 3 survivors back; reading 3 IT COSTS at 12 more lost (4 fights x 3)", R.r1 === "THEY COME BACK" && R.r3 === "IT COSTS THE TRAINERS", J([R.r1, R.r3, R.per["head-on-300"].cameBack, R.per["head-on-300"].flyingAt90]));
ok("reading 2 NOT SHOWN at 4 more fights with a hit (the bar is 6)", R.r2 === "NOT SHOWN");
R = T.reading(set([0, 0, 0, 0], 0, 1));
ok("reading 1 NOT SHOWN at 1 of 3 back; reading 3 NOT SHOWN with none lost", R.r1 === "NOT SHOWN" && R.r3 === "NOT SHOWN", J([R.per["head-on-300"].cameBack, R.per["head-on-300"].flyingAt90]));
const many = T.ARMS.flatMap((a) => Array.from({ length: 6 }, (_, i) => fight(i, a, a === "head-on-300" ? 1 : 0, [fighter(1, "airborne", null)])));
ok("reading 2 THE SECOND PASS HURTS THE BOMBER at 6 more fights with a hit", T.reading(many).r2 === "THE SECOND PASS HURTS THE BOMBER");
ok("a planted set with every pair matching is not void; the 128-fight record's own pairs are checked the same way", T.reading(many).void.length === 0);

console.log("\n6. THE COMMAND");
const src = fs.readFileSync(path.join(HERE, "bomberSecondPass.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it refuses to fly again once its record exists, and writes to brain/rig-results/bomber-head-on-second-pass.json", /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && T.OUT.endsWith(path.join("brain", "rig-results", "bomber-head-on-second-pass.json")));
ok("this gate flies no seed of the round (only seed 9)", ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
