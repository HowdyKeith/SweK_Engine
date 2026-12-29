// WebGLEngine/tools/ship/battleshipOneEscort-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/battleshipOneEscort.mjs (docs/BATTLESHIP-ONE-ESCORT.md). Run: node tools/ship/battleshipOneEscort-selfcheck.mjs (~15 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-27, before any fight of the round, on temporary copies removed after:
//   E1   a used seed                                  -> 1 (the setups row)
//   E2   half the seeds                               -> 3 (the setups row, the readings, the report)
//   E3   no escort                                    -> 2 (the setups row, seed 15)
//   E4   two escorts                                  -> 2 (the setups row, seed 15)
//   E5   the escort never sent                        -> 1 (seed 15)
//   E6   two ships                                    -> 1 (seed 15)
//   E7   the fruit fly's aim as it was trained        -> 1 (seed 15)
//   E8   the GPU Brain for the fruit fly              -> 1 (seed 15)
//   E9   the rule for the GPU Brain                   -> 1 (seed 15)
//   E10  nine for ten                                 -> 2 (the setups row, seed 15)
//   E11  the rule at middle                           -> 2 (the setups row, seed 15)
//   E12  the mix flown by the autopilot               -> 1 (seed 15)
//   E13  the league-trained for the shipped           -> 1 (seed 15)
//   E14  one of the seven left out                    -> 1 (the setups row)
//   E15  whatever step the process had                -> 1 (seed 15)
//   E16  60 s                                         -> 2 (the setups row, seed 15)
//   E17  fair with 23                                 -> 2 (the setups row, the readings)
//   E18  fair from 255 in all                         -> 1 (the setups row)
//   E19  fair to 769 in all                           -> 2 (the setups row, the readings)
//   E20  129 left open let through                    -> 2 (the setups row, the readings)
//   E21  only the ship's wins asked about             -> 1 (the readings)
//   E22  reading 1 on the tens                        -> 1 (the readings)
//   E23  reading 2 on the nines                       -> 1 (the readings)
//   E24  reading 3 on the tens                        -> 1 (the readings)
//   E25  the seven only asked for a winner            -> 1 (the readings)
//   E26  the nines asked for a winner too             -> 1 (the readings)
//   E27  ten sent where nine are fair too             -> 1 (the readings)
//   E28  ten sent unfair                              -> 1 (the readings)
//   E29  the ship left said the other way             -> 1 (seed 15)
//   E30  an attacker taken for the escort             -> 1 (seed 15)
//   E31  the escort lost counted left                 -> 1 (the report)
//   E32  a missing fight not noticed                  -> 1 (the missing row)
//   E33  a fight counted twice besides                -> 1 (the missing row)
//   E34  a share dropped                              -> 1 (the setups row)
//   E35  the refusal to fly twice commented out       -> 1 (the refusal row)
//   'The seven only asked for a winner' got through at first: no planted world left a pair of tens open too often. One does now.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./battleshipOneEscort.mjs";
import * as BT from "./battleshipTrained.mjs";
import * as FT from "./battleshipFlyAim.mjs";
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
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
// what is registered, written out again: the hand, the attackers dealt in turn (a the autopilot, s the shipped, l the league-trained), how many and the sight
const WAS = { "rule-pd8": ["rule", "a", 8, "regular"], "rule-mix8": ["rule", "asl", 8, "regular"], "rule-shipped8": ["rule", "s", 8, "middle"], "fix-pd8": ["fix", "a", 8, "middle"], "fix-mix8": ["fix", "asl", 8, "middle"], "gpu-pd8": ["gpu", "a", 8, "middle"], "gpu-mix8": ["gpu", "asl", 8, "middle"],
    "fix-shipped10": ["fix", "s", 10, "regular"], "gpu-shipped10": ["gpu", "s", 10, "regular"], "fix-shipped9": ["fix", "s", 9, "regular"], "gpu-shipped9": ["gpu", "s", 9, "regular"] }, SU = Object.keys(WAS);
