// WebGLEngine/tools/ship/bomberBoomZoom-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberBoomZoom.mjs (docs/BOMBER-BOOM-ZOOM.md).
// Run: node tools/ship/bomberBoomZoom-selfcheck.mjs      (~1.8-5 s; IT NEVER FLIES THE ROUND -- it flies seed 9 only, and reads no record of the round's)
//   1 THE NUMBERS and the registration   2 THE RULE, on a planted bomber and craft   3 FOUR FIGHTS (seed 9)   4 THE READINGS, CHECKS AND VOID, planted   5 THE COMMAND
// SABOTAGED 2026-12-09, before any fight of the round, each restored after:
//   S1 BREAK_RANGE 100 m, not 250                                   -> 5 red
//   S2 the zoom turns TOWARD the bomber's side                       -> 1 red
//   S3 the first pass's rounds counted as the first dive's (the bug this gate was written beside) -> 2 red
//   S4 reading 2 counts trainers firing in ONE dive or more           -> 1 red
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberBoomZoom.mjs";
import * as GD from "./bomberGunDive.mjs";
import * as AF from "../../brain/autopilotFlight.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }

console.log("1. THE NUMBERS");
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032]];
ok("!! seeds 1101-1132, fresh", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 1101 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)));
ok("!! the rule's numbers: break 250 m after firing or 150 m; zoom +0.3 rad, 0.6 rad away, 52 m/s, until 600 m; hold +300, release 300; DIVE the gun-dive round's; four arms; bars 8, 10, 4; shares a half and a quarter",
    T.BREAK_RANGE === 250 && T.CLOSE_RANGE === 150 && T.ZOOM_GAMMA === 0.3 && T.TURN_AWAY === 0.6 && T.ZOOM_SPEED === 52 && T.CLEAR_RANGE === 600 && T.HOLD === 300 && T.RELEASE === 300 && T.SHAPES.dive === GD.SHAPES.dive &&
    J(T.ARMS) === J(["dive", "boom", "silent+dive", "silent+boom"]) && J(T.BARS) === J({ lives: 8, again: 10, down: 4 }) && T.BREAK_SHARE === 0.5 && T.CRASH_SHARE === 0.25);
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-BOOM-ZOOM.md"), "utf8");
ok("the registration says the same", /Fresh seeds 1101-1132/.test(note) && /BREAK_RANGE = 250 m/.test(note) && /under \*\*150 m\*\*/.test(note) && /\*\*\+0\.3 rad\*\*/.test(note) && /\*\*0\.6 rad away/.test(note) && /over \*\*600 m\*\*/.test(note) && /at least 10 trainers fire in two or more dives/.test(note));

console.log("\n2. THE RULE (a planted bomber at 500 m; a craft whose gun count the test moves)");
const bomber = { state: { pos: [0, 0, 500] } }, craft = { gun: { fired: 7 } }, calls = [];
const own = (s, t) => { calls.push(["own", Math.round(t.altitude)]); return { pitch: 0, roll: 0, yaw: 0, throttle: 0.5 }; };
const pilot = T.boomPilot(bomber, own, craft), tgt = { altitude: 500, heading: 0, airspeed: 50 };
const at = (x, z) => F.createState({ pos: [x, 0, z], speed: 60, heading: 0 });
const steps = [[-280, 780, 7], [-240, 760, 7], [-150, 680, 9], [-100, 650, 9], [700, 900, 9], [-280, 800, 9], [-100, 600, 9]];   // ranges 395, 345, 234 (fired 2: break), 180, 860 (clear), 410 (h 280: release), 141 (under 150: break)   // release (fired 7 from the first pass), closing, fires 2, breaks, clears, holds and re-releases, the new dive under 150 m
const modes = steps.map(([x, z, n]) => { craft.gun.fired = n; pilot(at(x, z), tgt, [0, 0, 0]); return craft.boomMode(); });
ok("!! DIVE -> (fires 2 inside 250 m) ZOOM -> (over 600 m) HOLD -> (under 300 m horizontal) DIVE -> (under 150 m, not having fired) ZOOM", J(modes) === J(["dive", "dive", "zoom", "zoom", "hold", "dive", "zoom"]), J(modes));
const ex = craft.extra();
ok("!! the record: two dives, 2 rounds in the first (not the first pass's 7), 0 in the second; two breaks", ex.dives === 2 && J(ex.firedPerDive) === J([2, 0]) && ex.breaks === 2, J(ex));
ok("in HOLD it flies its own pilot at the bomber's altitude + 300", J(calls) === J([["own", 800]]));
const s0 = at(0, 800);
ok("the zoom: the dive law's pitch channel at a fixed +0.3 rad; roll, yaw, throttle the autopilot's for the zoom's target", (() => { const t = { heading: 0.6, altitude: 800, airspeed: 52 }, z = T.zoomControls(s0, t), a = AF.pilot(s0, t); return z.roll === a.roll && z.yaw === a.yaw && z.throttle === a.throttle && z.pitch > a.pitch; })());
ok("!! away from the bomber: a bomber on the left turns the zoom right (+1), on the right left (-1)", T.awaySign(at(0, 800), [100, 50, 500]) === 1 && T.awaySign(at(0, 800), [100, -50, 500]) === -1);

