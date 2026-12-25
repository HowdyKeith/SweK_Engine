// WebGLEngine/tools/ship/battleshipLeague-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/battleshipLeague.mjs (docs/BATTLESHIP-LEAGUE.md). Run: node tools/ship/battleshipLeague-selfcheck.mjs (~3 s in four threads; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-24, before any fight of the round, each restored after:
//   K1 a used seed                                     -> 1 red (the arms row)
//   K2 the trim about the other axis                   -> 3 red (the registration row, the trim row, seed 15)
//   K3 the trim the other way                          -> 3 red (the registration row, the trim row, seed 15)
//   K4 in the world's frame, not the fighter's         -> 2 red (the trim row, seed 15)
//   K5 the line from the ship, not to it               -> 2 red (the trim row, seed 15)
//   K6 trimmed on the way in too                       -> 2 red (the trim row, seed 15)
//   K7 trimmed at the strafing range itself            -> 1 red (the trim row)
//   K8 whether to fire asked of the point              -> 2 red (the trim row, seed 15)
//   K9 the thrust as it was                            -> 1 red (the trim row)
//   K10 the ship's speed lost                          -> 2 red (the trim row, seed 15)
//   K11 the untrimmed seven trimmed                    -> 2 red (the page row, seed 15)
//   K12 seven untrimmed where trimmed                  -> 1 red (seed 15)
//   K13 0.9 of it, not 0.8                             -> 1 red (seed 15)
//   K14 1.1 of it, not 1.2                             -> 1 red (seed 15)
//   K15 the eight seven                                -> 3 red (the arms row, the page row, seed 15)
//   K16 the seven eight                                -> 3 red (the arms row, the page row, seed 15)
//   K17 the mix's autopilot half a second ahead        -> 1 red (seed 15)
//   K18 the trimmed mix without its trim               -> 2 red (the page row, seed 15)
//   K19 the mix trimmed too                            -> 2 red (the page row, seed 15)
//   K20 its shipped pilot trimmed                      -> 2 red (the page row, seed 15)
//   K21 whatever step the process had                  -> 1 red (the page row)
//   K22 middle gunners                                 -> 2 red (the page row, seed 15)
//   K23 20 s                                           -> 2 red (the arms row, seed 15)
//   K24 fair with 11                                   -> 2 red (the arms row, the readings row)
//   K25 fair from 127 in all                           -> 2 red (the arms row, the readings row)
//   K26 fair to 385 in all                             -> 2 red (the arms row, the readings row)
//   K27 13 of the untrimmed let through                -> 2 red (the arms row, the readings row)
//   K28 27 of the mix let through                      -> 2 red (the arms row, the readings row)
//   K29 twice the rounds are enough                    -> 2 red (the arms row, the readings row)
//   K30 the mix not asked about                        -> 1 red (the readings row)
//   K31 the untrimmed seven not asked about            -> 1 red (the readings row)
//   K32 the rounds not asked about                     -> 1 red (the readings row)
//   K33 one neighbour asked about                      -> 1 red (the readings row)
//   K34 the other neighbour alone                      -> 1 red (the readings row)
//   K35 only the ship's wins asked about               -> 1 red (the readings row)
//   K36 reading 1 on a neighbour                       -> 1 red (the readings row)
//   K37 reading 2 on the mix as it is                  -> 1 red (the readings row)
//   K38 384 of the eight let through                   -> 1 red (the readings row)
//   K39 the rounds of the mix's pilots muddled         -> 1 red (the readings row)
//   K40 a fight counted twice for one missing          -> 1 red (the missing-fight row)
//   K41 a fight counted twice besides                  -> 1 red (the missing-fight row)
//   K42 a share dropped                                -> 1 red (the arms row)
//   K43 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   All forty-three went red the first time.
// AND 2026-12-24, when the page took the trim (brain/fighterTrimAim.mjs, Keith: "Put it on the page"), on temporary copies of that module, the tool and this gate beside a control copy that stayed green: X1 a tenth less of it 4 | X2 about the
//   other axis 4 | X3 in the world's frame 2 | X4 on the way in too 3 | X5 at the strafing range itself 2 | X6 whether to fire asked of the point 2 | X7 the amount not passed on 2 | X8 a copy where nothing changes 2 | X9 the point
//   written on the ship 3 | X10 the ship's speed lost 3. The page's own breaks are in battleshipPage-selfcheck.mjs.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./battleshipLeague.mjs";
import * as BA from "./battleshipAim.mjs";
import { PILOT_FILES } from "./battleshipGuns.mjs";
import { aimAhead } from "../../brain/fighterAimAhead.mjs";
import * as TA from "../../brain/fighterTrimAim.mjs";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as P6 from "../../brain/pilot6dofPolicy.mjs";
import * as RB from "../../physics/mechanics/rigidBody6dof.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["bow", "beam", "stern", "swarm"], SU = ["league7", "trim7", "less7", "more7", "trim8", "mix", "mixtrim"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
// the fights built by hand, not through the tool: the league pilot straight from its weights (its twelve features, its five outputs), the trim worked in the fighter's own frame and turned out again, the strafe told by the arena's own mode
const WL = W32("pilot6dofWeightsLeague-d18.json"), SHIPPED = P6.pilotFor(W32("pilot6dofWeightsDefault-d18.json")), BY = { league7: [7, 0], trim7: [7, 1], less7: [7, 0.8], more7: [7, 1.2], trim8: [8, 1], mix: [8, 0], mixtrim: [8, 1] }, Y = -0.03, Z = -0.055;
const hand = (a) => { const i = a.indexOf("-"), setup = a.slice(0, i), [n, k] = BY[setup], mixed = setup.startsWith("mix"); RB.setOrientationDefault("rk4"); const A = BS.build(15, a.slice(i + 1), { fighters: n }).arena, S = A.crafts[0];
    A.crafts.slice(1).forEach((c, j) => { if (mixed && j % 3 < 2) { c.pilot = j % 3 ? SHIPPED : aimAhead(0.6); return; }
        c.pilot = (b, t, o) => { const said = P6.forward(WL, P6.features(b, t, o)); let y = said; if (k && c.mode === "strafe") { const [x0, y0, z0] = RB.worldToBody(b.q, t.pos.map((v, q) => v - b.pos[q])), at = [x0 + k * (Y * z0 - Z * y0), y0 + k * Z * x0, z0 - k * Y * x0]; y = P6.forward(WL, P6.features(b, { pos: RB.rotateByQuat(b.q, at).map((v, q) => v + b.pos[q]), vel: t.vel }, o)); }
            return { torqueBody: [0, 1, 2].map((q) => b.I[q] * P6.TORQUE_GAIN * y[q]), thrust: y[3] > 0 ? o.thrustForce : 0, firing: said[4] > 0 }; }; });
    while (!A.done) SA.stepSpaceArena(A); const F = A.crafts.slice(1), up = F.filter((c) => !c.dead).length; return J([S.dead ? (up ? "fighters" : "none") : up ? "none" : "ship", F.filter((c) => c.status === "destroyed").length, F.filter((c) => c.status === "rammed").length, up, Math.max(0, S.hp), F.map((c) => c.gun.fired), A.i]); }, ends = (f) => J([f.winner, f.killed, f.rammed, f.flying, f.hp, f.fired, f.tick]);
