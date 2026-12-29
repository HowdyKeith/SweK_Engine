// WebGLEngine/tools/ship/battleshipNearEight-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/battleshipNearEight.mjs (docs/BATTLESHIP-NEAR-EIGHT.md). Run: node tools/ship/battleshipNearEight-selfcheck.mjs (~5 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-28, each on temporary copies of the tool and this gate beside a control copy that stayed green (the escort's rule itself is held by tools/ship/battleshipNearEscort-selfcheck.mjs): S1 a used seed: 1 red (the setup row) |
//   S2 half the seeds: 3 red (the setup row, the readings, the report) | S3 two escorts: 2 red (the setup row, seed 15) | S4 seven attackers: 2 red (the setup row, seed 15) | S5 the wrong attackers: 2 red (the setup row, seed 15) | S6 a
//   sight wrong: 2 red (the setup row, seed 15) | S7 the fruit fly's aim as it was trained: 1 red (seed 15) | S8 no network: 1 red (seed 15) | S9 today's escort: 1 red (seed 15) | S10 another distance: 1 red (seed 15) | S11 stays by the
//   wrong craft: 1 red (seed 15) | S12 whatever step the process had: 1 red (seed 15) | S13 fair with 23: 2 red (the setup row, the readings) | S14 fair to 769 in all: 2 red (the setup row, the readings) | S15 fair from 255 in all: 2 red
//   (the setup row, the readings) | S16 52 left open let through: 2 red (the setup row, the readings) | S17 only the ship's wins asked about: 1 red (the readings) | S18 the distance asked of lost ones too: 1 red (the report) | S19 within
//   200 counted to 210: 1 red (the report) | S20 a missing fight not noticed: 1 red (the missing row) | S21 a fight counted twice besides: 1 red (the missing row) | S22 a share dropped: 1 red (the setup row) | S23 the refusal to fly twice
//   commented out: 1 red (the refusal row).
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./battleshipNearEight.mjs";
import * as NE from "./battleshipNearEscort.mjs";
import * as EN from "../../brain/escortNear.mjs";
import * as AP from "../../brain/autopilot6dof.mjs";
import { aimAhead } from "../../brain/fighterAimAhead.mjs";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as RB from "../../physics/mechanics/rigidBody6dof.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["bow", "beam", "stern", "swarm"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const SU = ["fix-pd8"];
const N = fs.readFileSync(path.join(ENG, "..", "docs", "BATTLESHIP-NEAR-EIGHT.md"), "utf8").replace(/\s+/g, " ");
ok("!! seeds 16801-17056, above the near-escort round's; one setup x four attacks, as registered: eight of the autopilot's, middle sight; the shares are the seeds, each once; 120 s, one escort; 24 wins each way and 256 to 768 in all, 51 left open, that round's own",
    J(T.SEEDS) === J(Array.from({ length: 256 }, (_, i) => 16801 + i)) && Math.max(...NE.SEEDS) < T.SEEDS[0] && J(T.FLOWN) === J({ "fix-pd8": ["pd", 8, "middle"] }) && J(T.ARMS) === J(KINDS.map((k) => `fix-pd8-${k}`)) && J(T.ARM_SPECS) === J(Object.fromEntries(KINDS.map((kind) => [`fix-pd8-${kind}`, { setup: "fix-pd8", kind }]))) && J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) &&
    J([T.SECONDS, T.ESCORTS, T.LEAST, T.TOTAL, T.OPEN_AT_MOST]) === J([120, 1, 24, [256, 768], 51]) && J([T.LEAST, T.TOTAL, T.OPEN_AT_MOST]) === J([NE.LEAST, NE.TOTAL, NE.OPEN_AT_MOST]) && path.basename(T.OUT) === "battleship-near-eight.json");
