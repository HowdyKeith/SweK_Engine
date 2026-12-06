// WebGLEngine/tools/ship/flyGainShortTallyMixed-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainShortTallyMixed-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- it flies only one fly's tie lives, reads the set-off mixed round's committed file and no
// record of this round's)
//
// THE GATE OF THE SHORT-TALLY MIXED ROUND (registered in brain/FLY_GAIN_SHORT_TALLY_MIXED_WIP.md before tools/ship/flyGainShortTallyMixed.mjs and tools/ship/takeFlyGainShortTallyMixed.mjs existed):
// the correction on the way out, length or direction, on all 1,200 lives of two mixed sets.
//
//   1  THE ROUND'S NUMBERS      the set-off mixed round's file, flies and all 1,200 lives of K1 and K2; the seed; the words; the settle bound; the registration says the same
//   2  THE FLIGHT               the short-tally round's flyOne on the K sets; remade as OWN and BEFORE it flies the set-off mixed round's committed homes to the bit
//   3  THE RECORDS              made here on the set-off mixed round's committed file: Q1 and Q2 each BETTER, WORSE and CANNOT on the LOW half; the share; broken sets refused
//   4  THE COMMAND              it is this round's; no LEN or DIR flight on the round's lives, no read of its records
//   5  THE VERDICT              the results file as committed unread at eb85f3f32: the checks, the reading to the line, the words and the share, the parts against the whole, one fly flown again, the note
// SABOTAGE LOG (2026-12-06, after the set-off mixed file was committed and pinned, before any flight of this round; byte-safe worktree runner, this gate alone): T01 the seed 20261206 1 | T02 the first 600
//   lives 3 | T03 a tie on K2 1 | T04 the cut at the first quarter 1 | T05 Q1 on the HIGH half 2 | T06 the gain over BEFORE 4 | T07 the share LEN's 2 | T08 settle at 0.3 2 | T09 one set decides 1 | T10 the tie
//   unchecked 1 | T11 the pin unchecked 1 | T12 the share on the HIGH half 1. None went 0 red. And building it: the share row first tested 0.5 against 0.65, which is 0.15000000000000002 apart in floating point;
//   the boundary is now tested at 0 and 0.15, exact.
// THE VERDICT'S SABOTAGES (2026-12-06, after the reading, the same runner, this gate alone): V1 the bootstrap's seed 2 | V2 the cut one life lower 3 | V3 the share LEN's 4 | V4 DIR flown as LEN 7.
//   Writing the verdict row FOUND an error in the result as first written (LEN + DIR is below BEFORE on the HIGH halves, not above); the note and the backlog are corrected and say so.
"use strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./flyGainShortTallyMixed.mjs";
import * as ST from "./flyGainShortTally.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL), so = W.fileOf(fs.readFileSync(path.join(ENG, W.SOM.RESULTS)));

console.log("flyGainShortTallyMixed-selfcheck -- the short-tally round on all 1,200 lives of the mixed sets K1 and K2: the numbers, the flight, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the set-off mixed round's results file as committed (97 records), its 48 flies, all 1,200 lives of K1 = mixedLives(720000000, 1200) and K2 = mixedLives(730000000, 1200)",
        so.sha256 === W.SOM_SHA256 && so.lines.length === 97 && W.ARMS.length * W.SEEDS.length === 48 && W.N_LIVES === 1200 && J(W.K1) === J(mixedLives(720000000, 1200)) && J(W.K2) === J(mixedLives(730000000, 1200)), so.sha256.slice(0, 16));
    ok("!! the seed 20261211, the tie 3 lives, the recheck 50, the settle bound 0.15, the results file", W.SEED === 20261211 && W.TIE === 3 && W.RECHECK === 50 && W.SETTLE === 0.15 && W.RESULTS === "brain/flyGainShortTallyMixedRound.jsonl");
    ok("!! the words are the short-tally round's, and the share's two", W.WORDS === ST.WORDS && J(W.SHARE_WORDS) === J(["SETTLES", "DOES NOT SETTLE"]));
    ok("!! the share: DIR / (LEN + DIR); SETTLES within 0.15 (0.15 itself in), DOES NOT SETTLE beyond, or when a share is not a number", W.shareOf({ LEN: 0.01, DIR: 0.03 }) === 0.75 && W.settleOf(0, 0.15) === 0 && W.settleOf(0.15, 0) === 0 && W.settleOf(0.5, 0.64) === 0 && W.settleOf(0.5, 0.6501) === 1 && W.settleOf(NaN, 0.5) === 1 && W.settleOf(Infinity, Infinity) === 1);
    const note = src("brain/FLY_GAIN_SHORT_TALLY_MIXED_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the lives, the seed, the settle bound, the expectations", /all 1,200 of K1 = mixedLives\(720000000, 1200\) and K2 = mixedLives\(730000000, 1200\)/.test(note) && /mulberry32 seed 20261211/.test(note) &&
        /within 0\.15 of each other/.test(note) && /\* Q2 BETTER on both sets: 65\. \* Q1 BETTER on both sets: 30\. Q1 CANNOT: 60\. Q1 WORSE: 10\./.test(note));
});

