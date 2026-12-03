// WebGLEngine/tools/ship/flyCorrectionTracks-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyCorrectionTracks-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- it flies 2 lives of its own, and it starts no process)
//
// THE GATE OF THE CORRECTION-TRACKS ROUND (registered in brain/FLY_CORRECTION_TRACKS_WIP.md before tools/ship/flyCorrectionTracks.mjs and tools/ship/takeFlyCorrectionTracks.mjs existed):
// do the compass's corrections follow the belief's error more closely in the 26-type scene?
//
//   1  THE ROUND'S NUMBERS      the flies, the 100 lives (none of any earlier round's), alpha; the registration says the same
//   2  THE MEASUREMENT          measuring changes no home (the rounds' scorers to the bit); q is minus the correlation of d with the error before it (made pairs hold the arithmetic), ticks from HOME_AT
//   3  THE RECORDS              made here: K, the described spreads, the rank correlation; the broken sets
//   4  THE COMMAND              it is this round's; no flight of the round's, no process
//   5  THE VERDICT              the results file by its hash; K, each arm's q, the spreads, rho; HOME16 draw 5 re-flown to the bit (under a minute); the note and the backlog say it
// VERDICT SABOTAGES (2026-11-28, after the reading): V1 the note's rho with the other sign 1 | V2 the note drops the two-sets reading 1 | V3 the backlog row says the question is closed 1 |
//   V4 the note's table moves one q 1 | V5 the re-flight's error spread counted from tick 0 1. Section 4's no-flight rule now covers sections 1 to 4; the verdict may re-fly HOME16 draw 5 alone.
//
// SABOTAGED through the byte-safe runner (each restored, sha256 identical):
//   C1 the correction keeps the fly's own turn: 1 red
//   C2 the error before the step: 1 red
//   C3 every tick counted: 1 red
//   C4 q's sign dropped: 1 red
//   C5 the correction paired with its own tick's error: 1 red
//   C6 the home not the mean: 2 red
//   C7 the plain scene noisy: 1 red
//   C8 K reversed: 1 red
//   C9 q's range unchecked: 1 red
//   C10 the scorer check reads the 26-type scene only: 1 red
//   C11 the recheck compares the plain scene only: 1 red
//   C12 ties not averaged: 0 red -- A FINDING: the only tie test was one where averaged and plain ranks agree; a tie against no tie (sqrt(3)/2 against 1) is added, and C12 re-run went 1 red
//   C13 rho on the plain q: 1 red
//   C14 the command's scorer check by the measuring code: 1 red
//   C15 the gains' sign reversed: 1 red
//   C16 the lives an earlier round's: 1 red
//   C17 the scene-tally file unweighed: 1 red
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as E from "./flyCorrectionTracks.mjs";
import * as G from "./flyTallyCorrect.mjs";
import * as TS from "./flySceneTally.mjs";
import * as S from "./flySceneTypes.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import * as FS from "./flyTallyShare.mjs";
import * as LS from "./flyLifeSets.mjs";
import * as W from "./flyTallyWide.mjs";
import { HOME_AT } from "../../brain/rl/homeEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const TWO = [880911, 880912];
const F = Object.fromEntries(Object.entries(E.FILES).map(([k, f]) => [k, E.fileOf(fs.readFileSync(path.join(ENG, f)))]));

