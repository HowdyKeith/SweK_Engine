// WebGLEngine/tools/ship/flyGainShortTally-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainShortTally-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- before the verdict it flies only the set-off round's tie lives and its own, and reads no record of
// this round's)
//
// THE GATE OF THE SHORT-TALLY ROUND (registered in brain/FLY_GAIN_SHORT_TALLY_WIP.md before brain/rl/turnTally.mjs, tools/ship/flyGainShortTally.mjs and tools/ship/takeFlyGainShortTally.mjs existed):
// the correction on the way out, length or direction?
//
//   1  THE ROUND'S NUMBERS      the set-off round's file, flies and first 600 lives of each set; g 2, tau 175; the seed; the words; the registration says the same
//   2  THE TALLY                remade as OWN or BEFORE it flies the set-off round's committed homes to the bit; LEN and DIR are the lengths and directions registered
//   3  THE RECORDS              made here on the set-off round's committed file: Q1 and Q2 each BETTER, WORSE and CANNOT on the LOW half; broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict no LEN or DIR flight on the round's lives, no read of its records
//   5  THE VERDICT              the results file as committed unread at c9b239ae6: the checks, the reading to the line, Q1 and Q2, what is described, one fly again, the note
// SABOTAGE LOG (2026-12-05) -- byte-safe runner, this gate alone, rows red: T1 LEN at the plain length 1 | T2 DIR at the corrected length 1 | T3 g kept after the turn 2 | T4 OWN remade through
//   the polar form 1 | T5 the remake a tick late 2 | T6 Q1 on the HIGH half 2 | T7 the cut on the first 600 only 1 | T8 the gain over BEFORE 1 | T9 one set decides 1 | T10 the tie unchecked 1 |
//   T11 the command's recheck with a tie 1 | T12 a LEN flight before the verdict 1 | T13 an expectation moved 1. None went 0 red. And building section 3: planted homes clipped to [0, 1] biased the
//   wobble of the 'nothing moved' case enough to be told; the wobble is kept clear of the bounds. Restored, sha256 all identical.
// THE VERDICT'S SABOTAGES (2026-12-05, after the reading, the same runner, this gate alone): V1 the file's hash one digit off 1 | V2 the pinned reading another mean 1 | V3 one set decides 3 |
//   V4 the bootstrap seed another 2 | V5 DIR at the corrected length 2 | V6 the note names another commit 1 | V7 the note keeps the scratch's split 1 | V8 the note's Q2 BETTER came 1 | V9 a second
//   fly flown after the marker 1. None went 0 red. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./flyGainShortTally.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { TurnTally, HOWS } from "../../brain/rl/turnTally.mjs";
import { TypedHomeEnv } from "../../brain/rl/typedSceneEnv.mjs";
import { HOME_AT } from "../../brain/rl/homeEnv.mjs";
import { createHash } from "node:crypto";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), OWN = Object.freeze([123457, 987653]);
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL), so = W.SO.fileOf(fs.readFileSync(path.join(ENG, W.SO.RESULTS)));

console.log("flyGainShortTally-selfcheck -- the short-tally round (the correction on the way out, length or direction?): the numbers, the tally, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the set-off round's results file as committed, its 48 flies, the first 600 lives of each of its sets", so.sha256 === W.SO_SHA256 && W.ARMS.length * W.SEEDS.length === 48 && W.N_LIVES === 600 && J(W.J1) === J(W.SO.J1.slice(0, 600)) && J(W.J2) === J(W.SO.J2.slice(0, 600)));
    ok("!! SETS is the two sets by number, J1 and J2 themselves (v4939)", W.SETS[1] === W.J1 && W.SETS[2] === W.J2 && Object.keys(W.SETS).join() === "1,2");
    ok("!! g 2 and tau 175 (BEFORE's), the seed 20261206, the tie 3 lives, the recheck 50, the results file, the four ways", W.G === 2 && W.TAU === 175 && W.SEED === 20261206 && W.TIE === 3 && W.RECHECK === 50 && W.RESULTS === "brain/flyGainShortTallyRound.jsonl" && J(HOWS) === J(["OWN", "BEFORE", "LEN", "DIR"]));
    ok("!! the words", J(W.WORDS.Q1) === J(["ON THE POORLY HOMED LIVES THE SHORTER TALLY ALONE FINDS HOME BETTER THAN THE FLY'S OWN", "ON THE POORLY HOMED LIVES THE SHORTER TALLY ALONE FINDS HOME WORSE THAN THE FLY'S OWN", "CANNOT BE TOLD"]) &&
        J(W.WORDS.Q2) === J(["ON THE POORLY HOMED LIVES THE CORRECTED DIRECTION ALONE FINDS HOME BETTER THAN THE FLY'S OWN", "ON THE POORLY HOMED LIVES THE CORRECTED DIRECTION ALONE FINDS HOME WORSE THAN THE FLY'S OWN", "CANNOT BE TOLD"]));
    const note = src("brain/FLY_GAIN_SHORT_TALLY_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the ways, the lives, the seed, the expectations", /\*\*LEN\*\*: the plain sum's direction at the corrected tally's length/.test(note) && /mulberry32 seed 20261206/.test(note) &&
        /\* Q2 BETTER on both sets: 85\. \* Q1 BETTER on both sets: 20\. Q1 CANNOT: 70\. Q1 WORSE: 10\./.test(note));
});

