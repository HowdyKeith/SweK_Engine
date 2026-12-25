// WebGLEngine/tools/ship/bomberJetsBeam-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberJetsBeam.mjs (docs/BOMBER-JETS-BEAM.md). Run: node tools/ship/bomberJetsBeam-selfcheck.mjs (~9 s in four threads; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-23, before any fight of the round, each restored after:
//   B1 AIM without the bank trim                       -> 2 red (the arms row, seed 15)
//   B2 the lead time never passed                      -> 2 red (the steering row, seed 15)
//   B3 the bank trim never passed                      -> 2 red (the steering row, seed 15)
//   B4 2.25 s in place of 2.0                          -> 2 red (the arms row, seed 15)
//   B5 the first jet only corrected                    -> 2 red (the steering row, seed 15)
//   B6 the rest of the guide lost                      -> 1 red (the steering row)
//   B7 GAIM against FLYNET                             -> 2 red (the arms row, seed 15)
//   B8 RAIM against the gunners as they were before the longer watch -> 2 red (the arms row, seed 15)
//   B9 LEAD from behind                                -> 2 red (the arms row, seed 15)
//   B10 the jets that fired at any time counted as the first pass -> 1 red (seed 15)
//   B11 steps of 11                                    -> 2 red (the arms row, the readings)
//   B12 reading 1 on more or fewer                     -> 1 red (the readings)
//   B13 reading 2 with 31                              -> 2 red (the arms row, the readings)
//   B14 reading 3 on the lead alone                    -> 1 red (the readings)
//   B15 reading 5 one way only                         -> 1 red (the readings)
//   B18 reading 7 on a tie                             -> 1 red (the readings)
//   B19 readings 8 and 9 not asking for fair           -> 2 red (the readings, the rammed row)
//   B20 readings 8 and 9 not asking for the gain       -> 1 red (the readings)
//   B21 reading 9 on the GPU Brain's gunners           -> 2 red (the readings, the fallen row)
//   B22 reading 3 not voided by BANK's fallen arm      -> 1 red (the fallen row)
//   B23 fair with 11 each way                          -> 3 red (the arms row, the readings, the rammed row)
//   B24 fair up to 385 in all                          -> 2 red (the arms row, the readings)
//   B25 rammed bombers counted as survivors            -> 1 red (the rammed row)
//   B26 a used seed                                    -> 1 red (the arms row)
//   B27 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   B16 reading 5 with the beam among the others       -> 1 red (the readings)
//   B17 reading 6 on AIM's starts alone                -> 1 red (the readings)
//   A control copy with nothing broken stayed green. B16 and B17 went 0 RED THE FIRST TIME (no planted result had the beam move far, or the page as it is change) and B6 crashed the gate and named nothing: two results more, and the guide
//   is now looked at before anything is flown.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./bomberJetsBeam.mjs";
import * as JB from "./bomberJetsBehind.mjs";
import * as WC from "./bomberWatchConfirm.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as MG from "../../brain/seatGunnerMlp.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
const FLYNET = { module: SG, weights: W32("bomberSeatGunnerWeights.json") }, GPUNET = { module: MG, weights: W32("bomberSeatGunnerMlpWeights.json") };
const GREEN = { delay: 0.6, sigma: 0.06, observe: { window: 1.5, sigmaRange: 0.02 }, fullLead: true, maxRange: 900 }, REGULAR = { delay: 0.4, sigma: 0.03, observe: { window: 1.5, sigmaRange: 0.01 }, fullLead: true, maxRange: 900 };
const ends = (f) => J([f.bomber, f.fighters, f.hits, f.fired, f.tick]), of = (a) => { const t = BF.tally(a); return J([a.crafts[0].status, a.crafts.slice(1).map((c) => c.status), t.hitsOnBomber, t.bomber.seatRounds, a.i]); };
// steering as they do now: the round before, through its own tool; corrected: built by hand, the gunners' and the guide's numbers written out, the guide given before the line-up is wrapped round it
const fix = (k, gunners, network, guide) => { const b = BF.build(15, k, { fighterClass: "jet", fighters: 2, gunners, network, seconds: 300 }); b.arena.crafts.slice(1).forEach((c) => { c.guide = { ...BF.GUIDE_JET_BOMBER_FLOOR, ...guide }; }); JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind)); return of(A.runArena(b.arena)); };
const BOTH = { leadTime: 2, alphaTrimBank: true }, HAND = { page: (k) => ends(JB.flyArm(15, `watch-${k}`)), gpage: (k) => ends(JB.flyArm(15, `gwatch-${k}`)), rpage: (k) => ends(JB.flyArm(15, `rwatch-${k}`)), aim: (k) => fix(k, GREEN, FLYNET, BOTH), gaim: (k) => fix(k, GREEN, GPUNET, BOTH), raim: (k) => fix(k, REGULAR, null, BOTH),
    lead: (k) => fix(k, GREEN, FLYNET, { leadTime: 2 }), bank: (k) => fix(k, GREEN, FLYNET, { alphaTrimBank: true }) };
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
// before the flights: a jet without its ranges cannot fly them, and that must be said by name
if (isMainThread) ok("!! steering as they do now is what the engine's jets do, leadTime 2.5 and no bank trim; every jet has the setup's two numbers and nothing else of its guide is changed",
    BF.GUIDE_JET_BOMBER_FLOOR.leadTime === 2.5 && !BF.GUIDE_JET_BOMBER_FLOOR.alphaTrimBank && T.ARMS.every((a) => { const S = T.ARM_SPECS[a], js = T.armArena(15, a).arena.crafts.slice(1); return js.length === 2 && js.every((c) => J(c.guide) === J({ ...BF.GUIDE_JET_BOMBER_FLOOR, leadTime: S.leadTime, alphaTrimBank: S.bankTrim })); }));
