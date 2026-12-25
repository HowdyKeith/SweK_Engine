// WebGLEngine/tools/ship/bomberBigTrainers-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberBigTrainers.mjs (docs/BOMBER-BIG-TRAINERS.md). Run: node tools/ship/bomberBigTrainers-selfcheck.mjs (~8 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   F1 every fight at scale 2                      -> 1 red (seed 15)
//   F2 the trim left off                           -> 1 red (seed 15)
//   F3 both pilots the fruit fly                   -> 1 red (seed 15)
//   F4 reading 1 and 2's 24 lowered to 23          -> 1 red (the readings)
//   F5 reading 3 giving a tie to scale 2           -> 1 red (the readings)
//   F6 reading 4's 2 raised to 3                   -> 1 red (the readings)
//   F7 reading 5 content with 5 down               -> 1 red (the readings)
//   F8 reading 5 content with 5 surviving          -> 2 red (the readings, the rammed row)
//   F9 reading 5's 192 raised to 200               -> 1 red (the readings)
//   F10 rammed bombers counted as survivors        -> 1 red (the rammed row)
// A planted-reading error was fixed before the sabotages: two worlds expected a tie to keep scale 2, where the registration asks that 2 be closer.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberBigTrainers.mjs";
import * as SL from "./bomberSmallLead.mjs";
import * as KA from "./bomberKeepApart.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), page = fs.readFileSync(path.join(ENG, "bomber.html"), "utf8"), N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-BIG-TRAINERS.md"), "utf8");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const shares = J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS), six = (f) => J([f.bomber, f.endAt, f.trainers, f.hits, f.tick]);
const all = T.ARMS.map((a) => T.flyArm(15, a)), get = (a) => all.find((f) => f.arm === a), pin = J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.trainers.map((s) => s[0]).join("")}:${f.hits}:${f.tick}`));
ok("!! the guide is the page's: bomber.html gives trainers GUIDE with alphaTrim on (every one until 2026-12-23, since then those trained to fight), and flies 240 s", J(T.PAGE_GUIDE) === J(SL.AIM_GUIDES.trim.slow) && /const TRAINER_GUIDE = Object\.freeze\(\{ \.\.\.GUIDE, alphaTrim: true \}\);/.test(page) && /const TRAINER_SECONDS = 240;/.test(page) && T.SECONDS === 240);
ok("!! seeds 9901-9964, above every earlier bomber round's; scales 2, 3, 4 x two pilots x four starts; the shares are the seeds, each once; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 64 }, (_, i) => 9901 + i)) && Math.max(...KA.SEEDS) < T.SEEDS[0] && J(T.PILOTS) === J(["fly", "gpu"]) && J(T.SCALES) === "[2,3,4]" && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.ARMS.length === 24 && T.ARMS.every((a) => { const S = T.ARM_SPECS[a]; return a === `${S.pilot}-s${S.scale}-${S.kind}`; }) &&
    shares && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-big-trainers.json");
ok("the registration says the same, and its speeds are the bomber's", /Fresh seeds 9901-9964/.test(N) && /at scales \*\*2\*\*, \*\*3\*\* and \*\*4\*\*/.test(N) && /FLY downs at least 24 of 256 bombers there/.test(N) && /closer to 128 of 256 than at 3 and at 4/.test(N) && /at most 2 of 64 bombers from behind at scale 4/.test(N) && /at least 6 of 64 down and 6 surviving from each of the beam, behind and mixed starts and between 64 and 192 of 256 down in all/.test(N) &&
    /43 at scale 2, 53 at 3, 61 at 4/.test(N) && J([2, 3, 4].map((s) => Math.round(BM.createBomber({ scale: s }).cruiseSpeed))) === "[43,53,61]");
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): the scale-2 fights are the small lead round's TRIM; every arm's bomber has its scale and every trainer the page's guide; the ends as written",
    T.PILOTS.every((p) => T.KINDS.every((k) => six(get(`${p}-s2-${k}`)) === six(SL.flyArm(15, `${p}-trim-${k}`)))) && T.ARMS.every((a) => { const b = T.armArena(15, a); return b.bomber.scale === T.ARM_SPECS[a].scale && b.arena.crafts.slice(1).every((c) => c.guide === T.PAGE_GUIDE); }) && pin === J("fly-s2-beam:d:ada:60:1129 fly-s2-stern:d:aaa:60:1304 fly-s2-head-on:a:ddd:17:4141 fly-s2-mixed:d:add:60:1272 fly-s3-beam:a:aaa:0:7200 fly-s3-stern:a:aaa:0:7200 fly-s3-head-on:a:aaa:36:7200 fly-s3-mixed:a:aad:0:7200 fly-s4-beam:a:aaa:0:7200 fly-s4-stern:a:aaa:0:7200 fly-s4-head-on:a:aaa:48:7200 fly-s4-mixed:a:aad:0:7200 gpu-s2-beam:a:dcc:22:1112 gpu-s2-stern:d:aaa:60:709 gpu-s2-head-on:d:aaa:60:4651 gpu-s2-mixed:d:aad:60:688 gpu-s3-beam:a:aaa:0:7200 gpu-s3-stern:a:aaa:0:7200 gpu-s3-head-on:a:aaa:0:7200 gpu-s3-mixed:a:aad:14:7200 gpu-s4-beam:a:aaa:0:7200 gpu-s4-stern:a:aaa:0:7200 gpu-s4-head-on:a:aaa:0:7200 gpu-s4-mixed:a:ccd:6:1505".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: pilot-scale -> [down per start]; x: arm -> { rammed, fell }
const D0 = { "fly-s2": [29, 39, 7, 38], "fly-s3": [6, 6, 58, 58], "fly-s4": [10, 2, 6, 6], "gpu-s2": [11, 58, 52, 49], "gpu-s3": [0, 0, 24, 0], "gpu-s4": [0, 0, 23, 0] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], p = `${S.pilot}-s${S.scale}`, d = (o[p] ?? D0[p])[T.KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 20, trainers: ["airborne", "destroyed", "collided"], hits: 0, tick: 900 }; }); });
const rr = (r) => [r["r1@3"], r["r1@4"], r["r2@3"], r["r2@4"], r.r3, r.r4, r.r5], R = (...a) => T.reading(W(...a));
const Ry = R(), Rn = R({ "fly-s3": [6, 5, 58, 58], "fly-s4": [10, 3, 5, 5] }), Re = R({ "fly-s2": [29, 39, 9, 38], "fly-s3": [58, 59, 7, 18] }), Rt = R({ "fly-s2": [30, 40, 8, 38], "fly-s3": [30, 40, 8, 38], "fly-s4": [6, 6, 0, 52] }), R9 = R({ "fly-s2": [0, 0, 0, 0], "fly-s3": [58, 58, 58, 19], "fly-s4": [0, 0, 0, 23] });
ok("the readings: 24 down is a chance and 23 is not; 2 from behind at 4 is lost and 3 is not; scale 3 serves on 6, 6 and 58 with 128 down in all and not on 5; 13 from even beats 14, and a tie goes against scale 2, which must be closer; 5 surviving, 193 and 63 down do not serve; each failure is said",
    J(rr(Ry)) === J(["THE PAGE'S TRAINERS CAN WIN AT 3", "THE PAGE'S TRAINERS CAN WIN AT 4", "THE GPU BRAIN CAN WIN AT 3", "NOT SHOWN", "SCALE 3 IS THE EVENEST", "FROM BEHIND IS LOST AT 4", "A SCALE ABOVE 2 SERVES THE PAGE: 3"]) && J(Ry.why[4]) === J(["stern: 2 down", "24 down in all"]) && J(T.report(W())) === J(Ry.per) &&
    Rn["r1@4"] === "NOT SHOWN" && Rn.r4 === "NOT SHOWN" && Rn.r5 === "NO SCALE ABOVE 2 SERVES THE PAGE" && J(Rn.why[3]) === J(["stern: 5 down"]) && Re.r3 === "SCALE 2 IS THE EVENEST" && J(Re.why[3]) === J(["stern: 5 survive"]) && Rt.r3 === "SCALE 3 IS THE EVENEST" && Rt.r5 === "A SCALE ABOVE 2 SERVES THE PAGE: 3, 4" && J(R9.why[3]) === J(["193 down in all"]), J([Ry, Rn, Re, Rt].map(rr)));
const Rm = R({ "fly-s3": [58, 40, 8, 38] }, { "fly-s3-beam": { rammed: 1 } }), Ru = R({}, { "gpu-s3-beam": { fell: 4 } }), Rv = T.reading(W().slice(0, -1));
ok("!! a rammed bomber is neither down nor a survivor: one from the beam at 3 leaves 5 survivors", J(Rm.why[3]) === J(["beam: 5 survive"]) && Rm.total["fly-s3"].down === 144 && Rm.total["fly-s3"].rammed === 1);
ok("a fallen GPU scale-3 arm VOIDs its own reading only; a missing fight VOIDs everything", Ru["r2@3"] === "VOID (UNFLYABLE)" && J(rr(Ru).filter((_, i) => i !== 2)) === J(rr(Ry).filter((_, i) => i !== 2)) && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberBigTrainers.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
