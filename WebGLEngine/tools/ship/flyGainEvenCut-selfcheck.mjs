// WebGLEngine/tools/ship/flyGainEvenCut-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainEvenCut-selfcheck.mjs      (about a minute and a half; IT NEVER RUNS THE ROUND -- it flies one fly's tie lives and, for the verdict, three lives of three committed flies; before the
// verdict it reads the set-off mixed, short-tally mixed and overlap rounds' committed files and no record of this round's)
//
// THE GATE OF THE EVEN-CUT ROUND (registered in brain/FLY_GAIN_EVEN_CUT_WIP.md before tools/ship/flyGainEvenCut.mjs and tools/ship/takeFlyGainEvenCut.mjs existed): the overlap and the gain read again on
// fresh lives cut on the mean of the ways compared, beside the overlap round's own cut on OWN.
//
//   1  THE ROUND'S NUMBERS      the fresh sets K9 and K10 (bases no other library uses), the seed, the words, the committed files, the registration says the same
//   2  THE FLIGHT               four ways on the K sets; the tie on K9 alone; remade on K1 it flies the committed OWN, BEFORE, LEN and DIR homes to the bit
//   3  THE CUT                  a tie HIGH; the scores; the registration's table over again from the overlap round's committed lives; AND THE TRAP: four ways that differ by chance alone
//   4  THE RECORDS              made here on the committed files: each question MORE, LESS and CANNOT; a word needs both sets; broken sets refused
//   5  THE COMMAND              it is this round's; no flight of K9 or K10, no read of its records
//   6  THE VERDICT              the committed records, their words, the note's result, its table of the earlier rounds and what was added to their fifteen notes, the backlog rows
// SABOTAGE LOG (2026-12-23, before any life of K9 or K10 was flown; each in a private copy of the tree, this gate alone; rows red): K1 the overlap round's seed 1 | K2 K10 on K9's base 1 | K3 DIR flown as
//   LEN 1 | K4 the tie flown one way 2 | K5 a tie LOW 2 | K6 no sign flip 10 | K7 ALL4 without OWN 3 | K8 PAIR is OWN alone 3 | K9 Q1 cut on OWN 2 | K10 Q2 cut on OWN 2 | K11 Q3 cut evenly 2 | K12 X without
//   BEFORE 1 (it threw) | K13 one set decides 1 | K14 the questions' streams out of order 4 | K15 weights unchecked 2 | K16 homes above 1 allowed 2 | K17 the tie unchecked against DIR 2 | K18 K10 may carry a
//   tie 2 | K19 the recheck unchecked 2 | K20 the short-tally pin unchecked 1 | K21 a fly twice allowed 2 | K22 the command's recheck on K10 1 | K23 the command flies one set 1 | K24 the note's table edited 1 |
//   K25 the note's gain edited 1 | K26 a described cut on the wrong way 1 | K27 an expectation moved 1.
//   ONE WENT 0 RED AT FIRST: K3. Only the tie was flown and compared, and the lives of a set are flown on another line, so the whole of DIR could have been LEN again. Three more of K1's lives are now flown as
//   a set's lives are, and must give the committed homes.
// SABOTAGE LOG OF THE VERDICT (2026-12-23, section 6; the same way): V1 a record's first home changed 5 | V2 Q1's word made MORE in the note 1 | V3 a number of the result's table moved 1 | V4 an
//   expectation turned 1 | V5 my own stop unsaid 1 | V6 the earlier rounds' table moved 1 | V7 it a set short 1 | V8 what is left open moved 1 | V9 the overlap note without its withdrawal 1 | V10 the ceiling
//   note's sign turned 1 | V11 the short-tally mixed note's sign turned 1 | V12 the way-home note moved 1 | V13 the homed-cost note moved 1 | V14 the gated note moved 1 | V15 the oracle note's halves swapped 1 |
//   V16 the row back to TAKEN 1 | V17 the overlap row's withdrawal gone 1 | V18 the library's even cut made the cut on OWN 11 | V19 the gate cutting the earlier homes on OWN twice 4 | V20 the flight after the
//   reading on the other set's lives 1. V1 did not run at first (its target stood twice in the file, in the fly's record and its recheck) and was aimed again. Before the sabotages the row on the fifteen notes
//   had found five of my own numbers rounded twice, each off by 0.001; they are the records' now.
//   2026-12-24, the fresh-sets row widened to name BASES: V21 a base moved by one 2.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as W from "./flyGainEvenCut.mjs";
import * as LD from "./flyGainLenDirOverlap.mjs";
import * as SOM from "./flyGainSetOffMixed.mjs";
import * as STM from "./flyGainShortTallyMixed.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL);
const fileAt = (p) => W.fileOf(fs.readFileSync(path.join(ENG, p))), som = fileAt(SOM.RESULTS), stm = fileAt(STM.RESULTS), old = fileAt(LD.RESULTS);

console.log("flyGainEvenCut-selfcheck -- the overlap and the gain on 1,200 lives of K9 and K10 cut evenly, and cut on OWN again: the numbers, the flight, the cut, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! fresh sets: K9 = mixedLives(850000000, 1200), K10 = mixedLives(860000000, 1200), the 48 flies", J(W.BASES) === J({ 9: 850000000, 10: 860000000 }) && J(W.K9) === J(mixedLives(850000000, 1200)) && J(W.K10) === J(mixedLives(860000000, 1200)) && J(W.SETS[9]) === J(W.K9) && J(W.SETS[10]) === J(W.K10) && W.N_LIVES === 1200 && W.ARMS.length * W.SEEDS.length === 48);
    const libs = fs.readdirSync(path.join(ENG, "tools", "ship")).filter((f) => f.endsWith(".mjs") && !f.startsWith("flyGainEvenCut") && !f.startsWith("takeFlyGainEvenCut") && f !== "nextRounds.mjs").filter((f) => /\b8[56]0000000\b/.test(src(path.join("tools", "ship", f))));
    ok("!! no other library uses either base (the lives are fresh)", libs.length === 0, libs.join(", "));
    ok("!! the seed 20261223, the tie 3 lives, the recheck 50, the results file, the four ways in order", W.SEED === 20261223 && W.TIE === 3 && W.RECHECK === 50 && W.RESULTS === "brain/flyGainEvenCutRound.jsonl" && J(W.WAYS) === J(["OWN", "BEFORE", "LEN", "DIR"]) && J(W.KEYS) === J(["own", "before", "len", "dir"]));
    ok("!! the words of the three questions: above, below, cannot", J(W.WORDS) === J({
        Q1: ["CUT EVENLY, THE TWO PARTS OF THE CORRECTION ADD TO MORE THAN THE WHOLE", "CUT EVENLY, THE TWO PARTS OF THE CORRECTION ADD TO LESS THAN THE WHOLE", "CUT EVENLY, THE TWO PARTS OF THE CORRECTION CANNOT BE TOLD APART FROM THE WHOLE"],
        Q2: ["CUT EVENLY, THE CORRECTION HELPS THE POORLY HOMED LIVES MORE THAN THE WELL HOMED", "CUT EVENLY, THE CORRECTION HELPS THE POORLY HOMED LIVES LESS THAN THE WELL HOMED", "CUT EVENLY, THE CORRECTION CANNOT BE TOLD TO HELP EITHER HALF MORE"],
        Q3: ["CUT ON THE FLY'S OWN HOMES, THE OVERLAP COMES AGAIN", "CUT ON THE FLY'S OWN HOMES, THE OVERLAP COMES THE OTHER WAY ROUND", "CUT ON THE FLY'S OWN HOMES, THE OVERLAP CANNOT BE TOLD"] }));
    ok("!! the two committed files the tie is held to: the set-off mixed round's and the short-tally mixed round's (97 records each)", som.sha256 === W.SOM_SHA256 && stm.sha256 === W.STM_SHA256 && W.SOM_SHA256 === LD.SOM_SHA256 && W.STM_SHA256 === LD.STM_SHA256 && som.lines.length === 97 && stm.lines.length === 97);
    const note = src("brain/FLY_GAIN_EVEN_CUT_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the lives, the seed and its order, the cuts, the expectations", /K9 = mixedLives\(850000000, 1200\)/.test(note) && /K10 = mixedLives\(860000000, 1200\)/.test(note) && /mulberry32 seed 20261223\*\*, one stream in the order Q1 K9, Q1 K10, Q2 K9, Q2 K10, Q3 K9, Q3 K10/.test(note) &&
        /the lives cut on the mean of their four homes/.test(note) && /the lives cut on the mean of OWN and BEFORE/.test(note) && /\* Q1 CANNOT 93, MORE 4, LESS 3\. Q2 CANNOT 88, MORE 6, LESS 6\. Q3 ABOVE \(comes again\) 62, CANNOT 37, BELOW 1/.test(note));
});