console.log("\n2. THE TALLY (HOMEP draw 1 and H16BYC draw 7)");
section(() => {
    const tie = W.flyOne("H16BYC", 7, 1, F, [], W.J1.slice(0, 3)), s = so.lines.find((x) => x.kind === "fly" && x.arm === "H16BYC" && x.s === 7 && x.set === 1);
    ok("!! REMADE AS OWN AND AS BEFORE THE TALLY FLIES THE SET-OFF ROUND'S COMMITTED HOMES TO THE BIT (H16BYC draw 7, J1's first 3 lives: its tie)", J(tie.tie.own) === J(s.own.slice(0, 3)) && J(tie.tie.before) === J(s.before.slice(0, 3)));
    ok("!! lifeOf, called directly on the same fly and life (v4939), is the committed home the tie holds", W.lifeOf(new TurnTally(T.flyOf("HOMEP", 7, N.committedOf("H16BYC", 7, F).weights), "OWN", W.G, W.TAU), W.J1[0]) === s.own[0]);
    const c = N.committedOf("HOMEP", 1, F), at = (how, L) => { const fly = new TurnTally(T.flyOf("HOMEP", 1, c.weights), how, 2, 175), env = new TypedHomeEnv("type"); let o = env.reset(L), pre = null;
        while (env.t <= HOME_AT) { if (env.t === HOME_AT) pre = { ox: fly.ox, oy: fly.oy, hx: fly.hx, hy: fly.hy }; o = env.step(fly.act(o)).obs; if (env.t === HOME_AT + 1) break; }
        return { pre, x: env.x, y: env.y }; };
    let good = true, path = true;
    for (const L of OWN) {
        const len = at("LEN", L), dir = at("DIR", L), p = len.pre, lo = Math.hypot(p.ox, p.oy), lb = Math.hypot(p.hx, p.hy);
        const fl = new TurnTally(T.flyOf("HOMEP", 1, c.weights), "LEN", 2, 175), fd = new TurnTally(T.flyOf("HOMEP", 1, c.weights), "DIR", 2, 175), e1 = new TypedHomeEnv("type"), e2 = new TypedHomeEnv("type");
        let o1 = e1.reset(L), o2 = e2.reset(L); while (e1.t < HOME_AT) { o1 = e1.step(fl.act(o1)).obs; o2 = e2.step(fd.act(o2)).obs; }
        if (e1.x !== e2.x || e1.y !== e2.y) path = false;
        const sx = fl.hx, sy = fl.hy; fl.act(o1); const dx = fd.hx, dy = fd.hy; fd.act(o2);
        const lenAfter = { hx: fl.hx - Math.cos(fl.inner.phi), hy: fl.hy - Math.sin(fl.inner.phi) }, dirAfter = { hx: fd.hx - Math.cos(fd.inner.phi), hy: fd.hy - Math.sin(fd.inner.phi) };
        if (Math.abs(Math.hypot(lenAfter.hx, lenAfter.hy) - Math.hypot(sx, sy)) > 1e-9 || Math.abs(Math.atan2(lenAfter.hy, lenAfter.hx) - Math.atan2(fl.oy - Math.sin(fl.inner.phi), fl.ox - Math.cos(fl.inner.phi))) > 1e-9) good = false;
        if (Math.abs(Math.hypot(dirAfter.hx, dirAfter.hy) - Math.hypot(fd.ox - Math.cos(fd.inner.phi), fd.oy - Math.sin(fd.inner.phi))) > 1e-9 || Math.abs(Math.atan2(dirAfter.hy, dirAfter.hx) - Math.atan2(dy, dx)) > 1e-9) good = false;
        if (fl.g !== 0 || fd.g !== 0) good = false;
        void lo; void lb; void len; void dir;
    }
    ok("!! every way flies the same path to the turn (no tally steers before it)", path);
    ok("!! AT THE TURN LEN IS THE PLAIN SUM'S DIRECTION AT THE CORRECTED LENGTH, DIR THE CORRECTED DIRECTION AT THE PLAIN SUM'S LENGTH, and g is 0 from then on", good);
    ok("!! a way not registered is refused", (() => { try { new TurnTally(T.flyOf("HOMEP", 1, c.weights), "HALF", 2, 175); return false; } catch { return true; } })());
});

