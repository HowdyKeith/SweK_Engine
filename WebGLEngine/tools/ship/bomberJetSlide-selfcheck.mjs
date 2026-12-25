// WebGLEngine/tools/ship/bomberJetSlide-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberJetSlide.mjs (docs/BOMBER-JET-SLIDE.md). Run: node tools/ship/bomberJetSlide-selfcheck.mjs (~2 s; it flies seed 9 only, no seed of the round).
// SABOTAGED 2026-12-09, before any fight of the round, each restored after:
//   N1 OFFSET 0 (aims at the bomber's centre)         -> 3 red
//   N2 the slide on whatever the closing speed        -> 1 red
//   N3 the slide also replaces the target altitude    -> 1 red
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberJetSlide.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532]];
ok("!! seeds 1601-1632, fresh; slide 350 m, offset 40 m, closing 40 m/s, 300 s, the break-off round's bars", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 1601 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    T.SLIDE_RANGE === 350 && T.OFFSET === 40 && T.SLIDE_CLOSING === 40 && T.SECONDS === 300 && T.SLID_SHARE === 0.5 && J(T.BARS) === J({ ramShare: 0.25, ramFewer: 5, shotSlack: 2, secondFire: 10 }) && J(T.ARMS) === J(["jet", "jet-slide", "silent+jet", "silent+jet-slide"]));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-JET-SLIDE.md"), "utf8");
ok("the registration says the same", /Fresh seeds 1601-1632/.test(note) && /SLIDE_RANGE = 350 m/.test(note) && /OFFSET = 40 m/.test(note));
// a jet at the origin heading +X (heading 0) at 140 m/s, the bomber ahead coming the other way
const h = (q, v = [140, 0, 0], qv = [-43, 0, 0]) => T.slideHeading([0, 0, 500], v, q, qv);
ok("!! dead ahead at 300 m it turns right (heading up) by atan(40/300); with the bomber on its left it passes on the left (aims right), on its right it aims left", Math.abs(h([300, 0, 500]) - Math.atan(40 / 300)) < 1e-12 &&
    h([300, 20, 500]) > Math.atan2(-20, 300) && h([300, -20, 500]) < Math.atan2(20, 300), J([h([300, 0, 500]), h([300, 20, 500]), h([300, -20, 500])]));
ok("no slide at 400 m, or when opening (closing under 40 m/s)", h([400, 0, 500]) === null && h([300, 0, 500], [10, 0, 0], [40, 0, 0]) === null);
const calls = [], bomber = { state: { pos: [300, 0, 500], vel: [-43, 0, 0] } }, craft = {}, w = T.slidePilot((s, t) => { calls.push(t); return {}; }, bomber, craft);
w({ pos: [0, 0, 500], vel: [140, 0, 0] }, { heading: 0.5, altitude: 590, airspeed: 150 }, [0, 0, 0]);
ok("!! the wrapper replaces only the heading: altitude and airspeed are the pursuit's; it counts the ticks it slid", calls[0].altitude === 590 && calls[0].airspeed === 150 && calls[0].heading !== 0.5 && craft.extra().slideTicks === 1);
const four = T.ARMS.map((a) => T.flyArm(9, a));
ok("!! seed 9 as flown when this gate was written: JET 58 hits, bomber flying, all jets lost; JET-SLIDE 60 hits, bomber down, all jets flying", four[0].roundsHit === 58 && four[0].bomberStatus === "airborne" && four[1].roundsHit === 60 && four[1].bomberStatus === "destroyed" && four[1].fighters.every((x) => x.status === "airborne"), J(four.map((f) => [f.roundsHit, f.bomberStatus])));
ok("the check passes on seed 9 (every silent slide jet slid); JET arms carry no slide", T.slideCheck(four).ok && four[0].fighters.every((x) => !x.extra));
const plant = (jRam, jShot, sRam, sShot) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 0, bomberStatus: a === "jet" ? (i < jRam ? "collided" : i < jRam + jShot ? "destroyed" : "airborne") : a === "jet-slide" ? (i < sRam ? "collided" : i < sRam + sShot ? "destroyed" : "airborne") : "airborne",
    fighters: [1, 2, 3].map((id) => ({ id, status: "airborne", fired: 0, collidedWith: null, firedAfterLeave: 0, returned: false, ...(a.endsWith("slide") ? { extra: { slideTicks: 5 } } : {}) })) })));
const R = T.reading(plant(11, 13, 1, 12));
ok("rams 11 -> 1, shot 13 -> 12: IT STOPS RAMMING, AT LEAST AS MANY; a slide arm that never slid is VOID", R.r1 === "IT STOPS RAMMING" && R.r2 === "IT SHOOTS DOWN AT LEAST AS MANY" && R.r3 === "NOT SHOWN" &&
    T.reading(plant(11, 13, 1, 12).map((f) => ({ ...f, fighters: f.fighters.map(({ extra, ...x }) => x) }))).r1 === "VOID", J([R.r1, R.r2]));
const src = fs.readFileSync(path.join(HERE, "bomberJetSlide.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
