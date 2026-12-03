// WebGLEngine/tools/ship/flyLivesCarry-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyLivesCarry-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- it flies 2 lives of its own, and it starts no process)
//
// THE GATE OF THE LIVES-CARRY ROUND (registered in brain/FLY_LIVES_CARRY_WIP.md before tools/ship/flyLivesCarry.mjs and tools/ship/takeFlyLivesCarry.mjs existed): how much of a comparison
// is carried by the lives, and is the lives rule written?
//
//   1  THE ROUND'S NUMBERS      the flies, the 800 lives (none of any earlier round's), the three ways, the rule's thresholds; the registration says the same
//   2  THE FLYING               a life's three numbers are the rounds' own scorers on that life alone, and the kept lives' mean is each scorer over them to the bit
//   3  THE ARITHMETIC           the F tail against exact forms; the decomposition recovers components it was built from; S(L); the rule's corners
//   4  THE RECORDS              made here: the checks, the readings, the broken sets
//   5  THE COMMAND              it is this round's; no flight of the round's, no process
//   6  THE VERDICT              the results file by its hash; both decompositions, S(L), the rule; the life-as-unit tests; COURSE64 draw 2's first 40 lives re-flown to the bit (under a minute); the note and the backlog say it
// VERDICT SABOTAGES (2026-11-29, after the reading): V1 the note's life-unit V written as WORSE 1 | V2 the note drops the reversal accounted for 1 (first SKIPPED: its text was given on one
//   line where the note wraps it; re-run on the exact text) | V3 the note's table moves W's S(200) 1 | V4 the audit row dropped from the backlog 1 | V5 the re-flight's tau 175 at tau 100 3.
// SABOTAGE LOG (2026-11-29) -- byte-safe runner, this gate alone, rows red: K1 the lives another round's 1 | K2 the tau 175 flight at tau 100 2 | K3 today's tally flown corrected 2 |
//   K4 MS_life without the 48 2 | K5 s2_life over the lives 1 | K6 the F test's degrees of freedom swapped 0 -- A FINDING: both fixtures sat so deep in a tail that either order passed; p is
//   now pinned to fUpper(F, life df, interaction df) and the two orders are told apart at F 1.15, K6 again 1 | K7 S(L) without the interaction 1 | K8 the rule OR 1 | K9 the rule at 400 lives 1 |
//   K10 the whole-set check one way only 1 | K11 the recheck two ways only 1 | K12 Lanczos at 6.5 3 | K13 the incomplete beta without its symmetry swap 0 -- A FINDING: no checked point
//   took the swapped path; I_x(a, 1) = x^a and I_x(1, b) = 1 - (1 - x)^b above the swap point, K13 again 1 | K14 W read against tau 175 1 | K15 the whole-set check's tau 175 at tau 100 1 |
//   K16 an expectation moved 1.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as E from "./flyLivesCarry.mjs";
import * as G from "./flyTallyCorrect.mjs";
import * as TS from "./flySceneTally.mjs";
import * as S from "./flySceneTypes.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import * as FS from "./flyTallyShare.mjs";
import * as LS from "./flyLifeSets.mjs";
import * as W from "./flyTallyWide.mjs";
import * as CT from "./flyCorrectionTracks.mjs";
import * as TT from "./flyTallyTrained.mjs";
import { CorrectingTally } from "../../brain/rl/correctingTally.mjs";
import { signTest } from "./voxelHome.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const TWO = [881111, 881112];
const F = Object.fromEntries(Object.entries(E.FILES).map(([k, f]) => [k, E.fileOf(fs.readFileSync(path.join(ENG, f)))]));