// every fight is its own, so four threads share them; each thread is held until its results are in, then ended
const JOBS = T.ARMS.flatMap((a) => [["fly", a], ["hand", a]]), THREADS = 4, FLYJOB = { fly: (a) => T.flyArm(15, a), hand: (a) => HAND[T.ARM_SPECS[a].setup](T.ARM_SPECS[a].kind) };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => ((i >> 1) % THREADS === workerData ? [[`${f} ${a}`, FLYJOB[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };

const N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-JETS-BEAM.md"), "utf8").replace(/\s+/g, " ");
ok("!! seeds 11501-11628, above every earlier bomber round's; six setups x four starts and each correction alone from the beam, as registered; the shares are the seeds, each once; unflyable from 8 fallen, 12 each way and 128 to 384 in all, steps of 12, 32 jets, 60 s",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 11501 + i)) && Math.max(...JB.SEEDS, ...WC.SEEDS) < T.SEEDS[0] && T.ARMS.length === 26 && T.ARMS.every((a) => `${T.ARM_SPECS[a].setup}-${T.ARM_SPECS[a].kind}` === a) && J(T.FULL) === J(["page", "aim", "gpage", "gaim", "rpage", "raim"]) && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) &&
    J(Object.entries(T.SETUPS).map(([k, s]) => [k, s.gunners, s.leadTime, s.bankTrim, s.kinds.length].join(" "))) === J(["page watch 2.5 false 4", "aim watch 2 true 4", "lead watch 2 false 1", "bank watch 2.5 true 1", "gpage gwatch 2.5 false 4", "gaim gwatch 2 true 4", "rpage rwatch 2.5 false 4", "raim rwatch 2 true 4"]) && T.SETUPS.lead.kinds[0] === "beam" && T.SETUPS.bank.kinds[0] === "beam" &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.UNFLYABLE_AT === 8 && T.LEAST === 12 && J(T.TOTAL) === J([128, 384]) && T.STEP === 12 && T.JETS === 32 && T.FIRST_PASS_S === 60 && T.NOW === 2.5 && T.ON_LINE === 2 && path.basename(T.OUT) === "bomber-jets-beam.json");
ok("the registration says the same", /Fresh seeds 11501-11628 \(128\)\. 26 arms, 3328 fights/.test(N) && /at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all/.test(N) && /AIM downs at least 12 more of 128 bombers than PAGE/.test(N) && /at least 32 more of 256 jets have fired by 60 s in AIM than in PAGE/.test(N) && /LEAD and BANK each down fewer than 12 more of 128 bombers than PAGE/.test(N) &&
    /if AIM is fair\./.test(N) && /AIM downs within 12 of 128 bombers of PAGE each/.test(N) && /is at least 12 smaller for AIM than for PAGE/.test(N) && /AIM's bombers down are closer to 256 of 512 than PAGE's/.test(N) && /GAIM is fair and, from the beam, downs at least 12 more of 128 bombers than GPAGE/.test(N) && /RAIM is fair and, from the beam, downs at least 12 more of 128 bombers than RPAGE/.test(N) &&
    [["PAGE", "`green`, FLYNET", "2.5", "off", "all four"], ["AIM", "`green`, FLYNET", "2.0", "on", "all four"], ["LEAD", "`green`, FLYNET", "2.0", "off", "beam"], ["BANK", "`green`, FLYNET", "2.5", "on", "beam"], ["GPAGE", "`green`, GPUNET", "2.5", "off", "all four"], ["GAIM", "`green`, GPUNET", "2.0", "on", "all four"], ["RPAGE", "`regular`, the rule", "2.5", "off", "all four"], ["RAIM", "`regular`, the rule", "2.0", "on", "all four"]].every(([s, ...q]) => N.includes(`| **${s}** | ${q.join(" | ")} |`)));
