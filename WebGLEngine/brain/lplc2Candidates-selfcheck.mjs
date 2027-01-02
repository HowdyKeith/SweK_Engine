// WebGLEngine/brain/lplc2Candidates-selfcheck.mjs -- the gate of brain/lplc2Candidates.mjs (Part 185: the two candidate detectors under LPLC2 through every test).
//
// It holds: the registered candidates, stages and bars, and that the powers are the ones Part 184's committed run gives; whether a fitted power agrees; a candidate's better stage; the verdict and the report; the committed run
// against itself; and that no export is unnamed. The walks are course183's (brain/lplc2Beside-selfcheck.mjs), the fits and the readings Part 173's (brain/lplc2Speeds-selfcheck.mjs).
//
// SABOTAGED in scratch worktrees (2026-12-31): 24 breaks of the library, all red by name, the UNBROKEN controls green.
//   settings (6) -> 1, 1b; the power's word (4) -> 2; the better stage (2) -> 3; the verdict (8) -> 4, 4b; the report (4) -> 4c, 4d.
//   Beside them, 4 breaks of course183's timed walk (brain/lplc2Beside.mjs: the wait's frames dropped, a size drawn every frame, once only, or not at all), all red at brain/lplc2Beside-selfcheck.mjs's 2c.
"use strict";
import fs from "node:fs";
import * as C from "./lplc2Candidates.mjs";
import * as D from "./lplc2Decay.mjs";
import * as E from "./lplc2Beside.mjs";
import * as O from "./lplc2Onset.mjs";
import * as S from "./lplc2Speeds.mjs";
import * as X from "./lplc2Release.mjs";
import * as Y from "./lplc2Both.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } }, read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8")), r = C.CANDIDATES185, [M, A] = r.layers;

ok("1 the settings are Part 185's", r.layers.join() === "THREE MIXED 0.01,THREE CDM 0.001" && r.stages.join() === "PLAIN,BEND" && r.powers[M] === 0.4 && r.powers[A] === 0.3 && r.beat === 7.56 && r.by === 0.25 && r.known === "THREE MIXED 0.0001" && r.knownAs === "THREE MIXED" && [...r.layers, r.known].every((k) => E.BESIDE183.detectors.some((d) => d.name === k)));
const target = Y.target181(read("lplc2BothRun.json").arms.BEND), own = read("lplc2BesideRun.json").own;
ok("1b the powers are the ones Part 184's run reads against the target, and 7.56 is Part 178's best", r.layers.every((k) => E.read183(own[k], target).expo === r.powers[k]) && Math.min(...Object.values(read("lplc2SlowRun.json").arms).map((a) => a.row.joint)).toFixed(2) === "7.56");
ok("2 a power agrees within one step of the grid either way, and is refused off it", ["0.25,DISAGREES", "0.3,AGREES", "0.4,AGREES", "0.5,AGREES", "0.75,DISAGREES"].every((q) => { const [e, w] = q.split(","); return C.power185(M, Number(e)) === w; }) && C.power185(A, 0.25) === "AGREES" && C.power185(A, 0.5) === "DISAGREES" && refuses(() => C.power185(M, 0.35), /not on the grid/) && refuses(() => C.power185("EYE", 0.4), /not on the grid/));

