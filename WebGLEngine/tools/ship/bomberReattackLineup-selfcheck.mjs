// WebGLEngine/tools/ship/bomberReattackLineup-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberReattackLineup.mjs (docs/BOMBER-REATTACK-LINEUP.md). Run: node tools/ship/bomberReattackLineup-selfcheck.mjs (~4 s; seed 11 only, no seed of the round).
// SABOTAGED 2026-12-09, before any fight of the round, each restored after:
//   L1 the carrot on the far side of the jet               -> 3 red (the carrot, the route, seed 11)
//   L2 hand back at 310 m, not 3,100                        -> 4 red (constants, the route twice, seed 11)
//   L3 check 3 never voids                                  -> 1 red (at the bars: VOID)
//   L4 "lined up" ignores the distance off the line         -> 1 red (lined up)
//   L5 rounds in re-attacks summed over the first attack too -> 1 red (report)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberReattackLineup.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332]];
ok("!! seeds 2401-2432, fresh; arms; LINE-UP 10,000 / 1,500 / 9,000, 190 then 120 m/s, carrot 1,500, hand back at 3,100; lined up within 0.1 rad and 500 m; bars 10, 6, 8",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 2401 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.ARMS) === J(["reattack", "lineup", "silent+reattack", "silent+lineup"]) &&
    J(T.LINEUP) === J({ ahead: 10000, side: 1500, startAhead: 9000, extendSpeed: 190, speed: 120, carrot: 1500, handBack: 3100 }) && J(T.LINED) === J({ heading: 0.1, cross: 500 }) && J(T.BARS) === J({ secondFire: 10, down: 6, costs: 8 }));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-REATTACK-LINEUP.md"), "utf8");
ok("the registration says the same", /Fresh seeds 2401-2432/.test(note) && /\*\*10,000 m\*\* ahead/.test(note) && /\*\*120 m\/s\*\*/.test(note) && /\*\*3,100 m\*\*/.test(note) && /within 0\.1 rad of the reciprocal, and within 500 m of the track line/.test(note));
const bs = { pos: [0, 0, 500], vel: [43, 0, 0] };   // a bomber at the origin flying +X; its right is -Y
ok("!! the carrot: on the track line, 1,500 m nearer the bomber than the jet; the line state: flying -X on the line is 0 / 0, 300 m to the right is cross +300", J(T.carrotPoint([9000, 2000, 500], bs)) === J([7500, 0]) &&
    J(T.lineState([5000, 0, 500], Math.PI, bs)) === J({ headingError: 0, cross: 0 }) && T.lineState([5000, -300, 500], Math.PI, bs).cross === 300);
ok("lined up: 0.1 rad and 500 m in; 0.11 rad out; 501 m out", T.linedUp({ headingError: -0.1, cross: 500 }) && !T.linedUp({ headingError: 0.11, cross: 0 }) && !T.linedUp({ headingError: 0, cross: -501 }));
const craft = { gun: { fired: 0 } }, bomber = { state: bs, taken: 5 }, asked = [], inner = (s, t) => { asked.push(t); return {}; };
const w = T.lineupPilot(inner, bomber, craft), step = (x, y, n, h = 0) => { craft.gun.fired = n; const s = Math.sin(-h / 2), c = Math.cos(h / 2); w({ pos: [x, y, 500], vel: [100, 0, 0], q: [c, 0, 0, s], w: [0, 0, 0] }, { heading: 9, altitude: 500, airspeed: 150 }, [0, 0, 0]); return craft.reattackMode(); };
const modes = [step(900, 0, 0), step(400, 50, 4), step(-700, 50, 7), step(5000, 1500, 7), step(9100, 1500, 8), step(6000, 700, 8, Math.PI), step(3000, 100, 8, Math.PI), step(2000, 100, 10, Math.PI)];
ok("!! ATTACK -> (in, then out past 600 m) EXTEND -> (9,000 ahead) LINE-UP -> (3,100 m) ATTACK; rounds outside an attack not counted; the hand-back's line recorded",
    J(modes) === J(["attack", "attack", "extend", "extend", "lineup", "lineup", "attack", "attack"]) && J(craft.extra().firedPerAttack) === J([7, 2]) && craft.extra().attacks === 2 && craft.extra().takenAtSecond === 5 &&
    craft.extra().handBacks.length === 1 && craft.extra().handBacks[0].cross === -100 && craft.extra().handBacks[0].linedUp === true, J([modes, craft.extra()]));
