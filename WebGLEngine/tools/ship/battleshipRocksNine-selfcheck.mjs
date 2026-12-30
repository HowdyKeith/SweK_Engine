// WebGLEngine/tools/ship/battleshipRocksNine-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/battleshipRocksNine.mjs (docs/BATTLESHIP-ROCKS-NINE.md). Run: node tools/ship/battleshipRocksNine-selfcheck.mjs (~10 s; seed 15 and a practice fight, no seed of the round).
// SABOTAGED 2026-12-30, each on temporary copies of the tool and this gate beside a control copy that stayed green: S1 a used seed: 1 red (the setup row) | S2 half the seeds: 3 red (the setup row, the readings, the report) | S3 an escort:
//   1 red (seed 15) | S4 two ships: 1 red (seed 15) | S5 no rocks: 3 red (the setup row, the rocks row, seed 15) | S6 twenty rocks: 3 red (the setup row, the rocks row, seed 15) | S7 the rocks not passed on: 2 red (the rocks row, seed 15)
//   | S8 ten for nine: 2 red (the setup row, seed 15) | S9 eight for nine: 2 red (the setup row, seed 15) | S10 a sight wrong: 2 red (the setup row, seed 15) | S11 the wrong attackers: 1 red (seed 15) | S12 the wrong hand: 2 red (the setup
//   row, seed 15) | S13 a setup left out: 1 red (the setup row) | S14 the fruit fly's aim as it was trained: 1 red (seed 15) | S15 no network: 1 red (seed 15) | S16 whatever step the process had: 1 red (seed 15) | S17 fair with 23: 2 red
//   (the setup row, the readings) | S18 fair to 769 in all: 2 red (the setup row, the readings) | S19 fair from 255 in all: 2 red (the setup row, the readings) | S20 205 left open let through: 2 red (the setup row, the readings) | S21 only
//   the ship's wins asked about: 1 red (the readings) | S22 each reading of the other setup: 1 red (the readings) | S23 the last not asked for a winner: 1 red (the readings) | S24 the fair ones not told apart: 1 red (the readings) | S25
//   fair ones named though void: 1 red (the missing row) | S26 the struck counted among the shot down: 1 red (seed 15) | S27 the struck forgotten: 1 red (seed 15) | S28 fights with a struck attacker counted: 1 red (the report) | S29 the
//   ship always left: 1 red (seed 15) | S30 a missing fight not noticed: 1 red (the missing row) | S31 a fight counted twice besides: 1 red (the missing row) | S32 a share dropped: 1 red (the setup row) | S33 the refusal to fly twice
//   commented out: 1 red (the refusal row) | S34 an arm there is none of let by: 1 red (the refusal row).
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./battleshipRocksNine.mjs";
import * as TK from "./battleshipRocksAlone.mjs";
import { aimAhead } from "../../brain/fighterAimAhead.mjs";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as SR from "../../brain/spaceRocks.mjs";
import * as P6 from "../../brain/pilot6dofPolicy.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as RB from "../../physics/mechanics/rigidBody6dof.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["bow", "beam", "stern", "swarm"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
// what is registered, written out again: the hand, the attackers dealt in turn (a the autopilot, s the shipped), how many, and the sight
const WAS = { "rule-shipped9": ["rule", "s", 9, "middle"], "fix-pd9": ["fix", "a", 9, "middle"] }, SU = Object.keys(WAS), N = fs.readFileSync(path.join(ENG, "..", "docs", "BATTLESHIP-ROCKS-NINE.md"), "utf8").replace(/\s+/g, " ");
ok("!! seeds 25701-25956, above every earlier battleship round's; two setups x four attacks, as registered; the shares are the seeds, each once; 120 s, 24 rocks; 24 wins each way and 256 to 768 in all, 204 left open",
    J(T.SEEDS) === J(Array.from({ length: 256 }, (_, i) => 25701 + i)) && Math.max(...TK.SEEDS) < T.SEEDS[0] && J(T.SETUPS) === J(SU) && J(T.ARMS) === J(SU.flatMap((s) => KINDS.map((k) => `${s}-${k}`))) && J(T.ARM_SPECS) === J(Object.fromEntries(SU.flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, { setup, kind }])))) && SU.every((s) => T.FLOWN[s].length === 4 && [0, 2, 3].every((k) => T.FLOWN[s][k] === WAS[s][k])) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && J([T.SECONDS, T.ROCKS, T.LEAST, T.TOTAL, T.OPEN_AT_MOST]) === J([120, 24, 24, [256, 768], 204]) && path.basename(T.OUT) === "battleship-rocks-nine.json");
