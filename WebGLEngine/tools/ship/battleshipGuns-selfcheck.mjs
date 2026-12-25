// WebGLEngine/tools/ship/battleshipGuns-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/battleshipGuns.mjs (docs/BATTLESHIP-GUNS.md). Run: node tools/ship/battleshipGuns-selfcheck.mjs (~9 s in four threads; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-23, before any fight of the round, each restored after:
//   B1 the lead never carried on                       -> 1 red (the lead row)
//   B2 the lead carried on in both                     -> 1 red (the lead row)
//   B3 the gunners never passed                        -> 2 red (the lead row, seed 15)
//   B4 every attacker on the autopilot                 -> 2 red (seed 15, the close row)
//   B5 the pilots of the ship duel, not this world's   -> 2 red (the page row, seed 15)
//   B6 the old rotation step                           -> 2 red (the lead row, seed 15)
//   B7 whatever step the process had                   -> 1 red (the lead row)
//   B8 the digest of the winner only                   -> 1 red (seed 15)
//   B9 a fighter's speed after it lost control counted -> 1 red (the watch row)
//   B10 a fighter out of reach counted                 -> 1 red (the watch row)
//   B11 its speed over the ground, not against the ship -> 2 red (seed 15, the watch row)
//   B12 a number that is not one taken for control     -> 1 red (the watch row)
//   B13 lost at 1000 rad/s                             -> 2 red (the arms row, the watch row)
//   B14 a spin past a million kept as the most         -> 2 red (the close row, the watch row)
//   B15 reading 1 on the winners                       -> 1 red (the readings)
//   B16 reading 1 against itself                       -> 1 red (the readings)
//   B17 reading 2 at 126                               -> 2 red (the arms row, the readings)
//   B18 reading 3 at 1000                              -> 2 red (the arms row, the readings)
//   B19 reading 4 with 13                              -> 2 red (the arms row, the readings)
//   B20 reading 4 on the autopilot only                -> 1 red (the readings)
//   B21 reading 5 with 191                             -> 2 red (the arms row, the readings)
//   B22 reading 5 without the autopilot's              -> 1 red (the readings)
//   B23 reading 5 behind green gunners too             -> 1 red (the readings)
//   B24 the FULL fights counted too                    -> 1 red (the readings)
//   B25 a fight counted twice for one missing          -> 1 red (the readings)
//   B26 a missing fight not noticed                    -> 1 red (the readings)
//   B27 a used seed                                    -> 1 red (the arms row)
//   B28 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   B29 the page on the old step                       -> 1 red (the page row)
//   B30 the page's close-quarters pilot on another file -> 1 red (the page row)
//   B31 a fighter shot down still watched              -> 2 red (seed 15, the watch row)
//   B32 a speed that is no number not gone             -> 1 red (the watch row)
//   A control copy with nothing broken stayed green. B9, B10, B12 and B25 went 0 RED THE FIRST TIME and B26 crashed the gate: what is watched has a row on planted craft now, a fight counted twice with none missing is tried, and a reading that throws fails by name.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./battleshipGuns.mjs";
import * as OP from "./bomberOwnPilots.mjs";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as P6 from "../../brain/pilot6dofPolicy.mjs";
import * as RB from "../../physics/mechanics/rigidBody6dof.mjs";
import * as G from "../../physics/mechanics/flightGuns.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["bow", "beam", "stern", "swarm"], PS = ["pd", "shipped", "league", "close"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
// the fights built by hand, not through the tool: the gunners by name, as the page asks for them, and the pilots from their files
const PILOT = { pd: undefined, shipped: P6.pilotFor(W32("pilot6dofWeightsDefault-d18.json")), league: P6.pilotFor(W32("pilot6dofWeightsLeague-d18.json")), close: P6.pilotFor(W32("pilot6dofWeightsClose-d18.json")) }, sha = (t) => createHash("sha256").update(J(t)).digest("hex").slice(0, 16);
const hand = (p, g, k) => { RB.setOrientationDefault("rk4"); const a = BS.build(15, k, { fighters: 8, gunners: g, pilot: PILOT[p], seconds: 120 }).arena; SA.runSpaceArena(a); return sha(BS.tally(a)); };
const old = () => { RB.setOrientationDefault("euler"); const a = BS.build(15, "beam", { pilot: PILOT.close }).arena; let wild = 0; while (!a.done) { SA.stepSpaceArena(a); wild = Math.max(wild, ...a.crafts.slice(1).filter((c) => !c.dead).map((c) => Math.hypot(...c.body.w))); } RB.setOrientationDefault("rk4"); const t = BS.tally(a); return [t.winner, t.killed, wild > 1e6]; };
// each pilot behind each gunner from two of the four attacks, in turn, by the tool and by hand; every fight is its own, so four threads share them
const BUILT = PS.flatMap((p, i) => ["regular", "green"].flatMap((g, j) => KINDS.filter((_, k) => (i + j + k) % 2 === 0).map((k) => `${p}-${g}-${k}`)));
const JOBS = [...BUILT.flatMap((a) => [["fly", `${a}-as`], ["hand", a]]), ["old", ""]], THREADS = 4, FLYJOB = { fly: (a) => T.flyArm(15, a), hand: (a) => hand(...a.split("-")), old };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => ((i + Math.floor(i / THREADS)) % THREADS === workerData ? [[`${f} ${a}`, FLYJOB[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const read = (...p) => fs.readFileSync(path.join(ENG, ...p), "utf8"), page = noComments(read("space-battleship.html")), N = read("..", "docs", "BATTLESHIP-GUNS.md").replace(/\s+/g, " ");
ok("!! seeds 12901-12964, above every earlier round's of this line; four pilots x two gunners x four attacks x two leads, as registered; the shares are the seeds, each once; reach 600, lost at 100 rad/s, gone at a million; 125, 2048, 12, 192 and 26",
    J(T.SEEDS) === J(Array.from({ length: 64 }, (_, i) => 12901 + i)) && Math.max(...OP.SEEDS) < T.SEEDS[0] && T.ARMS.length === 64 && J(T.ARMS) === J(PS.flatMap((p) => ["regular", "green"].flatMap((g) => KINDS.flatMap((k) => ["as", "full"].map((l) => `${p}-${g}-${k}-${l}`))))) && Object.entries(T.ARM_SPECS).every(([k, s]) => k === `${s.pilot}-${s.gunners}-${s.kind}-${s.lead}`) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.REACH === 600 && T.LOST_AT === 100 && T.GONE_AT === 1e6 && T.SLOW === 125 && T.HALF === 2048 && T.FEW === 12 && T.ENDLESS === 192 && T.SELDOM === 26 && path.basename(T.OUT) === "battleship-guns.json");
ok("the registration says the same", /Fresh seeds 12901-12964 \(64\)\. 64 arms, 4096 fights/.test(N) && /all 2048 fights flown AS and FULL have the same digest/.test(N) && /moves faster than 125 units a second/.test(N) && /at least half of CLOSE's 4096 attackers do/.test(N) && /at most 12 of the other three's 12288 do/.test(N) && /neither side wins at least 192 of CLOSE's 256 fights, and at most 26 of PD's/.test(N) && /passed 100 rad\/s/.test(N) && /past a million/.test(N) && /in reach \(600 units\)/.test(N));
ok("!! the page loads these three pilots from these files, flies the engine's own rotation step, asks for its gunners by name and not for the lead carried on; and the two gates that hold its fights fly the old step", Object.entries(T.PILOT_FILES).every(([id, f]) => page.includes(`{ id: "${id}", label: `) && new RegExp(`id: "${id}", label: "[^"]*", file: "/brain/${f.replace(".", "\\.")}"`).test(page)) && J(Object.values(T.PILOT_FILES)) === J(["pilot6dofWeightsDefault-d18.json", "pilot6dofWeightsLeague-d18.json", "pilot6dofWeightsClose-d18.json"]) &&
    !/rigidBody6dofEuler|setOrientationDefault|fullLead/.test(page) && /fighters = Number\(params\.get\("fighters"\)\) \|\| \(pair\.fighters \?\? BS\.FIGHTERS\)/.test(page) /* 2026-12-24: a link that names one of the page's fair pairs opens with its number (docs/BATTLESHIP-LEAGUE.md, docs/BATTLESHIP-TRAINED.md) */ && BS.FIGHTERS === 8 && BS.SECONDS === 120 && BS.DEFAULT_GUNNERS === "regular" && [["brain", "battleshipFight-selfcheck.mjs"], ["tools", "ship", "battleshipPage-selfcheck.mjs"]].every((p) => /^import "[^"]*rigidBody6dofEuler\.mjs";/m.test(read(...p))));
const lead = (l) => PS.flatMap((p) => ["regular", "green"].map((g) => T.armArena(15, `${p}-${g}-bow-${l}`).gunnerOptions));
RB.setOrientationDefault("euler"); T.armArena(15, "pd-regular-bow-as"); const step = RB.orientationDefault();
ok("!! the lead is carried on in every FULL arm and in no AS one, with nothing else of the gunners changed; and the tool sets the page's rotation step whatever the process had", lead("full").every((o) => o.fullLead === true) && lead("as").every((o) => o.fullLead === false) && J(lead("full").map((o) => ({ ...o, fullLead: 0 }))) === J(lead("as").map((o) => ({ ...o, fullLead: 0 }))) && lead("as")[0].delay === 0.4 && lead("as")[1].delay === 0.6 && step === "rk4", `step ${step}`);
const M = { pos: [0, 0, 0], vel: [0, 0, 0], dir: [1, 0, 0] }, aim = (v, full) => G.aimSolution(M, [400, 0, 0], [-v, 0, 0], { ...G.GUN, muzzleSpeed: 500 }, 0, { full });
ok("why it could matter: for the main turrets' round the calculation gives up on a target closing at 300 units a second and answers when it is carried on; at 50, faster than any attacker here, it answers, the same to the bit", aim(300, false) === null && Math.abs(aim(300, true).t - 0.5) < 1e-9 && J(aim(50, false)) === J(aim(50, true)) && aim(50, false) !== null);
const all = BUILT.map((a) => got("fly", `${a}-as`)), flying = all.filter((f) => !f.arm.startsWith("close")), close = all.filter((f) => f.arm.startsWith("close"));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every fight is the page's built by hand, in every number of its tally; and the three pilots that keep control fly them as written: the winner, the attackers shot down, the ship's hit points left, the tick and the fastest attacker",
    BUILT.length === 16 && KINDS.every((k) => BUILT.some((a) => a.endsWith(k))) && BUILT.every((a) => got("fly", `${a}-as`).digest === got("hand", a)) && J(flying.map((f) => `${f.arm}:${f.winner}:${f.killed}:${Math.round(f.hp)}:${f.tick}:${f.fastest}`)) === J("pd-regular-bow-as:ship:8:1086:693:35.09 pd-regular-stern-as:ship:8:1122:735:34.98 pd-green-beam-as:none:3:1356:3600:42.58 pd-green-swarm-as:none:3:1014:3600:43.32 shipped-regular-beam-as:ship:8:330:1755:33.23 shipped-regular-swarm-as:fighters:4:0:587:34.02 shipped-green-bow-as:fighters:1:0:567:34.19 shipped-green-stern-as:fighters:0:0:573:34.04 league-regular-bow-as:ship:8:1032:701:34.86 league-regular-stern-as:ship:8:978:756:35.18 league-green-beam-as:none:4:924:3600:42.07 league-green-swarm-as:none:4:816:3600:41.89".split(" ")) && flying.every((f) => f.lost === 0 && f.gone === 0 && f.spin < 100), J(all.map((f) => f.tick)));
ok("!! the close-quarters pilot spins all eight of its fighters out of control in every one of them, some past any number a fighter can have, and never touches the ship; what they did after losing control is not counted as an attacker's speed; and under the old step the same fight ends with the ship shooting all eight down, spinning as wildly", close.length === 4 && close.every((f) => f.lost === 8 && f.gone >= 1 && f.gone <= 8 && f.hp === 1500 && f.fastest < 50 && f.spin < 1e6) && J(got("old", "")) === J(["ship", 8, true]), J([close.map((f) => [f.winner, f.killed, f.lost, f.gone]), got("old", "")]));
const craft = (id, w, vel, pos = [100, 0, 0], dead = false) => ({ id, dead, body: { w: [w, 0, 0], vel, pos } }), ship = craft(1, 0, [10, 0, 0], [0, 0, 0]), seen = (...ticks) => { const w = T.newWatch(); for (const t of ticks) T.watch(w, ship, t); return [[...w.lost], [...w.gone], w.spin, w.fastest]; };
ok("!! what is watched, on planted craft: a speed is against the ship; a fighter past 600 units, one shot down and one that has lost control add none, whatever they do after; 100 rad/s is lost and 99.9 is not; a spin or a speed past a million, or one that is no number, is gone and is no fighter's most spin",
    J(seen([craft(2, 1, [40, 0, 0])])) === J([[], [], 1, 30]) && J(seen([craft(2, 1, [40, 0, 0], [600, 0, 0])], [craft(2, 1, [90, 0, 0], [600.1, 0, 0])], [craft(3, 50, [900, 0, 0], [1, 0, 0], true)])) === J([[], [], 1, 30]) && J(seen([craft(2, 99.9, [15, 0, 0])], [craft(3, 100, [500, 0, 0])], [craft(3, 1, [700, 0, 0])])) === J([[3], [], 100, 5]) &&
    J(seen([craft(2, 2e6, [15, 0, 0])], [craft(2, 3, [15, 0, 0])])) === J([[2], [2], 0, 0]) && J(seen([craft(4, NaN, [15, 0, 0])])) === J([[4], [4], 0, 0]) && J(seen([craft(5, 2, [2e6, 0, 0], [900, 0, 0])])) === J([[], [5], 0, 0]) && J(seen([craft(6, 2, [NaN, 0, 0], [900, 0, 0])])) === J([[], [6], 0, 0]));
// planted worlds: o: arm (without its lead) -> { none: fights of the 64 without a winner, lost: per fight }; full: the FULL fights to change; fast
const PLAIN = (p, g) => (p === "close" ? { none: g === "regular" ? 48 : 64, lost: 4 } : { none: p === "pd" && g === "regular" ? 6 : 0, lost: 0 });
const W = ({ o = {}, full = [], fast = 125 } = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], q = { ...PLAIN(S.pilot, S.gunners), ...(o[`${S.pilot}-${S.gunners}-${S.kind}`] ?? {}) };
    return T.SEEDS.map((seed, i) => ({ seed, arm, winner: i < q.none ? "none" : i % 2 ? "ship" : "fighters", killed: 3, rammed: 1, hp: 100 + i, tick: 900 + 30 * i, digest: full.includes(`${arm} ${i}`) ? "other" : `d${i}`, fastest: S.lead === "full" ? 999 : i === 9 ? fast : 40, spin: 7, lost: S.lead === "full" ? 8 : q.lost + (i < (q.extra ?? 0) ? 1 : 0), gone: S.pilot === "close" ? 2 : 0 })); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], R = (...a) => T.reading(W(...a)), Y = ["THE LEAD NEVER GIVES UP", "THE BATTLESHIP'S TARGETS ARE SLOW", "THE CLOSE-QUARTERS PILOT LOSES CONTROL", "NOBODY ELSE DOES", "ITS FIGHTS DO NOT END"];
const Ry = R({ o: { "pd-regular-bow": { none: 8 }, "league-green-beam": { extra: 12 } } }), Rn = R({ o: { "close-green-bow": { lost: 0, extra: 64 }, "close-green-beam": { lost: 0 }, "close-regular-bow": { none: 47 }, "league-green-beam": { extra: 12 }, "shipped-regular-swarm": { extra: 1 } }, full: ["pd-green-bow-full 3", "close-regular-beam-full 5", "close-regular-beam-full 6"], fast: 125.01 }), Rp = R({ o: { "pd-regular-bow": { none: 9 } }, full: ["league-regular-stern-as 0"] });
ok("the readings: no fight that differs, 125 units a second, 2048 lost, 12 lost, 192 without a winner and 26 of the autopilot's name all five; one past each says how many and whose; only AS fights are counted for control, speed and winners",
    J(rr(Ry)) === J(Y) && Ry.lost.close === 2048 && Ry.lost.league === 12 && Ry.per["close-regular"].neither === 192 && Ry.per["pd-regular"].neither === 26 && Ry.per["pd-regular"].fights === 256 && Ry.per["pd-regular"].ship === 115 && Ry.per["pd-regular"].medianHp === 131.5 && Ry.per["pd-regular"].medianS === 61.5 && Ry.per["pd-regular"].killed === 768 && Ry.per["close-regular"].gone === 512 && Ry.fastest === 125 && J(Ry.per["pd-regular"]) === J(T.report(W({ o: { "pd-regular-bow": { none: 8 } } }))["pd-regular"]) &&
    J(rr(Rn)) === J(["NOT SHOWN (fights that differ, of 512 -- pd: 1; close: 2)", "NOT SHOWN (125.01 units a second)", "NOT SHOWN (1600 of 4096)", "NOT SHOWN (of 4096 -- shipped: 1; league: 12)", "NOT SHOWN (191 of its 256 have no winner, 24 of the autopilot's)"]) && J(rr(Rp)) === J(["NOT SHOWN (fights that differ, of 512 -- league: 1)", Y[1], Y[2], Y[3], "NOT SHOWN (192 of its 256 have no winner, 27 of the autopilot's)"]), J([Ry, Rn, Rp].map(rr)));
const tried = (F) => { try { return T.reading(F); } catch (e) { return { valid: `threw: ${e.message}` }; } }, Rv = [W().slice(0, -1), [...W().slice(0, -1), W()[0]], [...W(), W()[0]]].map(tried);
ok("a missing fight, one counted twice in its place, and one counted twice with none missing VOID everything", Rv.every((r) => !r.valid && rr(r).every((x) => x === "VOID")));
const src = noComments(fs.readFileSync(path.join(HERE, "battleshipGuns.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
