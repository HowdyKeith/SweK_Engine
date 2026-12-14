// WebGLEngine/brain/subStandingNav-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subStandingNav-selfcheck.mjs      (about a minute: five real flights at 450 s, three at 1,200 s, and the earlier modules' gates)
//
// WHAT THIS HOLDS (brain/subStandingNav.mjs; the registration is "FOLLOW-UP 33 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md; tests G1 to G5):
//   G1 the constants  G2 flyStanding is the cheap module's flight, and with the trigger off avoid@2.5's  G3 three HELD32 flights reproduced from brain/subAvoidEdgeCheapHeld32.jsonl at the full limit
//   G4 every earlier module keeps its own DESIGNATED and its gates still pass  G5 the only importers are takeStanding.mjs (an export-free command) and this gate
//
// SABOTAGE LOG (serial, in place, a mutant at a time, in a separate worktree): subStandingNav.mjs 12 listed, 12 red (the constant read from the wrong module, PREVIOUS from the edge or the cheap arm, ARMS order, the fixed cap, the reference dropped, freeze dropped, flyStanding flying the previous arm, opts dropped, a default trigger-off, the arm name retyped, the export renamed); takeStanding.mjs 9 listed, 7 red and 2 survived: `seconds: 450` -> 300 is EQUIVALENT on the one DEV mission (it collides at tick 1737, before 300 s) and is left, said plainly; `--fly` always on survived and was closed by the row that runs the command without the flag, then re-run RED (1 of 1).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as S from "./subStandingNav.mjs";
import * as A from "./subAvoidEdgeCheapMissionNav.mjs";
import * as AM from "./subAvoidMissionNav.mjs";
import * as EM from "./subAvoidEdgeMissionNav.mjs";
import * as E from "./subEnergyNav.mjs";
import * as AP from "./autopilotSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..");
let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const pilot = (s, t, c) => AP.decide(s, t, c);
const strip = (r) => { const { arm, cap, turn, edgeFires, ...x } = r; return JSON.stringify(Object.keys(x).sort().map((k) => [k, x[k]])); };