console.log("flyLivesCarry-selfcheck -- the lives-carry round (how much of a comparison do the lives carry?): the numbers, the flying, the arithmetic, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the compass-noise round's 48 flies, alpha 0.01, the three ways, this round's own results file", E.SEEDS === TS.SEEDS && E.ARMS === TS.ARMS && E.ALPHA === 0.01 && J(E.WAYS) === J(["t100", "t175", "own"]) &&
        E.RESULTS === "brain/flyLivesCarryRound.jsonl" && E.FILES === G.FILES && E.SCENE_TALLY_SHA256 === G.SCENE_TALLY_SHA256);
    const earlier = new Set([...TS.AUDIT, ...FS.FRESH, ...G.DEV, ...G.HELD, ...LS.LIVES, ...W.DEV, ...W.HELD_A, ...W.HELD_B, ...CT.LIVES, ...TT.HELD_A, ...TT.HELD_B, ...T.AUDIT,
        ...Array.from({ length: 50 }, (_, k) => 30000001 + 7919 * k), ...Array.from({ length: 30 }, (_, k) => 90000001 + 7919 * k)]);
    ok("!! 800 FRESH LIVES at 190000001 (step 7919), none of any earlier round's", E.LIVES.length === 800 && E.LIVES[0] === 190000001 && E.LIVES[799] === 190000001 + 7919 * 799 && new Set(E.LIVES).size === 800 && !E.LIVES.some((x) => earlier.has(x)));
    ok("!! the rule's thresholds: written when the lives carry V at alpha 0.01 and S(200) for V is above 0.5", J(E.RULE) === J({ shareAbove: 0.5, at: 200 }));
    const note = src("brain/FLY_LIVES_CARRY_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the lives, the three ways, the components and S(L), the rule, the expectations, and the amendment naming the F tail",
        /\*\*800 fresh lives, seeds 190000001 \+ 7919 k\*\*/.test(note) && /\*\*V = \(g 2, tau 100\) less \(g 2, tau 175\); W = \(g 2, tau 100\) less today's tally\.\*\*/.test(note) &&
        /\*\*s2_life = \(MS_life - MS_int\) \/ 48, s2_fly = \(MS_fly - MS_int\) \/ 800, s2_int = MS_int\*\*/.test(note) && /\*\*If L reads THE LIVES CARRY IT for V and S\(200\) for V is above 0\.5, the lives rule is written\*\*/.test(note) &&
        /\*\*The lives rule written: about 75\.\*\*/.test(note) && /\*\*AMENDED 2026-11-29, after registering and before any code: `math\/ratioDist\.js` regIncBeta, named here at first, returns NaN/.test(note));
});

console.log("\n2. THE FLYING (on 2 lives of the gate's own)");
section(() => {
    const c = N.committedOf("H16BYC", 6, F), inner = () => T.flyOf("HOMEP", 6, c.weights), r = E.perLife("H16BYC", 6, F, TWO);
    ok("!! A LIFE'S THREE NUMBERS ARE THE ROUNDS' OWN SCORERS ON THAT LIFE ALONE: g 2 tau 100 and g 2 tau 175 (homeOf with the corrected tally), today's tally (homeIn), each in the 26-type scene",
        r.weightsHash === c.weightsHash && TWO.every((x, i) => r.t100[i] === G.homeOf(() => new CorrectingTally(inner(), 2, 100), [x], "type") && r.t175[i] === G.homeOf(() => new CorrectingTally(inner(), 2, 175), [x], "type") &&
            r.own[i] === S.homeIn(inner(), [x], "type")) && r.t100[0] !== r.t175[0], J(r));
    const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
    ok("!! and the kept lives' mean is each way's scorer over the same lives to the bit (what the whole-set check holds the round to)", mean(r.t100) === G.homeOf(() => new CorrectingTally(inner(), 2, 100), TWO, "type") &&
        mean(r.t175) === G.homeOf(() => new CorrectingTally(inner(), 2, 175), TWO, "type") && mean(r.own) === S.homeIn(inner(), TWO, "type"));
});

