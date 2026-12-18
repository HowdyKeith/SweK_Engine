// WebGLEngine/tools/ship/bomberSecondPassAngle-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberSecondPassAngle.mjs (docs/BOMBER-SECOND-PASS-ANGLE.md).
// Run: node tools/ship/bomberSecondPassAngle-selfcheck.mjs      (~1.4-2.1 s; IT NEVER FLIES THE ROUND -- it flies seed 9 only, in no set of the round, and reads no record of the round's)
//   1 THE NUMBERS and the registration says the same   2 THE RULE on a planted bomber and pilot   3 THE ARENA (seed 9)   4 THREE FIGHTS (seed 9): the first-pass check, the record
//   5 THE READINGS on planted fights, every branch   6 THE COMMAND
// SABOTAGED 2026-12-08, before any fight of the round, each restored after:
//   Z1 HIGH at +200 m, not +300                          -> 2 red
//   Z2 the rule held from the start, not from the first leave -> 4 red
//   Z3 the rule never released                             -> 2 red
//   Z4 rounds fired counted from the start of the fight, not the first leave -> 0 red at first: on seed 9 the only trainer that fired did so before it left, and no row compared the two counts. A row now pins seed 9's fighter 3 (6 fired, none after leaving). Re-sabotaged: 1 red
//   Z5 reading 3's bar the wrong way (more lost reads as living longer) -> 1 red
"use strict";
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberSecondPassAngle.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }

console.log("1. THE NUMBERS");
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532]];
ok("!! seeds 601-632, fresh: none in any earlier bomber round's set", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 601 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)));
ok("!! the six arms, the offsets 0, +300 and -300 m, 400 s, the reach 600 m, the bars 10, 6 and 8", J(T.ARMS) === J(["behind", "high", "low", "silent+behind", "silent+high", "silent+low"]) && J(T.OFFSETS) === J({ behind: 0, high: 300, low: -300 }) &&
    T.SECONDS === 400 && T.REACH_M === 600 && J(T.BARS) === J({ fire: 10, hurts: 6, lives: 8 }) && T.heightOf("silent+low") === "low" && T.silentArm("silent+high") && !T.silentArm("high"));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SECOND-PASS-ANGLE.md"), "utf8");
ok("the registration says the same", /Fresh seeds 601-632/.test(note) && /OFFSET \+300 m/.test(note) && /OFFSET -300 m/.test(note) && /400 s in every arm/.test(note) && /at least 10 more trainers/.test(note) && /at least 6 more of 32/.test(note) && /at least 8 fewer returners/.test(note));

console.log("\n2. THE RULE (a planted bomber at 500 m and a pilot that reports the altitude it is asked for)");
const bomber = { state: { pos: [0, 0, 500] } }, asked = [], pilot = (s, t) => { asked.push(t.altitude); return {}; };
const walk = (offset, path3) => { asked.length = 0; const w = T.heightRule(pilot, bomber, offset); const ph = []; for (const p of path3) { w({ pos: p }, { altitude: 111, heading: 1, airspeed: 45 }, [0, 0, 0]); ph.push(w.phase()); } return { asked: [...asked], ph }; };
const route = [[2000, 0, 500], [400, 0, 500], [-900, 0, 500], [-450, 0, 700], [-250, 0, 750]];   // far, in, out (left), closing at 450 m horizontal, under 300 m horizontal
const hi = walk(300, route);
ok("HIGH: the pursuit's altitude until the first leave, then the bomber's + 300 until the horizontal range is under 300 m, then the pursuit's again", J(hi.asked) === J([111, 111, 800, 800, 111]) && J(hi.ph) === J(["first", "first", "held", "held", "released"]), J(hi));
const lo = walk(-300, route);
ok("LOW: the same, at the bomber's - 300", J(lo.asked) === J([111, 111, 200, 200, 111]));
ok("BEHIND (offset 0) is the identity: the pursuit's altitude every tick, never held", J(walk(0, route).asked) === J([111, 111, 111, 111, 111]) && walk(0, route).ph.every((p) => p === "first"));
ok("a trainer never within 600 m is never held", walk(300, [[2000, 0, 500], [900, 0, 500], [700, 0, 500]]).ph.every((p) => p === "first"));
const passThrough = (() => { asked.length = 0; const w = T.heightRule((s, t) => t, bomber, 300); return w({ pos: [-900, 0, 500] }, { altitude: 111, heading: 1.25, airspeed: 47 }); })();
ok("only the altitude is replaced: heading and airspeed are the pursuit's", passThrough.heading === 1.25 && passThrough.airspeed === 47);