const N = fs.readFileSync(path.join(ENG, "..", "docs", "BATTLESHIP-ONE-ESCORT.md"), "utf8").replace(/\s+/g, " "), page = noComments(fs.readFileSync(path.join(ENG, "space-battleship.html"), "utf8"));
ok("!! seeds 16201-16456, above every earlier battleship round's; eleven setups x four attacks, as registered: today's seven, ten of the shipped pilot's, today's nine; the shares are the seeds, each once; 120 s, one escort; the page's rule doubled: 24 wins each way and 256 to 768 in all, 128 left open",
    J(T.SEEDS) === J(Array.from({ length: 256 }, (_, i) => 16201 + i)) && Math.max(...BT.SEEDS, ...FT.SEEDS) < T.SEEDS[0] && J(T.SETUPS) === J(SU) && J([T.SEVEN, T.TENS, T.NINES]) === J([SU.slice(0, 7), ["fix-shipped10", "gpu-shipped10"], ["fix-shipped9", "gpu-shipped9"]]) && J(T.ARMS) === J(SU.flatMap((s) => KINDS.map((k) => `${s}-${k}`))) && SU.every((s) => [0, 2, 3].every((k) => T.FLOWN[s][k] === WAS[s][k])) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && J([T.SECONDS, T.ESCORTS, T.LEAST, T.TOTAL, T.OPEN_AT_MOST]) === J([120, 1, 24, [256, 768], 128]) && path.basename(T.OUT) === "battleship-one-escort.json");
if (J(T.SETUPS) !== J(SU)) { console.log("\n1 FAIL, and nothing below can be asked of other setups"); process.exit(1); }
ok("the registration says the same", /Fresh seeds 16201-16456 \(256\), as many as a confirmation has\. 44 arms, 11264 fights/.test(N) && /from each start each side wins at least 24 of 256, and in all each side wins between 256 and 768 of 1024/.test(N) && /at most 128 of 1024 have none/.test(N) && /one ship facing its enemy, ONE ESCORT, 120 s/.test(N) && N.includes("| RULE | **RULE-PD8**, `regular` | **RULE-MIX8**, `regular` | **RULE-SHIPPED8**, `middle` | |") &&
    N.includes("| FIX | **FIX-PD8**, `middle` | **FIX-MIX8**, `middle` | **FIX-SHIPPED10**, `regular` | FIX-SHIPPED9, `regular` |") && N.includes("| GPUNET | **GPU-PD8**, `middle` | **GPU-MIX8**, `middle` | **GPU-SHIPPED10**, `regular` | GPU-SHIPPED9, `regular` |") && /if neither FIX-SHIPPED9 nor GPU-SHIPPED9 is fair/.test(N));
ok("!! the page offers escorts, flown by the arena's own pilot as this round had them, but one or two beside one ship, or two beside two, since 2026-12-28, which stay by them and set numbers of their own (docs/BATTLESHIP-NEAR-ESCORT.md, docs/BATTLESHIP-TWO-ESCORTS.md; for a day it set ten of the shipped pilot's, by this round); without one it sets what this round flew: these sights and numbers, its fruit fly's aim put right, its autopilot aiming ahead and its league-trained pilot trimmed", /id="nesc" type="number" min="0" max="12"/.test(page) && /escortFlies = escorts >= ships && escorts <= 2 \? Array\.from\(\{ length: escorts \}, nearEscort\) : \[ESCORT_PILOT\];/.test(page) && /const ESCORT_PILOT = \{ id: "pd", fn: undefined/.test(page) && /ships, escorts, escortPilot: escortFlies\[0\]\.fn && escortFlies\.map\(\(p\) => p\.fn\) \}\)/.test(page) && /const TRAINED_PAIRS = \{ pd: \{ gunners: "middle", fighters: 8 \}, mix: \{ gunners: "middle", fighters: 8 \}, league: \{ gunners: "middle", fighters: 7 \}, shipped: \{ gunners: "regular", fighters: 9 \} \};/.test(page) &&
    /rule: \{ shipped: \{ gunners: "middle" \}, league: \{ fighters: 7 \} \},\s+fly: TRAINED_PAIRS, mlp: TRAINED_PAIRS/.test(page) && /h\.mend && url === h\.file \? FA\.withAim\(r\.weights\)/.test(page) && /id: "pd", fn: AA\.aimAhead\(\)/.test(page) && /mix: \["pd", "shipped", "league"\]/.test(page) && !/setOrientationDefault/.test(page) && BS.SECONDS === 120 && BS.DEFAULT_GUNNERS === "regular" && BS.FIGHTERS === 8 && /const ONE_ESCORT = Object\.freeze\(\{ rule: \{ pd: 8, mix: 7, league: 7, shipped: 7 \}, fly: \{ pd: 8, mix: 7, league: 7, shipped: 8 \}, mlp: \{ pd: 7, mix: 7, league: 7, shipped: 8 \} \}\);/.test(page));
