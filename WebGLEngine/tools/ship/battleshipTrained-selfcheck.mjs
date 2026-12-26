// WebGLEngine/tools/ship/battleshipTrained-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/battleshipTrained.mjs (docs/BATTLESHIP-TRAINED.md). Run: node tools/ship/battleshipTrained-selfcheck.mjs (~8 s in four threads; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-24, before any fight of the round, each restored after:
//   M1 a used seed                                     -> 1 red (the arms row)
//   M2 the fruit fly's hand from the GPU Brain's file  -> 2 red (the page row, seed 15)
//   M3 the GPU Brain's hand on its hand weights        -> 2 red (the page row, seed 15)
//   M4 the rule at the guns                            -> 2 red (the page row, seed 15)
//   M5 the network in the turrets alone                -> 2 red (the page row, seed 15)
//   M6 the autopilot as it was                         -> 2 red (the page row, seed 15)
//   M7 the league-trained pilot untrimmed              -> 1 red (seed 15)
//   M8 the mix dealt another way                       -> 2 red (the page row, seed 15)
//   M9 the shipped pilot from the league-trained one's file -> 1 red (seed 15)
//   M10 eight of the autopilot's against the fruit fly -> 2 red (the page row, seed 15)
//   M11 eight of the mix against it                    -> 2 red (the page row, seed 15)
//   M12 seven of the league-trained pilot's            -> 2 red (the page row, seed 15)
//   M13 seven of the shipped pilot's                   -> 2 red (the page row, seed 15)
//   M14 nine of the autopilot's against the GPU Brain  -> 2 red (the page row, seed 15)
//   M15 its mix at regular                             -> 2 red (the page row, seed 15)
//   M16 the fruit fly in its place                     -> 2 red (the page row, seed 15)
//   M17 the shipped pilot's nine at middle             -> 2 red (the page row, seed 15)
//   M18 green that is middle                           -> 2 red (the page row, seed 15)
//   M19 green against the mix                          -> 2 red (the page row, seed 15)
//   M20 whatever step the process had                  -> 1 red (the page row)
//   M21 20 s                                           -> 2 red (the arms row, seed 15)
//   M22 fair with 11                                   -> 2 red (the arms row, the readings row)
//   M23 fair from 127 in all                           -> 2 red (the arms row, the readings row)
//   M24 fair to 385 in all                             -> 2 red (the arms row, the readings row)
//   M25 65 left open let through                       -> 2 red (the arms row, the readings row)
//   M26 52 at green let through                        -> 2 red (the arms row, the readings row)
//   M27 one of the four left out                       -> 2 red (the arms row, the readings row)
//   M28 the GPU Brain's four without its last          -> 2 red (the arms row, the readings row)
//   M29 the two at green asked for a winner too        -> 1 red (the readings row)
//   M30 the GPU Brain's not asked for one              -> 1 red (the readings row)
//   M31 one hand at green asked about                  -> 1 red (the readings row)
//   M32 the other hand at green alone                  -> 1 red (the readings row)
//   M33 only the ship's wins asked about               -> 1 red (the readings row)
//   M34 reading 1 on the GPU Brain's                   -> 1 red (the readings row)
//   M35 reading 2 on the fruit fly's                   -> 1 red (the readings row)
//   M36 a fight counted twice for one missing          -> 1 red (the missing-fight row)
//   M37 a fight counted twice besides                  -> 1 red (the missing-fight row)
//   M38 a share dropped                                -> 1 red (the arms row)
//   M39 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   Thirty-seven went red the first time. M4 and M5 stopped the page row with a seat that has no network in it; it names them now.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./battleshipTrained.mjs";
import * as BL from "./battleshipLeague.mjs";
import { aimAhead } from "../../brain/fighterAimAhead.mjs";
import { trimAim } from "../../brain/fighterTrimAim.mjs";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as P6 from "../../brain/pilot6dofPolicy.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as MG from "../../brain/seatGunnerMlp.mjs";
import * as RB from "../../physics/mechanics/rigidBody6dof.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["bow", "beam", "stern", "swarm"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
// what is registered, written out again: the hand, the attackers dealt in turn, how many and the sight
const WAS = { flypd: ["fly", "a", 7, "middle"], flymix: ["fly", "asl", 7, "middle"], flyleague: ["fly", "l", 6, "middle"], flyshipped: ["fly", "s", 8, "middle"], gpupd: ["gpu", "a", 8, "middle"], gpumix: ["gpu", "asl", 8, "middle"], gpuleague: ["gpu", "l", 7, "middle"], gpushipped: ["gpu", "s", 9, "regular"], flygreen: ["fly", "a", 8, "green"], gpugreen: ["gpu", "a", 8, "green"] }, SU = Object.keys(WAS);
const SIGHT = { regular: { delay: 0.4, sigma: 0.03, observe: { window: 0.6, sigmaRange: 0.01 } }, middle: { delay: 0.44, sigma: 0.036, observe: { window: 0.58, sigmaRange: 0.012 } }, green: { delay: 0.6, sigma: 0.06, observe: { window: 0.5, sigmaRange: 0.02 } } };
// the fights built by hand, not through the tool: each network from its file and put in by its two groups of seats, the sight by its numbers, the pilots set on the fighters one by one
const NET = { fly: { module: SG, weights: W32("seatGunnerWeightsDefault.json") }, gpu: { module: MG, weights: W32("seatGunnerMlpWeightsDefault.json") } }, FLIER = { a: aimAhead(0.6), s: P6.pilotFor(W32("pilot6dofWeightsDefault-d18.json")), l: trimAim(P6.pilotFor(W32("pilot6dofWeightsLeague-d18.json")), [0, -0.03, -0.055]) };
const hand = (a) => { const i = a.indexOf("-"), [h, who, n, sight] = WAS[a.slice(0, i)]; RB.setOrientationDefault("rk4"); const A = BS.build(15, a.slice(i + 1), { fighters: n, gunners: SIGHT[sight], seatNetworks: { main: NET[h], pd: NET[h] } }).arena, S = A.crafts[0]; A.crafts.slice(1).forEach((c, j) => { c.pilot = FLIER[who[j % who.length]]; });
    while (!A.done) SA.stepSpaceArena(A); const F = A.crafts.slice(1), up = F.filter((c) => !c.dead).length; return J([S.dead ? (up ? "fighters" : "none") : up ? "none" : "ship", F.filter((c) => c.status === "destroyed").length, F.filter((c) => c.status === "rammed").length, up, Math.max(0, S.hp), F.map((c) => c.gun.fired), A.i]); }, ends = (f) => J([f.winner, f.killed, f.rammed, f.flying, f.hp, f.fired, f.tick]);
