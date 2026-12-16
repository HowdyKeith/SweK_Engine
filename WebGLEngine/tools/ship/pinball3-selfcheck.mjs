// WebGLEngine/tools/ship/pinball3-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/pinball3-selfcheck.mjs      (seconds; IT NEVER RUNS THE ROUND -- before the verdict it plays no ball of the round's and reads no record of the round's)
//
// THE GATE OF PINBALL ROUND 3 (registered in brain/PINBALL3_WIP.md before tools/ship/pinball3.mjs and its command existed): where round 2's champion's
// points come from, its flipping or its launch. Nothing is trained. Round 1's and round 2's gates hold their tables and verdicts; this gate holds the swap.
//   1  THE ROUND'S NUMBERS   the balls (fresh: none of rounds 1 and 2's audit, validation or battery balls), the players, the words; the registration says the same
//   2  THE PLAYERS           BB is round 2's champion played as round 2 played it and SS round 2's bar, to the bit on round 2's own balls; the brain's launch one
//                            fixed strength (0.079) from its weights; BS and SB change exactly one of the two
//   3  THE RECORDS           made here: Q1 is BS against SS and Q2 SB against SS, more, less and not told; a tie against the claim; the broken sets refused; the lines
//   4  THE COMMAND           its words; played once; no score printed; the gate plays no ball of the round and reads no record of it
// SABOTAGE LOG (2026-12-16, before the round was played; byte-safe runner, this gate alone), rows red: Z1 round 2's audit balls 4 | Z2 Q1 asked of BB 5 | Z3 Q2 asked of BS 3 |
//   Z4 BS at the brain's launch 3 | Z5 the brain's first action taken from the sim's observation instead of the resting one 0 | Z6 alpha 0.05 3 | Z7 a tie for the claim 5 | Z8 the header's
//   table unchecked 2 | Z9 brain 8 of round 2 5 | Z10 an expectation moved 1 | Z11 the command plays twice 1 | Z12 the gate plays a round ball before the marker 1 | Z13 the brain's
//   flipping thresholded at 0.5 1. Z11 and Z12 FIRST went 0 red (the command row did not look at the refusal; the pre-marker row looked only for playMix(92...)); both rows were
//   strengthened and went red. Z5 STAYS 0 RED, AND THAT IS A FINDING, NOT A PASS: the two first actions hold the same flippers (left down, right up), so all 200 of round 2's audit
//   balls play the same either way, and no row can see the difference through outcomes; the BB row was widened from 3 balls to all 200 to make that sure. Restored, sha256 all identical.
// VERDICT SABOTAGE LOG (2026-12-16, after the reading; same runner, this gate alone), rows red: V1 the reading's Q1 line expected 119 above 1 | V2 Q1's word read as MORE 1 |
//   V3 a played-again ball off the round 1 | V4 the results file one byte off 1 | V5 the stuck ball said to be SB's 1 | V6 the note's Q2 CANNOT marked did not come 1 | V7 the row's
//   round 3 commit wrong 1 | V8 the left-out split 118 to 67 1 | V9 a round run after the marker 1 | V10 BB played at the script's launch 3. None went 0 red. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as P from "./pinball3.mjs";
import * as P2 from "./pinball2.mjs";
import * as P1 from "./pinball.mjs";
import { PinballEnv2, PinballSim2 } from "../../brain/pinball/pinballTable2.mjs";
import { createHash } from "node:crypto";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const CHAMP = P.champOf(), AUDIT2 = src(P2.RESULTS).split("\n").filter(Boolean).map((l) => JSON.parse(l)).find((r) => r.kind === "audit").balls, BASE2 = JSON.parse(src(P2.BASELINE));
console.log("pinball3-selfcheck -- round 3: brain 7's flipping and launch swapped with SCRIPTED's, nothing trained\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the round's 200 balls, from 920001 + k; four players BB, SS, BS, SB; brain 7; alpha 0.01; the results file", J(P.BALLS) === J(Array.from({ length: 200 }, (_, k) => 920001 + k)) && J(P.PLAYERS) === J(["BB", "SS", "BS", "SB"]) &&
        P.CHAMP_SEED === 7 && P.ALPHA === 0.01 && P.RESULTS === "brain/pinball3Round.jsonl" && P.ROUND2 === "brain/pinball2Round.jsonl" && /two tests at alpha 0\.01 each, no correction/.test(P.NO_CORRECTION));
    const used = new Set([...P1.AUDIT, ...P1.VALID, ...P2.AUDIT, ...P2.VALID]), battery = (s) => (s >= P1.RECIPE.batteryBase && s < P1.RECIPE.batteryBase + 1000) || (s >= P2.RECIPE.batteryBase && s < P2.RECIPE.batteryBase + 1000);
    ok("!! FRESH BALLS: none of rounds 1 and 2's audit or validation balls, nor near either battery", P.BALLS.every((s) => !used.has(s) && !battery(s)) && used.has(910200) && used.has(900001));
    ok("!! the words", J(P.WORDS.Q1) === J(["THE BRAIN'S FLIPPING SCORES MORE THAN THE SCRIPT'S", "THE BRAIN'S FLIPPING SCORES LESS THAN THE SCRIPT'S", "THE BRAIN'S FLIPPING CANNOT BE TOLD APART FROM THE SCRIPT'S ON POINTS"]) &&
        J(P.WORDS.Q2) === J(["THE BRAIN'S LAUNCH SCORES MORE THAN THE SCRIPT'S", "THE BRAIN'S LAUNCH SCORES LESS THAN THE SCRIPT'S", "THE BRAIN'S LAUNCH CANNOT BE TOLD APART FROM THE SCRIPT'S ON POINTS"]) && Object.keys(P.WORDS).length === 2);
    const note = src("brain/PINBALL3_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the balls, the four players, the two questions, the checks, the expectations, the file", /\*\*Balls 920001 to 920200\*\* \(200\)/.test(note) && /\*\*BS\*\*: brain 7's flipping with SCRIPTED's launch \(0\.5\)/.test(note) &&
        /\*\*SB\*\*: SCRIPTED's flipping with brain 7's launch/.test(note) && /\*\*Q1, the flipping\*\*: points, BS against SS/.test(note) && /\*\*Q2, the launch\*\*: points, SB against SS/.test(note) &&
        /Q1: MORE 55, CANNOT 40, LESS 5\./.test(note) && /Q2: MORE 30, CANNOT 55, LESS 15\./.test(note) && /BB scores more than SS on these balls \(described\): 85\./.test(note) && note.includes(P.RESULTS) &&
        /910001, 910100 and 910200 gives round 2's records to the bit/.test(note));
});

