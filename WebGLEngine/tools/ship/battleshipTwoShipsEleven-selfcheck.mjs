// WebGLEngine/tools/ship/battleshipTwoShipsEleven-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/battleshipTwoShipsEleven.mjs (docs/BATTLESHIP-TWO-SHIPS-ELEVEN.md). Run: node tools/ship/battleshipTwoShipsEleven-selfcheck.mjs (~20 s; seed 15 and three practice fights of seeds 21-32, no seed of the round).
// SABOTAGED 2026-12-28, each on temporary copies of the tool and this gate beside a control copy that stayed green (the escort's rule itself is held by tools/ship/battleshipNearEscort-selfcheck.mjs): S1 a used seed: 1 red (the setup row) |
//   S2 half the seeds: 3 red (the setup row, the readings, the report) | S3 one ship: 1 red (the setup row) | S4 one escort: 3 red (the setup row, seed 15, the report) | S5 the arena's own escorts: 1 red (seed 15) | S6 both by the first
//   ship: 1 red (seed 15) | S7 each by the other ship: 1 red (seed 15) | S8 not going over to the other: 1 red (seed 15) | S9 another distance: 1 red (seed 15) | S10 twelve for eleven: 2 red (the setup row, seed 15) | S11 the wrong
//   attackers: 2 red (the setup row, seed 15) | S12 a sight wrong: 2 red (the setup row, seed 15) | S13 the fruit fly for the GPU Brain: 1 red (seed 15) | S14 no network: 1 red (seed 15) | S15 whatever step the process had: 1 red (seed 15)
//   | S16 fair with 23: 2 red (the setup row, the readings) | S17 fair to 769 in all: 2 red (the setup row, the readings) | S18 fair from 255 in all: 2 red (the setup row, the readings) | S19 342 left open let through: 2 red (the setup
//   row, the readings) | S20 only the ships' wins asked about: 1 red (the readings) | S21 eight in ten enough: 2 red (the setup row, the readings) | S22 within 260: 3 red (the setup row, the readings, the report) | S23 the nearest escort
//   for the furthest: 1 red (seed 15) | S24 lost escorts measured too: 1 red (seed 15) | S25 measured from the first ship: 1 red (seed 15) | S26 none left counted near: 2 red (the readings, the report) | S27 lost ships' fights counted: 2
//   red (the readings, the report) | S28 one ship lost counted, not two: 1 red (the report) | S29 the first ship's hit points alone: 1 red (seed 15) | S30 the first ship's rounds alone: 1 red (seed 15) | S31 a missing fight not noticed: 1
//   red (the missing row) | S32 a fight counted twice besides: 1 red (the missing row) | S33 a share dropped: 1 red (the setup row) | S34 the refusal to fly twice commented out: 1 red (the refusal row) | S35 an arm there is none of let by:
//   1 red (the refusal row).
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./battleshipTwoShipsEleven.mjs";
import * as TS from "./battleshipTwoShips.mjs";
import * as EN from "../../brain/escortNear.mjs";
import * as AP from "../../brain/autopilot6dof.mjs";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as P6 from "../../brain/pilot6dofPolicy.mjs";
import * as MG from "../../brain/seatGunnerMlp.mjs";
import * as RB from "../../physics/mechanics/rigidBody6dof.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["bow", "beam", "stern", "swarm"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const ARM = (k) => `gpu-shipped11-${k}`, N = fs.readFileSync(path.join(ENG, "..", "docs", "BATTLESHIP-TWO-SHIPS-ELEVEN.md"), "utf8").replace(/\s+/g, " ");
ok("!! seeds 18401-18656, above the two-ships round's; one setup x four attacks, as registered: the GPU Brain, green, against eleven of the shipped pilot's, that round's twelve less one; the shares are the seeds, each once; 120 s, two ships, two escorts; 24 wins each way and 256 to 768 in all, 341 left open, nine in ten within 250, that round's own",
    J(T.SEEDS) === J(Array.from({ length: 256 }, (_, i) => 18401 + i)) && Math.max(...TS.SEEDS) < T.SEEDS[0] && J(T.FLOWN) === J({ "gpu-shipped11": ["gpu", "shipped", 11, "green"] }) && J(TS.FLOWN["gpu-shipped12"]) === J(["gpu", "shipped", 12, "green", "near"]) && J(T.SETUPS) === J(["gpu-shipped11"]) && J(T.ARMS) === J(KINDS.map(ARM)) && J(T.ARM_SPECS) === J(Object.fromEntries(KINDS.map((kind) => [ARM(kind), { setup: "gpu-shipped11", kind }]))) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && [T, TS].every((q) => J([q.SECONDS, q.SHIPS, q.ESCORTS, q.LEAST, q.TOTAL, q.OPEN_AT_MOST, q.BY_THEIR_SHIP, q.SHARE]) === J([120, 2, 2, 24, [256, 768], 341, 250, 0.9])) && path.basename(T.OUT) === "battleship-two-ships-eleven.json");
