// WebGLEngine/tools/ship/battleshipFlyAim-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/battleshipFlyAim.mjs (docs/BATTLESHIP-FLY-AIM.md). Run: node tools/ship/battleshipFlyAim-selfcheck.mjs (~7 s in four threads; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-24, before any fight of the round, each restored after:
//   S1 a used seed                                     -> 1 red (the arms row)
//   S2 the pitch left in                               -> 2 red (the weights row, seed 15)
//   S3 the yaw's bias left in                          -> 2 red (the weights row, seed 15)
//   S4 the yaw's weight left in                        -> 2 red (the weights row, seed 15)
//   S5 the trigger's bias taken too                    -> 2 red (the weights row, seed 15)
//   S6 half of it left                                 -> 2 red (the weights row, seed 15)
//   S7 the trained weights written on                  -> 2 red (the weights row, seed 15)
//   S8 the rule spoiled on the trained network         -> 2 red (the page row, seed 15)
//   S9 the rule as it comes                            -> 2 red (the page row, seed 15)
//   S10 the mended one as it is                        -> 2 red (the page row, seed 15)
//   S11 the one as it is mended                        -> 3 red (the weights row, the page row, seed 15)
//   S12 the GPU Brain in its place                     -> 3 red (the weights row, the page row, seed 15)
//   S13 seven of the autopilot's                       -> 2 red (the page row, seed 15)
//   S14 the mix at regular                             -> 2 red (the page row, seed 15)
//   S15 eight of the league-trained pilot's            -> 2 red (the page row, seed 15)
//   S16 the shipped pilot's nine at middle             -> 2 red (the page row, seed 15)
//   S17 ace that is regular                            -> 2 red (the page row, seed 15)
//   S18 ace mended where it is as it is                -> 2 red (the page row, seed 15)
//   S19 the spoiled rule against the mix               -> 2 red (the page row, seed 15)
//   S20 whatever step the process had                  -> 1 red (the page row)
//   S21 20 s                                           -> 2 red (the arms row, seed 15)
//   S22 fair with 11                                   -> 2 red (the arms row, the readings row)
//   S23 fair from 127 in all                           -> 2 red (the arms row, the readings row)
//   S24 fair to 385 in all                             -> 2 red (the arms row, the readings row)
//   S25 65 left open let through                       -> 2 red (the arms row, the readings row)
//   S26 50 more enough                                 -> 2 red (the arms row, the readings row)
//   S27 25 fewer enough                                -> 2 red (the arms row, the readings row)
//   S28 129 of the rule's let through                  -> 2 red (the arms row, the readings row)
//   S29 one of the four left out                       -> 2 red (the arms row, the readings row)
//   S30 the first step not asked about                 -> 1 red (the readings row)
//   S31 the second step not asked about                -> 1 red (the readings row)
//   S32 reading 3 on the mended one                    -> 1 red (the readings row)
//   S33 reading 4 on the fruit fly                     -> 1 red (the readings row)
//   S34 every setup asked for a winner                 -> 1 red (the readings row)
//   S35 only the ship's wins asked about               -> 1 red (the readings row)
//   S36 the ship's rounds and damage swapped           -> 1 red (seed 15)
//   S37 a fight counted twice for one missing          -> 1 red (the missing-fight row)
//   S38 a fight counted twice besides                  -> 1 red (the missing-fight row)
//   S39 a share dropped                                -> 1 red (the arms row)
//   S40 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   All forty went red the first time.
// AND 2026-12-25, when the page took the fix (brain/flyGunnerAim.mjs, Keith: "Put it on the page"), on temporary copies of that module, the tool and this gate beside a control copy that stayed green, each 2 red, the weights row and seed 15:
//   Z1 the pitch left in | Z2 the yaw's bias | Z3 the yaw's weight | Z4 the trigger's bias taken too | Z5 half of it left | Z6 the weights it is given written on | Z7 the other's correction not given. The page's own breaks are in
//   battleshipPage-selfcheck.mjs.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./battleshipFlyAim.mjs";
import * as BT from "./battleshipTrained.mjs";
import { aimAhead } from "../../brain/fighterAimAhead.mjs";
import { trimAim } from "../../brain/fighterTrimAim.mjs";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as P6 from "../../brain/pilot6dofPolicy.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as FA from "../../brain/flyGunnerAim.mjs";
import * as RB from "../../physics/mechanics/rigidBody6dof.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["bow", "beam", "stern", "swarm"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
// what is registered, written out again: the hand, the attackers dealt in turn, how many and the sight
const WAS = { fixpd: ["fix", "a", 8, "middle"], fixmix: ["fix", "asl", 8, "middle"], fixleague: ["fix", "l", 7, "middle"], fixshipped: ["fix", "s", 9, "regular"], fixregular: ["fix", "a", 8, "regular"], fixace: ["fix", "a", 8, "ace"], flyregular: ["fly", "a", 8, "regular"], flyace: ["fly", "a", 8, "ace"], ruleoff: ["ruleoff", "a", 8, "regular"] }, SU = Object.keys(WAS);
const SIGHT = { ace: { delay: 0.25, sigma: 0.012, observe: { window: 0.6, sigmaRange: 0.004 } }, regular: { delay: 0.4, sigma: 0.03, observe: { window: 0.6, sigmaRange: 0.01 } }, middle: { delay: 0.44, sigma: 0.036, observe: { window: 0.58, sigmaRange: 0.012 } } };
// the fights built by hand, not through the tool. The networks are the trained one and the rule's as they come, and what each says is changed on its way out: the mended fruit fly's word on the aim is dropped, and the rule is given what the
// trained one's says, worked out from its three numbers (its first hidden unit is the rule's flag, 1 or 0, there)
const FLY = W32("seatGunnerWeightsDefault.json"), OUT0 = 12 * 34 + 34 + 313, [TO_YAW, YAW, PITCH] = [FLY[OUT0], FLY[OUT0 + 102], FLY[OUT0 + 103]];
const said = (change) => ({ ...SG, gunnerFactory: (w, sight, o) => (seat, k) => { const g = SG.gunnerFactory(w, sight, o)(seat, k), finish = g.finish; g.finish = (prep, y) => finish(prep, y && change(prep.x, y)); return g; } });
const NET = { fix: { module: said((x, y) => [0, 0, y[2]]), weights: FLY }, fly: { module: SG, weights: FLY }, ruleoff: { module: said((x, y) => [Math.tanh(Math.fround(TO_YAW * x[3] + YAW)), Math.tanh(PITCH), y[2]]), weights: SG.handWeights() } };
const FLIER = { a: aimAhead(0.6), s: P6.pilotFor(W32("pilot6dofWeightsDefault-d18.json")), l: trimAim(P6.pilotFor(W32("pilot6dofWeightsLeague-d18.json")), [0, -0.03, -0.055]) };
const hand = (a) => { const i = a.indexOf("-"), [h, who, n, sight] = WAS[a.slice(0, i)]; RB.setOrientationDefault("rk4"); const A = BS.build(15, a.slice(i + 1), { fighters: n, gunners: SIGHT[sight], network: NET[h] }).arena, S = A.crafts[0]; A.crafts.slice(1).forEach((c, j) => { c.pilot = FLIER[who[j % who.length]]; });
    while (!A.done) SA.stepSpaceArena(A); const F = A.crafts.slice(1), up = F.filter((c) => !c.dead).length; return J([S.dead ? (up ? "fighters" : "none") : up ? "none" : "ship", F.filter((c) => c.status === "destroyed").length, F.filter((c) => c.status === "rammed").length, up, Math.max(0, S.hp), F.map((c) => c.gun.fired), A.i, S.seats.reduce((q, s) => q + s.state.gun.fired, 0), S.hits]); }, ends = (f) => J([f.winner, f.killed, f.rammed, f.flying, f.hp, f.fired, f.tick, f.shipFired, f.shipDamage]);