console.log("\n2. THE PLAYERS");
section(() => {
    ok("!! brain 7 is round 2's champion (its weights' hash, and the page's champion file)", CHAMP.seed === 7 && P2.hashWeights(CHAMP.weights) === CHAMP.weightsHash && JSON.parse(src("brain/pinball2Champion.json")).weightsHash === CHAMP.weightsHash);
    const b = P.brainStrength(CHAMP.weights), p = P.policyOf(CHAMP.weights), st = [1, 910001, 930001, 999999].map((s) => (Math.max(-1, Math.min(1, p.act(new PinballEnv2().reset(s))[2])) + 1) / 2);
    ok("!! THE BRAIN'S LAUNCH IS ONE FIXED STRENGTH, 0.079, the same from every ball's resting observation, and the one round 2 recorded", b.toFixed(3) === "0.079" && st.every((x) => x === b) && AUDIT2.every((r) => r.strength === b), String(b));
    const pl = P.playersOf(CHAMP.weights);
    ok("!! the players: BB the brain's flipping and launch, SS the script's (0.5), BS the brain's flipping at 0.5, SB the script's flipping at the brain's launch", J(pl) === J({ BB: ["B", b], SS: ["S", 0.5], BS: ["B", 0.5], SB: ["S", b] }));
    const same = (a, r) => a.seconds === r.seconds && a.points === r.points && a.end === r.end && a.launches === r.launches;
    ok("!! BB PLAYED ON ALL 200 OF ROUND 2'S AUDIT BALLS GIVES ROUND 2'S RECORDS TO THE BIT (so it is round 2's champion, played as round 2's env played it)", AUDIT2.length === 200 && AUDIT2.every((r) => same(P.playMix(r.s, "B", b, CHAMP.weights), r)));
    ok("!! SS played on 910001 and 910200 gives round 2's baseline to the bit", [910001, 910200].every((s) => same(P.playMix(s, "S", 0.5), BASE2.players.SCRIPTED.find((r) => r.s === s))));
    const k = [910001, 910002, 910003, 910004, 910005, 910006, 910007, 910008];
    ok("!! BS and SB each change what is played: BS differs from BB and SB from SS on some of round 2's balls", k.some((s) => !same(P.playMix(s, "B", 0.5, CHAMP.weights), P.playMix(s, "B", b, CHAMP.weights))) && k.some((s) => !same(P.playMix(s, "S", b), P.playMix(s, "S", 0.5))));
    let refused = false; try { P.playMix(910001, "X", 0.5, CHAMP.weights); } catch { refused = true; }
    ok("!! a flipping that is not B or S is refused", refused);
});

