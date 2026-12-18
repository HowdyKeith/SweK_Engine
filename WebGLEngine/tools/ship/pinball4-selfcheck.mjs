// WebGLEngine/tools/ship/pinball4-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/pinball4-selfcheck.mjs      (seconds; it plays none of the round's balls before the verdict marker)
//
// THE GATE OF PINBALL ROUND 4 (registered in brain/PINBALL4_WIP.md before tools/ship/pinball4.mjs, brain/pinball/pinballTable3.mjs and the command existed): round 3's
// second table flaw closed, then brain 7's flipping against SCRIPTED's (BS against SS on points) on balls 940001 to 940600.
//   1  THE ROUND'S NUMBERS   the balls (fresh), the players, the one question's words, the registration says the same
//   2  THE TABLE             the gap is closed (a spread of shots finds it with round 2's walls and never with round 4's); ball 920110 under BS no longer stuck; with the wall
//                            taken out this code plays to the bit as round 2's table; rounds 1 and 2's files untouched
//   3  THE PLAYERS           brain 7 and its launch; the four players; played through round 2's walls they are round 3's to the bit
//   4  THE RECORDS           made here: Q1 more, less, not told; the 0.01 line on 600 balls; a tie against the claim; a ball under the foot refused; broken sets refused; the lines
//   5  THE COMMAND           it is this round's; the gate plays no ball of the round before the marker
// SABOTAGE LOG (2026-12-16, before any ball of the round was played; byte-safe runner, this gate alone), rows red: Z1 the fix wall left out 3 | Z2 the fix wall stopping at y 0.5 2 | Z3 the
//   foot counter never counting 2 | Z4 the wall restitution nudged 3 | Z5 the seconds-of-play rule dropped 3 | Z6 round 3's balls 4 | Z7 Q1 as SB against SS 5 | Z8 alpha 0.05 1 | Z9 ties
//   dropped 1 | Z10 a ball under the foot accepted 2 | Z11 the hash without round 4's table 1 | Z12 the brain on round 2's walls 1 | Z13 an expectation moved 1 | Z14 the command playing round
//   3 1 | Z15 a round ball played before the marker 1. None went 0 red. FIRST PASS: the 0.01 row had the line one ball off (333 to 267 is told, p 0.0079; 332 to 268 is not, p 0.0101), and
//   the pre-marker row tripped on the header's ball range written with a dash; both fixed before any sabotage. Restored, sha256 all identical.
//   6  THE VERDICT           (added after the read) the file's sha; the reading's lines pinned; Q1's word and counts; BS and SS played again on all 600 balls; section 7 and the row
// VERDICT SABOTAGE LOG (2026-12-16, after the read; byte-safe runner, this gate alone), rows red: V1 the sha off by a digit 1 | V2 the Q1 line with 368 above 1 | V3 the word CANNOT 1 | V5 the
//   library's Q1 on SB 8 | V6 section 7 without its red-gate paragraph 1 (first written with text that wraps a line, so it was skipped; rerun on unwrapped text) | V7 section 7 says MORE did
//   not come 1 | V8 the row not DONE 1 | V9 a round run after the marker 1. FINDINGS, 0 red: V4 removed the re-play check itself, which no row can see. V4b (the brain's first action taken
//   from the sim's first observation, not the resting one) and V4c (SCRIPTED played on round 2's walls) stayed green with the re-play on four balls, so it was widened to all 600 balls of BS
//   and SS; both still stayed green. Neither changes any of those 1200 balls: the brain presses the same flippers from either first observation, and no SCRIPTED ball reaches the gap, so the
//   wall makes no difference to it. They change nothing played, as round 3's Z5 did. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as P from "./pinball4.mjs";
import * as P3 from "./pinball3.mjs";
import * as P2 from "./pinball2.mjs";
import * as P1 from "./pinball.mjs";
import * as T3 from "../../brain/pinball/pinballTable3.mjs";
import { PinballSim2, playBall2 } from "../../brain/pinball/pinballTable2.mjs";
import { TABLE, LANE_X } from "../../brain/pinball/pinballSim.mjs";
import { scripted } from "../../brain/pinball/pinballPlayers.mjs";
import { createHash } from "node:crypto";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const CHAMP = P.champOf();
console.log("pinball4-selfcheck -- round 4: the gap under the shooter lane's foot closed, then brain 7's flipping against SCRIPTED's on fresh balls\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the round's 600 balls, from 940001 + k; the four players; alpha 0.01; one question; the results file", J(P.BALLS) === J(Array.from({ length: 600 }, (_, k) => 940001 + k)) && J(P.PLAYERS) === J(["BB", "SS", "BS", "SB"]) &&
        P.ALPHA === 0.01 && P.RESULTS === "brain/pinball4Round.jsonl" && Object.keys(P.WORDS).length === 1 && P.RELAUNCH_MARK === 20);
    const used = new Set([...P1.AUDIT, ...P1.VALID, ...P2.AUDIT, ...P2.VALID, ...P3.BALLS]), battery = (s) => (s >= P1.RECIPE.batteryBase && s < P1.RECIPE.batteryBase + 1000) || (s >= P2.RECIPE.batteryBase && s < P2.RECIPE.batteryBase + 1000);
    ok("!! FRESH BALLS: none of rounds 1 to 3's balls, nor near either battery", P.BALLS.every((s) => !used.has(s) && !battery(s)) && used.has(920200) && used.has(910001));
    ok("!! the words are round 3's Q1", J(P.WORDS.Q1) === J(["THE BRAIN'S FLIPPING SCORES MORE THAN THE SCRIPT'S", "THE BRAIN'S FLIPPING SCORES LESS THAN THE SCRIPT'S", "THE BRAIN'S FLIPPING CANNOT BE TOLD APART FROM THE SCRIPT'S ON POINTS"]));
    const note = src("brain/PINBALL4_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the table fix, the balls, the four players, the question, the checks, the expectations, the file", /carried on down from the lane's foot \(x 18\.6, y 1\.5\) to y -2/.test(note) && /\*\*Balls 940001 to 940600\*\* \(600\)/.test(note) &&
        /\*\*BS\*\*: brain 7's flipping, SCRIPTED's launch/.test(note) && /\*\*Q1, the flipping\*\*: points, BS against SS/.test(note) && /Q1: MORE 75, CANNOT 23, LESS 2\./.test(note) &&
        /No ball of any player is relaunched more than 20 times \(described\): 90\./.test(note) && note.includes(P.RESULTS) && P.WORDS.Q1.every((w) => note.includes("`" + w + "`")) && /One test, so no correction is needed/.test(note));
});