console.log("\n2. THE FLIGHT (H16BYC draw 7, K1's first 3 lives)");
section(() => {
    const seen = [], spy = (...a) => { seen.push(a); return { kind: "fly" }; };
    W.flyOne("HOMEP", 2, 1, F, undefined, undefined, spy); W.flyOne("HOMEP", 2, 2, F, undefined, undefined, spy);
    ok("!! the flight is the short-tally round's flyOne, on ALL of K_k, with K1's first 3 lives as the tie on K1 and none on K2", seen.length === 2 && seen[0][4] === W.K1 && J(seen[0][5]) === J(W.K1.slice(0, 3)) && seen[1][4] === W.K2 && seen[1][5] === null && seen[0][2] === 1 && seen[1][2] === 2);
    ok("!! a third set is refused", (() => { try { W.flyOne("HOMEP", 2, 3, F, [], null, spy); return false; } catch { return true; } })());
    const tie = W.flyOne("H16BYC", 7, 1, F, []), s = so.lines.find((x) => x.kind === "fly" && x.arm === "H16BYC" && x.s === 7 && x.set === 1);
    ok("!! REMADE AS OWN AND AS BEFORE THE TALLY FLIES THE SET-OFF MIXED ROUND'S COMMITTED HOMES TO THE BIT (its tie)", J(tie.tie.own) === J(s.own.slice(0, 3)) && J(tie.tie.before) === J(s.before.slice(0, 3)));
});