ok("in EXTEND the inner pilot is asked for 190 m/s; in LINE-UP for 120 m/s toward the carrot; in ATTACK the pursuit's own target", asked[2].airspeed === 190 && asked[4].airspeed === 120 && Math.abs(asked[5].heading - Math.atan2(-(0 - 700), 4500 - 6000)) < 1e-12 && asked[0].heading === 9 && asked[6].heading === 9);
const four = T.ARMS.map((a) => T.flyArm(11, a)), hb = four[1].fighters.map((x) => x.extra.handBacks);
ok("!! seed 11 as flown when this gate was written: LINE-UP hands back lined up (-0.0509 rad, 55 m off) and still fires 0 in the re-attack; REATTACK 4 attacks a jet, none firing after the first",
    J(four[1].fighters.map((x) => x.extra.firedPerAttack)) === J([[0, 0], [22, 0], [24, 0]]) && hb.every((h) => h.length === 1 && h[0].linedUp && h[0].cross === -55) && hb[0][0].headingError === -0.0509 &&
    J(four[0].fighters.map((x) => x.extra.attacks)) === J([4, 4, 4]) && four[0].fighters.every((x) => x.extra.firedPerAttack.slice(1).every((n) => n === 0)), J([four[1].fighters.map((x) => x.extra.firedPerAttack), hb]));
const fx = (o) => ({ id: 2, status: "airborne", fired: 5, leftAt: 20, collidedWith: null, extra: { attacks: 2, firedPerAttack: [5, 0], takenAtSecond: 3, handBacks: [{ headingError: 0, cross: 0, linedUp: true }] }, ...o });
const plant = (fire, shotB, shotS, lostB, lostS, lined = true) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10,
    bomberStatus: (a === "reattack" && i < shotB) || (a === "lineup" && i < shotS) ? "destroyed" : "airborne",
    fighters: [1, 2, 3].map((id) => { const k = i * 3 + id; return fx({ id, status: (a === "reattack" && k <= lostB) || (a === "lineup" && k <= lostS) ? "destroyed" : "airborne",
        extra: { attacks: 2, firedPerAttack: [5, a === "lineup" && k <= fire ? 2 : 0], takenAtSecond: 3, handBacks: a.endsWith("lineup") ? [{ headingError: 0, cross: lined ? 0 : 900, linedUp: lined }] : [] } }); }) })));
const R = T.reading(plant(10, 5, 11, 20, 28));
ok("at the bars -> all three; one short -> NOT SHOWN; not lined up -> VOID", R.r1 === "ITS SECOND PASS FIRES" && R.r2 === "IT BRINGS THE BOMBER DOWN" && R.r3 === "IT COSTS JETS" &&
    T.reading(plant(9, 5, 10, 20, 27)).r1 === "NOT SHOWN" && T.reading(plant(9, 5, 10, 20, 27)).r2 === "NOT SHOWN" && T.reading(plant(9, 5, 10, 20, 27)).r3 === "NOT SHOWN" && T.reading(plant(10, 5, 11, 20, 28, false)).r1 === "VOID", J([R.r1, R.r2, R.r3, R.checks]));
const P = T.report(plant(10, 5, 11, 20, 28));
ok("report: re-attacks counted without the first attack; rounds in re-attacks summed; hits after a first re-attack began", P.lineup.reattacks === 96 && P.lineup.roundsInReattacks === 20 && P.lineup.firedInReattack === 10 && P.lineup.hitsAfterFirstReattack === 32 * 7 && P.reattack.toGunners === 20, J(P.lineup));
const src = fs.readFileSync(path.join(HERE, "bomberReattackLineup.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("REATTACK is the re-attack round's own arena, imported; it refuses to fly twice; this gate flies no seed of the round", /RA\.armArena\(seed, \(arm\.startsWith\("silent\+"\) \? "silent\+" : ""\) \+ "slide\+reattack"\)/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