console.log("1  G1: THE CONSTANTS");
ok("STANDING is avoidedge0@2.5 and is the cheap module's DESIGNATED, read not retyped", S.STANDING === "avoidedge0@2.5" && S.STANDING === A.DESIGNATED);
ok("PREVIOUS is avoid@2.5 (subAvoidMissionNav's DESIGNATED) and differs from STANDING", S.PREVIOUS === "avoid@2.5" && S.PREVIOUS === AM.DESIGNATED && S.PREVIOUS !== S.STANDING);
ok("ARMS are the standing arm, the previous one, the fixed @2.5 and the uncapped reference, in that order, frozen", JSON.stringify(S.ARMS) === JSON.stringify(["avoidedge0@2.5", "avoid@2.5", E.armOf(2.5), E.REFERENCE]) && Object.isFrozen(S.ARMS) && S.ARMS[2] === "any+predict+edge+yield@2.5");
ok("the module's source does not retype the arm's name", !/["'`]avoidedge0@/.test(fs.readFileSync(path.join(HERE, "subStandingNav.mjs"), "utf8").replace(/\/\/.*$/gm, "")));

console.log("2  G2: flyStanding IS THE CHEAP MODULE'S FLIGHT");
const ms = E.missions(A.DEV_FIRST, 5).placed, opt = { seconds: 450 };
ok("on 5 DEV missions at 450 s flyStanding equals the cheap module's flyArm for the standing arm field for field (edgeFires too)", ms.length === 5 && ms.every((m) => JSON.stringify(S.flyStanding(pilot, m, opt)) === JSON.stringify(A.flyArm(pilot, m, A.DESIGNATED, opt))));
ok("with its trigger off it is avoid@2.5's flight (subAvoidMissionNav's), field for field", ms.every((m) => strip(S.flyStanding(pilot, m, { ...opt, trigger: false })) === strip(AM.flyAvoidMission(pilot, m, S.PREVIOUS, opt))));
ok("the standing arm differs from avoid@2.5 on at least one of the 5 missions (the trigger bites)", ms.some((m) => strip(S.flyStanding(pilot, m, opt)) !== strip(AM.flyAvoidMission(pilot, m, S.PREVIOUS, opt))));
ok("opts are passed through: a 60 s flight is shorter than a 450 s one", S.flyStanding(pilot, ms[2], { seconds: 60 }).ticks < S.flyStanding(pilot, ms[2], opt).ticks || S.flyStanding(pilot, ms[2], opt).status !== "timeout");

console.log("3  G3: THREE HELD32 FLIGHTS REPRODUCED");
const held = fs.readFileSync(path.join(ENG, "brain/subAvoidEdgeCheapHeld32.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
const keys = ["status", "legs", "ticks", "path", "fires", "edgeFires"];
for (const seed of [20661, 20693, 20719]) {
    const rec = held.find((r) => r.arm === S.STANDING && r.seed === seed), m = E.missions(seed, 1).placed[0], r = m && S.flyStanding(pilot, m);
    ok(`seed ${seed} (${rec && rec.status}): ${keys.join(", ")} equal the recorded flight`, !!rec && !!m && m.seed === seed && keys.every((k) => r[k] === rec[k]), r ? `${r.status} ${r.legs} ${r.ticks}` : "no mission");
}
ok("the three seeds include an energy-out and an exit among them", ["energy-out", "left"].every((st) => [20661, 20693, 20719].some((s) => (held.find((r) => r.arm === S.STANDING && r.seed === s) || held.find((r) => r.arm === S.PREVIOUS && r.seed === s) || {}).status === st)));

console.log("4  G4: THE EARLIER MODULES KEEP THEIR OWN DESIGNATED AND THEIR GATES PASS");
ok("avoid@2.5, avoidedge@2.5 and avoidedge0@2.5 are still the three modules' own DESIGNATED", AM.DESIGNATED === "avoid@2.5" && EM.DESIGNATED === "avoidedge@2.5" && A.DESIGNATED === "avoidedge0@2.5");
for (const g of ["brain/subAvoidMissionNav-selfcheck.mjs", "brain/subAvoidEdgeMissionNav-selfcheck.mjs", "brain/subAvoidEdgeCheapMissionNav-selfcheck.mjs", "tools/ship/subAvoidMissionStudy-selfcheck.mjs", "tools/ship/subAvoidEdgeStudy-selfcheck.mjs", "tools/ship/subAvoidEdgeCheapStudy-selfcheck.mjs"]) {
    const r = spawnSync(process.execPath, [path.join(ENG, g)], { cwd: ENG, encoding: "utf8", timeout: 900000 });
    ok(`${g} exits 0 and prints no FAIL`, r.status === 0 && !/^  FAIL/m.test(r.stdout), r.status === 0 ? "" : `exit ${r.status}`);
}

console.log("5  G5: WHO IMPORTS THE MODULE");
const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name === "node_modules" || e.name.startsWith(".")) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (/\.(mjs|js)$/.test(e.name)) o.push(p); } return o; };
const importers = walk(ENG).filter((f) => /from\s+["'][^"']*subStandingNav\.mjs["']|import\(["'][^"']*subStandingNav\.mjs["']\)/.test(fs.readFileSync(f, "utf8"))).map((f) => path.relative(ENG, f).split(path.sep).join("/")).sort();
ok("the importers are takeStanding.mjs and this gate, nothing else", JSON.stringify(importers) === JSON.stringify(["brain/subStandingNav-selfcheck.mjs", "tools/ship/takeStanding.mjs"]), importers.join(","));
ok("takeStanding.mjs has no exports (an entry point, not a library)", !/^\s*export\s/m.test(fs.readFileSync(path.join(ENG, "tools/ship/takeStanding.mjs"), "utf8")));
ok("the command prints the standing arm and, with --fly, a DEV flight", (() => { const r = spawnSync(process.execPath, [path.join(ENG, "tools/ship/takeStanding.mjs"), "--fly"], { cwd: ENG, encoding: "utf8", timeout: 120000 }); return r.status === 0 && /^standing arm: avoidedge0@2\.5 \(previous: avoid@2\.5\); comparators: avoidedge0@2\.5, avoid@2\.5, any\+predict\+edge\+yield@2\.5, any\+predict\+edge\+yield$/m.test(r.stdout) && /^DEV seed 1, 450 s: collided, 0 legs, 1737 ticks, fires 11$/m.test(r.stdout); })());
ok("without --fly the command flies nothing and prints one line", (() => { const r = spawnSync(process.execPath, [path.join(ENG, "tools/ship/takeStanding.mjs")], { cwd: ENG, encoding: "utf8", timeout: 120000 }); return r.status === 0 && r.stdout.trim().split("\n").length === 1 && !/DEV seed/.test(r.stdout); })());
ok("no runtime file imports the module (main.js, brain.js, autopilot)", !["main.js", "brain/brain.js", "brain/autopilotSub.mjs"].some((f) => fs.existsSync(path.join(ENG, f)) && /subStandingNav/.test(fs.readFileSync(path.join(ENG, f), "utf8"))));

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