console.log("\n3. THE RECORDS (made here, on the set-off mixed round's committed file)");
const wob = (o, x, q) => { const v = o + x + (o > 0.06 && o < 0.94 ? 0.001 * Math.sin(q) : 0); return Math.min(1, Math.max(0, v)); };   // a wobble kept clear of 0 and 1, where clipping would bias it
function planted(f) {
    const out = [];
    for (const k of [1, 2]) for (const arm of W.ARMS) for (const s of W.SEEDS) {
        const c = N.committedOf(arm, s, F), so1 = so.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s && x.set === k), own = so1.own;
        const r = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash, len: own.map((o, l) => wob(o, f(k, l, "len"), l + s)), dir: own.map((o, l) => wob(o, f(k, l, "dir"), l * 3 + s)) };
        if (k === 1) r.tie = { own: so1.own.slice(0, 3), before: so1.before.slice(0, 3) };
        out.push(r);
    }
    const first = out.find((r) => r.arm === "HOMEP" && r.s === W.SEEDS[0] && r.set === 1);
    out.push({ kind: "recheck", len: first.len.slice(0, 50), dir: first.dir.slice(0, 50) });
    return out;
}
section(() => {
    const all = [1, 2].map((k) => so.lines.filter((r) => r.kind === "fly" && r.set === k)).map((u) => Array.from({ length: 1200 }, (_, l) => u.reduce((s, r) => s + r.own[l], 0) / u.length));
    const cut = all.map((v) => [...v].sort((a, b) => a - b)[600]), low = (k, l) => all[k - 1][l] < cut[k - 1];
    const R1 = W.reading(planted((k, l, w) => (low(k, l) ? (w === "dir" ? 0.05 : -0.05) : 0)), ALL, so), R0 = W.reading(planted(() => 0), ALL, so), R3 = W.reading(planted((k, l, w) => (low(k, l) && w === "dir" ? (k === 1 ? 0.05 : -0.05) : 0)), ALL, so);
    ok("!! Q1 AND Q2 ON THE LOW HALF AS THE SET-OFF ROUND CUTS IT: DIR above OWN there BETTER, LEN below WORSE; neither moved CANNOT", R1.checks.length === 0 && R1.q2 === 0 && R1.q1 === 1 && R0.q1 === 2 && R0.q2 === 2, J([R1.checks.slice(0, 2), R1.q1, R1.q2]));
    ok("!! a word needs both sets: DIR BETTER on K1 and WORSE on K2 is CANNOT BE TOLD", R3.Q2[0].word === 0 && R3.Q2[1].word === 1 && R3.q2 === 2);
    ok("!! the halves are the median of each K set's 1,200 OWN homes (a tie HIGH), over all 1,200; the gains are over the committed OWN homes", R1.per.every((p, i) => p.cut === cut[i] && p.nLo === all[i].filter((x) => x < cut[i]).length && p.nLo + p.nHi === 1200));
    const R2 = W.reading(planted((k, l, w) => (low(k, l) ? (w === "dir" ? 0.03 : 0.01) : 0)), ALL, so), R4 = W.reading(planted((k, l, w) => (low(k, l) ? (w === "dir" ? (k === 1 ? 0.03 : 0.01) : (k === 1 ? 0.01 : 0.03)) : 0)), ALL, so);
    ok("!! THE SHARE on the LOW half: 3 to 1 on both sets SETTLES (near 0.75 each); 3 to 1 on K1 and 1 to 3 on K2 DOES NOT", R2.settle === 0 && R2.share.every((x) => Math.abs(x - 0.75) < 0.05) && R4.settle === 1 && Math.abs(R4.share[0] - 0.75) < 0.05 && Math.abs(R4.share[1] - 0.25) < 0.05, J([R2.share, R4.share]));
    const good = planted(() => 0), broke = [["a fly missing", good.filter((r) => !(r.arm === "HOME16" && r.s === 5 && r.set === 2))], ["another fly's weights", good.map((r) => (r.arm === "HOMEP" && r.s === 2 && r.set === 1 ? { ...r, weightsHash: "x" } : r))],
        ["a life missing", good.map((r) => (r.arm === "COURSE64" && r.s === 3 && r.set === 1 ? { ...r, dir: r.dir.slice(1) } : r))], ["only the first 600 lives", good.map((r) => (r.arm === "COURSE64" && r.s === 4 && r.set === 2 ? { ...r, len: r.len.slice(0, 600) } : r))],
        ["a tie another flight", good.map((r) => (r.arm === "HOMEP" && r.s === 3 && r.set === 1 ? { ...r, tie: { ...r.tie, before: [0.5, 0.5, 0.5] } } : r))],
        ["a tie on K2", good.map((r) => (r.arm === "HOMEP" && r.s === 3 && r.set === 2 ? { ...r, tie: { own: [], before: [] } } : r))], ["the recheck another", good.map((r) => (r.kind === "recheck" ? { ...r, len: [0, ...r.len.slice(1)] } : r))], ["a record of no kind", [...good, { kind: "x" }]]];
    const R = broke.map(([n, L]) => [n, W.reading(L, ALL, so)]);
    ok("!! checkRecords, called directly (v4939, so the census sees it named): nothing on the planted good set, and something on every broken one", W.checkRecords(good, ALL, so).length === 0 && broke.every(([, L]) => W.checkRecords(L, ALL, so).length > 0), broke.filter(([, L]) => W.checkRecords(L, ALL, so).length === 0).map(([n]) => n).join("; ") || "all " + broke.length + " broken sets named");
    ok("!! each of 8 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.Q1 === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    ok("!! another set-off mixed file is refused before anything", W.reading(good, ALL, { ...so, sha256: "0" }).checks.length === 1);
    const L = W.readingLines(R1);
    ok("readingLines prints the checks, Q1 and Q2 on each set, the halves described, the share, the words, with the sets named K1 and K2", L.length === 12 && L.at(-1) === `-> Q2: ${W.WORDS.Q2[0]}` && L.at(-2) === `-> Q1: ${W.WORDS.Q1[1]}` && /K1 .* K2 .* -> (SETTLES|DOES NOT SETTLE)/.test(L.at(-3)) && !L.some((l) => /\bJ[12]\b/.test(l)));
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S K, recheck -- and others are not words", J(W.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(W.parseArgs(["job", "HOME16", "5", "2"])) === J({ cmd: "job", arm: "HOME16", s: 5, k: 2 }) &&
        [["job", "HOME16", "5", "3"], ["bogus"], [], ["read", "x"]].every((a) => W.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainShortTallyMixed.mjs");
    ok("!! the command is this round's: every fly on both K sets, HOMEP draw 1 on K1's first 50 lives a second time with no tie, the set-off mixed round's file read, no score printed", /FP\.flyOne\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) &&
        /FP\.flyOne\("HOMEP", FP\.SEEDS\[0\], 1, A\.flightF\(allFiles\(\)\), FP\.K1\.slice\(0, FP\.RECHECK\), null\)/.test(c) && /FP\.fileOf\(fs\.readFileSync\(path\.join\(ENG, FP\.SOM\.RESULTS\)\)\)/.test(c) && /import \* as FP from "\.\/flyGainShortTallyMixed\.mjs"/.test(c) && /no score is printed/.test(c) && !/\bJ1\b/.test(c));
    const parts = src("tools/ship/flyGainShortTallyMixed-selfcheck.mjs").split("// ==" + "= THE VERDICT"), me = parts[0].replace(/\/\/.*$/gm, "");
    ok("!! BEFORE THE VERDICT THIS GATE FLIES NO LEN OR DIR LIFE OF THE ROUND'S (one real flyOne, over no lives: its tie), READS NO RECORD OF THIS ROUND'S, and starts no process", parts.length === 2 && (me.match(/W\.flyOne\("H16BYC"/g) || []).length === 1 && /W\.flyOne\("H16BYC", 7, 1, F, \[\]\)/.test(me) &&
        !/path\.join\(ENG, W\.RESULTS\)/.test(me) && !/import[^;]*child_process/.test(parts.join("")));
});
// === THE VERDICT (brain/FLY_GAIN_SHORT_TALLY_MIXED_WIP.md section 7): the only read of the round's records and the only LEN and DIR flight of its lives are below this line
console.log("\n5. THE VERDICT (the whole results file was committed at eb85f3f32 before it was read, and is read here from the file; one fly flown again on 10 lives, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, W.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = W.reading(lines, ALL, so);
    ok("!! the results file is the one the run wrote: 97 records, sha256 9f5daa34d9b464e5...", lines.length === 97 && createHash("sha256").update(bytes).digest("hex") === "9f5daa34d9b464e5bce6a78713e86e5a15a830611dec18db2eed5fd0888c5691");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once (the bootstrap's stream the same)", R.checks.length === 0 && J(W.readingLines(R).slice(1)) === J([
        "  Q1 LOW half, LEN less OWN on K1: mean +0.0198, sd 0.0832, t 5.82, p 9.483e-9 BETTER | 99% [+0.0112, +0.0287] BETTER: BETTER",
        "  Q1 LOW half, LEN less OWN on K2: mean +0.0148, sd 0.0816, t 4.43, p 1.118e-5 BETTER | 99% [+0.0063, +0.0235] BETTER: BETTER",
        "  Q2 LOW half, DIR less OWN on K1: mean +0.0372, sd 0.2145, t 4.25, p 2.451e-5 BETTER | 99% [+0.0150, +0.0598] BETTER: BETTER",
        "  Q2 LOW half, DIR less OWN on K2: mean +0.0381, sd 0.2059, t 4.53, p 7.076e-6 BETTER | 99% [+0.0169, +0.0601] BETTER: BETTER",
        "      described K1 LOW (600): gain over OWN BEFORE +0.0529, LEN +0.0198, DIR +0.0372; LEN + DIR +0.0570",
        "      described K1 HIGH (600): gain over OWN BEFORE -0.0824, LEN -0.0125, DIR -0.0768; LEN + DIR -0.0893",
        "      described K2 LOW (600): gain over OWN BEFORE +0.0485, LEN +0.0148, DIR +0.0381; LEN + DIR +0.0528",
        "      described K2 HIGH (600): gain over OWN BEFORE -0.0845, LEN -0.0145, DIR -0.0763; LEN + DIR -0.0908",
        "      described: the direction's share of the LOW half's gain, DIR / (LEN + DIR): K1 0.653, K2 0.721 -> SETTLES (within 0.15 is SETTLES; a description, not a word of the round)",
        "-> Q1: ON THE POORLY HOMED LIVES THE SHORTER TALLY ALONE FINDS HOME BETTER THAN THE FLY'S OWN",
        "-> Q2: ON THE POORLY HOMED LIVES THE CORRECTED DIRECTION ALONE FINDS HOME BETTER THAN THE FLY'S OWN"]));
    ok("!! *** Q1 BETTER AND Q2 BETTER ON BOTH SETS; THE DIRECTION'S SHARE 0.653 AND 0.721, SETTLES ***", R.q1 === 0 && R.q2 === 0 && R.Q1.every((q) => q.word === 0) && R.Q2.every((q) => q.word === 0) && R.settle === 0 && Math.abs(R.share[0] - 0.653) < 5e-4 && Math.abs(R.share[1] - 0.721) < 5e-4);
    ok("!! DESCRIBED: LEN + DIR is beyond BEFORE in size on all four halves: above it on the LOW halves by 0.004, below it on the HIGH halves by 0.006 to 0.007", R.per.every((p) => { const d = (h) => p.gain[h].LEN + p.gain[h].DIR - p.gain[h].BEFORE;
        return d("lo") > 0.004 && d("lo") < 0.0045 && d("hi") < -0.006 && d("hi") > -0.007; }));
    const rec = lines.find((r) => r.kind === "fly" && r.arm === "COURSE64" && r.s === 6 && r.set === 2), again = W.flyOne("COURSE64", 6, 2, F, W.K2.slice(0, 10), null);
    ok("!! FLOWN AGAIN AFTER THE READING: COURSE64 draw 6 on K2's first 10 lives gives its record's LEN and DIR homes to the bit", J(again.len) === J(rec.len.slice(0, 10)) && J(again.dir) === J(rec.dir.slice(0, 10)));
    const note = fs.readFileSync(path.join(ENG, "brain", "FLY_GAIN_SHORT_TALLY_MIXED_WIP.md"), "utf8").replace(/\s+/g, " "), res = note.slice(note.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries both words, the commit, the sha, the share, and every expectation against what came", /## 7\. The result/.test(note) && /eb85f3f32/.test(res) && /9f5daa34/.test(res) &&
        /\*\*Q1: ON THE POORLY HOMED LIVES THE SHORTER TALLY ALONE FINDS HOME BETTER THAN THE FLY'S OWN\.\*\*/.test(res) && /\*\*Q2: ON THE POORLY HOMED LIVES THE CORRECTED DIRECTION ALONE FINDS HOME BETTER THAN THE FLY'S OWN\.\*\*/.test(res) &&
        /so it \*\*SETTLES\*\*/.test(res) && /\*\*Against the expectations\.\*\* All four came/.test(res));
});
console.log(`\nflyGainShortTallyMixed-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
