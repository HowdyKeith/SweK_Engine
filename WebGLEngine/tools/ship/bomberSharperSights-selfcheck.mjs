// WebGLEngine/tools/ship/bomberSharperSights-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberSharperSights.mjs (docs/BOMBER-SHARPER-SIGHTS.md). Run: node tools/ship/bomberSharperSights-selfcheck.mjs (~6.5 s in four threads; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-25, before any fight of the round, on temporary copies removed after; the reds by the row:
//   S1   a used seed                                            -> 1 (the setups row)
//   S2   the hands changed over                                 -> 2 (the setups row, seed 15)
//   S3   the two pilots changed over                            -> 1 (seed 15)
//   S4   the pilot trained only to fly                          -> 1 (seed 15)
//   S5   five where four are registered                         -> 1 (the setups row, and it stops there)
//   S6   today's jets at the wrong sight                        -> 1 (the same)
//   S7   a pair the wrong way round                             -> 3 (the setups row, the readings, the rammed row)
//   S8   one attacker fewer                                     -> 2 (the setups row, seed 15)
//   S9   one sight sharper                                      -> 1 (seed 15)
//   S10  the gunners without their lead                         -> 1 (seed 15)
//   S11  jets met from 450 m                                    -> 1 (seed 15)
//   S12  jets watched as the sight does                         -> 1 (seed 15)
//   S13  the jets' aim in a turn as it was                      -> 1 (seed 15)
//   S14  no line-up for the jets                                -> 1 (seed 15)
//   S15  jets for 240 s                                         -> 1 (seed 15)
//   S16  trainers for 200 s                                     -> 2 (the setups row, seed 15)
//   S17  the trim for the GPU Brain's on the beam too           -> 1 (seed 15)
//   S18  no trim for any on the beam                            -> 1 (seed 15)
//   S19  no trim for the GPU Brain's                            -> 1 (seed 15)
//   S20  not kept apart                                         -> 1 (seed 15)
//   S21  no sharper turn                                        -> 1 (seed 15)
//   S22  the sharper turn for the GPU Brain's too               -> 1 (seed 15)
//   S23  no network in the seats                                -> 1 (seed 15)
//   S24  fair with 11                                           -> 3 (the setups row, the readings, the rammed row)
//   S25  fair from 127 in all                                   -> 2 (the setups row, the readings)
//   S26  fair to 385 in all                                     -> 2 (the same)
//   S27  unflyable past 8                                       -> 2 (the setups row, the rammed row)
//   S28  survivors not asked about                              -> 2 (the readings, the rammed row)
//   S29  a rammed bomber counted down                           -> 1 (the rammed row)
//   S30  a fallen one counted a survivor                        -> 1 (the same)
//   S31  reading 1 without its last                             -> 1 (the readings)
//   S32  reading 2 on the new numbers                           -> 2 (the readings, the rammed row)
//   S33  reading 2 when one is fair                             -> 1 (the readings)
//   S34  reading 3 on the fruit fly's hand only                 -> 1 (the rammed row)
//   S35  reading 4 the other way                                -> 1 (the readings)
//   S36  reading 4 more, not as many                            -> 1 (the readings)
//   S37  a new number offered where today's is fair too         -> 2 (the readings, the rammed row)
//   S38  a new number offered where today's is VOID             -> 1 (the rammed row)
//   S39  a new number offered unfair                            -> 2 (the readings, the rammed row)
//   S40  a missing fight not noticed                            -> 1 (the rammed row)
//   S41  a fight counted twice besides                          -> 1 (the rammed row)
//   S42  a share dropped                                        -> 1 (the setups row)
//   S43  the refusal to fly twice commented out                 -> 1 (the refusal row)
//   S44  the hits landed and the rounds fired changed over      -> 1 (seed 15)
//   S45  survivors among the attackers counted lost             -> 1 (the report)
//   S15, S30 and S34 got through at first, and S5 and S6 stopped the gate with an error and no red: how long a fight may last, a fallen bomber's place, a world where one hand alone fails reading 3, and the setups asked about before
//   anything is flown were added for them. ONE STAYS 0 RED: the bomber's end taken at the last tick is the same number, since a fight is over on the tick the bomber goes.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./bomberSharperSights.mjs";
import * as SHP from "./bomberSharpPass.mjs";
import * as NP from "./bomberNarrowPasses.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as SP from "../../brain/bomberSharpPass.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as MG from "../../brain/seatGunnerMlp.mjs";
import { GUIDE } from "../../brain/dogfightTask.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["beam", "stern", "head-on", "mixed"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
// the setups as registered, written out here: the hand, the attackers, how many, the sight; the new and today's in turn, then the two at middle
const PLAN = { "f-fly4-middle": ["F", "fly", 4, "middle"], "f-fly3-middle": ["F", "fly", 3, "middle"], "f-gpu5-middle": ["F", "gpu", 5, "middle"], "f-gpu3-middle": ["F", "gpu", 3, "middle"], "f-fly5-regular": ["F", "fly", 5, "regular"], "f-fly3-regular": ["F", "fly", 3, "regular"],
    "f-jet3-regular": ["F", "jet", 3, "regular"], "f-jet2-regular": ["F", "jet", 2, "regular"], "f-fly5-ace": ["F", "fly", 5, "ace"], "f-fly3-ace": ["F", "fly", 3, "ace"], "f-jet3-ace": ["F", "jet", 3, "ace"], "f-jet2-ace": ["F", "jet", 2, "ace"],
    "g-fly4-middle": ["G", "fly", 4, "middle"], "g-fly3-middle": ["G", "fly", 3, "middle"], "g-gpu5-middle": ["G", "gpu", 5, "middle"], "g-gpu3-middle": ["G", "gpu", 3, "middle"], "g-jet3-regular": ["G", "jet", 3, "regular"], "g-jet2-regular": ["G", "jet", 2, "regular"], "f-jet2-middle": ["F", "jet", 2, "middle"], "g-jet2-middle": ["G", "jet", 2, "middle"] };
