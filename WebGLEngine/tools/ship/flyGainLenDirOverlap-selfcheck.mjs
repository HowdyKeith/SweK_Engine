// WebGLEngine/tools/ship/flyGainLenDirOverlap-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainLenDirOverlap-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- it flies one fly's tie lives and no life of K7 or K8, reads the set-off mixed and
// short-tally mixed rounds' committed files and no record of this round's)
//
// THE GATE OF THE LENGTH-AND-DIRECTION OVERLAP ROUND (registered in brain/FLY_GAIN_LEN_DIR_OVERLAP_WIP.md before tools/ship/flyGainLenDirOverlap.mjs and tools/ship/takeFlyGainLenDirOverlap.mjs
// existed): do LEN and DIR, each measured against OWN, add to more than BEFORE does, on all 1,200 lives of two fresh mixed sets.
//
//   1  THE ROUND'S NUMBERS      the fresh sets K7 and K8 (bases no other library uses), the seed, the words, the two committed files, the registration says the same
//   2  THE FLIGHT               four ways on the K sets; the tie on K7 alone; remade on K1 it flies the committed OWN, BEFORE, LEN and DIR homes to the bit
//   3  THE RECORDS              made here on the committed files: MORE, LESS and CANNOT; the sign flips on the HIGH half; a word needs both sets; broken sets refused
//   4  THE COMMAND              it is this round's; no flight of K7 or K8, no read of its records
// SABOTAGE LOG (2026-12-17, before any flight of K7 or K8; byte-safe runner, this gate alone): O1 the seed 1 | O2 K8 on K7's base 1 | O3 DIR flown as LEN 3 | O4 the tie unchecked against LEN 2 |
//   O5 no sign flip on the HIGH half 6 | O6 X without BEFORE 4 | O7 a tie LOW 1 | O8 one set decides 1 | O9 the cut at a quarter 4 | O10 weights unchecked 2 | O11 the recheck unchecked 1 | O12 K8 may
//   carry a tie 2 | O13 the short-tally mixed pin unchecked 1 | O14 homes above 1 allowed 2 | O15 the command's recheck on K8 1 | O16 the command on K7 only 1 | O17 a fly twice allowed 2. None went 0 red.
//   Building it: the reading-lines row first went red on the checks line, which names K1 because the tie is on K1; the row now looks for K1 and K2 on every line after it.
// VERDICT SABOTAGE LOG (2026-12-17, after the reading; byte-safe runner, this gate alone), rows red: V1 the sha off by a digit 1 | V2 the record count 96 1 | V3 a reading line changed 1 |
//   V4 the word read as LESS 1 | V5 replayed on K8's lives for every fly 1 | V6 one home of the results edited 2 | V7 the note says no restart 1 | V8 the note's expectation moved 1 |
//   V9 the row without the resume 1 | V10 a whole set flown after the marker 1. All 10 red.
"use strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./flyGainLenDirOverlap.mjs";
import * as SOM from "./flyGainSetOffMixed.mjs";
import * as STM from "./flyGainShortTallyMixed.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL);
const som = W.fileOf(fs.readFileSync(path.join(ENG, SOM.RESULTS))), stm = W.fileOf(fs.readFileSync(path.join(ENG, STM.RESULTS)));

