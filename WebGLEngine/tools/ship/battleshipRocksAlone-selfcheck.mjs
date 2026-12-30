// WebGLEngine/tools/ship/battleshipRocksAlone-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/battleshipRocksAlone.mjs (docs/BATTLESHIP-ROCKS-ALONE.md). Run: node tools/ship/battleshipRocksAlone-selfcheck.mjs (~15 s; seed 15 and a practice fight, no seed of the round).
// SABOTAGED 2026-12-29, each on temporary copies of the tool and this gate beside a control copy that stayed green: S1 a used seed: 1 red (the setup row) | S2 half the seeds: 3 red (the setup row, the readings, the report) | S3 an escort:
//   1 red (seed 15) | S4 two ships: 1 red (seed 15) | S5 no rocks: 3 red (the setup row, the rocks row, seed 15) | S6 twenty rocks: 3 red (the setup row, the rocks row, seed 15) | S7 the rocks not passed on: 2 red (the rocks row, seed 15)
//   | S8 nine for ten: 2 red (the setup row, seed 15) | S9 ten for nine: 2 red (the setup row, seed 15) | S10 a sight wrong: 2 red (the setup row, seed 15) | S11 the wrong attackers: 1 red (seed 15) | S12 the wrong hand: 2 red (the setup
//   row, seed 15) | S13 a setup left out: 1 red (the setup row) | S14 the fruit fly's aim as it was trained: 1 red (seed 15) | S15 no network: 1 red (seed 15) | S16 whatever step the process had: 1 red (seed 15) | S17 fair with 23: 2 red
//   (the setup row, the readings) | S18 fair to 769 in all: 2 red (the setup row, the readings) | S19 fair from 255 in all: 2 red (the setup row, the readings) | S20 205 left open let through: 2 red (the setup row, the readings) | S21 only
//   the ship's wins asked about: 1 red (the readings) | S22 the last setup not asked if fair: 1 red (the readings) | S23 the last not asked for a winner: 1 red (the readings) | S24 the fair ones not told apart: 1 red (the readings) | S25
//   fair ones named though void: 1 red (the missing row) | S26 the struck counted among the shot down: 1 red (seed 15) | S27 the struck forgotten: 1 red (seed 15) | S28 fights with a struck attacker counted: 1 red (the report) | S29 the
//   ship always left: 1 red (seed 15) | S30 a missing fight not noticed: 1 red (the missing row) | S31 a fight counted twice besides: 1 red (the missing row) | S32 a share dropped: 1 red (the setup row) | S33 the refusal to fly twice
//   commented out: 1 red (the refusal row) | S34 an arm there is none of let by: 1 red (the refusal row).
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./battleshipRocksAlone.mjs";
import * as TK from "./battleshipRocks.mjs";
import { aimAhead } from "../../brain/fighterAimAhead.mjs";
import { trimAim } from "../../brain/fighterTrimAim.mjs";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as SR from "../../brain/spaceRocks.mjs";
import * as P6 from "../../brain/pilot6dofPolicy.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as MG from "../../brain/seatGunnerMlp.mjs";
import * as RB from "../../physics/mechanics/rigidBody6dof.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["bow", "beam", "stern", "swarm"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
// what is registered, written out again: the hand, the attackers dealt in turn (a the autopilot, s the shipped, l the league-trained), how many, and the sight
const WAS = { "rule-pd10": ["rule", "a", 10, "regular"], "rule-mix9": ["rule", "asl", 9, "regular"], "rule-league8": ["rule", "l", 8, "regular"], "rule-shipped10": ["rule", "s", 10, "middle"], "fix-pd10": ["fix", "a", 10, "middle"], "fix-mix9": ["fix", "asl", 9, "middle"], "fix-league8": ["fix", "l", 8, "middle"], "fix-shipped11": ["fix", "s", 11, "regular"],
    "gpu-pd9": ["gpu", "a", 9, "middle"], "gpu-mix9": ["gpu", "asl", 9, "middle"], "gpu-league8": ["gpu", "l", 8, "middle"], "gpu-shipped11": ["gpu", "s", 11, "regular"] }, SU = Object.keys(WAS), N = fs.readFileSync(path.join(ENG, "..", "docs", "BATTLESHIP-ROCKS-ALONE.md"), "utf8").replace(/\s+/g, " ");
ok("!! seeds 19701-19956, above every earlier battleship round's; twelve setups x four attacks, as registered; the shares are the seeds, each once; 120 s, 24 rocks; 24 wins each way and 256 to 768 in all, 204 left open",
    J(T.SEEDS) === J(Array.from({ length: 256 }, (_, i) => 19701 + i)) && Math.max(...TK.SEEDS) < T.SEEDS[0] && J(T.SETUPS) === J(SU) && J(T.ARMS) === J(SU.flatMap((s) => KINDS.map((k) => `${s}-${k}`))) && J(T.ARM_SPECS) === J(Object.fromEntries(SU.flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, { setup, kind }])))) && SU.every((s) => T.FLOWN[s].length === 4 && [0, 2, 3].every((k) => T.FLOWN[s][k] === WAS[s][k])) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && J([T.SECONDS, T.ROCKS, T.LEAST, T.TOTAL, T.OPEN_AT_MOST]) === J([120, 24, 24, [256, 768], 204]) && path.basename(T.OUT) === "battleship-rocks-alone.json");