// every setup is flown from two of its four starts, in turn, by the tool and by hand; every fight is its own, so four threads share them, dealt a step on in every four
const BUILT = T.ARMS.filter((a) => { const S = T.ARM_SPECS[a]; return (T.SETUPS.indexOf(S.setup) + KINDS.indexOf(S.kind)) % 2 === 0; }), JOBS = BUILT.flatMap((a) => [["fly", a], ["hand", a]]), THREADS = 4, FLYJOB = { fly: (a) => T.flyArm(15, a), hand };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => ((i + Math.floor(i / THREADS)) % THREADS === workerData ? [[`${f} ${a}`, FLYJOB[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const page = noComments(fs.readFileSync(path.join(ENG, "space-battleship.html"), "utf8")), N = fs.readFileSync(path.join(ENG, "..", "docs", "BATTLESHIP-FLY-AIM.md"), "utf8").replace(/\s+/g, " ");
ok("!! seeds 14901-15028, above every earlier round's; nine setups x four attacks, as registered, the first four the ones asked for a fair fight; the shares are the seeds, each once; 120 s; 12 wins each way and 128 to 384 in all, 64 left open, 51 more a step, 26 fewer, 128 for the rule spoiled",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 14901 + i)) && Math.max(...BT.SEEDS) < T.SEEDS[0] && J(T.SETUPS) === J(SU) && J(T.FOUR) === J(["fixpd", "fixmix", "fixleague", "fixshipped"]) && J(T.ARMS) === J(SU.flatMap((s) => KINDS.map((k) => `${s}-${k}`))) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && J([T.SECONDS, T.LEAST, T.TOTAL, T.OPEN_AT_MOST, T.HELPS, T.HURTS, T.SPOILED]) === J([120, 12, [128, 384], 64, 51, 26, 128]) && path.basename(T.OUT) === "battleship-fly-aim.json");
ok("the registration says the same", /Fresh seeds 14901-15028 \(128\)\. 36 arms, 4608 fights/.test(N) && /from each start each side wins at least 12 of 128, and in all each side wins between 128 and 384 of 512/.test(N) && /at least 51 of 512 more in FIX-REGULAR than in FIX-PD, and at least 51 more in FIX-ACE than in FIX-REGULAR/.test(N) && /at least 26 of 512 fewer in FLY-ACE than in FLY-REGULAR/.test(N) && /at most 128 of 512 in RULE-OFF/.test(N) && /in each of the four of reading 1 at most 64 of 512 have none/.test(N) &&
    /three weights that make its correction are set to nought: the two output biases of the yaw and the pitch, and the weight from its first hidden unit to the yaw\./.test(N) && /\*\*FIX-PD\*\* \(the autopilot's eight\), \*\*FIX-MIX\*\* \(eight of the mix\) and \*\*FIX-LEAGUE\*\* \(the league-trained pilot's seven\) at `middle`, and \*\*FIX-SHIPPED\*\* \(the shipped pilot's nine\) at `regular`/.test(N) && /with the fruit fly's correction put in, against the autopilot's eight at `regular`/.test(N));
// the three weights: what they do to what the network says, over states that differ in every feature
const mended = FA.withAim(FLY), spoiled = FA.withAim(SG.handWeights(), FLY), differ = (a, b) => [...a].flatMap((v, i) => (v === b[i] ? [] : [i])), X = Array.from({ length: 64 }, (_, i) => Array.from({ length: 12 }, (_, f) => (f === 0 ? 1 : f === 3 || f >= 10 ? (i >> (f % 5)) & 1 : Math.sin(7 * i + 3 * f)))), on = (w) => X.map((x) => SG.forward(w, x)), [oF, oM, oH, oS] = [FLY, mended, SG.handWeights(), spoiled].map(on);
ok("!! the correction is three weights: with them out the trained network's word on the aim is nought on both axes, whatever it is shown, and its trigger is as it was; as it comes its pitch is the same always, 0.030 rad, and its yaw between 0.007 and 0.017; the rule given them says that and its own trigger; the trained weights and the rule's are not written on",
    J(FA.AIM_WEIGHTS) === J([755, 857, 858]) && J(differ(mended, FLY)) === J([755, 857, 858]) && J(differ(spoiled, SG.handWeights())) === J([755, 857, 858]) && oM.every((y, i) => y[0] === 0 && y[1] === 0 && y[2] === oF[i][2]) && new Set(oF.map((y) => y[1])).size === 1 && Math.abs(SG.AIM_GAIN * oF[0][1] - 0.0305) < 1e-4 && oF.every((y) => SG.AIM_GAIN * y[0] > 0.007 && SG.AIM_GAIN * y[0] < 0.017) && Math.max(...oF.map((y) => y[0])) > Math.min(...oF.map((y) => y[0])) &&
    oS.every((y, i) => y[1] === oF[0][1] && y[0] > 0 && y[2] === oH[i][2]) && FLY[755] !== 0 && T.HANDS.fly.weights.every((v, i) => v === FLY[i]), `yaw ${(SG.AIM_GAIN * Math.min(...oF.map((y) => y[0]))).toFixed(4)} to ${(SG.AIM_GAIN * Math.max(...oF.map((y) => y[0]))).toFixed(4)}, pitch ${(SG.AIM_GAIN * oF[0][1]).toFixed(4)}`);
RB.setOrientationDefault("euler"); const FT = SU.map((s) => T.armArena(15, `${s}-bow`)), step = RB.orientationDefault(), near = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]), WANT = { fix: mended, fly: FLY, ruleoff: spoiled };
ok("!! the page offers this hand from this file, and the four choices of attackers, the autopilot aiming ahead and the league-trained one trimmed; its fight is the module's 120 s and the engine's own rotation step; the tool sets that step whatever the process had; and each setup is what is registered: one network in all thirteen seats, the sight's numbers, and that many fighters with those pilots dealt in turn",
    /id: "fly", label: "[^"]*", mod: SG, policy: "seatGunnerPolicy", file: "\/brain\/seatGunnerWeightsDefault\.json"/.test(page) && /id: "pd", fn: AA\.aimAhead\(\)/.test(page) && /id: "league",[^\n]*trim: true \}/.test(page) && /mix: \["pd", "shipped", "league"\]/.test(page) && !/rigidBody6dofEuler|setOrientationDefault/.test(page) && BS.SECONDS === 120 && step === "rk4" && J(Object.keys(T.HANDS)) === J(["fly", "fix", "ruleoff"]) &&
    SU.every((s, i) => { const [h, who, n, sight] = WAS[s], F = FT[i], Q = F.arena.crafts.slice(1).map((c) => c.pilot), P = { a: BT.PILOTS.pd[0], s: BT.PILOTS.shipped[0], l: BT.PILOTS.league[0] }; return J(F.gunnerOptions) === J({ ...BS.SHARED, ...SIGHT[sight] }) && F.seatHands.length === 13 && F.seatHands.every((q) => q.net && q.net.module === SG && near(q.net.weights, WANT[h])) && Q.length === n && Q.every((p, j) => p === P[who[j % who.length]]) && [0, 2, 3].every((k) => T.FLOWN[s][k] === WAS[s][k]); }), `step ${step}`);
const tool = noComments(fs.readFileSync(path.join(HERE, "battleshipFlyAim.mjs"), "utf8"));
ok("!! the page's trained fruit fly is this one (2026-12-25, Keith: \"Put it on the page\"): the module's fix, which the tool flies too, put on that hand's own file as it is loaded and on no other, an imported one with the rest; and one table of pairs for both trained hands, with the round's four",
    /import \* as FA from "\/brain\/flyGunnerAim\.mjs"/.test(page) && (page.match(/mend: true/g) || []).length === 1 && /id: "fly",[^\n]*file: "\/brain\/seatGunnerWeightsDefault\.json", mend: true \}/.test(page) && /h\.mend && url === h\.file \? FA\.withAim\(r\.weights\) : r\.weights/.test(page) && (page.match(/FA\./g) || []).length === 1 && /fly: TRAINED_PAIRS, mlp: TRAINED_PAIRS/.test(page) &&
    T.FOUR.every((s) => { const [, p, n, g] = T.FLOWN[s]; return new RegExp(`${p}: \\{ gunners: "${g}", fighters: ${n} \\}`).test(page.slice(page.indexOf("TRAINED_PAIRS = "), page.indexOf("const FAIR"))); }) && /import \{ withAim \} from /.test(tool) && !/(?:const|function) (?:withAim|AIM_WEIGHTS)\b/.test(tool));
