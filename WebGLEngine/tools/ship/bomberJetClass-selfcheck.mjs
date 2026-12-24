// WebGLEngine/tools/ship/bomberJetClass-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberJetClass.mjs (docs/BOMBER-JET-CLASS.md).
// Run: node tools/ship/bomberJetClass-selfcheck.mjs      (~3 s; IT NEVER FLIES THE ROUND -- it flies seed 9 only, and reads no record of the round's)
// SABOTAGED 2026-12-09, before any fight of the round, each restored after:
//   P1 every arm flown as the trainer              -> 2 red
//   P2 the gunners silenced in every arm             -> 2 red
//   P3 rounds after the leave counted from the start -> 2 red
//   P4 reading 1's bar at 4, not 8                  -> 1 red
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberJetClass.mjs";
import * as BF from "../../brain/bomberFight.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }

console.log("1. THE NUMBERS");
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303]];
ok("!! seeds 1401-1432, fresh", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 1401 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)));
ok("!! eight arms {trainer, jet} x {head-on, stern} x {firing, silent}; 300 s; reach 600 m; bars 8, 8, 10", T.ARMS.length === 8 && J(T.CLASSES) === J(["trainer", "jet"]) && J(T.KINDS) === J(["head-on", "stern"]) &&
    T.CLASSES.every((c) => BF.FIGHTER_CLASSES.includes(c)) && T.KINDS.every((k) => BF.KINDS.includes(k)) && T.SECONDS === 300 && T.REACH_M === 600 && J(T.BARS) === J({ down: 8, lives: 8, secondFire: 10 }) &&
    J(T.parseArm("silent+jet/stern")) === J({ silent: true, cls: "jet", kind: "stern" }));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-JET-CLASS.md"), "utf8");
ok("the registration says the same", /Fresh seeds 1401-1432/.test(note) && /trainer` to `jet`/.test(note) && /Every fight is 300 s/.test(note) && /at least 8 more of 32/.test(note) && /at least 10 jets fire/.test(note));

console.log("\n2. THE ARENA (seed 9)");
const aj = T.armArena(9, "jet/stern"), at = T.armArena(9, "silent+trainer/head-on");
ok("the arm's class and kind, the parts trigger, 300 s; only silent arms silenced", aj.fighterClass === "jet" && aj.scenario.kind === "stern" && aj.partsTrigger === true && aj.arena.seconds === 300 && at.fighterClass === "trainer" &&
    at.arena.crafts[0].seats.every((s) => s.silenced) && !aj.arena.crafts[0].seats.some((s) => s.silenced));

console.log("\n3. EIGHT FIGHTS (seed 9)");
const f = Object.fromEntries(T.ARMS.map((a) => [a, T.flyArm(9, a)]));
ok("!! seed 9 as flown when this gate was written: jet/stern downs the bomber at 14 s losing none; jet/head-on lands 58 hits, all three lost, none firing after leaving; trainer/head-on 6 hits",
    f["jet/stern"].bomberStatus !== "airborne" && Math.round(f["jet/stern"].bomberDownAt) === 14 && f["jet/stern"].fighters.every((x) => x.status === "airborne") &&
    f["jet/head-on"].roundsHit === 58 && f["jet/head-on"].fighters.every((x) => x.status === "destroyed" && x.firedAfterLeave === 0) && f["trainer/head-on"].roundsHit === 6,
    J([f["jet/stern"].bomberDownAt, f["jet/head-on"].roundsHit, f["trainer/head-on"].roundsHit]));
ok("!! rounds after the leave are counted from the leave: silent trainer/head-on's survivor fired 71, 65 of them after leaving", J(f["silent+trainer/head-on"].fighters.map((x) => [x.fired, x.firedAfterLeave])) === J([[0, 0], [71, 65], [0, 0]]));

console.log("\n4. THE READINGS (planted)");
const fx = (o) => ({ id: 2, status: "airborne", fired: 0, killedAt: null, collidedWith: null, leftAt: null, firedAfterLeave: 0, returned: false, ...o });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 12 }, (_, i) => ({ seed: i, arm: a, t: 300, roundsHit: 0, bomberDownAt: null,
    bomberStatus: (spec[a] || {}).down && i < spec[a].down ? "destroyed" : "airborne",
    fighters: [1, 2, 3].map((id) => fx({ id, status: (spec[a] || {}).lost && i * 3 + id <= spec[a].lost ? "destroyed" : "airborne", firedAfterLeave: (spec[a] || {}).second && i * 3 + id <= spec[a].second ? 3 : 0 })) })));
let R = T.reading(plant({ "trainer/head-on": { lost: 30 }, "jet/head-on": { down: 8, lost: 22, second: 10 }, "trainer/stern": { lost: 30, down: 1 }, "jet/stern": { down: 8, lost: 23 } }));
ok("HEAD-ON at the bars -> all three; STERN one short of each -> NOT SHOWN (and it has no reading 3)", R["head-on"].down === "THE JET BRINGS THE BOMBER DOWN" && R["head-on"].lives === "THE JET LIVES LONGER" && R["head-on"].second === "THE JET'S SECOND PASS FIRES" &&
    R.stern.down === "NOT SHOWN" && R.stern.lives === "NOT SHOWN" && R.stern.second === undefined, J(R));

ok("report is the per-arm table the readings read", J(T.report(plant({ "jet/stern": { down: 3 } }))) === J(T.reading(plant({ "jet/stern": { down: 3 } })).per) && T.report(plant({ "jet/stern": { down: 3 } }))["jet/stern"].bomberDown === 3);

console.log("\n5. THE COMMAND");
const src = fs.readFileSync(path.join(HERE, "bomberJetClass.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it refuses to fly again once its record exists", /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && T.OUT.endsWith(path.join("brain", "rig-results", "bomber-jet-class.json")));
ok("this gate flies no seed of the round (only seed 9)", ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
