// WebGLEngine/tools/ship/flyTallyWide-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyTallyWide-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- it flies 2 lives of its own, and it starts no process)
//
// THE GATE OF THE WIDER-GRID ROUND (registered in brain/FLY_TALLY_WIDE_WIP.md before tools/ship/flyTallyWide.mjs and tools/ship/takeFlyTallyWide.mjs existed): the corrected tally at
// larger g, chosen on DEV and read on TWO held sets, a result only when both agree.
//
//   1  THE ROUND'S NUMBERS      the flies, DEV, HELD-A and HELD-B (disjoint, none an earlier round's), the 15 settings, the old setting; the registration says the same
//   2  THE FLYING               a held record's four numbers are each its own flight in the 26-type scene
//   3  THE RECORDS              DEV and its choice, both held sets, W and V on each, the both-sets rule (NOT REPRODUCED), V not read at the old setting; the broken sets
//   4  THE COMMAND              it is this round's; DEV once, HELD only at a committed choice; no flight of the round's, no process
//   5  THE VERDICT              the DEV and HELD files by their hashes; the choice and the 15 means; W and V on each set and both; HOME16 draw 9 re-flown on HELD-B to the bit (about two minutes); the note and the backlog say it
// VERDICT SABOTAGES (2026-11-28, after the reading): V1 the note says V a result 1 | V2 the note's table moves the gap closed 1 | V3 the note drops that the lives carry V 1 |
//   V4 the backlog row says V reproduced 1 | V5 the re-flight's perfect tally on today's tally 2. Section 4's no-flight rule now covers sections 1 to 4; the verdict may re-fly HOME16 draw 9 alone.
//
// SABOTAGED through the byte-safe runner (each restored, sha256 identical):
//   W1 the choice takes the last of a tie: 1 red
//   W2 the chosen flight flies the old setting: 1 red
//   W3 the both-sets rule takes HELD-A's word: 2 red
//   W4 V read at the old setting: 1 red
//   W5 HELD's setting check reads tau only: 1 red
//   W6 the recheck compares today's tally only: 1 red
//   W7 DEV's choice check reads g only: 1 red
//   W8 a fly twice passes: 1 red
//   W9 the gap closed is over the perfect home: 1 red
//   W10 HELD-B flies HELD-A's lives: 1 red
//   W11 DEV may be flown twice: 1 red
//   W12 the recheck flies HELD-B: 0 red -- A FINDING: section 4 read the recheck's record but not the job it runs; it now names jobA, and W12 re-run went 1 red
//   W13 the bare job is a word: 1 red
//   W14 W is read against the old setting: 2 red
//   W15 tau out of order: 3 red
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as E from "./flyTallyWide.mjs";
import * as G from "./flyTallyCorrect.mjs";
import * as TS from "./flySceneTally.mjs";
import * as S from "./flySceneTypes.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import * as FS from "./flyTallyShare.mjs";
import * as LS from "./flyLifeSets.mjs";
import { CorrectingTally } from "../../brain/rl/correctingTally.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const TWO = [880711, 880712];
const F = Object.fromEntries(Object.entries(E.FILES).map(([k, f]) => [k, E.fileOf(fs.readFileSync(path.join(ENG, f)))]));

