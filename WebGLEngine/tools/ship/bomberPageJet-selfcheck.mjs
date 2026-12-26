// WebGLEngine/tools/ship/bomberPageJet-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberPageJet.mjs (docs/BOMBER-PAGE-JET.md). Run: node tools/ship/bomberPageJet-selfcheck.mjs (~15 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   P1 the library's lineup option ignored                   -> 2 red (the lineup-option row, seed 15)
//   P2 the beam arms flown head-on                            -> 2 red (conditions, seed 15)
//   P3 reading 1's bar of 12 fewer jets lowered to 6          -> 1 red (the readings row; its planted mixed attack first crossed the kills bar and was corrected before these sabotages)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberPageJet.mjs";
import * as DF from "./bomberDefaultFights.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764]];
ok("!! seeds 5801-5832, fresh in the bomber line; eight arms, PLAIN and LINEUP for stern, beam, head-on and mixed at scale 2 with regular gunners", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 5801 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.KINDS) === J(["stern", "beam", "head-on", "mixed"]) && T.KINDS.every((k) => J(T.CONDS[`plain-${k}`]) === J({ kind: k, scale: 2, gunners: "regular" }) && J(T.CONDS[`lineup-${k}`]) === J({ kind: k, scale: 2, gunners: "regular", lineup: true })) && path.basename(T.OUT) === "bomber-page-jet.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-PAGE-JET.md"), "utf8");
ok("the registration says the same", /Fresh seeds 5801-5832/.test(note) && /at least 12 fewer/.test(note));
const wrapped = DF.arenaOf(15, { kind: "beam", scale: 2, gunners: "regular", lineup: true }).arena, bare = DF.arenaOf(15, { kind: "beam", scale: 2, gunners: "regular" }).arena;
ok("!! the lineup option puts wrapJets on the fighters (each gets a reattackMode) and only then", wrapped.crafts.slice(1).every((c) => typeof c.reattackMode === "function") && bare.crafts.slice(1).every((c) => c.reattackMode === undefined));
const seen = T.ARMS.map((a) => { const f = T.flyArm(15, a); return [f.bomberStatus, f.hits, f.fighters.map((x) => [x.status, x.fired])]; });
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT): LINEUP brings the bomber down head-on and in the mixed attack with no jet lost; astern and on the beam both lose every jet", J(seen) === J([["airborne",[],[["destroyed",45],["destroyed",0],["destroyed",0]]],["airborne",[],[["destroyed",44],["destroyed",0],["destroyed",0]]],["airborne",[],[["destroyed",0],["destroyed",0],["destroyed",0]]],["airborne",[],[["destroyed",1],["destroyed",0],["destroyed",0]]],["airborne",[],[["destroyed",24],["destroyed",0],["destroyed",21]]],["destroyed",[],[["airborne",45],["airborne",0],["airborne",22]]],["airborne",[{"jet":2,"hit":"jet"},{"jet":4,"hit":"jet"}],[["collided",45],["destroyed",0],["collided",0]]],["destroyed",[],[["airborne",64],["airborne",12],["airborne",0]]]]), J(seen));
const fake = (per) => T.ARMS.flatMap((a) => { const S = per[a] || [0, 0, 0]; return Array.from({ length: 32 }, (_, i) => ({ arm: a, bomberStatus: i < S[0] ? "destroyed" : i < S[0] + S[1] ? "collided" : "airborne", downAt: 20, hits: i >= S[0] && i < S[0] + S[1] ? [{ jet: 2, hit: "bomber" }] : [], fighters: [0, 1, 2].map((k) => ({ status: i * 3 + k < S[2] ? "destroyed" : "airborne", fired: 5 })) })); });
const R = T.reading(fake({ "plain-head-on": [16, 0, 70], "lineup-head-on": [30, 0, 0], "plain-beam": [0, 0, 92], "lineup-beam": [2, 0, 81], "plain-mixed": [10, 1, 40], "lineup-mixed": [12, 4, 30] }));
ok("the readings, each LINEUP against its kind's PLAIN: head-on saves jets, wins and brings more down; the beam saves 11 (not 12) jets; the mixed adds 3 rams", R.valid && R["head-on"].r1 === "THE LINE-UP SAVES JETS" && R["head-on"].r2 === "GUNFIRE WINS" && R["head-on"].r3 === "THE LINE-UP BRINGS MORE DOWN" && R.beam.r1 === "NOT SHOWN" && R.mixed.r4 === "THE LINE-UP ADDS RAMS" && R.mixed.r3 === "NOT SHOWN" && T.report(fake({}))["plain-stern"].of === 32, J([R["head-on"], R.beam, R.mixed]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberPageJet.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the plain-fight library, imported; refuses to fly twice; this gate flies no seed of the round", /DF\.flyPlain\(seed, CONDS\[arm\]\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|flyPlain|arenaOf)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
