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
//   5  THE VERDICT              the results file as committed unread at 6d02afcbc: the checks, the reading to the line, E1 and E2, what is described, one fly again, the note
// SABOTAGE LOG (2026-12-05) -- byte-safe runner, this gate alone, rows red: T1 the plain sum from the heading before the act 2 | T2 BEFORE at g 1 1 | T3b the error not wrapped 1 | T4 the length
//   over another distance 1 | T5 the halves swapped 3 | T6 the cut on BEFORE's homes 1 | T7 a tie LOW 1 | T8 the difference reversed 3 | T9 one set decides 1 | T10 the set-off file unchecked 1 |
//   T11 the recheck unchecked 1 | T12 the command reads the audit's file 1 | T13 a round life flown before the verdict 2 | T14 an expectation moved 1. FINDINGS: T3 (the wrap dropped) first went 0
//   red -- on the gate's own lives no error passes pi; the error is now its own function (errorOf) and checked at +3 and -3 radians. T6 (the cut on BEFORE's homes) went 0 red -- the planted
//   errors kept their sign either way; the reading now hands back each set's cut and the gate checks it is OWN's median. Restored, sha256 all identical.
// THE VERDICT'S SABOTAGES (2026-12-05, after the reading, the same runner, this gate alone): V1 the file's hash one digit off 1 | V2 the pinned reading another mean 1 | V3 the halves swapped 5 |
//   V4 the bootstrap seed another 2 | V5 BEFORE at g 1 2 | V6 the note names another commit 1 | V7 the note drops where the cost begins 1 | V8 the note's E2 SMALLER came 1 | V9 a second fly flown
//   after the marker 1. None went 0 red. Restored, sha256 all identical.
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
import { createHash } from "node:crypto";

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
    ok("!! checkRecords, called directly (v4939, so the census sees it named): nothing on the planted good set, and something on every broken one", W.checkRecords(good, ALL, so).length === 0 && broke.every(([, L]) => W.checkRecords(L, ALL, so).length > 0), broke.filter(([, L]) => W.checkRecords(L, ALL, so).length === 0).map(([n]) => n).join("; ") || "all " + broke.length + " broken sets named");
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
console.log("\n5. THE VERDICT (the whole results file was committed at 6d02afcbc before it was read, and is read here from the file; one fly flown again on 20 lives, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, W.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = W.reading(lines, ALL, so);
    ok("!! the results file is the one the run wrote: 97 records, sha256 89754f2191f28e9d... (one start, 55.3 minutes, no restart)", lines.length === 97 && createHash("sha256").update(bytes).digest("hex") === "89754f2191f28e9d327072dd32ffeb78fa8a0c6a128863ea3081d89d79b7f4f6");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once (the bootstrap's stream the same)", R.checks.length === 0 && J(W.readingLines(R).slice(1)) === J([
        "  E1 HIGH half, BEFORE's error less OWN's on J1: mean +0.0614, sd 0.2943, t 5.11, p 4.328e-7 LARGER | 99% [+0.0308, +0.0930] LARGER: LARGER",
        "  E1 HIGH half, BEFORE's error less OWN's on J2: mean +0.0664, sd 0.3113, t 5.23, p 2.375e-7 LARGER | 99% [+0.0343, +0.1000] LARGER: LARGER",
        "  E2 LOW half, BEFORE's error less OWN's on J1: mean -0.0115, sd 0.4524, t -0.62, p 5.346e-1 CANNOT | 99% [-0.0595, +0.0357] CANNOT: CANNOT",
        "  E2 LOW half, BEFORE's error less OWN's on J2: mean -0.0211, sd 0.4221, t -1.22, p 2.213e-1 CANNOT | 99% [-0.0660, +0.0225] CANNOT: CANNOT",
        "      described J1 LOW (600): error OWN 0.5551 BEFORE 0.5437; length OWN 1.3315 BEFORE 1.1878; BEFORE's error the larger on 53.0% of fly-lives; r(error change, home change) -0.387",
        "      described J1 HIGH (600): error OWN 0.3412 BEFORE 0.4026; length OWN 1.1692 BEFORE 1.0706; BEFORE's error the larger on 58.2% of fly-lives; r(error change, home change) -0.288",
        "      described J2 LOW (600): error OWN 0.5766 BEFORE 0.5555; length OWN 1.3516 BEFORE 1.2103; BEFORE's error the larger on 51.3% of fly-lives; r(error change, home change) -0.425",
        "      described J2 HIGH (600): error OWN 0.3517 BEFORE 0.4181; length OWN 1.1844 BEFORE 1.1107; BEFORE's error the larger on 58.1% of fly-lives; r(error change, home change) -0.315",
        "-> E1: ON THE WELL-HOMED LIVES THE CORRECTION ON THE WAY OUT LEAVES THE TALLY POINTING FURTHER FROM HOME",
        "-> E2: CANNOT BE TOLD"]));
    ok("!! *** E1: ON THE WELL-HOMED LIVES THE CORRECTION ON THE WAY OUT LEAVES THE TALLY POINTING FURTHER FROM HOME (LARGER on both sets) *** -- E2: CANNOT BE TOLD (on both)",
        R.e1 === 0 && R.E1.every((x) => x.word === 0) && R.e2 === 2 && R.E2.every((x) => x.word === 2));
    ok("!! DESCRIBED: within the HIGH half the error change and the home change correlate below 0 on both sets; the correction shortens the tally on both halves of both sets",
        R.per.every((p) => p.hi.r < 0 && p.lo.lB < p.lo.lO && p.hi.lB < p.hi.lO));
    const rec = lines.find((r) => r.kind === "fly" && r.arm === "HOME16" && r.s === 9 && r.set === 2), c = N.committedOf("HOME16", 9, F), again = W.flyOne("HOME16", 9, 2, F, W.J2.slice(0, 20));
    ok("!! FLOWN AGAIN AFTER THE READING: HOME16 draw 9 on J2's first 20 lives gives its record's errors and lengths to the bit", c.weightsHash === rec.weightsHash && ["eO", "eB", "lO", "lB"].every((q) => J(again[q]) === J(rec[q].slice(0, 20))));
    const note = src("brain/FLY_GAIN_WAY_OUT_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries the E1 word and E2's, the commit, where the cost begins, every expectation against what came, and what it does not say",
        /## 7\. The result/.test(note) && res.includes(`\`${W.WORDS.E1[0]}\``) && /\*\*E2, the LOW half: CANNOT BE TOLD\.\*\*/.test(res) && /6d02afcbc/.test(res) && /\*\*That is where the set-off round's cost on the homed lives begins\.\*\*/.test(res) &&
        /E1 LARGER on both sets \(85\): \*\*came\*\*/.test(res) && /E2 SMALLER on both sets \(55\): \*\*did not come\*\*/.test(res) && /\(75\): \*\*came\*\*/.test(res) && /\*\*What it does not say\.\*\*/.test(res));
    const post = src("tools/ship/flyGainWayOut-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate flies one fly on 20 lives and nothing else, and starts no process", (post.match(/W\.flyOne\(/g) || []).length === 1 && /W\.J2\.slice\(0, 20\)/.test(post));
});
console.log(`\nflyGainWayOut-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
