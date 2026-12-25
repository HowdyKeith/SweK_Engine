// WebGLEngine/tools/ship/bomberDefaultScale-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberDefaultScale.mjs (docs/BOMBER-DEFAULT-SCALE.md). Run: node tools/ship/bomberDefaultScale-selfcheck.mjs (~7 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   D1 trainers wrapped by wrapPage too                             -> 2 red (seed 15, the source row)
//   D2 trainers given the jets' 300 s                               -> 2 red (seed 15, the source row)
//   D3 the trainer's 4 downs lowered to 0                            -> 1 red (the readings)
//   D4 reading 4's 64 jet downs raised to 100                       -> 1 red (the readings)
//   After the read: survivors counted as every bomber not shot down   -> 1 red (the rammed-bomber row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import * as T from "./bomberDefaultScale.mjs";
import * as PC from "./bomberPageConfirm.mjs";
import * as PS from "./bomberPageScales.mjs";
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

ok("!! seeds 8701-8732, fresh in the bomber line and among the five rounds; scales 2, 3, 4 x jet and trainer x four starts; jets 300 s; unflyable from 4 fallen",
    fresh(T.SEEDS, 8701) && J(T.SCALES) === "[2,3,4]" && J(T.CLASSES) === J(["jet", "trainer"]) && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.JET_SECONDS === 300 &&
    J(T.ARMS) === J(T.SCALES.flatMap((s) => T.CLASSES.flatMap((c) => T.KINDS.map((k) => `s${s}-${c}-${k}`)))) && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-default-scale.json");
const N = note("BOMBER-DEFAULT-SCALE.md");
ok("the registration says the same", /Fresh seeds 8701-8732/.test(N) && /at least 12 JET bombers survive/.test(N) && /at least 4 TRAINER bombers are downed/.test(N) && /JET downs at least 64 of 128 at each of 2, 3 and 4/.test(N));
const all = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(all), end = (f) => J([f.bomberStatus, f.jets]), get = (a) => all.find((x) => x.arm === a), tr = T.armArena(15, "s3-trainer-mixed");
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): the scale-2 jets end as the confirmation round's NEW and the scale-3 and 4 jets as the scales round's NEW (the same builds); trainers are 90 s and unwrapped; the ends as written",
    T.KINDS.every((k) => end(get(`s2-jet-${k}`)) === end(PC.flyArm(15, `${k}-new`)) && [3, 4].every((s) => end(get(`s${s}-jet-${k}`)) === end(PS.flyArm(15, `s${s}-${k}-new`)))) &&
    tr.fighterClass === "trainer" && tr.arena.seconds === 90 && tr.arena.crafts.slice(1).every((c) => typeof c.reattackMode !== "function") &&
    pin(all) === J("s2-jet-beam:d:aaa s2-jet-stern:d:aaa s2-jet-head-on:d:aaa s2-jet-mixed:d:daa s2-trainer-beam:a:ddd s2-trainer-stern:a:ddd s2-trainer-head-on:a:aad s2-trainer-mixed:a:ddd s3-jet-beam:d:dda s3-jet-stern:d:aaa s3-jet-head-on:d:aaa s3-jet-mixed:d:aaa s3-trainer-beam:a:acc s3-trainer-stern:a:aaa s3-trainer-head-on:a:aad s3-trainer-mixed:a:aad s4-jet-beam:d:dda s4-jet-stern:d:aaa s4-jet-head-on:d:aaa s4-jet-mixed:d:aaa s4-trainer-beam:a:aaa s4-trainer-stern:a:aaa s4-trainer-head-on:a:aaa s4-trainer-mixed:a:aad".split(" ")) &&
    J(R15.unflyable) === "[]" && !R15.valid, J(all.map((x) => x.bomberStatus)));
const D0 = { "s2-jet": [30, 30, 30, 30], "s3-jet": [25, 25, 25, 25], "s4-jet": [23, 23, 22, 22], "s2-trainer": [1, 1, 0, 0], "s3-trainer": [2, 1, 1, 1], "s4-trainer": [0, 0, 0, 0] };
const W = (o = {}, fl = {}) => T.ARMS.flatMap((a) => { const S = T.ARM_SPECS[a], g = `s${S.scale}-${S.fc}`; return mk(a, (o[g] ?? D0[g])[T.KINDS.indexOf(S.kind)], { fell: fl[a] ?? 0 }); });
const rr = (r) => [r["serves@2"], r["serves@3"], r["serves@4"], r.r4];
const Ry = T.reading(W()), Rn = T.reading(W({ "s4-jet": [15, 15, 15, 15], "s2-jet": [29, 29, 29, 29], "s2-trainer": [1, 1, 1, 1] })), Ru = T.reading(W({}, { "s3-trainer-beam": 4 })), Rv = T.reading(W().filter((f) => !(f.arm === "s2-trainer-beam" && f.seed === 31)));
ok("the readings: 8 jet survivors at 2 do not serve, 28 survivors and 5 trainer downs at 3 serve, 0 trainer downs at 4 do not, 120/100/90 jet downs win everywhere; 12 survivors and 4 trainer downs serve at 2 and 60 downs at 4 lose reading 4; a fallen trainer arm at 3 VOIDs scale 3 only; 31 fights VOID everything",
    J(rr(Ry)) === J(["NOT SHOWN", "SCALE 3 SERVES BOTH", "NOT SHOWN", "THE JETS WIN AT EVERY SCALE"]) && J(Ry.jetSurvivors) === J({ 2: 8, 3: 28, 4: 38 }) && J(Ry.trainerDowns) === J({ 2: 2, 3: 5, 4: 0 }) && J(T.report(W())) === J(Ry.per) &&
    J(rr(Rn)) === J(["SCALE 2 SERVES BOTH", "SCALE 3 SERVES BOTH", "NOT SHOWN", "NOT SHOWN"]) && J(rr(Ru)) === J(["NOT SHOWN", "VOID (UNFLYABLE)", "NOT SHOWN", "THE JETS WIN AT EVERY SCALE"]) && !Rv.valid && rr(Rv).every((x) => x === "VOID"), J([Ry, Rn, Ru].map(rr)));
const ram = (n, arm) => { let k = 0; return W().map((f) => (f.arm === arm && f.bomberStatus === "airborne" && k++ < n ? { ...f, bomberStatus: "collided" } : f)); };   // n of that arm's surviving bombers rammed instead
ok("a rammed bomber is not a survivor (added after the read, 2026-12-22: the tool had counted every bomber not shot down, against the registration's 'survive')", T.reading(ram(2, "s3-jet-beam")).jetSurvivors[3] === 26);
const src = noComments(fs.readFileSync(path.join(HERE, "bomberDefaultScale.mjs"), "utf8"));
ok("jets are the page's build (no radius option, 300 s, wrapPage); trainers the page's (BF.SECONDS, unwrapped); refuses to fly twice; this gate flies no seed of the round",
    /BF\.build\(seed, S\.kind, \{ scale: S\.scale, gunners: "regular", fighterClass: S\.fc, \.\.\.\(S\.fc === "jet" \? \{ seconds: JET_SECONDS \} : \{\}\) \}\);\n\s*if \(S\.fc === "jet"\) JL\.wrapPage\(b\.arena, b\.scenario\.fighters\.map\(\(q\) => q\.kind\)\);/.test(src) && !/bomberRadiusScale/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && noRoundSeed(T));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