console.log("\n2. THE TABLE");
section(() => {
    ok("!! round 4's table is round 2's walls and one more, from the lane's foot (18.6, 1.5) down to y -2", J(T3.FIX_WALL) === J([LANE_X, 1.5, LANE_X, -2]) && T3.WALLS3.length === TABLE.walls.length + 1 && J(T3.WALLS3.slice(0, -1)) === J(TABLE.walls) && J(T3.WALLS3.at(-1)) === J(T3.FIX_WALL));
    const probe = (fix) => { let hits = 0, n = 0; for (const x0 of [13, 14, 15, 16, 17, 18]) for (const y0 of [0.2, 0.6, 1.0, 1.4, 2.0, 3.0]) for (const sp of [10, 20, 30, 45, 60]) for (const deg of [-40, -20, -5, 0, 5, 20, 40]) {
        const s = new T3.PinballSim3({ seed: 1, strength: 0.5, fix }), a = deg * Math.PI / 180; s.x = x0; s.y = y0; s.vx = sp * Math.cos(a); s.vy = sp * Math.sin(a); s.t = 1; n++;
        for (let k = 0; k < 960 && !s.done; k++) s.substep(false, false); if (s.underFoot > 0) hits++; } return { hits, n }; };
    const old = probe(false), fixed = probe(true);
    ok("!! THE GAP IS CLOSED: 1260 shots along the bottom toward the lane find the space under its foot with round 2's walls, and never with round 4's", old.n === 1260 && old.hits > 0 && fixed.hits === 0, J([old, fixed]));
    const stuck = (fix) => { const p = P.policyOf(CHAMP.weights), sim = new T3.PinballSim3({ seed: 920110, strength: 0.5, fix }); let a = p.act(new T3.PinballEnv3().reset(920110));
        while (!sim.done) { sim.tick(a[0] > 0, a[1] > 0); if (sim.done) break; a = p.act(sim.observe()); } return sim; };
    const s0 = stuck(false), s1 = stuck(true);
    ok("!! ROUND 3'S STUCK BALL: 920110 under BS is relaunched 29,525 times with round 2's walls, and no more than a few times on round 4's table, never under the foot", s0.launches === 29525 && s0.underFoot > 0 && s1.launches <= 3 && s1.underFoot === 0, J([s0.launches, s1.launches, s1.end]));
    const same = (a, b) => a.seconds === b.seconds && a.points === b.points && a.end === b.end && a.launches === b.launches;
    ok("!! ONLY THE WALL CHANGED: with it taken out, this code plays SCRIPTED on 60 balls to the bit as round 2's table", Array.from({ length: 60 }, (_, k) => 1 + k).every((s) => same(T3.playBall3(s, 0.5, scripted, { fix: false }), playBall2(s, 0.5, scripted))));
    ok("!! rounds 1 and 2's files are untouched: round 2's table hash is the one its records hold", P2.simHash() === src(P2.RESULTS).split("\n").filter(Boolean).map((l) => JSON.parse(l)).find((r) => r.kind === "brain").simHash && P.simHash() !== P2.simHash());
    const e = new T3.PinballEnv3(); e.reset(5); const r = e.step([1, -1, 0]);
    ok("the env on round 4's table: its first step builds a PinballSim3 at the plunger the action sets", e.sim instanceof T3.PinballSim3 && e.sim instanceof PinballSim2 && e.sim.strength === 0.5 && Number.isFinite(r.reward));
});

