// WebGLEngine/tools/ship/battleshipMiddle-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/battleshipMiddle.mjs (docs/BATTLESHIP-MIDDLE.md). Run: node tools/ship/battleshipMiddle-selfcheck.mjs (~4 s in four threads; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-24, before any fight of the round, each restored after:
//   G1 a used seed                                     -> 1 red (the arms row)
//   G2 halfway, the bomber's middle                    -> 2 red (the middle row, seed 15)
//   G3 the sight's error left at regular's             -> 2 red (the middle row, seed 15)
//   G4 regular gunners everywhere                      -> 2 red (the page row, seed 15)
//   G5 green gunners for regular                       -> 2 red (the page row, seed 15)
//   G6 every attacker on the autopilot                 -> 1 red (seed 15)
//   G7 the league pilot for the shipped one            -> 1 red (seed 15)
//   G8 the close-quarters pilot back in the mix        -> 1 red (seed 15)
//   G9 whatever step the process had                   -> 1 red (the page row)
//   G10 six attackers                                  -> 2 red (the arms row, seed 15)
//   G11 90 s                                           -> 2 red (the arms row, seed 15)
//   G12 the rounds of the first attacker only          -> 2 red (seed 15, the record row)
//   G13 the ones rammed not told                       -> 1 red (the record row)
//   G14 the ones shot down told as flying              -> 2 red (seed 15, the record row)
//   G15 fair with 11                                   -> 2 red (the arms row, the readings row)
//   G16 fair from 127 in all                           -> 2 red (the arms row, the readings row)
//   G17 fair to 385 in all                             -> 2 red (the arms row, the readings row)
//   G18 130 left open let through                      -> 2 red (the arms row, the readings row)
//   G19 13 won by the others let through               -> 2 red (the arms row, the readings row)
//   G20 1535 silent are enough                         -> 2 red (the arms row, the readings row)
//   G21 206 of the shipped pilot's silent let through  -> 2 red (the arms row, the readings row)
//   G22 only the ship's wins asked about               -> 1 red (the readings row)
//   G23 the gap not halved                             -> 1 red (the readings row)
//   G24 the gap one way only                           -> 1 red (the readings row)
//   G25 the mix not asked about                        -> 1 red (the readings row)
//   G26 the shipped pilot's silence not asked about    -> 1 red (the readings row)
//   G27 reading 1 on regular gunners                   -> 1 red (the readings row)
//   G28 one round fired counted as silent              -> 1 red (the readings row)
//   G29 a fight counted twice for one missing          -> 1 red (the missing-fight row)
//   G30 a fight counted twice besides                  -> 1 red (the missing-fight row)
//   G31 a share dropped                                -> 1 red (the arms row)
//   G32 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   G33 the fights without a winner not told           -> 1 red (the readings row)
//   G13 got through at first: nobody is rammed on seed 15. The record of a fight is held on a planted tally now.
// SABOTAGED 2026-12-24 (the setting went into brain/battleshipFight.mjs), on a temporary copy: H1 the module's middle halfway, as the bomber's 1.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./battleshipMiddle.mjs";
import * as BG from "./battleshipGuns.mjs";
import * as ST from "./bomberSharpPass.mjs";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as P6 from "../../brain/pilot6dofPolicy.mjs";
import * as RB from "../../physics/mechanics/rigidBody6dof.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["bow", "beam", "stern", "swarm"], SU = ["shipped-reg", "shipped-mid", "pd-mid", "league-mid", "mix-mid"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
// the fights built by hand, not through the tool: the pilots from their files, the middle gunners' numbers written out, regular ones by name as the page asks for them
const SHIPPED = P6.pilotFor(W32("pilot6dofWeightsDefault-d18.json")), LEAGUE = P6.pilotFor(W32("pilot6dofWeightsLeague-d18.json")), PILOT = { shipped: SHIPPED, pd: undefined, league: LEAGUE, mix: [undefined, SHIPPED, LEAGUE] }, GUNS = { reg: "regular", mid: { delay: 0.44, sigma: 0.036, observe: { window: 0.58, sigmaRange: 0.012 } } };
const hand = (a) => { const [p, g, k] = a.split("-"); RB.setOrientationDefault("rk4"); const A = BS.build(15, k, { pilot: PILOT[p], gunners: GUNS[g] }).arena; while (!A.done) SA.stepSpaceArena(A); const [s, ...F] = A.crafts, up = F.filter((c) => !c.dead).length; return J([s.dead ? (up ? "fighters" : "none") : up ? "none" : "ship", F.filter((c) => c.status === "destroyed").length, F.filter((c) => c.status === "rammed").length, up, Math.max(0, s.hp), F.map((c) => c.gun.fired), A.i]); }, ends = (f) => J([f.winner, f.killed, f.rammed, f.flying, f.hp, f.fired, f.tick]);
// every setup is flown from two of its four starts, in turn, by the tool and by hand; every fight is its own, so four threads share them, dealt a step on in every four
const BUILT = T.ARMS.filter((a) => { const S = T.ARM_SPECS[a]; return (Object.keys(T.SETUPS).indexOf(S.setup) + KINDS.indexOf(S.kind)) % 2 === 0; }), JOBS = BUILT.flatMap((a) => [["fly", a], ["hand", a]]), THREADS = 4, FLYJOB = { fly: (a) => T.flyArm(15, a), hand };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => ((i + Math.floor(i / THREADS)) % THREADS === workerData ? [[`${f} ${a}`, FLYJOB[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const page = noComments(fs.readFileSync(path.join(ENG, "space-battleship.html"), "utf8")), N = fs.readFileSync(path.join(ENG, "..", "docs", "BATTLESHIP-MIDDLE.md"), "utf8").replace(/\s+/g, " ");
ok("!! seeds 14101-14228, above every earlier round's; five setups x four attacks, as registered; the shares are the seeds, each once; eight attackers, 120 s; 12 wins each way and 128 to 384 in all, 128 left open, 12 won, 1536 and 205 silent",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 14101 + i)) && Math.max(...BG.SEEDS, ...ST.SEEDS) < T.SEEDS[0] && J(Object.keys(T.SETUPS)) === J(SU) && J(T.ARMS) === J(SU.flatMap((s) => KINDS.map((k) => `${s}-${k}`))) && Object.entries(T.SETUPS).every(([k, s]) => k === `${s.pilot}-${s.guns}`) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.ATTACKERS === 8 && T.SECONDS === 120 && T.LEAST === 12 && J(T.TOTAL) === J([128, 384]) && J([T.OPEN_AT_MOST, T.FEW, T.SILENT, T.SELDOM]) === J([128, 12, 1536, 205]) && path.basename(T.OUT) === "battleship-middle.json");
ok("the registration says the same", /Fresh seeds 14101-14228 \(128\)\. 20 arms, 2560 fights/.test(N) && /from each start each side wins at least 12 of 128, and in all each side wins between 128 and 384 of 512/.test(N) && /if at most 128 of SHIPPED-MID's 512 have none/.test(N) && /differ by at most half as many as in SHIPPED-REG/.test(N) && /win at most 12 of the 1536 fights of PD-MID, LEAGUE-MID and MIX-MID/.test(N) && /at least 1536 of PD-MID's 4096 attackers fire no round, and at most 205 of SHIPPED-MID's/.test(N) &&
    /a delay of 0\.44 s, an aim error of 0\.036 rad, a target's speed worked out from the last 0\.58 s, its place seen to within 1\.2 % of the range/.test(N) && /one ship facing its enemy, eight attackers, 120 s, the engine's own rotation step \(RK4\)/.test(N));
const A = BS.GUNNERS.regular, B = BS.GUNNERS.green, fifth = (a, b) => a + (b - a) / 5, near = (a, b) => Math.abs(a - b) < 1e-12;
ok("!! MIDDLE is a fifth of the way from the module's regular to its green in every number they have, and has no others; and since 2026-12-24 (Keith: \"Put middle on the page\") it is the module's middle", J(BS.GUNNERS.middle) === J(T.MIDDLE) && near(T.MIDDLE.delay, fifth(A.delay, B.delay)) && near(T.MIDDLE.sigma, fifth(A.sigma, B.sigma)) && near(T.MIDDLE.observe.window, fifth(A.observe.window, B.observe.window)) && near(T.MIDDLE.observe.sigmaRange, fifth(A.observe.sigmaRange, B.observe.sigmaRange)) && J([Object.keys(T.MIDDLE), Object.keys(T.MIDDLE.observe)]) === J([Object.keys(A), Object.keys(A.observe)]), J(T.MIDDLE));
RB.setOrientationDefault("euler"); const o15 = (a) => T.armArena(15, a).gunnerOptions, step0 = o15("pd-mid-bow"), step = RB.orientationDefault();
ok("!! the page loads these pilots from these files, deals its mix so, flies eight attackers for the module's 120 s and the engine's own rotation step; the tool sets that step whatever the process had, and its gunners' numbers reach the seats, regular ones the page's own",
    /\{ id: "shipped", label: "[^"]*", file: "\/brain\/pilot6dofWeightsDefault-d18\.json" \}/.test(page) && /\{ id: "league", label: "[^"]*", file: "\/brain\/pilot6dofWeightsLeague-d18\.json", trim: true \}/.test(page) /* its aim trimmed there since; this round flew it as it comes */ && /mix: \["pd", "shipped", "league"\]/.test(page) && !/rigidBody6dofEuler|setOrientationDefault|fullLead/.test(page) && /fighters = Number\(params\.get\("fighters"\)\) \|\| \(pair\.fighters \?\? BS\.FIGHTERS\)/.test(page) /* 2026-12-24: a link that names one of the page's fair pairs opens with its number (docs/BATTLESHIP-LEAGUE.md, docs/BATTLESHIP-TRAINED.md) */ && BS.FIGHTERS === 8 && BS.SECONDS === 120 && step === "rk4" &&
    J(step0) === J({ ...BS.SHARED, ...T.MIDDLE }) && J(o15("shipped-reg-bow")) === J({ ...BS.SHARED, ...A }), `step ${step}`);
const all = BUILT.map((a) => got("fly", a));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every setup is the page's fight built by hand, from two starts each; the winner, the attackers shot down and still flying, the ship's hit points left, the rounds each attacker fired and the tick as written",
    BUILT.length === 10 && KINDS.every((k) => BUILT.some((a) => a.endsWith(k))) && SU.every((s) => BUILT.filter((a) => T.ARM_SPECS[a].setup === s).length === 2) && BUILT.every((a) => ends(got("fly", a)) === got("hand", a)) && J(all.map((f) => `${f.arm}:${f.winner}:${f.killed}:${f.flying}:${Math.round(f.hp)}:${f.fired.join("/")}:${f.tick}`)) === J("shipped-reg-bow:ship:8:0:114:8/13/5/8/13/11/8/12:691 shipped-reg-stern:fighters:1:7:0:7/14/13/6/14/12/5/16:573 shipped-mid-beam:ship:8:0:312:6/9/8/10/7/14/8/8:839 shipped-mid-swarm:fighters:3:5:0:8/14/8/5/16/13/6/15:568 pd-mid-bow:ship:8:0:996:0/5/6/0/7/4/0/8:698 pd-mid-stern:none:7:1:1122:0/5/2/0/3/4/0/7:3600 league-mid-beam:none:7:1:1050:4/3/4/2/2/6/6/1:3600 league-mid-swarm:ship:8:0:1050:1/6/4/3/6/5/1/4:755 mix-mid-bow:ship:8:0:744:0/13/4/0/13/2/0/12:715 mix-mid-stern:none:7:1:528:0/14/9/0/14/4/0/16:3600".split(" ")), J(all.map((f) => f.tick)));
ok("what is recorded of a fight, from a planted tally with every number its own", J(T.rowOf(3, "pd-mid-bow", { winner: "none", killed: 4, rammed: 2, flying: 1, ticks: 77, ship: { hpLeft: 60 }, fighters: [{ fired: 5 }, { fired: 0 }, { fired: 9 }] })) === J({ seed: 3, arm: "pd-mid-bow", winner: "none", killed: 4, rammed: 2, flying: 1, hp: 60, fired: [5, 0, 9], tick: 77 }));
// planted worlds: setup -> { ship, attackers: wins per start, silent: attackers that fire nothing per start }
const same = (n) => [n, n, n, n], D0 = { "shipped-reg": { ship: same(68), attackers: same(60) }, "shipped-mid": { ship: [12, 58, 58, 72], attackers: [84, 12, 48, 40], silent: [205, 0, 0, 0] }, "pd-mid": { ship: same(90), attackers: [4, 0, 0, 0], silent: same(384) }, "league-mid": { ship: same(90), attackers: [0, 4, 0, 0] }, "mix-mid": { ship: same(90), attackers: [0, 0, 0, 4] } };
const W = (o = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], k = KINDS.indexOf(S.kind), q = { silent: same(0), ...D0[S.setup], ...(o[S.setup] ?? {}) }, s = q.ship[k], a = q.attackers[k]; if (s + a > 128) throw new Error(`planted ${arm}: ${s + a} winners of 128`);
    return T.SEEDS.map((seed, i) => ({ seed, arm, winner: i < s ? "ship" : i < s + a ? "fighters" : "none", killed: i % 9, rammed: i < 3 ? 1 : 0, flying: 0, hp: 10 * i, fired: Array.from({ length: 8 }, (_, j) => (8 * i + j < q.silent[k] ? 0 : 5)), tick: 900 + 30 * i })); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], R = (o) => T.reading(W(o)), Y = ["MIDDLE IS A FAIR FIGHT FOR THE SHIPPED PILOT", "MOST FIGHTS HAVE A WINNER", "MORE EVEN THAN REGULAR", "THE OTHER PILOTS CANNOT WIN", "MANY OF THE AUTOPILOT'S NEVER FIRE"];
