// WebGLEngine/tools/ship/bomberJetSkills-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberJetSkills.mjs (docs/BOMBER-JET-SKILLS.md). Run: node tools/ship/bomberJetSkills-selfcheck.mjs (~8 s; seed 15 only, no seed of the round).
// That bomber.html flies these jets and gunners is held by its own gate, tools/ship/bomberPage-selfcheck.mjs; the row on the page here holds the numbers this round's setups were taken from.
// SABOTAGED 2026-12-23, before any fight of the round, each restored after:
//   K1 ACE3 with two jets                              -> 2 red (the arms row, seed 15)
//   K2 MIDDLE2 with green gunners                      -> 2 red (the arms row, seed 15)
//   K3 the number of jets never passed                 -> 1 red (seed 15)
//   K4 the skill never passed                          -> 1 red (seed 15)
//   K5 the lead not asked for                          -> 1 red (seed 15)
//   K6 a reach of 450 m                                -> 2 red (the arms row, seed 15)
//   K7 jets watched as before                          -> 1 red (seed 15)
//   K8 the jets' aim as the engine has it              -> 1 red (seed 15)
//   K9 the first two jets' aim only                    -> 1 red (seed 15)
//   K10 the jets not wrapped                           -> 1 red (seed 15)
//   K12 reading 1 at 128                               -> 1 red (the readings)
//   K13 reading 2 on four jets                         -> 2 red (the readings, the fallen row)
//   K14 reading 4 with 19                              -> 2 red (the arms row, the readings)
//   K15 reading 4 for fewer down, not for nearer even  -> 1 red (the readings)
//   K16 reading 5 at 384                               -> 1 red (the readings)
//   K17 reading 5 never saying what is not fair        -> 1 red (the readings)
//   K18 reading 4 not voided by ACE3's fallen arm      -> 1 red (the fallen row)
//   K19 fair with 11 each way                          -> 3 red (the arms row, the readings, the rammed row)
//   K20 fair up to 385 in all                          -> 2 red (the arms row, the readings)
//   K21 rammed bombers counted as survivors            -> 1 red (the rammed row)
//   K22 a missing fight not noticed                    -> 1 red (the fallen row)
//   K23 a used seed                                    -> 1 red (the arms row)
//   K24 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   K25 the page's jets without their aim              -> 1 red (the page row)
//   K26 the page setting three jets                    -> 1 red (the page row)
//   K11 reading 1 asking for not fair only             -> 1 red (the readings)
//   A control copy with nothing broken stayed green. K11 went 0 RED THE FIRST TIME: in every planted result where two jets were not fair, too few were down in all. One now has plenty down and one start short.
// THE PAGE ROW READS THE NUMBER AS THE PAGE SETS IT SINCE 2026-12-23 (Keith: "Set five trainers"), on temporary copies of the page beside a control copy that stayed green: ace setting four, ace never setting three, the number not asking the
//   pairs, another skill counted as ace -> 1 red each (the page row). None went 0 red.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberJetSkills.mjs";
import * as JM from "./bomberJetsBeam.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["beam", "stern", "head-on", "mixed"];
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const flat = (s) => s.replace(/\s+/g, " "), page = noComments(fs.readFileSync(path.join(ENG, "bomber.html"), "utf8")), N = flat(fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-JET-SKILLS.md"), "utf8"));
ok("!! seeds 11701-11828, above every earlier bomber round's; the four setups x four starts, as registered; 300 s, a 900 m reach, a 1.5 s watch; the shares are the seeds, each once; unflyable from 8 fallen, 12 each way and 128 to 384 in all, 20 nearer even",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 11701 + i)) && Math.max(...JM.SEEDS) < T.SEEDS[0] && T.ARMS.length === 16 && J(T.ARMS) === J(["ace2", "ace3", "ace4", "middle2"].flatMap((s) => KINDS.map((k) => `${s}-${k}`))) && J(Object.entries(T.SETUPS).map(([k, s]) => [k, s.jets, s.gunners].join(" "))) === J(["ace2 2 ace", "ace3 3 ace", "ace4 4 ace", "middle2 2 middle"]) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.JET_SECONDS === 300 && T.REACH === 900 && T.WATCH === 1.5 && T.UNFLYABLE_AT === 8 && T.LEAST === 12 && J(T.TOTAL) === J([128, 384]) && T.NEARER === 20 && path.basename(T.OUT) === "bomber-jet-skills.json");
ok("the registration says the same", /Fresh seeds 11701-11828 \(128\)\. 16 arms, 2048 fights/.test(N) && /at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all/.test(N) && /fewer than 128 of ACE2's 512 bombers go down/.test(N) && /if ACE3 is fair\./.test(N) && /if ACE4 is fair\./.test(N) && /ACE3's bombers down are at least 20 closer to 256 of 512 than ACE4's/.test(N) && /more than 384 of MIDDLE2's 512 bombers go down/.test(N) &&
    ["| **ACE2** (what the page sets) | 2 | `ace` |", "| **ACE3** | 3 | `ace` |", "| **ACE4** | 4 | `ace` |", "| **MIDDLE2** (what the page sets) | 2 | `middle` |"].every((q) => N.includes(q)));
