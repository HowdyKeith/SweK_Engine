// WebGLEngine/tools/ship/flyGainWayOut-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainWayOut-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- before the verdict it flies only its own 3 lives and reads no record of this round's)
//
// THE GATE OF THE WAY-OUT ROUND (registered in brain/FLY_GAIN_WAY_OUT_WIP.md before tools/ship/flyGainWayOut.mjs and tools/ship/takeFlyGainWayOut.mjs existed): what the correction on the way out
// does to the tally at the turn.
//
//   1  THE ROUND'S NUMBERS      the set-off round's file, flies and lives; g 2, tau 175; the seed; the words; the registration says the same
//   2  THE FLIGHT               one flight carries both tallies: the path is OWN's, the own tally HomingFly's and the other BEFORE's to the bit; the error and length as registered
//   3  THE RECORDS              made here on the set-off round's committed file: E1 and E2 each LARGER, SMALLER and CANNOT, the halves cut as that round cut them; broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict no flight on the round's lives, no read of its records
// SABOTAGE LOG (2026-12-05) -- byte-safe runner, this gate alone, rows red: T1 the plain sum from the heading before the act 2 | T2 BEFORE at g 1 1 | T3b the error not wrapped 1 | T4 the length
//   over another distance 1 | T5 the halves swapped 3 | T6 the cut on BEFORE's homes 1 | T7 a tie LOW 1 | T8 the difference reversed 3 | T9 one set decides 1 | T10 the set-off file unchecked 1 |
//   T11 the recheck unchecked 1 | T12 the command reads the audit's file 1 | T13 a round life flown before the verdict 2 | T14 an expectation moved 1. FINDINGS: T3 (the wrap dropped) first went 0
//   red -- on the gate's own lives no error passes pi; the error is now its own function (errorOf) and checked at +3 and -3 radians. T6 (the cut on BEFORE's homes) went 0 red -- the planted
//   errors kept their sign either way; the reading now hands back each set's cut and the gate checks it is OWN's median. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./flyGainWayOut.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { TypedHomeEnv } from "../../brain/rl/typedSceneEnv.mjs";
import { SplitTally } from "../../brain/rl/splitTally.mjs";
import { HomingFly } from "../../brain/rl/homingFly.mjs";
import { HOME_AT } from "../../brain/rl/homeEnv.mjs";
import { wrap } from "../../brain/rl/compassEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), OWN = Object.freeze([123457, 987653, 555551]);
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL), so = W.SO.fileOf(fs.readFileSync(path.join(ENG, W.SO.RESULTS)));

console.log("flyGainWayOut-selfcheck -- the way-out round (what the correction on the way out does to the tally at the turn): the numbers, the flight, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the set-off round's results file as committed (sha256 11040ccad...), its 48 flies and its sets J1 and J2", so.sha256 === W.SO_SHA256 && W.SO.RESULTS === "brain/flyGainSetOffRound.jsonl" && W.ARMS.length * W.SEEDS.length === 48 && W.J1 === W.SO.J1 && W.J2 === W.SO.J2 && W.J1.length === 1200);
    ok("!! BEFORE is g 2 and tau 175 (the set-off round's), the bootstrap seed 20261205, the recheck 50 lives, the results file", W.G === 2 && W.SO.WAYS.before[0] === 2 && W.SO.WAYS.before[1] === 0 && W.TAU === 175 && W.SEED === 20261205 && W.RECHECK === 50 && W.RESULTS === "brain/flyGainWayOutRound.jsonl");
    ok("!! the words", J(W.WORDS.E1) === J(["ON THE WELL-HOMED LIVES THE CORRECTION ON THE WAY OUT LEAVES THE TALLY POINTING FURTHER FROM HOME", "ON THE WELL-HOMED LIVES THE CORRECTION ON THE WAY OUT LEAVES THE TALLY POINTING NEARER HOME", "CANNOT BE TOLD"]) &&
        J(W.WORDS.E2) === J(["ON THE POORLY HOMED LIVES THE CORRECTION ON THE WAY OUT LEAVES THE TALLY POINTING FURTHER FROM HOME", "ON THE POORLY HOMED LIVES THE CORRECTION ON THE WAY OUT LEAVES THE TALLY POINTING NEARER HOME", "CANNOT BE TOLD"]));
    const note = src("brain/FLY_GAIN_WAY_OUT_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the lives and the exception, one flight, the cut, the seed, the expectations", /\*\*This is an exception to `brain\/FLY_LIFE_SEEDS_MIXED_WIP\.md`'s rule, said plainly\.\*\*/.test(note) && /mulberry32 seed 20261205/.test(note) &&
        /cut at the median of its lives' 48-fly mean OWN home, from the set-off round's file \(a tie HIGH\)/.test(note) && /E1 LARGER on both sets: 85\. \* E2 SMALLER on both sets: 55\./.test(note));
});