if (J(T.SETUPS) !== J(["gpu-shipped11"])) { console.log("\n1 FAIL, and nothing below can be asked of other setups"); process.exit(1); }
ok("the registration says the same", /Fresh seeds 18401-18656 \(256\)\. 4 arms, 1024 fights/.test(N) && /from each start each side wins at least 24 of 256, and in all each side wins between 256 and 768 of 1024/.test(N) && /at most 341 of 1024 have none/.test(N) && /at least 9 of 10 have every escort left within 250 units/.test(N) && /\*\*One setup, GPU-SHIPPED11,\*\* from `bow`, `beam`, `stern` and `swarm`/.test(N) &&
    /two ships facing their enemy, two escorts flown/.test(N) && /the first by the first ship and the second by the second, and by the other ship once its own is lost; 120 s/.test(N) && /the trained GPU Brain in every seat of both ships, `green` sight/.test(N) && /turned back at 100 units/.test(N) && EN.LEASH === 100);
// (the rule by itself is held by tools/ship/battleshipNearEscort-selfcheck.mjs)
// the fights built by hand, not through the tool: the network and the pilot from their files, the sight's numbers written out
const SIGHT = { delay: 0.6, sigma: 0.06, observe: { window: 0.5, sigmaRange: 0.02 } }, NET = { module: MG, weights: W32("seatGunnerMlpWeightsDefault.json") }, SHIPPED = P6.pilotFor(W32("pilot6dofWeightsDefault-d18.json"));
const byHand = (seed, k) => {
    const n = 11; RB.setOrientationDefault("rk4"); const A = BS.build(seed, k, { fighters: n, gunners: SIGHT, network: NET, ships: 2, escorts: 2 }).arena, C = A.crafts, F = C.filter((c) => c.team !== C[0].team), B = [C[0], C[n + 1]], G = C.slice(n + 2), mine = (e) => (B[e].dead ? B[1 - e] : B[e]); F.forEach((c) => { c.pilot = SHIPPED; });
    for (const [e, E] of G.entries()) { const was = E.pilot ?? AP.decide; let home = 0; E.pilot = (b, t, o) => { const S = mine(e), p = was(b, t, o), q = [0, 1, 2].map((i) => b.pos[i] - S.body.pos[i]), u = [0, 1, 2].map((i) => b.vel[i] - S.body.vel[i]), d = Math.hypot(...q), w = (q[0] * u[0] + q[1] * u[1] + q[2] * u[2]) / Math.max(d, 1e-9); if (S.dead) return p; if (home) { if (w < -3 && d < 90) home = 0; } else if (w > 0 && d + w * w / 10 > 100) { home = 1; if (w < -3 && d < 90) home = 0; } if (!home) return p; const g = [0, 1, 2].map((i) => -0.12 * q[i] - 0.9 * u[i]), m = Math.hypot(...g) || 1; return { ...AP.decide(b, { pos: [0, 1, 2].map((i) => b.pos[i] + 1000 * g[i] / m), vel: b.vel }, { ...o, weaponSpeed: undefined, standoff: 0 }), firing: p.firing }; }; }
    while (!A.done) SA.stepSpaceArena(A); const up = F.some((c) => !c.dead), own = [...B, ...G].some((c) => !c.dead), L = B.filter((c) => !c.dead).length, Q = L ? G.flatMap((E, e) => (E.dead ? [] : [Math.hypot(...[0, 1, 2].map((i) => E.body.pos[i] - mine(e).body.pos[i]))])) : [];
    return J([own && !up ? "ship" : !own && up ? "fighters" : "none", F.filter((c) => c.status === "destroyed").length, L, G.filter((c) => !c.dead).length, Q.length ? Math.max(...Q) : null, Math.max(0, B[0].hp) + Math.max(0, B[1].hp), B.reduce((z, S) => z + S.seats.reduce((q, x) => q + x.state.gun.fired, 0), 0), A.i]);
};
const FL = [...KINDS.map((k) => [15, k]), [32, "beam"], [24, "swarm"], [23, "swarm"]];
RB.setOrientationDefault("euler"); const all = FL.map(([s, k]) => T.flyArm(s, ARM(k))), told = all.map((f) => `${f.arm.slice(14)}${f.seed}:${f.winner}:${f.killed}:${f.shipsLeft}${f.escortsLeft}:${f.furthest === null ? "-" : Math.round(f.furthest)}:${Math.round(f.hp)}:${f.fired}:${f.tick}`);
ok("!! seed 15 from every start, and three practice fights seen before the round was registered (in the one from the beam an escort goes over to the other ship and it matters), as flown when this tool was written: each is the page's fight built by hand, eleven attackers, the near rule written again on each of the two escorts that are there, on the engine's own rotation step whatever the process had; the winner, the attackers shot down, how many ships and escorts are left and how far the furthest from its ship, both ships' hit points and rounds and the tick as written; and every way to end, none, one and two ships and escorts left, and an escort left with one ship, are among them",
    FL.every(([s, k], i) => { const f = all[i]; return f.seed === s && J([f.winner, f.killed, f.shipsLeft, f.escortsLeft, f.furthest, f.hp, f.fired, f.tick]) === byHand(s, k); }) && ["ship", "fighters", "none"].every((w) => all.some((f) => f.winner === w)) && [0, 1, 2].every((v) => all.some((f) => f.shipsLeft === v) && all.some((f) => f.escortsLeft === v)) && all.some((f) => f.shipsLeft === 1 && f.escortsLeft > 0) && J(told) === J("bow15:none:10:20:-:1038:5998:3600 beam15:ship:11:21:193:282:2904:1053 stern15:fighters:5:00:-:0:3566:1680 swarm15:ship:11:21:89:516:2743:956 beam32:fighters:6:00:-:0:1980:880 swarm24:none:9:11:168:42:5413:3600 swarm23:ship:11:22:137:1992:3450:1811".split(" ")), told.join(" "));