// every setup is flown from two of its four starts, in turn, by the tool and by hand; every fight is its own, so four threads share them, dealt a step on in every four
const BUILT = T.ARMS.filter((a) => { const S = T.ARM_SPECS[a]; return (T.SETUPS.indexOf(S.setup) + KINDS.indexOf(S.kind)) % 2 === 0; }), JOBS = BUILT.flatMap((a) => [["fly", a], ["hand", a]]), THREADS = 4, FLYJOB = { fly: (a) => T.flyArm(15, a), hand };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => ((i + Math.floor(i / THREADS)) % THREADS === workerData ? [[`${f} ${a}`, FLYJOB[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const page = noComments(fs.readFileSync(path.join(ENG, "space-battleship.html"), "utf8")), N = fs.readFileSync(path.join(ENG, "..", "docs", "BATTLESHIP-LEAGUE.md"), "utf8").replace(/\s+/g, " ");
ok("!! seeds 14501-14628, above every earlier round's; seven setups x four attacks, as registered; the shares are the seeds, each once; seven, seven, seven, seven, eight, eight and eight attackers, 120 s; 12 wins each way and 128 to 384 in all, 12 and 26 of the untrimmed, two and a half times the rounds",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 14501 + i)) && Math.max(...BA.SEEDS) < T.SEEDS[0] && J(T.SETUPS) === J(SU) && J(T.ARMS) === J(SU.flatMap((s) => KINDS.map((k) => `${s}-${k}`))) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && J(SU.map((s) => T.FLOWN[s][0])) === J([7, 7, 7, 7, 8, 8, 8]) && J([T.SECONDS, T.LEAST, T.TOTAL, T.FEW, T.FEW_MIX, T.TIMES]) === J([120, 12, [128, 384], 12, 26, 2.5]) && path.basename(T.OUT) === "battleship-league.json");
ok("the registration says the same", /Fresh seeds 14501-14628 \(128\)\. 28 arms, 3584 fights/.test(N) && /from each start each side wins at least 12 of 128, and in all each side wins between 128 and 384 of 512/.test(N) && /at most 12 of LEAGUE-7's 512 and at most 26 of MIX's, and TRIM-7's attackers fire at least 2\.5 times the rounds LEAGUE-7's do/.test(N) && /if LESS-7 and MORE-7 are both fair\./.test(N) && /if TRIM-8's attackers win more than 384 of 512/.test(N) &&
    /moved by E x r, where r is the line from the fighter to that centre and E the angle \(0, -0\.030, -0\.055\) rad in the fighter's own frame/.test(N) && /For whether to fire it is shown the ship as it is, as today/.test(N) && /seven, with 0\.8 and 1\.2 times the trim/.test(N) && J(TA.TRIM) === J([0, Y, Z]));
RB.setOrientationDefault("euler"); const G15 = T.armArena(15, "trim7-bow"), step = RB.orientationDefault(), pilots = (s) => T.armArena(15, `${s}-bow`).arena.crafts.slice(1).map((c) => c.pilot), one = (s, n) => ((P) => P.length === n && new Set(P).size === 1 && P[0] === T.FLOWN[s][1][0])(pilots(s)), dealt = (s) => ((P) => P.length === 8 && P.every((p, i) => p === T.FLOWN[s][1][i % 3]) && new Set(P).size === 3)(pilots(s));
ok("!! the page flies this pilot's file, and a mix of its autopilot aiming ahead, the shipped pilot and this one in turn, against the gunners it opens with, the module's 120 s and the engine's own rotation step; the tool sets that step whatever the process had; seven or eight of one pilot, and the mixes dealt in turn with only their third pilot changed",
    /id: "league", label: "[^"]*", file: "\/brain\/pilot6dofWeightsLeague-d18\.json"/.test(page) && PILOT_FILES.league === "pilot6dofWeightsLeague-d18.json" && /mix: \["pd", "shipped", "league"\]/.test(page) && /id: "pd", fn: AA\.aimAhead\(\)/.test(page) && BS.DEFAULT_GUNNERS === "regular" && !/rigidBody6dofEuler|setOrientationDefault/.test(page) && BS.FIGHTERS === 8 && BS.SECONDS === 120 && step === "rk4" && J(G15.gunnerOptions) === J({ ...BS.SHARED, ...BS.GUNNERS.regular }) &&
    one("league7", 7) && one("trim7", 7) && one("less7", 7) && one("more7", 7) && one("trim8", 8) && dealt("mix") && dealt("mixtrim") && [0, 1].every((i) => T.FLOWN.mix[1][i] === T.FLOWN.mixtrim[1][i]) && T.FLOWN.mix[1][2] === T.FLOWN.league7[1][0] && T.FLOWN.mixtrim[1][2] !== T.FLOWN.mix[1][2], `step ${step}`);
// the trim by itself: a pilot that only says what it was shown, a fighter at rest at the origin with its nose on a ship 100 off, level or rolled a quarter turn
const at0 = { pos: [0, 0, 0], vel: [0, 0, 0], q: [1, 0, 0, 0], w: [0, 0, 0], I: [1, 1, 1] }, rolled = { ...at0, q: [Math.SQRT1_2, Math.SQRT1_2, 0, 0] }, off = { ...at0, pos: [0, 0, 50] }, ship = { pos: [100, 0, 0], vel: [3, 4, 5] }, strafe = { ...SA.AUTOPILOT, standoff: 1e9 };
const seen = [], says = (b, t, o) => { seen.push([t.pos, t.vel, o]); return { torqueBody: t.pos, thrust: 1000 + t.pos[1], firing: t === ship, range: 1, facingCos: 1 }; }, TR = TA.trimAim(says), rnd = (v) => J(v.map((x) => Number(x.toFixed(9)))), level = TR(at0, ship, strafe), roll = TR(rolled, ship, strafe), above = TR(off, ship, strafe), calm = [SA.AUTOPILOT, { ...SA.AUTOPILOT, standoff: SA.STRAFE_RANGE }, undefined].map((o) => { seen.length = 0; const d = TR(at0, ship, o); return seen.length === 1 && seen[0][0] === ship.pos && d.torqueBody === ship.pos && d.firing; }), half = TA.trimAim(says, TA.TRIM.map((v) => v / 2))(at0, ship, strafe);
ok("!! the trim: a strafing fighter's turning and thrust are asked for a point 5.5 to one side of a ship 100 off and 3 above it, in the fighter's own frame, so that they turn with its roll, and half the trim half as far; whether it fires is asked of the ship as it is; the ship's speed goes with the point and the ship itself is not moved; a fighter that does not strafe is asked once, and is the pilot's own to the bit",
    rnd(level.torqueBody) === "[100,-5.5,3]" && rnd([level.thrust]) === "[994.5]" && level.firing === true && rnd(roll.torqueBody) === "[100,-3,-5.5]" && roll.firing === true && rnd(above.torqueBody) === "[101.5,-5.5,3]" && rnd(half.torqueBody) === "[100,-2.75,1.5]" && calm.every(Boolean) && (() => { seen.length = 0; TR(at0, ship, strafe); return seen.length === 2 && seen.every(([, v, o]) => v === ship.vel && o === strafe); })() && J(ship) === J({ pos: [100, 0, 0], vel: [3, 4, 5] }), J([level.torqueBody, roll.torqueBody, above.torqueBody]));
const TP = (o, trim) => TA.trimmedPoint(at0, ship, o, trim), tool = noComments(fs.readFileSync(path.join(HERE, "battleshipLeague.mjs"), "utf8"));
ok("!! the page's league-trained pilot is this one (2026-12-24, Keith: \"Put it on the page\"): the module's trim, which the tool flies too, on that pilot's file and no other, alone and in the mix, with the seven fighters of the round; the point its network is shown is the ship itself, the same object, for a fighter that does not strafe, and is told apart from it for one that does",
    TP(SA.AUTOPILOT) === ship && TP() === ship && TP({ ...SA.AUTOPILOT, standoff: SA.STRAFE_RANGE }) === ship && rnd(TP(strafe).pos) === "[100,-5.5,3]" && TP(strafe).vel === ship.vel && rnd(TP(strafe, [0, 0, 0.01]).pos) === "[100,1,0]" && J(ship) === J({ pos: [100, 0, 0], vel: [3, 4, 5] }) &&
    /import \* as TA from "\/brain\/fighterTrimAim\.mjs"/.test(page) && (page.match(/trim: true/g) || []).length === 1 && /id: "league",[^\n]*file: "\/brain\/pilot6dofWeightsLeague-d18\.json", trim: true \}/.test(page) && /fn: c\.trim \? TA\.trimAim\(P6\.pilotFor\(w\)\) : P6\.pilotFor\(w\)/.test(page) && /rule: \{[^\n]*league: \{ fighters: 7 \} \}/.test(page) && T.FLOWN.trim7[0] === 7 && /import \{ TRIM, trimAim \} from /.test(tool) && !/(?:const|function) (?:TRIM|trimAim)\b/.test(tool), J(TP(strafe)));
const all = BUILT.map((a) => got("fly", a));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every setup is the page's fight built by hand, from two starts each, the trim written another way; the winner, the attackers shot down and still flying, the ship's hit points left, the rounds each attacker fired and the tick as written",
    BUILT.length === 14 && KINDS.every((k) => BUILT.some((a) => a.endsWith(k))) && SU.every((s) => BUILT.filter((a) => T.ARM_SPECS[a].setup === s).length === 2) && BUILT.every((a) => ends(got("fly", a)) === got("hand", a)) && J(all.map((f) => `${f.arm}:${f.winner}:${f.killed}:${f.flying}:${Math.round(f.hp)}:${f.fired.join("/")}:${f.tick}`)) === J("league7-bow:ship:7:0:1194:3/4/2/3/6/2/1:657 league7-stern:ship:7:0:1068:3/5/5/3/6/4/3:728 trim7-beam:ship:7:0:6:4/14/11/15/10/17/13:829 trim7-swarm:ship:7:0:6:9/17/5/13/14/16/12:681 less7-bow:ship:7:0:294:10/11/5/12/15/7/11:657 less7-stern:ship:7:0:6:13/10/18/11/15/13/10:728 more7-beam:ship:7:0:42:4/13/13/15/12/15/11:829 more7-swarm:ship:7:0:6:10/15/5/13/14/15/13:681 trim8-bow:fighters:4:4:0:8/14/5/5/18/14/5/17:552 trim8-stern:fighters:1:7:0:6/14/17/3/17/12/2/18:546 mix-beam:ship:8:0:366:9/9/4/12/7/6/11/8:824 mix-swarm:ship:8:0:42:10/14/4/11/14/4/10/15:709 mixtrim-bow:ship:8:0:24:10/13/5/10/13/12/9/12:691 mixtrim-stern:fighters:2:6:0:5/14/17/3/14/14/2/16:569".split(" ")), all.map((f) => `${f.arm}:${f.winner}:${f.killed}:${f.flying}:${Math.round(f.hp)}:${f.fired.join("/")}:${f.tick}`).join(" "));