console.log("\n3. THE RECORDS (made here)");
const SIM = P2.simHash(), BS_ = P.brainStrength(CHAMP.weights);
function planted(pts, secs = () => 30) {
    const pl = P.playersOf(CHAMP.weights), out = [{ kind: "header", simHash: SIM, weightsHash: CHAMP.weightsHash, brainStrength: BS_, scriptStrength: 0.5 }];
    for (const n of P.PLAYERS) out.push({ kind: "player", player: n, flip: pl[n][0], strength: pl[n][1], balls: P.BALLS.map((s, i) => ({ s, seconds: secs(n, i), points: pts(n, i), end: "drain", launches: 1 })) });
    return out;
}
section(() => {
    const base = { BB: 1000, SS: 1000, BS: 1000, SB: 1000 }, R = (d) => P.reading(planted((n, i) => base[n] + (d[n] ?? 0) + (i % 3) * 100), CHAMP, SIM);
    const m1 = R({ BS: 100 }), l1 = R({ BS: -100 }), m2 = R({ SB: 100 }), l2 = R({ SB: -100 });
    ok("!! BS above SS on every ball: Q1 MORE, Q2 untouched; below: LESS", m1.checks.length === 0 && m1.tests.Q1.word === P.WORDS.Q1[0] && m1.tests.Q1.above === 200 && m1.tests.Q2.word === P.WORDS.Q2[2] && l1.tests.Q1.word === P.WORDS.Q1[1], J(m1.checks));
    ok("!! SB above SS: Q2 MORE, Q1 untouched; below: LESS", m2.tests.Q2.word === P.WORDS.Q2[0] && m2.tests.Q1.word === P.WORDS.Q1[2] && l2.tests.Q2.word === P.WORDS.Q2[1]);
    const bb = R({ BB: 500 });
    ok("!! Q1 AND Q2 ARE NOT BB: BB far above SS moves neither, and is said only in the described line", bb.tests.Q1.word === P.WORDS.Q1[2] && bb.tests.Q2.word === P.WORDS.Q2[2] && bb.described.bbSsPoints.above === 200);
    const lvl = R({});
    ok("!! all level: 200 ties, a tie counted against the claim, both CANNOT", lvl.tests.Q1.ties === 200 && lvl.tests.Q1.word === P.WORDS.Q1[2] && lvl.tests.Q2.word === P.WORDS.Q2[2]);
    const near = (k) => P.reading(planted((n, i) => (n === "BS" ? (i < k ? 1100 : 900) : 1000)), CHAMP, SIM).tests.Q1;
    ok("!! at 0.01: 119 above and 81 below is told (p 0.0088); 118 to 82 is not", near(119).word === P.WORDS.Q1[0] && near(119).p < 0.01 && near(118).word === P.WORDS.Q1[2] && near(118).p > 0.01, `${near(119).p} ${near(118).p}`);
    const tie = P.reading(planted((n, i) => (n === "BS" ? (i < 115 ? 1100 : 1000) : 1000)), CHAMP, SIM).tests.Q1;
    ok("!! a tie counts against the claim: 115 above, 0 below and 85 equal is not told (it would be with ties dropped)", tie.above === 115 && tie.below === 0 && tie.word === P.WORDS.Q1[2]);
    const sec = P.reading(planted(() => 1000, (n, i) => (n === "BB" ? 40 : 30) + (i % 2)), CHAMP, SIM);
    ok("the described line: BB against SS on seconds, 200 above", sec.described.bbSsSeconds.above === 200 && sec.tests.Q1.word === P.WORDS.Q1[2]);
    const up = planted((n, i) => 1000 + (i % 3) * 100);
    const broke = [["no header", up.slice(1)], ["the header twice", [up[0], ...up]], ["another table", up.map((r) => (r.kind === "header" ? { ...r, simHash: "x" } : r))], ["another brain", up.map((r) => (r.kind === "header" ? { ...r, weightsHash: "y" } : r))],
        ["another brain launch", up.map((r) => (r.kind === "header" ? { ...r, brainStrength: 0.5 } : r))], ["another script launch", up.map((r) => (r.kind === "header" ? { ...r, scriptStrength: 0.6 } : r))],
        ["a player missing", up.filter((r) => r.player !== "SB")], ["a player twice", [...up, up[2]]], ["BS at the brain's launch", up.map((r) => (r.player === "BS" ? { ...r, strength: BS_ } : r))], ["SB with the brain's flipping", up.map((r) => (r.player === "SB" ? { ...r, flip: "B" } : r))],
        ["a ball missing", up.map((r) => (r.player === "SS" ? { ...r, balls: r.balls.slice(1) } : r))], ["another ball", up.map((r) => (r.player === "BB" ? { ...r, balls: r.balls.map((b, i) => (i === 7 ? { ...b, s: 910008 } : b)) } : r))], ["a record of no kind", [...up, { kind: "what" }]], ["a fifth player", [...up, { ...up[1], player: "NN" }]]];
    ok("!! checkRecords: nothing on the planted good set, and something on every broken one", P.checkRecords(up, CHAMP, SIM).length === 0 && broke.every(([, L]) => P.checkRecords(L, CHAMP, SIM).length > 0), broke.filter(([, L]) => P.checkRecords(L, CHAMP, SIM).length === 0).map(([n]) => n).join("; ") || "all " + broke.length + " broken sets named");
    ok("!! each of 14 broken record sets is refused, and nothing is weighed", broke.every(([, L]) => { const x = P.reading(L, CHAMP, SIM); return x.checks.length > 0 && x.tests === null; }));
    const L = P.readingLines(m1);
    ok("readingLines prints the checks, the four players, the two tests with their words, the no-correction line, the described line", L.length === 2 + 4 + 4 + 1 + 1 && L.includes("  " + P.WORDS.Q1[0]) && L.includes("  " + P.WORDS.Q2[2]) && L.includes(`  (${P.NO_CORRECTION})`) && /^described: BB against SS on points /.test(L.at(-1)) && /the brain's launch 0\.079, the script's 0\.5$/.test(L[0]));
    ok("readingLines says a failed check first and weighs nothing", P.readingLines(P.reading(broke[0][1], CHAMP, SIM))[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:");
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run and read, nothing else", J(P.parseArgs(["run"])) === J({ cmd: "run" }) && J(P.parseArgs(["read"])) === J({ cmd: "read" }) && [["run", "x"], ["job"], [], ["read", "1"]].every((a) => P.parseArgs(a) === null));
    const c = src("tools/ship/takePinball3.mjs");
    ok("!! the command plays the round once into its file, prints no score, refuses a second run", /P\.runRound\(\)/.test(c) && /if \(fs\.existsSync\(FILE\)\) \{ console\.error\(`\$\{P\.RESULTS\} is there already/.test(c) && /the round is played once/.test(c) && /no score printed/.test(c) && /FILE = path\.join\(ENG, P\.RESULTS\)/.test(c) && /import \* as P from "\.\/pinball3\.mjs"/.test(c) && !/console\.log\([^)]*points/.test(c));
    ok("!! runRound plays every ball for every player with its registered flipping and launch, after a header of the table, the brain and the launches", /for \(const name of PLAYERS\)/.test(src("tools/ship/pinball3.mjs")) && /BALLS\.map\(\(s\) => playMix\(s, flip, strength, champ\.weights\)\)/.test(src("tools/ship/pinball3.mjs")));
    const me = src("tools/ship/pinball3-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    ok("!! BEFORE THE VERDICT THIS GATE PLAYS NO BALL OF THE ROUND, RUNS NO ROUND, and reads no record of the round's", !/runRound\(|path\.join\(ENG, P\.RESULTS\)|src\(P\.RESULTS\)|playMix\(P\.BALLS/.test(me) && !/\b92\d{4}\b/.test(me.split("920001 + k").join("").split("Balls 920001 to 920200").join("")) && !/import[^;]*child_process/.test(me));
});

// === THE VERDICT (brain/PINBALL3_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n5. THE VERDICT (the whole results file was committed at 537e46e6c before it was read, and is read here from the file; balls played again)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, P.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = P.reading(lines, CHAMP);
    ok("!! the results file is the one the run wrote: 5 records, sha256 c9330a0ccca3ef02...", lines.length === 5 && createHash("sha256").update(bytes).digest("hex") === "c9330a0ccca3ef027a88c708888099cb72370ed569951e36612d0ae89c0c9ed5");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(P.readingLines(R)) === J([
        "the checks hold: round 2's table and brain 7, every ball once for each of the four players; the brain's launch 0.079, the script's 0.5",
        "player  mean s  median s  mean pts  median pts  alive at 60 s  0 pts at limit  launches",
        "BB       42.12     49.14      1452        1500             83               0     1.480",
        "SS       43.39     57.58      1080        1000             97               0     1.290",
        "BS       42.94     54.74      1516        1600             92               0   149.020",
        "SB       42.95     49.80      1026        1000             86               0     1.325",
        "Q1 (the flipping: points, BS against SS, the same ball): 118 above, 69 below, 13 equal; exact two-sided p 1.313e-2",
        "  THE BRAIN'S FLIPPING CANNOT BE TOLD APART FROM THE SCRIPT'S ON POINTS",
        "Q2 (the launch: points, SB against SS, the same ball): 91 above, 101 below, 8 equal; exact two-sided p 9.437e-1",
        "  THE BRAIN'S LAUNCH CANNOT BE TOLD APART FROM THE SCRIPT'S ON POINTS",
        "  (two tests at alpha 0.01 each, no correction across them)",
        "described: BB against SS on points 129 above, 66 below, 5 equal, p 4.973e-5; on seconds 70 above, 91 below, 39 equal, p 1.000e+0; BB against BS on points 90 above, 102 below, 8 equal, p 8.321e-1; BB against SB on points 133 above, 54 below, 13 equal, p 3.547e-6"]), J(P.readingLines(R).slice(6, 10)));
    ok("!! *** Q1 THE BRAIN'S FLIPPING CANNOT BE TOLD APART FROM THE SCRIPT'S ON POINTS (118 to 69); Q2 THE BRAIN'S LAUNCH CANNOT BE TOLD APART (91 to 101) ***", R.tests.Q1.word === P.WORDS.Q1[2] && R.tests.Q1.above === 118 && R.tests.Q1.below === 69 &&
        R.tests.Q2.word === P.WORDS.Q2[2] && R.tests.Q2.above === 91 && R.tests.Q2.below === 101);
    const rec = (n, s) => lines.find((r) => r.player === n).balls.find((b) => b.s === s), same = (a, r) => a.seconds === r.seconds && a.points === r.points && a.end === r.end && a.launches === r.launches, b = P.brainStrength(CHAMP.weights);
    ok("!! PLAYED AGAIN AFTER THE READING: each player on 920001 and 920200 gives its record to the bit", P.PLAYERS.every((n) => { const [f, st] = P.playersOf(CHAMP.weights)[n]; return [920001, 920200].every((s) => same(P.playMix(s, f, st, CHAMP.weights), rec(n, s))); }));
    const stuck = lines.flatMap((r) => (r.kind === "player" ? r.balls.filter((x) => x.launches > 4).map((x) => [r.player, x.s, x.launches]) : []));
    ok("THE SECOND FLAW, AS THE NOTE SAYS IT: one ball of 800 (BS on 920110, 29525 launches, 400 points, ended by the backstop with 7.47 s of play); played again, it lies under the lane's foot (y below 1.5, x past the lane's wall)",
        J(stuck) === J([["BS", 920110, 29525]]) && rec("BS", 920110).points === 400 && rec("BS", 920110).seconds === 7.470833 && (() => { const p = P.policyOf(CHAMP.weights), sim = new PinballSim2({ seed: 920110, strength: 0.5 }); let a = p.act(new PinballEnv2().reset(920110)), k = 0;
            while (!sim.done && k < 1000) { sim.tick(a[0] > 0, a[1] > 0); k++; if (sim.done) break; a = p.act(sim.observe()); } return sim.y < 1.5 && sim.x > 18.6 && sim.launches > 3000; })());
    ok("with that ball left out, Q1 is 118 to 68 and still not told at 0.01 (p 0.0105), as the note says", (() => { const bs = lines.find((r) => r.player === "BS").balls, ss = lines.find((r) => r.player === "SS").balls, d = bs.map((x, i) => x.points - ss[i].points).filter((_, i) => bs[i].s !== 920110);
        const n = d.length, up = d.filter((x) => x > 0).length, dn = d.filter((x) => x < 0).length; let c = 1, t = 0; for (let i = 0; i <= n; i++) { if (i >= Math.max(up, dn)) t += c; c = c * (n - i) / (i + 1); } const p = Math.min(1, 2 * t / 2 ** n); return up === 118 && dn === 68 && p > 0.01 && p < 0.011; })());
    const note = src("brain/PINBALL3_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries the two words, the commit, the flaw, the after-seeing part, every expectation against what came",
        /## 7\. The result/.test(note) && ["Q1", "Q2"].every((q) => res.includes(`\`${R.tests[q].word}\``)) && /537e46e6c/.test(res) && /A SECOND FLAW IN THE TABLE, FOUND AFTER THE READING/.test(res) && /29,525 times/.test(res) &&
        /\*\*Read after seeing the scores, and not tested:\*\*/.test(res) && /Q1 MORE \(55\): \*\*did not come\*\*/.test(res) && /Q1 CANNOT \(40\): \*\*came\*\*/.test(res) && /Q1 LESS \(5\): \*\*did not come\*\*/.test(res) &&
        /Q2 MORE \(30\): \*\*did not come\*\*/.test(res) && /Q2 CANNOT \(55\): \*\*came\*\*/.test(res) && /Q2 LESS \(15\): \*\*did not come\*\*/.test(res) && /BB scores more than SS on these balls \(85, described\): \*\*came\*\*, 129 to 66/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "swek-brains-play-pinball"')[1].split("},")[0];
    ok("the backlog row says round 3 is DONE, names section 7, the commit, the two words and the second flaw, and stage 2 is still HARDWARE", /blocker: "HARDWARE -- [^"]*ROUND 3 DONE -- read 2026-12-16 \(brain\/PINBALL3_WIP\.md section 7, results 537e46e6c\)[^"]*THE BRAIN'S FLIPPING CANNOT BE TOLD APART FROM THE SCRIPT'S ON POINTS[^"]*THE BRAIN'S LAUNCH CANNOT BE TOLD APART FROM THE SCRIPT'S ON POINTS[^"]*SECOND FLAW IN THE TABLE[^"]*stage 2 below still needs the rig/.test(row));
    const post = src("tools/ship/pinball3-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate runs no round and starts no process: it plays balls from recorded weights", !new RegExp("run" + "Round\\(|train" + "DockES\\(").test(post) && !post.includes("child" + "_process"));
});
console.log(`\npinball3-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