const all = BUILT.map((a) => got("fly", a)), told = all.map((f) => `${f.arm}:${f.winner}:${f.killed}:${f.flying}:${Math.round(f.hp)}:${f.shipFired}:${f.shipDamage}:${f.fired.join("/")}:${f.tick}`);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every setup is the page's fight built by hand, from two starts each, the correction dropped or put in on its way out of the network and not in its weights; the winner, the attackers shot down and still flying, the ship's hit points left, the rounds it fired and the damage it did, the rounds each attacker fired and the tick as written",
    BUILT.length === 18 && KINDS.every((k) => BUILT.some((a) => a.endsWith(k))) && SU.every((s) => BUILT.filter((a) => T.ARM_SPECS[a].setup === s).length === 2) && BUILT.every((a) => ends(got("fly", a)) === got("hand", a)) && J(told) === J("fixpd-bow:fighters:3:5:0:1030:800:10/14/0/9/17/13/8/15:603 fixpd-stern:fighters:2:6:0:614:580:6/14/16/4/16/11/3/17:575 fixmix-beam:fighters:7:1:0:2873:820:9/11/11/12/7/17/11/8:1879 fixmix-swarm:fighters:4:4:0:1179:910:10/14/4/6/12/16/7/15:599 fixleague-bow:ship:7:0:78:1901:1030:13/14/1/12/18/12/10:1705 fixleague-stern:fighters:2:5:0:605:530:9/17/17/6/17/14/5:575 fixshipped-beam:ship:9:0:312:2182:960:6/9/8/10/7/6/8/8/9:1487 fixshipped-swarm:fighters:2:7:0:1128:670:8/14/5/4/14/12/5/15/11:556 fixregular-bow:ship:8:0:78:1103:1130:8/9/1/10/15/13/9/15:660 fixregular-stern:fighters:3:5:0:647:690:8/15/16/6/9/11/5/17:593 fixace-beam:ship:8:0:1500:971:840:0/0/0/0/0/0/0/0:549 fixace-swarm:ship:8:0:1500:982:860:0/0/0/0/0/0/0/0:544 flyregular-bow:fighters:3:5:0:946:710:6/14/15/4/17/12/3/15:560 flyregular-stern:fighters:1:7:0:622:540:6/14/16/4/16/11/3/17:575 flyace-beam:fighters:1:7:0:1222:160:9/11/8/10/10/16/11/9:619 flyace-swarm:fighters:2:6:0:1189:670:8/15/7/4/14/13/5/18:583 ruleoff-bow:fighters:3:5:0:397:720:10/14/2/8/17/13/7/15:595 ruleoff-stern:fighters:1:7:0:198:530:6/14/16/4/16/11/3/17:575".split(" ")), told.join(" "));
