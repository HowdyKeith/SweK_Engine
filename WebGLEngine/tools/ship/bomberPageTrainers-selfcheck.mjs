// WebGLEngine/tools/ship/bomberPageTrainers-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberPageTrainers.mjs (docs/BOMBER-PAGE-TRAINERS.md). Run: node tools/ship/bomberPageTrainers-selfcheck.mjs (~12 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   T1 trainers given bomberRadiusScale 1.15                        -> 2 red (seed 15, the source row)
//   T2 the temporary PRE file not deleted                            -> 2 red (seed 15, the source row)
//   T3 reading 1 letting 5 trainer fights differ                    -> 1 red (the readings)
//   T4 reading 3 always shown (never blind)                         -> 1 red (the readings)
//   T5 PRE read from HEAD instead of 77cf6cb^                       -> 1 red (seed 15: PRE has the radius default, the control no longer differs)
//   T6 every trainer arm given regular gunners                    -> 2 red (the arms row, seed 15)
//   T7 (2026-12-23) the PRE file deleted after the fights, as before -> 1 red (seed 15)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import * as T from "./bomberPageTrainers.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)
const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const USED = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], ...Array.from({ length: 30 }, (_, i) => [5801 + 100 * i, 5832 + 100 * i]), [8501, 8532], [8601, 8632], [8701, 8732], [8801, 8832], [8901, 8932]];
const fresh = (seeds, a) => J(seeds) === J(Array.from({ length: 32 }, (_, i) => a + i)) && seeds.every((s) => USED.filter(([x]) => x !== a).every(([x, y]) => s < x || s > y));
const note = (f) => fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", f), "utf8");
const pin = (all) => J(all.map((x) => `${x.arm}:${x.bomberStatus[0]}:${x.jets.map((s) => s[0]).join("")}`));
const mk = (arm, down, { fell = 0, n = 32 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomberStatus: i < down ? "destroyed" : i < down + fell ? "touchdown" : "airborne", jets: ["airborne"] }));
const noRoundSeed = (T) => { const me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8"); return ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))); };

ok("!! seeds 8901-8932, fresh in the bomber line and among the five rounds; 16 trainer, 4 old-page and 4 jet-default arms; two trees; PRE from 77cf6cb^",
    fresh(T.SEEDS, 8901) && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && J(T.SKILLS) === J(["perfect", "ace", "regular", "green"]) && T.JET_SECONDS === 300 && J(T.TREES) === J(["pre", "now"]) && T.PRE_COMMIT === "77cf6cb^" && T.ARMS.every((a) => { const S = T.ARM_SPECS[a]; return a === (S.group === "trainer" ? `trainer-${S.gunners}-${S.kind}` : `${S.group}-${S.kind}`) && (S.group === "trainer" || S.gunners === "regular"); }) &&
    J(T.ARMS) === J([...T.SKILLS.flatMap((g) => T.KINDS.map((k) => `trainer-${g}-${k}`)), ...T.KINDS.map((k) => `oldpage-${k}`), ...T.KINDS.map((k) => `jetdefault-${k}`)]) && path.basename(T.OUT) === "bomber-page-trainers.json");
const N = note("BOMBER-PAGE-TRAINERS.md");
ok("the registration says the same", /Fresh seeds 8901-8932/.test(N) && /all 512 TRAINER fights record the same in PRE and NOW/.test(N) && /all 128 OLDPAGE fights record the same/.test(N) && /at least 1 of the 128 JETDEFAULT fights records differently/.test(N) && /"VOID \(BLIND\)"/.test(N));
const key = (f) => J([f.bomberStatus, f.jets, f.tick]);
const seen = await T.withPre((pre) => ({ gone: !fs.existsSync(T.PRE_FILE), hasRadius: "DEFAULT_RADIUS_SCALE" in pre, rows: T.ARMS.map((a) => [a, T.flyArm(15, a, "pre", pre), T.flyArm(15, a, "now", BF)]) }));
let threw = false; try { await T.withPre(() => { throw new Error("planted"); }); } catch { threw = true; }
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): PRE has no radius default; every trainer and old-page arm records the same in both trees and the jet default differs from behind, head-on and mixed; the temporary file is gone before the first fight, after a run and after a throw",
    !seen.hasRadius && "DEFAULT_RADIUS_SCALE" in BF && seen.rows.filter(([a]) => !a.startsWith("jetdefault")).every(([, p, n]) => key(p) === key(n)) &&
    J(seen.rows.filter(([a]) => a.startsWith("jetdefault")).map(([, p, n]) => key(p) === key(n))) === "[true,false,false,false]" && seen.rows.find(([a]) => a === "trainer-green-stern")[2].tick === 1881 &&
    seen.gone && threw && !fs.existsSync(T.PRE_FILE), J(seen.rows.map(([a, p, n]) => `${a}:${key(p) === key(n) ? "=" : "x"}`)));
const W = (diff = {}, drop = null) => T.TREES.flatMap((tree) => T.SEEDS.flatMap((seed) => T.ARMS.map((arm) => ({ seed, arm, tree, bomberStatus: "airborne", jets: ["airborne"], tick: tree === "now" && (diff[arm] ?? 0) > T.SEEDS.indexOf(seed) ? 1 : 0 })))).filter((f) => !(drop && f.arm === drop && f.tree === "now" && f.seed === T.SEEDS[31]));
const rr = (r) => [r.r1, r.r2, r.r3];
const Ry = T.reading(W({ "jetdefault-stern": 3 })), Rt = T.reading(W({ "jetdefault-stern": 1, "trainer-ace-mixed": 2, "oldpage-beam": 1 })), Rb = T.reading(W()), Rv = T.reading(W({ "jetdefault-stern": 3 }, "trainer-green-beam"));
ok("the readings: only the control differing names all three; 2 trainer and 1 old-page fights differing are counted and not shown; nothing differing is BLIND; a missing fight VOIDs everything",
    J(rr(Ry)) === J(["TRAINER FIGHTS UNCHANGED", "THE OLD PAGE IS REPRODUCED", "THE CHECK CAN SEE A CHANGE"]) && J(Ry.differ) === J({ trainer: 0, oldpage: 0, jetdefault: 3 }) && J(T.report(W({ "jetdefault-stern": 3 }))) === J(Ry.per) &&
    J(rr(Rt)) === J(["NOT SHOWN (2 of 512 differ)", "NOT SHOWN (1 of 128 differ)", "THE CHECK CAN SEE A CHANGE"]) && J(rr(Rb)) === J(["VOID (BLIND)", "VOID (BLIND)", "NOT SHOWN"]) && !Rv.valid && rr(Rv).every((x) => x === "VOID"), J([Ry, Rt, Rb].map(rr)));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberPageTrainers.mjs"), "utf8"));
ok("trainers are BF.build's trainer with no wrapping; OLDPAGE passes radii null; JETDEFAULT passes no radius option; PRE is deleted in a finally; refuses to fly twice; this gate flies no seed of the round",
    /if \(S\.group === "trainer"\) return bf\.build\(seed, S\.kind, \{ gunners: S\.gunners, fighterClass: "trainer" \}\);/.test(src) && /\.\.\.\(S\.group === "oldpage" \? \{ bomberRadiusScale: null \} : \{\}\)/.test(src) &&
    /finally \{ fs\.rmSync\(PRE_FILE, \{ force: true \}\); \}/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && noRoundSeed(T));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
