// WebGLEngine/tools/ship/bomberReattackAim-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberReattackAim.mjs (docs/BOMBER-REATTACK-AIM.md). Run: node tools/ship/bomberReattackAim-selfcheck.mjs (~3 s; seed 11 only, no seed of the diagnostic).
// SABOTAGED 2026-12-13, before the diagnostic was run, each restored after:
//   M1 the elevation part measured the other way round     -> 3 red (the split, seed 11, the reading)
//   M2 the speed guess's airspeed condition always holds     -> 1 red (the guess at its bars)
//   M3 the miss rebuilt with the cosine, not the sine        -> 3 red (the rebuilt miss, the checks, the reading)
//   M4 the stop compares signed parts, not their sizes       -> 1 red (the stops)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { noComments } from "./sourceScan.mjs";   // v4947: the refuse-twice guard is read with comments stripped (commentFalsePass found it would pass on a commented-out guard). SABOTAGE (v4947): the target's guard turned into a comment -> 1 red by name (the refuse-twice row). Restored.
import * as T from "./bomberReattackAim.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432]];
ok("!! seeds 2601-2632, fresh in the bomber line; arms LINE-UP and REATTACK, silent; the guess's bars 10 m/s and 0.01 rad", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 2601 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["silent+lineup", "silent+reattack"]) && J(T.GUESS) === J({ slower: 10, alphaUp: 0.01 }));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-REATTACK-AIM.md"), "utf8");
ok("the registration says the same", /Fresh seeds 2601-2632/.test(note) && /\*\*10 m\/s\*\*/.test(note) && /\*\*0\.01 rad\*\*/.test(note) && /OFF IN ELEVATION/.test(note) && /THE SPEED GUESS/.test(note));
const up = T.aimSplit([Math.cos(0.02), 0, Math.sin(0.02)], [1, 0, 0]), right = T.aimSplit([Math.cos(0.03), -Math.sin(0.03), 0], [1, 0, 0]);
ok("!! the split: gun 0.02 rad above the solution -> elevation +0.02; gun 0.03 rad right -> azimuth +0.03", Math.abs(up.elevation - 0.02) < 1e-12 && Math.abs(up.azimuth) < 1e-12 && Math.abs(right.azimuth - 0.03) < 1e-12 && Math.abs(right.elevation) < 1e-12, J([up, right]));
ok("the rebuilt miss: on the solution 0; 0.01 rad off at 1 s of flight and 300 m/s -> 300 sin(0.01)", T.partMiss([1, 0, 0], { dir: [1, 0, 0], t: 1 }, { muzzleSpeed: 300 }) === 0 && Math.abs(T.partMiss([Math.cos(0.01), Math.sin(0.01), 0], { dir: [1, 0, 0], t: 1 }, { muzzleSpeed: 300 }) - 300 * Math.sin(0.01)) < 1e-9);
const b = (azimuth, elevation) => ({ fired: 0, window: 9, best: { azimuth, elevation } });
ok("!! the stops: fired -> none; no window -> NEVER; |elevation| larger -> ELEVATION, either sign; else AZIMUTH", T.stopOf({ fired: 2, window: 9, best: null }) === null && T.stopOf({ fired: 0, window: 0, best: null }) === "NEVER CLOSING IN RANGE" &&
    T.stopOf(b(0.001, -0.01)) === "OFF IN ELEVATION" && T.stopOf(b(-0.01, 0.001)) === "OFF IN AZIMUTH" && T.stopOf(b(0.001, 0.01)) === "OFF IN ELEVATION");
const two = T.ARMS.map((a) => T.flyArm(11, a));
ok("!! the checks hold on seed 11: the trigger agrees on every tick, and the rebuilt miss matches on every window tick", two.every((f) => f.check.disagree === 0 && f.check.ticks > 10000 && f.check.missOff === 0 && f.check.missChecked > 500), J(two.map((f) => f.check)));
const r2 = two[0].attacks.find((a) => a.id === 2 && a.k === 2), f4 = two[0].attacks.find((a) => a.id === 4 && a.k === 1);
ok("!! seed 11 as flown when this gate was written: LINE-UP jet 2's re-attack at best 2.598 radii off the cockpit, 0.0142 rad ABOVE, at 115 m/s and 0.0327 rad; jet 4's first pass fires 24 at 132.3 m/s and 0.0184",
    r2 && r2.fired === 0 && J(r2.best) === J({ ratio: 2.598, part: "cockpit", azimuth: 0.0016, elevation: 0.0142, airspeed: 115, alpha: 0.0327, range: 330 }) && T.stopOf(r2) === "OFF IN ELEVATION" &&
    f4.fired === 24 && f4.best.airspeed === 132.3 && f4.best.alpha === 0.0184, J([r2 && r2.best, f4.best]));
const R = T.reading(two);
ok("the reading on seed 11: SUPPORTED, all three conditions", R.speedGuess === "SUPPORTED" && J(R.guess) === J({ a: true, b: true, c: true }) && R.per["silent+lineup"].reattacks.elevationAbove === 3, J(R.guess));
const at = (k, fired, el, v, al) => ({ id: 1, k, fired, window: 9, best: { ratio: 3, part: "x", azimuth: 0.001, elevation: el, airspeed: v, alpha: al, range: 400 }, medianAirspeed: v, medianAlpha: al });
const fight = (reEl, reV, reAl) => ({ arm: "silent+lineup", check: { ticks: 1, disagree: 0, missChecked: 1, missOff: 0 }, attacks: [at(1, 5, 0, 132, 0.018), at(1, 5, 0, 132, 0.018), at(2, 0, reEl, reV, reAl), at(2, 0, reEl, reV, reAl)] });
const P = (reEl, reV, reAl, extra = {}) => T.reading([{ ...fight(reEl, reV, reAl), ...extra }, { ...fight(reEl, reV, reAl), arm: "silent+reattack" }]);
ok("!! the guess at its bars: 10 m/s slower and 0.01 rad up and above -> SUPPORTED; 9.9 m/s slower, 0.0099 rad up, or below -> NOT SUPPORTED; a rebuilt miss off -> VOID",
    P(0.01, 122, 0.028).speedGuess === "SUPPORTED" && P(0.01, 122.1, 0.028).speedGuess === "NOT SUPPORTED" && P(0.01, 122, 0.0279).speedGuess === "NOT SUPPORTED" && P(-0.01, 122, 0.028).speedGuess === "NOT SUPPORTED" &&
    P(0.01, 122, 0.028, { check: { ticks: 1, disagree: 0, missChecked: 1, missOff: 1 } }).speedGuess === "VOID");
const src = fs.readFileSync(path.join(HERE, "bomberReattackAim.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it flies the line-up round's arenas and the trigger's own fireControlParts, imported; refuses to run twice; this gate runs no diagnostic seed", /LU\.armArena\(seed, arm\)/.test(src) && /D\.fireControlParts\(/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not run again/.test(noComments(src)) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