ok("!! these are the page's jets and gunners: two jets (whatever the skill until this round was read; since then, Keith, \"Use three jets for ace\", three against ace gunners), the lead carried on, 900 m and 1.5 s against jets, leadTime 2.0 and the bank trim, 300 s, the line-up", /const CLASS_FIGHTERS = Object\.freeze\(\{ jet: 2, trainer: 3 \}\);/.test(page) && /ACE_JETS = 3,/.test(page) && /const pairFor = \(fc, id\) => \(fc === "jet" \? \(aceRule\(\) \? ACE_JETS : sharpNumber\("jet"\)\) :/.test(page) && /const fightersFor = \(fc, id\) => pairFor\(fc, id\) \|\| \([^\n]*: CLASS_FIGHTERS\[fc\]\);/.test(page) && /aceRule = \(\) => el\("gunners"\)\.value === "ace" && RULE_HANDS/.test(page) && /const JET_REACH = 900;/.test(page) && /const JET_WATCH = 1\.5;/.test(page) && /const JET_AIM = Object\.freeze\(\{ leadTime: 2, alphaTrimBank: true \}\);/.test(page) && /const JET_SECONDS = 300;/.test(page) &&
    /fullLead: true, \.\.\.\(fc === "jet" \? \{ maxRange: JET_REACH,/.test(page) && /if \(fc === "jet"\) JL\.wrapPage\(arena,/.test(page) && J(T.JET_AIM) === J({ leadTime: 2, alphaTrimBank: true }));
// the fights built by hand, the gunners' and the guide's numbers written out; and the tool's own builder at two jets and regular gunners, which is a setup of the round before
const SKILL = { ace: { delay: 0.25, sigma: 0.012, observe: { window: 1.5, sigmaRange: 0.004 } }, middle: { delay: 0.5, sigma: 0.045, observe: { window: 1.5, sigmaRange: 0.015 } } };
const ends = (f) => J([f.bomber, f.fighters, f.hits, f.fired, f.tick]), of = (a) => { A.runArena(a); const t = BF.tally(a); return J([a.crafts[0].status, a.crafts.slice(1).map((c) => c.status), t.hitsOnBomber, t.bomber.seatRounds, a.i]); };
const hand = (k, fighters, g) => { const b = BF.build(15, k, { fighterClass: "jet", fighters, gunners: { ...SKILL[g], fullLead: true, maxRange: 900 }, seconds: 300 }); b.arena.crafts.slice(1).forEach((c) => { c.guide = { ...BF.GUIDE_JET_BOMBER_FLOOR, leadTime: 2, alphaTrimBank: true }; }); JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind)); return of(b.arena); };
const all = T.ARMS.map((a) => T.flyArm(15, a));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every setup from every start is the fight built by hand, the skills' numbers written out; the tool's builder at two jets and regular gunners is the round before's RAIM; the first two jets of four start where the two do; the ends, the hits landed and the rounds fired as written",
    T.ARMS.every((a, i) => ends(all[i]) === hand(T.ARM_SPECS[a].kind, T.ARM_SPECS[a].jets, T.ARM_SPECS[a].gunners)) && KINDS.every((k) => of(T.pageArena(15, k, 2, "regular").arena) === ends(JM.flyArm(15, `raim-${k}`))) && J(T.armArena(15, "ace4-mixed").scenario.fighters.slice(0, 2)) === J(T.armArena(15, "ace2-mixed").scenario.fighters) &&
    J(T.armArena(15, "ace4-mixed").scenario.fighters.map((q) => q.kind)) === J(["stern", "beam", "head-on", "stern"]) && J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`)) === J("ace2-beam:a:dd:24:42:375:595 ace2-stern:a:dd:6:41:323:477 ace2-head-on:a:dd:47:40:375:5675 ace2-mixed:a:dd:6:41:341:575 ace3-beam:a:ddd:56:61:953:3166 ace3-stern:a:ddd:6:61:444:523 ace3-head-on:d:dad:60:41:310:5663 ace3-mixed:a:ddd:18:61:431:575 ace4-beam:a:dddd:56:82:953:3166 ace4-stern:a:dddd:45:82:561:539 ace4-head-on:d:aaad:60:20:114:508 ace4-mixed:a:dddd:52:82:494:575 middle2-beam:a:dd:55:40:431:3379 middle2-stern:a:dd:41:41:249:577 middle2-head-on:d:aa:60:13:213:5542 middle2-mixed:d:aa:60:17:267:3293".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell }
const D0 = { ace2: [40, 20, 40, 27], ace3: [12, 36, 40, 40], ace4: [84, 88, 116, 96], middle2: [100, 95, 90, 100] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: null, fighters: [i < 7 ? "destroyed" : "airborne", "collided"], hits: 0, landed: 2, fired: 100 + i, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], R = (...a) => T.reading(W(...a)), Y = ["ACE GUNNERS STOP TWO JETS", "THREE JETS GIVE THEM A FIGHT", "SO DO FOUR", "THREE IS THE EVENER NUMBER", "TWO JETS ARE TOO MANY FOR MIDDLE GUNNERS"];
const Ry = R({ ace3: [12, 48, 50, 38] }), Rn = R({ ace2: [40, 20, 40, 28], ace3: [11, 40, 40, 57], ace4: [84, 88, 117, 95], middle2: [100, 94, 90, 100] }), Rl = R({ ace2: [11, 60, 60, 60], ace3: [32, 32, 32, 31], ace4: [84, 89, 116, 96], middle2: [100, 117, 80, 80] }), Rt = R({ ace3: [12, 48, 49, 38] }), Ru = R({ ace3: [90, 91, 90, 90], ace4: [90, 90, 90, 94] }), R1 = R(), Rf = R({ ace3: [32, 32, 32, 32], ace4: [64, 64, 64, 64] });
ok("the readings: fewer than 128 down, 12 down and 12 surviving, 128 and 384 in all, 20 nearer even and more than 384 down name all five; one short of each says what fails and by how much; middle gunners' fight is said to be fair or what is wrong with it; nearer even is asked whichever side of it they are",
    J(rr(Ry)) === J(Y) && Ry.total.ace2.down === 127 && Ry.total.ace3.down === 148 && Ry.total.ace4.down === 384 && Ry.total.middle2.down === 385 && Ry.per["ace2-beam"].medianS === 93.5 && Ry.per["ace2-beam"].medianFired === 163.5 && Ry.per["ace2-beam"].landed === 256 && Ry.per["ace2-beam"].shot === 7 && Ry.per["ace2-beam"].lostBy.collided === 128 && J(T.report(W())) === J(R1.per) && R1.r2 === Y[1] && R1.total.ace3.down === 128 &&
    J(rr(Rn)) === J(["NOT SHOWN (128 of 512 down)", "NOT SHOWN (beam: 11 down)", "NOT SHOWN (head-on: 11 survive)", Y[3], "NOT SHOWN (384 of 512 down; fair)"]) && Rl.r1 === "NOT SHOWN (191 of 512 down)" && Rl.r2 === "NOT SHOWN (127 down in all)" && Rl.r3 === "NOT SHOWN (385 down in all)" && Rl.r5 === "NOT SHOWN (377 of 512 down; not fair: stern: 11 survive)" && Rt.r4 === "NOT SHOWN (three 147, four 384 of 512)" && Ru.r4 === "NOT SHOWN (three 361, four 364 of 512)" && Rf.r4 === "NOT SHOWN (three 128, four 256 of 512)", J([Ry, Rn, Rl, Rt, Ru].map(rr)));
const Rm = R({}, { "ace4-head-on": { rammed: 1 } });
ok("!! a rammed bomber is neither down nor a survivor: one head-on leaves ACE4 11 survivors there", R1.r3 === Y[2] && Rm.r3 === "NOT SHOWN (head-on: 11 survive)" && Rm.total.ace4.down === 384 && Rm.total.ace4.rammed === 1);
const fell = (a) => rr(R({}, { [a]: { fell: 8 } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), Rv = T.reading(W().slice(0, -1));
ok("a fallen arm VOIDs what reads it: ACE2 1, ACE3 2 and 4, ACE4 3 and 4, MIDDLE2 5; seven fallen VOID nothing; a missing fight VOIDs everything", J(["ace2-beam", "ace3-mixed", "ace4-stern", "middle2-head-on"].map(fell)) === J(["1", "24", "34", "5"]) && R({}, { "ace3-beam": { fell: 7 } }).unflyable.length === 0 && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberJetSkills.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|pageArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