if (J(T.SETUPS) !== J(SU)) { console.log("\n1 FAIL, and nothing below can be asked of other setups"); process.exit(1); }
ok("the registration says the same, and every setup is in its table with its gunners", /Fresh seeds 25701-25956 \(256\)\. 8 arms, 2048 fights/.test(N) && /from each start each side wins at least 24 of 256, and in all each side wins between 256 and 768 of 1024/.test(N) && /at most 204 of 1024 have none/.test(N) && /one ship and no escort, 120 s, the engine's own rotation step \(RK4\), 24 rocks laid for the seed and the start, the navigation layer off, `middle` gunners/.test(N) && SU.every((s) => N.includes(`| ${s.toUpperCase()} | \`${WAS[s][3]}\` |`)) && /RULE-SHIPPED9, the hand gunner's rule in every seat against nine of the shipped pilot's; FIX-PD9, the trained fruit fly with its aim put right against nine of the autopilot's/.test(N));
ok("the rocks are the page's: its box asks for 24, the module's own count, of 8 to 20 units and 150 to 330 from the ship", /rocks: rocks \? 24 : 0,/.test(noComments(fs.readFileSync(path.join(ENG, "space-battleship.html"), "utf8"))) && SR.ROCK_DEFAULTS.count === 24 && KINDS.every((k) => { const A = T.armArena(15, `fix-pd9-${k}`).arena; return J(A.rocks) === J(SR.rockField(15, k)) && A.rocks.length === 24 && A.rocks.every((q) => q.radius >= 8 && q.radius <= 20 && Math.hypot(...q.pos) >= 149.99 && Math.hypot(...q.pos) <= 330.01); }));
// the fights built by hand, not through the tool: the networks and the pilots from their files, the sights' numbers written out, and the fruit fly's word on the aim dropped on its way out of the network and not in its weights
const SIGHT = { middle: { delay: 0.44, sigma: 0.036, observe: { window: 0.58, sigmaRange: 0.012 } } };
const mute = { ...SG, gunnerFactory: (w, sight, o) => (seat, k) => { const g = SG.gunnerFactory(w, sight, o)(seat, k), finish = g.finish; g.finish = (prep, y) => finish(prep, y && [0, 0, y[2]]); return g; } };
const NET = { rule: null, fix: { module: mute, weights: W32("seatGunnerWeightsDefault.json") } }, FLIER = { a: aimAhead(0.6), s: P6.pilotFor(W32("pilot6dofWeightsDefault-d18.json")) };
const byHand = (seed, s, k) => {
    const [h, who, n, sight] = WAS[s]; RB.setOrientationDefault("rk4"); const A = BS.build(seed, k, { fighters: n, gunners: SIGHT[sight], network: NET[h], rocks: 24 }).arena, [S, ...F] = A.crafts; F.forEach((c, j) => { c.pilot = FLIER[who[j % who.length]]; });
    while (!A.done) SA.stepSpaceArena(A); const up = F.some((c) => !c.dead), own = !S.dead;
    return J([own && !up ? "ship" : !own && up ? "fighters" : "none", F.filter((c) => c.status === "destroyed").length, F.filter((c) => c.status === "struck").length, !S.dead, Math.max(0, S.hp), S.seats.reduce((q, x) => q + x.state.gun.fired, 0), A.i]);
};
const FL = [...SU.flatMap((s) => KINDS.map((k) => [15, s, k])), [22, "rule-shipped9", "bow"]];
RB.setOrientationDefault("euler"); const all = FL.map(([d, s, k]) => T.flyArm(d, `${s}-${k}`)), told = all.map((f) => `${f.arm}-${f.seed}:${f.winner}:${f.killed}:${f.struck}:${+f.shipLeft}:${Math.round(f.hp)}:${f.fired}:${f.tick}`);
ok("!! seed 15 with both setups from every start, and a practice fight without a winner seen before the round was registered, as flown when this tool was written: each is the page's fight built by hand, with its rocks and no escort, the networks, the pilots and the sights written out, on the engine's own rotation step whatever the process had; the winner, the attackers shot down and lost to a rock, whether the ship is left, its hit points and rounds and the tick as written; and every way to end is among them",
    FL.every(([d, s, k], i) => { const f = all[i]; return f.seed === d && f.arm === `${s}-${k}` && J([f.winner, f.killed, f.struck, f.shipLeft, f.hp, f.fired, f.tick]) === byHand(d, s, k); }) && ["ship", "fighters", "none"].every((w) => all.some((f) => f.winner === w)) && all.some((f) => f.struck > 1) && J(told) === J("rule-shipped9-bow-15:none:5:2:1:132:1251:3600 rule-shipped9-beam-15:ship:8:1:1:204:1339:1945 rule-shipped9-stern-15:none:6:2:1:132:1186:3600 rule-shipped9-swarm-15:fighters:3:1:0:0:418:565 fix-pd9-bow-15:ship:7:2:1:294:1191:753 fix-pd9-beam-15:ship:7:2:1:132:3402:2154 fix-pd9-stern-15:fighters:2:2:0:0:652:602 fix-pd9-swarm-15:ship:8:1:1:24:1669:1105 rule-shipped9-bow-22:none:5:1:1:258:1644:3600".split(" ")), told.join(" "));