console.log("flyTallyWide-selfcheck -- the wider-grid round (the corrected tally at larger g, read on two held sets): the numbers, the flying, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the compass-noise round's 48 flies, alpha 0.01, this round's own DEV and HELD files, the corrected-tally round's files as its own", E.SEEDS === G.SEEDS && E.ARMS === G.ARMS && E.ALPHA === 0.01 && E.FILES === G.FILES &&
        E.DEV_RESULTS === "brain/flyTallyWideDev.jsonl" && E.RESULTS === "brain/flyTallyWideRound.jsonl");
    const earlier = new Set([...TS.AUDIT, ...FS.FRESH, ...G.DEV, ...G.HELD, ...LS.LIVES, ...Array.from({ length: 30 }, (_, k) => 90000001 + 7919 * k)]), all = [...E.DEV, ...E.HELD_A, ...E.HELD_B];
    ok("!! DEV 50 at 130000001, HELD-A 200 at 140000001, HELD-B 200 at 150000001 (step 7919): disjoint, and none of any earlier round's lives", E.DEV.length === 50 && E.DEV[0] === 130000001 && E.HELD_A.length === 200 &&
        E.HELD_A[0] === 140000001 && E.HELD_B.length === 200 && E.HELD_B[0] === 150000001 && new Set(all).size === 450 && !all.some((x) => earlier.has(x)));
    ok("!! the 15 settings: g in 2, 3, 4, 6, 8 and tau in 100, 175, 250, g then tau upward; the old setting is g 2, tau 175", E.GRID.length === 15 && J(E.GRID[0]) === J({ g: 2, tau: 100 }) && J(E.GRID[1]) === J({ g: 2, tau: 175 }) &&
        J(E.GRID[14]) === J({ g: 8, tau: 250 }) && J(E.OLD) === J({ g: 2, tau: 175 }));
    const note = src("brain/FLY_TALLY_WIDE_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the three sets, the 15 settings, W and V on each held set, a result only when both agree, the expectations",
        /\*\*DEV: 50 lives, seeds 130000001 \+ 7919 k\. HELD-A: 200 lives, seeds 140000001 \+ 7919 k\. HELD-B: 200 lives, seeds 150000001 \+ 7919 k\.\*\*/.test(note) &&
        /g in \{2, 3, 4, 6, 8\} and tau in \{100, 175, 250\}: 15 settings/.test(note) && /\*\*A reading is a result only when HELD-A and HELD-B give the same word\*\*/.test(note) &&
        /DEV chooses g above 2: about 60\. W: BETTER on both sets, about 85\./.test(note));
});

console.log("\n2. THE FLYING (on 2 lives of the gate's own)");
section(() => {
    const c = N.committedOf("HOME16", 4, F), inner = () => T.flyOf("HOMEP", 4, c.weights), at = { g: 4, tau: 100 }, h = E.heldOne("HOME16", 4, F, at, "A", TWO);
    ok("!! A HELD RECORD'S FOUR NUMBERS ARE EACH ITS OWN FLIGHT IN THE 26-TYPE SCENE: today's tally (homeIn), the chosen setting, g 2 tau 175, and the perfect tally (trueIn)",
        h.set === "A" && h.weightsHash === c.weightsHash && h.own === S.homeIn(inner(), TWO, "type") && h.chosen === G.homeOf(() => new CorrectingTally(inner(), 4, 100), TWO, "type") &&
        h.old === G.homeOf(() => new CorrectingTally(inner(), 2, 175), TWO, "type") && h.perfect === TS.trueIn(inner(), TWO, "type") && h.chosen !== h.old, J(h));
    ok("and the set it names is the set it was flown on: B is HELD-B unless lives are given", /lives = set === "A" \? HELD_A : HELD_B/.test(src("tools/ship/flyTallyWide.mjs")));
});