// planted worlds: setup -> { ship, attackers: wins per start, silent: attackers that fire nothing per start, extra: rounds beyond one each, given to the last attacker of all }
const same = (n) => [n, n, n, n], FULL = 7 * 512, D0 = { league7: { ship: [116, 128, 128, 128], attackers: [12, 0, 0, 0] }, trim7: { ship: [12, 38, 39, 39], attackers: [116, 90, 89, 89], extra: 1.5 * FULL }, less7: { ship: same(96), attackers: same(32) }, more7: { ship: same(32), attackers: same(96) }, trim8: { ship: [31, 32, 32, 32], attackers: [97, 96, 96, 96] }, mix: { ship: [102, 128, 128, 128], attackers: [26, 0, 0, 0] }, mixtrim: { ship: [100, 100, 100, 84], attackers: [28, 28, 28, 44] } };
const W = (o = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], k = KINDS.indexOf(S.kind), n = BY[S.setup][0], q = { silent: same(0), extra: 0, ...D0[S.setup], ...(o[S.setup] ?? {}) }, s = q.ship[k], a = q.attackers[k]; if (s + a > 128) throw new Error(`planted ${arm}: ${s + a} winners of 128`);
    return T.SEEDS.map((seed, i) => ({ seed, arm, winner: i < s ? "ship" : i < s + a ? "fighters" : "none", killed: i % 9, rammed: i < 3 ? 1 : 0, flying: 0, hp: 10 * i, fired: Array.from({ length: n }, (_, j) => (n * i + j < q.silent[k] ? 0 : 1 + (k === 3 && i === 127 && j === n - 1 ? q.extra : 0))), tick: 900 + 30 * i })); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], R = (o) => T.reading(W(o)), YES = ["SEVEN TRIMMED ARE A FAIR FIGHT", "THE TRIMMED MIX IS A FAIR FIGHT", "THE TRIM IS WHAT DOES IT", "NOT ON A KNIFE'S EDGE", "EIGHT ARE TOO MANY"];