// every setup is flown from two of its four starts, in turn, by the tool and by hand; every fight is its own, so four threads share them, dealt a step on in every four
const BUILT = T.ARMS.filter((a) => { const S = T.ARM_SPECS[a]; return (T.SETUPS.indexOf(S.setup) + KINDS.indexOf(S.kind)) % 2 === 0; }), JOBS = BUILT.flatMap((a) => [["fly", a], ["hand", a]]), THREADS = 4, FLYJOB = { fly: (a) => T.flyArm(15, a), hand };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => ((i + Math.floor(i / THREADS)) % THREADS === workerData ? [[`${f} ${a}`, FLYJOB[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const page = noComments(fs.readFileSync(path.join(ENG, "space-battleship.html"), "utf8")), N = fs.readFileSync(path.join(ENG, "..", "docs", "BATTLESHIP-TRAINED.md"), "utf8").replace(/\s+/g, " ");
ok("!! seeds 14701-14828, above every earlier round's; ten setups x four attacks, as registered, the fruit fly's four, the GPU Brain's four and the two at green; the shares are the seeds, each once; 120 s; 12 wins each way and 128 to 384 in all, 64 left open, 51 at green",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 14701 + i)) && Math.max(...BL.SEEDS) < T.SEEDS[0] && J(T.SETUPS) === J(SU) && J([T.FLY, T.GPU, T.GREEN]) === J([SU.slice(0, 4), SU.slice(4, 8), SU.slice(8)]) && J(T.ARMS) === J(SU.flatMap((s) => KINDS.map((k) => `${s}-${k}`))) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && J([T.SECONDS, T.LEAST, T.TOTAL, T.OPEN_AT_MOST, T.GREEN_AT_MOST]) === J([120, 12, [128, 384], 64, 51]) && path.basename(T.OUT) === "battleship-trained.json");
ok("the registration says the same", /Fresh seeds 14701-14828 \(128\)\. 40 arms, 5120 fights/.test(N) && /from each start each side wins at least 12 of 128, and in all each side wins between 128 and 384 of 512/.test(N) && /if all of its four are fair\. "\*\*NOT SHOWN\*\*" otherwise, naming which are not and what fails\. 2\./.test(N) && /if in each of the eight at most 64 of 512 have none/.test(N) && /if the ship wins at most 51 of 512 in each of FLY-GREEN and GPU-GREEN/.test(N) &&
    /at `middle`: \*\*FLY-PD\*\* \(the autopilot's seven\), \*\*FLY-MIX\*\* \(seven of the mix\), \*\*FLY-LEAGUE\*\* \(the league-trained pilot's six\) and \*\*FLY-SHIPPED\*\* \(the shipped pilot's eight\)/.test(N) && /\*\*GPU-PD\*\* \(the autopilot's eight\), \*\*GPU-MIX\*\* \(eight of the mix\) and \*\*GPU-LEAGUE\*\* \(the league-trained pilot's seven\) at `middle`, and \*\*GPU-SHIPPED\*\* \(the shipped pilot's nine\) at `regular`/.test(N) && /each hand at `green` against the autopilot's eight/.test(N));
RB.setOrientationDefault("euler"); const FT = SU.map((s) => T.armArena(15, `${s}-bow`)), step = RB.orientationDefault(), near = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
ok("!! the page offers these two hands and these pilots, the autopilot aiming ahead and the league-trained one trimmed, and its mix of the three; its gunners are named, its fight the module's 120 s and the engine's own rotation step; the tool sets that step whatever the process had; and each setup is what is registered: one network in all thirteen seats, its own weights and module, the sight's numbers, and that many fighters with those pilots dealt in turn",
    /id: "fly", label: "[^"]*", mod: SG, policy: "seatGunnerPolicy", file: "\/brain\/seatGunnerWeightsDefault\.json"/.test(page) && /id: "mlp", label: "[^"]*", mod: MG, policy: "seatGunnerMlp", file: "\/brain\/seatGunnerMlpWeightsDefault\.json"/.test(page) && /id: "pd", fn: AA\.aimAhead\(\)/.test(page) && /id: "league",[^\n]*trim: true \}/.test(page) && /mix: \["pd", "shipped", "league"\]/.test(page) && !/rigidBody6dofEuler|setOrientationDefault/.test(page) && BS.SECONDS === 120 && step === "rk4" &&
    SU.every((s, i) => { const [h, who, n, sight] = WAS[s], F = FT[i], Q = F.arena.crafts.slice(1).map((c) => c.pilot), P = { a: T.PILOTS.pd[0], s: T.PILOTS.shipped[0], l: T.PILOTS.league[0] }; return J(F.gunnerOptions) === J({ ...BS.SHARED, ...SIGHT[sight] }) && F.seatHands.length === 13 && F.seatHands.every((q) => q.net && q.net.module === NET[h].module && near(q.net.weights, NET[h].weights)) && Q.length === n && Q.every((p, j) => p === P[who[j % who.length]]); }) && new Set([T.PILOTS.pd[0], T.PILOTS.shipped[0], T.PILOTS.league[0]]).size === 3 && J(Object.keys(T.HANDS)) === J(["fly", "gpu"]) && SU.every((s) => [0, 2, 3].every((i) => T.FLOWN[s][i] === WAS[s][i])), `step ${step}`);
const all = BUILT.map((a) => got("fly", a)), said = all.map((f) => `${f.arm}:${f.winner}:${f.killed}:${f.flying}:${Math.round(f.hp)}:${f.fired.join("/")}:${f.tick}`);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every setup is the page's fight built by hand, from two starts each, the network put in by its groups of seats; the winner, the attackers shot down and still flying, the ship's hit points left, the rounds each attacker fired and the tick as written",
    BUILT.length === 20 && KINDS.every((k) => BUILT.some((a) => a.endsWith(k))) && SU.every((s) => BUILT.filter((a) => T.ARM_SPECS[a].setup === s).length === 2) && BUILT.every((a) => ends(got("fly", a)) === got("hand", a)) && J(said) === J("flypd-bow:ship:7:0:456:10/10/0/10/7/13/9:795 flypd-stern:fighters:2:5:0:9/15/16/8/16/14/7:613 flymix-beam:ship:7:0:294:2/9/11/12/7/17/11:974 flymix-swarm:fighters:2:5:0:10/14/17/6/14/16/7:599 flyleague-bow:ship:6:0:222:13/17/0/12/18/12:677 flyleague-stern:fighters:0:6:0:10/17/17/8/17/16:589 flyshipped-beam:none:7:1:312:6/9/8/10/7/14/8/8:3600 flyshipped-swarm:fighters:1:7:0:7/14/15/3/16/11/4/15:552 gpupd-bow:fighters:3:5:0:9/11/7/7/17/13/6/15:587 gpupd-stern:fighters:2:6:0:6/14/16/4/16/11/3/17:575 gpumix-beam:ship:8:0:96:9/9/12/12/7/12/11/8:1005 gpumix-swarm:fighters:3:5:0:8/14/5/6/13/16/7/15:599 gpuleague-bow:fighters:4:3:0:12/15/12/9/18/12/8:585 gpuleague-stern:fighters:0:7:0:9/17/17/6/17/15/5:574 gpushipped-beam:ship:9:0:150:6/9/8/10/7/14/8/8/9:951 gpushipped-swarm:fighters:2:7:0:7/14/6/3/15/11/4/15/10:552 flygreen-bow:fighters:1:7:0:6/14/16/4/17/12/3/15:559 flygreen-stern:fighters:1:7:0:6/14/16/4/16/11/3/17:575 gpugreen-beam:fighters:0:8:0:9/11/8/10/10/16/11/9:619 gpugreen-swarm:fighters:6:2:0:1/17/0/11/8/16/14/18:1929".split(" ")), said.join(" "));
// planted worlds: setup -> { ship, attackers: wins per start }
const same = (n) => [n, n, n, n], D0 = { flypd: [same(96), same(32)], flymix: [same(32), same(96)], flyleague: [[12, 92, 92, 92], [100, 20, 20, 20]], flyshipped: [[100, 20, 20, 20], [12, 92, 92, 92]], gpupd: [same(64), same(64)], gpumix: [same(48), same(64)], gpuleague: [same(40), same(88)], gpushipped: [same(72), same(56)], flygreen: [[51, 0, 0, 0], same(70)], gpugreen: [[0, 0, 0, 51], same(60)] };
const W = (o = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], k = KINDS.indexOf(S.kind), [ship, att] = o[S.setup] ?? D0[S.setup], s = ship[k], a = att[k]; if (s + a > 128) throw new Error(`planted ${arm}: ${s + a} winners of 128`);
    return T.SEEDS.map((seed, i) => ({ seed, arm, winner: i < s ? "ship" : i < s + a ? "fighters" : "none", killed: i % 9, rammed: i < 3 ? 1 : 0, flying: 0, hp: 10 * i, fired: Array.from({ length: WAS[S.setup][2] }, (_, j) => (i === 0 && j < 2 ? 0 : 2)), tick: 900 + 30 * i })); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4], R = (o) => T.reading(W(o)), YES = ["THE FRUIT FLY'S FOUR ARE FAIR FIGHTS", "THE GPU BRAIN'S FOUR ARE FAIR FIGHTS", "NEARLY EVERY FIGHT HAS A WINNER", "GREEN IS NOT THEIR SIGHT HERE"];