console.log("\n2. THE FLIGHT (COURSE64 draw 4, K1's first 3 lives as the tie)");
section(() => {
    ok("!! a set other than 9 or 10 is refused", [1, 7, 8, 11].every((k) => { try { W.flyOne("HOMEP", 1, k, F, []); return false; } catch { return true; } }));
    const t = W.flyOne("COURSE64", 4, 9, F, []), of = (file) => file.lines.find((x) => x.kind === "fly" && x.arm === "COURSE64" && x.s === 4 && x.set === 1), so = of(som), st = of(stm);
    ok("!! THE TIE ON K9: K1's first 3 lives flown four ways give the committed OWN and BEFORE (set-off mixed) and LEN and DIR (short-tally mixed) homes to the bit", J(t.tie.own) === J(so.own.slice(0, 3)) && J(t.tie.before) === J(so.before.slice(0, 3)) && J(t.tie.len) === J(st.len.slice(0, 3)) && J(t.tie.dir) === J(st.dir.slice(0, 3)), J(t.tie.dir));
    ok("!! the four ways differ on the tie (they are four flights, not one copied)", new Set(W.KEYS.map((k) => J(t.tie[k]))).size === 4);
    const v = W.flyOne("COURSE64", 4, 10, F, SOM.K1.slice(3, 6), null);
    ok("!! and so do the lives themselves: K1's next 3 lives, flown as a set's lives are, give the committed homes each way to the bit", J(v.own) === J(so.own.slice(3, 6)) && J(v.before) === J(so.before.slice(3, 6)) && J(v.len) === J(st.len.slice(3, 6)) && J(v.dir) === J(st.dir.slice(3, 6)) && v.tie === undefined, J(v.dir));
    const e = W.flyOne("COURSE64", 4, 10, F, []);
    ok("!! no tie on K10; every way is flown on the lives given", e.tie === undefined && W.KEYS.every((k) => J(e[k]) === "[]") && e.set === 10 && e.weightsHash === N.committedOf("COURSE64", 4, F).weightsHash);
});