// planted worlds: by setup the ship's wins per start and the attackers'
const D = [128, 128, 128, 128], W = (o = {}) => SU.flatMap((s) => { const [ship = D, att = D] = o[s] ?? []; return KINDS.flatMap((kind, k) => { if (ship[k] + att[k] > 256) throw new Error(`planted ${kind}: ${ship[k] + att[k]} winners of 256`);
    return T.SEEDS.map((seed, i) => ({ seed, arm: `${s}-${kind}`, winner: i < ship[k] ? "ship" : i < ship[k] + att[k] ? "fighters" : "none", killed: 1, struck: i % 3, shipLeft: i >= 6, hp: 1, fired: 1, tick: 900 + 30 * i })); }); });
const rr = (r) => [r.r1, r.r2, r.r3], Y = ["NINE OF THE SHIPPED PILOT'S ARE FAIR AGAINST THE RULE", "NINE OF THE AUTOPILOT'S ARE FAIR AGAINST THE FRUIT FLY", "FOUR FIGHTS IN FIVE HAVE A WINNER"], not = (o) => Y.map((y, i) => o[i + 1] ?? y), got = [W(), W({ "rule-shipped9": [[24, 77, 77, 78], [232, 179, 179, 178]], "fix-pd9": [[232, 180, 180, 176], [24, 76, 76, 80]] }), W({ "rule-shipped9": [D, [128, 128, 26, 26]], "fix-pd9": [[26, 26, 128, 128]] }),
    W({ "rule-shipped9": [[23, 128, 128, 128], [233, 128, 128, 128]] }), W({ "fix-pd9": [[128, 128, 233, 128], [128, 128, 23, 128]], "rule-shipped9": [[192, 192, 192, 193], [64, 64, 64, 63]] }), W({ "fix-pd9": [[64, 64, 64, 63], [192, 192, 192, 193]] }), W({ "rule-shipped9": [D, [128, 128, 26, 25]], "fix-pd9": [[25, 26, 128, 128]] })].map((F) => T.reading(F));
ok("the readings: 24 wins from a start, 256 and 768 in all and 204 left open name them; one past each says what fails, each setup by itself; and those that are fair are listed",
    J(got.map(rr)) === J([Y, Y, Y, not({ 1: "NOT SHOWN (rule-shipped9, wins -- bow: the ship 23)" }), not({ 1: "NOT SHOWN (rule-shipped9, wins -- the ship 769 in all; the attackers 255 in all)", 2: "NOT SHOWN (fix-pd9, wins -- stern: the attackers 23)" }), not({ 2: "NOT SHOWN (fix-pd9, wins -- the ship 255 in all; the attackers 769 in all)" }), not({ 3: "NOT SHOWN (rule-shipped9: 205 of 1024 have none; fix-pd9: 205 of 1024 have none)" })]) && J(got.map((g) => g.fair)) === J([SU, SU, SU, ["fix-pd9"], [], ["rule-shipped9"], SU]), J(got.map(rr)));
const p0 = T.reading(W({ "fix-pd9": [[100, 128, 128, 128], D] })), p1 = p0.per["fix-pd9-bow"];
ok("the report: the wins, the fights without a winner, the ship lost, the attackers a rock took and the median length, off the fights", J(p1) === J({ fights: 256, ship: 100, attackers: 128, neither: 28, shipLost: 6, struck: 255, medianS: 157.5 }) && J(p0.total["fix-pd9"]) === J({ ship: 484, attackers: 512, neither: 28, shipLost: 24, struck: 1020 }), J(p1));
const F0 = W(), Rv = [F0.slice(0, -1), [...F0.slice(0, -1), F0[0]], [...F0, F0[0]], F0.map((f, i) => (i === F0.length - 1 ? { ...f, seed: 21 } : f))].map((F) => T.reading(F));
ok("a missing fight, one counted twice in its place or besides, and one of another seed VOID everything", Rv.every((r) => !r.valid && !r.fair.length && rr(r).every((x) => x === "VOID")));
const src = noComments(fs.readFileSync(path.join(HERE, "battleshipRocksNine.mjs"), "utf8")), threw = (() => { try { T.armArena(15, "fix-pd9-below"); return null; } catch (e) { return e.message; } })();
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm fix-pd9-below/.test(threw || "") && FL.every(([d]) => !T.SEEDS.includes(d)));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