console.log("flyCorrectionTracks-selfcheck -- the correction-tracks round (do the corrections follow the error more closely in the 26-type scene?): the numbers, the measurement, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the compass-noise round's 48 flies, alpha 0.01, this round's own results file", E.SEEDS === G.SEEDS && E.ARMS === G.ARMS && E.ALPHA === 0.01 && E.RESULTS === "brain/flyCorrectionTracksRound.jsonl" && E.FILES === G.FILES);
    const earlier = new Set([...TS.AUDIT, ...FS.FRESH, ...G.DEV, ...G.HELD, ...LS.LIVES, ...W.DEV, ...W.HELD_A, ...W.HELD_B, ...Array.from({ length: 30 }, (_, k) => 90000001 + 7919 * k)]);
    ok("!! 100 FRESH LIVES at 160000001 (step 7919), none of any earlier round's", E.LIVES.length === 100 && E.LIVES[0] === 160000001 && E.LIVES[99] === 160000001 + 7919 * 99 && !E.LIVES.some((x) => earlier.has(x)));
    const note = src("brain/FLY_CORRECTION_TRACKS_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: 100 lives at 160000001, ticks from HOME_AT, q, K, the expectation", /\*\*100 lives each, seeds 160000001 \+ 7919 k\*\*/.test(note) && /Every tick of a life from HOME_AT is measured/.test(note) &&
        /q = minus the Pearson correlation of d on a tick with e on the tick before/.test(note) && /\*\*K: do the corrections track the error better in the 26-type scene\?\*\*/.test(note) && /K: \*\*BETTER about 70\*\*, CANNOT 25, WORSE 5\./.test(note));
});

