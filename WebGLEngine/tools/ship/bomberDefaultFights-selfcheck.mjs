// WebGLEngine/tools/ship/bomberDefaultFights-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberDefaultFights.mjs, the plain jet fight of the three default rounds. Run: node tools/ship/bomberDefaultFights-selfcheck.mjs (~6 s; seed 15 only).
// SABOTAGED 2026-12-22, each restored after:
//   D1 the jet setting ignored (every fight the default)       -> 2 red (the build row, seed 15)
//   D2 spaced ignored                                           -> 1 red (the build row)
//   D3 the gunners' bar of 12 more jets lowered to 1            -> 1 red (the readings row)
"use strict";
import * as DF from "./bomberDefaultFights.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as AF from "../../brain/autopilotFlight.mjs";

const J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const c = { kind: "head-on", scale: 2, gunners: "regular" };
const aOld = DF.arenaOf(15, { ...c, jet: "fighting" }).arena, aNew = DF.arenaOf(15, c).arena, aSp = DF.arenaOf(15, { ...c, spaced: true }).arena;
ok("!! the plain fight: 300 s, the jet class, three fighters; jet: \"fighting\" flies jetFightPilot and GUIDE_JET, the default jetBomberPilot and GUIDE_JET_BOMBER; spaced hands out centre, left and right wing tips",
    DF.SECONDS === 300 && aOld.crafts.length === 4 && aOld.crafts.slice(1).every((x) => x.pilot === AF.jetFightPilot && x.guide.levelBand === undefined) && aNew.crafts.slice(1).every((x) => x.pilot === AF.jetBomberPilot && x.guide === BF.GUIDE_JET_BOMBER) &&
    J(aSp.crafts.slice(1).map((x) => x.aimPart ?? null)) === J([null, "left wing tip", "right wing tip"]) && J(aNew.crafts.slice(1).map((x) => x.aimPart ?? null)) === J([null, null, null]));
const r = DF.flyPlain(15, { ...c, jet: "fighting" }), n = DF.flyPlain(15, c);
ok("!! seed 15 at scale 2 head-on, regular gunners (seen while writing the rounds' tools): the old jet rams at 17.3 s; the new loses all three jets to the gunners and leaves the bomber flying",
    r.bomberStatus === "collided" && r.downAt.toFixed(1) === "17.3" && J(r.hits) === J([{ jet: 2, hit: "bomber" }]) && n.bomberStatus === "airborne" && J(n.fighters.map((x) => [x.status, x.fired])) === J([["destroyed", 24], ["destroyed", 0], ["destroyed", 21]]), J([r, n]));
const f = (st, hits, fs, downAt = 20) => ({ bomberStatus: st, downAt, hits, fighters: fs.map((x) => ({ status: x, fired: 5 })) });
const S = DF.summarise([f("collided", [{ jet: 2, hit: "bomber" }], ["collided", "airborne", "airborne"]), f("destroyed", [{ jet: 2, hit: "jet" }, { jet: 3, hit: "jet" }], ["collided", "collided", "destroyed"], 30), f("airborne", [], ["destroyed", "destroyed", "airborne"], null)]);
ok("summarise counts bombers shot down and rammed, jets on the bomber and on jets, jets lost and collided, rounds and the median loss time; the check allows one either way",
    J(S) === J({ of: 3, shotDown: 1, rammed: 1, jetBomber: 1, jetJet: 2, toGunners: 3, collided: 3, fired: 45, medDownAt: 25 }) && DF.checkOk(S) && DF.checkOk({ jetBomber: 2, rammed: 1 }) && !DF.checkOk({ jetBomber: 3, rammed: 1 }), J(S));
const O = { rammed: 8, shotDown: 20, toGunners: 2 }, R = DF.oldNew(O, { rammed: 5, shotDown: 24, toGunners: 14 }, true), Rn = DF.oldNew(O, { rammed: 6, shotDown: 16, toGunners: 13 }, true);
ok("the four readings, NEW against OLD: 3 fewer rams, 24 shot down, 6 fewer down in all, 12 more jets lost; 2 fewer, 23, 6 fewer, 11 more; a failed check VOIDs",
    J(R) === J({ r1: "THE NEW JET RAMS LESS", r2: "GUNFIRE WINS", r3: "NOT SHOWN", r4: "THE GUNNERS TAKE MORE JETS" }) && J(Rn) === J({ r1: "NOT SHOWN", r2: "NOT SHOWN", r3: "IT COSTS THE KILL", r4: "NOT SHOWN" }) && DF.oldNew(O, O, false).r2 === "VOID", J([R, Rn]));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