// the fights built by hand, not through the tool: the pilots' and the gunners' networks from their files, the sights' and the aims' numbers written out
const HAND = { F: { module: SG, weights: W32("bomberSeatGunnerWeights.json") }, G: { module: MG, weights: W32("bomberSeatGunnerMlpWeights.json") } }, PILOT = { fly: PF.pilotFor(W32("pilotDogfightWeightsDefault.json")), gpu: MF.pilotFor(W32("pilotDogfightMlpWeightsDefault.json")) };
const SIGHT = { middle: [0.5, 0.045, 0.55, 0.015], regular: [0.4, 0.03, 0.6, 0.01], ace: [0.25, 0.012, 0.6, 0.004] };
const byHand = (seed, s, k) => {
    const [h, by, n, g] = PLAN[s], [delay, sigma, window, sigmaRange] = SIGHT[g], jet = by === "jet", gunners = { delay, sigma, observe: { window: jet ? 1.5 : window, sigmaRange }, fullLead: true, ...(jet ? { maxRange: 900 } : {}) };
    const b = BF.build(seed, k, { fighters: n, gunners, network: HAND[h], ...(jet ? { fighterClass: "jet", seconds: 300 } : { fighterClass: "trainer", seconds: 240, pilot: PILOT[by] }) }), a = b.arena, B = a.crafts[0], F = a.crafts.slice(1); let end = null;
    F.forEach((c, i) => { c.guide = jet ? { ...c.guide, leadTime: 2, alphaTrimBank: true } : by === "gpu" && b.scenario.fighters[i].kind === "beam" ? { ...GUIDE } : { ...GUIDE, alphaTrim: true }; });
    if (jet) JL.wrapPage(a, b.scenario.fighters.map((q) => q.kind)); else { KA.wrapTrainers(a); if (by === "fly") SP.wrapTrainers(a); }
    while (!a.done) { A.stepArena(a); if (end === null && B.status !== "airborne") end = a.t; }
    const t = BF.tally(a); return J([B.status, end, F.map((q) => q.status), t.hitsOnBomber, t.bomber.hitsDealt, t.bomber.seatRounds, a.i]);
};
const ends = (f) => J([f.bomber, f.endAt, f.fighters, f.hits, f.landed, f.fired, f.tick]);
// on seed 15 every setup from one start, each in turn, and the GPU Brain's from the beam and mixed besides, where its trainers' guidance differs. Every fight is its own, so four threads share them
const FLOWN = Object.keys(PLAN).flatMap((s, i) => KINDS.filter((k, j) => j === (i + (i >> 2)) % 4 || (PLAN[s][1] === "gpu" && (k === "beam" || k === "mixed"))).map((k) => [s, k]));
const JOBS = FLOWN.flatMap(([s, k]) => [["fly", s, k], ["hand", s, k]]), THREADS = 4, FLYJOB = { fly: (s, k) => T.flyArm(15, `${s}-${k}`), hand: (s, k) => byHand(15, s, k) };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, s, k], i) => ((i + Math.floor(i / THREADS)) % THREADS === workerData ? [[`${f} ${s}-${k}`, FLYJOB[f](s, k)]] : []))); await new Promise((r) => parentPort.once("message", r)); }

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-SHARPER-SIGHTS.md"), "utf8").replace(/\s+/g, " "), page = noComments(fs.readFileSync(path.join(ENG, "bomber.html"), "utf8")), NAMES = Object.keys(PLAN), NEW = NAMES.slice(0, 18).filter((_, i) => i % 2 === 0), OLD = NAMES.slice(0, 18).filter((_, i) => i % 2);
ok("!! seeds 15101-15228, above every earlier bomber round's; the twenty setups as registered, each new number beside today's, from four starts; the shares are the seeds, each once; 240 s; 12 each way and 128 to 384 in all, unflyable at 8",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 15101 + i)) && Math.max(...SHP.SEEDS, ...NP.SEEDS) < T.SEEDS[0] && J(T.PAIRS) === J(NEW.map((s, i) => [s, OLD[i]])) && J(T.ARMS) === J(NAMES.flatMap((s) => KINDS.map((k) => `${s}-${k}`))) && NAMES.every((s) => { const [h, by, n, g] = PLAN[s]; return J(T.SETUPS[s]) === J({ hand: h === "F" ? "flynet" : "gpunet", by, number: n, sight: g }); }) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && J([T.TRAINER_SECONDS, T.LEAST, T.TOTAL, T.UNFLYABLE_AT]) === J([240, 12, [128, 384], 8]) && path.basename(T.OUT) === "bomber-sharper-sights.json");
if (J(T.ARMS) !== J(NAMES.flatMap((s) => KINDS.map((k) => `${s}-${k}`)))) { console.log("\n1 FAIL, and nothing below can be asked of other setups"); process.exit(1); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const row = (s) => { const [h, by, n, g] = PLAN[s], old = OLD[NEW.indexOf(s)]; return `| \`${g}\` | ${{ fly: "fruit fly trainers", gpu: "GPU Brain trainers", jet: "jets" }[by]} | ${h === "F" ? "FLYNET" : "GPUNET"} | **${s.toUpperCase()}** | ${old.toUpperCase()} |`; };
ok("the registration says the same", NEW.every((s) => N.includes(row(s))) && N.includes("| `middle` | jets | both | | F-JET2-MIDDLE, G-JET2-MIDDLE |") && /Fresh seeds 15101-15228 \(128\)\. 80 arms, 10240 fights/.test(N) && /from each start at least 12 of 128 bombers are shot down and at least 12 survive, and in all between 128 and 384 of 512 are shot down\. An arm in which 8 or more bombers fall without being shot down is unflyable/.test(N) &&
    /if at least as many bombers are shot down in F-FLY5-ACE as in F-FLY5-REGULAR/.test(N) && /trainers for 240 s with the trim \(but for the GPU Brain's that start on the beam\), kept apart, and the fruit fly's with the sharper turn; jets for 300 s with the page's aim, the line-up, the gunners' reach of 900 m and their watch of 1\.5 s/.test(N));
ok("!! bomber.html flies its fights so; with a trained hand it sent two jets or three trainers at each of these sights until the round was read (since then, Keith, \"Put six on the page\", the six new numbers that were fair with room to spare, and \"Set three jets\", the one that docs/BOMBER-JET3-CONFIRM.md confirmed, and six trainers from docs/BOMBER-SIX-ATTACKERS.md)", /const JET_REACH = 900;/.test(page) && /const JET_WATCH = 1\.5;/.test(page) && /const JET_AIM = Object\.freeze\(\{ leadTime: 2, alphaTrimBank: true \}\);/.test(page) && /const TRAINER_SECONDS = 240;/.test(page) && /const JET_SECONDS = 300;/.test(page) && /const TRAINER_GUIDE = Object\.freeze\(\{ \.\.\.GUIDE, alphaTrim: true \}\);/.test(page) &&
    /return g \? \{ \.\.\.g, fullLead: true, \.\.\.\(fc === "jet" \? \{ maxRange: JET_REACH, \.\.\.\(g\.observe \? \{ observe: \{ \.\.\.g\.observe, window: JET_WATCH \} \} : \{\}\) \} : \{\}\) \} : gunners;/.test(page) && /KA\.wrapTrainers\(arena\); \}\s+if \(pilots\.f\.id === "dogfight"\) SP\.wrapTrainers\(arena\);\s+if \(pilots\.f\.id === "gpuDogfight"\) [^\n]*kind === "beam"\) c\.guide = GUIDE; \}\);/.test(page) && /JL\.wrapPage\(arena, fight\.scenario\.fighters\.map\(\(q\) => q\.kind\)\);/.test(page) &&
    /id: "flybomber",[^\n]*file: "\/brain\/bomberSeatGunnerWeights\.json"/.test(page) && /id: "mlpbomber",[^\n]*file: "\/brain\/bomberSeatGunnerMlpWeights\.json"/.test(page) && /const CLASS_FIGHTERS = Object\.freeze\(\{ jet: 2, trainer: 3 \}\);/.test(page) && /fightersFor = \(fc, id\) => pairFor\(fc, id\) \|\| \(fc === "trainer" && id === "gpuDogfight" && !GREEN_HANDS\.has\(el\("hand"\)\.value\) \? 2 : CLASS_FIGHTERS\[fc\]\);/.test(page) && /const RULE_HANDS = new Set\(\["rule", "flyhand", "mlphand"\]\)/.test(page) &&
    /const SHARP_NUMBERS = Object\.freeze\(\{ flybomber: \{ middle: \{ dogfight: 4, gpuDogfight: 5 \}, regular: \{ dogfight: 5, gpuDogfight: 6 \}, ace: \{ dogfight: 5, gpuDogfight: 6 \} \}, mlpbomber: \{ middle: \{ dogfight: 4, gpuDogfight: 5 \}, regular: \{ dogfight: 6, jet: 3 \} \},/.test(page));
const all = FLOWN.map(([s, k]) => flown.get(`fly ${s}-${k}`)), show = (f) => `${f.arm}:${f.bomber}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`;
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): the page's fights built by hand, the networks from their files and the sights' numbers written out; the ends, the hits, the hits landed and the rounds fired as written; a jet fight may last 300 s and a trainer fight 240", FLOWN.length === 27 && FLOWN.every(([s, k]) => ends(flown.get(`fly ${s}-${k}`)) === flown.get(`hand ${s}-${k}`)) && NAMES.every((s) => T.armArena(15, `${s}-stern`).arena.seconds === (PLAN[s][1] === "jet" ? 300 : 240)) && J(all.map(show)) === J("f-fly4-middle-beam:airborne:dddd:23:81:2306:1007 f-fly3-middle-stern:airborne:ddd:0:60:2184:1272 f-gpu5-middle-beam:airborne:ddddd:0:100:1991:845 f-gpu5-middle-head-on:destroyed:aaadd:60:74:1927:4610 f-gpu5-middle-mixed:destroyed:addad:60:73:1865:688 f-gpu3-middle-beam:airborne:ddd:0:61:2059:875 f-gpu3-middle-mixed:destroyed:add:60:49:1624:688 f-fly5-regular-stern:airborne:ddddd:0:100:2238:1200 f-fly3-regular-head-on:airborne:ddd:47:61:2115:1185 f-jet3-regular-mixed:airborne:ddd:41:61:1043:575 f-jet2-regular-beam:airborne:dd:24:40:706:600 f-fly5-ace-head-on:airborne:ddddd:54:102:1909:1190 f-fly3-ace-mixed:airborne:ddd:3:60:1693:711 f-jet3-ace-beam:destroyed:dda:60:44:2266:3172 f-jet2-ace-stern:airborne:dd:41:40:932:559 g-fly4-middle-mixed:airborne:dddd:3:80:2146:876 g-fly3-middle-beam:airborne:ddd:16:60:2093:918 g-gpu5-middle-beam:airborne:ddddd:0:100:1855:796 g-gpu5-middle-stern:destroyed:aaada:60:55:1367:709 g-gpu5-middle-mixed:destroyed:addad:60:86:1855:688 g-gpu3-middle-beam:airborne:ddd:0:60:1739:762 g-gpu3-middle-head-on:destroyed:ada:60:54:2048:4692 g-gpu3-middle-mixed:destroyed:add:60:55:1614:688 g-jet3-regular-beam:destroyed:dda:60:56:2285:3172 g-jet2-regular-stern:airborne:dd:20:41:747:503 f-jet2-middle-head-on:destroyed:da:60:29:1069:5691 g-jet2-middle-mixed:airborne:dd:30:41:840:575".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell }
const FAIR = [40, 40, 40, 40], POOR = [11, 60, 60, 60], D0 = Object.fromEntries(NAMES.map((s) => [s, OLD.includes(s) ? POOR : FAIR]));
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? ["crashed", "touchdown"][i % 2] : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 11 + i, fighters: [i < 7 ? "destroyed" : "airborne", "collided", "airborne"], hits: 5, landed: 2, fired: 9, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4], R = (...a) => T.reading(W(...a)), Y = ["THE NINE NEW NUMBERS ARE FAIR FIGHTS", "TODAY'S NINE ARE NOT", "TWO JETS SUIT THE MIDDLE SIGHT", "ACE IS NO BETTER THAN REGULAR FOR THE FRUIT FLY'S HAND"];
const Ry = R({ "f-fly4-middle": [12, 12, 12, 92], "g-jet3-regular": [116, 116, 116, 36], "g-jet2-middle": [12, 12, 92, 12], "f-fly3-ace": [32, 32, 32, 31], "g-jet2-regular": [117, 60, 60, 60], "f-jet2-ace": [96, 96, 96, 97] }), Rn = R({ "f-fly4-middle": [12, 12, 12, 91], "g-jet3-regular": [116, 116, 116, 37], "f-jet3-ace": [12, 11, 90, 90], "g-gpu5-middle": [90, 90, 117, 12], "f-jet2-regular": FAIR, "g-fly3-middle": FAIR, "f-jet2-middle": [11, 60, 60, 60], "g-jet2-middle": [60, 60, 60, 117], "f-fly5-ace": [40, 40, 40, 39] });
ok("the readings: 12 down and 12 surviving from each start and 128 and 384 in all are fair, one past each is not and is said, setup by setup; nine and nine and two and one name all four",
    J(rr(Ry)) === J(Y) && Ry.total["f-fly4-middle"].down === 128 && Ry.total["g-jet3-regular"].down === 384 && NEW.every((s) => Ry.each[s] === "FAIR") && J(Ry.could) === J(NEW) && Ry.each["f-fly3-ace"] === "NOT FAIR (127 down in all)" && Ry.each["f-jet2-ace"] === "NOT FAIR (385 down in all)" && Ry.each["g-jet2-regular"] === "NOT FAIR (beam: 11 survive)" && Ry.each["f-fly3-middle"] === "NOT FAIR (beam: 11 down)" &&
    J(rr(Rn)) === J(["NOT SHOWN (f-fly4-middle: 127 down in all | f-jet3-ace: stern: 11 down | g-gpu5-middle: head-on: 11 survive | g-jet3-regular: 385 down in all)", "NOT SHOWN (fair: f-jet2-regular, g-fly3-middle)", "NOT SHOWN (f-jet2-middle: beam: 11 down | g-jet2-middle: mixed: 11 survive)", "NOT SHOWN (159 down at ace, 160 at regular)"]) && J(Rn.could) === J(["f-gpu5-middle", "f-fly5-regular", "f-fly5-ace"]), J([Ry, Rn].map(rr)));
