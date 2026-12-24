// WebGLEngine/tools/ship/bomberJetReattack-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberJetReattack.mjs (docs/BOMBER-JET-REATTACK.md). Run: node tools/ship/bomberJetReattack-selfcheck.mjs (~3 s; it flies seed 11 only, in no set of the round).
// firedPerAttack counts the rounds fired up to the jet's last pilot call; a round fired on the fight's last tick is in `fired` and not in it (seen on seed 8: 12 against 11).
// SABOTAGED 2026-12-09, before any fight of the round, each restored after:
//   K1 the extension on the far side of the bomber       -> 2 red
//   K2 turn in at 300 m ahead, not 3,000                 -> 2 red
//   K3 rounds of the extension counted to the attack     -> 0 red at first: the planted route fired none during the extension. It now fires 2 there; re-sabotaged: 1 red
//   K4 check 1 never voids                               -> 1 red
//   K5 (2026-12-09, the geometry argument) the extension point ignores the given geometry -> 1 red
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberJetReattack.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816]];
ok("!! seeds 1901-1932, fresh; extend 3,500 ahead and 1,500 aside at 190 m/s, turn in at 3,000; four arms; bars 6, 10, 8; shares a half and a quarter", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 1901 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    T.EXTEND_AHEAD === 3500 && T.EXTEND_SIDE === 1500 && T.EXTEND_SPEED === 190 && T.TURN_IN === 3000 && T.REACH_M === 600 && T.SECONDS === 300 && J(T.ARMS) === J(["slide", "slide+reattack", "silent+slide", "silent+slide+reattack"]) &&
    J(T.BARS) === J({ down: 6, secondFire: 10, lives: 8 }) && T.REATTACK_SHARE === 0.5 && T.CRASH_SHARE === 0.25);
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-JET-REATTACK.md"), "utf8");
ok("the registration says the same", /Fresh seeds 1901-1932/.test(note) && /EXTEND_AHEAD = 3,500 m/.test(note) && /EXTEND_SIDE = 1,500 m/.test(note) && /TURN_IN = 3,000 m/.test(note));
const bs = { pos: [0, 0, 500], vel: [43, 0, 0] };   // a bomber at the origin flying +X: forward (1, 0), right (0, -1)
ok("!! the geometry: forward and right from the bomber's velocity; the point 3,500 ahead and 1,500 to the jet's side; ahead measured along the track",
    J(T.trackOf(bs).f) === J([1, -0]) && J(T.extendPoint([-500, -200, 500], bs)) === J([3500, -1500]) && J(T.extendPoint([-500, 200, 500], bs)) === J([3500, 1500]) && T.aheadOf([3100, 900, 500], bs) === 3100,
    J([T.trackOf(bs), T.extendPoint([-500, -200, 500], bs), T.extendPoint([-500, 200, 500], bs)]));
const bomber = { state: bs, taken: 7 }, craft = { gun: { fired: 0 } }, asked = [], inner = (s, t) => { asked.push(t); return {}; };
const w = T.reattackPilot(inner, bomber, craft), step = (x, y, n) => { craft.gun.fired = n; w({ pos: [x, y, 500], vel: [140, 0, 0] }, { heading: 9, altitude: 500, airspeed: 150 }, [0, 0, 0]); return craft.reattackMode(); };
const modes = [step(900, 0, 0), step(400, 50, 5), step(-700, 50, 9), step(1500, 50, 11), step(3100, 1400, 11), step(2000, 100, 12)];   // 2 rounds fired during the extension: not the attack's
ok("!! ATTACK -> (in, then out past 600 m) EXTEND -> (3,000 ahead) ATTACK; rounds fired in the extension are not the attack's; the bomber's hits recorded at the second attack",
    J(modes) === J(["attack", "attack", "extend", "extend", "attack", "attack"]) && J(craft.extra().firedPerAttack) === J([9, 1]) && craft.extra().attacks === 2 && craft.extra().takenAtSecond === 7, J([modes, craft.extra()]));
ok("in EXTEND the inner pilot is asked for the bearing to the point, the bomber's altitude and 190 m/s; in ATTACK the pursuit's own target", asked[2].airspeed === 190 && asked[2].altitude === 500 && asked[0].heading === 9 && asked[4].heading === 9);
ok("!! the geometry is an argument (2026-12-09, for docs/BOMBER-REATTACK-STRAIGHT.md): GEOMETRY is 3,500 / 1,500 / 3,000; given another, the point moves and the turn-in is recorded where it happened",
    J(T.GEOMETRY) === J({ ahead: 3500, side: 1500, turnIn: 3000 }) && Object.isFrozen(T.GEOMETRY) && J(T.extendPoint([-500, -200, 500], bs, { ahead: 5500, side: 500, turnIn: 5000 })) === J([5500, -500]) && craft.turnIns.length === 1 && J(craft.turnIns[0]) === J({ pos: [3100, 1400, 500], bomber: [0, 0, 500], vel: [43, 0, 0] }), J(craft.turnIns));
const four = T.ARMS.map((a) => T.flyArm(11, a));
ok("!! seed 11 as flown when this gate was written: the bomber survives the first pass (46 hits); the re-attacking jets begin 4 attacks and fire in none after the first", four[1].roundsHit === 46 && four[1].bomberStatus === "airborne" &&
    J(four[1].fighters.map((x) => x.extra.firedPerAttack)) === J([[0, 0, 0, 0], [22, 0, 0, 0], [24, 0, 0, 0]]), J(four[1].fighters.map((x) => x.extra.firedPerAttack)));
ok("SLIDE is the slide round's JET-SLIDE: every arm slides (the slide's own record is kept)", four.every((f) => f.fighters.every((x) => x.extra && typeof x.extra.slideTicks === "number")));
const plant = (sShot, rShot, later, lostS, lostR, again = 3) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10,
    bomberStatus: (a === "slide" && i < sShot) || (a === "slide+reattack" && i < rShot) ? "destroyed" : "airborne",
    fighters: [1, 2, 3].map((id) => { const k = i * 3 + id; return { id, status: (a === "slide" && k <= lostS) || (a === "slide+reattack" && k <= lostR) ? "destroyed" : "airborne", fired: 5, leftAt: 20, firedAfterLeave: 0, collidedWith: null,
        extra: a.includes("reattack") ? { slideTicks: 3, attacks: id <= again ? 2 : 1, firedPerAttack: id <= again ? [3, a === "slide+reattack" && k <= later ? 2 : 0] : [3], takenAtSecond: 4 } : { slideTicks: 3 } }; }) })));
let R = T.reading(plant(5, 11, 10, 60, 52));
ok("at the bars -> all three readings; one short -> NOT SHOWN", R.r1 === "IT BRINGS THE BOMBER DOWN" && R.r2 === "ITS SECOND PASS FIRES" && R.r3 === "IT LIVES LONGER" && Object.values(T.reading(plant(5, 10, 9, 60, 53))).slice(2).every((v) => v === "NOT SHOWN"), J([R.r1, R.r2, R.r3]));
ok("!! check 1: if the silent jets never attack twice, the arm is VOID", Object.values(T.reading(plant(5, 11, 10, 60, 52, 0))).slice(2).every((v) => v === "VOID"));
ok("report: attacks counted, hits after the first re-attack from the bomber's hits at that moment", R.per["slide+reattack"].attacks === 192 && R.per["slide+reattack"].hitsAfterFirstReattack === 32 * 6);
const src = fs.readFileSync(path.join(HERE, "bomberJetReattack.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it refuses to fly twice; it uses the slide round's slidePilot; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && /JS\.slidePilot\(/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
