// WebGLEngine/tools/ship/battleshipAim-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/battleshipAim.mjs (docs/BATTLESHIP-AIM.md). Run: node tools/ship/battleshipAim-selfcheck.mjs (~2 s in four threads; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-24, before any fight of the round, each restored after:
//   J1 a used seed                                     -> 1 red (the arms row)
//   J2 0.5 s ahead, not 0.6                            -> 2 red (the arms row, seed 15)
//   J3 behind, not ahead                               -> 2 red (the aim row, seed 15)
//   J4 its closing speed not taken out                 -> 2 red (the aim row, seed 15)
//   J5 the ship's own speed, not against the fighter   -> 2 red (the aim row, seed 15)
//   J6 aimed ahead on the way in too                   -> 2 red (the aim row, seed 15)
//   J7 the trigger judged by the point ahead           -> 2 red (the aim row, seed 15)
//   J8 a neighbour at the same amount                  -> 1 red (seed 15)
//   J9 the other neighbour at 0.7                      -> 1 red (seed 15)
//   J10 the page's fighters aiming ahead               -> 2 red (the page row, seed 15)
//   J11 the mix's autopilot as it is                   -> 1 red (seed 15)
//   J12 the mix without the league pilot               -> 1 red (seed 15)
//   J13 whatever step the process had                  -> 1 red (the page row)
//   J14 middle gunners                                 -> 2 red (the page row, seed 15)
//   J15 seven attackers                                -> 2 red (the arms row, seed 15)
//   J16 20 s                                           -> 2 red (the arms row, seed 15)
//   J17 fair with 11                                   -> 2 red (the arms row, the readings row)
//   J18 fair from 127 in all                           -> 2 red (the arms row, the readings row)
//   J19 fair to 385 in all                             -> 2 red (the arms row, the readings row)
//   J20 27 left open let through                       -> 2 red (the arms row, the readings row)
//   J21 twice the rounds are enough                    -> 2 red (the arms row, the readings row)
//   J22 411 silent let through                         -> 2 red (the arms row, the readings row)
//   J23 13 of today's let through                      -> 2 red (the arms row, the readings row)
//   J24 the silent ones not asked about                -> 1 red (the readings row)
//   J25 one neighbour asked about                      -> 1 red (the readings row)
//   J26 the other neighbour alone                      -> 1 red (the readings row)
//   J27 only the ship's wins asked about               -> 1 red (the readings row)
//   J28 reading 1 on a neighbour                       -> 1 red (the readings row)
//   J29 today's read off the mix                       -> 1 red (the readings row)
//   J30 a fight counted twice for one missing          -> 1 red (the missing-fight row)
//   J31 a fight counted twice besides                  -> 1 red (the missing-fight row)
//   J32 a share dropped                                -> 1 red (the arms row)
//   J33 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   All thirty-three went red the first time.
// AND 2026-12-24, when the page took the aim (brain/fighterAimAhead.mjs, Keith: "Put it on the page"), on temporary copies of that module, the tool and this gate beside a control copy that stayed green: U1 0.5 s 3 | U2 behind 3 |
//   U3 its closing speed not taken out 2 | U4 the ship's own speed 3 | U5 on the way in too 3 | U6 the trigger judged by the point ahead 2 | U7 the amount not passed on 2 | U8 a copy where nothing changes 1 | U9 written on the target 3 |
//   U10 strafing at the range itself 1. The page's own breaks are in battleshipPage-selfcheck.mjs.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./battleshipAim.mjs";
import * as BM from "./battleshipMiddle.mjs";
import * as AA from "../../brain/fighterAimAhead.mjs";
import * as AP from "../../brain/autopilot6dof.mjs";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as P6 from "../../brain/pilot6dofPolicy.mjs";
import * as RB from "../../physics/mechanics/rigidBody6dof.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["bow", "beam", "stern", "swarm"], SU = ["page", "ahead", "ahead55", "ahead65", "mix"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
// the fights built by hand, not through the tool: the pilots from their files, and the aim written the other way round, as what the ship's direction will be after its bearing has turned for T s, the strafe told by the arena's own mode
const SHIPPED = P6.pilotFor(W32("pilot6dofWeightsDefault-d18.json")), LEAGUE = P6.pilotFor(W32("pilot6dofWeightsLeague-d18.json")), WHEN = { page: null, ahead: 0.6, ahead55: 0.55, ahead65: 0.65, mix: 0.6 }, sub = (a, b) => a.map((v, i) => v - b[i]), len = (a) => Math.hypot(...a), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const hand = (a) => { const i = a.indexOf("-"), setup = a.slice(0, i), when = WHEN[setup]; RB.setOrientationDefault("rk4"); const A = BS.build(15, a.slice(i + 1), setup === "mix" ? { pilot: [undefined, SHIPPED, LEAGUE] } : {}).arena, S = A.crafts[0];
    if (when !== null) for (const c of A.crafts.slice(1)) if (!c.pilot) c.pilot = (b, t, o) => { const d = AP.decide(b, t, o); if (c.mode !== "strafe") return d; const rel = sub(S.body.pos, b.pos), r2 = rel.reduce((n, v) => n + v * v, 0), turn = cross(rel, sub(S.body.vel, b.vel)).map((v) => v / r2), side = cross(turn, rel), n = AP.decide(b, { pos: S.body.pos.map((v, k) => v + when * side[k]), vel: S.body.vel }, o); return { torqueBody: n.torqueBody, thrust: n.thrust, firing: d.firing, range: d.range, facingCos: d.facingCos }; };
    while (!A.done) SA.stepSpaceArena(A); const F = A.crafts.slice(1), up = F.filter((c) => !c.dead).length; return J([S.dead ? (up ? "fighters" : "none") : up ? "none" : "ship", F.filter((c) => c.status === "destroyed").length, F.filter((c) => c.status === "rammed").length, up, Math.max(0, S.hp), F.map((c) => c.gun.fired), A.i]); }, ends = (f) => J([f.winner, f.killed, f.rammed, f.flying, f.hp, f.fired, f.tick]);