console.log("flyGainLenDirOverlap-selfcheck -- LEN and DIR against BEFORE on all 1,200 lives of K7 and K8: the numbers, the flight, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! fresh sets: K7 = mixedLives(830000000, 1200), K8 = mixedLives(840000000, 1200), the 48 flies", J(W.K7) === J(mixedLives(830000000, 1200)) && J(W.K8) === J(mixedLives(840000000, 1200)) && W.N_LIVES === 1200 && W.ARMS.length * W.SEEDS.length === 48);
    const libs = fs.readdirSync(path.join(ENG, "tools", "ship")).filter((f) => f.endsWith(".mjs") && !f.startsWith("flyGainLenDirOverlap") && !f.startsWith("takeFlyGainLenDirOverlap") && f !== "nextRounds.mjs")
        .filter((f) => /\b8[34]0000000\b/.test(src(path.join("tools", "ship", f))));
    ok("!! no other library uses either base (the lives are fresh)", libs.length === 0, libs.join(", "));
    ok("!! the seed 20261217, the tie 3 lives, the recheck 50, the results file, the four ways in order", W.SEED === 20261217 && W.TIE === 3 && W.RECHECK === 50 && W.RESULTS === "brain/flyGainLenDirOverlapRound.jsonl" && J(W.WAYS) === J(["OWN", "BEFORE", "LEN", "DIR"]));
    ok("!! the words: MORE, LESS, CANNOT", J(W.WORDS) === J(["THE TWO PARTS OF THE CORRECTION ADD TO MORE THAN THE WHOLE", "THE TWO PARTS OF THE CORRECTION ADD TO LESS THAN THE WHOLE", "THE TWO PARTS OF THE CORRECTION CANNOT BE TOLD APART FROM THE WHOLE"]));
    ok("!! the two committed files the tie is held to: the set-off mixed round's (97 records) and the short-tally mixed round's (97 records)", som.sha256 === W.SOM_SHA256 && W.SOM_SHA256 === STM.SOM_SHA256 && stm.sha256 === W.STM_SHA256 && som.lines.length === 97 && stm.lines.length === 97, stm.sha256.slice(0, 16));
    const note = src("brain/FLY_GAIN_LEN_DIR_OVERLAP_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the lives, the seed, the expectation", /mixedLives\(830000000, 1200\)/.test(note) && /mixedLives\(840000000, 1200\)/.test(note) && /20261217/.test(note) && /CANNOT[^.]*55/.test(note) && /MORE[^.]*43/.test(note) && /LESS[^.]*2\b/.test(note));
});

console.log("\n2. THE FLIGHT (COURSE64 draw 4, K1's first 3 lives as the tie)");
section(() => {
    ok("!! a set other than 7 or 8 is refused (K1 is the tie's, not the round's)", [1, 2, 9].every((k) => { try { W.flyOne("HOMEP", 1, k, F, []); return false; } catch { return true; } }));
    const t = W.flyOne("COURSE64", 4, 7, F, []), so = som.lines.find((x) => x.kind === "fly" && x.arm === "COURSE64" && x.s === 4 && x.set === 1), st = stm.lines.find((x) => x.kind === "fly" && x.arm === "COURSE64" && x.s === 4 && x.set === 1);
    ok("!! THE TIE ON K7: K1's first 3 lives flown four ways give the committed OWN and BEFORE (set-off mixed) and LEN and DIR (short-tally mixed) homes to the bit", J(t.tie.own) === J(so.own.slice(0, 3)) && J(t.tie.before) === J(so.before.slice(0, 3)) && J(t.tie.len) === J(st.len.slice(0, 3)) && J(t.tie.dir) === J(st.dir.slice(0, 3)), J(t.tie.dir));
    ok("!! the four ways differ on the tie (they are four flights, not one copied)", new Set(["own", "before", "len", "dir"].map((k) => J(t.tie[k]))).size === 4);
    const e8 = W.flyOne("COURSE64", 4, 8, F, []);
    ok("!! no tie on K8; every way is flown on the lives given", e8.tie === undefined && ["own", "before", "len", "dir"].every((k) => J(e8[k]) === "[]") && e8.set === 8 && e8.weightsHash === N.committedOf("COURSE64", 4, F).weightsHash);
});