console.log("\n3. THE ARITHMETIC");
section(() => {
    const ex = [0.5, 1, 2, 4.6].every((f) => Math.abs(E.fUpper(f, 2, 40) - Math.pow(1 + 2 * f / 40, -20)) < 1e-12) && Math.abs(E.fUpper(1.3, 2, 37553) / Math.pow(1 + 2 * 1.3 / 37553, -37553 / 2) - 1) < 1e-10;
    ok("!! THE F TAIL IS EXACT WHERE IT CAN BE CHECKED: at d1 = 2, P(F > f) = (1 + 2 f / d2)^(-d2 / 2) -- to 1e-12 at d2 40, and to 1e-10 relative at the round's 37553, where log Gamma near 1e5 leaves about eleven digits (measured: 1.1e-11)", ex);
    ok("!! the incomplete beta's symmetry, I_x(a, b) + I_(1-x)(b, a) = 1, at the round's sizes too; log Gamma at 10 and 0.5", Math.abs(E.regIncBeta(0.37, 2.2, 3.7) + E.regIncBeta(0.63, 3.7, 2.2) - 1) < 1e-12 &&
        Math.abs(E.regIncBeta(0.979, 18776.5, 399.5) + E.regIncBeta(0.021, 399.5, 18776.5) - 1) < 1e-10 && Math.abs(E.lnGamma(10) - Math.log(362880)) < 1e-12 && Math.abs(E.lnGamma(0.5) - 0.5 * Math.log(Math.PI)) < 1e-12);
    const above = [[0.9, 3], [0.97, 50], [0.999, 400]].every(([x, aa]) => x > (aa + 1) / (aa + 3) && Math.abs(E.regIncBeta(x, aa, 1) - Math.pow(x, aa)) < 1e-12) &&
        [[0.6, 4], [0.9, 30]].every(([x, bb]) => Math.abs(E.regIncBeta(x, 1, bb) - (1 - Math.pow(1 - x, bb))) < 1e-12);
    ok("!! AND ABOVE THE SWAP POINT, where the continued fraction is turned round: I_x(a, 1) = x^a and I_x(1, b) = 1 - (1 - x)^b, exactly", above);
    const wh = (f, d1, d2) => { const z = (Math.cbrt(f) * (1 - 2 / (9 * d2)) - (1 - 2 / (9 * d1))) / Math.sqrt(2 / (9 * d1) + Math.cbrt(f) ** 2 * 2 / (9 * d2)); const t = 1 / (1 + 0.3275911 * Math.abs(z / Math.SQRT2));
        const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2); return 0.5 * (1 - (z >= 0 ? y : -y)); };
    const fs1 = [0.9, 1, 1.05, 1.1, 1.2].map((f) => [E.fUpper(f, 799, 37553), wh(f, 799, 37553)]);
    ok("!! and at (799, 37553) it agrees with the Wilson-Hilferty approximation to within 1e-3 of each value, near 1 and in the tail", fs1.every(([a, b]) => Math.abs(a - b) < 1e-3 * Math.max(a, 1e-4) + 1e-6), J(fs1));
    // a table built from known parts: d(f, l) = a_l + b_f + e(f, l), the a, b and e drawn so their variances are known in the population
    let x = 11; const r = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296 - 0.5; };
    const nf = 48, nl = 800, a = Array.from({ length: nl }, () => 0.2 * r()), b = Array.from({ length: nf }, () => 0.1 * r()), tab = b.map((bf) => a.map((al) => al + bf + 0.05 * r()));
    const A = E.anova(tab), u = (s) => s * s / 12, noLife = E.anova(b.map((bf) => a.map(() => bf + 0.05 * r())));
    // the F test's p is the upper tail on (life, interaction) degrees of freedom, in that order: the two orders differ by far at a moderate F
    const noLifeP = () => noLife.p === E.fUpper(noLife.F, 799, 37553) && E.fUpper(1.15, 37553, 799) / E.fUpper(1.15, 799, 37553) > 1.3;   // 0.00360 against 0.00223   // a uniform on (-s/2, s/2) has variance s^2 / 12
    ok("!! THE DECOMPOSITION RECOVERS THE PARTS IT WAS BUILT FROM: life 0.2^2/12, fly 0.1^2/12, interaction 0.05^2/12, each within a fifth; the life part is significant", Math.abs(A.s2Life / u(0.2) - 1) < 0.2 &&
        Math.abs(A.s2Fly / u(0.1) - 1) < 0.35 && Math.abs(A.s2Int / u(0.05) - 1) < 0.05 && A.p < 1e-12 && A.dfLife === 799 && A.dfFly === 47 && A.dfInt === 799 * 47 &&
        A.p === E.fUpper(A.F, 799, 799 * 47) && noLifeP(), `life ${A.s2Life}, fly ${A.s2Fly}, int ${A.s2Int}`);

    ok("!! with no life part the F test does not find one, and S(200) is near 0", noLife.p > 0.01 && noLife.share(200) < 0.05, `p ${noLife.p}, S ${noLife.share(200)}`);
    const grand = tab.flat().reduce((s, v) => s + v, 0) / (nf * nl), colM = a.map((_, l) => tab.reduce((s, row) => s + row[l], 0) / nf);
    ok("!! MS_life is 48 times the variance of the lives' means (df 799), computed here a second way", Math.abs(A.msLife - nf * colM.reduce((s, m) => s + (m - grand) ** 2, 0) / (nl - 1)) < 1e-12 * A.msLife);
    const sh = A.share(200), want = (A.s2Life / 200) / (A.s2Life / 200 + A.s2Fly / 48 + A.s2Int / (48 * 200));
    ok("!! S(L) is the life part of a set's mean variance over the whole: s2_life / L over s2_life / L + s2_fly / 48 + s2_int / (48 L); and the set's sd is its root", Math.abs(sh - want) < 1e-12 &&
        Math.abs(A.setSd(200) - Math.sqrt(A.s2Life / 200 + A.s2Fly / 48 + A.s2Int / (48 * 200))) < 1e-15 && A.share(800) > A.share(100) === false);
    const R = (p, s) => E.ruleWritten({ p, share: () => s });
    ok("!! THE RULE'S CORNERS: written only when the lives carry V (p at most 0.01) AND S(200) is above 0.5", R(0.001, 0.6) && !R(0.02, 0.9) && !R(0.001, 0.5) && !R(0.5, 0.1) && R(0.01, 0.51));
});