console.log("\n2. THE FLIGHT (HOMEP draw 1 and H16BYC draw 7 on the gate's own 3 lives)");
section(() => {
    let same = true, tallies = true, measure = true;
    for (const [arm, s] of [["HOMEP", 1], ["H16BYC", 7]]) {
        const c = N.committedOf(arm, s, F), mk = () => T.flyOf("HOMEP", s, c.weights);
        for (const L of OWN) {
            const run = (fly) => { const env = new TypedHomeEnv("type"); let o = env.reset(L); while (env.t < HOME_AT) o = env.step(fly.act(o)).obs; return { env, fly }; };
            const tw = run(new W.TwinTally(mk(), 2, 175)), ow = run(new HomingFly(mk())), be = run(new SplitTally(mk(), 2, 0, 175)), o0 = run(new SplitTally(mk(), 0, 0, 175));
            if (tw.env.x !== o0.env.x || tw.env.y !== o0.env.y || be.env.x !== o0.env.x) same = false;
            if (tw.fly.ox !== ow.fly.hx || tw.fly.oy !== ow.fly.hy || tw.fly.hx !== be.fly.hx || tw.fly.hy !== be.fly.hy) tallies = false;
            const t = W.turnOf(new W.TwinTally(mk(), 2, 175), L), D = Math.hypot(o0.env.x, o0.env.y), at = Math.atan2(o0.env.y, o0.env.x);
            if (t.eO !== Number(Math.abs(wrap(Math.atan2(ow.fly.hy, ow.fly.hx) - at)).toFixed(4)) || t.lB !== Number((Math.hypot(be.fly.hx, be.fly.hy) / D).toFixed(4))) measure = false;
        }
    }
    ok("!! ONE FLIGHT IS BOTH: to the turn the twin flies OWN's path and BEFORE's to the bit (a tally does not steer before HOME_AT)", same);
    ok("!! AND CARRIES BOTH TALLIES: its plain sum is HomingFly's and its corrected tally SplitTally(2, 0)'s, to the bit", tallies);
    ok("!! the error is wrapped into [0, pi]: angles of +3 and -3 radians are 2 pi - 6 apart, not 6", Math.abs(W.errorOf(Math.cos(3), Math.sin(3), Math.cos(-3), Math.sin(-3)) - (2 * Math.PI - 6)) < 1e-12 && W.errorOf(1, 0, -1, 0) === Math.PI);
    ok("!! the error is |the tally's angle less the true position's|, the length the tally's over the true distance, 4 decimals", measure);
});

