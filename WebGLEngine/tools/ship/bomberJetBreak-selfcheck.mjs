// WebGLEngine/tools/ship/bomberJetBreak-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberJetBreak.mjs (docs/BOMBER-JET-BREAK.md).
// Run: node tools/ship/bomberJetBreak-selfcheck.mjs      (~2 s; IT NEVER FLIES THE ROUND -- it flies seed 9 only, and reads no record of the round's)
// SABOTAGED 2026-12-09, before any fight of the round, each restored after:
//   O1 breakRange 300 (no change)                       -> 2 red
//   O2 the BREAK guide also changes breakClosing          -> 1 red
//   O3 rammed and shot down counted together               -> 2 red
//   O4 reading 1 ignores the "at least 5 fewer" half       -> 1 red
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberJetBreak.mjs";
import { GUIDE_JET } from "../../brain/jetFight.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }

console.log("1. THE NUMBERS");
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432]];
ok("!! seeds 1501-1532, fresh", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 1501 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)));
ok("!! the ONE change: GUIDE_BREAK is GUIDE_JET with breakRange 400, every other field equal; GUIDE_JET's own is 300", GUIDE_JET.breakRange === 300 && T.GUIDE_BREAK.breakRange === 400 &&
    Object.keys(GUIDE_JET).every((k) => k === "breakRange" || J(GUIDE_JET[k]) === J(T.GUIDE_BREAK[k])) && Object.keys(T.GUIDE_BREAK).length === Object.keys(GUIDE_JET).length);
ok("four arms, 300 s, the bars a quarter and 5, 2, 10", J(T.ARMS) === J(["jet", "jet-break400", "silent+jet", "silent+jet-break400"]) && T.SECONDS === 300 && J(T.BARS) === J({ ramShare: 0.25, ramFewer: 5, shotSlack: 2, secondFire: 10 }));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-JET-BREAK.md"), "utf8");
ok("the registration says the same", /Fresh seeds 1501-1532/.test(note) && /`breakRange`, 300 m to 400 m/.test(note) && /at most a quarter of JET's and at least 5 fewer/.test(note) && /at least JET's minus 2/.test(note));

console.log("\n2. THE CHECK AND FOUR FIGHTS (seed 9)");
ok("!! the guide check holds on seed 9", T.guideCheck(9) === true);
const four = T.ARMS.map((a) => T.flyArm(9, a));
ok("!! seed 9 as flown when this gate was written: JET 58 hits, JET-BREAK400 37; neither brings the bomber down; the silent BREAK jets all fly on", four[0].roundsHit === 58 && four[1].roundsHit === 37 && four.every((f) => f.bomberStatus === "airborne") && four[3].fighters.every((x) => x.status === "airborne"), J(four.map((f) => f.roundsHit)));
ok("the arm name is the tool's, the record the jet-class tool's", four.every((f, i) => f.arm === T.ARMS[i] && "firedAfterLeave" in f.fighters[0]));

console.log("\n3. THE READINGS (planted)");
const plant = (jRam, jShot, bRam, bShot, second = 0) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 0,
    bomberStatus: a === "jet" ? (i < jRam ? "collided" : i < jRam + jShot ? "destroyed" : "airborne") : a === "jet-break400" ? (i < bRam ? "collided" : i < bRam + bShot ? "destroyed" : "airborne") : "airborne",
    fighters: [1, 2, 3].map((id) => ({ id, status: "airborne", fired: 0, collidedWith: null, firedAfterLeave: a === "jet-break400" && i * 3 + id <= second ? 2 : 0, returned: false })) })));
let R = T.reading(plant(11, 10, 2, 8, 10));
ok("rams 11 -> 2 (a quarter or less, 9 fewer): IT STOPS RAMMING; shot 10 -> 8 (within 2): AT LEAST AS MANY; 10 firing after leaving: ITS SECOND PASS FIRES", R.r1 === "IT STOPS RAMMING" && R.r2 === "IT SHOOTS DOWN AT LEAST AS MANY" && R.r3 === "ITS SECOND PASS FIRES", J([R.r1, R.r2, R.r3]));
R = T.reading(plant(4, 10, 1, 7));
ok("rams 4 -> 1 (a quarter, but only 3 fewer): NOT SHOWN; shot 10 -> 7: FEWER", R.r1 === "NOT SHOWN" && R.r2 === "IT SHOOTS DOWN FEWER" && R.r3 === "NOT SHOWN", J([R.r1, R.r2]));
ok("rammed and shot down are counted apart; report is the readings' table; BREAK_RANGE is the guide's 400", R.per.jet.rammed === 4 && R.per.jet.shotDown === 10 && J(T.report(plant(4, 10, 1, 7))) === J(R.per) && T.BREAK_RANGE === T.GUIDE_BREAK.breakRange);
ok("a failed guide check voids every reading", Object.values(T.reading(plant(11, 10, 2, 8), false)).slice(1).every((v) => v === "VOID"));

console.log("\n4. THE COMMAND");
const src = fs.readFileSync(path.join(HERE, "bomberJetBreak.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it refuses to fly again once its record exists; it records the guide check in the file", /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && /guideCheck: ok/.test(src));
ok("this gate flies no seed of the round (only seed 9)", ![...me.matchAll(/(?:flyArm|armArena|guideCheck|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
