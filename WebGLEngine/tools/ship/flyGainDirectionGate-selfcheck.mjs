// WebGLEngine/tools/ship/flyGainDirectionGate-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainDirectionGate-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- before the verdict it flies only its own lives and reads no record of the round's)
//
// THE GATE OF THE DIRECTION-GATE ROUND (registered in brain/FLY_GAIN_DIRECTION_GATE_WIP.md before brain/rl/gatedDirTally.mjs, tools/ship/flyGainDirectionGate.mjs and tools/ship/takeFlyGainDirectionGate.mjs
// existed): the corrected direction, gated by the tally's length.
//
//   1  THE ROUND'S NUMBERS      the flies; G1 and G2 mixed, 1,200 each, disjoint from every set read; g, tau, the seed, the words; the registration says the same
//   2  THE GATED TALLY          on the gate's own lives it flies BEFORE's life where lb > lo and LEN's elsewhere, to the bit; it reads only the two tallies
//   3  THE RECORDS              made here: D1 and D2 BETTER, WORSE and CANNOT, a word on both sets; broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict no flight on the round's lives, no read of its records
//
// SABOTAGE LOG (2026-12-08) -- byte-safe runner, this gate alone, rows red: T1 the gate the other way 1 | T2 the else OWN, not LEN 2 | T3 the gate on the angle 1 | T4 G1 the other chat's K1 2 |
//   T5 D1 against OWN 1 | T6 one set decides 1 | T7 the BEFORE tie unchecked 1 | T8 BEFORE at g 1 1 | T9 the command's recheck on another set 1 | T10 a round life flown before the verdict 3 |
//   T11 an expectation moved 1. None went 0 red in the end. TWO DID AT FIRST: T5 and T8 went 0 red, because every planted record had BEFORE at OWN and no check flew flyOne's BEFORE against the
//   tally's own. Added: flyOne on the gate's own lives must match TurnTally OWN and BEFORE to the bit (T8), and a planted case with BEFORE 0.03 below OWN, where D1 reads BETTER and D2 WORSE (T5).
//   That case was first written expecting D2 CANNOT, which was wrong -- on the lives where the gate chose BEFORE it takes BEFORE's lower homes -- and the baseline said so. Restored, sha256 all identical.
// VERDICT SABOTAGE LOG (2026-12-09, after the one read) -- same runner, rows red: V1 the D1 word BETTER in the note 1 | V2 an expectation marked came 1 | V3 the restarts not said 1 |
//   V4 the row left open 1 | V5 one set decides the pair 2 | V6 the gate's rule moved after the read 2 | V8 a flight on a whole set after the marker 1 | V7b the gate's choice recorded the
//   other way 2 | V9 the re-flight's gate flown as BEFORE 1. V7 (the re-flight's comparison narrowed to OWN) WENT 0 RED: it weakened the check itself, and nothing checks the check's own
//   field list; V7b and V9 break what that comparison guards instead, and both go red. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as W from "./flyGainDirectionGate.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { TurnTally } from "../../brain/rl/turnTally.mjs";
import { GatedDirTally } from "../../brain/rl/gatedDirTally.mjs";
import { TypedHomeEnv } from "../../brain/rl/typedSceneEnv.mjs";
import { HOME_AT } from "../../brain/rl/homeEnv.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), OWN = Object.freeze(mixedLives(990000000, 12));
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL);