console.log("\n2. THE MEASUREMENT (on 2 lives of the gate's own, and made pairs)");
section(() => {
    const c = N.committedOf("HOME16", 3, F), inner = () => T.flyOf("HOMEP", 3, c.weights), p = E.tracksIn(inner, TWO, "plain"), t = E.tracksIn(inner, TWO, "type");
    ok("!! MEASURING CHANGES NOTHING: the measuring flight's home is the rounds' own scorer to the bit, plain (homeScore at sigma 0) and 26-type (homeIn)", p.home === N.homeScore(inner(), TWO, 0) && t.home === S.homeIn(inner(), TWO, "type"));
    ok("!! and it counts the ticks from HOME_AT, each with the error before it: the same count in both scenes, q in [-1, 1]", p.n === t.n && p.n > 0 && Math.abs(p.q) <= 1 && Math.abs(t.q) <= 1, `n ${p.n}, q plain ${p.q.toFixed(4)}, 26-type ${t.q.toFixed(4)}`);
    // the arithmetic of q itself, on made pairs: d = -0.5 e_prev exactly is q 1; d independent of e_prev is q near 0
    const qOf = (pairs) => { let n = 0, sd = 0, se = 0, sdd = 0, see = 0, sde = 0; for (const [d, e] of pairs) { n++; sd += d; se += e; sdd += d * d; see += e * e; sde += d * e; }
        const cov = sde / n - (sd / n) * (se / n); return -cov / Math.sqrt((sdd / n - (sd / n) ** 2) * (see / n - (se / n) ** 2)); };
    let x = 7; const r = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296 - 0.5; };
    const es = Array.from({ length: 2000 }, r), full = qOf(es.map((e) => [-0.5 * e, e])), none = qOf(es.map(() => [r(), r()]));
    const libSrc = src("tools/ship/flyCorrectionTracks.mjs");
    ok("!! q IS MINUS THE CORRELATION OF A CORRECTION WITH THE ERROR BEFORE IT: d = -0.5 e exactly is q 1, d unrelated is q near 0 -- and the library computes it so (the same sums, the same sign)",
        Math.abs(full - 1) < 1e-12 && Math.abs(none) < 0.1 && /return \{ home: home \/ lives\.length, q: -cov \/ Math\.sqrt\(vd \* ve\)/.test(libSrc) &&
        /if \(counted && prevE !== null\) \{ n\+\+; sd \+= d; se \+= prevE; sdd \+= d \* d; see \+= prevE \* prevE; sde \+= d \* prevE;/.test(libSrc), `full ${full}, none ${none.toFixed(4)}`);
    ok("!! the correction is the belief's move less the fly's own turn, and the error is the belief less the TRUE heading after the step; ticks from HOME_AT only",
        /d = wrap\(fly\.inner\.phi - before - a\[0\]\), counted = o\[CLOCK\] >= HOME_AT/.test(libSrc) && /const r = env\.step\(a\), e = wrap\(fly\.inner\.phi - env\.th\);/.test(libSrc) && HOME_AT === 1000);
});

console.log("\n3. THE RECORDS (made here)");
section(() => {
    const wh = (a, s) => F.types.lines.find((r) => r.kind === "fly" && r.arm === a && r.s === s).weightsHash, sc = (q, home = 0.6) => ({ home, q, n: 1000, errSd: 0.5, meanAbsD: 0.002 });
    const made = (qp, qt) => { const fl = E.ARMS.flatMap((a) => E.SEEDS.map((s) => ({ kind: "fly", arm: a, s, weightsHash: wh(a, s), plain: sc(qp(a, s)), type: sc(qt(a, s)) }))), f1 = fl[0];
        return [{ kind: "scorer", arm: "HOMEP", s: 1, plain: f1.plain.home, type: f1.type.home }, ...fl, { kind: "recheck", arm: "HOMEP", s: 1, plain: f1.plain, type: f1.type }]; };
    const better = made(() => 0.3, () => 0.7);
    ok("!! the made records pass the checks: 48 flies once each, the scorer check, HOMEP draw 1 the same twice", E.checkRecords(better, F).length === 0, E.checkRecords(better, F).join("; "));
    const R = E.reading(better, F), Wr = E.reading(made(() => 0.7, () => 0.3), F), Z = E.reading(made(() => 0.5, () => 0.5), F);
    ok("!! K is q in the 26-type scene less q in the plain: higher there on all 48 is BETTER, lower WORSE, the same CANNOT (48 ties, against the claim)", R.K.word === E.WORDS[0] && R.K.above === 48 && Wr.K.word === E.WORDS[1] && Z.K.word === E.WORDS[2] && Z.K.ties === 48);
    ok("each arm's mean q in each scene, and the described spreads", Math.abs(R.arms.HOMEP.qType - 0.7) < 1e-12 && Math.abs(R.arms.H16BYC.qPlain - 0.3) < 1e-12 && R.spread.type.errSd === 0.5 && R.rho === null);
    ok("!! the rank correlation is Spearman's with average ranks: a monotone pair is 1, a reversed one -1, ties ranked together", Math.abs(E.spearman([1, 2, 3, 4], [10, 20, 30, 40]) - 1) < 1e-12 &&
        Math.abs(E.spearman([1, 2, 3, 4], [4, 3, 2, 1]) + 1) < 1e-12 && Math.abs(E.spearman([1, 1, 2, 3], [1, 1, 2, 3]) - 1) < 1e-12 &&
        Math.abs(E.spearman([1, 1, 2], [1, 2, 3]) - Math.sqrt(3) / 2) < 1e-12, `a tie against no tie: ${E.spearman([1, 1, 2], [1, 2, 3])} (averaged ranks 1.5, 1.5, 3 give sqrt(3)/2; ranks 1, 2, 3 would give 1)`);
    const gains = {}; for (const r of better) if (r.kind === "fly") gains[r.arm + "/" + r.s] = r.s;   // a gain rising with the draw, q flat: rho is undefined-free only when q varies
    const varied = made(() => 0.3, (a, s) => 0.5 + 0.01 * s), Rg = E.reading(varied, F, gains);
    ok("and with the corrected-tally round's gains given, rho is the rank correlation of q in the 26-type scene with them (q rising with the draw, gains too: 1)", Math.abs(Rg.rho - 1) < 1e-12);
    const bad = (f) => { const v = JSON.parse(J(better)); f(v); return E.checkRecords(v, F); }, at = (v, a, s) => v.find((r) => r.kind === "fly" && r.arm === a && r.s === s);
    const cases = [["a fly missing", (v) => v.splice(v.indexOf(at(v, "HOME16", 4)), 1), /HOME16 draw 4 is there 0 times/], ["another fly's weights", (v) => { at(v, "H16BYC", 7).weightsHash = at(v, "HOMEP", 7).weightsHash; }, /H16BYC draw 7 is not its arm's committed weights/],
        ["a q past 1", (v) => { at(v, "HOMEP", 9).type.q = 1.2; }, /HOMEP draw 9 does not hold/], ["no tick count", (v) => { delete at(v, "HOMEP", 10).plain.n; }, /HOMEP draw 10 does not hold/],
        ["no scorer check", (v) => v.shift(), /scorer check is there 0 times/], ["the scorer one bit off", (v) => { v[0].type += 1e-15; }, /not the rounds' own scorer/], ["the scorer's plain one bit off", (v) => { v[0].plain += 1e-15; }, /not the rounds' own scorer/],
        ["no second flight", (v) => v.pop(), /flown a second time/], ["a second flight that differs", (v) => { v[v.length - 1].type = { ...v[v.length - 1].type, q: 0.71 }; }, /flown a second time/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([n]) => n);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    const G1 = { ...F, sceneTally: { sha256: "0".repeat(64), lines: F.sceneTally.lines } };
    ok("!! the scene-tally round's file is weighed first: another refused by its hash, every reading null", /scene-tally round's file is not the one committed/.test(E.checkRecords(better, G1)[0]) && E.reading(better, G1).K === null);
    const LL = E.readingLines(Rg);
    ok("readingLines prints the checks, each arm's q, K's word, the spreads and the rank correlation", /^the checks hold/.test(LL[0]) && LL.some((l) => /^K: above/.test(l)) && LL.some((l) => /rank correlation of q/.test(l)));
});

console.log("\n4. THE COMMAND");
section(() => {
    const file = path.join(ENG, E.RESULTS), stateOf = () => (fs.existsSync(file) ? `${fs.statSync(file).size}/${fs.statSync(file).mtimeMs}` : "absent"), before = stateOf();
    const csrc = src("tools/ship/takeFlyCorrectionTracks.mjs");
    ok("!! the command is this round's: its library and file, every fly the file does not hold, the scorer check by the rounds' own scorers, HOMEP draw 1 a second time, the corrected-tally round's gains read for the description, no score printed",
        /from "\.\/flyCorrectionTracks\.mjs"/.test(csrc) && /PF\.flyOne\(args\.arm, args\.s, committedFiles\(\)\)/.test(csrc) && /kind: "scorer", arm: "HOMEP", s, plain: N\.homeScore\(inner\(\), PF\.LIVES, 0\), type: S\.homeIn\(inner\(\), PF\.LIVES, "type"\)/.test(csrc) &&
        /\(\{ kind: "recheck", arm: rec\.arm, s: rec\.s, plain: rec\.plain, type: rec\.type \}\)/.test(csrc) && /gains\[r\.arm \+ "\/" \+ r\.s\] = r\.corrType - r\.ownType/.test(csrc) && /no score is printed/.test(csrc));
    const me = src("tools/ship/flyCorrectionTracks-selfcheck.mjs"), cut = me.indexOf("console.log(\"\\n5. THE VERDICT"), pre = me.slice(0, cut), post = me.slice(cut);
    ok("!! THIS GATE FLIES NOTHING OF THE ROUND'S BEFORE ITS VERDICT AND LEAVES ITS FILE AS IT WAS: in sections 1 to 4 no flyOne and tracksIn on its own 2 lives only; the verdict re-flies one committed fly, HOME16 draw 5, and nothing else; no process",
        cut > 0 && !/E\.flyOne\(/.test(pre) && [...pre.matchAll(/E\.tracksIn\(([^)]*)\)/g)].every((m) => /TWO, "(plain|type)"$/.test(m[1])) && J([...post.matchAll(/E\.flyOne\(([^)]*)\)/g)].map((m) => m[1])) === J(['"HOME16", 5, F']) && !/E\.tracksIn\(/.test(post) &&
        !TWO.some((x) => E.LIVES.includes(x)) && !/import[^;]*child_process/.test(me) && stateOf() === before);
});

console.log("\n5. THE VERDICT (the results file committed unread at 07fcb08a2, then read once; HOME16 draw 5 flown again here on the 100 lives in both scenes, under a minute)");
section(() => {
    const HS = "461ca8c0b602cddc792a36435d826fedd53c2bc0c5da73f6f36b236de4a758f0", L = E.fileOf(fs.readFileSync(path.join(ENG, E.RESULTS))), f4 = (x) => x.toFixed(4), gains = {};
    for (const r of src("brain/flyTallyCorrectRound.jsonl").split("\n").filter(Boolean).map((l) => JSON.parse(l))) if (r.kind === "fly") gains[r.arm + "/" + r.s] = r.corrType - r.ownType;
    const R = E.reading(L.lines, F, gains);
    ok("!! THE RESULTS FILE IS THE ONE COMMITTED UNREAD (sha256 461ca8c0...), 50 records; the checks hold", L.sha256 === HS && L.lines.length === 50 && R.checks.length === 0, R.checks.join("; "));
    ok("!! K: THE CORRECTIONS TRACK THE ERROR BETTER IN THE 26-TYPE SCENE (48 above, 0 below, p 7.105e-15)", R.K.word === E.WORDS[0] && R.K.above === 48 && R.K.below === 0 && R.K.p.toExponential(3) === "7.105e-15");
    const row = (a) => f4(R.arms[a].qPlain) + " " + f4(R.arms[a].qType);
    ok("!! each arm's q, the spreads and rho as the note prints them", row("HOMEP") === "0.4432 0.6159" && row("COURSE64") === "0.5259 0.6964" && row("HOME16") === "0.4566 0.6274" && row("H16BYC") === "0.5131 0.6900" &&
        f4(R.spread.plain.errSd) === "0.8560" && f4(R.spread.type.errSd) === "0.7588" && f4(R.spread.plain.meanAbsD) === "0.0022" && f4(R.spread.type.meanAbsD) === "0.0022" && f4(R.rho) === "-0.2717");
    const r5 = L.lines.find((r) => r.kind === "fly" && r.arm === "HOME16" && r.s === 5), again = E.flyOne("HOME16", 5, F);
    ok("!! HOME16 draw 5 flown again here on the 100 lives in both scenes: the record's numbers to the bit", J(again) === J(r5));
    const note = src("brain/FLY_CORRECTION_TRACKS_WIP.md").replace(/\s+/g, " "), back = src("brain/BACKLOG_2026-11-12_BRAIN_PROJECTS.md");
    ok("!! the note's section 9 says it: the file and its hash, K's word, the table, the expectation, rho, the two-sets rule's reading of it, and that the question is not closed; the backlog row DONE",
        /## 9\. The result \(the whole results file committed unread at 07fcb08a2, then read once\)/.test(note) && /sha256 461ca8c0b602cddc/.test(note) && note.includes("**K: " + E.WORDS[0] + "** (48 above, 0 below, p 7.105e-15)") &&
        ["| HOMEP | 0.4432 | 0.6159 |", "| COURSE64 | 0.5259 | 0.6964 |", "| HOME16 | 0.4566 | 0.6274 |", "| H16BYC | 0.5131 | 0.6900 |"].every((r) => note.includes(r)) && /\*\*The expectation came\*\* \(BETTER, 70\)/.test(note) &&
        /is -0\.2717\.\*\*/.test(note) && /K is one set's word, so it is reported as a description, not a result/.test(note) && /\*\*The plain scene's corrections are not noise\*\*/.test(note) &&
        /\| `fly-correction-tracks` \|[^\n]*DONE 2026-11-28[^\n]*K BETTER \(48 of 48\)[^\n]*the question is not closed/.test(back));
});

// 2026-12-02 (definitionGates, the v4937 publish merge): named by rows that hold them.
ok("parseArgs is the scene-tally round's command words: run (with --jobs N), read, and nothing else", J(E.parseArgs(["run"])) === J(TS.parseArgs(["run"])) && J(E.parseArgs(["read"])) === J({ cmd: "read" }) &&
    J(E.parseArgs(["run", "--jobs", "2"])) === J(TS.parseArgs(["run", "--jobs", "2"])) && E.parseArgs(["bogus"]) === null && E.parseArgs([]) === null);

console.log(`\nflyCorrectionTracks-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