if (J(T.SETUPS) !== J(SU)) { console.log("\n1 FAIL, and nothing below can be asked of other setups"); process.exit(1); }
ok("the registration says the same", /Fresh seeds 16801-17056 \(256\)\. 4 arms, 1024 fights/.test(N) && /from each start each side wins at least 24 of 256, and in all each side wins between 256 and 768 of 1024/.test(N) && /at most 51 of 1024 have none/.test(N) && /\*\*One setup, FIX-PD8,\*\* from `bow`, `beam`, `stern` and `swarm`/.test(N) && /turned back at 100 units/.test(N) && /`middle` sight/.test(N) && EN.LEASH === 100);
// the fights built by hand, not through the tool: the networks and the pilots from their files, the sights' numbers written out, and the fruit fly's word on the aim dropped on its way out of the network and not in its weights
const SIGHT = { delay: 0.44, sigma: 0.036, observe: { window: 0.58, sigmaRange: 0.012 } };
const mute = { ...SG, gunnerFactory: (w, sight, o) => (seat, k) => { const g = SG.gunnerFactory(w, sight, o)(seat, k), finish = g.finish; g.finish = (prep, y) => finish(prep, y && [0, 0, y[2]]); return g; } };
const NET = { module: mute, weights: W32("seatGunnerWeightsDefault.json") }, PD = aimAhead(0.6);
const byHand = (k) => {
    RB.setOrientationDefault("rk4"); const A = BS.build(15, k, { fighters: 8, gunners: SIGHT, network: NET, escorts: 1 }).arena, [S, ...R] = A.crafts, F = R.filter((c) => c.team !== S.team), [E] = R.filter((c) => c.team === S.team); F.forEach((c) => { c.pilot = PD; });
    { const was = E.pilot ?? AP.decide; let home = 0; E.pilot = (b, t, o) => { const p = was(b, t, o), q = [0, 1, 2].map((i) => b.pos[i] - S.body.pos[i]), u = [0, 1, 2].map((i) => b.vel[i] - S.body.vel[i]), d = Math.hypot(...q), w = (q[0] * u[0] + q[1] * u[1] + q[2] * u[2]) / Math.max(d, 1e-9); if (S.dead) return p; if (home) { if (w < -3 && d < 90) home = 0; } else if (w > 0 && d + w * w / 10 > 100) { home = 1; if (w < -3 && d < 90) home = 0; } if (!home) return p; const g = [0, 1, 2].map((i) => -0.12 * q[i] - 0.9 * u[i]), m = Math.hypot(...g) || 1; return { ...AP.decide(b, { pos: [0, 1, 2].map((i) => b.pos[i] + 1000 * g[i] / m), vel: b.vel }, { ...o, weaponSpeed: undefined, standoff: 0 }), firing: p.firing }; }; }
    while (!A.done) SA.stepSpaceArena(A); const up = F.some((c) => !c.dead), own = !S.dead || !E.dead;
    return J([own && !up ? "ship" : !own && up ? "fighters" : "none", F.filter((c) => c.status === "destroyed").length, !S.dead, !E.dead, Math.hypot(...[0, 1, 2].map((i) => E.body.pos[i] - S.body.pos[i])), Math.max(0, S.hp), S.seats.reduce((q, x) => q + x.state.gun.fired, 0), A.i]);
};
RB.setOrientationDefault("euler"); const all = KINDS.map((k) => T.flyArm(15, `fix-pd8-${k}`)), told = all.map((f) => `${f.arm}:${f.winner}:${f.killed}:${+f.shipLeft}${+f.escortLeft}:${Math.round(f.apart)}:${Math.round(f.hp)}:${f.fired}:${f.tick}`);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every start is the page's fight built by hand, eight attackers, the near escort's rule written again on the escort that is there, on the engine's own rotation step whatever the process had; the winner, the attackers shot down, the ship and the escort left or not and how far apart, the ship's hit points and rounds and the tick as written; and both sides win one",
    KINDS.every((k, i) => { const f = all[i]; return J([f.winner, f.killed, f.shipLeft, f.escortLeft, f.apart, f.hp, f.fired, f.tick]) === byHand(k); }) && ["ship", "fighters"].every((w) => all.some((f) => f.winner === w)) && J(told) === J("fix-pd8-bow:ship:8:10:100:258:1172:712 fix-pd8-beam:fighters:2:00:2754:0:1218:3236 fix-pd8-stern:fighters:0:00:131:0:610:569 fix-pd8-swarm:ship:8:11:106:870:1936:1310".split(" ")), told.join(" "));
