// WebGLEngine/tools/ship/bomberHeadonAim-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberHeadonAim.mjs (docs/BOMBER-HEADON-AIM.md). Run: node tools/ship/bomberHeadonAim-selfcheck.mjs (~10 s; seed 15, and 9006 of the trainer chance round; no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   A1 flown on the PD autopilot (the last rounds' mistake)    -> 1 red (seed 15)
//   A2 LEAD's leadTime 2                                       -> 2 red (the arms row, seed 15)
//   A3 the guides never set                                    -> 1 red (seed 15)
//   A4 only the first trainer given the guide                  -> 1 red (seed 15)
//   A5 the log never counting a tick on target                 -> 1 red (the pass log row)
//   A6 rammed bombers counted as survivors                     -> 1 red (the rammed row)
//   A7 reading 1's 15 points lowered to 14                     -> 1 red (the readings)
//   A8 reading 2's 6 lowered to 5                              -> 1 red (the readings)
//   A9 reading 3's 5 raised to 6                               -> 1 red (the readings)
//   A10 reading 4 dropping its survivors                       -> 1 red (the readings)
//   A11 reading 5's 2 raised to 3                              -> 1 red (the readings)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberHeadonAim.mjs";
import * as TH from "./bomberTrainerHeadon.mjs";
import * as T2 from "./bomberTrainer240.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, page = fs.readFileSync(path.join(HERE, "..", "..", "bomber.html"), "utf8");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
ok("!! seeds 9401-9464, above every earlier bomber round's; BASE is the trainers' guide, LEAD only leadTime 3, TRIM only alphaTrim, BOTH the two; four starts, 240 s; the shares are the seeds, each once; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 64 }, (_, i) => 9401 + i)) && Math.max(...T2.SEEDS) < T.SEEDS[0] && J(T.GUIDES) === J({ base: D.GUIDE, lead: { ...D.GUIDE, leadTime: 3 }, trim: { ...D.GUIDE, alphaTrim: true }, both: { ...D.GUIDE, leadTime: 3, alphaTrim: true } }) && D.GUIDE.leadTime === 0 && D.GUIDE.alphaTrim === false &&
    J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.ARMS.length === 16 && T.ARMS.every((a) => `${T.ARM_SPECS[a].guide}-${T.ARM_SPECS[a].kind}` === a) && T.SECONDS === 240 && T.REACH === D.MAX_RANGE && T.BREAK === D.BREAK_RANGE && T.AFTER_S === 2 && T.FIRST_PASS_S === 40 &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-headon-aim.json");
const N = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-HEADON-AIM.md"), "utf8");
ok("the registration says the same", /Fresh seeds 9401-9464/.test(N) && /at least 15 percentage points higher in LEAD than in BASE/.test(N) && /BOTH downs at least 6 more of its 64 head-on bombers than BASE/.test(N) && /BOTH downs no more than 5 fewer of 64 than BASE in each/.test(N) &&
    /at least 24 of BOTH's 256 bombers are down and at least 24 survive/.test(N) && /no more than 2 more head-on bombers to collisions than BASE/.test(N));
ok("!! the pilot and the length are the page's: bomber.html opens on \"dogfight\", which is this file's weights, three fighters, has regular gunners with the rule (it opened on them until 2026-12-23), and flies trainers 240 s", /available\(CHOICES\[3\]\) \? "dogfight" : "hand"/.test(page) && new RegExp(`id: "dogfight"[^\\n]*file: "/brain/${T.PILOT_FILE}"`).test(page) && /const TRAINER_SECONDS = 240;/.test(page) && /GREEN_HANDS\.has\(hand\) \? "green" : BF\.DEFAULT_GUNNERS/.test(page) && BF.DEFAULT_GUNNERS === "regular" && /id="nfight"[^>]*value="3"/.test(page));
const FLY = PF.pilotFor(Float32Array.from(JSON.parse(fs.readFileSync(path.join(HERE, "..", "..", "brain", "pilotDogfightWeightsDefault.json"), "utf8")).weights));
const all = T.ARMS.map((a) => T.flyArm(15, a)), get = (a) => all.find((f) => f.arm === a), st = (ar) => J([ar.crafts[0].status, ar.crafts.slice(1).map((c) => c.status), ar.i]);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every BASE fight is the page's own build flown without the log; every trainer of an arm carries its guide; the ends as written",
    T.KINDS.every((k) => { const f = get(`base-${k}`); return st(A.runArena(BF.build(15, k, { pilot: FLY, seconds: 240 }).arena)) === J([f.bomber, f.trainers, f.tick]); }) && T.ARMS.every((a) => T.armArena(15, a).arena.crafts.slice(1).every((c) => c.guide === T.GUIDES[T.ARM_SPECS[a].guide])) &&
    J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.trainers.map((s) => s[0]).join("")}:${f.hits}:${f.tick}`)) === J("base-beam:d:add:60:1214 base-stern:d:dad:60:1733 base-head-on:a:ddd:26:4081 base-mixed:a:ddd:21:1335 lead-beam:a:dcc:19:831 lead-stern:d:dad:60:1901 lead-head-on:c:aac:14:366 lead-mixed:d:aad:60:720 trim-beam:d:ada:60:1129 trim-stern:d:aaa:60:1304 trim-head-on:a:ddd:17:4141 trim-mixed:d:add:60:1272 both-beam:d:aaa:61:632 both-stern:d:aaa:60:1233 both-head-on:d:dad:60:2924 both-mixed:d:add:60:1213".split(" ")), J(all.map((f) => f.tick)));
const mine = T.flyArena(TH.armArena(9006, "reg-3").arena).passes, theirs = TH.flyArm(9006, "reg-3").passes;
ok("!! the pass log is the trainer head-on round's: on its seed 9006 the same start, length, end, ticks on target, rounds and hits for all three trainers, one of them on target for 17 ticks", J(mine.map((p) => [p.from, p.to - p.from, p.end, p.solution, p.fired, p.hits])) === J(theirs.map((p) => [p.from, p.ticks, p.end, p.solution, p.firedAll, p.hits])) && J(mine.map((p) => p.solution)) === "[0,17,0]" && !("passes" in get("base-beam")), J(mine));
// planted worlds: per guide [down per start]; x: arm -> { rammed, fell }; on: guide -> head-on trainers on target, of 192
const D0 = { base: [20, 20, 0, 10], lead: [20, 20, 3, 10], trim: [20, 20, 2, 10], both: [15, 15, 6, 5] }, ON = { base: 40, lead: 69, trim: 40, both: 80 };
const W = (o = {}, x = {}, on = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.guide] ?? D0[S.guide])[T.KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[arm] ?? {}, hot = on[S.guide] ?? ON[S.guide]; let k = 0;
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne";
        return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 30 + i * 5, trainers: ["airborne", "destroyed", "destroyed"], hits: 0, tick: 900, ...(S.kind === "head-on" ? { passes: [0, 1, 2].map(() => ({ from: 1, to: 91, end: "through", solution: k++ < hot ? 5 : 0, fired: 2, hits: 2 })) } : {}) }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], Y = ["THE LEAD PUTS THEM ON TARGET", "THE AIM WINS HEAD-ON", "NO OTHER START IS WORSE", "THE FIGHT STAYS TWO-SIDED", "IT IS NOT RAMMING"];
const Ry = T.reading(W({}, { "both-head-on": { rammed: 3 }, "base-head-on": { rammed: 1 } })), Rn = T.reading(W({ both: [14, 14, 5, 4] }, { "both-head-on": { rammed: 4 }, "base-head-on": { rammed: 1 } }, { lead: 68 })), Rl = T.reading(W({ both: [3, 15, 0, 5] })), Rs = T.reading(W({ both: [60, 58, 60, 55] }));
const Rm = T.reading(W({ both: [60, 58, 60, 55] }, { "both-beam": { rammed: 4 }, "both-head-on": { rammed: 1 } })), Ru = T.reading(W({}, { "both-beam": { fell: 4 } })), Rv = T.reading(W().slice(0, -1));
ok("the readings: 69 of 192 on target against 40 (15.1 points), 6 more down, 5 fewer elsewhere, 41 down and 2 more rammed name all five; one short of each names the four that can be; 23 down, and 23 surviving, are not two-sided; a fallen BOTH beam arm VOIDs 3 and 4 only; a missing fight VOIDs everything",
    J(rr(Ry)) === J(Y) && J(Ry.onTargetPct) === J({ base: 20.8, lead: 35.9, trim: 20.8, both: 41.7 }) && Ry.per["both-head-on"].downOnPass === 3 && Ry.per["both-head-on"].passes.hits === 384 && J(T.report(W())) === J(T.reading(W()).per) && J(rr(Rn)) === J(["NOT SHOWN", "NOT SHOWN", "NOT SHOWN (beam, stern, mixed)", Y[3], "NOT SHOWN"]) &&
    Rl.total.both.down === 23 && Rl.r4 === "NOT SHOWN" && Rs.total.both.survived === 23 && Rs.r4 === "NOT SHOWN" && J(rr(Ru)) === J([Y[0], Y[1], "VOID (UNFLYABLE)", "VOID (UNFLYABLE)", Y[4]]) && !Rv.valid && rr(Rv).every((x) => x === "VOID"), J([Rn, Ru].map(rr)));
ok("!! a rammed bomber is neither down nor a survivor", Rm.total.both.survived === 18 && Rm.total.both.rammed === 5 && Rm.total.both.down === 233);
const src = noComments(fs.readFileSync(path.join(HERE, "bomberHeadonAim.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