console.log("flyGainDirectionGate-selfcheck -- the direction-gate round (the corrected direction, gated by the tally's length): the numbers, the gated tally, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the set-off round's 48 flies; g 2, tau 175 (BEFORE's); the seed 20261210; the recheck 50; the results file", W.ARMS.length * W.SEEDS.length === 48 && W.G === 2 && W.TAU === 175 && W.SEED === 20261210 && W.RECHECK === 50 && W.RESULTS === "brain/flyGainDirectionGateRound.jsonl");
    ok("!! G1 and G2 are mixedLives(760000000, 1200) and mixedLives(770000000, 1200)", J(W.G1) === J(mixedLives(760000000, 1200)) && J(W.G2) === J(mixedLives(770000000, 1200)));
    const read = new Set([...mixedLives(720000000, 1200), ...mixedLives(730000000, 1200), ...W.SO.J1, ...W.SO.J2, ...W.SO.SCOPING, ...A.HELD_C, ...mixedLives(700000000, 150), ...mixedLives(710000000, 150)]), mine = [...W.G1, ...W.G2];
    ok("!! disjoint from each other and from every set read: the set-off mixed round's K1 and K2, J1, J2, the scoping lives, the audit's held lives, the scratch lives; and from the gate's own", new Set(mine).size === 2400 && mine.every((s) => !read.has(s)) && OWN.every((s) => !mine.includes(s)));
    ok("!! the words", J(W.WORDS.D1) === J(["THE DIRECTION GATED BY THE TALLY'S LENGTH FINDS HOME BETTER THAN THE CORRECTION ON THE WAY OUT", "THE DIRECTION GATED BY THE TALLY'S LENGTH FINDS HOME WORSE THAN THE CORRECTION ON THE WAY OUT", "CANNOT BE TOLD"]) &&
        J(W.WORDS.D2) === J(["THE DIRECTION GATED BY THE TALLY'S LENGTH FINDS HOME BETTER THAN THE FLY'S OWN", "THE DIRECTION GATED BY THE TALLY'S LENGTH FINDS HOME WORSE THAN THE FLY'S OWN", "CANNOT BE TOLD"]));
    const note = src("brain/FLY_GAIN_DIRECTION_GATE_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the gate's rule, the sets, the seed, that the signal was chosen after the scratch, the expectations", /remakes the tally as BEFORE \(the corrected tally as it is\) if lb > lo, else as LEN/.test(note) && /mixedLives\(760000000, 1200\)` and G2 = `mixedLives\(770000000, 1200\)`/.test(note) &&
        /mulberry32 seed 20261210/.test(note) && /\*\*Said plainly: the signal and the gate's two sides were chosen after seeing these 600 fly-lives\.\*\*/.test(note) && /\* D1 BETTER on both sets: 75\. \* D2 BETTER on both sets: 80\./.test(note));
});

console.log("\n2. THE GATED TALLY (HOMEP draw 1 and H16BYC draw 7 on the gate's own 12 mixed lives)");
section(() => {
    let same = true, chose = { BEFORE: 0, LEN: 0 }, rule = true;
    for (const [arm, s] of [["HOMEP", 1], ["H16BYC", 7]]) { const c = N.committedOf(arm, s, F), mk = () => T.flyOf("HOMEP", s, c.weights);
        for (const L of OWN) {
            const g = W.lifeOf(new GatedDirTally(mk(), 2, 175), L), b = W.lifeOf(new TurnTally(mk(), "BEFORE", 2, 175), L), n = W.lifeOf(new TurnTally(mk(), "LEN", 2, 175), L);
            chose[g.chose]++; if (g.home !== (g.chose === "BEFORE" ? b.home : n.home)) same = false;
            const t = new TurnTally(mk(), "BEFORE", 2, 175), env = new TypedHomeEnv("type"); let o = env.reset(L); while (env.t < HOME_AT) o = env.step(t.act(o)).obs;
            if ((Math.hypot(t.hx, t.hy) > Math.hypot(t.ox, t.oy) ? "BEFORE" : "LEN") !== g.chose) rule = false;
        } }
    ok("!! THE GATE FLIES BEFORE's LIFE WHERE IT CHOSE BEFORE AND LEN's WHERE IT CHOSE LEN, to the bit, and chose both ways on these lives", same && chose.BEFORE > 0 && chose.LEN > 0, J(chose));
    ok("!! ITS CHOICE IS THE REGISTERED RULE: the corrected tally longer than the own at the turn's tick, read from the two tallies the fly holds", rule);
    const one = W.flyOne("HOMEP", 1, 1, F, OWN), lone = W.flyOne("H16BYC", 7, 1, F, OWN);
    ok("!! flyOne FLIES THE SAME LIVES: its OWN, BEFORE and GATE are TurnTally OWN's, BEFORE's and the gate's (g 2), and where the gate chose BEFORE its home is BEFORE's", [one, lone].every((r, i) => { const [a, s] = i ? ["H16BYC", 7] : ["HOMEP", 1], c = N.committedOf(a, s, F), mk = () => T.flyOf("HOMEP", s, c.weights);
        return OWN.every((L, j) => r.own[j] === W.lifeOf(new TurnTally(mk(), "OWN", 2, 175), L).home && r.before[j] === W.lifeOf(new TurnTally(mk(), "BEFORE", 2, 175), L).home) && r.chose.every((x, j) => x === 0 || r.gate[j] === r.before[j]); }));
    ok("!! a gate's choice is null before the turn and set after it", new GatedDirTally(T.flyOf("HOMEP", 1, N.committedOf("HOMEP", 1, F).weights), 2, 175).chose === null);
});

console.log("\n3. THE RECORDS (made here)");
const wob = (o, x, q) => { const v = o + x + (o > 0.06 && o < 0.94 ? 0.001 * Math.sin(q) : 0); return Math.min(1, Math.max(0, v)); };
function planted(f, shift = 0) {
    const out = [];
    for (const k of [1, 2]) for (const arm of W.ARMS) for (const s of W.SEEDS) {
        const c = N.committedOf(arm, s, F), own = Array.from({ length: 1200 }, (_, l) => 0.3 + 0.4 * ((l * 7919 + s) % 1000) / 1000), before = own.map((o, l) => wob(o, shift + 0.01 * Math.sin(l), l + s));
        const chose = own.map((_, l) => (l % 3 === 0 ? 1 : 0)), gate = own.map((o, l) => (chose[l] ? before[l] : wob(o, f(k, l), l * 3 + s)));
        out.push({ kind: "fly", arm, s, set: k, weightsHash: c.weightsHash, own, before, gate, chose });
    }
    const first = out.find((r) => r.arm === "HOMEP" && r.s === W.SEEDS[0] && r.set === 1);
    out.push({ kind: "recheck", own: first.own.slice(0, 50), before: first.before.slice(0, 50), gate: first.gate.slice(0, 50), chose: first.chose.slice(0, 50) });
    return out;
}
section(() => {
    const Rb = W.reading(planted(() => 0.04), ALL), Rw = W.reading(planted(() => -0.04), ALL), Rh = W.reading(planted((k) => (k === 1 ? 0.04 : -0.04)), ALL);
    const Rs = W.reading(planted(() => 0, -0.03), ALL);
    ok("!! D1 IS AGAINST BEFORE AND D2 AGAINST OWN: with BEFORE 0.03 below OWN and the gate at OWN off its choices (BEFORE on them), D1 BETTER and D2 WORSE", Rs.d1 === 0 && Rs.d2 === 1, J([Rs.d1, Rs.d2]));
    ok("!! D1 and D2: the gate above BEFORE and OWN BETTER, below WORSE; BETTER on G1 and WORSE on G2 is CANNOT (a word needs both sets)", Rb.checks.length === 0 && Rb.d1 === 0 && Rb.d2 === 0 && Rw.d1 === 1 && Rw.d2 === 1 && Rh.D2[0].word === 0 && Rh.D2[1].word === 1 && Rh.d2 === 2, J(Rb.checks.slice(0, 2)));
    const good = planted(() => 0.04), broke = [["a fly missing", good.filter((r) => !(r.arm === "HOME16" && r.s === 5 && r.set === 2))], ["another fly's weights", good.map((r) => (r.arm === "HOMEP" && r.s === 2 && r.set === 1 ? { ...r, weightsHash: "x" } : r))],
        ["a life missing", good.map((r) => (r.arm === "COURSE64" && r.s === 3 && r.set === 1 ? { ...r, gate: r.gate.slice(1) } : r))], ["a choice not 0 or 1", good.map((r) => (r.arm === "COURSE64" && r.s === 4 && r.set === 2 ? { ...r, chose: [2, ...r.chose.slice(1)] } : r))],
        ["the gate's BEFORE life not BEFORE's", good.map((r) => (r.arm === "HOMEP" && r.s === 3 && r.set === 1 ? { ...r, gate: [r.gate[0] + 0.01, ...r.gate.slice(1)] } : r))], ["the recheck another", good.map((r) => (r.kind === "recheck" ? { ...r, chose: [1 - r.chose[0], ...r.chose.slice(1)] } : r))], ["a record of no kind", [...good, { kind: "x" }]]];
    const R = broke.map(([n, L]) => [n, W.reading(L, ALL)]);
    ok("!! each of 7 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.D1 === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const L = W.readingLines(Rb);
    ok("readingLines prints the checks, D1 and D2 on each set, the halves and the gate's share, the words", L.length === 9 && L.at(-2) === `-> D1: ${W.WORDS.D1[0]}` && /the gate gave the corrected direction on 33\.\d% of fly-lives/.test(L[5]));
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S K, recheck -- and others are not words", J(W.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(W.parseArgs(["job", "HOME16", "5", "2"])) === J({ cmd: "job", arm: "HOME16", s: 5, k: 2 }) && [["job", "HOME16", "5", "3"], ["bogus"], []].every((a) => W.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainDirectionGate.mjs");
    ok("!! the command is this round's: every fly on G1 and G2, HOMEP draw 1 on G1's first 50 lives a second time, no score printed", /FP\.flyOne\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) && /FP\.flyOne\("HOMEP", FP\.SEEDS\[0\], 1, A\.flightF\(allFiles\(\)\), FP\.G1\.slice\(0, FP\.RECHECK\)\)/.test(c) &&
        /FP\.reading\(linesOf\(\), allFiles\(\)\)/.test(c) && /import \* as FP from "\.\/flyGainDirectionGate\.mjs"/.test(c) && /no score is printed/.test(c));
    const me = src("tools/ship/flyGainDirectionGate-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0].replace(/\/\/.*$/gm, "");
    ok("!! BEFORE THE VERDICT THIS GATE FLIES ONLY ITS OWN LIVES (two flyOne on them, no life of G1 or G2), READS NO RECORD OF THE ROUND'S, and starts no process", parts.length === 2 && !/W\.flyOne\([^)]*W\.G[12]|W\.lifeOf\([^;]*W\.G[12]|path\.join\(ENG, W\.RESULTS\)/.test(pre) && (pre.match(/W\.flyOne\(/g) || []).length === 2 && /W\.flyOne\("HOMEP", 1, 1, F, OWN\), lone = W\.flyOne\("H16BYC", 7, 1, F, OWN\)/.test(pre) && /W\.lifeOf\(new GatedDirTally\(mk\(\), 2, 175\), L\)/.test(pre) && !/import[^;]*child_process/.test(me));
});

// === THE VERDICT (brain/FLY_GAIN_DIRECTION_GATE_WIP.md section 7): the only flights on the round's lives and reads of its records are below this line
console.log("\n5. THE VERDICT (the whole results file was committed at bff3c17df before it was read, and is read here from the file; three flies flown again on four lives each, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, W.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = W.reading(lines, ALL);
    ok("!! the results file is the one the run wrote: 97 records, sha256 6fba4c57322b2746... (resumed twice after container restarts)", lines.length === 97 && createHash("sha256").update(bytes).digest("hex") === "6fba4c57322b2746ff6db9e99b93e25926b976c69dad554cd4a5a16dc7b9a0b8");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(W.readingLines(R).slice(1)) === J([
        "  D1 GATE less BEFORE on G1: mean +0.0038, sd 0.1370, t 0.95, p 3.432e-1 CANNOT | 99% [-0.0065, +0.0139] CANNOT: CANNOT",
        "  D1 GATE less BEFORE on G2: mean +0.0107, sd 0.1381, t 2.69, p 7.184e-3 BETTER | 99% [+0.0004, +0.0210] BETTER: BETTER",
        "  D2 GATE less OWN on G1: mean -0.0120, sd 0.1474, t -2.82, p 4.913e-3 WORSE | 99% [-0.0231, -0.0011] WORSE: WORSE",
        "  D2 GATE less OWN on G2: mean -0.0074, sd 0.1476, t -1.74, p 8.138e-2 CANNOT | 99% [-0.0184, +0.0034] CANNOT: CANNOT",
        "      described G1: gain over OWN, LOW half BEFORE +0.0460 GATE +0.0232; HIGH half (600) BEFORE -0.0775 GATE -0.0471; the gate gave the corrected direction on 36.4% of fly-lives",
        "      described G2: gain over OWN, LOW half BEFORE +0.0459 GATE +0.0290; HIGH half (600) BEFORE -0.0822 GATE -0.0439; the gate gave the corrected direction on 37.0% of fly-lives",
        "-> D1: CANNOT BE TOLD",
        "-> D2: CANNOT BE TOLD"]), J(W.readingLines(R).slice(1, 3)));
    ok("!! *** D1: CANNOT BE TOLD (BETTER on G2 only) *** -- *** D2: CANNOT BE TOLD (WORSE on G1 only) ***", R.d1 === 2 && R.d2 === 2 && R.D1[0].word === 2 && R.D1[1].word === 0 && R.D2[0].word === 1 && R.D2[1].word === 2);
    const again = (arm, s, k) => { const r = lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s && x.set === k), a = W.flyOne(arm, s, k, F, W.SETS[k].slice(0, 4));
        return ["own", "before", "gate", "chose"].every((w) => J(a[w]) === J(r[w].slice(0, 4))); };
    ok("!! FLOWN AGAIN AFTER THE READING: HOMEP draw 1 on G1, COURSE64 draw 7 on G2 and H16BYC draw 12 on G2 give their first four lives' homes all three ways and the gate's choices to the bit", again("HOMEP", 1, 1) && again("COURSE64", 7, 2) && again("H16BYC", 12, 2));
    const note = src("brain/FLY_GAIN_DIRECTION_GATE_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries both words, the commit, the restarts, every expectation against what came",
        /## 7\. The result/.test(note) && /\* \*\*D1\*\*: `CANNOT BE TOLD`/.test(res) && /\* \*\*D2\*\*: `CANNOT BE TOLD`/.test(res) && /bff3c17df/.test(res) && /stopped twice by container restarts/.test(res) &&
        /D1 BETTER on both sets \(75\): \*\*did not come\*\*/.test(res) && /D2 BETTER on both sets \(80\): \*\*did not come\*\*/.test(res) && /within 0\.03 of 0 \(65\): \*\*did not come\*\*/.test(res) && /did not hold on fresh lives/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "fly-gain-direction-on-high-half"')[1].split("},")[0];
    ok("the backlog row is DONE and names section 7 and both words", /blocker: "DONE -- read 2026-12-09 \(brain\/FLY_GAIN_DIRECTION_GATE_WIP\.md section 7\):[^"]*D1 \(against BEFORE\) CANNOT BE TOLD[^"]*D2 \(against OWN\) CANNOT BE TOLD/.test(row));
    const post = src("tools/ship/flyGainDirectionGate-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate flies only the three re-flights, on four lives each, and starts no process", (post.match(/W\.flyOne\(/g) || []).length === 1 && /W\.SETS\[k\]\.slice\(0, 4\)/.test(post) && !/W\.lifeOf\(/.test(post));
});
console.log(`\nflyGainDirectionGate-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