// planted worlds: the ship's wins per start, the attackers'
const W = (ship = [128, 128, 128, 128], att = [128, 128, 128, 128]) => T.ARMS.flatMap((arm, k) => { const s = ship[k], a = att[k]; if (s + a > 256) throw new Error(`planted ${arm}: ${s + a} winners of 256`);
    return T.SEEDS.map((seed, i) => ({ seed, arm, winner: i < s ? "ship" : i < s + a ? "fighters" : "none", killed: 1, shipLeft: i >= 6, escortLeft: i < 206, apart: i < 6 || i >= 206 ? 10 : i < 100 ? 150 : i < 180 ? 200 : 200.1, hp: 1, fired: 1, tick: 900 + 30 * i })); });
const rr = (r) => [r.r1, r.r2], R = (...a) => rr(T.reading(W(...a))), YES = ["EIGHT ARE FAIR", "NEARLY EVERY FIGHT HAS A WINNER"];
const got = [R([24, 77, 77, 78], [232, 179, 179, 178]), R([232, 180, 180, 176], [24, 76, 76, 80]), R([116, 115, 115, 115]), R([23, 128, 128, 128], [233, 128, 128, 128]), R([128, 128, 233, 128], [128, 128, 23, 128]), R([192, 192, 192, 193], [64, 64, 64, 63]), R([64, 64, 64, 63], [192, 192, 192, 193]), R([116, 115, 115, 114])];
ok("the readings: 24 wins from a start, 256 and 768 in all and 51 left open name both, whichever side; one past each says what fails",
    J(got) === J([YES, YES, YES, ["NOT SHOWN (wins -- bow: the ship 23)", YES[1]], ["NOT SHOWN (wins -- stern: the attackers 23)", YES[1]], ["NOT SHOWN (wins -- the ship 769 in all; the attackers 255 in all)", YES[1]], ["NOT SHOWN (wins -- the ship 255 in all; the attackers 769 in all)", YES[1]], [YES[0], "NOT SHOWN (52 of 1024 have none)"]]), J(got));
const p0 = T.reading(W([100, 128, 128, 128])), p1 = T.report(W([100, 128, 128, 128]))["fix-pd8-bow"];
ok("the report: the wins, the fights without a winner, the ship and the escort lost, both left and how near, and the median length, off the fights", J(p1) === J({ fights: 256, ship: 100, attackers: 128, neither: 28, shipLost: 6, escortLost: 50, bothLeft: 200, within150: 94, within200: 174, medianS: 157.5 }) && J(p1) === J(p0.per["fix-pd8-bow"]) && J(p0.total) === J({ ship: 484, attackers: 512, neither: 28, shipLost: 24, escortLost: 200, bothLeft: 800, within150: 376, within200: 696 }), J(p1));
const F0 = W(), Rv = [F0.slice(0, -1), [...F0.slice(0, -1), F0[0]], [...F0, F0[0]], F0.map((f, i) => (i === F0.length - 1 ? { ...f, seed: 21 } : f))].map((F) => T.reading(F));
ok("a missing fight, one counted twice in its place or besides, and one of another seed VOID everything", Rv.every((r) => !r.valid && rr(r).every((x) => x === "VOID")));
const src = noComments(fs.readFileSync(path.join(HERE, "battleshipNearEight.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8"), threw = (() => { try { T.armArena(15, "fix-pd8-below"); return null; } catch (e) { return e.message; } })();
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm fix-pd8-below/.test(threw || "") && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
