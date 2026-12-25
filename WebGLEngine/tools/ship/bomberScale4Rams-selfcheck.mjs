// WebGLEngine/tools/ship/bomberScale4Rams-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4Rams.mjs (docs/BOMBER-SCALE4-RAMS.md). Run: node tools/ship/bomberScale4Rams-selfcheck.mjs (~5 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-21, before any fight of the round, each restored after:
//   R1 the scaled slide flown at scale 2's numbers               -> 1 red (seed 15 as flown)
//   R2 the early break never applied                             -> 2 red (the guide, seed 15)
//   R3 reading 1 compares against the treatment's own rams       -> 1 red (at the bars)
//   R4 the checks never void                                     -> 1 red (at the bars: VOID)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4Rams.mjs";
import * as JS from "./bomberJetSlide.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832]];
ok("!! seeds 2901-2932, fresh in the bomber line; scale 4; three arms; span ratio 2; SCALED SLIDE 700 m / 80 m; EARLY BREAK 600 m; bars 6, 24, 6", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 2901 + i)) &&
    T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && T.SCALE === 4 && J(T.ARMS) === J(["base", "scaled-slide", "early-break"]) && Math.abs(T.spanRatio(4) - 2) < 1e-12 &&
    J(T.SCALED_SLIDE) === J({ range: 700, offset: 80 }) && T.EARLY_BREAK === 600 && J(T.BARS) === J({ rams: 6, gunfire: 24, kill: 6 }));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-RAMS.md"), "utf8");
ok("the registration says the same", /Fresh seeds 2901-2932/.test(note) && /inside \*\*700 m\*\*, passing \*\*80 m\*\*/.test(note) && /\*\*600 m\*\* instead of 300/.test(note) && /at least 24 of 32/.test(note));
const at = (pos) => JS.slideHeading(pos, [-150, 0, 0], [0, 0, 500], [60, 0, 0], T.SCALED_SLIDE);
ok("!! the scaled slide acts from 700 m (the default not past 350) and aims 80 m aside; the default slide is unchanged", at([600, 5, 500]) !== null && JS.slideHeading([600, 5, 500], [-150, 0, 0], [0, 0, 500], [60, 0, 0]) === null &&
    Math.abs(Math.PI - Math.abs(at([600, 0, 500])) - Math.atan(80 / 600)) < 1e-9 && J(JS.SLIDE) === J({ range: 350, offset: 40 }));
const eb = T.armArena(15, "early-break"), base = T.armArena(15, "base");
ok("!! each arm's fighters fly at scale 4; EARLY BREAK's guide breaks at 600 m, BASE's at 300, and nothing else in the guide moves", eb.arena.crafts.slice(1).every((c) => c.guide.breakRange === 600) &&
    base.arena.crafts.slice(1).every((c) => c.guide.breakRange === 300) && J({ ...eb.arena.crafts[1].guide, breakRange: 300 }) === J(base.arena.crafts[1].guide) && Math.abs(base.arena.crafts[0].bomber.k / T.spanRatio(4) - eb.arena.crafts[0].bomber.k / 2) < 1e-12);
const three = T.ARMS.map((a) => T.flyArm(15, a)), fp = (f) => f.fighters.map((x) => x.extra.firedPerAttack);
ok("!! seed 15 as flown when this gate was written (seen early, said in the RESULT): BASE rammed on the first pass; both treatments take the ram out and the bomber survives",
    three[0].bomberStatus === "collided" && three[0].roundsHit === 36 && J(fp(three[1])) === J([[0, 12], [0, 12], [20, 7]]) && three[1].bomberStatus === "airborne" && three[1].roundsHit === 24 &&
    J(fp(three[2])) === J([[1, 4], [0, 4], [5, 4]]) && three[2].bomberStatus === "airborne" && three[2].roundsHit === 18, J(three.map((f) => [f.bomberStatus, f.roundsHit, fp(f)])));
const fx = (o) => ({ id: 1, status: "airborne", fired: 5, leftAt: 20, collidedWith: null, extra: { attacks: 2, firedPerAttack: [5, 2], takenAtSecond: 3, handBacks: [{ linedUp: true }] }, ...o });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10,
    bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne",
    fighters: [1, 2, 3].map((id) => fx({ id, extra: { attacks: spec[a].again ? 2 : 1, firedPerAttack: [5, 2], takenAtSecond: 3, handBacks: spec[a].again ? [{ linedUp: true }] : [] } })) })));
const R = T.reading(plant({ base: { shot: 18, ram: 12, again: true }, "scaled-slide": { shot: 24, ram: 6, again: true }, "early-break": { shot: 12, ram: 7, again: true } }));
ok("!! at the bars: SCALED SLIDE 6 fewer rams and 24 shot down -> both, not the cost; EARLY BREAK 5 fewer rams and 11 fewer down -> the cost only; no re-attack -> VOID",
    R["scaled-slide"].r1 === "IT TAKES OUT THE RAMS" && R["scaled-slide"].r2 === "GUNFIRE STILL WINS" && R["scaled-slide"].r3 === "NOT SHOWN" &&
    R["early-break"].r1 === "NOT SHOWN" && R["early-break"].r2 === "NOT SHOWN" && R["early-break"].r3 === "IT COSTS THE KILL" &&
    T.reading(plant({ base: { shot: 18, ram: 12, again: true }, "scaled-slide": { shot: 24, ram: 6, again: false }, "early-break": { shot: 12, ram: 7, again: true } }))["scaled-slide"].r1 === "VOID", J([R["scaled-slide"], R["early-break"]]));
const P = T.report(plant({ base: { shot: 18, ram: 12, again: true }, "scaled-slide": { shot: 24, ram: 6, again: true }, "early-break": { shot: 12, ram: 7, again: true } }));
ok("report: first-pass and re-attack rounds counted apart; first-pass hits are the hits before the first re-attack began", P.base.firstPassFired === 96 * 5 && P.base.reattackFired === 96 * 2 && P.base.firstPassHits === 32 * 3 && P.base.firedInReattack === 96);
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4Rams.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it flies the line-up round's arena and LINE-UP-150, imported; refuses to fly twice; this gate flies no seed of the round", /LU\.armArena\(seed, "lineup", L150\.LINEUP150, SCALE, opts\)/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