const Ry = R(), Ry2 = R({ "shipped-mid": { ship: same(96), attackers: same(32) }, "shipped-reg": { ship: same(128), attackers: same(0) } }), Rn = R({ "shipped-mid": { ship: [11, 58, 58, 72], attackers: [84, 11, 48, 40] }, "shipped-reg": { ship: [67, 68, 68, 68], attackers: same(60) }, "mix-mid": { ship: same(90), attackers: [0, 0, 0, 5] }, "pd-mid": { ship: same(90), attackers: [4, 0, 0, 0], silent: [383, 384, 384, 384] } });
const Rm = R({ "shipped-mid": { ship: [97, 96, 96, 96], attackers: [31, 32, 32, 32], silent: [206, 0, 0, 0] }, "shipped-reg": { ship: same(12), attackers: same(116) } });
ok("the readings: 12 wins from a start, 128 and 384 in all, 128 left open, half the gap, 12 won by the others, 1536 and 205 silent name all five; one past each says what fails and by how much; who has the more wins does not matter to the gap",
    J(rr(Ry)) === J(Y) && Ry.total["shipped-mid"].neither === 128 && J(Ry.gap) === J({ reg: 32, mid: 16 }) && Ry.total["pd-mid"].silent === 1536 && J(rr(Ry2)) === J(Y) && Ry2.total["shipped-mid"].ship === 384 && Ry2.total["shipped-mid"].attackers === 128 && J(Ry.fair) === J(["shipped-reg", "shipped-mid"]) && J(T.report(W())) === J(Ry.per) &&
    Ry.per["pd-mid-bow"].medianKilled === 4 && Ry.per["pd-mid-bow"].rammed === 3 && Ry.per["pd-mid-bow"].medianHp === 635 && Ry.per["pd-mid-bow"].fired === 5 * (1024 - 384) && Ry.per["pd-mid-bow"].silent === 384 && Ry.per["pd-mid-bow"].medianS === 93.5 && Ry.per["pd-mid-bow"].neither === 34 &&
    J(rr(Rn)) === J(["NOT SHOWN (wins -- bow: the ship 11; beam: the attackers 11)", "NOT SHOWN (130 of 512 have none)", "NOT SHOWN (the wins differ by 16, by 31 against regular)", "NOT SHOWN (of 512 each -- pd: 4; league: 4; mix: 5)", "NOT SHOWN (1535 of the autopilot's 4096 never fire, 205 of the shipped pilot's)"]) &&
    J(rr(Rm)) === J(["NOT SHOWN (wins -- the ship 385 in all; the attackers 127 in all)", Y[1], "NOT SHOWN (the wins differ by 258, by 416 against regular)", Y[3], "NOT SHOWN (1536 of the autopilot's 4096 never fire, 206 of the shipped pilot's)"]), J([Ry, Ry2, Rn, Rm].map(rr)));
const Rv = [W().slice(0, -1), [...W().slice(0, -1), W()[0]], [...W(), W()[0]], W().map((f, i, F) => (i === F.length - 1 ? { ...f, seed: 21 } : f))].map((F) => T.reading(F));
ok("a missing fight, one counted twice in its place or besides, and one of another seed VOID everything", Rv.every((r) => !r.valid && rr(r).every((x) => x === "VOID")));
const src = noComments(fs.readFileSync(path.join(HERE, "battleshipMiddle.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8"), threw = (() => { try { T.flyArm(15, "shipped-mid-below"); return null; } catch (e) { return e.message; } })();
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm shipped-mid-below/.test(threw || "") && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