console.log("\n3. FOUR FIGHTS (seed 9)");
const four = T.ARMS.map((a) => T.flyArm(9, a)), ck = T.checks(four);
ok("!! check 1 holds on seed 9; checks 2 and 3 pass (every released trainer breaks, none crashes)", T.firstPass(four).length === 0 && ck.breaks && ck.flies && ck.broke === ck.released && ck.crashed === 0, J(ck));
ok("!! DIVE here is the gun-dive round's DIVE", J(GD.flyArm(9, "dive").fighters) === J(four[0].fighters.map(({ extra, ...x }) => x)));
const sb = four[3].fighters;
ok("!! seed 9 as flown when this gate was written: BOOM's returners each fire 4 in their first dive and break; silent, they dive 3, 2 and 3 times", J(four[1].fighters.filter((x) => x.extra && x.extra.dives).map((x) => x.extra.firedPerDive[0])) === J([0, 4, 4]) && J(sb.map((x) => x.extra.dives)) === J([3, 2, 3]),
    J([four[1].fighters.map((x) => x.extra), sb.map((x) => x.extra.dives)]));

console.log("\n4. THE READINGS, CHECKS AND VOID (planted)");
const fx = (id, o) => ({ id, status: "airborne", fired: 0, killedAt: null, collidedWith: null, leftAt: 20, backAt: 150, releasedAt: 160, firstSecondShot: null, firedSecond: 0, maxRunSpeed: 60, ...o });
const plant = ({ lostDive = 30, lostBoom = 22, multi = 10, downBoom = 4, noBreak = false, crash = false }) => T.ARMS.flatMap((a) => Array.from({ length: 12 }, (_, i) => ({ seed: i, arm: a, t: 400, roundsHit: 0, secondHits: 0, losses: [],
    bomberStatus: a === "boom" && i < downBoom ? "destroyed" : "airborne",
    fighters: [1, 2, 3].map((id) => { const k = i * 3 + id, boom = a.endsWith("boom");
        return fx(id, { status: crash && a === "silent+boom" && id === 1 ? "crashed" : (a === "dive" && k <= lostDive) || (a === "boom" && k <= lostBoom) ? "destroyed" : "airborne",
            ...(boom ? { extra: { dives: 2, firedPerDive: a === "boom" && k <= multi ? [3, 2] : [3, 0], breaks: noBreak ? 0 : 1, breakAt: [200], releaseAt: [230] } } : {}) }); }) })));
let R = T.reading(plant({}));
ok("BOOM at the bars: 8 fewer lost, 10 firing in two dives, 4 bombers down -> all three readings", R.r1 === "IT LIVES LONGER" && R.r2 === "IT COMES BACK AGAIN" && R.r3 === "IT BRINGS THE BOMBER DOWN", J([R.r1, R.r2, R.r3]));
R = T.reading(plant({ lostBoom: 23, multi: 9, downBoom: 3 }));
ok("one short of each -> NOT SHOWN three times", R.r1 === "NOT SHOWN" && R.r2 === "NOT SHOWN" && R.r3 === "NOT SHOWN");
ok("!! check 2: if the silent trainers never break, BOOM is VOID; check 3: if a third of them crash, VOID", [T.reading(plant({ noBreak: true })), T.reading(plant({ crash: true }))].every((x) => x.r1 === "VOID" && x.r2 === "VOID" && x.r3 === "VOID"));
ok("break to re-release is reported (30 s here)", R.per.boom.breakToRelease === 30);

console.log("\n5. THE COMMAND");
const src = fs.readFileSync(path.join(HERE, "bomberBoomZoom.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it refuses to fly again once its record exists, and writes to brain/rig-results/bomber-boom-zoom.json", /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && T.OUT.endsWith(path.join("brain", "rig-results", "bomber-boom-zoom.json")));
ok("it dives with the gun-dive round's law, imported, not a copy", /GD\.diveLaw\(bomber\)/.test(src) && !/export function diveLaw/.test(src));
ok("this gate flies no seed of the round (only seed 9)", ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