console.log("\n3. THE PLAYERS");
section(() => {
    const b = P.brainStrength(CHAMP.weights), pl = P.playersOf(CHAMP.weights);
    ok("!! brain 7 is round 2's champion; its launch 0.079; the players as round 3's", CHAMP.seed === 7 && P2.hashWeights(CHAMP.weights) === CHAMP.weightsHash && b.toFixed(3) === "0.079" && J(pl) === J({ BB: ["B", b], SS: ["S", 0.5], BS: ["B", 0.5], SB: ["S", b] }));
    const bs = [910001, 910002, 910003, 910050];
    ok("!! the players on round 4's table differ from round 3's only by the wall: on balls that never reach the gap they play the same as round 3's", bs.every((s) => { const a = P.playMix(s, "B", 0.5, CHAMP.weights), c = P3.playMix(s, "B", 0.5, CHAMP.weights);
        return a.underFoot === 0 && a.seconds === c.seconds && a.points === c.points && a.end === c.end; }));
    let refused = false; try { P.playMix(910001, "X", 0.5, CHAMP.weights); } catch { refused = true; }
    ok("!! a flipping that is not B or S is refused", refused);
});

console.log("\n4. THE RECORDS (made here)");
const SIM = P.simHash(), BS_ = P.brainStrength(CHAMP.weights);
function planted(pts, extra = () => ({})) {
    const pl = P.playersOf(CHAMP.weights), out = [{ kind: "header", simHash: SIM, weightsHash: CHAMP.weightsHash, brainStrength: BS_, scriptStrength: 0.5 }];
    for (const n of P.PLAYERS) out.push({ kind: "player", player: n, flip: pl[n][0], strength: pl[n][1], balls: P.BALLS.map((s, i) => ({ s, seconds: 30, points: pts(n, i), end: "drain", launches: 1, underFoot: 0, ...extra(n, i) })) });
    return out;
}
section(() => {
    const R = (d) => P.reading(planted((n, i) => 1000 + (d[n] ?? 0) + (i % 3) * 100), CHAMP, SIM);
    const m = R({ BS: 100 }), l = R({ BS: -100 }), sb = R({ SB: 100 }), bb = R({ BB: 500 });
    ok("!! BS above SS on every ball: MORE; below: LESS", m.checks.length === 0 && m.tests.Q1.word === P.WORDS.Q1[0] && m.tests.Q1.above === 600 && l.tests.Q1.word === P.WORDS.Q1[1], J(m.checks));
    ok("!! Q1 IS NOT SB OR BB: SB or BB far above SS leaves it CANNOT, said only in the described line", sb.tests.Q1.word === P.WORDS.Q1[2] && sb.described.sbSsPoints.above === 600 && bb.tests.Q1.word === P.WORDS.Q1[2] && bb.described.bbSsPoints.above === 600);
    const near = (k) => P.reading(planted((n, i) => (n === "BS" ? (i < k ? 1100 : 900) : 1000)), CHAMP, SIM).tests.Q1;
    ok("!! at 0.01 on 600 balls: 333 above and 267 below is told (p 0.0079); 332 to 268 is not (p 0.0101)", near(333).word === P.WORDS.Q1[0] && near(333).p < 0.01 && near(332).word === P.WORDS.Q1[2] && near(332).p > 0.01, `${near(333).p} ${near(332).p}`);
    const tie = P.reading(planted((n, i) => (n === "BS" ? (i < 50 ? 1100 : i < 80 ? 900 : 1000) : 1000)), CHAMP, SIM).tests.Q1;
    ok("!! a tie counts against the claim: 50 above, 30 below and 520 equal is not told", tie.above === 50 && tie.below === 30 && tie.ties === 520 && tie.word === P.WORDS.Q1[2]);
    const over = P.reading(planted(() => 1000, (n, i) => (n === "SB" && i < 3 ? { launches: 21 } : n === "BB" && i < 2 ? { launches: 20 } : {})), CHAMP, SIM);
    ok("the described count: balls relaunched more than 20 times, over all players (21 counts, 20 does not)", over.described.overMark === 3);
    const up = planted((n, i) => 1000 + (i % 3) * 100);
    const broke = [["no header", up.slice(1)], ["the header twice", [up[0], ...up]], ["round 2's table", up.map((r) => (r.kind === "header" ? { ...r, simHash: P2.simHash() } : r))], ["another brain", up.map((r) => (r.kind === "header" ? { ...r, weightsHash: "y" } : r))],
        ["another brain launch", up.map((r) => (r.kind === "header" ? { ...r, brainStrength: 0.5 } : r))], ["another script launch", up.map((r) => (r.kind === "header" ? { ...r, scriptStrength: 0.6 } : r))],
        ["a player missing", up.filter((r) => r.player !== "SB")], ["a player twice", [...up, up[2]]], ["BS at the brain's launch", up.map((r) => (r.player === "BS" ? { ...r, strength: BS_ } : r))], ["SB with the brain's flipping", up.map((r) => (r.player === "SB" ? { ...r, flip: "B" } : r))],
        ["a ball missing", up.map((r) => (r.player === "SS" ? { ...r, balls: r.balls.slice(1) } : r))], ["another ball", up.map((r) => (r.player === "BB" ? { ...r, balls: r.balls.map((b, i) => (i === 7 ? { ...b, s: 920008 } : b)) } : r))],
        ["A BALL UNDER THE LANE'S FOOT", up.map((r) => (r.player === "BS" ? { ...r, balls: r.balls.map((b, i) => (i === 9 ? { ...b, underFoot: 1 } : b)) } : r))], ["a record of no kind", [...up, { kind: "what" }]], ["a fifth player", [...up, { ...up[1], player: "NN" }]]];
    ok("!! checkRecords: nothing on the planted good set, and something on every broken one", P.checkRecords(up, CHAMP, SIM).length === 0 && broke.every(([, L]) => P.checkRecords(L, CHAMP, SIM).length > 0), broke.filter(([, L]) => P.checkRecords(L, CHAMP, SIM).length === 0).map(([n]) => n).join("; ") || "all " + broke.length + " broken sets named");
    ok("!! each of 15 broken record sets is refused, and nothing is weighed", broke.length === 15 && broke.every(([, L]) => { const x = P.reading(L, CHAMP, SIM); return x.checks.length > 0 && x.tests === null; }));
    const L = P.readingLines(m);
    ok("readingLines prints the checks, the four players, the test with its word and the one-test line, the two described lines", L.length === 2 + 4 + 3 + 2 && L.includes("  " + P.WORDS.Q1[0]) && L.includes("  (one test at alpha 0.01)") && /^described: SB against SS on points /.test(L.at(-2)) && /^described: balls relaunched more than 20 times, over all four players: 0$/.test(L.at(-1)) && /no ball under the lane's foot; the brain's launch 0\.079, the script's 0\.5$/.test(L[0]));
    ok("readingLines says a failed check first and weighs nothing", P.readingLines(P.reading(broke[0][1], CHAMP, SIM))[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:");
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run and read, nothing else", J(P.parseArgs(["run"])) === J({ cmd: "run" }) && J(P.parseArgs(["read"])) === J({ cmd: "read" }) && [["run", "x"], ["job"], [], ["read", "1"]].every((a) => P.parseArgs(a) === null));
    const c = src("tools/ship/takePinball4.mjs");
    ok("!! the command plays the round once into its file, prints no score, refuses a second run, and is this round's", /P\.runRound\(\)/.test(c) && /the round is played once/.test(c) && /no score printed/.test(c) && /FILE = path\.join\(ENG, P\.RESULTS\)/.test(c) && /import \* as P from "\.\/pinball4\.mjs"/.test(c) && !/pinball3|920001/.test(c) && /940001 to 940600/.test(c));
    ok("!! runRound plays every ball for every player on round 4's table after a header of round 4's table hash", /out = \[\{ kind: "header", simHash: simHash\(\)/.test(src("tools/ship/pinball4.mjs")) && /BALLS\.map\(\(s\) => playMix\(s, flip, strength, champ\.weights\)\)/.test(src("tools/ship/pinball4.mjs")) && /new PinballSim3\(\{ seed, strength \}\)/.test(src("tools/ship/pinball4.mjs")));
    const me = src("tools/ship/pinball4-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    ok("!! BEFORE THE VERDICT THIS GATE PLAYS NO BALL OF THE ROUND, RUNS NO ROUND, and reads no record of the round's", !/runRound\(|path\.join\(ENG, P\.RESULTS\)|src\(P\.RESULTS\)|playMix\(P\.BALLS/.test(me) && !/\b94\d{4}\b/.test(me.split("940001 + k").join("").split("Balls 940001 to 940600").join("").split("940001 to 940600").join("")) && !/import[^;]*child_process/.test(me));
});

// === THE VERDICT (brain/PINBALL4_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at 7439d761b before it was read, and is read here from the file; 1200 balls played again, about a minute)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, P.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = P.reading(lines, CHAMP);
    ok("!! the results file is the one the run wrote: 5 records, sha256 d5667034af70f547...", lines.length === 5 && createHash("sha256").update(bytes).digest("hex") === "d5667034af70f547c74c1cc1b838f6b6c251f4d57e4f78632754b37d66cad298");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(P.readingLines(R)) === J([
        "the checks hold: round 4's table and brain 7, every ball once for each of the four players, no ball under the lane's foot; the brain's launch 0.079, the script's 0.5",
        "player  mean s  median s  mean pts  median pts  alive at limit  launches  most launches",
        "BB       41.29     49.04      1427        1500             244     1.412              4",
        "SS       41.44     49.47       992         900             259     1.315              4",
        "BS       39.61     43.86      1384        1400             222     1.378              4",
        "SB       41.44     49.38       960         900             252     1.357              4",
        "Q1 (the flipping: points, BS against SS, the same ball): 367 above, 202 below, 31 equal; exact two-sided p 4.993e-8",
        "  THE BRAIN'S FLIPPING SCORES MORE THAN THE SCRIPT'S",
        "  (one test at alpha 0.01)",
        "described: SB against SS on points 277 above, 298 below, 25 equal, p 1.000e+0; BB against SS on points 381 above, 197 below, 22 equal, p 3.782e-11; on seconds 245 above, 260 below, 95 equal, p 1.000e+0; BB against BS on points 301 above, 282 below, 17 equal, p 9.674e-1; BB against SB on points 390 above, 177 below, 33 equal, p 1.803e-13",
        "described: balls relaunched more than 20 times, over all four players: 0"]), J(P.readingLines(R).slice(2, 7)));
    ok("!! *** Q1 THE BRAIN'S FLIPPING SCORES MORE THAN THE SCRIPT'S (367 to 202, 31 equal) ***", R.tests.Q1.word === P.WORDS.Q1[0] && R.tests.Q1.above === 367 && R.tests.Q1.below === 202 && R.tests.Q1.ties === 31);
    const rec = (n, s) => lines.find((r) => r.kind === "player" && r.player === n).balls.find((b) => b.s === s), pl = P.playersOf(CHAMP.weights);
    const again = ["BS", "SS"].flatMap((n) => P.BALLS.map((s) => [n, s])), diff = again.filter(([n, s]) => J(P.playMix(s, pl[n][0], pl[n][1], CHAMP.weights)) !== J(rec(n, s)));
    ok("!! PLAYED AGAIN AFTER THE READING: BS and SS, the two players Q1 compares, on all 600 balls give their records to the bit (widened from four balls by sabotages V4b and V4c)", again.length === 1200 && diff.length === 0, J(diff.slice(0, 3)));
    const note = src("brain/PINBALL4_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries the word, the commit, the red gate said plainly, the after-seeing part, every expectation against what came",
        /## 7\. The result/.test(note) && res.includes(`\`${R.tests.Q1.word}\``) && /7439d761b/.test(res) && /\*\*Said plainly:\*\* the gate was 1 red when the round was played/.test(res) && /02ebebfc9/.test(res) &&
        /\*\*Read after seeing the scores, and not tested:\*\*/.test(res) && /Q1 MORE \(75\): \*\*came\*\*/.test(res) && /Q1 CANNOT \(23\): \*\*did not come\*\*/.test(res) && /Q1 LESS \(2\): \*\*did not come\*\*/.test(res) && /\(90, described\): \*\*came\*\*, the most was 4/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "swek-brains-play-pinball"')[1].split("},")[0];
    ok("the backlog row says round 4 is DONE, names section 7 and the word", /-- ROUND 4 DONE -- read 2026-12-16 \(brain\/PINBALL4_WIP\.md section 7, results 7439d761b\): THE BRAIN'S FLIPPING SCORES MORE THAN THE SCRIPT'S/.test(row));
    const post = src("tools/ship/pinball4-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate runs no round and starts no process: it plays four balls again", !/runRound\(/.test(post) && (post.match(/P\.playMix\(/g) || []).length === 1 && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});
console.log(`\npinball4-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
