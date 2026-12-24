// WebGLEngine/tools/ship/bomberJetFair-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberJetFair.mjs (docs/BOMBER-JET-FAIR.md). Run: node tools/ship/bomberJetFair-selfcheck.mjs (~12 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   J1 JET2 flown with three jets                      -> 2 red (the arms row, seed 15)
//   J2 VETERAN's aim left at regular's                 -> 2 red (the arms row, seed 15)
//   J3 the jets not wrapped                            -> 1 red (seed 15)
//   J5 the GPU Brain's beam starters on the trim       -> 1 red (seed 15)
//   J6 GPU5V's trainers not kept apart                 -> 1 red (seed 15)
//   J7 GPU5V flown by the autopilot                    -> 1 red (seed 15)
//   J8 fair with 5 down                                -> 1 red (the readings)
//   J9 fair with 5 surviving                           -> 2 red (the readings, the rammed row)
//   J10 fair with 193 down in all                      -> 1 red (the readings)
//   J11 reading 3 naming the least even                -> 1 red (the readings)
//   J12 reading 5's 25 open raised to 26               -> 1 red (the readings)
//   J13 a fight open once the bomber survives          -> 2 red (the readings, the rammed row)
//   J14 rammed bombers counted as survivors            -> 1 red (the rammed row)
//   J4 the jets flown 240 s                            -> 1 red (seed 15)
// J4 first went 0 red: every jet fight on seed 15 ends inside 240 s, so the length never showed. The seed-15 row now reads each arena's own.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberJetFair.mjs";
import * as PC from "./bomberPageConfirm.mjs";
import * as GB from "./bomberGpuBeam.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), page = fs.readFileSync(path.join(ENG, "bomber.html"), "utf8"), N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-JET-FAIR.md"), "utf8");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const near = (a, b) => Math.abs(a - b) < 1e-12, reg = BF.GUNNERS.regular, ace = BF.GUNNERS.ace;
ok("!! seeds 10101-10164, above every earlier bomber round's; JET3, JET2, JET3V, JET2V, GPU5V x four starts; VETERAN is halfway from regular to ace in every number; jets 300 s and trainers 240; the shares are the seeds, each once; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 64 }, (_, i) => 10101 + i)) && Math.max(...GB.SEEDS) < T.SEEDS[0] && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.ARMS.length === 20 && T.ARMS.every((a) => `${T.ARM_SPECS[a].setup}-${T.ARM_SPECS[a].kind}` === a) && T.JET_SECONDS === 300 && T.TRAINER_SECONDS === 240 &&
    J(Object.entries(T.SETUPS).map(([k, s]) => [k, s.jets, s.fighters, s.gunners === T.VETERAN ? "veteran" : s.gunners])) === J([["jet3", true, 3, "regular"], ["jet2", true, 2, "regular"], ["jet3v", true, 3, "veteran"], ["jet2v", true, 2, "veteran"], ["gpu5v", false, 5, "veteran"]]) &&
    near(T.VETERAN.delay, (reg.delay + ace.delay) / 2) && near(T.VETERAN.sigma, (reg.sigma + ace.sigma) / 2) && ["window", "sigmaRange"].every((k) => near(T.VETERAN.observe[k], (reg.observe[k] + ace.observe[k]) / 2)) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-jet-fair.json");
ok("the registration says the same", /Fresh seeds 10101-10164/.test(N) && /`delay` 0\.325, `sigma` 0\.021, `observe` window 0\.6 and sigmaRange 0\.007/.test(N) && /at least 6 of 64 down and at least 6 surviving from each start, and between 64 and 192 of 256 down/.test(N) && /closest to 128 of 256; on a tie, the one listed first/.test(N) &&
    /at most 25 of JET2's 256 fights are open at 300 s/.test(N) && /the bomber and at least one fighter are still flying when its time is up/.test(N));
ok("!! the page flies these fights: jets 300 s on wrapPage by their starts, trainers 240 s on the trim, kept apart, the GPU Brain's beam starters without the trim; three fighters to start with, and regular the sight that goes with the rule (it opened on them until 2026-12-23)", /const JET_SECONDS = 300;/.test(page) && /const TRAINER_SECONDS = 240;/.test(page) && /if \(fc === "jet"\) JL\.wrapPage\(arena, fight\.scenario\.fighters\.map\(\(q\) => q\.kind\)\);/.test(page) && /KA\.wrapTrainers\(arena\);/.test(page) &&
    /if \(pilots\.f\.id === "gpuDogfight"\)[^\n]*kind === "beam"\) c\.guide = GUIDE;/.test(page) && /id="nfight"[^>]*value="3"/.test(page) && /GREEN_HANDS\.has\(hand\) \? "green" : BF\.DEFAULT_GUNNERS/.test(page) && BF.DEFAULT_GUNNERS === "regular");
const all = T.ARMS.map((a) => T.flyArm(15, a)), get = (a) => all.find((f) => f.arm === a), ends = (f) => J([f.bomber, f.fighters, f.tick]), of = (ar) => J([ar.crafts[0].status, ar.crafts.slice(1).map((c) => c.status), ar.i]);
const handJet = (k, n, gunners) => { const b = BF.build(15, k, { fighterClass: "jet", fighters: n, gunners, seconds: 300 }); JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind)); return of(A.runArena(b.arena)); };
const GPU = MF.pilotFor(Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", "pilotDogfightMlpWeightsDefault.json"), "utf8")).weights));
const handGpu = (k) => { const b = BF.build(15, k, { fighters: 5, gunners: T.VETERAN, seconds: 240, pilot: GPU }); b.arena.crafts.slice(1).forEach((c, i) => { c.guide = b.scenario.fighters[i].kind === "beam" ? GB.PLAIN_GUIDE : GB.PAGE_GUIDE; }); KA.wrapTrainers(b.arena); return of(A.runArena(b.arena)); };
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): JET3 is the page confirmation round's NEW; JET2, JET3V and JET2V are the page's jets built by hand with that number and those gunners, GPU5V the page's five GPU Brain trainers; two jets start mixed as one from behind and one from the beam; jet fights are given 300 s and trainer fights 240; the ends as written",
    T.KINDS.every((k) => { const f = get(`jet3-${k}`), h = PC.flyArm(15, `${k}-new`); return J([f.bomber, f.fighters]) === J([h.bomberStatus, h.jets]); }) && T.KINDS.every((k) => ends(get(`jet2-${k}`)) === handJet(k, 2, "regular") && ends(get(`jet3v-${k}`)) === handJet(k, 3, T.VETERAN) && ends(get(`jet2v-${k}`)) === handJet(k, 2, T.VETERAN) && ends(get(`gpu5v-${k}`)) === handGpu(k)) &&
    J(T.armArena(15, "jet2-mixed").scenario.fighters.map((q) => q.kind)) === J(["stern", "beam"]) && T.ARMS.every((a) => { const b = T.armArena(15, a), jets = T.ARM_SPECS[a].jets; return b.fighterClass === (jets ? "jet" : "trainer") && b.arena.seconds === (jets ? 300 : 240); }) &&
    J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.tick}`)) === J("jet3-beam:d:aaa:60:3534 jet3-stern:d:aaa:60:532 jet3-head-on:d:aaa:60:5539 jet3-mixed:d:daa:60:3540 jet2-beam:d:aa:60:3574 jet2-stern:a:dd:35:654 jet2-head-on:d:aa:60:5670 jet2-mixed:d:da:60:3566 jet3v-beam:a:ddd:22:3583 jet3v-stern:d:daa:60:532 jet3v-head-on:d:aaa:60:5539 jet3v-mixed:d:daa:60:3540 jet2v-beam:a:dd:28:3644 jet2v-stern:a:dd:35:633 jet2v-head-on:d:aa:60:5670 jet2v-mixed:d:da:60:3566 gpu5v-beam:a:ddddd:16:1039 gpu5v-stern:d:aaada:60:709 gpu5v-head-on:d:aaddd:60:4610 gpu5v-mixed:d:aadad:60:688".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell, open } (open: that many survivors still have a fighter flying)
const D0 = { jet3: [42, 60, 62, 62], jet2: [22, 50, 58, 44], jet3v: [24, 54, 62, 62], jet2v: [6, 40, 54, 26], gpu5v: [10, 58, 58, 50] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[T.KINDS.indexOf(S.kind)], { rammed = 0, fell = 0, open = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 20, fighters: bomber === "destroyed" ? ["airborne", "destroyed"] : [i >= 64 - open ? "airborne" : "destroyed", "destroyed"], hits: 0, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5, r.r6], R = (...a) => T.reading(W(...a)), Y = ["TWO JETS MAKE IT FAIR", "VETERAN GUNNERS MAKE IT FAIR: jet2v", "THE EVENEST JET FIGHT IS jet2v", "TODAY'S JET FIGHT IS NOT FAIR (stern: 4 survive; head-on: 2 survive; mixed: 2 survive; 226 down in all)", "TWO JETS RUN TO A FINISH", "VETERAN GUNNERS SUIT FIVE GPU BRAINS"];
const Ry = R({}, { "jet2-beam": { open: 25 } }), Rn = R({ jet2: [22, 50, 59, 44], jet2v: [5, 40, 54, 26], gpu5v: [10, 59, 58, 50], jet3: [40, 50, 50, 50] }, { "jet2-beam": { open: 20 }, "jet2-stern": { open: 6 } });
const Rb = R({ jet3v: [24, 54, 58, 50] }), Rt = R({ jet2: [40, 40, 40, 16], jet2v: [30, 30, 30, 30] }), Rs = R({ jet2: [58, 58, 58, 19], jet2v: [16, 16, 16, 15] }), Ru = R({}, { "jet2-beam": { fell: 4 } }), Rv = T.reading(W().slice(0, -1));
ok("the readings: 6 down and 6 surviving at the edges, 192 and 64 down in all, 25 open and the closer to even name all six; one short of each says what fails, 26 open is not a finish; both veteran fights fair are both named; a tie goes to the one listed first; 193 and 63 down are not fair and leave no evenest",
    J(rr(Ry)) === J(Y) && Ry.total.jet2.down === 174 && Ry.per["jet2-beam"].open === 25 && Ry.per["jet2-beam"].medianS === 61.5 && J(T.report(W())) === J(R().per) && J(rr(Rn)) === J(["NOT SHOWN (head-on: 5 survive)", "VETERAN GUNNERS DO NOT (jet3v: head-on: 2 survive; mixed: 2 survive; 202 down in all | jet2v: beam: 5 down)", "NONE", "TODAY'S JET FIGHT IS FAIR", "NOT SHOWN (26 of 256 open)", "NOT SHOWN (stern: 5 survive)"]) &&
    Rb.r2 === "VETERAN GUNNERS MAKE IT FAIR: jet3v, jet2v" && Rt.r3 === "THE EVENEST JET FIGHT IS jet2" && Rs.r1 === "NOT SHOWN (193 down in all)" && J(Rs.why.jet2v) === J(["63 down in all"]) && Rs.r3 === "NONE", J([Ry, Rn, Rb, Rt, Rs].map(rr)));
const Rm = R({}, { "jet2-head-on": { rammed: 1 } });
ok("!! a rammed bomber is neither down nor a survivor: one head-on leaves JET2 5 survivors there; and it is not an open fight", Rm.r1 === "NOT SHOWN (head-on: 5 survive)" && Rm.total.jet2.down === 174 && Rm.total.jet2.rammed === 1 && Rm.total.jet2.open === 0);
ok("a fallen JET2 arm VOIDs 1, 3 and 5 only; a missing fight VOIDs everything", J(rr(Ru)) === J(["VOID (UNFLYABLE)", Y[1], "VOID (UNFLYABLE)", Y[3], "VOID (UNFLYABLE)", Y[5]]) && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberJetFair.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