console.log("\n3. THE RECORDS (made here, on the set-off round's committed file)");
function planted(f) {
    const out = [];
    for (const k of [1, 2]) for (const arm of W.ARMS) for (const s of W.SEEDS) { const c = N.committedOf(arm, s, F), eO = [], eB = [];
        for (let l = 0; l < 1200; l++) { const x = f(k, l); eO.push(0.4); eB.push(Number((0.4 + x + 0.01 * Math.sin(l * 7 + s)).toFixed(4))); }
        out.push({ kind: "fly", arm, s, set: k, weightsHash: c.weightsHash, eO, eB, lO: eO.map(() => 1), lB: eO.map(() => 1) }); }
    const first = out.find((r) => r.arm === "HOMEP" && r.s === W.SEEDS[0] && r.set === 1);
    out.push({ kind: "recheck", ...Object.fromEntries(["eO", "eB", "lO", "lB"].map((q) => [q, first[q].slice(0, 50)])) });
    return out;
}
section(() => {
    const own = [1, 2].map((k) => W.SO.lifeMeans(so.lines, k, (r, l) => r.own[l])), cut = own.map((v) => [...v].sort((a, b) => a - b)[600]), hiOf = (k, l) => own[k - 1][l] >= cut[k - 1];
    const R1 = W.reading(planted((k, l) => (hiOf(k, l) ? 0.1 : -0.1)), ALL, so), R2 = W.reading(planted((k, l) => (hiOf(k, l) ? -0.1 : 0.1)), ALL, so), R0 = W.reading(planted(() => 0), ALL, so);
    ok("!! E1 AND E2 ON THE HALVES AS THE SET-OFF ROUND CUT THEM: BEFORE's error larger on HIGH and smaller on LOW is LARGER and SMALLER; the other way round the other words; none CANNOT", R1.checks.length === 0 && R1.e1 === 0 && R1.e2 === 1 && R2.e1 === 1 && R2.e2 === 0 && R0.e1 === 2 && R0.e2 === 2, J([R1.checks.slice(0, 2), R1.e1, R1.e2, R0.e1]));
    ok("!! the halves are the set-off round's: the cut its committed OWN homes' median on each set (a tie HIGH), 1,200 lives in the two halves", R1.per.every((p, i) => p.cut === cut[i] && p.hi.n + p.lo.n === 1200 && p.hi.n === own[i].filter((x) => x >= cut[i]).length));
    const R3 = W.reading(planted((k, l) => (hiOf(k, l) ? (k === 1 ? 0.1 : -0.1) : 0)), ALL, so);
    ok("!! a word needs both sets: LARGER on J1 and SMALLER on J2 is CANNOT BE TOLD", R3.E1[0].word === 0 && R3.E1[1].word === 1 && R3.e1 === 2);
    const good = planted((k, l) => (hiOf(k, l) ? 0.1 : -0.1)), broke = [["a fly missing", good.filter((r) => !(r.arm === "HOME16" && r.s === 5 && r.set === 2))], ["a fly twice", [...good, good[7]]],
        ["another fly's weights", good.map((r) => (r.arm === "HOMEP" && r.s === 2 && r.set === 1 ? { ...r, weightsHash: "x" } : r))], ["a life missing", good.map((r) => (r.arm === "COURSE64" && r.s === 3 && r.set === 1 ? { ...r, eB: r.eB.slice(1) } : r))],
        ["an error past pi", good.map((r) => (r.arm === "COURSE64" && r.s === 4 && r.set === 2 ? { ...r, eO: [4, ...r.eO.slice(1)] } : r))], ["the recheck another flight", good.map((r) => (r.kind === "recheck" ? { ...r, eB: [9, ...r.eB.slice(1)] } : r))], ["a record of no kind", [...good, { kind: "x" }]]];
    const R = broke.map(([n, L]) => [n, W.reading(L, ALL, so)]);
    ok("!! each of 7 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.E1 === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    ok("!! another set-off file is refused before anything", W.reading(good, ALL, { ...so, sha256: "0" }).checks.length === 1 && W.reading(good, ALL, { ...so, sha256: "0" }).E1 === null);
    const L = W.readingLines(R1);
    ok("readingLines prints the checks, E1 and E2 on each set, the halves described, the words", L.length === 11 && L.at(-2) === `-> E1: ${W.WORDS.E1[0]}` && L.at(-1) === `-> E2: ${W.WORDS.E2[1]}`);
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S K, recheck -- and others are not words", J(W.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(W.parseArgs(["job", "HOME16", "5", "2"])) === J({ cmd: "job", arm: "HOME16", s: 5, k: 2 }) &&
        [["job", "HOME16", "5", "3"], ["job", "X", "5", "1"], ["job", "HOMEP", "13", "1"], ["bogus"], [], ["read", "x"]].every((a) => W.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainWayOut.mjs");
    ok("!! the command is this round's: every fly on J1 and J2, HOMEP draw 1 on J1's first 50 lives a second time, the set-off round's file read, no score printed", /FP\.flyOne\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) &&
        /FP\.flyOne\("HOMEP", FP\.SEEDS\[0\], 1, A\.flightF\(allFiles\(\)\), FP\.J1\.slice\(0, FP\.RECHECK\)\)/.test(c) && /FP\.SO\.fileOf\(fs\.readFileSync\(path\.join\(ENG, FP\.SO\.RESULTS\)\)\)/.test(c) && /import \* as FP from "\.\/flyGainWayOut\.mjs"/.test(c) && /no score is printed/.test(c));
    const me = src("tools/ship/flyGainWayOut-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0].replace(/\/\/.*$/gm, "");
    ok("!! BEFORE THE VERDICT THIS GATE FLIES ONLY ITS OWN LIVES, READS NO RECORD OF THIS ROUND'S, and starts no process", parts.length === 2 && !/W\.flyOne\(|W\.turnOf\([^;]*W\.J[12]|path\.join\(ENG, W\.RESULTS\)/.test(pre) && /env\.reset\(L\)/.test(pre) && !/import[^;]*child_process/.test(me));
});

// === THE VERDICT (brain/FLY_GAIN_WAY_OUT_WIP.md section 7): the only flights on the round's lives and reads of its records are below this line
console.log(`\nflyGainWayOut-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