// the fights built by hand, not through the tool: the networks and the pilots from their files, the sights' numbers written out, and the fruit fly's word on the aim dropped on its way out of the network and not in its weights
const SIGHT = { regular: { delay: 0.4, sigma: 0.03, observe: { window: 0.6, sigmaRange: 0.01 } }, middle: { delay: 0.44, sigma: 0.036, observe: { window: 0.58, sigmaRange: 0.012 } } };
const mute = { ...SG, gunnerFactory: (w, sight, o) => (seat, k) => { const g = SG.gunnerFactory(w, sight, o)(seat, k), finish = g.finish; g.finish = (prep, y) => finish(prep, y && [0, 0, y[2]]); return g; } };
const NET = { rule: null, fix: { module: mute, weights: W32("seatGunnerWeightsDefault.json") }, gpu: { module: MG, weights: W32("seatGunnerMlpWeightsDefault.json") } }, FLIER = { a: aimAhead(0.6), s: P6.pilotFor(W32("pilot6dofWeightsDefault-d18.json")), l: trimAim(P6.pilotFor(W32("pilot6dofWeightsLeague-d18.json")), [0, -0.03, -0.055]) };
const byHand = (s, k) => {
    const [h, who, n, sight] = WAS[s]; RB.setOrientationDefault("rk4"); const A = BS.build(15, k, { fighters: n, gunners: SIGHT[sight], network: NET[h], escorts: 1 }).arena, [S, ...R] = A.crafts, F = R.filter((c) => c.team !== S.team), E = R.filter((c) => c.team === S.team); F.forEach((c, j) => { c.pilot = FLIER[who[j % who.length]]; });
    while (!A.done) SA.stepSpaceArena(A); const up = F.some((c) => !c.dead), own = !S.dead || E.some((c) => !c.dead);
    return J([E.length, own && !up ? "ship" : !own && up ? "fighters" : "none", F.filter((c) => c.status === "destroyed").length, !S.dead, !E[0].dead, Math.max(0, S.hp), S.seats.reduce((q, x) => q + x.state.gun.fired, 0), A.i]);
};
const FL = SU.map((s, i) => [s, KINDS[(i + (i >> 2)) % 4]]); RB.setOrientationDefault("euler"); const all = FL.map(([s, k]) => T.flyArm(15, `${s}-${k}`)), told = all.map((f) => `${f.arm}:${f.winner}:${f.killed}:${+f.shipLeft}${+f.escortLeft}:${Math.round(f.hp)}:${f.fired}:${f.tick}`);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every setup from one start is the page's fight built by hand, on the engine's own rotation step whatever the process had; the winner, the attackers shot down, the ship and the escort left or not, the ship's hit points and rounds and the tick as written; and both ends of ship and escort are among them",
    FL.every(([s, k], i) => { const f = all[i]; return J([1, f.winner, f.killed, f.shipLeft, f.escortLeft, f.hp, f.fired, f.tick]) === byHand(s, k); }) && KINDS.every((k) => FL.some((q) => q[1] === k)) && [0, 1].every((v) => all.some((f) => +f.shipLeft === v) && all.some((f) => +f.escortLeft === v)) && J(told) === J("rule-pd8-bow:ship:8:10:384:594:670 rule-mix8-beam:ship:8:10:132:804:876 rule-shipped8-stern:ship:8:10:114:591:992 fix-pd8-swarm:ship:8:10:186:1382:783 fix-mix8-beam:ship:8:10:6:2780:2104 gpu-pd8-stern:fighters:5:00:0:618:619 gpu-mix8-swarm:ship:8:11:654:1687:1698 fix-shipped10-bow:fighters:5:00:0:1080:578 gpu-shipped10-stern:fighters:2:00:0:562:566 fix-shipped9-swarm:ship:9:10:402:1435:737 gpu-shipped9-bow:ship:9:10:150:1063:694".split(" ")), told.join(" "));