const fly = X.fly171(read("klapoetke2017FigED3.json")), traces = D.fly155(read("klapoetke2017FigED4g.json")).traces, row = (k, expo, a, b, more = {}) => ({ arm: k, expo, tau: 1.2, ...more, growths: a, speeds: b, joint: S.joint173(a, b) });
const arm = (q, o = {}) => ({ row: q, alone: { growths: { ...q, growths: 3 }, speeds: { ...q, speeds: 2 } }, misses: [5, 5, 5], each: [1, 2, 3, 4], traces, curves: fly.curves, peaks: [80, 70, 40], fast: 10, whole: [7, 7, 7], silent: Object.fromEntries(O.SILENT151.map((s) => [s, 0.1])), silence: "KEPT", timing: { times: [-0.001, -0.02, -0.06, -0.16], miss: 0.003, without: 0.004, word: "KEPT" }, ...o });
const arms = { [`${M} PLAIN`]: arm(row(`${M} PLAIN`, 0.75, 9, 9)), [`${M} BEND`]: arm(row(`${M} BEND`, 0.5, 5, 7, { K: 31.62 })), [`${A} PLAIN`]: arm(row(`${A} PLAIN`, 1, 8, 8)), [`${A} BEND`]: arm(row(`${A} BEND`, 0.3, 8, 8, { K: 100 })) }, run = { counted: 2, checked: "x", rows: [1, 2], arms }, v = C.verdict185(run), lines = C.report185(JSON.parse(JSON.stringify(run)), fly);
ok("3 a candidate's better stage, the first of a tie", C.stage185(arms, M) === `${M} BEND` && C.stage185(arms, A) === `${A} PLAIN`);
ok("4 the verdict is in the registration's words", v === "CANDIDATES: THREE MIXED 0.01 PLAIN p 0.75, decay 1.2 s: 9.00, 9.00; THREE MIXED 0.01 BEND p 0.5, decay 1.2 s, K 31.6: 5.00, 7.00; THREE CDM 0.001 PLAIN p 1, decay 1.2 s: 8.00, 8.00; THREE CDM 0.001 BEND p 0.3, decay 1.2 s, K 100: 8.00, 8.00; BEST THREE MIXED 0.01 BEND (GROWTHS FITS, SPEEDS FIT, FAST PEAKS FORETOLD, WHOLE FORETOLD, SILENCE KEPT, TIMING KEPT) STANDS, BETTER than 7.56 (6.08); POWER THREE MIXED 0.01 0.5 AGREES, THREE CDM 0.001 1 DISAGREES", v.slice(-120));
const alone = (a, b, more = {}, o = {}) => C.verdict185({ ...run, arms: { ...arms, [`${M} BEND`]: arm(row(`${M} BEND`, 0.25, a, b, more), o) } });
ok("4b an edge, a failure, and no gain under 0.25", /BEST THREE MIXED 0\.01 BEND \(AT THE EDGE: exponent\) \(.*SILENCE LOST.*\) DOES NOT STAND, NOT BETTER than 7\.56 \(7\.32\)/.test(alone(7.32, 7.32, {}, { silence: "LOST" })) && /, BETTER than 7\.56 \(7\.30\)/.test(alone(7.3, 7.3)));
ok("4c the report gives every arm its lines, and the verdict", lines.length === 1 + 3 + 4 * 7 + 1 && lines[0] === "PART 185: 2 cells, 2 settings; x" && /^THE FLY at 2\.5 deg\/s: /.test(lines[1]) && /^THREE MIXED 0\.01 BEND: p 0\.5, decay 1\.2 s, K 31\.6: joint 6\.08; growths 5\.00, 5\.00, 5\.00 FITS \(each 1\.0, 2\.0, 3\.0, 4\.0\); speeds 7\.00 FIT$/.test(lines[11]) && /^ {2}at 10 deg\/s: /.test(lines[14])
    && lines[15] === `  partial peaks ${traces.map((t) => Math.max(...t).toFixed(0)).join(", ")} %; fast peaks 80, 70, 40 against ${fly.peaks.slice(3).map((x) => x.toFixed(0)).join(", ")}, miss 10.00 FORETOLD; whole 7.00, 7.00, 7.00 FORETOLD` && /silent .*0\.10 KEPT; looms -1\.0, -20\.0, -60\.0, -160\.0 ms \(miss 3\.00 against 4\.00\) KEPT$/.test(lines[16]) && /growths alone: .*: 3\.00; speeds alone: .*: 2\.00$/.test(lines[17]) && lines[32] === `VERDICT: ${v}`, String(lines.length));
ok("4d an arm at an edge says so in its line", /^THREE MIXED 0\.01 BEND: p 0\.25, decay 1\.2 s \(AT THE EDGE: exponent\): joint/.test(C.report185({ ...run, arms: { [`${M} BEND`]: arm(row(`${M} BEND`, 0.25, 6, 6)), ...Object.fromEntries(Object.entries(arms).filter(([k]) => k !== `${M} BEND`)) } }, fly)[4]));

// 5. the committed run, once there is one
if (fs.existsSync(new URL("./lplc2CandidatesRun.json", import.meta.url))) {
    const x = read("lplc2CandidatesRun.json"), q = S.SPEEDS173, names = r.layers.flatMap((l) => r.stages.map((g) => S.arm173(l, g))), n = q.expos.length * q.taus.length;
    ok("5 the committed run: every setting once, each arm the best of its rows, its misses its own curves' and traces'", x.counted === 83 && x.rows.length === 2 * n * (1 + q.Ks.length) && new Set(x.rows.map((z) => [z.arm, z.expo, z.tau, z.K].join())).size === x.rows.length && Object.keys(x.arms).join() === names.join()
        && names.every((k) => { const a = x.arms[k], b = S.best173(x.rows, k); return JSON.stringify(b.joint) === JSON.stringify(a.row) && a.misses[0] === a.row.growths && D.miss155(a.traces, traces).miss === a.row.growths && near(S.missSpeeds173(a.curves, fly.curves), a.row.speeds) && S.fast173(a.peaks, fly) === a.fast; }));
} else console.log("  note  brain/lplc2CandidatesRun.json is not written yet, so its row is not run");

const named = ["CANDIDATES185", "power185", "stage185", "verdict185", "report185"];
ok("6 every export of brain/lplc2Candidates.mjs is named here", Object.keys(C).sort().join() === named.slice().sort().join(), `${named.length} exports`);

console.log(fails ? `lplc2Candidates-selfcheck: ${fails} FAILED` : "lplc2Candidates-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