console.log("\n4. THE RECORDS (made here)");
section(() => {
    const wh = (a, s) => F.types.lines.find((r) => r.kind === "fly" && r.arm === a && r.s === s).weightsHash, n = E.LIVES.length;
    let x = 5; const r = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    const lifeV = Array.from({ length: n }, () => 0.1 * (r() - 0.5)), base = Array.from({ length: n }, () => 0.3 + 0.4 * r());
    const fl = E.ARMS.flatMap((a) => E.SEEDS.map((s) => { const t175 = base.map((v) => v + 0.02 * (r() - 0.5)); return { kind: "fly", arm: a, s, weightsHash: wh(a, s), t175, t100: t175.map((v, l) => v + lifeV[l] + 0.005 * (r() - 0.5)), own: t175.map((v) => v - 0.03) }; }));
    const f1 = fl[0], mean = (v) => v.reduce((p, q) => p + q, 0) / v.length;
    const made = [{ kind: "whole", arm: "HOMEP", s: 1, t100: mean(f1.t100), t175: mean(f1.t175), own: mean(f1.own) }, ...fl, { kind: "recheck", arm: "HOMEP", s: 1, t100: f1.t100, t175: f1.t175, own: f1.own }];
    ok("!! the made records pass the checks: 48 flies once, a home per life three ways, the whole-set check, HOMEP draw 1 the same twice", E.checkRecords(made, F).length === 0, E.checkRecords(made, F).join("; "));
    const R = E.reading(made, F);
    ok("!! a table whose V is mostly the lives reads THE LIVES CARRY IT with S(200) high, and the rule is written", R.V.word === E.WORDS[0] && R.V.S200 > 0.9 && R.rule === true, `S200 ${R.V.S200}`);
    ok("and W, here the same life part with a constant 0.03 added, is read the same way, its mean the W the table was made with", R.W.word === E.WORDS[0] && Math.abs(R.W.grand - (R.V.grand + 0.03)) < 1e-9);
    const bad = (f) => { const v = JSON.parse(J(made)); f(v); return E.checkRecords(v, F); }, at = (v, a, s) => v.find((q) => q.kind === "fly" && q.arm === a && q.s === s);
    const cases = [["a fly missing", (v) => v.splice(v.indexOf(at(v, "HOME16", 4)), 1), /HOME16 draw 4 is there 0 times/], ["another fly's weights", (v) => { at(v, "H16BYC", 7).weightsHash = at(v, "HOMEP", 7).weightsHash; }, /H16BYC draw 7 is not its arm's committed weights/],
        ["a way with 799 lives", (v) => { at(v, "HOMEP", 9).own.pop(); }, /HOMEP draw 9 does not hold a home for each of the 800 lives/], ["a home past 1", (v) => { at(v, "COURSE64", 3).t175[10] = 1.5; }, /COURSE64 draw 3 does not hold/],
        ["no whole-set check", (v) => v.shift(), /whole-set check is there 0 times/], ["the whole-set check one way off", (v) => { v[0].t175 += 1e-15; }, /not each way's own scorer/],
        ["no second flight", (v) => v.pop(), /flown a second time/], ["a second flight that differs in one way", (v) => { v[v.length - 1].own = v[v.length - 1].own.map((q, i) => (i === 5 ? q + 1e-9 : q)); }, /flown a second time/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([nm]) => nm);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    const G1 = { ...F, sceneTally: { sha256: "0".repeat(64), lines: F.sceneTally.lines } };
    ok("!! the scene-tally round's file is weighed first: another refused by its hash, every reading null", /scene-tally round's file is not the one committed/.test(E.checkRecords(made, G1)[0]) && E.reading(made, G1).V === null);
    const LL = E.readingLines(R);
    ok("readingLines prints the checks, both decompositions, both words, S(L) and the rule", /^the checks hold/.test(LL[0]) && LL.filter((l) => /^  L: F /.test(l)).length === 2 && LL.some((l) => /S\(200\)/.test(l)) && /THE LIVES RULE IS WRITTEN/.test(LL[LL.length - 1]));
});

console.log("\n5. THE COMMAND");
section(() => {
    const file = path.join(ENG, E.RESULTS), stateOf = () => (fs.existsSync(file) ? `${fs.statSync(file).size}/${fs.statSync(file).mtimeMs}` : "absent"), before = stateOf();
    const csrc = src("tools/ship/takeFlyLivesCarry.mjs");
    ok("!! the command is this round's: its library and file, each fly's lives three ways, the whole-set check by each way's own scorer over all 800, HOMEP draw 1 a second time with all three ways kept, no score printed",
        /from "\.\/flyLivesCarry\.mjs"/.test(csrc) && /PF\.perLife\(args\.arm, args\.s, committedFiles\(\)\)/.test(csrc) &&
        /t100: G\.homeOf\(\(\) => new CorrectingTally\(inner\(\), 2, 100\), PF\.LIVES, "type"\), t175: G\.homeOf\(\(\) => new CorrectingTally\(inner\(\), 2, 175\), PF\.LIVES, "type"\), own: S\.homeIn\(inner\(\), PF\.LIVES, "type"\)/.test(csrc) &&
        /\(\{ kind: "recheck", arm: rec\.arm, s: rec\.s, t100: rec\.t100, t175: rec\.t175, own: rec\.own \}\)/.test(csrc) && /no score is printed/.test(csrc));
    const me = src("tools/ship/flyLivesCarry-selfcheck.mjs"), cut = me.indexOf("console.log(\"\\n6. THE VERDICT"), calls = [...me.slice(0, cut).matchAll(/E\.perLife\(([^)]*)\)/g)].map((m) => m[1]);
    const vcalls = [...me.slice(cut).matchAll(/E\.perLife\(([^)]*\)?)\)/g)].map((m) => m[1]);
    ok("!! THIS GATE FLIES NOTHING OF THE ROUND'S BEFORE ITS VERDICT AND LEAVES ITS FILE AS IT WAS: in sections 1 to 5 one perLife on its own 2 lives (none of the round's); the verdict re-flies COURSE64 draw 2's first 40 lives and nothing else; no process",
        cut > 0 && calls.length === 1 && /, TWO$/.test(calls[0]) && J(vcalls) === J(['"COURSE64", 2, F, E.LIVES.slice(0, 40)']) && !TWO.some((q) => E.LIVES.includes(q)) &&
        !/import[^;]*child_process/.test(me) && stateOf() === before);
});

console.log("\n6. THE VERDICT (the results file committed unread at fb8c614e1, then read once; COURSE64 draw 2's first 40 lives flown three ways again here, under a minute)");
section(() => {
    const HS = "3d134c7d78b007f991c9716a38fe76cc6060aec9bd1d13987a84b7973f103806", L = E.fileOf(fs.readFileSync(path.join(ENG, E.RESULTS))), R = E.reading(L.lines, F), f4 = (x) => x.toFixed(4), e = (x) => x.toExponential(3);
    ok("!! THE RESULTS FILE IS THE ONE COMMITTED UNREAD (sha256 3d134c7d...), 50 records; the checks hold", L.sha256 === HS && L.lines.length === 50 && R.checks.length === 0, R.checks.join("; "));
    const row = (A) => [f4(A.grand), e(A.s2Life), e(A.s2Fly), e(A.s2Int), A.F.toFixed(2), f4(A.S100), f4(A.S200), f4(A.S400), f4(A.S800)].join(" ");
    ok("!! THE LIVES CARRY V AND W (p below a double), S(200) 0.9819 AND 0.9789: THE LIVES RULE IS WRITTEN; the table the note prints", R.V.word === E.WORDS[0] && R.W.word === E.WORDS[0] && R.V.p < 1e-300 && R.W.p < 1e-300 && R.rule === true &&
        row(R.V) === "-0.0044 1.011e-2 2.017e-5 4.923e-3 99.60 0.9859 0.9819 0.9739 0.9584" && row(R.W) === "0.0197 3.671e-2 1.406e-4 9.915e-3 178.72 0.9866 0.9789 0.9638 0.9351", row(R.V) + " | " + row(R.W));
    ok("!! a 200-life set's mean V has sd 0.0072, so two sets differ by about 0.0101, against the wider-grid round's 0.0206", f4(R.V.sd200) === "0.0072" && f4(Math.SQRT2 * R.V.sd200) === "0.0101");
    const fl = L.lines.filter((r) => r.kind === "fly"), byLife = (x, y) => signTest(E.LIVES.map((_, l) => fl.reduce((s, r) => s + r[x][l] - r[y][l], 0) / fl.length), 0), byFly = (x, y) => signTest(fl.map((r) => r[x].reduce((s, v, l) => s + v - r[y][l], 0) / E.LIVES.length), 0);
    const lv = byLife("t100", "t175"), lw = byLife("t100", "own"), fv = byFly("t100", "t175"), fw = byFly("t100", "own");
    ok("!! THE LIFE AS THE UNIT: V 375 above, 416 below, 9 ties (p 2.731e-1, CANNOT) where the flies say 8 above, 40 below (p 3.305e-6); W 440 above, 352 below (p 5.189e-3) where the flies say 45 above (p 1.313e-10)",
        lv.above === 375 && lv.below === 416 && lv.ties === 9 && lv.p.toExponential(3) === "2.731e-1" && fv.above === 8 && fv.below === 40 && fv.p.toExponential(3) === "3.305e-6" &&
        lw.above === 440 && lw.below === 352 && lw.ties === 8 && lw.p.toExponential(3) === "5.189e-3" && fw.above === 45 && fw.below === 3 && fw.p.toExponential(3) === "1.313e-10");
    const r2 = fl.find((r) => r.arm === "COURSE64" && r.s === 2), again = E.perLife("COURSE64", 2, F, E.LIVES.slice(0, 40));
    ok("!! COURSE64 draw 2's first 40 lives flown three ways again here: the record's 120 numbers to the bit", again.weightsHash === r2.weightsHash && E.WAYS.every((w) => J(again[w]) === J(r2[w].slice(0, 40))));
    const note = src("brain/FLY_LIVES_CARRY_WIP.md").replace(/\s+/g, " "), back = src("brain/BACKLOG_2026-11-12_BRAIN_PROJECTS.md");
    ok("!! the note's section 10 says it: the file and its hash, the timing job, the table, both words, the rule, the life-as-unit table, and what it does not say; the backlog rows DONE and the audit OPEN",
        /## 10\. The result \(the whole results file committed unread at fb8c614e1, then read once\)/.test(note) && /sha256 3d134c7d78b007f9/.test(note) && /that record was not kept and showed nothing of V or W/.test(note) &&
        ["| V | -0.0044 | 1.011e-2 | 2.017e-5 | 4.923e-3 | 99.60 | 0.9859 | 0.9819 | 0.9739 | 0.9584 |", "| W | +0.0197 | 3.671e-2 | 1.406e-4 | 9.915e-3 | 178.72 | 0.9866 | 0.9789 | 0.9638 | 0.9351 |",
         "| V | 8 above, 40 below, p 3.305e-6 (WORSE) | 375 above, 416 below, 9 ties, p 0.273 (CANNOT) |", "| W | 45 above, 3 below, p 1.313e-10 (BETTER) | 440 above, 352 below, 8 ties, p 5.189e-3 (BETTER) |"].every((r) => note.includes(r)) &&
        /\*\*THE LIVES RULE IS WRITTEN\*\* \(the lives carry V and S\(200\) is above 0\.5\)/.test(note) && /\*\*the decomposition accounts for that round's reversal\.\*\*/.test(note) &&
        /\| `fly-lives-carry` \|[^\n]*DONE 2026-11-29[^\n]*THE LIVES RULE IS WRITTEN/.test(back) && /\| `fly-audit-life-unit` \|[^\n]*OPEN 2026-11-29/.test(back));
});

// 2026-12-02 (definitionGates, the v4937 publish merge): named by rows that hold them.
ok("parseArgs is the scene-tally round's command words: run (with --jobs N), read, and nothing else", J(E.parseArgs(["run"])) === J(TS.parseArgs(["run"])) && J(E.parseArgs(["read"])) === J({ cmd: "read" }) &&
    J(E.parseArgs(["run", "--jobs", "2"])) === J(TS.parseArgs(["run", "--jobs", "2"])) && E.parseArgs(["bogus"]) === null && E.parseArgs([]) === null);

console.log(`\nflyLivesCarry-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