if (J(T.SETUPS) !== J(SU)) { console.log("\n1 FAIL, and nothing below can be asked of other setups"); process.exit(1); }
ok("the registration says the same, and every setup is in its table with its gunners", /Fresh seeds 19701-19956 \(256\)\. 48 arms, 12288 fights/.test(N) && /from each start each side wins at least 24 of 256, and in all each side wins between 256 and 768 of 1024/.test(N) && /at most 204 of 1024 have none/.test(N) && /the field `brain\/spaceRocks\.mjs` lays for the seed and the start, 24 rocks/.test(N) && /without the escort: one ship, 120 s/.test(N) && /the page's navigation layer is off/.test(N) && SU.every((s) => N.includes(`| ${s.toUpperCase()} | \`${WAS[s][3]}\` |`)));
ok("the rocks are the page's: its box asks for 24, the module's own count, of 8 to 20 units and 150 to 330 from the ship", /rocks: rocks \? 24 : 0,/.test(noComments(fs.readFileSync(path.join(ENG, "space-battleship.html"), "utf8"))) && SR.ROCK_DEFAULTS.count === 24 && KINDS.every((k) => { const A = T.armArena(15, `rule-pd10-${k}`).arena; return J(A.rocks) === J(SR.rockField(15, k)) && A.rocks.length === 24 && A.rocks.every((q) => q.radius >= 8 && q.radius <= 20 && Math.hypot(...q.pos) >= 149.99 && Math.hypot(...q.pos) <= 330.01); }));
// the fights built by hand, not through the tool: the networks and the pilots from their files, the sights' numbers written out, and the fruit fly's word on the aim dropped on its way out of the network and not in its weights
const SIGHT = { regular: { delay: 0.4, sigma: 0.03, observe: { window: 0.6, sigmaRange: 0.01 } }, middle: { delay: 0.44, sigma: 0.036, observe: { window: 0.58, sigmaRange: 0.012 } } };
const mute = { ...SG, gunnerFactory: (w, sight, o) => (seat, k) => { const g = SG.gunnerFactory(w, sight, o)(seat, k), finish = g.finish; g.finish = (prep, y) => finish(prep, y && [0, 0, y[2]]); return g; } };
const NET = { rule: null, fix: { module: mute, weights: W32("seatGunnerWeightsDefault.json") }, gpu: { module: MG, weights: W32("seatGunnerMlpWeightsDefault.json") } }, FLIER = { a: aimAhead(0.6), s: P6.pilotFor(W32("pilot6dofWeightsDefault-d18.json")), l: trimAim(P6.pilotFor(W32("pilot6dofWeightsLeague-d18.json")), [0, -0.03, -0.055]) };
const byHand = (seed, s, k) => {
    const [h, who, n, sight] = WAS[s]; RB.setOrientationDefault("rk4"); const A = BS.build(seed, k, { fighters: n, gunners: SIGHT[sight], network: NET[h], rocks: 24 }).arena, [S, ...F] = A.crafts; F.forEach((c, j) => { c.pilot = FLIER[who[j % who.length]]; });
    while (!A.done) SA.stepSpaceArena(A); const up = F.some((c) => !c.dead), own = !S.dead;
    return J([own && !up ? "ship" : !own && up ? "fighters" : "none", F.filter((c) => c.status === "destroyed").length, F.filter((c) => c.status === "struck").length, !S.dead, Math.max(0, S.hp), S.seats.reduce((q, x) => q + x.state.gun.fired, 0), A.i]);
};
const FL = [...SU.map((s, i) => [15, s, KINDS[(i + (i >> 2)) % 4]]), [33, "rule-shipped10", "beam"]];
RB.setOrientationDefault("euler"); const all = FL.map(([d, s, k]) => T.flyArm(d, `${s}-${k}`)), told = all.map((f) => `${f.arm}-${f.seed}:${f.winner}:${f.killed}:${f.struck}:${+f.shipLeft}:${Math.round(f.hp)}:${f.fired}:${f.tick}`);
ok("!! seed 15 with every setup, and a practice fight without a winner seen before the round was registered, as flown when this tool was written: each is the page's fight built by hand, with its rocks and no escort, the networks, the pilots and the sights written out, on the engine's own rotation step whatever the process had; the winner, the attackers shot down and lost to a rock, whether the ship is left, its hit points and rounds and the tick as written; and every way to end is among them",
    FL.every(([d, s, k], i) => { const f = all[i]; return f.seed === d && f.arm === `${s}-${k}` && J([f.winner, f.killed, f.struck, f.shipLeft, f.hp, f.fired, f.tick]) === byHand(d, s, k); }) && ["ship", "fighters", "none"].every((w) => all.some((f) => f.winner === w)) && all.some((f) => f.struck > 1) && J(told) === J("rule-pd10-bow-15:ship:8:2:1:78:597:659 rule-mix9-beam-15:fighters:2:1:0:0:589:632 rule-league8-stern-15:fighters:2:2:0:0:254:584 rule-shipped10-swarm-15:fighters:2:1:0:0:419:548 fix-pd10-beam-15:fighters:1:2:0:0:1214:617 fix-mix9-stern-15:fighters:1:2:0:0:634:587 fix-league8-swarm-15:fighters:4:0:0:0:1161:588 fix-shipped11-bow-15:fighters:5:2:0:0:1118:572 gpu-pd9-stern-15:fighters:2:2:0:0:591:602 gpu-mix9-swarm-15:fighters:3:1:0:0:990:595 gpu-league8-bow-15:ship:6:2:1:114:939:667 gpu-shipped11-beam-15:ship:9:2:1:132:2347:1667 rule-shipped10-beam-33:none:7:2:1:312:1381:3600".split(" ")), told.join(" "));
// planted worlds: by setup the ship's wins per start and the attackers'
const D = [128, 128, 128, 128], W = (o = {}) => SU.flatMap((s) => { const [ship = D, att = D] = o[s] ?? []; return KINDS.flatMap((kind, k) => { if (ship[k] + att[k] > 256) throw new Error(`planted ${kind}: ${ship[k] + att[k]} winners of 256`);
    return T.SEEDS.map((seed, i) => ({ seed, arm: `${s}-${kind}`, winner: i < ship[k] ? "ship" : i < ship[k] + att[k] ? "fighters" : "none", killed: 1, struck: i % 3, shipLeft: i >= 6, hp: 1, fired: 1, tick: 900 + 30 * i })); }); });
const rr = (r) => [r.r1, r.r2], Y = ["ALL TWELVE ARE FAIR", "FOUR FIGHTS IN FIVE HAVE A WINNER"], not = (o) => Y.map((y, i) => o[i + 1] ?? y), got = [W(), W({ "rule-pd10": [[24, 77, 77, 78], [232, 179, 179, 178]], "gpu-shipped11": [[232, 180, 180, 176], [24, 76, 76, 80]], "fix-mix9": [D, [128, 128, 26, 26]] }),
    W({ "fix-league8": [[23, 128, 128, 128], [233, 128, 128, 128]] }), W({ "gpu-shipped11": [[128, 128, 233, 128], [128, 128, 23, 128]], "rule-pd10": [[192, 192, 192, 193], [64, 64, 64, 63]] }), W({ "rule-shipped10": [[64, 64, 64, 63], [192, 192, 192, 193]] }), W({ "rule-pd10": [D, [128, 128, 26, 25]], "gpu-shipped11": [[25, 26, 128, 128]] })].map((F) => T.reading(F));
ok("the readings: 24 wins from a start, 256 and 768 in all and 204 left open name them; one past each says what fails and of which setup, the first and the last among them; and those that are fair are listed",
    J(got.map(rr)) === J([Y, Y, not({ 1: "NOT SHOWN (fix-league8, wins -- bow: the ship 23)" }), not({ 1: "NOT SHOWN (rule-pd10, wins -- the ship 769 in all; the attackers 255 in all | gpu-shipped11, wins -- stern: the attackers 23)" }), not({ 1: "NOT SHOWN (rule-shipped10, wins -- the ship 255 in all; the attackers 769 in all)" }), not({ 2: "NOT SHOWN (rule-pd10: 205 of 1024 have none; gpu-shipped11: 205 of 1024 have none)" })]) && J(got[0].fair) === J(SU) && J(got[3].fair) === J(SU.slice(1, 11)), J(got.map(rr)));
const p0 = T.reading(W({ "gpu-mix9": [[100, 128, 128, 128], D] })), p1 = p0.per["gpu-mix9-bow"];
ok("the report: the wins, the fights without a winner, the ship lost, the attackers a rock took and the median length, off the fights", J(p1) === J({ fights: 256, ship: 100, attackers: 128, neither: 28, shipLost: 6, struck: 255, medianS: 157.5 }) && J(p0.total["gpu-mix9"]) === J({ ship: 484, attackers: 512, neither: 28, shipLost: 24, struck: 1020 }), J(p1));
const F0 = W(), Rv = [F0.slice(0, -1), [...F0.slice(0, -1), F0[0]], [...F0, F0[0]], F0.map((f, i) => (i === F0.length - 1 ? { ...f, seed: 21 } : f))].map((F) => T.reading(F));
ok("a missing fight, one counted twice in its place or besides, and one of another seed VOID everything", Rv.every((r) => !r.valid && !r.fair.length && rr(r).every((x) => x === "VOID")));
const src = noComments(fs.readFileSync(path.join(HERE, "battleshipRocksAlone.mjs"), "utf8")), threw = (() => { try { T.armArena(15, "rule-pd10-below"); return null; } catch (e) { return e.message; } })();
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm rule-pd10-below/.test(threw || "") && FL.every(([d]) => !T.SEEDS.includes(d)));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
