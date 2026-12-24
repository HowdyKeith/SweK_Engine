// WebGLEngine/tools/ship/bomberPageFights-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberPageFights.mjs (docs/BOMBER-PAGE-FIGHTS.md). Run: node tools/ship/bomberPageFights-selfcheck.mjs (~6 s in four threads; seed 15 only, no seed of the round).
// That bomber.html flies these gunners is held by its own gate, tools/ship/bomberPage-selfcheck.mjs; the row on the page here holds the numbers this round's setups were taken from.
// SABOTAGED 2026-12-23, before any fight of the round, each restored after:
//   P1 FLY4G with three trainers                       -> 2 red (the arms row, seed 15)
//   P2 GPU2R behind the green sight                    -> 2 red (the arms row, seed 15)
//   P3 the jets seen at 450 m only                     -> 2 red (the arms row, seed 15)
//   P4 the lead not asked for                          -> 1 red (seed 15)
//   P5 the reach never passed                          -> 1 red (seed 15)
//   P6 the green numbers in every setup                -> 1 red (seed 15)
//   P7 FLYNET in GPUNET's place                        -> 1 red (seed 15)
//   P8 the GPU Brain's trainers flown by the fruit fly -> 1 red (seed 15)
//   P9 the GPU Brain's beam starters on the trim       -> 1 red (seed 15)
//   P10 the trainers not kept apart                    -> 1 red (seed 15)
//   P11 the jets not wrapped                           -> 1 red (seed 15)
//   P12 trainers for 300 s                             -> 2 red (the arms row, seed 15)
//   P13 fair with 11 each way                          -> 3 red (the arms row, the readings, the rammed row)
//   P14 fair up to 385 in all                          -> 2 red (the arms row, the readings)
//   P15 fair from 127 in all                           -> 2 red (the arms row, the readings)
//   P16 reading 1 on BRAING                            -> 2 red (the readings, the fallen row)
//   P17 reading 5 with 19 closer                       -> 1 red (the readings)
//   P18 reading 5 for more bombers down, not for nearer to even -> 1 red (the readings)
//   P19 reading 5 not voided by FLY3G's fallen arm     -> 1 red (the fallen row)
//   P20 rammed bombers counted as survivors            -> 1 red (the rammed row)
//   P21 unflyable from 7 fallen                        -> 2 red (the arms row, the fallen row)
//   P22 a missing fight not noticed                    -> 1 red (the fallen row)
//   P23 a used seed                                    -> 1 red (the arms row)
//   P24 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   P25 the page's jets seen at 800 m                  -> 1 red (the page row)
//   P26 the page's lead not carried on                 -> 1 red (the page row)
//   A control copy with nothing broken stayed green.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./bomberPageFights.mjs";
import * as HG from "./bomberJetHeadonGuns.mjs";
import * as GB from "./bomberGpuBeam.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import * as MG from "../../brain/seatGunnerMlp.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
const FLY = PF.pilotFor(W32("pilotDogfightWeightsDefault.json")), GPU = MF.pilotFor(W32("pilotDogfightMlpWeightsDefault.json")), GPUNET = { module: MG, weights: W32("bomberSeatGunnerMlpWeights.json") };
const GREEN = { delay: 0.6, sigma: 0.06, observe: { window: 0.5, sigmaRange: 0.02 }, fullLead: true }, REGULAR = { delay: 0.4, sigma: 0.03, observe: { window: 0.6, sigmaRange: 0.01 }, fullLead: true };
const ends = (f) => J([f.bomber, f.fighters, f.hits, f.fired, f.tick]), of = (a) => { const t = BF.tally(a); return J([a.crafts[0].status, a.crafts.slice(1).map((c) => c.status), t.hitsOnBomber, t.bomber.seatRounds, a.i]); };
// the fights built by hand, not through the tool, the sights' numbers written out; the trainers' reach is handGunner's own 450 m
const jets = (k) => { const b = BF.build(15, k, { fighterClass: "jet", fighters: 2, gunners: { ...GREEN, maxRange: 900 }, network: GPUNET, seconds: 300 }); JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind)); return of(A.runArena(b.arena)); };
const trainers = (k, pilot, fighters, gunners, network) => { const b = BF.build(15, k, { fighters, gunners, network, seconds: 240, pilot }); b.arena.crafts.slice(1).forEach((c, i) => { c.guide = pilot === GPU && b.scenario.fighters[i].kind === "beam" ? GB.PLAIN_GUIDE : GB.PAGE_GUIDE; }); KA.wrapTrainers(b.arena); return of(A.runArena(b.arena)); };
const HAND = { jetg: jets, braing: (k) => trainers(k, GPU, 3, GREEN, GPUNET), fly3g: (k) => trainers(k, FLY, 3, GREEN, GPUNET), fly4g: (k) => trainers(k, FLY, 4, GREEN, GPUNET), gpu2r: (k) => trainers(k, GPU, 2, REGULAR, null) };
// every fight is its own, so four threads share them; each thread is held until its results are in, then ended
const JOBS = T.ARMS.flatMap((a) => [["fly", a], ["hand", a]]), THREADS = 4, FLYJOB = { fly: (a) => T.flyArm(15, a), hand: (a) => HAND[T.ARM_SPECS[a].setup](T.ARM_SPECS[a].kind) };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => ((i >> 1) % THREADS === workerData ? [[`${f} ${a}`, FLYJOB[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const flat = (s) => s.replace(/\s+/g, " "), page = noComments(fs.readFileSync(path.join(ENG, "bomber.html"), "utf8")), N = flat(fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-PAGE-FIGHTS.md"), "utf8"));
ok("!! seeds 10801-10928, above every earlier bomber round's; the five setups x four starts, as registered; jets 300 s and trainers 240, reach 450 or 900 m; the shares are the seeds, each once; unflyable from 8 fallen, 12 each way and 128 to 384 in all",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 10801 + i)) && Math.max(...HG.SEEDS) < T.SEEDS[0] && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.ARMS.length === 20 && T.ARMS.every((a) => `${T.ARM_SPECS[a].setup}-${T.ARM_SPECS[a].kind}` === a) && T.JET_SECONDS === 300 && T.TRAINER_SECONDS === 240 && T.NEAR === 450 && T.FAR === 900 &&
    J(Object.entries(T.SETUPS).map(([k, s]) => [k, s.by, s.fighters, s.gunners, s.hand, s.reach].join(" "))) === J(["jetg jet 2 green gpunet 900", "braing gpu 3 green gpunet 450", "fly3g fly 3 green gpunet 450", "fly4g fly 4 green gpunet 450", "gpu2r gpu 2 regular rule 450"]) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.UNFLYABLE_AT === 8 && T.LEAST === 12 && J(T.TOTAL) === J([128, 384]) && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-page-fights.json");
ok("the registration says the same", /Fresh seeds 10801-10928 \(128\)\. 20 arms, 2560 fights/.test(N) && /at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all/.test(N) && /FLY4G's bombers down are at least 20 closer to 256 of 512 than FLY3G's/.test(N) &&
    ["\\*\\*JETG\\*\\* \\| 2 jets \\| `green`, GPUNET \\| 900 m", "\\*\\*BRAING\\*\\* \\| 3 GPU Brain trainers \\| `green`, GPUNET \\| 450 m", "\\*\\*FLY3G\\*\\* \\| 3 fruit fly trainers \\| `green`, GPUNET \\| 450 m", "\\*\\*FLY4G\\*\\* \\| 4 fruit fly trainers \\| `green`, GPUNET \\| 450 m", "\\*\\*GPU2R\\*\\* \\| 2 GPU Brain trainers \\| `regular`, the rule \\| 450 m"].every((q) => new RegExp(q).test(N)) &&
    ["JETG", "BRAING", "FLY3G", "FLY4G", "GPU2R"].every((s) => N.includes(`if ${s} is fair.`)));
ok("!! these are the page's fights: its gunners carry the lead on, and see jets, and only jets, out to 900 m (JETG was the page's until later on 2026-12-23, when its gunners began to watch jets for 1.5 s: docs/BOMBER-JETS-BEHIND.md's GWATCH); either trained hand brings the green sight, and three GPU Brain trainers where the rule has two; two jets and three trainers otherwise; jets 300 s and trainers 240",
    /const JET_REACH = 900;/.test(page) && /return g \? \{ \.\.\.g, fullLead: true, \.\.\.\(fc === "jet" \? \{ maxRange: JET_REACH, \.\.\.\(g\.observe \? \{ observe: \{ \.\.\.g\.observe, window: JET_WATCH \} \} : \{\}\) \} : \{\}\) \} : gunners;/.test(page) && /const JET_WATCH = 1\.5;/.test(page) && /gunners: sightOf\(gunners, fc\), fighterClass: fc/.test(page) && /const GREEN_HANDS = new Set\(\["flybomber", "mlpbomber", "fly", "mlp"\]\);/.test(page) &&
    /const CLASS_FIGHTERS = Object\.freeze\(\{ jet: 2, trainer: 3 \}\);/.test(page) && /id === "gpuDogfight" && !GREEN_HANDS\.has\(el\("hand"\)\.value\) \? 2 : CLASS_FIGHTERS\[fc\]/.test(page) && /const JET_SECONDS = 300;/.test(page) && /const TRAINER_SECONDS = 240;/.test(page) && /if \(fc === "jet"\) JL\.wrapPage\(arena,/.test(page));
const all = T.ARMS.map((a) => got("fly", a));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every setup from every start is the page's fight built by hand, the sights' numbers written out; two jets start mixed as one from behind and one from the beam; the ends, the hits landed and the rounds fired as written",
    T.ARMS.every((a) => ends(got("fly", a)) === got("hand", a)) && J(T.armArena(15, "jetg-mixed").scenario.fighters.map((q) => q.kind)) === J(["stern", "beam"]) && T.ARMS.every((a) => { const b = T.armArena(15, a), jet = T.ARM_SPECS[a].by === "jet"; return b.fighterClass === (jet ? "jet" : "trainer") && b.arena.seconds === (jet ? 300 : 240) && b.gunners.maxRange === (jet ? 900 : 450); }) &&
    J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`)) === J("jetg-beam:d:da:60:28:3303:3574 jetg-stern:a:dd:35:40:1184:645 jetg-head-on:a:da:54:31:1657:9000 jetg-mixed:d:da:60:26:2982:3566 braing-beam:a:ddd:0:60:1968:834 braing-stern:d:daa:60:28:891:709 braing-head-on:d:aaa:60:35:1921:4651 braing-mixed:d:add:60:54:1601:688 fly3g-beam:a:ddd:18:60:2450:1084 fly3g-stern:d:dad:60:59:2425:2007 fly3g-head-on:d:dad:60:55:3017:4227 fly3g-mixed:a:ddd:0:60:2074:843 fly4g-beam:d:ddda:60:71:2479:1159 fly4g-stern:d:dadd:60:79:2429:2007 fly4g-head-on:d:daaa:60:57:3054:2484 fly4g-mixed:a:dddd:0:81:2267:906 gpu2r-beam:a:dd:42:40:402:1133 gpu2r-stern:d:aa:60:1:79:709 gpu2r-head-on:d:aa:60:19:138:4651 gpu2r-mixed:d:aa:60:24:288:1036".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell }
const D0 = { jetg: [84, 88, 96, 116], braing: [32, 32, 32, 32], fly3g: [12, 36, 40, 40], fly4g: [80, 84, 100, 100], gpu2r: [36, 116, 100, 100] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[T.KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 20, fighters: [i < 7 ? "destroyed" : "airborne", "collided"], hits: 0, landed: 2, fired: 100 + i, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5, r.r6], R = (...a) => T.reading(W(...a)), Y = ["THE GPU BRAIN'S GUNNERS SUIT THE JETS", "THEY SUIT THREE GPU BRAIN TRAINERS", "THEY SUIT THREE FRUIT FLY TRAINERS", "THEY SUIT FOUR FRUIT FLY TRAINERS", "FOUR IS THE EVENER NUMBER AGAINST THEM", "TWO GPU BRAIN TRAINERS SUIT THE RULE"];
const Ry = R(), Rn = R({ jetg: [84, 88, 97, 116], braing: [11, 60, 60, 60], fly3g: [32, 32, 32, 31], fly4g: [117, 83, 83, 83], gpu2r: [36, 117, 100, 100] }), Rs = R({ jetg: [11, 117, 60, 60], fly3g: [64, 64, 64, 64], fly4g: [95, 95, 95, 95] }), Ru = R({ fly3g: [32, 32, 32, 32], fly4g: [37, 37, 37, 37] });
ok("the readings: 12 down and 12 surviving, 128 and 384 in all, and 20 closer to even name all six; one short of each says what fails and by how much, two failures both; four closer to even is asked whichever side of it they are, and three closer is not it",
    J(rr(Ry)) === J(Y) && Ry.total.jetg.down === 384 && Ry.total.fly4g.down === 364 && Ry.per["jetg-beam"].medianS === 93.5 && Ry.per["jetg-beam"].medianFired === 163.5 && Ry.per["jetg-beam"].landed === 256 && Ry.per["jetg-beam"].shot === 7 && Ry.per["jetg-beam"].lostBy.collided === 128 && J(T.report(W())) === J(Ry.per) &&
    J(rr(Rn)) === J(["NOT SHOWN (385 down in all)", "NOT SHOWN (beam: 11 down)", "NOT SHOWN (127 down in all)", "NOT SHOWN (beam: 11 survive)", "NOT SHOWN (three 127, four 366 of 512)", "NOT SHOWN (stern: 11 survive)"]) &&
    Rs.r1 === "NOT SHOWN (beam: 11 down; stern: 11 survive)" && Rs.r3 === Y[2] && Rs.r4 === Y[3] && Rs.r5 === "NOT SHOWN (three 256, four 380 of 512)" && Ru.r5 === Y[4], J([Ry, Rn, Rs, Ru].map(rr)));
const Rm = R({}, { "gpu2r-stern": { rammed: 1 } });
ok("!! a rammed bomber is neither down nor a survivor: one from behind leaves GPU2R 11 survivors there", Rm.r6 === "NOT SHOWN (stern: 11 survive)" && Rm.total.gpu2r.down === 352 && Rm.total.gpu2r.rammed === 1);
const fell = (a) => rr(R({}, { [a]: { fell: 8 } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), Rv = T.reading(W().slice(0, -1));
ok("a fallen arm VOIDs what reads it: JETG 1, BRAING 2, FLY3G 3 and 5, FLY4G 4 and 5, GPU2R 6; seven fallen VOID nothing; a missing fight VOIDs everything", J(["jetg-beam", "braing-mixed", "fly3g-stern", "fly4g-beam", "gpu2r-beam"].map(fell)) === J(["1", "2", "35", "45", "6"]) &&
    R({}, { "fly3g-beam": { fell: 7 } }).unflyable.length === 0 && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberPageFights.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