// planted worlds: setup -> { ship, attackers: wins per start }
const same = (n) => [n, n, n, n], D0 = { fixpd: [same(50), same(78)], fixmix: [[12, 92, 92, 92], [100, 20, 20, 20]], fixleague: [same(32), same(96)], fixshipped: [same(96), same(32)], fixregular: [[63, 63, 63, 62], same(30)], fixace: [[76, 76, 75, 75], same(30)], flyregular: [same(25), same(30)], flyace: [[19, 19, 18, 18], same(30)], ruleoff: [same(32), same(30)] };
const W = (o = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], k = KINDS.indexOf(S.kind), [ship, att] = o[S.setup] ?? D0[S.setup], s = ship[k], a = att[k]; if (s + a > 128) throw new Error(`planted ${arm}: ${s + a} winners of 128`);
    return T.SEEDS.map((seed, i) => ({ seed, arm, winner: i < s ? "ship" : i < s + a ? "fighters" : "none", killed: i % 9, rammed: i < 3 ? 1 : 0, flying: 0, hp: 10 * i, fired: [1], tick: 900 + 30 * i, shipFired: 200, shipDamage: 60 + 10 * SU.indexOf(S.setup) })); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], R = (o) => T.reading(W(o)), YES = ["THE MENDED FRUIT FLY'S FOUR ARE FAIR FIGHTS", "MENDED, A SHARPER SIGHT HELPS IT", "AS IT IS, A SHARPER SIGHT HURTS IT", "THE CORRECTION IS WHAT DOES IT", "NEARLY EVERY FIGHT HAS A WINNER"];
