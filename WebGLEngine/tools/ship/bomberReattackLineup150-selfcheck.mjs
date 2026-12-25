// WebGLEngine/tools/ship/bomberReattackLineup150-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberReattackLineup150.mjs (docs/BOMBER-REATTACK-LINEUP150.md). Run: node tools/ship/bomberReattackLineup150-selfcheck.mjs (~4 s; seed 11 only, no seed of the round).
// SABOTAGED 2026-12-13, before any fight of the round, each restored after:
//   N1 the 150 arms flown at 120                            -> 1 red (seed 11 as flown)
//   N2 the line-up arena drops the rule it is given          -> 1 red (seed 11 as flown)
//   N3 reading 1 counts jets firing in ANY attack            -> 2 red (at the bars, report)
//   N4 check 3 never voids                                   -> 1 red (at the bars: VOID)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { noComments } from "./sourceScan.mjs";   // v4947: the refuse-twice guard is read with comments stripped (commentFalsePass found it would pass on a commented-out guard). SABOTAGE (v4947): the target's guard turned into a comment -> 1 red by name (the refuse-twice row). Restored.
import * as T from "./bomberReattackLineup150.mjs";
import * as LU from "./bomberReattackLineup.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632]];
ok("!! seeds 2701-2732, fresh in the bomber line; arms; LINE-UP-150 is the line-up rule with speed 150 and nothing else; LINE-UP's default still 120; bars 10, 6, 8", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 2701 + i)) &&
    T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.ARMS) === J(["lineup", "lineup150", "silent+lineup", "silent+lineup150"]) && J(T.LINEUP150) === J({ ...LU.LINEUP, speed: 150 }) && LU.LINEUP.speed === 120 && J(T.BARS) === J({ secondFire: 10, down: 6, costs: 8 }));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-REATTACK-LINEUP150.md"), "utf8");
ok("the registration says the same", /Fresh seeds 2701-2732/.test(note) && /LINE-UP phase flies at 150 m\/s, not 120/.test(note) && /within 0\.1 rad of the reciprocal and 500 m of the line/.test(note));
const four = T.ARMS.map((a) => T.flyArm(11, a)), fp = (f) => f.fighters.map((x) => x.extra.firedPerAttack);
ok("!! seed 11 as flown when this gate was written: LINE-UP fires 0 in its re-attacks; LINE-UP-150's jet 2 fires 20 in its re-attack and the bomber goes down (60 hits against 46); both line up",
    J(fp(four[0])) === J([[0, 0], [22, 0], [24, 0]]) && J(fp(four[1])) === J([[0, 20], [22, 0], [24, 0]]) && four[1].bomberStatus === "destroyed" && four[1].roundsHit === 60 && four[0].roundsHit === 46 &&
    four[1].fighters.every((x) => x.extra.handBacks.length === 1 && x.extra.handBacks[0].linedUp && x.extra.handBacks[0].cross === -43), J([fp(four[0]), fp(four[1]), four[1].fighters.map((x) => x.extra.handBacks)]));
const fx = (o) => ({ id: 2, status: "airborne", fired: 5, leftAt: 20, collidedWith: null, ...o });
const plant = (fire, shotB, shotS, lostB, lostS, lined = true) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10,
    bomberStatus: (a === "lineup" && i < shotB) || (a === "lineup150" && i < shotS) ? "destroyed" : "airborne",
    fighters: [1, 2, 3].map((id) => { const k = i * 3 + id; return fx({ id, status: (a === "lineup" && k <= lostB) || (a === "lineup150" && k <= lostS) ? "destroyed" : "airborne",
        extra: { attacks: 2, firedPerAttack: [5, a === "lineup150" && k <= fire ? 2 : 0], takenAtSecond: 3, handBacks: [{ headingError: 0, cross: lined || !a.endsWith("150") ? 0 : 900, linedUp: lined || !a.endsWith("150") }] } }); }) })));
const R = T.reading(plant(10, 5, 11, 20, 28)), S = T.reading(plant(9, 5, 10, 20, 27));
ok("!! at the bars -> all three; one short -> NOT SHOWN; the first attack's rounds never count; LINE-UP-150 not lined up -> VOID", R.r1 === "ITS SECOND PASS FIRES" && R.r2 === "IT BRINGS THE BOMBER DOWN" && R.r3 === "IT COSTS JETS" &&
    S.r1 === "NOT SHOWN" && S.r2 === "NOT SHOWN" && S.r3 === "NOT SHOWN" && T.reading(plant(10, 5, 11, 20, 28, false)).r1 === "VOID", J([R.r1, R.r2, R.r3, R.checks]));
const P = T.report(plant(10, 5, 11, 20, 28));
ok("report: re-attacks without the first attack; rounds in re-attacks; lined-up hand-backs counted", P.lineup150.reattacks === 96 && P.lineup150.roundsInReattacks === 20 && P.lineup150.firedInReattack === 10 && P.lineup150.linedUp === 96 && P.lineup150.handBacks === 96, J(P.lineup150));
const src = fs.readFileSync(path.join(HERE, "bomberReattackLineup150.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it flies the line-up round's arena, imported, with the speed as its one change; refuses to fly twice; this gate flies no seed of the round", /LU\.armArena\(seed, /.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(noComments(src)) &&
    ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