// planted worlds: the ships' wins per start, the attackers', how many of the 200 fights a start that end with a ship and an escort left end further off than 250
const W = (ship = [128, 128, 128, 128], att = [128, 128, 128, 128], away = 20) => T.ARMS.flatMap((arm, k) => { const s = ship[k], a = att[k]; if (s + a > 256) throw new Error(`planted ${arm}: ${s + a} winners of 256`);
    return T.SEEDS.map((seed, i) => ({ seed, arm, winner: i < s ? "ship" : i < s + a ? "fighters" : "none", killed: 1, shipsLeft: i < 6 ? 0 : i < 60 ? 1 : 2, escortsLeft: i < 100 ? 2 : i < 206 ? 1 : 0, furthest: i < 6 || i >= 206 ? null : i < 206 - away ? 250 : 250.1, hp: 1, fired: 1, tick: 900 + 30 * i })); });
const rr = (r) => [r.r1, r.r2, r.r3], R = (...a) => rr(T.reading(W(...a))), Y = ["ELEVEN ARE FAIR", "TWO FIGHTS IN THREE HAVE A WINNER", "THEY STAY BY THEIR SHIPS"], D = [128, 128, 128, 128];
const got = [R([24, 77, 77, 78], [232, 179, 179, 178]), R([232, 180, 180, 176], [24, 76, 76, 80]), R([86, 85, 85, 85], [86, 86, 85, 85]), R([23, 128, 128, 128], [233, 128, 128, 128]), R([128, 128, 233, 128], [128, 128, 23, 128]), R([192, 192, 192, 193], [64, 64, 64, 63]), R([64, 64, 64, 63], [192, 192, 192, 193]), R([86, 85, 85, 85], [85, 86, 85, 85]), R(D, D, 21)];
ok("the readings: 24 wins from a start, 256 and 768 in all, 341 left open and nine in ten by their ships name all three, whichever side; one past each says what fails",
    J(got) === J([Y, Y, Y, ["NOT SHOWN (wins -- bow: the ships 23)", Y[1], Y[2]], ["NOT SHOWN (wins -- stern: the attackers 23)", Y[1], Y[2]], ["NOT SHOWN (wins -- the ships 769 in all; the attackers 255 in all)", Y[1], Y[2]], ["NOT SHOWN (wins -- the ships 255 in all; the attackers 769 in all)", Y[1], Y[2]], [Y[0], "NOT SHOWN (342 of 1024 have none)", Y[2]], [Y[0], Y[1], "NOT SHOWN (716 of 800)"]]), J(got));
const p0 = T.reading(W([100, 128, 128, 128], D, 21)), p1 = T.report(W([100, 128, 128, 128], D, 21))[ARM("bow")];
ok("the report: the wins, the fights without a winner, the ships and the escorts lost, a ship and an escort left and how near, and the median length, off the fights", J(p1) === J({ fights: 256, ship: 100, attackers: 128, neither: 28, shipsLost: 66, escortsLost: 206, anyLeft: 200, byTheirShip: 179, medianS: 157.5 }) && J(p1) === J(p0.per[ARM("bow")]) && J(p0.total) === J({ ship: 484, attackers: 512, neither: 28, shipsLost: 264, escortsLost: 824, anyLeft: 800, byTheirShip: 716 }), J(p1));
const F0 = W(), Rv = [F0.slice(0, -1), [...F0.slice(0, -1), F0[0]], [...F0, F0[0]], F0.map((f, i) => (i === F0.length - 1 ? { ...f, seed: 21 } : f))].map((F) => T.reading(F));
ok("a missing fight, one counted twice in its place or besides, and one of another seed VOID everything", Rv.every((r) => !r.valid && rr(r).every((x) => x === "VOID")));
const src = noComments(fs.readFileSync(path.join(HERE, "battleshipTwoShipsEleven.mjs"), "utf8")), threw = (() => { try { T.armArena(15, ARM("below")); return null; } catch (e) { return e.message; } })();
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm gpu-shipped11-below/.test(threw || "") && FL.every(([s]) => !T.SEEDS.includes(s)));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