console.log("\n3. THE CUT");
/** The life means of a set's 48 flies, each way, from a committed file. */
const lifeMeans = (lines, k) => { const u = lines.filter((r) => r.kind === "fly" && r.set === k); return Object.fromEntries(W.KEYS.map((key) => [key, Array.from({ length: 1200 }, (_, l) => meanOf(u.map((r) => r[key][l])))])); };
const overlap = (w) => w.own.map((o, l) => w.len[l] + w.dir[l] - w.before[l] - o), signedMean = (v, score) => M.tTest(W.signedBy(v, W.cutOn(score)));
section(() => {
    ok("!! a life is LOW under the upper middle score, a tie HIGH; a value on a LOW life, minus it on a HIGH", J(W.cutOn([0.4, 0.1, 0.3, 0.2])) === J([false, true, false, true]) && J(W.cutOn([0.5, 0.2, 0.2, 0.2])) === J([false, false, false, false]) && J(W.signedBy([0.1, 0.2, -0.3], [true, false, false])) === J([0.1, -0.2, 0.3]));
    const one = { own: [0.1, 0.2], before: [0.3, 0.6], len: [0.5, 0.4], dir: [0.7, 0.8] }, s = W.scoresOf(one), near = (a, b) => a.every((x, i) => Math.abs(x - b[i]) < 1e-12);
    ok("!! the scores: ALL4 the mean of the four ways, PAIR the mean of OWN and BEFORE, and each way alone", near(s.ALL4, [0.4, 0.5]) && near(s.PAIR, [0.2, 0.4]) && J([s.OWN, s.BEFORE, s.LEN, s.DIR]) === J([one.own, one.before, one.len, one.dir]));
    const T = [7, 8].map((k) => { const w = lifeMeans(old.lines, k), X = overlap(w), c = W.scoresOf(w); return ["OWN", "BEFORE", "LEN", "DIR", "ALL4"].map((n) => { const t = signedMean(X, c[n]); return `${t.mean >= 0 ? "+" : ""}${t.mean.toFixed(4)} (${t.t.toFixed(2)})`; }); });
    const note = src("brain/FLY_GAIN_EVEN_CUT_WIP.md"), rows = ["| OWN, as the round did |", "| BEFORE |", "| LEN |", "| DIR |", "| **the mean of all four** |"];
    ok("!! THE REGISTRATION'S TABLE IS WHAT THE OVERLAP ROUND'S COMMITTED LIVES GIVE: the overlap is there when they are cut on OWN, gone when they are cut evenly, and turned round when they are cut on DIR", old.lines.length === 97 && rows.every((r, i) => note.replace(/\*\*(?=[+-])|(?<=\))\*\*/g, "").includes(`${r} ${T[0][i]} | ${T[1][i]} |`)), J(T));
    const G = [7, 8].map((k) => { const w = lifeMeans(old.lines, k), g = w.before.map((b, l) => b - w.own[l]), c = W.scoresOf(w), h = (n, want) => { const lo = W.cutOn(c[n]); return meanOf(g.filter((_, l) => lo[l] === want)); }; return ["OWN", "BEFORE", "PAIR"].map((n) => [h(n, true), h(n, false)]); });
    ok("!! ... and so is what it says of the gain: LOW helped and HIGH harmed when cut on OWN, the other way round when cut on BEFORE, neither helped when cut on their mean", G.every(([o, b, p]) => o[0] > 0.04 && o[1] < -0.08 && b[0] < -0.07 && b[1] > 0.04 && p[0] < 0 && p[1] < 0) &&
        /cut on OWN, LOW \+0\.049 and HIGH -0\.087; cut on BEFORE, LOW -0\.083 and HIGH \+0\.045; cut on the mean of the two, LOW -0\.023 and HIGH -0\.015/.test(note.replace(/\s+/g, " ")) && J(G[0].flat().map((x) => x.toFixed(3))) === J(["0.049", "-0.087", "-0.083", "0.045", "-0.023", "-0.015"]), J(G[0].map((x) => x.map((y) => +y.toFixed(4)))));
    // the trap, planted: a life has a true home, and each way sees it with chance of its own; nothing overlaps and no way is better on any life
    const r = M.mulberry32(77), gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r()), truth = Array.from({ length: 1200 }, () => 0.2 + 0.6 * r()), way = () => truth.map((t) => t + 0.12 * gauss()), w = { own: way(), before: way(), len: way(), dir: way() };
    const X = overlap(w), g = w.before.map((b, l) => b - w.own[l]), c = W.scoresOf(w), t = { xo: signedMean(X, c.OWN), xe: signedMean(X, c.ALL4), xd: signedMean(X, c.DIR), go: signedMean(g, c.OWN), gb: signedMean(g, c.BEFORE), ge: signedMean(g, c.PAIR) };
    ok("!! *** THE TRAP: FOUR WAYS THAT DIFFER BY CHANCE ALONE. Cut on OWN they show an overlap and a gain on the poorly homed lives; cut on DIR or BEFORE, each the other way round; cut evenly, neither ***", t.xo.t > 4 && t.go.t > 4 && t.xd.t < -4 && t.gb.t < -4 && Math.abs(t.xe.t) < 2.58 && Math.abs(t.ge.t) < 2.58, J(Object.fromEntries(Object.entries(t).map(([k, v]) => [k, +v.t.toFixed(1)]))));
    // and the even cut still sees a real one: parts that add to more than the whole on the truly poor lives, a gain on them
    const poor = truth.map((x) => x < 0.5), real = { ...w, len: w.len.map((v, l) => v + (poor[l] ? 0.04 : -0.04)), before: w.before.map((v, l) => v + (poor[l] ? 0.05 : -0.05)) }, c2 = W.scoresOf(real);
    ok("!! ... and it is not blind: a real gain on the truly poorly homed lives is told by the even cut", signedMean(real.before.map((b, l) => b - real.own[l]), c2.PAIR).t > 4, signedMean(real.before.map((b, l) => b - real.own[l]), c2.PAIR).t.toFixed(1));
});