// every setup is flown from two of its four starts, in turn, by the tool and by hand; every fight is its own, so four threads share them, dealt a step on in every four
const BUILT = T.ARMS.filter((a) => { const S = T.ARM_SPECS[a]; return (T.SETUPS.indexOf(S.setup) + KINDS.indexOf(S.kind)) % 2 === 0; }), JOBS = BUILT.flatMap((a) => [["fly", a], ["hand", a]]), THREADS = 4, FLYJOB = { fly: (a) => T.flyArm(15, a), hand };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => ((i + Math.floor(i / THREADS)) % THREADS === workerData ? [[`${f} ${a}`, FLYJOB[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const page = noComments(fs.readFileSync(path.join(ENG, "space-battleship.html"), "utf8")), N = fs.readFileSync(path.join(ENG, "..", "docs", "BATTLESHIP-AIM.md"), "utf8").replace(/\s+/g, " ");
ok("!! seeds 14301-14428, above every earlier round's; five setups x four attacks, as registered; the shares are the seeds, each once; eight attackers, 120 s, 0.6 s ahead; 12 wins each way and 128 to 384 in all, 26 left open, three times the rounds, 410 silent, 12 of today's",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 14301 + i)) && Math.max(...BM.SEEDS) < T.SEEDS[0] && J(T.SETUPS) === J(SU) && J(T.ARMS) === J(SU.flatMap((s) => KINDS.map((k) => `${s}-${k}`))) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && J([T.ATTACKERS, T.SECONDS, AA.AHEAD]) === J([8, 120, 0.6]) && J([T.LEAST, T.TOTAL, T.OPEN_AT_MOST, T.TIMES, T.SILENT_AT_MOST, T.FEW]) === J([12, [128, 384], 26, 3, 410, 12]) && path.basename(T.OUT) === "battleship-aim.json");
ok("the registration says the same", /Fresh seeds 14301-14428 \(128\)\. 20 arms, 2560 fights/.test(N) && /from each start each side wins at least 12 of 128, and in all each side wins between 128 and 384 of 512/.test(N) && /at most 26 of AHEAD's 512 have none/.test(N) && /at least three times the rounds PAGE's do, and at most 410 of its 4096 never fire/.test(N) && /if AHEAD-55 and AHEAD-65 are both fair\./.test(N) && /if PAGE's attackers win at most 12 of 512/.test(N) &&
    /moved by T times the part of the ship's velocity against the fighter that is across the line of sight, led for the round's flight as today/.test(N) && /Whether it fires is judged by today's rule, against today's point\./.test(N) && /aiming ahead by 0\.6 s\. - \*\*AHEAD-55\*\* and \*\*AHEAD-65:\*\* by 0\.55 s and by 0\.65 s/.test(N));
RB.setOrientationDefault("euler"); const G15 = T.armArena(15, "ahead-bow"), step = RB.orientationDefault(), pilots = (s) => T.armArena(15, `${s}-bow`).arena.crafts.slice(1).map((c) => c.pilot);
ok("!! the page opens on the autopilot and regular gunners, eight attackers, the module's 120 s and the engine's own rotation step; the tool sets that step whatever the process had; the page's fighters are on the arena's own autopilot, the mix's every third aims ahead and the others are the mix's",
    /pick\("f", "pd"\)/.test(page) && BS.DEFAULT_GUNNERS === "regular" && /mix: \["pd", "shipped", "league"\]/.test(page) && !/rigidBody6dofEuler|setOrientationDefault/.test(page) && BS.FIGHTERS === 8 && BS.SECONDS === 120 && step === "rk4" && J(G15.gunnerOptions) === J({ ...BS.SHARED, ...BS.GUNNERS.regular }) && pilots("page").every((p) => p === null) && pilots("ahead").every((p) => typeof p === "function") && ((M) => M[0] === M[3] && M[0] === M[6] && M[1] === M[4] && M[2] === M[5] && new Set(M).size === 3)(pilots("mix")), `step ${step}`);
// the aim by itself: a fighter at rest at the origin, nose along +X, and a ship 100 off the nose, crossing to +Y at 10 or closing
const at0 = { pos: [0, 0, 0], vel: [0, 0, 0], q: [1, 0, 0, 0], w: [0, 0, 0], I: [1, 1, 1] }, ship = (vel) => ({ pos: [100, 0, 0], vel }), strafe = { ...SA.AUTOPILOT, standoff: 1e9 }, A6 = AA.aimAhead(0.6), sent = (t, o = strafe, b = at0) => J(A6(b, t, o)), plain = (t, o = strafe, b = at0) => J(AP.decide(b, t, o)), moved = AP.decide(at0, { pos: [100, 6, 0], vel: [0, 10, 0] }, strafe), today = AP.decide(at0, ship([0, 10, 0]), strafe), asked = A6(at0, ship([0, 10, 0]), strafe);
const off = { ...at0, vel: [0, -10, 0] }, slant = A6(at0, { pos: [100, 0, 0], vel: [-30, 10, 0] }, strafe), slantWant = AP.decide(at0, { pos: [100, 6, 0], vel: [-30, 10, 0] }, strafe), wide = { pos: [100, 8, 0], vel: [0, -10, 0] };
ok("!! the aim: the nose of a strafing fighter is asked for the ship 6 further along when it crosses at 10, whichever of the two is moving; the part of its speed along the line of sight adds nothing; a fighter that does not strafe, or a ship that only closes, is the autopilot's to the bit; the trigger is today's, down where the ship is on the nose now and up where it only will be",
    J(asked.torqueBody) === J(moved.torqueBody) && J(asked.torqueBody) !== J(today.torqueBody) && asked.firing === today.firing && today.firing === true && J(A6(off, ship([0, 0, 0]), strafe).torqueBody) === J(AP.decide(off, { pos: [100, 6, 0], vel: [0, 0, 0] }, strafe).torqueBody) && J(slant.torqueBody.map((v) => v.toFixed(12))) === J(slantWant.torqueBody.map((v) => v.toFixed(12))) &&
    sent(ship([0, 10, 0]), SA.AUTOPILOT) === plain(ship([0, 10, 0]), SA.AUTOPILOT) && sent(ship([0, 10, 0]), { ...SA.AUTOPILOT, standoff: SA.STRAFE_RANGE }) === plain(ship([0, 10, 0]), { ...SA.AUTOPILOT, standoff: SA.STRAFE_RANGE }) && sent(ship([-30, 0, 0])) === plain(ship([-30, 0, 0])) && AP.decide(at0, { pos: [100, 2, 0], vel: [0, -10, 0] }, strafe).firing === true && A6(at0, wide, strafe).firing === false && AP.decide(at0, wide, strafe).firing === false, J([asked.torqueBody, today.torqueBody]));
const body = { ...at0, vel: [0, -10, 0] }, tgt = ship([0, 0, 0]);
ok("!! the page's autopilot is this one (2026-12-24, Keith: \"Put it on the page\"): the module's aim at its own 0.6 s, which the tool flies too, alone, in the mix and wherever it stands in for another pilot; the point is the target itself, the same object, for a fighter that does not strafe, and is told apart from it, never written on it, for one that does",
    AA.AHEAD === 0.6 && J(AA.aimAhead()(body, tgt, strafe)) === J(A6(body, tgt, strafe)) && J(AA.aimAhead()(body, tgt, strafe)) !== J(AA.aimAhead(0.55)(body, tgt, strafe)) && J(AA.aheadOf(body, tgt, strafe)) === J(AA.aheadOf(body, tgt, strafe, 0.6)) && J(AA.aheadOf(body, tgt, strafe)) === J({ pos: [100, 6, 0], vel: [0, 0, 0] }) && J(tgt) === J(ship([0, 0, 0])) && AA.aheadOf(body, tgt, SA.AUTOPILOT) === tgt && AA.aheadOf(body, tgt) === tgt &&
    /import \* as AA from "\/brain\/fighterAimAhead\.mjs"/.test(page) && /const PD = \(label\) => \(\{ id: "pd", fn: AA\.aimAhead\(\), weights: null, label \}\)/.test(page) && (page.match(/AA\.aimAhead/g) || []).length === 1 && ((t) => /import \{ AHEAD, aimAhead \} from /.test(t) && !/(?:const|function) (?:AHEAD|aimAhead)\b/.test(t))(noComments(fs.readFileSync(path.join(HERE, "battleshipAim.mjs"), "utf8"))), J(AA.aheadOf(body, tgt, strafe)));
const all = BUILT.map((a) => got("fly", a));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every setup is the page's fight built by hand, from two starts each, the aim written another way; the winner, the attackers shot down and still flying, the ship's hit points left, the rounds each attacker fired and the tick as written",
    BUILT.length === 10 && KINDS.every((k) => BUILT.some((a) => a.endsWith(k))) && SU.every((s) => BUILT.filter((a) => T.ARM_SPECS[a].setup === s).length === 2) && BUILT.every((a) => ends(got("fly", a)) === got("hand", a)) && J(all.map((f) => `${f.arm}:${f.winner}:${f.killed}:${f.flying}:${Math.round(f.hp)}:${f.fired.join("/")}:${f.tick}`)) === J("page-bow:ship:8:0:1086:0/5/1/0/7/4/0/8:693 page-stern:ship:8:0:1122:0/5/2/0/3/4/0/7:735 ahead-beam:ship:8:0:42:3/11/9/12/10/16/11/9:878 ahead-swarm:fighters:3:5:0:10/16/3/6/12/15/7/16:599 ahead55-bow:ship:8:0:60:9/11/2/9/16/12/8/15:693 ahead55-stern:fighters:3:5:0:8/14/15/6/12/11/5/16:594 ahead65-beam:fighters:2:6:0:3/13/8/10/11/16/13/10:618 ahead65-swarm:fighters:3:5:0:10/17/3/6/12/15/7/16:598 mix-bow:ship:8:0:258:10/13/2/10/13/2/9/12:691 mix-stern:ship:8:0:132:9/14/5/10/14/4/8/16:740".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: setup -> { ship, attackers: wins per start, silent: attackers that fire nothing per start, extra: rounds beyond one each, given to the last attacker of all }
const same = (n) => [n, n, n, n], D0 = { page: { ship: [116, 128, 128, 128], attackers: [12, 0, 0, 0] }, ahead: { ship: [12, 100, 100, 100], attackers: [90, 28, 28, 28], silent: [410, 0, 0, 0], extra: 3 * 4096 - (4096 - 410) }, ahead55: { ship: same(96), attackers: same(32) }, ahead65: { ship: same(32), attackers: same(96) }, mix: { ship: same(128), attackers: same(0) } };
const W = (o = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], k = KINDS.indexOf(S.kind), q = { silent: same(0), extra: 0, ...D0[S.setup], ...(o[S.setup] ?? {}) }, s = q.ship[k], a = q.attackers[k]; if (s + a > 128) throw new Error(`planted ${arm}: ${s + a} winners of 128`);
    return T.SEEDS.map((seed, i) => ({ seed, arm, winner: i < s ? "ship" : i < s + a ? "fighters" : "none", killed: i % 9, rammed: i < 3 ? 1 : 0, flying: 0, hp: 10 * i, fired: Array.from({ length: 8 }, (_, j) => (8 * i + j < q.silent[k] ? 0 : 1 + (k === 3 && i === 127 && j === 7 ? q.extra : 0))), tick: 900 + 30 * i })); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], R = (o) => T.reading(W(o)), Y = ["A FAIR FIGHT AGAINST REGULAR GUNNERS", "NEARLY EVERY FIGHT HAS A WINNER", "THEY FIRE", "NOT ON A KNIFE'S EDGE", "TODAY'S IS NO FIGHT"];
const Ry = R(), Rn = R({ page: { ship: [115, 128, 128, 128], attackers: [13, 0, 0, 0] }, ahead: { ship: [11, 100, 100, 100], attackers: [90, 28, 28, 28], silent: [410, 0, 0, 0], extra: 3 * 4096 - (4096 - 410) - 1 }, ahead55: { ship: [97, 96, 96, 96], attackers: [31, 32, 32, 32] } }), Rm = R({ ahead: { ship: same(97), attackers: [11, 31, 31, 31], silent: [411, 0, 0, 0], extra: 9e4 }, ahead65: { ship: [11, 53, 32, 32], attackers: same(75) }, ahead55: { ship: same(97), attackers: same(31) } });
ok("the readings: 12 wins from a start, 128 and 384 in all, 26 left open, three times the rounds, 410 silent and 12 of today's name all five; one past each says what fails and by how much, in either neighbour or both",
    J(rr(Ry)) === J(Y) && Ry.total.ahead.neither === 26 && Ry.total.ahead.fired === 12288 && Ry.total.page.fired === 4096 && Ry.total.ahead.silent === 410 && J(Ry.fair) === J(["ahead", "ahead55", "ahead65"]) && Ry.total.ahead55.ship === 384 && Ry.total.ahead65.ship === 128 && J(T.report(W())) === J(Ry.per) &&
    Ry.per["page-bow"].medianKilled === 4 && Ry.per["page-bow"].rammed === 3 && Ry.per["page-bow"].medianHp === 635 && Ry.per["page-bow"].medianS === 93.5 && Ry.per["ahead-bow"].silent === 410 && Ry.per["ahead-bow"].neither === 26 &&
    J(rr(Rn)) === J(["NOT SHOWN (wins -- bow: the ship 11)", "NOT SHOWN (27 of 512 have none)", "NOT SHOWN (12287 rounds against 4096; 410 of 4096 never fire)", "NOT SHOWN (0.55 s, wins -- the ship 385 in all; the attackers 127 in all)", "NOT SHOWN (the attackers win 13 of 512)"]) &&
    J(rr(Rm)) === J(["NOT SHOWN (wins -- the ship 388 in all; bow: the attackers 11; the attackers 104 in all)", Y[1], "NOT SHOWN (93685 rounds against 4096; 411 of 4096 never fire)", "NOT SHOWN (0.55 s, wins -- the ship 388 in all; the attackers 124 in all | 0.65 s, wins -- bow: the ship 11)", Y[4]]), J([Ry, Rn, Rm].map(rr)));
const Rv = [W().slice(0, -1), [...W().slice(0, -1), W()[0]], [...W(), W()[0]], W().map((f, i, F) => (i === F.length - 1 ? { ...f, seed: 21 } : f))].map((F) => T.reading(F));
ok("a missing fight, one counted twice in its place or besides, and one of another seed VOID everything", Rv.every((r) => !r.valid && rr(r).every((x) => x === "VOID")));
const src = noComments(fs.readFileSync(path.join(HERE, "battleshipAim.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8"), threw = (() => { try { T.flyArm(15, "ahead-below"); return null; } catch (e) { return e.message; } })();
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm ahead-below/.test(threw || "") && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