console.log("\n3. THE RECORDS (made here, on the set-off round's committed file)");
const wob = (o, x, q) => { const v = o + x + (o > 0.06 && o < 0.94 ? 0.001 * Math.sin(q) : 0); return Math.min(1, Math.max(0, v)); };   // a wobble kept clear of 0 and 1, where clipping would bias it
function planted(f) {
    const out = [];
    for (const k of [1, 2]) for (const arm of W.ARMS) for (const s of W.SEEDS) {
        const c = N.committedOf(arm, s, F), so1 = so.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s && x.set === k), own = so1.own.slice(0, 600);
        const r = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash, len: own.map((o, l) => wob(o, f(k, l, "len"), l + s)), dir: own.map((o, l) => wob(o, f(k, l, "dir"), l * 3 + s)) };
        if (k === 1) r.tie = { own: so1.own.slice(0, 3), before: so1.before.slice(0, 3) };
        out.push(r);
    }
    const first = out.find((r) => r.arm === "HOMEP" && r.s === W.SEEDS[0] && r.set === 1);
    out.push({ kind: "recheck", len: first.len.slice(0, 50), dir: first.dir.slice(0, 50) });
    return out;
}
section(() => {
    const all = [1, 2].map((k) => W.SO.lifeMeans(so.lines, k, (r, l) => r.own[l])), cut = all.map((v) => [...v].sort((a, b) => a - b)[600]), low = (k, l) => all[k - 1][l] < cut[k - 1];
    const R1 = W.reading(planted((k, l, w) => (low(k, l) ? (w === "dir" ? 0.05 : -0.05) : 0)), ALL, so), R0 = W.reading(planted(() => 0), ALL, so), R3 = W.reading(planted((k, l, w) => (low(k, l) && w === "dir" ? (k === 1 ? 0.05 : -0.05) : 0)), ALL, so);
    ok("!! Q1 AND Q2 ON THE LOW HALF AS THE SET-OFF ROUND CUT IT: DIR above OWN there BETTER, LEN below WORSE; neither moved CANNOT", R1.checks.length === 0 && R1.q2 === 0 && R1.q1 === 1 && R0.q1 === 2 && R0.q2 === 2, J([R1.checks.slice(0, 2), R1.q1, R1.q2]));
    ok("!! a word needs both sets: DIR BETTER on J1 and WORSE on J2 is CANNOT BE TOLD", R3.Q2[0].word === 0 && R3.Q2[1].word === 1 && R3.q2 === 2);
    ok("!! the halves are the set-off round's cut on its 1,200 lives, applied to the first 600; the gains are over the committed OWN homes", R1.per.every((p, i) => p.cut === cut[i] && p.nLo === all[i].slice(0, 600).filter((x) => x < cut[i]).length && p.nLo + p.nHi === 600));
    const good = planted(() => 0), broke = [["a fly missing", good.filter((r) => !(r.arm === "HOME16" && r.s === 5 && r.set === 2))], ["another fly's weights", good.map((r) => (r.arm === "HOMEP" && r.s === 2 && r.set === 1 ? { ...r, weightsHash: "x" } : r))],
        ["a life missing", good.map((r) => (r.arm === "COURSE64" && r.s === 3 && r.set === 1 ? { ...r, dir: r.dir.slice(1) } : r))], ["a tie another flight", good.map((r) => (r.arm === "HOMEP" && r.s === 3 && r.set === 1 ? { ...r, tie: { ...r.tie, before: [0.5, 0.5, 0.5] } } : r))],
        ["a tie on J2", good.map((r) => (r.arm === "HOMEP" && r.s === 3 && r.set === 2 ? { ...r, tie: { own: [], before: [] } } : r))], ["the recheck another", good.map((r) => (r.kind === "recheck" ? { ...r, len: [0, ...r.len.slice(1)] } : r))], ["a record of no kind", [...good, { kind: "x" }]]];
    const R = broke.map(([n, L]) => [n, W.reading(L, ALL, so)]);
    ok("!! checkRecords, called directly (v4939, so the census sees it named): nothing on the planted good set, and something on every broken one", W.checkRecords(good, ALL, so).length === 0 && broke.every(([, L]) => W.checkRecords(L, ALL, so).length > 0), broke.filter(([, L]) => W.checkRecords(L, ALL, so).length === 0).map(([n]) => n).join("; ") || "all " + broke.length + " broken sets named");
    ok("!! each of 7 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.Q1 === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    ok("!! another set-off file is refused before anything", W.reading(good, ALL, { ...so, sha256: "0" }).checks.length === 1);
    const L = W.readingLines(R1);
    ok("readingLines prints the checks, Q1 and Q2 on each set, the halves described, the words", L.length === 11 && L.at(-1) === `-> Q2: ${W.WORDS.Q2[0]}` && L.at(-2) === `-> Q1: ${W.WORDS.Q1[1]}`);
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S K, recheck -- and others are not words", J(W.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(W.parseArgs(["job", "HOME16", "5", "2"])) === J({ cmd: "job", arm: "HOME16", s: 5, k: 2 }) &&
        [["job", "HOME16", "5", "3"], ["bogus"], [], ["read", "x"]].every((a) => W.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainShortTally.mjs");
    ok("!! the command is this round's: every fly on both sets, HOMEP draw 1 on J1's first 50 lives a second time with no tie, the set-off round's file read, no score printed", /FP\.flyOne\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) &&
        /FP\.flyOne\("HOMEP", FP\.SEEDS\[0\], 1, A\.flightF\(allFiles\(\)\), FP\.J1\.slice\(0, FP\.RECHECK\), null\)/.test(c) && /FP\.SO\.fileOf\(fs\.readFileSync\(path\.join\(ENG, FP\.SO\.RESULTS\)\)\)/.test(c) && /import \* as FP from "\.\/flyGainShortTally\.mjs"/.test(c) && /no score is printed/.test(c));
    const me = src("tools/ship/flyGainShortTally-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0].replace(/\/\/.*$/gm, "");
    const flights = [...pre.matchAll(/W\.flyOne\(([^;]*?)\), s = /g)].map((m) => m[1]);
    ok("!! BEFORE THE VERDICT THIS GATE FLIES NO LEN OR DIR LIFE OF THE ROUND'S (one flyOne, over no lives, its tie the set-off round's lives), READS NO RECORD OF THIS ROUND'S, and starts no process", parts.length === 2 && (pre.match(/W\.flyOne\(/g) || []).length === 1 && /W\.flyOne\("H16BYC", 7, 1, F, \[\], W\.J1\.slice\(0, 3\)\)/.test(pre) &&
        !/path\.join\(ENG, W\.RESULTS\)/.test(pre) && !/import[^;]*child_process/.test(me), J(flights));
});

// === THE VERDICT (brain/FLY_GAIN_SHORT_TALLY_WIP.md section 7): the only LEN and DIR flights on the round's lives and reads of its records are below this line
console.log("\n5. THE VERDICT (the whole results file was committed at c9b239ae6 before it was read, and is read here from the file; one fly flown again on 10 lives, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, W.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = W.reading(lines, ALL, so);
    ok("!! the results file is the one the run wrote: 97 records, sha256 683e6e2351bd7e54... (one start, 88.2 minutes)", lines.length === 97 && createHash("sha256").update(bytes).digest("hex") === "683e6e2351bd7e54a1830fe5d8362a8be4eb1995945d2dadc1289a95eb53704d");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once (the bootstrap's stream the same)", R.checks.length === 0 && J(W.readingLines(R).slice(1)) === J([
        "  Q1 LOW half, LEN less OWN on J1: mean +0.0177, sd 0.0784, t 3.91, p 1.142e-4 BETTER | 99% [+0.0064, +0.0297] BETTER: BETTER",
        "  Q1 LOW half, LEN less OWN on J2: mean +0.0065, sd 0.0883, t 1.29, p 1.968e-1 CANNOT | 99% [-0.0066, +0.0196] CANNOT: CANNOT",
        "  Q2 LOW half, DIR less OWN on J1: mean +0.0271, sd 0.1962, t 2.40, p 1.705e-2 CANNOT | 99% [-0.0014, +0.0567] CANNOT: CANNOT",
        "  Q2 LOW half, DIR less OWN on J2: mean +0.0615, sd 0.2173, t 4.95, p 1.242e-6 BETTER | 99% [+0.0300, +0.0939] BETTER: BETTER",
        "      described J1 LOW (301): gain over OWN BEFORE +0.0421, LEN +0.0177, DIR +0.0271; LEN + DIR +0.0448",
        "      described J1 HIGH (299): gain over OWN BEFORE -0.0946, LEN -0.0183, DIR -0.0808; LEN + DIR -0.0991",
        "      described J2 LOW (306): gain over OWN BEFORE +0.0644, LEN +0.0065, DIR +0.0615; LEN + DIR +0.0680",
        "      described J2 HIGH (294): gain over OWN BEFORE -0.0826, LEN -0.0162, DIR -0.0698; LEN + DIR -0.0859",
        "-> Q1: CANNOT BE TOLD",
        "-> Q2: CANNOT BE TOLD"]));
    ok("!! *** Q1 AND Q2: CANNOT BE TOLD -- each BETTER on one set only (LEN on J1, DIR on J2) ***", R.q1 === 2 && R.q2 === 2 && R.Q1[0].word === 0 && R.Q1[1].word === 2 && R.Q2[0].word === 2 && R.Q2[1].word === 0);
    ok("!! DESCRIBED: LEN + DIR within 0.005 of BEFORE on all four halves; on the HIGH half DIR at least four-fifths of BEFORE's cost on both sets",
        R.per.every((p) => ["lo", "hi"].every((h) => Math.abs(p.gain[h].LEN + p.gain[h].DIR - p.gain[h].BEFORE) < 0.005) && p.gain.hi.DIR / p.gain.hi.BEFORE > 0.8));
    const rec = lines.find((r) => r.kind === "fly" && r.arm === "COURSE64" && r.s === 6 && r.set === 2), again = W.flyOne("COURSE64", 6, 2, F, W.J2.slice(0, 10));
    ok("!! FLOWN AGAIN AFTER THE READING: COURSE64 draw 6 on J2's first 10 lives gives its record's LEN and DIR homes to the bit", J(again.len) === J(rec.len.slice(0, 10)) && J(again.dir) === J(rec.dir.slice(0, 10)));
    const note = src("brain/FLY_GAIN_SHORT_TALLY_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries both CANNOTs, the commit, that the scratch's split did not hold, the parts adding, every expectation against what came",
        /## 7\. The result/.test(note) && /\*\*Q1, the LOW half, LEN less OWN: CANNOT BE TOLD\.\*\*/.test(res) && /\*\*Q2, the LOW half, DIR less OWN: CANNOT BE TOLD\.\*\*/.test(res) && /c9b239ae6/.test(res) &&
        /\*\*The scratch's clean split did not hold\.\*\*/.test(res) && /\*\*The two parts add\.\*\*/.test(res) && /Q2 BETTER on both sets \(85\): \*\*did not come\*\*/.test(res) && /Q1 CANNOT \(70\): \*\*came\*\*/.test(res) && /\(70\): \*\*did not come\*\* \(J1 64%/.test(res));
    const post = src("tools/ship/flyGainShortTally-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate flies one fly on 10 lives and nothing else, and starts no process", (post.match(/W\.flyOne\(/g) || []).length === 1 && /W\.J2\.slice\(0, 10\)/.test(post));
});
console.log(`\nflyGainShortTally-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