console.log("\n3. THE RECORDS (made here, on the committed files)");
const wob = (o, x, q) => Math.min(1, Math.max(0, o + x + (o > 0.06 && o < 0.94 ? 0.002 * Math.sin(q) : 0)));
function planted(f) {
    const out = [];
    for (const k of [7, 8]) for (const arm of W.ARMS) for (const s of W.SEEDS) {
        const c = N.committedOf(arm, s, F), base = som.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s && x.set === k - 6).own;
        const r = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash, own: base.slice() };
        for (const key of ["before", "len", "dir"]) r[key] = base.map((o, l) => wob(o, f(k, l, key), l * 7 + s + key.length));
        if (k === 7) { const so = som.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s && x.set === 1), st = stm.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s && x.set === 1);
            r.tie = { own: so.own.slice(0, 3), before: so.before.slice(0, 3), len: st.len.slice(0, 3), dir: st.dir.slice(0, 3) }; }
        out.push(r);
    }
    const first = out.find((r) => r.arm === "HOMEP" && r.s === W.SEEDS[0] && r.set === 7);
    out.push({ kind: "recheck", arm: "HOMEP", s: W.SEEDS[0], set: 7, own: first.own.slice(0, 50), before: first.before.slice(0, 50), len: first.len.slice(0, 50), dir: first.dir.slice(0, 50) });
    return out;
}
section(() => {
    const means = [7, 8].map((k) => { const u = som.lines.filter((r) => r.kind === "fly" && r.set === k - 6); return Array.from({ length: 1200 }, (_, l) => u.reduce((a, r) => a + r.own[l], 0) / u.length); });
    const cut = means.map((v) => [...v].sort((a, b) => a - b)[600]), low = (k, l) => means[k - 7][l] < cut[k - 7];
    // X = LEN + DIR - BEFORE - OWN; with BEFORE + b, LEN + l, DIR + d over OWN, X = l + d - b
    const more = (k, l, w) => (w === "len" || w === "dir" ? (low(k, l) ? 0.03 : 0) : (low(k, l) ? 0.04 : 0.02));     // LOW: X = +0.02; HIGH: X = -0.02 -> S = +0.02 everywhere
    const less = (k, l, w) => (w === "before" ? (low(k, l) ? 0.08 : 0) : (low(k, l) ? 0.03 : 0.01));                 // LOW: X = -0.02; HIGH: X = +0.02 -> S = -0.02
    const flat = (k, l, w) => (w === "before" ? 0.04 : 0.03);                                                     // X = +0.02 on every life: S cancels between the halves
    const split = (k, l, w) => (k === 7 ? more(k, l, w) : less(k, l, w));
    const R = { more: W.reading(planted(more), ALL, som, stm), less: W.reading(planted(less), ALL, som, stm), zero: W.reading(planted(() => 0), ALL, som, stm), flat: W.reading(planted(flat), ALL, som, stm), split: W.reading(planted(split), ALL, som, stm) };
    ok("!! the planted good sets pass every check", Object.values(R).every((x) => x.checks.length === 0), J(R.more.checks.slice(0, 2)));
    ok("!! MORE where the parts add to more than the whole on the LOW half and less on the HIGH (S above 0 on both sets)", R.more.word === 0 && R.more.Q.every((q) => q.word === 0 && Math.abs(q.mean - 0.02) < 0.002), J(R.more.Q.map((q) => q.mean)));
    ok("!! LESS the other way round", R.less.word === 1 && R.less.Q.every((q) => q.word === 1 && Math.abs(q.mean + 0.02) < 0.002), J(R.less.Q.map((q) => q.mean)));
    ok("!! CANNOT where nothing moves", R.zero.word === 2);
    ok("!! THE SIGN FLIPS ON THE HIGH HALF: an overlap of +0.02 on every life is CANNOT (S is X on LOW and -X on HIGH, and the halves are 600 each)", R.flat.word === 2 && R.flat.Q.every((q) => Math.abs(q.mean) < 0.001) && R.flat.per.every((p) => Math.abs(p.lo.X - 0.02) < 0.001 && Math.abs(p.hi.X - 0.02) < 0.001));
    ok("!! a word needs both sets: MORE on K7 and LESS on K8 is CANNOT", R.split.Q[0].word === 0 && R.split.Q[1].word === 1 && R.split.word === 2);
    ok("!! the halves: the cut is the median of each set's OWN life means, a tie HIGH, 600 and 600", R.more.per.every((p, i) => p.cut === cut[i] && p.lo.n === means[i].filter((x) => x < cut[i]).length && p.lo.n + p.hi.n === 1200));
    ok("!! signedOf: X on a LOW life, -X on a HIGH", J(W.signedOf([0.1, 0.2, -0.3], [true, false, false])) === J([0.1, -0.2, 0.3]));
    const R2 = W.reading(planted(more), ALL, som, stm);
    ok("!! the bootstrap's stream is seeded: the same records read twice give the same interval", R2.Q.every((q, i) => q.lo === R.more.Q[i].lo && q.hi === R.more.Q[i].hi));
    const good = planted(() => 0), at = (arm, s, k, f) => good.map((r) => (r.kind === "fly" && r.arm === arm && r.s === s && r.set === k ? f(r) : r));
    const broke = [["a fly missing", good.filter((r) => !(r.arm === "HOME16" && r.s === 5 && r.set === 8))], ["a fly twice", [...good, good[3]]], ["another fly's weights", at("HOMEP", 2, 7, (r) => ({ ...r, weightsHash: "x" }))],
        ["a life missing on DIR", at("COURSE64", 3, 7, (r) => ({ ...r, dir: r.dir.slice(1) }))], ["only 600 lives of OWN", at("COURSE64", 4, 8, (r) => ({ ...r, own: r.own.slice(0, 600) }))], ["a home above 1", at("H16BYC", 2, 8, (r) => ({ ...r, len: [1.5, ...r.len.slice(1)] }))],
        ["a home that is not a number", at("H16BYC", 3, 8, (r) => ({ ...r, before: [NaN, ...r.before.slice(1)] }))],
        ["the tie's OWN another flight", at("HOMEP", 3, 7, (r) => ({ ...r, tie: { ...r.tie, own: [0.5, 0.5, 0.5] } }))], ["the tie's LEN another flight", at("HOMEP", 4, 7, (r) => ({ ...r, tie: { ...r.tie, len: r.tie.before } }))],
        ["the tie's DIR another flight", at("HOMEP", 5, 7, (r) => ({ ...r, tie: { ...r.tie, dir: r.tie.len } }))], ["no tie on K7", at("HOMEP", 6, 7, (r) => { const { tie, ...x } = r; return x; })],
        ["a tie on K8", at("HOMEP", 3, 8, (r) => ({ ...r, tie: { own: [], before: [], len: [], dir: [] } }))], ["a fly on a set not registered", [...good, { ...good[0], set: 1 }]],
        ["the recheck another", good.map((r) => (r.kind === "recheck" ? { ...r, dir: [0, ...r.dir.slice(1)] } : r))], ["no recheck", good.filter((r) => r.kind !== "recheck")], ["a record of no kind", [...good, { kind: "x" }]]];
    const bad = broke.filter(([, L]) => W.checkRecords(L, ALL, som, stm).length === 0).map(([n]) => n);
    ok("!! checkRecords, called directly: nothing on the planted good set, and something on every broken one", W.checkRecords(good, ALL, som, stm).length === 0 && bad.length === 0, bad.join("; ") || "all " + broke.length + " broken sets refused");
    ok("!! each broken set is refused by the reading, and nothing is weighed", broke.every(([, L]) => { const x = W.reading(L, ALL, som, stm); return x.checks.length > 0 && x.Q === null; }));
    ok("!! another set-off mixed file or another short-tally mixed file is refused before anything", W.reading(good, ALL, { ...som, sha256: "0" }, stm).checks.length === 1 && W.reading(good, ALL, som, { ...stm, sha256: "0" }).checks.length === 1);
    const L = W.readingLines(R.more);
    ok("readingLines prints the checks, Q on each set, the four halves described, the cuts and the word, the sets named K7 and K8 (K1 only in the checks line, the tie's)", L.length === 9 && L.at(-1) === `-> Q: ${W.WORDS[0]}` && / on K7 /.test(L[1]) && / on K8 /.test(L[2]) && /described K8 HIGH/.test(L[6]) && /the cuts/.test(L[7]) && !L.slice(1).some((l) => /\bK[12]\b/.test(l)));
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S K (K 7 or 8), recheck -- and others are not words", J(W.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(W.parseArgs(["run", "--jobs", "3"])) === J({ cmd: "run", jobs: 3 }) &&
        J(W.parseArgs(["job", "HOME16", "5", "8"])) === J({ cmd: "job", arm: "HOME16", s: 5, k: 8 }) && [["job", "HOME16", "5", "1"], ["job", "HOME16", "5", "9"], ["job", "X", "5", "7"], ["bogus"], [], ["read", "x"], ["run", "--jobs", "0"]].every((a) => W.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainLenDirOverlap.mjs");
    ok("!! the command is this round's: every fly on K7 and K8, HOMEP draw 1 on K7's first 50 lives a second time with no tie, both committed files read, no score printed", /import \* as FP from "\.\/flyGainLenDirOverlap\.mjs"/.test(c) &&
        /FP\.flyOne\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) && /FP\.flyOne\("HOMEP", FP\.SEEDS\[0\], 7, A\.flightF\(allFiles\(\)\), FP\.K7\.slice\(0, FP\.RECHECK\), null\)/.test(c) && /for \(const k of \[7, 8\]\)/.test(c) &&
        /FP\.fileOf\(fs\.readFileSync\(path\.join\(ENG, SOM\.RESULTS\)\)\), FP\.fileOf\(fs\.readFileSync\(path\.join\(ENG, STM\.RESULTS\)\)\)/.test(c) && /no score is printed/.test(c) && !/FP\.K[12]\b/.test(c));
    const parts = src("tools/ship/flyGainLenDirOverlap-selfcheck.mjs").split("// ==" + "= THE VERDICT"), me = parts[0].replace(/\/\/.*$/gm, "");
    ok("!! BEFORE THE VERDICT THIS GATE FLIES NO LIFE OF K7 OR K8 (two real flyOne calls, over no lives), READS NO RECORD OF THIS ROUND'S, and starts no process", (me.match(/W\.flyOne\("COURSE64"/g) || []).length === 2 && /W\.flyOne\("COURSE64", 4, 7, F, \[\]\)/.test(me) && /W\.flyOne\("COURSE64", 4, 8, F, \[\]\)/.test(me) &&
        !/W\.K[78]\.slice/.test(me) && !/path\.join\(ENG, W\.RESULTS\)/.test(me) && !/import[^;]*child_process/.test(parts.join("")));
});
// === THE VERDICT (brain/FLY_GAIN_LEN_DIR_OVERLAP_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at 8a5b61093 before it was read, and is read here from the file; three flies flown again on three lives)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, W.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = W.reading(lines, ALL, som, stm);
    ok("!! the results file is the one the run wrote: 97 records (96 flies, the recheck), sha256 8634c931049f...", lines.length === 97 && createHash("sha256").update(bytes).digest("hex") === "8634c931049f8d22da12ae1eb3754c5f6b6af43d0bfb4a035d73b752a4431fb0");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(W.readingLines(R)) === J([
        "the checks hold: both committed files as committed; 48 flies on both sets once each, their committed weights, a home for every one of the 1,200 lives all four ways; the tie lives the committed OWN, BEFORE, LEN and DIR homes on K1 to the bit; HOMEP draw 1 the same twice",
        "  Q signed overlap on K7 (1,200 lives): mean +0.0069, sd 0.0675, t 3.56, p 3.895e-4 ABOVE | 99% [+0.0019, +0.0120] ABOVE: ABOVE",
        "  Q signed overlap on K8 (1,200 lives): mean +0.0053, sd 0.0685, t 2.67, p 7.637e-3 ABOVE | 99% [+0.0003, +0.0104] ABOVE: ABOVE",
        "      described K7 LOW (600): gain over OWN BEFORE +0.0488, LEN +0.0174, DIR +0.0347; LEN + DIR +0.0521; X +0.0033",
        "      described K7 HIGH (600): gain over OWN BEFORE -0.0868, LEN -0.0167, DIR -0.0806; LEN + DIR -0.0973; X -0.0105",
        "      described K8 LOW (600): gain over OWN BEFORE +0.0588, LEN +0.0133, DIR +0.0484; LEN + DIR +0.0617; X +0.0028",
        "      described K8 HIGH (600): gain over OWN BEFORE -0.0841, LEN -0.0194, DIR -0.0725; LEN + DIR -0.0919; X -0.0077",
        "      described: the cuts (median OWN life mean) K7 0.6626, K8 0.6616",
        "-> Q: THE TWO PARTS OF THE CORRECTION ADD TO MORE THAN THE WHOLE"
    ]), J(W.readingLines(R).slice(1, 3)));
    ok("!! *** Q: THE TWO PARTS OF THE CORRECTION ADD TO MORE THAN THE WHOLE, both sets above by both the t test and the bootstrap ***", R.word === 0 && W.WORDS[R.word] === W.WORDS[0] && R.Q.every((q) => q.wt === 0 && q.wb === 0 && q.word === 0) && R.Q[0].lo > 0 && R.Q[1].lo > 0);
    const fl = lines.filter((r) => r.kind === "fly"), flown = [], diff = [];
    for (const i of [0, 48, 95]) { const r = fl[i], again = W.flyOne(r.arm, r.s, r.set, F, W.SETS[r.set].slice(0, 3), null); flown.push(`${r.arm} ${r.s} K${r.set}`); if (W.KEYS.some((k) => J(again[k]) !== J(r[k].slice(0, 3))) || again.weightsHash !== r.weightsHash) diff.push(i); }
    ok("!! FLOWN AGAIN AFTER THE READING (chosen by place in the file, not by score: the first, 49th and last fly records): each one's first three lives give their four homes again to the bit", J(flown) === J(["HOMEP 2 K7", "H16BYC 12 K7", "H16BYC 12 K8"]) && diff.length === 0, J({ flown, diff }));
    const note = src("brain/FLY_GAIN_LEN_DIR_OVERLAP_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries the word, the commit, the stop and resume said plainly, the after-seeing part, the expectation against what came",
        /## 7\. The result/.test(note) && res.includes(`\`${W.WORDS[0]}\``) && /results 8a5b61093/.test(res) && /\*\*The run, said plainly: it was stopped once and resumed\.\*\*/.test(res) && /the resumed run did the other 82 in 231\.7 minutes/.test(res) &&
        /Two job processes of the stopped run outlived it/.test(res) && /\*\*Not tested, after seeing the reading\.\*\*/.test(res) && /in the 43 I gave MORE; I had given CANNOT 55/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "fly-gain-len-dir-overlap"')[1].split("},")[0];
    ok("the backlog row is DONE, names section 7, the word and the resume", /blocker: "DONE -- read 2026-12-17 \(brain\/FLY_GAIN_LEN_DIR_OVERLAP_WIP\.md section 7, results 8a5b61093\): THE TWO PARTS OF THE CORRECTION ADD TO MORE THAN THE WHOLE \(signed overlap K7 \+0\.0069, t 3\.56; K8 \+0\.0053, t 2\.67/.test(row) &&
        /the run was stopped once at 15 of 97 jobs and resumed/.test(row) && /was TAKEN 2026-12-17/.test(row));
    const post = src("tools/ship/flyGainLenDirOverlap-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate flies only three lives of three flies and starts no process", (post.match(/W\.flyOne\(/g) || []).length === 1 && /\.slice\(0, 3\), null\)/.test(post) && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});
console.log(`\nflyGainLenDirOverlap-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
