// WebGLEngine/tools/ship/bomberJetsBehind-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberJetsBehind.mjs (docs/BOMBER-JETS-BEHIND.md). Run: node tools/ship/bomberJetsBehind-selfcheck.mjs (~8 s in four threads; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-23, before any fight of the round, each restored after:
//   Q1 the long watch 1.0 s                            -> 3 red (the arms row, the watching row, seed 15)
//   Q2 WATCH watching as now                           -> 3 red (the arms row, the watching row, seed 15)
//   Q3 the watching never passed                       -> 2 red (the watching row, seed 15)
//   Q4 the sight's range error lost with it            -> 1 red (seed 15)
//   Q5 RWATCH behind the green sight                   -> 3 red (the arms row, the watching row, seed 15)
//   Q6 FLYNET in GPUNET's place                        -> 1 red (seed 15)
//   Q7 the lead not asked for                          -> 2 red (the watching row, seed 15)
//   Q8 a reach of 450 m                                -> 3 red (the arms row, the watching row, seed 15)
//   Q9 three jets                                      -> 2 red (the arms row, seed 15)
//   Q10 the jets not wrapped                           -> 1 red (seed 15)
//   Q11 reading 1 with 11 fewer                        -> 1 red (the readings)
//   Q12 reading 2 with 11 fewer                        -> 1 red (the readings)
//   Q13 reading 3 one way only                         -> 1 red (the readings)
//   Q14 reading 3 with 13                              -> 1 red (the readings)
//   Q15 reading 5 with 11 closer                       -> 1 red (the readings)
//   Q16 readings 6 and 7 not asking for the gain       -> 1 red (the readings)
//   Q17 readings 6 and 7 not asking for fair           -> 2 red (the readings, the rammed row)
//   Q18 reading 7 on the GPU Brain's gunners           -> 2 red (the readings, the fallen row)
//   Q19 reading 8 with 25 fewer                        -> 1 red (the readings)
//   Q20 reading 8 not voided by PAGE's fallen arm      -> 1 red (the fallen row)
//   Q21 fair with 11 each way                          -> 3 red (the arms row, the readings, the rammed row)
//   Q22 fair up to 385 in all                          -> 2 red (the arms row, the readings)
//   Q23 rammed bombers counted as survivors            -> 1 red (the rammed row)
//   Q24 a missing fight not noticed                    -> 1 red (the fallen row)
//   Q25 a used seed                                    -> 1 red (the arms row)
//   Q26 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   A control copy with nothing broken stayed green.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./bomberJetsBehind.mjs";
import * as HG from "./bomberJetHeadonGuns.mjs";
import * as PG from "./bomberPageFights.mjs";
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
// watching as they do now: the rounds that flew those gunners, through their own tools; watching for 1.5 s: built by hand, the sights' numbers written out
const long = (k, gunners, network) => { const b = BF.build(15, k, { fighterClass: "jet", fighters: 2, gunners, network, seconds: 300 }); JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind)); return of(A.runArena(b.arena)); };
const HAND = { page: (k) => ends(HG.flyArm(15, `both-${k}`)), gpage: (k) => ends(PG.flyArm(15, `jetg-${k}`)), rpage: (k) => ends(HG.flyArm(15, `ruleboth-${k}`)), watch: (k) => long(k, GREEN, FLYNET), gwatch: (k) => long(k, GREEN, GPUNET), rwatch: (k) => long(k, REGULAR, null) };
// every fight is its own, so four threads share them; each thread is held until its results are in, then ended
const JOBS = T.ARMS.flatMap((a) => [["fly", a], ["hand", a]]), THREADS = 4, FLYJOB = { fly: (a) => T.flyArm(15, a), hand: (a) => HAND[T.ARM_SPECS[a].setup](T.ARM_SPECS[a].kind) };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => ((i >> 1) % THREADS === workerData ? [[`${f} ${a}`, FLYJOB[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const flat = (s) => s.replace(/\s+/g, " "), N = flat(fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-JETS-BEHIND.md"), "utf8"));
ok("!! seeds 11001-11128, above every earlier bomber round's; the six setups x four starts, as registered; two jets, 300 s, a 900 m reach; the shares are the seeds, each once; unflyable from 8 fallen, 12 each way and 128 to 384 in all",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 11001 + i)) && Math.max(...PG.SEEDS, ...HG.SEEDS) < T.SEEDS[0] && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.ARMS.length === 24 && T.ARMS.every((a) => `${T.ARM_SPECS[a].setup}-${T.ARM_SPECS[a].kind}` === a) && T.JET_SECONDS === 300 && T.FIGHTERS === 2 && T.REACH === 900 && T.LONG === 1.5 &&
    J(Object.entries(T.SETUPS).map(([k, s]) => [k, s.gunners, s.hand, s.window].join(" "))) === J(["page green flynet 0.5", "watch green flynet 1.5", "gpage green gpunet 0.5", "gwatch green gpunet 1.5", "rpage regular rule 0.6", "rwatch regular rule 1.5"]) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.UNFLYABLE_AT === 8 && T.LEAST === 12 && J(T.TOTAL) === J([128, 384]) && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-jets-behind.json");
ok("the registration says the same", /Fresh seeds 11001-11128 \(128\)\. 24 arms, 3072 fights/.test(N) && /at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all/.test(N) && /if, from behind, WATCH loses at least 12 fewer of 128 bombers than PAGE/.test(N) && /if, head-on, WATCH loses at least 12 fewer of 128 bombers than PAGE/.test(N) &&
    /if, from the beam, WATCH downs within 12 of 128 bombers of PAGE/.test(N) && /if WATCH is fair\./.test(N) && /the most bombers down from any start less the fewest is at least 12 smaller for WATCH than for PAGE/.test(N) && /if GWATCH is fair and, from behind, loses at least 12 fewer of 128 bombers than GPAGE/.test(N) && /if RWATCH is fair and, from behind, loses at least 12 fewer of 128 bombers than RPAGE/.test(N) &&
    /if WATCH downs at least 26 fewer of 512 bombers than PAGE/.test(N) && ["PAGE\\*\\* \\| `green`, FLYNET \\| 0\\.5", "WATCH\\*\\* \\| `green`, FLYNET \\| 1\\.5", "GPAGE\\*\\* \\| `green`, GPUNET \\| 0\\.5", "GWATCH\\*\\* \\| `green`, GPUNET \\| 1\\.5", "RPAGE\\*\\* \\| `regular`, the rule \\| 0\\.6", "RWATCH\\*\\* \\| `regular`, the rule \\| 1\\.5"].every((q) => new RegExp(`\\| \\*\\*${q} s \\|`).test(N)));
ok("!! watching as they do now is what the engine's two sights do: 0.5 s behind green and 0.6 behind regular; the long watch changes that one number and nothing else",
    BF.GUNNERS.green.observe.window === 0.5 && BF.GUNNERS.regular.observe.window === 0.6 && [["page", "watch"], ["gpage", "gwatch"], ["rpage", "rwatch"]].every(([a, b]) => { const p = T.armArena(15, `${a}-stern`), q = T.armArena(15, `${b}-stern`); return J({ ...p.gunners, observe: { ...p.gunners.observe, window: 1.5 } }) === J(q.gunners) && p.network === q.network && p.gunners.fullLead === true && p.gunners.maxRange === 900; }));
const all = T.ARMS.map((a) => got("fly", a));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): watching as they do now, the gunners fly the head-on guns round's BOTH and RULEBOTH and the page-fights round's JETG; watching longer, the fights built by hand, the sights' numbers written out; two jets start mixed as one from behind and one from the beam; the ends, the hits landed and the rounds fired as written",
    T.ARMS.every((a) => ends(got("fly", a)) === got("hand", a)) && J(T.armArena(15, "watch-mixed").scenario.fighters.map((q) => q.kind)) === J(["stern", "beam"]) && T.ARMS.every((a) => { const b = T.armArena(15, a); return b.fighterClass === "jet" && b.arena.seconds === 300; }) &&
    J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`)) === J("page-beam:a:dd:28:40:2719:3642 page-stern:a:dd:57:40:1992:5182 page-head-on:a:da:55:36:1657:9000 page-mixed:d:aa:60:19:3095:3566 watch-beam:a:dd:28:40:2334:3589 watch-stern:a:dd:35:40:949:575 watch-head-on:d:da:60:22:1321:5670 watch-mixed:d:da:60:33:2492:3566 gpage-beam:d:da:60:28:3303:3574 gpage-stern:a:dd:35:40:1184:645 gpage-head-on:a:da:54:31:1657:9000 gpage-mixed:d:da:60:26:2982:3566 gwatch-beam:a:dd:20:40:2270:3565 gwatch-stern:a:dd:35:41:850:542 gwatch-head-on:d:aa:60:20:1647:5670 gwatch-mixed:d:da:60:29:2782:3566 rpage-beam:d:da:60:32:314:3574 rpage-stern:a:dd:35:40:368:654 rpage-head-on:a:da:54:29:233:9000 rpage-mixed:d:da:60:23:170:3566 rwatch-beam:a:dd:57:40:591:3627 rwatch-stern:a:dd:34:40:268:541 rwatch-head-on:a:dd:55:41:251:5696 rwatch-mixed:d:aa:60:26:475:3566".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell }
const D0 = { page: [30, 90, 80, 68], watch: [42, 78, 68, 54], gpage: [40, 88, 90, 60], gwatch: [12, 76, 116, 60], rpage: [40, 88, 90, 60], rwatch: [96, 76, 96, 116] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[T.KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 20, fighters: [i < 7 ? "destroyed" : "airborne", "collided"], hits: 0, landed: 2, fired: 100 + i, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5, r.r6, r.r7, r.r8], R = (...a) => T.reading(W(...a)), Y = ["WATCHING LONGER OPENS THE ATTACK FROM BEHIND", "HEAD-ON GAINS TOO", "THE BEAM STAYS AS IT WAS", "THE FIGHT STAYS FAIR", "THE FOUR STARTS ARE MORE ALIKE", "THE GPU BRAIN'S GUNNERS GAIN TOO", "THE RULE'S GUNNERS GAIN TOO", "THE PRICE: THE JETS LOSE GROUND IN ALL"];
const Ry = R(), Rn = R({ watch: [43, 79, 69, 52], gwatch: [11, 76, 60, 60], rwatch: [96, 77, 96, 116] }), Ra = R({ watch: [18, 67, 67, 60], gwatch: [12, 77, 116, 60] }), Rb = R({ watch: [30, 78, 68, 66] }), Rf = R({ watch: [32, 32, 32, 31], rwatch: [96, 76, 97, 116] }), Rs = R({ watch: [17, 90, 80, 68] });
ok("the readings: 12 fewer from behind and head-on, 12 either way from the beam, 12 down and 12 surviving, 128 and 384 in all, starts 12 closer together and 26 fewer in all name all eight; one short of each says what fails and by how much; fair without the gain and the gain without fair are neither of them it",
    J(rr(Ry)) === J(Y) && Ry.total.page.down === 268 && Ry.total.watch.down === 242 && Ry.total.rwatch.down === 384 && J(Ry.spread) === J({ page: 60, watch: 36, gpage: 50, gwatch: 104, rpage: 50, rwatch: 40 }) && Ry.per["page-beam"].medianS === 93.5 && Ry.per["page-beam"].medianFired === 163.5 && Ry.per["page-beam"].landed === 256 && Ry.per["page-beam"].shot === 7 && Ry.per["page-beam"].lostBy.collided === 128 && J(T.report(W())) === J(Ry.per) &&
    J(rr(Rn)) === J(["NOT SHOWN (stern: 90 -> 79)", "NOT SHOWN (head-on: 80 -> 69)", "NOT SHOWN (beam: 30 -> 43)", Y[3], Y[4], "NOT SHOWN (beam: 11 down)", "NOT SHOWN (385 down in all; stern: 88 -> 77)", "NOT SHOWN (268 -> 243 of 512)"]) &&
    Ra.r3 === Y[2] && Ra.r5 === "NOT SHOWN (most less fewest: 60 -> 49)" && Ra.r6 === "NOT SHOWN (stern: 88 -> 77)" && Rb.r5 === Y[4] && Rb.spread.watch === 48 && Rf.r4 === "NOT SHOWN (127 down in all)" && Rf.r7 === "NOT SHOWN (385 down in all)" && Rs.r3 === "NOT SHOWN (beam: 30 -> 17)" && Rs.r1 === "NOT SHOWN (stern: 90 -> 90)", J([Ry, Rn, Ra, Rb, Rf, Rs].map(rr)));
const Rm = R({}, { "gwatch-head-on": { rammed: 1 } });
ok("!! a rammed bomber is neither down nor a survivor: one head-on leaves GWATCH 11 survivors there", Rm.r6 === "NOT SHOWN (head-on: 11 survive)" && Rm.total.gwatch.down === 264 && Rm.total.gwatch.rammed === 1);
const fell = (a) => rr(R({}, { [a]: { fell: 8 } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), Rv = T.reading(W().slice(0, -1));
ok("a fallen arm VOIDs what reads it: PAGE 1, 2, 3, 5 and 8, WATCH those and 4, GPAGE and GWATCH 6, RPAGE and RWATCH 7; seven fallen VOID nothing; a missing fight VOIDs everything", J(["page-beam", "watch-mixed", "gpage-stern", "gwatch-beam", "rpage-mixed", "rwatch-beam"].map(fell)) === J(["12358", "123458", "6", "6", "7", "7"]) &&
    R({}, { "page-beam": { fell: 7 } }).unflyable.length === 0 && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberJetsBehind.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