const Ry = R(), Rn = R({ league7: { ship: [115, 128, 128, 128], attackers: [13, 0, 0, 0] }, trim7: { ship: [12, 38, 39, 38], attackers: [116, 90, 89, 90], extra: 1.5 * FULL }, less7: { ship: [97, 96, 96, 96], attackers: [31, 32, 32, 32] }, trim8: { ship: same(32), attackers: same(96) }, mixtrim: { ship: [117, 90, 90, 80], attackers: [11, 38, 38, 48] } });
const Rm = R({ trim7: { ship: [11, 60, 60, 60], attackers: same(68), extra: 1.5 * FULL - 1 }, more7: { ship: [11, 60, 60, 60], attackers: same(68) }, trim8: { ship: same(100), attackers: same(20) }, mixtrim: { ship: same(97), attackers: same(31), silent: [9, 0, 0, 0] } }), Rk = R({ mix: { ship: same(100), attackers: [27, 0, 0, 0] }, less7: { ship: [11, 70, 70, 70], attackers: same(50) }, more7: { ship: same(31), attackers: same(97) } });
ok("the readings: 12 wins from a start, 128 and 384 in all, 12 and 26 for the untrimmed, two and a half times the rounds and 385 for the eight name all five; one past each says what fails and by how much, in either neighbour or both",
    J(rr(Ry)) === J(YES) && Ry.total.trim7.attackers === 384 && Ry.total.trim7.ship === 128 && Ry.total.trim7.fired === 2.5 * FULL && Ry.total.league7.fired === FULL && Ry.total.mixtrim.attackers === 128 && Ry.total.trim8.attackers === 385 && J(Ry.fair) === J(["trim7", "less7", "more7", "mixtrim"]) && J(T.report(W())) === J(Ry.per) &&
    Ry.per["league7-bow"].medianKilled === 4 && Ry.per["league7-bow"].rammed === 3 && Ry.per["league7-bow"].medianHp === 635 && Ry.per["league7-bow"].medianS === 93.5 && Rm.per["mixtrim-bow"].silent === 9 && Rm.per["mixtrim-bow"].neither === 0 && Rm.total.trim8.neither === 32 && J(Rm.per["mixtrim-bow"].firedBy) === J([380, 381, 254]) && J(Ry.per["trim7-swarm"].firedBy) === J([896 + 1.5 * FULL]) &&
    J(rr(Rn)) === J(["NOT SHOWN (wins -- the ship 127 in all; the attackers 385 in all)", "NOT SHOWN (wins -- bow: the attackers 11)", "NOT SHOWN (untrimmed, seven win 13 of 512 and the mix 26; 8960 rounds against 3584)", "NOT SHOWN (0.8 of it, wins -- the ship 385 in all; the attackers 127 in all)", "NOT SHOWN (eight win 384 of 512)"]) &&
    J(rr(Rm)) === J(["NOT SHOWN (wins -- bow: the ship 11)", "NOT SHOWN (wins -- the ship 388 in all; the attackers 124 in all)", "NOT SHOWN (untrimmed, seven win 12 of 512 and the mix 26; 8959 rounds against 3584)", "NOT SHOWN (1.2 of it, wins -- bow: the ship 11)", "NOT SHOWN (eight win 80 of 512)"]) &&
    J(rr(Rk)) === J([YES[0], YES[1], "NOT SHOWN (untrimmed, seven win 12 of 512 and the mix 27; 8960 rounds against 3584)", "NOT SHOWN (0.8 of it, wins -- bow: the ship 11 | 1.2 of it, wins -- the ship 124 in all; the attackers 388 in all)", YES[4]]), J([Ry, Rn, Rm, Rk].map(rr)));
const Rv = [W().slice(0, -1), [...W().slice(0, -1), W()[0]], [...W(), W()[0]], W().map((f, i, F) => (i === F.length - 1 ? { ...f, seed: 21 } : f))].map((F) => T.reading(F));
ok("a missing fight, one counted twice in its place or besides, and one of another seed VOID everything", Rv.every((r) => !r.valid && rr(r).every((x) => x === "VOID")));
const src = noComments(fs.readFileSync(path.join(HERE, "battleshipLeague.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8"), threw = (() => { try { T.flyArm(15, "trim7-below"); return null; } catch (e) { return e.message; } })();
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm trim7-below/.test(threw || "") && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