const all = T.ARMS.map((a) => got("fly", a));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): steering as they do now, the jets fly the round before's WATCH, GWATCH and RWATCH; corrected, the fights built by hand, every number written out; the ends, the jets that had fired by 60 s, the hits landed and the rounds fired as written",
    T.ARMS.every((a) => ends(got("fly", a)) === got("hand", a)) && J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.fighters.map((s) => s[0]).join("")}:${f.early}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`)) === J("page-beam:a:dd:0:28:40:2334:3589 page-stern:a:dd:1:35:40:949:575 page-head-on:d:da:2:60:22:1321:5670 page-mixed:d:da:1:60:33:2492:3566 aim-beam:a:dd:2:55:40:2456:3326 aim-stern:a:dd:1:41:41:947:576 aim-head-on:d:da:2:60:20:1195:5542 aim-mixed:a:dd:1:42:41:2431:3260 lead-beam:a:dd:0:0:41:1069:781 bank-beam:a:dd:0:0:40:2271:3572 gpage-beam:a:dd:0:20:40:2270:3565 gpage-stern:a:dd:1:35:41:850:542 gpage-head-on:d:aa:2:60:20:1647:5670 gpage-mixed:d:da:1:60:29:2782:3566 gaim-beam:a:dd:2:24:41:1061:779 gaim-stern:a:dd:1:41:40:842:541 gaim-head-on:d:aa:2:60:15:1205:5542 gaim-mixed:a:dd:1:42:40:2633:3260 rpage-beam:a:dd:0:57:40:591:3627 rpage-stern:a:dd:1:34:40:268:541 rpage-head-on:a:dd:2:55:41:251:5696 rpage-mixed:d:aa:1:60:26:475:3566 raim-beam:a:dd:2:48:40:469:3294 raim-stern:a:dd:1:41:40:282:546 raim-head-on:d:da:2:60:35:238:5691 raim-mixed:d:aa:1:60:30:425:3293".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell, early }
const D0 = { page: [30, 80, 60, 66], aim: [42, 68, 72, 60], lead: [41], bank: [41], gpage: [30, 80, 60, 66], gaim: [42, 116, 12, 60], rpage: [30, 80, 60, 66], raim: [42, 116, 116, 110] }, E0 = { "page-beam": 20, "aim-beam": 52 };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[S.kinds.indexOf(S.kind)], { rammed = 0, fell = 0, early = E0[arm] ?? 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: null, fighters: [i < 7 ? "destroyed" : "airborne", "collided"], early: (i < early ? 1 : 0) + (i < early - 128 ? 1 : 0), hits: 0, landed: 2, fired: 100 + i, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5, r.r6, r.r7, r.r8, r.r9], R = (...a) => T.reading(W(...a)), Y = ["THE TWO CORRECTIONS OPEN THE BEAM FOR THE JETS", "THEY GET THEIR SHOT ON THE FIRST PASS", "NEITHER DOES IT ALONE", "THE FIGHT STAYS FAIR", "THE OTHER STARTS STAY AS THEY WERE", "THE FOUR STARTS ARE MORE ALIKE", "THE WHOLE IS MORE EVEN", "THE SAME AGAINST THE GPU BRAIN'S GUNNERS", "THE SAME AGAINST THE RULE'S GUNNERS"];
const Ry = R(), Rn = R({ aim: [41, 67, 73, 79], lead: [42], gaim: [42, 117, 12, 60], raim: [41, 116, 116, 110] }, { "aim-beam": { early: 51 } }), Rs = R({ aim: [42, 81, 60, 60], lead: [42], bank: [42], gaim: [41, 11, 60, 60], raim: [42, 116, 116, 111] }), Rt = R({ aim: [42, 80, 80, 74], bank: [42] }), Ru = R({ aim: [32, 32, 32, 31] }), Rv = R({ aim: [18, 80, 60, 66], gaim: [18, 80, 60, 66] }), Rw = R({ aim: [42, 80, 60, 55] }), Rb = R({ aim: [60, 80, 60, 66] }), Rp = R({ page: [60, 80, 60, 66] });
ok("the readings: 12 more from the beam, 32 more jets on the first pass, each alone short of 12, 12 each way and 128 to 384 in all, the other starts within 12 either way, starts 12 closer together and a total nearer even name all nine; one short of each says what fails and by how much; as far from even is not nearer, and as many fewer is not more; the beam is not one of the other starts",
    J(rr(Ry)) === J(Y) && J(Ry.spread) === J({ page: 50, aim: 30, gpage: 50, gaim: 104, rpage: 50, raim: 74 }) && Ry.total.aim.down === 242 && Ry.total.raim.down === 384 && Ry.per["aim-beam"].early === 52 && Ry.per["page-beam"].medianS === 93.5 && Ry.per["page-beam"].medianFired === 163.5 && Ry.per["page-beam"].landed === 256 && Ry.per["page-beam"].shot === 7 && Ry.per["page-beam"].lostBy.collided === 128 && J(T.report(W())) === J(Ry.per) && R({}, { "aim-beam": { early: 200 } }).per["aim-beam"].early === 200 &&
    J(rr(Rn)) === J(["NOT SHOWN (beam: 30 -> 41)", "NOT SHOWN (jets that had fired: 20 -> 51 of 256)", "NOT SHOWN (lead: 30 -> 42)", Y[3], "NOT SHOWN (stern: 80 -> 67; head-on: 60 -> 73; mixed: 66 -> 79)", Y[5], Y[6], "NOT SHOWN (stern: 11 survive)", "NOT SHOWN (beam: 30 -> 41)"]) && Rn.spread.aim === 38 &&
    Rs.r3 === "NOT SHOWN (lead: 30 -> 42; bank: 30 -> 42)" && Rs.r6 === "NOT SHOWN (most less fewest: 50 -> 39)" && Rs.r8 === "NOT SHOWN (stern: 11 down; beam: 30 -> 41)" && Rs.r9 === "NOT SHOWN (385 down in all)" && Rs.r5 === Y[4] && Rt.r7 === "NOT SHOWN (236 -> 276 of 512)" && Rt.r3 === "NOT SHOWN (bank: 30 -> 42)" && Rt.r5 === "NOT SHOWN (head-on: 60 -> 80)" && Ru.r4 === "NOT SHOWN (127 down in all)" &&
    Rv.r1 === "NOT SHOWN (beam: 30 -> 18)" && Rv.r8 === "NOT SHOWN (beam: 30 -> 18)" && Rw.r6 === Y[5] && Rw.spread.aim === 38 &&
    Rb.r1 === Y[0] && Rb.r5 === Y[4] && Rp.r1 === "NOT SHOWN (beam: 60 -> 42)" && Rp.r6 === "NOT SHOWN (most less fewest: 20 -> 30)", J([Ry, Rn, Rs, Rt, Ru, Rv, Rw].map(rr)));
const Rm = R({}, { "gaim-stern": { rammed: 1 } });
ok("!! a rammed bomber is neither down nor a survivor: one from behind leaves GAIM 11 survivors there", Rm.r8 === "NOT SHOWN (stern: 11 survive)" && Rm.total.gaim.down === 230 && Rm.total.gaim.rammed === 1);
const fell = (a) => rr(R({}, { [a]: { fell: 8 } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), Rx = T.reading(W().slice(0, -1));
ok("a fallen arm VOIDs what reads it and nothing else: PAGE's beam 1, 2, 3, 5, 6 and 7, its others 5, 6 and 7, AIM's those of its own and 4, LEAD and BANK 3, the GPU Brain's 8, the rule's 9; seven fallen VOID nothing; a missing fight VOIDs everything",
    J(["page-beam", "page-stern", "aim-beam", "aim-mixed", "lead-beam", "bank-beam", "gpage-stern", "gaim-beam", "rpage-mixed", "raim-head-on"].map(fell)) === J(["123567", "567", "124567", "4567", "3", "3", "8", "8", "9", "9"]) && R({}, { "page-beam": { fell: 7 } }).unflyable.length === 0 && !Rx.valid && rr(Rx).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberJetsBeam.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