const Ry = R(), Rn = R({ flypd: [[97, 96, 96, 96], [31, 32, 32, 32]], gpumix: [same(48), [63, 64, 64, 64]], gpuleague: [[11, 60, 60, 60], [117, 68, 68, 68]], flygreen: [[52, 0, 0, 0], same(70)] }), Rm = R({ flymix: [same(31), same(97)], flyshipped: [[100, 20, 20, 20], [11, 92, 92, 92]], gpushipped: [same(97), same(31)], gpugreen: [[1, 0, 0, 51], same(60)] });
ok("the readings: 12 wins from a start, 128 and 384 in all, 64 left open and 51 at green name all four; one past each says which pair fails and by how much, in one or in two; the two at green are asked neither for a fair fight nor for a winner",
    J(rr(Ry)) === J(YES) && J(Ry.fair) === J(SU.slice(0, 8)) && Ry.total.flypd.ship === 384 && Ry.total.flymix.ship === 128 && J([Ry.total.flyleague, Ry.total.flyshipped, Ry.total.gpumix].map((t) => t.neither)) === J([64, 64, 64]) && Ry.total.flygreen.neither === 181 && J(T.report(W())) === J(Ry.per) && Ry.per["flypd-bow"].medianKilled === 4 && Ry.per["flypd-bow"].rammed === 3 && Ry.per["flypd-bow"].medianHp === 635 && Ry.per["flypd-bow"].medianS === 93.5 && Ry.per["flypd-bow"].silent === 2 && Ry.per["gpushipped-bow"].fired === 9 * 256 - 4 &&
    J(rr(Rn)) === J(["NOT SHOWN (flypd, wins -- the ship 385 in all; the attackers 127 in all)", "NOT SHOWN (gpuleague, wins -- bow: the ship 11)", "NOT SHOWN (gpumix: 65 of 512 have none)", "NOT SHOWN (at green the ship wins 52 of 512 with flygreen and 51 of 512 with gpugreen)"]) &&
    J(rr(Rm)) === J(["NOT SHOWN (flymix, wins -- the ship 124 in all; the attackers 388 in all | flyshipped, wins -- bow: the attackers 11)", "NOT SHOWN (gpushipped, wins -- the ship 388 in all; the attackers 124 in all)", "NOT SHOWN (flyshipped: 65 of 512 have none)", "NOT SHOWN (at green the ship wins 51 of 512 with flygreen and 52 of 512 with gpugreen)"]), J([Ry, Rn, Rm].map(rr)));
const Rv = [W().slice(0, -1), [...W().slice(0, -1), W()[0]], [...W(), W()[0]], W().map((f, i, F) => (i === F.length - 1 ? { ...f, seed: 21 } : f))].map((F) => T.reading(F));
ok("a missing fight, one counted twice in its place or besides, and one of another seed VOID everything", Rv.every((r) => !r.valid && rr(r).every((x) => x === "VOID")));
const src = noComments(fs.readFileSync(path.join(HERE, "battleshipTrained.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8"), threw = (() => { try { T.flyArm(15, "flypd-below"); return null; } catch (e) { return e.message; } })();
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm flypd-below/.test(threw || "") && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
