// WebGLEngine/tools/ship/bomberReattackStraight-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberReattackStraight.mjs (docs/BOMBER-REATTACK-STRAIGHT.md). Run: node tools/ship/bomberReattackStraight-selfcheck.mjs (~3 s; seed 11 only, no seed of the round).
// SABOTAGED 2026-12-09, before any fight of the round, each restored after:
//   I1 the straight arms given the re-attack round's geometry -> 1 red (seed 11 as flown)
//   I2 reading 1 counts jets firing in ANY attack             -> 1 red (at the bars)
//   I3 check 1 never voids                                    -> 1 red (at the bars: VOID)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberReattackStraight.mjs";
import * as RA from "./bomberJetReattack.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032]];
ok("!! seeds 2101-2132, fresh; STRAIGHT 5,500 ahead, 500 aside, turn in at 5,000 (5.7 degrees); the re-attack round's 3,500 / 1,500 / 3,000; bars 10, 6, 8", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 2101 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.STRAIGHT) === J({ ahead: 5500, side: 500, turnIn: 5000 }) && J(RA.GEOMETRY) === J({ ahead: 3500, side: 1500, turnIn: 3000 }) && Math.abs(Math.atan(500 / 5000) * 180 / Math.PI - 5.71) < 0.01 && J(T.BARS) === J({ secondFire: 10, down: 6, costs: 8 }));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-REATTACK-STRAIGHT.md"), "utf8");
ok("the registration says the same", /Fresh seeds 2101-2132/.test(note) && /\*\*5,500 m\*\* ahead/.test(note) && /\*\*500 m\*\* to its side/.test(note) && /\*\*5,000 m\*\* ahead/.test(note));
const b = T.armArena(11, "reattack-straight"), bs = b.arena.crafts[0].state;
ok("!! the straight arms extend to 5,500 ahead and 500 aside", (() => { const p = RA.extendPoint([bs.pos[0] - 100, bs.pos[1], 500], bs, T.STRAIGHT), ah = RA.aheadOf([p[0], p[1], 0], bs); return Math.abs(ah - 5500) < 1e-6; })());
const four = T.ARMS.map((a) => T.flyArm(11, a));
ok("!! seed 11 as flown when this gate was written: REATTACK 4 attacks a jet, STRAIGHT 3, and no re-attack fires in either", J(four[0].fighters.map((x) => x.extra.attacks)) === J([4, 4, 4]) && J(four[1].fighters.map((x) => x.extra.attacks)) === J([3, 3, 3]) &&
    four.every((f) => f.fighters.every((x) => x.extra.firedPerAttack.slice(1).every((n) => n === 0))), J(four.map((f) => f.fighters.map((x) => x.extra.firedPerAttack))));
const fx = (o) => ({ id: 2, status: "airborne", fired: 5, leftAt: 20, collidedWith: null, extra: { attacks: 2, firedPerAttack: [5, 0], takenAtSecond: 3 }, ...o });
const plant = (fire, shotB, shotS, lostB, lostS, again = true) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10,
    bomberStatus: (a === "reattack" && i < shotB) || (a === "reattack-straight" && i < shotS) ? "destroyed" : "airborne",
    fighters: [1, 2, 3].map((id) => { const k = i * 3 + id; return fx({ id, status: (a === "reattack" && k <= lostB) || (a === "reattack-straight" && k <= lostS) ? "destroyed" : "airborne",
        extra: { attacks: again ? 2 : 1, firedPerAttack: again ? [5, a === "reattack-straight" && k <= fire ? 2 : 0] : [5], takenAtSecond: again ? 3 : null } }); }) })));
const R = T.reading(plant(10, 5, 11, 20, 28));
ok("at the bars -> all three; the first attack's rounds never count for reading 1; no second attack in the silent arm -> VOID", R.r1 === "ITS SECOND PASS FIRES" && R.r2 === "IT BRINGS THE BOMBER DOWN" && R.r3 === "IT COSTS JETS" &&
    T.reading(plant(9, 5, 10, 20, 27)).r1 === "NOT SHOWN" && T.reading(plant(10, 5, 11, 20, 28, false)).r1 === "VOID", J([R.r1, R.r2, R.r3]));
ok("report: re-attacks counted without the first attack; hits after a first re-attack began", R.per["reattack-straight"].reattacks === 96 && R.per["reattack-straight"].hitsAfterFirstReattack === 32 * 7);
const src = fs.readFileSync(path.join(HERE, "bomberReattackStraight.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