const p0 = Ry.per["f-gpu5-middle-beam"];
ok("the report: the down, the survivors and the rammed, the attackers lost, the hits landed and the rounds fired, and the median length, off the fights", J(p0) === J({ fights: 128, down: 40, survived: 88, rammed: 0, fell: 0, medianS: 93.5, lost: 135, landed: 256, fired: 1152 }) && J(T.report(W())["f-gpu5-middle-beam"]) === J(p0), J(p0));
const Rr = R({ "f-fly4-middle": [116, 40, 40, 40], "g-jet2-middle": [60, 60, 60, 117] }, { "f-fly4-middle-beam": { rammed: 1 } }), voids = (arm, n) => rr(R({}, { [arm]: { fell: n } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), Rf = R({}, { "f-fly3-middle-mixed": { fell: 8 }, "g-fly4-middle-stern": { fell: 8 } }), Rv = T.reading(W().slice(0, -1)), Rd = T.reading([...W().slice(0, -1), W()[0]]), Re = T.reading([...W(), W()[0]]), Rx = T.reading(W().map((f, i, F) => (i === F.length - 1 ? { ...f, seed: 21 } : f)));
ok("!! a rammed bomber is neither down nor a survivor, nor is a fallen one; one hand alone fails reading 3; eight fallen VOID what reads that fight and seven do not, and nothing rests on a setup that is VOID; a missing fight VOIDs everything, and so does one counted twice, in its place or besides, and one of another seed",
    Rr.each["f-fly4-middle"] === "NOT FAIR (beam: 11 survive)" && Rr.total["f-fly4-middle"].down === 236 && Rr.total["f-fly4-middle"].rammed === 1 && Rr.r3 === "NOT SHOWN (g-jet2-middle: mixed: 11 survive)" && Rf.per["f-fly3-middle-mixed"].survived === 60 && voids("f-fly5-ace-head-on", 8) === "14" && voids("f-fly5-regular-beam", 8) === "14" && voids("g-gpu5-middle-mixed", 8) === "1" && voids("g-jet2-regular-stern", 8) === "2" && voids("f-jet2-middle-beam", 8) === "3" && voids("f-fly5-ace-head-on", 7) === "" &&
    Rf.each["f-fly3-middle"] === "VOID (UNFLYABLE)" && J(Rf.could) === J(NEW.filter((s) => s !== "f-fly4-middle" && s !== "g-fly4-middle")) && [Rv, Rd, Re, Rx].every((r) => !r.valid && rr(r).every((x) => x === "VOID") && r.could.length === 0));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberSharperSights.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8"), threw = (() => { try { T.armArena(15, "f-fly4-middle-bow"); return null; } catch (e) { return e.message; } })();
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm f-fly4-middle-bow/.test(threw || "") && ![...me.matchAll(/(?:flyArm|armArena|build|byHand)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))) && !T.SEEDS.includes(15));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