const Ry = R(), Rn = R({ fixpd: [[51, 50, 50, 50], [77, 78, 78, 78]], fixmix: [[12, 92, 92, 92], [99, 20, 20, 20]], fixleague: [[31, 32, 32, 32], [97, 96, 96, 96]], flyace: [[19, 19, 19, 18], same(30)], ruleoff: [[33, 32, 32, 32], same(30)] }), Rm = R({ fixmix: [[11, 92, 92, 92], [101, 20, 20, 20]], fixshipped: [[100, 90, 90, 90], [11, 38, 38, 38]], fixace: [[76, 75, 75, 75], same(30)], flyregular: [[24, 25, 25, 25], same(30)] });
ok("the readings: 12 wins from a start, 128 and 384 in all, 51 more a step, 26 fewer, 128 for the rule spoiled and 64 left open name all five; one past each says what fails and by how much, at either step, in one pair or two; the five setups that are not pairs are asked neither for a fair fight nor for a winner",
    J(rr(Ry)) === J(YES) && Ry.total.fixleague.ship === 128 && Ry.total.fixleague.attackers === 384 && Ry.total.fixmix.neither === 64 && Ry.total.fixregular.ship - Ry.total.fixpd.ship === 51 && Ry.total.fixace.ship - Ry.total.fixregular.ship === 51 && Ry.total.flyregular.ship - Ry.total.flyace.ship === 26 && Ry.total.ruleoff.ship === 128 && Ry.total.ruleoff.neither === 264 && J(T.report(W())) === J(Ry.per) &&
    Ry.per["fixpd-bow"].medianKilled === 4 && Ry.per["fixpd-bow"].rammed === 3 && Ry.per["fixpd-bow"].medianHp === 635 && Ry.per["fixpd-bow"].medianS === 93.5 && Ry.per["fixace-bow"].shipFired === 25600 && Ry.per["fixace-bow"].shipDamage === 14080 && J(Object.values(Ry.per100)) === J(SU.map((_, i) => 30 + 5 * i)) &&
    J(rr(Rn)) === J(["NOT SHOWN (fixleague, wins -- the ship 127 in all; the attackers 385 in all)", "NOT SHOWN (the ship wins 201 of 512 at middle, 251 at regular and 302 at ace)", "NOT SHOWN (the ship wins 100 of 512 at regular and 75 at ace)", "NOT SHOWN (the rule with it wins 129 of 512)", "NOT SHOWN (fixmix: 65 of 512 have none)"]) &&
    J(rr(Rm)) === J(["NOT SHOWN (fixmix, wins -- bow: the ship 11 | fixshipped, wins -- bow: the attackers 11; the attackers 125 in all)", "NOT SHOWN (the ship wins 200 of 512 at middle, 251 at regular and 301 at ace)", "NOT SHOWN (the ship wins 99 of 512 at regular and 74 at ace)", YES[3], YES[4]]), J([Ry, Rn, Rm].map(rr)));
const Rv = [W().slice(0, -1), [...W().slice(0, -1), W()[0]], [...W(), W()[0]], W().map((f, i, F) => (i === F.length - 1 ? { ...f, seed: 21 } : f))].map((F) => T.reading(F));
ok("a missing fight, one counted twice in its place or besides, and one of another seed VOID everything", Rv.every((r) => !r.valid && rr(r).every((x) => x === "VOID")));
const src = noComments(fs.readFileSync(path.join(HERE, "battleshipFlyAim.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8"), threw = (() => { try { T.flyArm(15, "fixpd-below"); return null; } catch (e) { return e.message; } })();
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm fixpd-below/.test(threw || "") && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
