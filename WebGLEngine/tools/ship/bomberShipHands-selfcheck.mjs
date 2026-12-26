// WebGLEngine/tools/ship/bomberShipHands-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberShipHands.mjs (docs/BOMBER-SHIP-HANDS.md). Run: node tools/ship/bomberShipHands-selfcheck.mjs (~11 s in four threads; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-23, before any fight of the round, each restored after:
//   L1 FFLY3 behind the regular sight                  -> 2 red (the arms row, seed 15)
//   L2 the sight never passed                          -> 1 red (seed 15)
//   L3 the hand never passed                           -> 1 red (seed 15)
//   L4 the fruit fly's hand for both                   -> 1 red (seed 15)
//   L5 the hand trained for this bomber                -> 2 red (the page row, seed 15)
//   L6 every trainer pilot the fruit fly               -> 1 red (seed 15)
//   L7 the GPU Brain trained to fly, not to fight      -> 1 red (seed 15)
//   L8 the number never passed                         -> 1 red (seed 15)
//   L9 the gunners' lead as it was                     -> 1 red (seed 15)
//   L10 the GPU Brain's beam starter on the trim       -> 1 red (seed 15)
//   L11 no trim                                        -> 1 red (seed 15)
//   L12 the trainers not kept apart                    -> 1 red (seed 15)
//   L13 the jets' aim as the engine has it             -> 1 red (seed 15)
//   L14 the jets' line-up left out                     -> 1 red (seed 15)
//   L15 jets met from 450 m                            -> 1 red (seed 15)
//   L16 jets watched as before                         -> 1 red (seed 15)
//   L17 90 s for trainers                              -> 2 red (the arms row, seed 15)
//   L18 90 s for jets                                  -> 1 red (seed 15)
//   L19 hopeless to 25                                 -> 2 red (the arms row, the readings)
//   L20 reading 1 on the fruit fly's hand only         -> 1 red (the readings)
//   L21 reading 1 on either                            -> 1 red (the readings)
//   L22 reading 2 on the GPU Brain's hand              -> 2 red (the readings, the fallen row)
//   L23 reading 3 asking for not fair only             -> 1 red (the readings)
//   L24 reading 3 at 128                               -> 1 red (the readings)
//   L25 reading 4 on three                             -> 2 red (the readings, the fallen row)
//   L26 readings 5 and 6 on one hand                   -> 2 red (the readings, the fallen row)
//   L27 reading 7 on the fruit fly's hand only         -> 1 red (the readings)
//   L28 reading 7 not voided by GJET2's fallen arm     -> 1 red (the fallen row)
//   L29 fair with 11 each way                          -> 3 red (the arms row, the readings, the rammed row)
//   L30 fair to 385 in all                             -> 2 red (the arms row, the readings)
//   L31 rammed bombers counted as survivors            -> 1 red (the rammed row)
//   L32 a missing fight not noticed                    -> 1 red (the fallen row)
//   L33 a used seed                                    -> 1 red (the arms row)
//   L34 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   L35 the page's fruit fly hand on another file      -> 1 red (the page row)
//   L36 the page's GPU Brain hand on another file      -> 1 red (the page row)
//   L37 the page's jets met from 800 m                 -> 1 red (the page row)
//   L38 the page's trainers not kept apart             -> 1 red (the page row)
//   A control copy with nothing broken stayed green. None went 0 red.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./bomberShipHands.mjs";
import * as AP from "./bomberApartPilots.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as MG from "../../brain/seatGunnerMlp.mjs";
import { GUIDE } from "../../brain/dogfightTask.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["beam", "stern", "head-on", "mixed"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
// the fights built by hand, not through the tool: the pilots and the hands from their files, the sights' numbers and the jets' written out
const FLY = PF.pilotFor(W32("pilotDogfightWeightsDefault.json")), BRAIN = MF.pilotFor(W32("pilotDogfightMlpWeightsDefault.json")), F = { module: SG, weights: W32("seatGunnerWeightsDefault.json") }, G = { module: MG, weights: W32("seatGunnerMlpWeightsDefault.json") };
const REGULAR = { delay: 0.4, sigma: 0.03, observe: { window: 0.6, sigmaRange: 0.01 }, fullLead: true }, GREEN = { delay: 0.6, sigma: 0.06, observe: { window: 0.5, sigmaRange: 0.02 }, fullLead: true }, FAR = { ...GREEN, observe: { window: 1.5, sigmaRange: 0.02 }, maxRange: 900 }, TRIM = { ...GUIDE, alphaTrim: true };
const of = (a) => { A.runArena(a); const t = BF.tally(a); return J([a.crafts[0].status, a.crafts.slice(1).map((c) => c.status), t.hitsOnBomber, t.bomber.hitsDealt, t.bomber.seatRounds, a.i]); }, ends = (f) => J([f.bomber, f.fighters, f.hits, f.landed, f.fired, f.tick]);
const trainers = (k, network, gunners, pilot, fighters) => { const b = BF.build(15, k, { fighters, gunners, network, seconds: 240, pilot }); b.arena.crafts.slice(1).forEach((c, i) => { c.guide = pilot === BRAIN && b.scenario.fighters[i].kind === "beam" ? GUIDE : TRIM; }); KA.wrapTrainers(b.arena); return of(b.arena); };
const jets = (k, network) => { const b = BF.build(15, k, { fighterClass: "jet", fighters: 2, gunners: FAR, network, seconds: 300 }); b.arena.crafts.slice(1).forEach((c) => { c.guide = { ...c.guide, leadTime: 2, alphaTrimBank: true }; }); JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind)); return of(b.arena); };
const HAND = { fpage: (k) => trainers(k, F, REGULAR, FLY, 3), ffly3: (k) => trainers(k, F, GREEN, FLY, 3), fbrain3: (k) => trainers(k, F, GREEN, BRAIN, 3), fjet2: (k) => jets(k, F), gpage: (k) => trainers(k, G, REGULAR, FLY, 3), gfly3: (k) => trainers(k, G, GREEN, FLY, 3), gfly4: (k) => trainers(k, G, GREEN, FLY, 4), gbrain3: (k) => trainers(k, G, GREEN, BRAIN, 3), gjet2: (k) => jets(k, G) };
// every fight is its own, so four threads share them; each thread is held until its results are in, then ended
const JOBS = T.ARMS.flatMap((a) => [["fly", a], ["hand", a]]), THREADS = 4, FLYJOB = { fly: (a) => T.flyArm(15, a), hand: (a) => HAND[T.ARM_SPECS[a].setup](T.ARM_SPECS[a].kind) };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => (i % THREADS === workerData ? [[`${f} ${a}`, FLYJOB[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const page = noComments(fs.readFileSync(path.join(ENG, "bomber.html"), "utf8")), N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-SHIP-HANDS.md"), "utf8").replace(/\s+/g, " ");
ok("!! seeds 12301-12428, above every earlier bomber round's; the nine setups x four starts, as registered; trainers 240 s; the shares are the seeds, each once; unflyable from 8 fallen, 12 each way and 128 to 384 in all, hopeless to 24",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 12301 + i)) && Math.max(...AP.SEEDS) < T.SEEDS[0] && T.ARMS.length === 36 && J(T.ARMS) === J(Object.keys(T.SETUPS).flatMap((s) => KINDS.map((k) => `${s}-${k}`))) &&
    J(Object.entries(T.SETUPS).map(([k, s]) => [k, s.hand, s.sight, s.fighter, s.number].join(" "))) === J(["fpage shipfly regular fly 3", "ffly3 shipfly green fly 3", "fbrain3 shipfly green brain 3", "fjet2 shipfly green jet 2", "gpage shipgpu regular fly 3", "gfly3 shipgpu green fly 3", "gfly4 shipgpu green fly 4", "gbrain3 shipgpu green brain 3", "gjet2 shipgpu green jet 2"]) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.TRAINER_SECONDS === 240 && T.UNFLYABLE_AT === 8 && T.LEAST === 12 && J(T.TOTAL) === J([128, 384]) && T.HOPELESS === 24 && path.basename(T.OUT) === "bomber-ship-hands.json");
ok("the registration says the same", /Fresh seeds 12301-12428 \(128\)\. 36 arms, 4608 fights/.test(N) && /at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all/.test(N) && /if FPAGE and GPAGE each down at most 24 of 512/.test(N) && /if FFLY3 is fair\./.test(N) && /if GFLY3 downs fewer than 128 of 512/.test(N) && /if GFLY4 is fair\./.test(N) && /if FBRAIN3 is fair\./.test(N) && /if GBRAIN3 is fair\./.test(N) && /if FJET2 and GJET2 are each fair\./.test(N) &&
    ["| **FPAGE** (the page) | SHIPFLY | `regular` | 3 fruit fly trainers |", "| **FFLY3** | SHIPFLY | `green` | 3 fruit fly trainers |", "| **FBRAIN3** | SHIPFLY | `green` | 3 GPU Brain trainers |", "| **FJET2** | SHIPFLY | `green` | 2 jets |", "| **GPAGE** (the page) | SHIPGPU | `regular` | 3 fruit fly trainers |", "| **GFLY3** | SHIPGPU | `green` | 3 fruit fly trainers |", "| **GFLY4** | SHIPGPU | `green` | 4 fruit fly trainers |", "| **GBRAIN3** | SHIPGPU | `green` | 3 GPU Brain trainers |", "| **GJET2** | SHIPGPU | `green` | 2 jets |"].every((q) => N.includes(q)));
ok("!! the page offers these two hands from these files, as trained in the battleship, and flies its trainers and its jets with these settings", [["fly", "SG", "seatGunnerPolicy", T.SHIP_FILES.shipfly, "seatGunnerWeightsDefault.json"], ["mlp", "MG", "seatGunnerMlp", T.SHIP_FILES.shipgpu, "seatGunnerMlpWeightsDefault.json"]].every(([id, mod, policy, file, want]) => file === want && new RegExp(`\\{ id: "${id}", label: "[^"]*trained in the battleship \\(not for this bomber\\)", mod: ${mod}, policy: "${policy}", file: "/brain/${want.replace(".", "\\.")}" \\}`).test(page)) &&
    /const TRAINER_SECONDS = 240;/.test(page) && /const JET_SECONDS = 300;/.test(page) && /const JET_AIM = Object\.freeze\(\{ leadTime: 2, alphaTrimBank: true \}\);/.test(page) && /const JET_REACH = 900;/.test(page) && /const JET_WATCH = 1\.5;/.test(page) && /const TRIM_PILOTS = new Set\(\["dogfight", "gpuDogfight"\]\);/.test(page) && /KA\.wrapTrainers\(arena\);/.test(page) && /if \(fc === "jet"\) JL\.wrapPage\(arena,/.test(page));
const all = T.ARMS.map((a) => got("fly", a));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every setup from every start is the page's fight built by hand, the pilots and the hands from their files and the sights' numbers written out; the ends, the hits, the hits landed and the rounds fired as written",
    T.ARMS.every((a) => ends(got("fly", a)) === got("hand", a)) && J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`)) === J("fpage-beam:a:ddd:16:60:1976:877 fpage-stern:a:ddd:0:60:1584:1227 fpage-head-on:a:ddd:11:60:1536:3570 fpage-mixed:a:ddd:0:60:1681:710 ffly3-beam:a:ddd:17:61:2243:968 ffly3-stern:d:dad:60:56:2426:2007 ffly3-head-on:d:dad:60:54:2961:4227 ffly3-mixed:a:ddd:0:60:2175:880 fbrain3-beam:a:ddd:0:60:1736:757 fbrain3-stern:d:aaa:60:23:963:709 fbrain3-head-on:d:aaa:60:37:1921:4651 fbrain3-mixed:d:add:60:47:1594:687 fjet2-beam:a:dd:24:40:886:696 fjet2-stern:a:dd:41:40:893:558 fjet2-head-on:d:aa:60:18:1205:5542 fjet2-mixed:a:dd:41:40:1281:674 gpage-beam:a:ddd:16:60:999:904 gpage-stern:a:ddd:0:60:1142:1194 gpage-head-on:a:ddd:11:60:1251:3582 gpage-mixed:a:ddd:0:60:1170:645 gfly3-beam:a:ddd:29:60:1304:1025 gfly3-stern:a:ddd:0:60:2028:1352 gfly3-head-on:d:dad:60:48:2815:4227 gfly3-mixed:a:ddd:0:60:1882:851 gfly4-beam:d:ddda:60:76:1718:1131 gfly4-stern:d:dadd:60:79:2400:2007 gfly4-head-on:d:daad:60:58:2952:2484 gfly4-mixed:a:dddd:0:80:2303:997 gbrain3-beam:a:ddd:0:60:1593:918 gbrain3-stern:d:daa:60:26:645:709 gbrain3-head-on:d:aaa:60:32:1504:4651 gbrain3-mixed:d:add:60:52:1412:688 gjet2-beam:a:dd:52:40:1580:3301 gjet2-stern:a:dd:41:41:594:542 gjet2-head-on:d:aa:60:14:730:5542 gjet2-mixed:d:aa:60:23:1073:3293".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell }
const D0 = { fpage: [6, 6, 6, 6], ffly3: [12, 92, 12, 12], fbrain3: [116, 116, 116, 36], fjet2: [32, 32, 32, 32], gpage: [0, 20, 0, 4], gfly3: [32, 32, 32, 31], gfly4: [60, 60, 60, 60], gbrain3: [50, 50, 50, 50], gjet2: [96, 96, 96, 96] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: null, fighters: [i < 7 ? "destroyed" : "airborne", "collided"], hits: 0, landed: 2, fired: 100 + i, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5, r.r6, r.r7], R = (...a) => T.reading(W(...a)), Y = ["BEHIND THE PAGE'S SIGHT THE TRAINERS ARE HOPELESS", "GREEN MAKES THE FRUIT FLY'S HAND A FAIR FIGHT", "THREE TRAINERS ARE TOO FEW FOR THE GPU BRAIN'S HAND", "FOUR ARE ENOUGH", "THREE GPU BRAIN TRAINERS SUIT THE FRUIT FLY'S HAND", "AND THE GPU BRAIN'S HAND", "TWO JETS SUIT BOTH"];
const Ry = R(), Rn = R({ fpage: [7, 6, 6, 6], ffly3: [12, 91, 12, 12], fbrain3: [117, 116, 116, 35], fjet2: [32, 32, 32, 31], gfly3: [32, 32, 32, 32], gfly4: [11, 60, 60, 60], gbrain3: [97, 96, 96, 96] }), Rg = R({ gpage: [0, 20, 0, 5], gjet2: [117, 60, 11, 60], gfly3: [11, 60, 60, 60] });
ok("the readings: 24 down and no more, 12 down and 12 surviving, fewer than 128 down and 128 to 384 name all seven; one past each says what fails and by how much, hand by hand; not fair for another reason is not too few",
    J(rr(Ry)) === J(Y) && Ry.total.fpage.down === 24 && Ry.total.ffly3.down === 128 && Ry.total.fbrain3.down === 384 && Ry.total.gfly3.down === 127 && J(Ry.fair) === J(["ffly3", "fbrain3", "fjet2", "gfly4", "gbrain3", "gjet2"]) && Ry.per["fpage-beam"].medianS === 93.5 && Ry.per["fpage-beam"].medianFired === 163.5 && Ry.per["fpage-beam"].landed === 256 && Ry.per["fpage-beam"].shot === 7 && Ry.per["fpage-beam"].lostBy.collided === 128 && J(T.report(W())) === J(Ry.per) &&
    J(rr(Rn)) === J(["NOT SHOWN (FPAGE 25 down, GPAGE 24, of 512)", "NOT SHOWN (127 down in all)", "NOT SHOWN (128 of 512 down)", "NOT SHOWN (beam: 11 down)", "NOT SHOWN (beam: 11 survive)", "NOT SHOWN (385 down in all)", "NOT SHOWN (FJET2 127 down in all)"]) &&
    J(rr(Rg)) === J(["NOT SHOWN (FPAGE 24 down, GPAGE 25, of 512)", Y[1], "NOT SHOWN (191 of 512 down)", Y[3], Y[4], Y[5], "NOT SHOWN (GJET2 beam: 11 survive; GJET2 head-on: 11 down)"]), J([Ry, Rn, Rg].map(rr)));
const Rm = R({}, { "fbrain3-stern": { rammed: 1 } });
ok("!! a rammed bomber is neither down nor a survivor: one from behind leaves FBRAIN3 11 survivors there", Rm.r5 === "NOT SHOWN (stern: 11 survive)" && Rm.total.fbrain3.down === 384 && Rm.total.fbrain3.rammed === 1);
const fell = (a) => rr(R({}, { [a]: { fell: 8 } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), Rv = T.reading(W().slice(0, -1));
ok("a fallen arm VOIDs what reads it: FPAGE and GPAGE 1, FFLY3 2, GFLY3 3, GFLY4 4, FBRAIN3 5, GBRAIN3 6, FJET2 and GJET2 7; seven fallen VOID nothing; a missing fight VOIDs everything", J(["fpage-beam", "gpage-mixed", "ffly3-beam", "gfly3-stern", "gfly4-head-on", "fbrain3-mixed", "gbrain3-beam", "fjet2-stern", "gjet2-beam"].map(fell)) === J(["1", "1", "2", "3", "4", "5", "6", "7", "7"]) &&
    R({}, { "fpage-beam": { fell: 7 } }).unflyable.length === 0 && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberShipHands.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