console.log("\n3. THE RECORDS (made here)");
section(() => {
    const wh = (a, s) => F.types.lines.find((r) => r.kind === "fly" && r.arm === a && r.s === s).weightsHash;
    const devOf = (bump) => E.ARMS.flatMap((a) => E.SEEDS.map((s) => ({ kind: "dev", arm: a, s, weightsHash: wh(a, s), means: E.GRID.map((_, i) => 0.6 + (i === bump ? 0.01 : 0)) })));
    const withChoice = (dv) => { const ch = E.choose(dv); return [...dv, { kind: "choice", g: ch.g, tau: ch.tau, means: ch.means }]; };
    const dev = withChoice(devOf(6)), devOld = withChoice(devOf(1));
    ok("!! the choice is the highest of the 15 means: setting 6 lifted is g 4, tau 100; setting 1 is g 2, tau 175; all equal is g 2, tau 100", E.choose(dev).g === 4 && E.choose(dev).tau === 100 && E.choose(devOld).g === 2 && E.choose(devOld).tau === 175 &&
        J([E.choose(devOf(-1)).g, E.choose(devOf(-1)).tau]) === J([2, 100]) && E.checkDev(dev, F).length === 0, E.checkDev(dev, F).join("; "));
    const held = (dA, dB, at = { g: 4, tau: 100 }) => { const fl = (set, d) => E.ARMS.flatMap((a) => E.SEEDS.map((s) => ({ kind: "fly", set, arm: a, s, weightsHash: wh(a, s), own: 0.6, chosen: 0.6 + d.w, old: 0.6 + d.w - d.v, perfect: 0.96 })));
        const A = fl("A", dA), f1 = A[0]; return [{ kind: "held", g: at.g, tau: at.tau }, ...A, ...fl("B", dB), { kind: "recheck", set: "A", arm: "HOMEP", s: 1, own: f1.own, chosen: f1.chosen, old: f1.old, perfect: f1.perfect }]; };
    const same = held({ w: 0.03, v: 0.01 }, { w: 0.03, v: 0.01 });
    ok("!! the made records pass the checks: DEV and its choice, both held sets of 48 once each at that choice, HOMEP draw 1 the same twice on HELD-A", E.checkRecords(same, dev, F).length === 0, E.checkRecords(same, dev, F).join("; "));
    const R = E.reading(same, dev, F);
    ok("!! W and V on each set: chosen above today's and above g 2 tau 175 on all 48, both BETTER on both sets -- so both are results; the gap closed is 0.03 over 0.36", R.W === E.WORDS.W[0] && R.V === E.WORDS.V[0] &&
        R.sets.A.W.above === 48 && R.sets.B.V.above === 48 && Math.abs(R.sets.A.closed - 0.03 / 0.36) < 1e-12);
    const split = E.reading(held({ w: 0.03, v: 0.01 }, { w: 0.03, v: 0 }), dev, F);
    ok("!! THE BOTH-SETS RULE: V BETTER on HELD-A and CANNOT on HELD-B is NOT REPRODUCED, while W, the same on both, is a result", split.V === E.NOT_REPRODUCED && split.sets.A.V.word === E.WORDS.V[0] && split.sets.B.V.word === E.WORDS.V[2] && split.W === E.WORDS.W[0]);
    const oldR = E.reading(held({ w: 0.03, v: 0 }, { w: 0.03, v: 0 }, { g: 2, tau: 175 }), devOld, F);
    ok("!! when DEV chooses g 2, tau 175 itself, V is not read on either set", oldR.V === null && oldR.sets.A.V === null && oldR.W === E.WORDS.W[0]);
    const bad = (f, d = dev) => { const v = JSON.parse(J(same)); f(v); return E.checkRecords(v, d, F); }, at = (v, set, a, s) => v.find((r) => r.kind === "fly" && r.set === set && r.arm === a && r.s === s);
    const devBad = (f) => { const v = JSON.parse(J(dev)); f(v); return E.checkRecords(same, v, F); };
    const cases = [["a HELD-B fly missing", () => bad((v) => v.splice(v.indexOf(at(v, "B", "HOME16", 4)), 1)), /HELD-B: HOME16 draw 4 is there 0 times/],
        ["a HELD-A fly twice", () => bad((v) => v.push(JSON.parse(J(at(v, "A", "COURSE64", 2))))), /HELD-A: COURSE64 draw 2 is there 2 times/],
        ["another fly's weights", () => bad((v) => { at(v, "A", "H16BYC", 7).weightsHash = at(v, "A", "HOMEP", 7).weightsHash; }), /HELD-A: H16BYC draw 7 is not its arm's committed weights/],
        ["a score past 1", () => bad((v) => { at(v, "B", "HOMEP", 9).chosen = 1.01; }), /HELD-B: HOMEP draw 9 does not hold/], ["HELD at another setting", () => bad((v) => { v[0].g = 6; }), /HELD was not flown at the DEV file's choice/],
        ["no second flight", () => bad((v) => v.pop()), /flown a second time on HELD-A/], ["a second flight that differs", () => bad((v) => { v[v.length - 1].old += 1e-9; }), /flown a second time/],
        ["a DEV fly with 14 settings", () => devBad((v) => { v[3].means.pop(); }), /does not hold a home for each of the 15 settings/], ["DEV's choice not the highest", () => devBad((v) => { v[v.length - 1].tau = 250; }), /is not the highest/]];
    const f2 = cases.filter(([, f, re]) => !f().some((m) => re.test(m))).map(([n]) => n);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    const LL = E.readingLines(R), LS2 = E.readingLines(split);
    ok("readingLines prints the checks, the setting, each set's means, W and V, and the both-sets words", /^the checks hold/.test(LL[0]) && LL.some((l) => /g 4, tau 100/.test(l)) && LS2.some((l) => /V on both sets: NOT REPRODUCED/.test(l)));
});

console.log("\n4. THE COMMAND");
section(() => {
    const st = (f) => { const p = path.join(ENG, f); return fs.existsSync(p) ? `${fs.statSync(p).size}/${fs.statSync(p).mtimeMs}` : "absent"; }, before = [st(E.RESULTS), st(E.DEV_RESULTS)].join(" ");
    ok("!! the command's words: dev, run (each with --jobs N), read, devjob/jobA/jobB ARM S -- and others, the bare job among them, are not words",
        J(E.parseArgs(["dev"])) === J({ cmd: "dev", jobs: 4 }) && J(E.parseArgs(["jobB", "HOME16", "3"])) === J({ cmd: "jobB", arm: "HOME16", s: 3 }) && J(E.parseArgs(["read"])) === J({ cmd: "read" }) &&
        [[], ["bogus"], ["job", "HOMEP", "1"], ["jobA", "HOMET", "1"], ["dev", "--jobs", "0"]].every((a) => E.parseArgs(a) === null));
    const csrc = src("tools/ship/takeFlyTallyWide.mjs");
    ok("!! the command is this round's: DEV once and only the choice printed; HELD only when the DEV file passes its checks, at its choice, on both sets, with HOMEP draw 1 a second time on HELD-A",
        /from "\.\/flyTallyWide\.mjs"/.test(csrc) && /if \(have\.some\(\(r\) => r\.kind === "choice"\)\) \{ console\.error\(`\$\{PF\.DEV_RESULTS\} already holds its choice: DEV is flown once`\)/.test(csrc) &&
        /if \(db\.length\) \{ console\.error\(`the DEV file is not ready/.test(csrc) && /for \(const set of \["A", "B"\]\)/.test(csrc) && /\{ kind: "held", g: at\.g, tau: at\.tau \}/.test(csrc) &&
        /\[\["jobA", "HOMEP", String\(PF\.SEEDS\[0\]\)\], \(rec\) => \(\{ kind: "recheck", set: "A", arm: rec\.arm, s: rec\.s, own: rec\.own, chosen: rec\.chosen, old: rec\.old, perfect: rec\.perfect/.test(csrc) && /no score is printed/.test(csrc));
    const me = src("tools/ship/flyTallyWide-selfcheck.mjs"), cut = me.indexOf("console.log(\"\\n5. THE VERDICT"), pre = me.slice(0, cut), post = me.slice(cut);
    ok("!! THIS GATE FLIES NOTHING OF THE ROUND'S BEFORE ITS VERDICT AND LEAVES ITS FILES AS THEY WERE: in sections 1 to 4 no devOne and one heldOne on its own 2 lives; the verdict re-flies one committed fly on HELD-B, HOME16 draw 9, and nothing else; no process",
        cut > 0 && !/E\.devOne\(/.test(me) && [...pre.matchAll(/E\.heldOne\(([^)]*)\)/g)].every((m) => /, TWO$/.test(m[1])) && J([...post.matchAll(/E\.heldOne\(([^)]*)\)/g)].map((m) => m[1])) === J(['"HOME16", 9, F, { g: R.at.g, tau: R.at.tau }, "B"']) && !/import[^;]*child_process/.test(me) && [st(E.RESULTS), st(E.DEV_RESULTS)].join(" ") === before);
});

console.log("\n5. THE VERDICT (DEV committed at 7dce2accd, HELD committed unread at 117824435, then read once; HOME16 draw 9 flown four ways again here on HELD-B, about two minutes)");
section(() => {
    const DS = "f93f6e0d9e8ba7569e3cc068398cc837424fc434db7708c419edcbf7bd2ec6df", HS = "505494b05e36798779e76cf2b5c03bfb92b59c27a869baf1aa833c7d95908628";
    const D = E.fileOf(fs.readFileSync(path.join(ENG, E.DEV_RESULTS))), L = E.fileOf(fs.readFileSync(path.join(ENG, E.RESULTS))), R = E.reading(L.lines, D.lines, F), f4 = (x) => x.toFixed(4);
    ok("!! THE FILES ARE THE ONES COMMITTED (DEV sha256 f93f6e0d..., 49 records; HELD sha256 505494b0..., 98 records, committed unread); the checks hold", D.sha256 === DS && D.lines.length === 49 && L.sha256 === HS && L.lines.length === 98 && R.checks.length === 0, R.checks.join("; "));
    ok("!! DEV CHOSE g 2, tau 100, and every larger g found home worse at every tau: the 15 means as the note prints them", R.at.g === 2 && R.at.tau === 100 &&
        R.at.means.map(f4).join(" ") === "0.6708 0.6660 0.6462 0.6505 0.6377 0.6164 0.6281 0.6014 0.5796 0.5724 0.5341 0.5016 0.5230 0.4885 0.4542");
    const A = R.sets.A, B = R.sets.B, m = (s) => ["own", "chosen", "old", "perfect"].map((k) => f4(s.means[k])).join(" ") + " " + f4(s.closed);
    ok("!! W BETTER ON BOTH (47 of 48, p 3.482e-13; 46 of 48, p 8.363e-12): A RESULT. V BETTER ON HELD-A (45 above, 3 below, p 1.313e-10) AND WORSE ON HELD-B (1 above, 47 below, p 3.482e-13): NOT REPRODUCED",
        R.W === E.WORDS.W[0] && A.W.above === 47 && A.W.p.toExponential(3) === "3.482e-13" && B.W.above === 46 && B.W.p.toExponential(3) === "8.363e-12" && R.V === E.NOT_REPRODUCED &&
        A.V.word === E.WORDS.V[0] && A.V.above === 45 && A.V.below === 3 && A.V.p.toExponential(3) === "1.313e-10" && B.V.word === E.WORDS.V[1] && B.V.above === 1 && B.V.below === 47 && B.V.p.toExponential(3) === "3.482e-13");
    ok("the means the note's table prints, and the gap closed on each set", m(A) === "0.6067 0.6415 0.6336 0.9464 0.1025" && m(B) === "0.5960 0.6262 0.6389 0.9510 0.0851");
    const r9 = L.lines.find((r) => r.kind === "fly" && r.set === "B" && r.arm === "HOME16" && r.s === 9), again = E.heldOne("HOME16", 9, F, { g: R.at.g, tau: R.at.tau }, "B");
    ok("!! HOME16 draw 9 flown four ways again here on the 200 HELD-B lives at the chosen setting: the record's four numbers to the bit", J(again) === J(r9));
    const note = src("brain/FLY_TALLY_WIDE_WIP.md").replace(/\s+/g, " "), back = src("brain/BACKLOG_2026-11-12_BRAIN_PROJECTS.md");
    ok("!! the note's section 9 says it: the files and hashes, the choice and that larger g was worse, the table, both words and which expectations came, and that the lives carry V; the backlog row DONE",
        /## 9\. The result \(the DEV file committed at 7dce2accd, then the whole HELD file committed unread at 117824435, then read once\)/.test(note) && /sha256 f93f6e0d9e8ba756/.test(note) && /sha256 505494b05e367987/.test(note) &&
        /\*\*DEV chose g 2, tau 100\.\*\* Every larger g found home worse, at every tau/.test(note) && /\*\*The expectation that DEV would choose g above 2 \(about 60\) did not come\*\*/.test(note) &&
        ["| HELD-A | 0.6067 | 0.6415 | 0.6336 | 0.9464 | 0.1025 |", "| HELD-B | 0.5960 | 0.6262 | 0.6389 | 0.9510 | 0.0851 |"].every((r) => note.includes(r)) && note.includes("**W: " + E.WORDS.W[0] + "**, on both sets") &&
        /\*\*V: NOT REPRODUCED\.\*\* HELD-A: \*\*BETTER\*\*/.test(note) && /it is the LIVES/.test(note) &&
        /\| `fly-tally-wide` \|[^\n]*DONE 2026-11-28[^\n]*W BETTER on both sets \(a result\); V NOT REPRODUCED/.test(back));
});

console.log(`\nflyTallyWide-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