console.log("\n4. THE RECORDS (made here, on the committed files)");
/** Good records: every way a fly's committed OWN home on K1 or K2 moved by f(set, life, way), held to [0, 1] by a squeeze that keeps the order of lives. */
const squeeze = (o) => 0.2 + 0.6 * o;
function planted(f) {
    const out = [];
    for (const k of W.NAMES) for (const arm of W.ARMS) for (const s of W.SEEDS) {
        const c = N.committedOf(arm, s, F), of = (file, set) => file.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s && x.set === set), base = of(som, k - 8).own, r = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash };
        for (const key of W.KEYS) r[key] = base.map((o, l) => squeeze(o) + f(k, l, key) + 0.002 * Math.sin(l * 7 + s + key.length * 3));
        if (k === 9) { const so = of(som, 1), st = of(stm, 1); r.tie = { own: so.own.slice(0, 3), before: so.before.slice(0, 3), len: st.len.slice(0, 3), dir: st.dir.slice(0, 3) }; }
        out.push(r);
    }
    const first = out.find((r) => r.arm === "HOMEP" && r.s === W.SEEDS[0] && r.set === 9);
    out.push({ kind: "recheck", arm: "HOMEP", s: W.SEEDS[0], set: 9, ...Object.fromEntries(W.KEYS.map((key) => [key, first[key].slice(0, 50)])) });
    return out;
}
section(() => {
    const own = [1, 2].map((k) => { const u = som.lines.filter((r) => r.kind === "fly" && r.set === k); return Array.from({ length: 1200 }, (_, l) => meanOf(u.map((r) => r.own[l]))); }), lo = own.map((v) => W.cutOn(v)), low = (k, l) => lo[k - 9][l], rd = (f) => W.reading(planted(f), ALL, som, stm);
    const sgn = (k, l) => (low(k, l) ? 1 : -1), more = (k, l, w) => (w === "own" ? 0 : w === "before" ? 0.03 : 0.025) * sgn(k, l), less = (k, l, w) => -more(k, l, w), flat = (k, l, w) => (w === "own" ? 0 : w === "before" ? 0.03 : 0.025);
    const R = { more: rd(more), less: rd(less), zero: rd(() => 0), flat: rd(flat), split: rd((k, l, w) => (k === 9 ? more : less)(k, l, w)), gainOnly: rd((k, l, w) => (w === "own" ? 0 : w === "before" ? 0.03 : 0.015) * sgn(k, l)) };
    ok("!! the planted good sets pass every check", Object.values(R).every((x) => x.checks.length === 0), J(R.more.checks.slice(0, 2)));
    ok("!! MORE on every question where the parts add to 0.02 more than the whole and the whole helps by 0.03 on the poorly homed lives and harms the well homed as much (all of it on the cut it is planted by; a little less on the even cuts, which the planted help carries some lives across)", J(R.more.word) === J({ Q1: 0, Q2: 0, Q3: 0 }) &&
        R.more.Q.Q3.every((x) => Math.abs(x.mean - 0.02) < 0.0005) && R.more.Q.Q1.every((x) => x.mean > 0.016 && x.mean < 0.0201) && R.more.Q.Q2.every((x) => x.mean > 0.024 && x.mean < 0.0301), J(["Q1", "Q2", "Q3"].map((q) => R.more.Q[q].map((x) => +x.mean.toFixed(4)))));
    ok("!! LESS the other way round, CANNOT where nothing moves, and a gain with no overlap is told by Q2 alone", J(R.less.word) === J({ Q1: 1, Q2: 1, Q3: 1 }) && J(R.zero.word) === J({ Q1: 2, Q2: 2, Q3: 2 }) && J(R.gainOnly.word) === J({ Q1: 2, Q2: 0, Q3: 2 }), J([R.less.word, R.zero.word, R.gainOnly.word]));
    ok("!! THE SIGN FLIPS ON THE HIGH HALF: an overlap and a gain alike on every life are CANNOT on all three", J(R.flat.word) === J({ Q1: 2, Q2: 2, Q3: 2 }) && R.flat.per.every((p) => Math.abs(p.X.all.mean - 0.02) < 0.001 && Math.abs(p.gain.mean - 0.03) < 0.001));
    ok("!! a word needs both sets: MORE on K9 and LESS on K10 is CANNOT", ["Q1", "Q2", "Q3"].every((q) => R.split.Q[q][0].word === 0 && R.split.Q[q][1].word === 1 && R.split.word[q] === 2));
    // each question reads its own cut: records whose OWN order, BEFORE order and four-way order of lives differ
    const mixed = planted((k, l, w) => 0.12 * Math.sin(l * { own: 1.7, before: 2.9, len: 4.3, dir: 5.9 }[w])), Rm = W.reading(mixed, ALL, som, stm), cutOK = [9, 10].every((k, i) => { const w = lifeMeans(mixed, k), X = overlap(w), g = w.before.map((b, l) => b - w.own[l]), c = W.scoresOf(w), near = (a, b) => Math.abs(a - b) < 1e-9;
        return near(Rm.Q.Q1[i].mean, signedMean(X, c.ALL4).mean) && near(Rm.Q.Q2[i].mean, signedMean(g, c.PAIR).mean) && near(Rm.Q.Q3[i].mean, signedMean(X, c.OWN).mean) && near(Rm.per[i].S.BEFORE.mean, signedMean(X, c.BEFORE).mean) && near(Rm.per[i].S.LEN.mean, signedMean(X, c.LEN).mean) && near(Rm.per[i].S.DIR.mean, signedMean(X, c.DIR).mean); });
    ok("!! EACH QUESTION READS ITS OWN CUT, worked out here a second way: Q1 X on all four's mean, Q2 the gain on OWN and BEFORE's mean, Q3 X on OWN, and the described ones each on its own way", Rm.checks.length === 0 && cutOK && new Set([Rm.Q.Q1[0].mean, Rm.Q.Q3[0].mean, Rm.per[0].S.DIR.mean].map((x) => x.toFixed(5))).size === 3);
    const other = (() => { const rng = M.mulberry32(W.SEED), P = planted(more), w = [9, 10].map((k) => lifeMeans(P, k)), v = [...w.map((x) => W.signedBy(overlap(x), W.cutOn(W.scoresOf(x).ALL4))), ...w.map((x) => W.signedBy(x.before.map((b, l) => b - x.own[l]), W.cutOn(W.scoresOf(x).PAIR)))]; return v.map((d) => M.bootstrap(d, rng)); })();
    ok("!! the bootstrap is one seeded stream in the registered order (Q1 K9, Q1 K10, Q2 K9, Q2 K10, ...): the first four intervals, resampled again here, are the same", other.every((b, i) => { const x = R.more.Q[i < 2 ? "Q1" : "Q2"][i % 2]; return Math.abs(b.lo - x.lo) < 1e-12 && Math.abs(b.hi - x.hi) < 1e-12; }));
    const good = planted(() => 0), at = (arm, s, k, f) => good.map((r) => (r.kind === "fly" && r.arm === arm && r.s === s && r.set === k ? f(r) : r));
    const broke = [["a fly missing", good.filter((r) => !(r.arm === "HOME16" && r.s === 5 && r.set === 10))], ["a fly twice", [...good, good[3]]], ["another fly's weights", at("HOMEP", 2, 9, (r) => ({ ...r, weightsHash: "x" }))],
        ["a life missing on DIR", at("COURSE64", 3, 9, (r) => ({ ...r, dir: r.dir.slice(1) }))], ["only 600 lives of OWN", at("COURSE64", 4, 10, (r) => ({ ...r, own: r.own.slice(0, 600) }))], ["a home above 1", at("H16BYC", 2, 10, (r) => ({ ...r, len: [1.5, ...r.len.slice(1)] }))],
        ["a home that is not a number", at("H16BYC", 3, 10, (r) => ({ ...r, before: [NaN, ...r.before.slice(1)] }))], ["the tie's OWN another flight", at("HOMEP", 3, 9, (r) => ({ ...r, tie: { ...r.tie, own: [0.5, 0.5, 0.5] } }))], ["the tie's BEFORE another flight", at("HOMEP", 3, 9, (r) => ({ ...r, tie: { ...r.tie, before: r.tie.own } }))],
        ["the tie's LEN another flight", at("HOMEP", 4, 9, (r) => ({ ...r, tie: { ...r.tie, len: r.tie.before } }))], ["the tie's DIR another flight", at("HOMEP", 5, 9, (r) => ({ ...r, tie: { ...r.tie, dir: r.tie.len } }))], ["no tie on K9", at("HOMEP", 6, 9, (r) => { const { tie, ...x } = r; return x; })],
        ["a tie on K10", at("HOMEP", 3, 10, (r) => ({ ...r, tie: { own: [], before: [], len: [], dir: [] } }))], ["a fly on a set not registered", [...good, { ...good[0], set: 8 }]],
        ["the recheck another", good.map((r) => (r.kind === "recheck" ? { ...r, dir: [0, ...r.dir.slice(1)] } : r))], ["no recheck", good.filter((r) => r.kind !== "recheck")], ["a record of no kind", [...good, { kind: "x" }]]];
    const bad = broke.filter(([, L]) => W.checkRecords(L, ALL, som, stm).length === 0).map(([n]) => n);
    ok("!! checkRecords, called directly: nothing on the planted good set, and something on every broken one", W.checkRecords(good, ALL, som, stm).length === 0 && bad.length === 0, bad.join("; ") || "all " + broke.length + " broken sets refused");
    ok("!! each broken set is refused by the reading, and nothing is weighed", broke.every(([, L]) => { const x = W.reading(L, ALL, som, stm); return x.checks.length > 0 && x.Q === null; }));
    ok("!! another set-off mixed file or another short-tally mixed file is refused before anything", W.reading(good, ALL, { ...som, sha256: "0" }, stm).checks.length === 1 && W.reading(good, ALL, som, { ...stm, sha256: "0" }).checks.length === 1);
    const L = W.readingLines(R.more);
    ok("readingLines prints the checks, each question on K9 and K10 with its word, and two described lines a set", L.length === 17 && ["Q1", "Q2", "Q3"].every((q, i) => L[1 + 4 * i].startsWith(q) && /^ {2}K9: /.test(L[2 + 4 * i]) && /^ {2}K10: /.test(L[3 + 4 * i]) && L[4 + 4 * i] === `-> ${q}: ${W.WORDS[q][0]}`) && /described K9: signed X/.test(L[13]) && /described K10: the gain/.test(L[16]), J(L.slice(1, 3)));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S K (K 9 or 10), recheck -- and others are not words", J(W.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(W.parseArgs(["run", "--jobs", "3"])) === J({ cmd: "run", jobs: 3 }) &&
        J(W.parseArgs(["job", "HOME16", "5", "10"])) === J({ cmd: "job", arm: "HOME16", s: 5, k: 10 }) && [["job", "HOME16", "5", "1"], ["job", "HOME16", "5", "8"], ["job", "X", "5", "9"], ["bogus"], [], ["read", "x"], ["run", "--jobs", "0"]].every((a) => W.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainEvenCut.mjs");
    ok("!! the command is this round's: every fly on K9 and K10, HOMEP draw 1 on K9's first 50 lives a second time with no tie, both committed files read, no score printed", /import \* as FP from "\.\/flyGainEvenCut\.mjs"/.test(c) &&
        /FP\.flyOne\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) && /FP\.flyOne\("HOMEP", FP\.SEEDS\[0\], 9, A\.flightF\(allFiles\(\)\), FP\.K9\.slice\(0, FP\.RECHECK\), null\)/.test(c) && /for \(const k of FP\.NAMES\) for \(const arm of FP\.ARMS\) for \(const s of FP\.SEEDS\)/.test(c) &&
        /FP\.fileOf\(fs\.readFileSync\(path\.join\(ENG, SOM\.RESULTS\)\)\), FP\.fileOf\(fs\.readFileSync\(path\.join\(ENG, STM\.RESULTS\)\)\)/.test(c) && /no score is printed/.test(c) && !/LenDirOverlap/.test(c));
    const parts = src("tools/ship/flyGainEvenCut-selfcheck.mjs").split("// ==" + "= THE VERDICT"), me = parts[0].replace(/\/\/.*$/gm, "");
    ok("!! BEFORE THE VERDICT THIS GATE FLIES NO LIFE OF K9 OR K10 (three real flyOne calls, two over no lives and one over three of K1's), READS NO RECORD OF THIS ROUND'S, and starts no process", (me.match(/W\.flyOne\("COURSE64"/g) || []).length === 3 && /W\.flyOne\("COURSE64", 4, 10, F, SOM\.K1\.slice\(3, 6\), null\)/.test(me) && /W\.flyOne\("COURSE64", 4, 9, F, \[\]\)/.test(me) && /W\.flyOne\("COURSE64", 4, 10, F, \[\]\)/.test(me) &&
        !/W\.K(9|10)\.slice/.test(me) && !/W\.RESULTS\)/.test(me) && !/import[^;]*child_process/.test(parts.join("")));
});
// === THE VERDICT (brain/FLY_GAIN_EVEN_CUT_WIP.md sections 7 and 8): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at 65ceb1b24 before it was read, and is read here from the file; three flies flown again on three lives)");
const f3 = (x) => (x >= 0 ? "+" : "") + x.toFixed(3), f4 = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), flat = (p) => src(p).replace(/\s+/g, " ");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, W.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = W.reading(lines, ALL, som, stm);
    ok("!! the results file is the one the run wrote: 97 records (96 flies, the recheck), sha256 b8ff32c1efa9...", lines.length === 97 && createHash("sha256").update(bytes).digest("hex") === "b8ff32c1efa97bc7b484a0096b4e5e9e2d50c2f643dc161e896b5e3d64dfcd06");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(W.readingLines(R)) === J([
        "the checks hold: both committed files as committed; 48 flies on both sets once each, their committed weights, a home for every one of the 1,200 lives all four ways; the tie lives the committed OWN, BEFORE, LEN and DIR homes on K1 to the bit; HOMEP draw 1 the same twice",
        "Q1 the overlap X, cut on the mean of all four ways, signed (1,200 lives a set):",
        "  K9: mean -0.0009, sd 0.0699, t -0.42, p 6.725e-1 CANNOT | 99% [-0.0061, +0.0044] CANNOT: CANNOT",
        "  K10: mean -0.0007, sd 0.0661, t -0.38, p 7.017e-1 CANNOT | 99% [-0.0058, +0.0041] CANNOT: CANNOT",
        "-> Q1: CUT EVENLY, THE TWO PARTS OF THE CORRECTION CANNOT BE TOLD APART FROM THE WHOLE",
        "Q2 the gain BEFORE - OWN, cut on the mean of OWN and BEFORE, signed (1,200 lives a set):",
        "  K9: mean +0.0009, sd 0.2206, t 0.13, p 8.927e-1 CANNOT | 99% [-0.0156, +0.0173] CANNOT: CANNOT",
        "  K10: mean -0.0014, sd 0.2070, t -0.23, p 8.198e-1 CANNOT | 99% [-0.0167, +0.0140] CANNOT: CANNOT",
        "-> Q2: CUT EVENLY, THE CORRECTION CANNOT BE TOLD TO HELP EITHER HALF MORE",
        "Q3 the overlap X, cut on OWN, signed (1,200 lives a set):",
        "  K9: mean +0.0094, sd 0.0693, t 4.71, p 2.728e-6 ABOVE | 99% [+0.0044, +0.0147] ABOVE: ABOVE",
        "  K10: mean +0.0053, sd 0.0659, t 2.81, p 5.063e-3 ABOVE | 99% [+0.0004, +0.0103] ABOVE: ABOVE",
        "-> Q3: CUT ON THE FLY'S OWN HOMES, THE OVERLAP COMES AGAIN",
        "      described K9: signed X cut on BEFORE -0.0040 (t -1.96), LEN +0.0016 (0.81), DIR -0.0099 (-4.97); X over all lives -0.0031 (-1.53), cut on OWN LOW +0.0063 HIGH -0.0125",
        "      described K9: the gain BEFORE - OWN over all lives -0.0235 (t -3.71); cut on OWN LOW +0.0535 HIGH -0.1005; cut on BEFORE LOW -0.0969 HIGH +0.0499; cut on their mean LOW -0.0226 HIGH -0.0244; OWN and BEFORE correlate 0.685, sds 0.279 and 0.274",
        "      described K10: signed X cut on BEFORE +0.0005 (t 0.27), LEN -0.0008 (-0.42), DIR -0.0050 (-2.63); X over all lives -0.0056 (-2.96), cut on OWN LOW -0.0003 HIGH -0.0110",
        "      described K10: the gain BEFORE - OWN over all lives -0.0248 (t -4.17); cut on OWN LOW +0.0349 HIGH -0.0844; cut on BEFORE LOW -0.0911 HIGH +0.0416; cut on their mean LOW -0.0261 HIGH -0.0234; OWN and BEFORE correlate 0.733, sds 0.282 and 0.281"
    ]), J(W.readingLines(R).filter((l) => l.startsWith("->"))));
    ok("!! *** Q1 AND Q2 CANNOT, Q3 ABOVE: cut evenly there is no overlap and no half helped more, and the overlap round's own cut finds its overlap again on the same lives ***", J(R.word) === J({ Q1: 2, Q2: 2, Q3: 0 }));
    const fl = lines.filter((r) => r.kind === "fly"), flown = [], diff = [];
    for (const i of [0, 48, 95]) { const r = fl[i], again = W.flyOne(r.arm, r.s, r.set, F, W.SETS[r.set].slice(0, 3), null); flown.push(`${r.arm} ${r.s} K${r.set}`); if (W.KEYS.some((k) => J(again[k]) !== J(r[k].slice(0, 3))) || again.weightsHash !== r.weightsHash) diff.push(i); }
    ok("!! FLOWN AGAIN AFTER THE READING (chosen by place in the file, not by score: the first, 49th and last fly records): each one's first three lives give their four homes again to the bit", new Set(flown).size === 3 && diff.length === 0, J({ flown, diff }));
    const note = flat("brain/FLY_GAIN_EVEN_CUT_WIP.md"), res = note.slice(note.indexOf("## 7. The result"), note.indexOf("## 8. ")), P = R.per;
    ok("the note's SECTION 7 carries the three words, the commit, both stops said plainly", ["Q1", "Q2", "Q3"].every((q) => res.includes(`* **${q}**: \`${W.WORDS[q][R.word[q]]}\``)) && /as committed unread at 65ceb1b24; sha256 b8ff32c1efa9/.test(res) && /\*\*The run, said plainly: it was stopped twice and resumed\.\*\*/.test(res) &&
        /stopped it with 1 of its 97 records written, and I stopped it myself at 10 records/.test(res) && /the last 87 in 396\.6 minutes/.test(res));
    const cell = (q) => R.Q[q].map((x) => `${f4(x.mean)}, ${x.t.toFixed(2)}, [${f4(x.lo)}, ${f4(x.hi)}]`).join(" | ");
    ok("!! ITS TABLE AND NUMBERS ARE THE RECORDS'", ["Q1", "Q2", "Q3"].every((q) => res.includes(`${cell(q)} |`)) && res.includes(`(${f4(P[0].S.DIR.mean)}, t ${P[0].S.DIR.t.toFixed(2)}; ${f4(P[1].S.DIR.mean)}, t ${P[1].S.DIR.t.toFixed(2)})`) &&
        res.includes(`LOW ${f4(P[0].G.OWN.lo)} HIGH ${f4(P[0].G.OWN.hi)} on K9 and ${f4(P[1].G.OWN.lo)}, ${f4(P[1].G.OWN.hi)} on K10`) && res.includes(`LOW ${f4(P[0].G.BEFORE.lo)} HIGH ${f4(P[0].G.BEFORE.hi)} and ${f4(P[1].G.BEFORE.lo)}, ${f4(P[1].G.BEFORE.hi)}`) &&
        res.includes(`LOW ${f4(P[0].G.PAIR.lo)} HIGH ${f4(P[0].G.PAIR.hi)} and ${f4(P[1].G.PAIR.lo)}, ${f4(P[1].G.PAIR.hi)}`) && res.includes(`${f4(P[0].gain.mean)} (t ${P[0].gain.t.toFixed(2)}) and ${f4(P[1].gain.mean)} (t ${P[1].gain.t.toFixed(2)})`) &&
        P.every((p) => Math.abs(p.G.PAIR.lo - p.G.PAIR.hi) < 0.003) && 2 * Math.max(...R.Q.Q2.flatMap((x) => [Math.abs(x.lo), Math.abs(x.hi)])) < 0.0355 && P.every((p) => p.G.OWN.lo - p.G.OWN.hi > 0.115 && p.G.OWN.lo - p.G.OWN.hi < 0.155));
    const turned = P.every((p) => p.G.BEFORE.lo < 0 && p.G.BEFORE.hi > 0), dirBelow = P.every((p) => p.S.DIR.mean < 0), came = (b) => (b ? "**came**" : "**did not come**");
    ok("!! EVERY EXPECTATION AGAINST WHAT CAME, as the records have it", [`Q1 CANNOT (93): ${came(R.word.Q1 === 2)}.`, `Q2 CANNOT (88): ${came(R.word.Q2 === 2)}.`, `Q3 ABOVE (62): ${came(R.word.Q3 === 0)}.`, `The overlap cut on DIR below zero on both sets (85): ${came(dirBelow)}.`, `The gain cut on BEFORE turned round on both (97): ${came(turned)}.`].every((x) => res.includes(x)));
    ok("... and what it says: the word withdrawn, and that CANNOT proves nothing by itself", /\*\*The overlap round's word is withdrawn\.\*\*/.test(res) && /CANNOT is not a proof of nothing/.test(res));

    // section 8: every earlier round's committed homes, cut on OWN and cut on the mean of the two ways compared
    const flies = (p) => fs.readFileSync(path.join(ENG, `brain/${p}Round.jsonl`), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((r) => r.kind === "fly"), cache = {}, of = (p) => (cache[p] ??= p === "flyGainEvenCut" ? fl : flies(p));
    const lifeOf = (p, k, g, keep = () => true, n = 1200) => { const u = of(p).filter((r) => r.set === k && keep(r)); return Array.from({ length: n }, (_, l) => meanOf(u.map((r) => (typeof g === "string" ? r[g][l] : g(r, l))))); };
    const mid = (a, b) => a.map((x, i) => (x + b[i]) / 2), less = (a, b) => a.map((x, i) => x - b[i]), halves = (d, score) => { const lo = W.cutOn(score); return [true, false].map((z) => meanOf(d.filter((_, i) => lo[i] === z))); };
    const slope = (y, x) => { const a = meanOf(x), b = meanOf(y); let p = 0, q = 0; x.forEach((v, i) => { p += (v - a) * (y[i] - b); q += (v - a) ** 2; }); return p / q; }, spread = (v) => { const m = meanOf(v); return Math.sqrt(meanOf(v.map((x) => (x - m) ** 2))); };
    const TWO = [1, 2], CORR = ["flyTallyGated", "flyGainFreshPair", "flyGainCeiling", "flyGainHomedCost", "flyGainWayHome", "flyGainSetOff", "flyGainSetOffMixed"].map((p) => [p, TWO]), LAST = [["flyGainLenDirOverlap", [7, 8]], ["flyGainEvenCut", [9, 10]]];
    const PLAN = { corr: ["CORR, the full correction", CORR], after: ["AFTER, on the way home only", CORR.slice(5)], before: ["BEFORE, on the way out only", [...CORR.slice(5), ["flyGainDirectionGate", TWO], ...LAST]], len: ["LEN, the way out's length only", [["flyGainShortTallyMixed", TWO], ...LAST]], dir: ["DIR, the way out's direction only", [["flyGainShortTallyMixed", TWO], ...LAST]] };
    const at = (p, k, way) => { const own = lifeOf(p === "flyGainShortTallyMixed" ? "flyGainSetOffMixed" : p, k, "own"), w = lifeOf(p, k, way), d = less(w, own); return { own, w, d, t: M.tTest(d), byOwn: halves(d, own), even: halves(d, mid(own, w)) }; };
    const rows = Object.fromEntries(Object.entries(PLAN).map(([way, [, on]]) => [way, on.flatMap(([p, ks]) => ks.map((k) => ({ p, k, ...at(p, k, way) })))])), rg = (v) => `${f3(Math.min(...v))} to ${f3(Math.max(...v))}`, sec8 = note.slice(note.indexOf("## 8. "));
    const table = Object.entries(PLAN).map(([way, [name]]) => { const r = rows[way]; return `| ${name} | ${r.length} | ${[r.map((x) => x.t.mean), r.map((x) => x.byOwn[0]), r.map((x) => x.byOwn[1]), r.map((x) => x.even[0]), r.map((x) => x.even[1])].map(rg).join(" | ")} |`; });
    ok("!! SECTION 8'S TABLE IS WHAT THE COMMITTED HOMES GIVE: five ways over OWN on every set they were flown on, cut on OWN and cut evenly", table.every((x) => sec8.includes(x)), table.find((x) => !sec8.includes(x)) || "");
    ok("!! ... and so is what it says of it: the full correction and AFTER better over all lives on every set, BEFORE below zero on all ten; cut evenly the full correction harms the HIGH half by 0.001 at most and DIR costs the LOW half on all six", rows.corr.length === 14 && rows.corr.every((x) => x.t.t > 2.6) && rows.after.every((x) => x.t.t > 2.6) &&
        rows.before.length === 10 && rows.before.every((x) => x.t.mean < 0 && x.even[0] < 0 && x.even[1] < 0) && rows.corr.filter((x) => x.even[1] > 0).length === 13 && Math.min(...rows.corr.map((x) => x.even[1])) > -0.001 && rows.dir.length === 6 && rows.dir.every((x) => x.even[0] < 0));
    const gap = (r) => { const v = r.map((x) => x.even[0] - x.even[1]); return `${Math.min(...v).toFixed(3)} to ${Math.max(...v).toFixed(3)}`; };
    ok("!! ... AND WHAT IT LEAVES OPEN: on the even cut both still help LOW more on every set, and their spread is smaller than OWN's on every set", sec8.includes(`(CORR by ${gap(rows.corr)}, AFTER by ${gap(rows.after)})`) && [...rows.corr, ...rows.after].every((x) => x.even[0] > x.even[1] && spread(x.w) < spread(x.own)) && /Lives sorted by homes flown in \*\*other gusts\*\*/.test(sec8));
    const X = rows.len.map((x, i) => M.tTest(x.own.map((o, l) => x.w[l] + rows.dir[i].w[l] - rows.before.find((b) => b.k === x.k && b.p === (x.p === "flyGainShortTallyMixed" ? "flyGainSetOffMixed" : x.p)).w[l] - o))), xm = X.map((x) => x.mean);
    ok("!! ... with no cut, X is below zero on all six sets, as written", xm.every((x) => x < 0) && sec8.includes(`(${f4(Math.max(...xm))} to ${f4(Math.min(...xm))}; the largest, K10's, t ${X[5].t.toFixed(2)})`) && xm[5] === Math.min(...xm));

    // the notes of the earlier rounds: each carries its addition, and every number in it is worked out here
    const split = (p, k, g) => [0, 1].map((z) => { const own = lifeOf(p, k, "own", (r) => r.s % 2 === z), co = lifeOf(p, k, "corr", (r) => r.s % 2 === z); return halves(lifeOf(p, k, g, (r) => r.s % 2 !== z), mid(own, co)); }).reduce((a, b) => a.map((x, i) => (x + b[i]) / 2));
    const gain = (r, l) => r.corr[l] - r.own[l], e100 = (r, l) => r.ownD[l][1] - r.corrD[l][1], ev = (way, p, k) => rows[way].find((x) => x.p === p && x.k === k).even, slopes = rows.corr.map((x) => slope(x.d, mid(x.own, x.w)).toFixed(2)), two = (p, k, a, b, d) => ({ d: M.tTest(d), h: halves(d, mid(a, b)) });
    const aim = TWO.map((k) => two(0, 0, lifeOf("flyGainHomedCost", k, "own"), lifeOf("flyGainHomedCost", k, "corr"), lifeOf("flyGainHomedCost", k, (r, l) => Math.abs(r.corrAim[l]) - Math.abs(r.ownAim[l])))), err = TWO.map((k) => two(0, 0, lifeOf("flyGainSetOff", k, "own"), lifeOf("flyGainSetOff", k, "before"), lifeOf("flyGainWayOut", k, (r, l) => Math.abs(r.eB[l]) - Math.abs(r.eO[l]))));
    const g3 = TWO.map((k) => split("flyGainCeiling", k, gain)), e = TWO.map((k) => split("flyGainWayHome", k, e100)), eAll = TWO.map((k) => M.tTest(lifeOf("flyGainWayHome", k, e100)).t.toFixed(2)), hAll = rows.corr.filter((x) => x.p === "flyGainWayHome").map((x) => x.t.t.toFixed(2));
    const st6 = (q) => TWO.map((k) => { const own = lifeOf("flyGainSetOff", k, "own", undefined, 600), w = lifeOf("flyGainShortTally", k, q, undefined, 600); return f3(halves(less(w, own), mid(own, w))[0]); }), gate = (q) => TWO.map((k) => { const own = lifeOf("flyGainDirectionGate", k, "own"), w = lifeOf("flyGainDirectionGate", k, q); return halves(less(w, own), mid(own, w)).map(f3); });
    const or = TWO.map((k) => { const b = lifeOf("flyGainOracle", k, "before"), n = lifeOf("flyGainOracle", k, "len"), d = less(lifeOf("flyGainOracle", k, (r, l) => Math.max(r.before[l], r.len[l])), b); return { n: halves(d, n).map(f3), m: halves(d, mid(b, n)).map(f3) }; });
    const gt = TWO.map((k) => { const own = lifeOf("flyTallyGated", k, "own"), c = lifeOf("flyTallyGated", k, "corr"), w = lifeOf("flyTallyGated", k, "gated"); return { c: halves(less(c, own), mid(own, c)).map(f3), g: halves(less(w, own), mid(own, w)).map(f3) }; });
    const bf = (p) => TWO.map((k) => ev("before", p, k).map(f3)), low = (way, k) => { const x = rows[way].find((y) => y.p === "flyGainShortTallyMixed" && y.k === k), lo = W.cutOn(mid(x.own, x.w)); return M.tTest(x.d.filter((_, i) => lo[i])); }, all = (way, k) => rows[way].find((y) => y.p === "flyGainShortTallyMixed" && y.k === k).t;
    const [jb, kb, gb, gg] = [bf("flyGainSetOff"), bf("flyGainSetOffMixed"), gate("before"), gate("gate")], sm = [low("dir", 1), low("dir", 2), low("len", 1), low("len", 2)], sa = [all("dir", 1), all("dir", 2), all("len", 1), all("len", 2)], tm = (x) => `${f3(x.d.mean)}`;
    const ADDED = {
        FLY_GAIN_WHICH_LIVES: [`about ${Math.max(...slopes).toFixed(2)} to ${Math.min(...slopes).toFixed(2)} (on the fourteen later sets of 1,200 lives)`, "Q3 (own home accounts for the gap) used that slope and rests on it"],
        FLY_GAIN_FRESH_PAIR: [`Against the mean of the two homes it is ${slopes[2]} and ${slopes[3]}`, "has no cut in it and stands"],
        FLY_GAIN_CEILING: [`**gains** ${f4(g3[0][1])} (G3) and ${f4(g3[1][1])} (G4)`, "is therefore not something this round can bear"],
        FLY_GAIN_HOMED_COST: [`is ${f4(aim[0].h[0])} on LOW and ${f4(aim[0].h[1])} on HIGH (G5), ${f4(aim[1].h[0])} and ${f4(aim[1].h[1])} (G6)`, `(${tm(aim[0])}, t ${aim[0].d.t.toFixed(2)}; ${tm(aim[1])}, t ${aim[1].d.t.toFixed(2)})`],
        FLY_GAIN_WAY_HOME: [`E100 is ${f3(e[0][0])} on LOW and ${f3(e[0][1])} on HIGH (G7), ${f3(e[1][0])} and ${f3(e[1][1])} (G8)`, `(t ${eAll.join(", ")})`, `(t ${hAll.join(", ")})`],
        FLY_GAIN_SET_OFF: [`(J1 LOW ${jb[0][0]} HIGH ${jb[0][1]}, J2 ${jb[1][0]} and ${jb[1][1]})`, "S1 and S2 are over all lives and stand"],
        FLY_GAIN_SET_OFF_MIXED: [`(K1 LOW ${kb[0][0]} HIGH ${kb[0][1]}, K2 ${kb[1][0]} and ${kb[1][1]})`, "S1 and S2 are over all lives and stand"],
        FLY_GAIN_WAY_OUT: [`is LOW ${f3(err[0].h[0])} HIGH ${f3(err[0].h[1])} on J1 and ${f3(err[1].h[0])}, ${f3(err[1].h[1])} on J2, and over all lives ${tm(err[0])} (t ${err[0].d.t.toFixed(2)}) and ${tm(err[1])} (t ${err[1].d.t.toFixed(2)})`],
        FLY_GAIN_SHORT_TALLY: [`DIR is ${st6("dir")[0]} (J1) and ${st6("dir")[1]} (J2) there, LEN ${st6("len")[0]} and ${st6("len")[1]}`],
        FLY_GAIN_SHORT_TALLY_MIXED: [`DIR on the LOW half is **${f3(sm[0].mean)}** (K1, t ${sm[0].t.toFixed(2)}) and **${f3(sm[1].mean)}** (K2, t ${sm[1].t.toFixed(2)}), and LEN is ${f3(sm[2].mean)} (t ${sm[2].t.toFixed(2)}) and ${f3(sm[3].mean)} (t ${sm[3].t.toFixed(2)})`,
            `Over all lives DIR is ${f3(sa[0].mean)} (t ${sa[0].t.toFixed(2)}) and ${f3(sa[1].mean)} (t ${sa[1].t.toFixed(2)}), LEN ${f3(sa[2].mean)} and ${f3(sa[3].mean)}`, "neither of this round's two words can be borne by it"],
        FLY_GAIN_DIRECTION_GATE: [`(LOW ${gb[0][0]} and ${gb[1][0]}, HIGH ${gb[0][1]} and ${gb[1][1]}) and so does GATE (${gg[0][0]} and ${gg[1][0]}, ${gg[0][1]} and ${gg[1][1]})`, "D1 and D2 are over all lives and stand"],
        FLY_GAIN_ORACLE: [`(LOW ${or[0].n[0]} HIGH ${or[0].n[1]} on H1, ${or[1].n[0]} and ${or[1].n[1]} on H2)`, `they are ${or[0].m[0]} and ${or[0].m[1]}, ${or[1].m[0]} and ${or[1].m[1]}`],
        FLY_GAIN_ORACLE_SIGNAL: ["R1 and R2 are over all lives and stand", "cut on BEFORE and hold a difference from BEFORE"],
        FLY_GAIN_LEN_DIR_OVERLAP: ["**This round's word is WITHDRAWN.**", `(K9 ${f4(R.Q.Q3[0].mean)}, t ${R.Q.Q3[0].t.toFixed(2)}; K10 ${f4(R.Q.Q3[1].mean)}, t ${R.Q.Q3[1].t.toFixed(2)})`, `(${f4(R.Q.Q1[0].mean)}, t ${R.Q.Q1[0].t.toFixed(2)}; ${f4(R.Q.Q1[1].mean)}, t ${R.Q.Q1[1].t.toFixed(2)})`],
        FLY_TALLY_GATED: [`(HIGH ${gt[0].c[1]} on H1, ${gt[1].c[1]} on H2; LOW ${gt[0].c[0]} and ${gt[1].c[0]})`, `(HIGH ${gt[0].g[1]} and ${gt[1].g[1]}, LOW ${gt[0].g[0]} and ${gt[1].g[0]})`],
    };
    const missing = Object.entries(ADDED).flatMap(([n, want]) => { const t = flat(`brain/${n}_WIP.md`), i = t.indexOf("**Added 2026-12-23, after `brain/FLY_GAIN_EVEN_CUT_WIP.md` was read (its section 8).**"); return i < 0 ? [`${n}: no addition`] : want.filter((x) => !t.slice(i).includes(x)).map((x) => `${n}: ${x}`); });
    ok("!! EACH OF THE FIFTEEN EARLIER NOTES SAYS WHAT ITS HALVES CAN BEAR, and every number in the addition is what its committed homes give", Object.keys(ADDED).length === 15 && missing.length === 0, missing.slice(0, 4).join(" || "));
    const rowsOf = (id) => src("tools/ship/nextRounds.mjs").split(`id: "${id}"`)[1].split("},")[0], mine = rowsOf("fly-gain-even-cut");
    ok("the backlog row is DONE with the three words and the results commit, and the overlap round's row says its word is withdrawn", /blocker: "DONE -- read 2026-12-23 \(brain\/FLY_GAIN_EVEN_CUT_WIP\.md sections 7 and 8, results 65ceb1b24\)/.test(mine) && ["Q1", "Q2", "Q3"].every((q) => mine.includes(W.WORDS[q][R.word[q]])) && /the run was stopped twice and resumed/.test(mine) &&
        /THE WORD IS WITHDRAWN 2026-12-23 by the even-cut round/.test(rowsOf("fly-gain-len-dir-overlap")));
    const post = src("tools/ship/flyGainEvenCut-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate flies only three lives of three flies and starts no process", (post.match(/W\.flyOne\(/g) || []).length === 1 && /\.slice\(0, 3\), null\)/.test(post) && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});
console.log(`\nflyGainEvenCut-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