// planted worlds: setup -> [the ship's wins per start, the attackers']
const same = (n) => [n, n, n, n], D0 = Object.fromEntries(SU.map((s) => [s, [same(120), T.NINES.includes(s) ? [150 - 14, 130, 130, 23] : same(110)]]));
const W = (o = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], k = KINDS.indexOf(S.kind), [ship, att] = o[S.setup] ?? D0[S.setup], s = ship[k], a = att[k]; if (s + a > 256) throw new Error(`planted ${arm}: ${s + a} winners of 256`);
    return T.SEEDS.map((seed, i) => ({ seed, arm, winner: i < s ? "ship" : i < s + a ? "fighters" : "none", killed: 1, shipLeft: i >= 7, escortLeft: i < 200, hp: 1, fired: 1, tick: 900 + 30 * i })); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4], R = (o) => T.reading(W(o)), Y = ["TODAY'S SEVEN ARE FAIR WITH AN ESCORT", "TEN OF THE SHIPPED PILOT'S ARE FAIR", "NINE ARE NOT", "NEARLY EVERY FIGHT HAS A WINNER"];
const Ry = R({ "rule-pd8": [[24, 77, 77, 78], [232, 179, 179, 178]], "gpu-mix8": [[232, 180, 180, 176], [24, 76, 76, 80]], "rule-shipped8": [same(112), same(112)], "gpu-shipped9": [[23, 120, 120, 120], same(110)] });
const Rn = R({ "rule-pd8": [[23, 120, 120, 120], same(130)], "rule-mix8": [same(120), [120, 23, 120, 120]], "fix-pd8": [same(63), [193, 193, 193, 190]], "fix-shipped10": [[192, 192, 192, 193], same(63)], "gpu-shipped9": [same(120), same(120)], "gpu-pd8": [same(112), [112, 112, 112, 111]] });
ok("the readings: 24 wins from a start, 256 and 768 in all and 128 left open name all four; one past each says what fails, on either side; what the page could send is ten where nine with the same hand are not fair",
    J(rr(Ry)) === J(Y) && Ry.total["rule-pd8"].ship === 256 && Ry.total["rule-pd8"].attackers === 768 && Ry.total["rule-shipped8"].neither === 128 && J(Ry.could) === J(T.TENS) && J(Ry.fair) === J(SU.slice(0, 9)) &&
    rr(Rn)[0] === "NOT SHOWN (rule-pd8, wins -- bow: the ship 23 | rule-mix8, wins -- beam: the attackers 23 | fix-pd8, wins -- the ship 252 in all; the attackers 769 in all)" && rr(Rn)[1] === "NOT SHOWN (fix-shipped10, wins -- the ship 769 in all; the attackers 252 in all)" && rr(Rn)[2] === "NOT SHOWN (fair: gpu-shipped9)" && rr(Rn)[3] === `NOT SHOWN (rule-mix8: ${1024 - 480 - 383} of 1024 have none; gpu-pd8: 129 of 1024 have none)` && Rn.could.length === 0 && J(rr(R({ "gpu-shipped10": [same(112), [112, 112, 112, 111]] }))) === J([Y[0], Y[1], Y[2], "NOT SHOWN (gpu-shipped10: 129 of 1024 have none)"]), J([Ry, Rn].map(rr)));
const p0 = Ry.per["fix-pd8-bow"];
ok("the report: the wins, the fights without a winner, the ship and the escort lost and the median length, off the fights", J(p0) === J({ fights: 256, ship: 120, attackers: 110, neither: 26, shipLost: 7, escortLost: 56, medianS: 157.5 }) && J(T.report(W())["fix-pd8-bow"]) === J(p0), J(p0));
const F0 = W(), Rv = [F0.slice(0, -1), [...F0.slice(0, -1), F0[0]], [...F0, F0[0]], F0.map((f, i) => (i === F0.length - 1 ? { ...f, seed: 21 } : f))].map((F) => T.reading(F));
ok("a missing fight, one counted twice in its place or besides, and one of another seed VOID everything", Rv.every((r) => !r.valid && rr(r).every((x) => x === "VOID") && !r.could.length && !r.fair.length));
const src = noComments(fs.readFileSync(path.join(HERE, "battleshipOneEscort.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8"), threw = (() => { try { T.armArena(15, "rule-pd8-below"); return null; } catch (e) { return e.message; } })();
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm rule-pd8-below/.test(threw || "") && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