console.log("\n3. THE ARENA (seed 9)");
const bh = T.armArena(9, "behind"), bs = T.armArena(9, "silent+high");
ok("head-on, three trainers, the parts trigger on, 400 s, every fighter's pilot wrapped with its arm's offset", bh.scenario.kind === "head-on" && bh.partsTrigger === true && bh.arena.seconds === 400 && bh.arena.crafts.slice(1).every((c) => typeof c.pilot.phase === "function" && c.heightOffset === 0) && bs.arena.crafts.slice(1).every((c) => c.heightOffset === 300));
ok("the gunners are silenced in the SILENT arms only", bs.arena.crafts[0].seats.every((s) => s.silenced === true) && !bh.arena.crafts[0].seats.some((s) => s.silenced === true));

console.log("\n4. THREE FIGHTS (seed 9)");
const three = ["behind", "high", "low"].map((a) => T.flyArm(9, a));
ok("!! the first-pass check holds on seed 9: each fighter leaves 600 m at the same tick in all three arms", T.firstPass(three).filter((x) => !x.startsWith("silent")).length === 0, J(three.map((f) => f.fighters.map((x) => x.leftAt))));
const moved = three.map((f, i) => (i === 1 ? { ...f, fighters: f.fighters.map((x, k) => (k === 2 && x.leftAt !== null ? { ...x, leftAt: x.leftAt + 1 } : x)) } : f));
ok("the check catches a first leave one second late in one arm", three[1].fighters[2].leftAt === null || T.firstPass(moved).includes("behind seed 9"));
ok("the record: each fighter's status, rounds fired in all and on the second pass (never more than in all), first leave, re-entries", three.every((f) => ["roundsHit", "secondHits", "fighters"].every((k) => k in f) && f.fighters.every((x) => x.firedSecond >= 0 && x.firedSecond <= x.fired && "leftAt" in x && Array.isArray(x.reentries))));
const f3 = three[0].fighters.find((x) => x.id === 3);
ok("!! rounds on the second pass are counted from the first leave: seed 9's fighter 3 fired 6 on its first pass, left at 18.3 s, and fired none after", f3.fired === 6 && f3.leftAt === 18.3 && f3.firedSecond === 0, J(f3));
ok("a fighter that never left fired nothing on a second pass", three.every((f) => f.fighters.every((x) => x.leftAt !== null || x.firedSecond === 0)));

console.log("\n5. THE READINGS (planted)");
const fx = (id, o) => ({ id, status: "airborne", fired: 0, held: 0, killedAt: null, collidedWith: null, leftAt: 20, firedSecond: 0, reentries: [], ...o });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 12 }, (_, i) => ({ seed: i, arm: a, roundsHit: 0, secondHits: (spec[a] || {}).hit && i < spec[a].hit ? 1 : 0, bomberStatus: "airborne", t: 400,
    fighters: [1, 2, 3].map((id) => fx(id, { reentries: [{ left: 20, back: 150 }], firedSecond: (spec[a] || {}).fire && i * 3 + id <= spec[a].fire ? 5 : 0, status: (spec[a] || {}).lost && i * 3 + id <= spec[a].lost ? "destroyed" : "airborne" })) })));
let R = T.reading(plant({ behind: { lost: 30 }, high: { fire: 10, hit: 6, lost: 22 }, low: { fire: 9, hit: 5, lost: 23 } }));
ok("HIGH at exactly the bars: 10 more firing, 6 more fights with a second-pass hit, 8 fewer returners lost -> all three readings", R.high.fire === "IT GETS TO FIRE" && R.high.hurts === "IT HURTS THE BOMBER" && R.high.lives === "IT LIVES LONGER", J(R.high));
ok("LOW one short of each bar -> NOT SHOWN three times", R.low.fire === "NOT SHOWN" && R.low.hurts === "NOT SHOWN" && R.low.lives === "NOT SHOWN", J(R.low));
ok("a planted set with the same first leaves everywhere is not void", R.void.length === 0);

console.log("\n6. THE COMMAND");
const src = fs.readFileSync(path.join(HERE, "bomberSecondPassAngle.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it refuses to fly again once its record exists, and writes to brain/rig-results/bomber-second-pass-angle.json", /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && T.OUT.endsWith(path.join("brain", "rig-results", "bomber-second-pass-angle.json")));
ok("this gate flies no seed of the round (only seed 9)", ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
