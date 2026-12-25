// WebGLEngine/tools/ship/bomberScaleToday-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScaleToday.mjs (docs/BOMBER-SCALE-TODAY.md). Run: node tools/ship/bomberScaleToday-selfcheck.mjs (~1 s; seed 9 only, no seed of the round).
// SABOTAGED 2026-12-09, before any fight of the round, each restored after:
//   L1 every arm flown at scale 2              -> 1 red
//   L2 HOLDS at 6 or fewer, not 4               -> 3 red
//   L3 rams left out of bombers down            -> 1 red
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScaleToday.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732]];
ok("!! seeds 1801-1816, fresh; twelve arms {trainer, jet} x {head-on, stern} x {2, 3, 4}; 300 s; HOLDS <= 4, WINS >= 12", J(T.SEEDS) === J(Array.from({ length: 16 }, (_, i) => 1801 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    T.ARMS.length === 12 && J(T.CLASSES) === J(["trainer", "jet"]) && J(T.KINDS) === J(["head-on", "stern"]) && J(T.SCALES) === J([2, 3, 4]) && T.SECONDS === 300 && T.HOLDS === 4 && T.WINS === 12 && J(T.parseArm("jet/stern/3")) === J({ cls: "jet", kind: "stern", scale: 3 }));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE-TODAY.md"), "utf8");
ok("the registration says the same", /Fresh seeds 1801-1816/.test(note) && /4 or fewer/.test(note) && /12 or more/.test(note));
const b3 = T.armArena(9, "jet/stern/3"), b4 = T.armArena(9, "trainer/head-on/4");
ok("!! the arm's scale reaches the bomber: scale 3 flies at 750 m, scale 4 at 1000 m; class and kind as named", b3.bomber.scale === 3 && Math.round(b3.scenario.bomber.pos[2]) === 750 && b4.bomber.scale === 4 && b4.fighterClass === "trainer" && b4.scenario.kind === "head-on");
const f3 = T.flyArm(9, "jet/stern/3"), t3 = T.flyArm(9, "trainer/stern/3");
ok("!! seed 9 as flown when this gate was written: at scale 3 jets from astern down the bomber (60 hits); trainers never hit it", f3.bomberStatus === "destroyed" && f3.roundsHit === 60 && t3.roundsHit === 0, J([f3.roundsHit, t3.roundsHit]));
ok("the verdicts: 4 holds, 5 and 11 contested, 12 wins", T.verdictOf(4) === "THE BOMBER HOLDS" && T.verdictOf(5) === "CONTESTED" && T.verdictOf(11) === "CONTESTED" && T.verdictOf(12) === "THE FIGHTERS WIN");
const plant = T.ARMS.flatMap((a, k) => Array.from({ length: 16 }, (_, i) => ({ seed: i, arm: a, roundsHit: 0, bomberStatus: i < k ? (i === 0 ? "collided" : "destroyed") : "airborne", fighters: [] })));
const R = T.reading(plant);
ok("rams count as down and are split out; the balanced scales are the contested ones", R.per[T.ARMS[3]].down === 3 && R.per[T.ARMS[3]].rammed === 1 && R.per[T.ARMS[3]].shotDown === 2 && J(R.balanced["trainer/stern"]) === J([4]) && J(R.balanced["jet/stern"]) === J([2, 3, 4]))   // planted: arm k has k down -- trainer/stern 3, 4, 5; jet/stern 9, 10, 11;
const src = fs.readFileSync(path.join(HERE, "bomberScaleToday.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
