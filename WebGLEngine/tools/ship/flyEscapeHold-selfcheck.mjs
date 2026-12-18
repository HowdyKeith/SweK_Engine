// WebGLEngine/tools/ship/flyEscapeHold-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeHold-selfcheck.mjs      (a few seconds; IT NEVER RUNS THE ROUND -- before the verdict it trains only on draw 900 with recipes of a few iterations and reads no record of the round's)
//
// THE GATE OF ESCAPE ROUND 33 OF THIS SERIES (registered in brain/FLY_ESCAPE_HOLD_WIP.md before tools/ship/flyEscapeHold.mjs and tools/ship/takeFlyEscapeHold.mjs existed): round 23's real escape
// circuit trained with its jump held until a strike is near.
//
//   1  THE ROUND'S NUMBERS   the draws fresh, the hold 0.9 and its geometry, round 23's recipe, scene and file, the words, the registration says the same
//   2  THE HOLD              below 0.9 it answers "do not jump", at 0.9 and above the fly's own answer; the fly answers every tick; outside the reflex start
//   3  THE TRAINING          at a hold of 0 it is round 23's training to the bit; at 0.9 it is not
//   4  THE RECORDS           made here on round 23's committed file: H1 and H2 BETTER, WORSE, CANNOT; broken sets refused
//   5  THE COMMAND           it is this round's; no training of its draws, no read of its records
// SABOTAGE LOG (2026-12-17, before any training of the round's draws; byte-safe runner, this gate alone): H1 draws round 32's 3 | H2 the hold 0.8 5 | H3 the hold on the looming rate 3 | H4 the hold
//   strict 2 | H5 the fly asked only when let 1 | H6 the hold inside the reflex start 1 | H7 no reflex start 3 | H8 round 24's recipe 3 | H9 the walking scene 2 | H10 H1 against the reflex 2 | H11 H2
//   the other way 2 | H12 the hold tag unchecked 2 | H13 round 23's file unchecked 1 | H14 the command's recheck another 1 | H15 an expectation moved 1 | H16 alpha 0.05 1 | H17 the arm unchecked 2.
//   None went 0 red. Building it: the fresh-draw scan first went red on a score of 0.3446 in another gate; it now reads libraries and commands only, and whole numbers only.
//
// VERDICT SABOTAGES (2026-12-17, after the reading; each run, then restored by hash; reds in brackets):
//   V1 the note says the run restarted [1] | V2 an expectation marked wrongly [1] | V3 the row still says TAKEN [1] | V4 alpha far smaller [4] |
//   V5 H2's direction turned [5] | V6 the note hides the one score [1] | V7 the hold at 0 [4] | V8 a reading line changed [1] |
//   V9 the gate trains after the marker [1]. All 9 red. Not sabotaged, and said: the three flies scored again all score 0.9553, so scoring one
//   with another's weights would stay green; the score-to-the-bit row is what holds the scores, and V7 shows the hold is what makes them.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeHold.mjs";
import { ReflexStart } from "../../brain/rl/reflexStart.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), OWN = 900, TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 2, battery: 24 }), AUD = Object.freeze([900001, 907920, 915839]);
const r23bytes = fs.readFileSync(path.join(ENG, C.C23.RESULTS)), r23sha = createHash("sha256").update(r23bytes).digest("hex"), r23 = r23bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));

console.log("flyEscapeHold-selfcheck -- escape round 33 of this series (the jump held until a strike is near): the numbers, the hold, the training, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    const others = fs.readdirSync(path.join(ENG, "tools", "ship")).filter((f) => /^(take)?[fF]lyEscape.*\.mjs$/.test(f) && !/Hold|-selfcheck/.test(f)).filter((f) => /(?<![.\d])34[0-4]\d(?![.\d])/.test(src(path.join("tools", "ship", f))));
    ok("!! draws 3401 to 3448 (48), named by no other escape library or command (3400 to 3449 as a whole number), not the gate's own", J(C.DRAWS) === J(Array.from({ length: 48 }, (_, k) => 3401 + k)) && others.length === 0 && !C.DRAWS.includes(OWN), others.join(", "));
    ok("!! the hold is 0.9 on the size, obs[1]: min(1, 2 x 2 atan(0.6 / d)) reads 0.9 at 2.62 cells, nearer than any pass comes (3)", C.HOLD === 0.9 && C.SIZE === 1 && Math.abs(0.6 / Math.tan(C.HOLD / 4) - 2.62) < 0.005);
    ok("!! round 23's circuit, scene and recipe: round 5's GF arm (454 weights) in the take-off scene, round 3's recipe, the reflex start inside the arm and none on the round", C.ROUND.TAKEOFF === true && C.ROUND.START === null && C.ROUND.MEMORY === false && C.WEIGHT === 454 &&
        J(C.RECIPE) === J(C.C23.RECIPE) && C.C23.ROUND.START === "reflex" && J(C.ROUND.AUDIT) === J(C.C23.ROUND.AUDIT));
    ok("!! round 23's results file as committed (sha256 a329675b...), passing its checks", r23sha === C.C23_SHA256 && C.C23.checkRecords(r23, { deep: false }).length === 0 && r23.find((r) => r.kind === "floors").model.score > 0.95);
    ok("!! the words and the results file", C.RESULTS === "brain/flyEscapeHoldRound.jsonl" &&
        J(C.WORDS.H1) === J(["HELD UNTIL A STRIKE IS NEAR, THE TRAINED ESCAPE CIRCUIT ESCAPES BETTER THAN THE PUBLISHED GIANT FIBER MODEL", "HELD UNTIL A STRIKE IS NEAR, THE TRAINED ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL", "HELD UNTIL A STRIKE IS NEAR, THE TRAINED ESCAPE CIRCUIT CANNOT BE TOLD APART FROM THE PUBLISHED GIANT FIBER MODEL"]) &&
        J(C.WORDS.H2) === J(["HOLDING THE JUMP UNTIL A STRIKE IS NEAR TRAINS A BETTER TAKE-OFF FLY THAN ROUND 23'S", "HOLDING THE JUMP UNTIL A STRIKE IS NEAR TRAINS A WORSE TAKE-OFF FLY THAN ROUND 23'S", "HOLDING THE JUMP UNTIL A STRIKE IS NEAR CANNOT BE TOLD APART FROM ROUND 23'S"]));
    const note = src("brain/FLY_ESCAPE_HOLD_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the draws, the hold, the tests, the expectations", /\*\*Draws 3401 to 3448\*\* \(48\)/.test(note) && /\*\*c = 0\.9\*\* \(the strike within 2\.62 cells\)/.test(note) && /\* H2 BETTER: 50\. H2 CANNOT: 25\. H2 WORSE: 25\. \* H1 WORSE: 60\. H1 CANNOT: 30\. H1 BETTER: 10\./.test(note));
});

console.log("\n2. THE HOLD");
section(() => {
    let calls = 0; const inner = { act: () => { calls++; return [0.7]; }, getParams: () => new Float32Array(3), setParams() {} }, h = new C.Held(inner, 0.9), o = (sz) => [1, sz, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0];
    ok("!! below 0.9 the answer is 'do not jump'; at 0.9 and above it is the fly's own; the fly answers every tick", J(h.act(o(0.5))) === "[-1]" && J(h.act(o(0.8999))) === "[-1]" && J(h.act(o(0.9))) === "[0.7]" && J(h.act(o(1))) === "[0.7]" && calls === 4);
    ok("!! a hold outside [0, 1] or with no fly is refused", [-0.1, 1.1, NaN].every((c) => { try { new C.Held(inner, c); return false; } catch { return true; } }) && (() => { try { new C.Held(null, 0.5); return false; } catch { return true; } })());
    const p = C.ROUND.policyOf("HELD", OWN);
    ok("!! THE HOLD IS OUTSIDE THE REFLEX START (it holds the reflex's part too): a held fly is Held around ReflexStart, at 0.9", p instanceof C.Held && p.inner instanceof ReflexStart && p.c === 0.9 && p.paramCount() === 454);
    const q = C.roundOf(0).policyOf("HELD", OWN), g = C.C23.ROUND.policyOf("GF", OWN), obs = [1, 0.3, 0.2, 0.01, 0.6, 0.8, 0, 0, 0, 1, 0.05, 0, 0];
    ok("!! at a hold of 0 the held fly answers as round 23's own fly, from the same start", J(q.getParams()) === J(g.getParams()) && J(q.act(obs)) === J(g.act(obs)));
});

console.log("\n3. THE TRAINING (draw 900, 2 iterations)");
section(() => {
    const a = C.roundOf(0).trainOne("HELD", OWN, TINY, AUD), b = C.C23.ROUND.trainOne("GF", OWN, TINY, AUD), h = C.trainJob(OWN, TINY);
    ok("!! A HOLD OF 0 IS ROUND 23's TRAINING TO THE BIT: the same weights and score", a.weightsHash === b.weightsHash && a.score === b.score, `${a.weightsHash.slice(0, 12)} ${b.weightsHash.slice(0, 12)}`);
    ok("!! a job holds at 0.9 and trains another fly, tagged take-off and hold, with the recipe given", h.weightsHash !== b.weightsHash && h.takeoff === true && h.hold === 0.9 && h.arm === "HELD" && J(h.recipe) === J(TINY));
});

console.log("\n4. THE RECORDS (made here, against round 23's committed file)");
const base = (() => { const r = r23.find((x) => x.kind === "draw"); return { ...r, arm: "HELD", hold: 0.9, takeoff: true, recipe: { ...C.RECIPE } }; })();
function planted(score) { const out = C.DRAWS.map((s) => ({ ...base, s, score: score(s) })); out.push({ ...out[0], kind: "recheck" }); return out; }
section(() => {
    const old = r23.filter((r) => r.kind === "draw").map((r) => r.score).sort((a, b) => a - b), rd = (L) => C.reading(L, r23, r23sha, false);
    const R1 = rd(planted(() => 0.97)), R2 = rd(planted(() => 0.91)), R3 = rd(planted((s) => (s % 2 ? 0.9600 : 0.9575))), R4 = rd(planted((s) => old[s - 3401]));
    ok("!! H1 against round 23's model floor and H2 against round 23's 48: above all BETTER on both; below both WORSE; astride the model H1 CANNOT; round 23's own scores H2 CANNOT", R1.checks.length === 0 && R1.H1.word === C.WORDS.H1[0] && R1.H2.word === C.WORDS.H2[0] &&
        R2.H1.word === C.WORDS.H1[1] && R2.H2.word === C.WORDS.H2[1] && R3.H1.word === C.WORDS.H1[2] && R4.H2.word === C.WORDS.H2[2] && R4.H2.p > 0.99 && R1.H1.ref === r23.find((r) => r.kind === "floors").model.score, J(R1.checks.slice(0, 2)));
    const split = (k) => rd(planted((s) => (s - 3401 < k ? 0.96 : 0.957))).H1;
    ok("!! H1 AT 0.01: 32 above and 16 below is not told, 34 and 14 is", split(32).word === C.WORDS.H1[2] && split(32).p > 0.01 && split(34).word === C.WORDS.H1[0]);
    const good = planted(() => 0.97), at = (s, f) => good.map((r) => (r.kind === "draw" && r.s === s ? f(r) : r));
    const broke = [["a draw missing", good.filter((r) => r.s !== 3420)], ["a draw twice", [...good, good[5]]], ["round 24's recipe", at(3421, (r) => ({ ...r, recipe: { ...r.recipe, iters: 300 } }))], ["no hold", at(3422, (r) => ({ ...r, hold: undefined }))],
        ["another hold", at(3423, (r) => ({ ...r, hold: 0.5 }))], ["a walking-scene record", at(3424, (r) => ({ ...r, takeoff: undefined }))], ["round 23's arm", at(3425, (r) => ({ ...r, arm: "GF" }))], ["a draw not registered", at(3426, (r) => ({ ...r, s: 1001 }))],
        ["weights not their hash", at(3427, (r) => ({ ...r, weightsHash: "x" }))], ["a score not a share", at(3428, (r) => ({ ...r, score: 1.2 }))], ["a short history", at(3429, (r) => ({ ...r, history: r.history.slice(0, -1) }))],
        ["another wiring", at(3430, (r) => ({ ...r, edges: r.edges + 1 }))], ["the recheck another", good.map((r) => (r.kind === "recheck" ? { ...r, score: 0.1 } : r))], ["the recheck of another draw", good.map((r) => (r.kind === "recheck" ? { ...r, s: 3402 } : r))],
        ["a record of no kind", [...good, { kind: "floors" }]]];
    const R = broke.map(([n, L]) => [n, rd(L)]);
    ok("!! checkRecords, called directly: nothing on the planted good set, and something on every broken one", C.checkRecords(good, r23, r23sha).length === 0 && broke.every(([, L]) => C.checkRecords(L, r23, r23sha).length > 0), J(broke.filter(([, L]) => !C.checkRecords(L, r23, r23sha).length).map(([n]) => n)));
    ok(`!! each of ${broke.length} broken record sets is refused by name, and nothing is weighed`, R.every(([, x]) => x.checks.length > 0 && x.H1 === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    ok("!! another round 23 file is refused before anything", rd(good).checks.length === 0 && C.reading(good, r23, "0", false).checks.length === 1 && C.reading(good, r23.slice(1), r23sha, false).checks.length > 0);
    const L = C.readingLines(R1), Lf = C.readingLines({ ...R1, flown: { dist: 1.5, withDist: 48, jumps: 2, score: 0.97 } });
    ok("readingLines prints the checks, the held, the flights when flown, H1 and H2 and their words", L.length === 6 && L.includes("  " + C.WORDS.H1[0]) && L.includes("  " + C.WORDS.H2[0]) && Lf.length === 7 && /a strike jump at 1\.50 cells/.test(Lf[2]));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job S, recheck -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["job", "3420"])) === J({ cmd: "job", s: 3420 }) && [["job", "3400"], ["job", "3449"], ["floors"], ["bogus"], []].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeHold.mjs");
    ok("!! the command is this round's: one training of every draw, draw 3401 a second time, round 23's file read with its hash, no score printed", /FP\.trainJob\(args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\(FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) && /path\.join\(ENG, FP\.C23\.RESULTS\)/.test(c) &&
        /import \* as FP from "\.\/flyEscapeHold\.mjs"/.test(c) && /no score is printed/.test(c) && !/TakeoffLong|SMALL300/.test(c));
    const me = src("tools/ship/flyEscapeHold-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0].replace(/\/\/.*$/gm, "");
    const calls = [...pre.matchAll(/(?:trainJob|trainOne)\(([^)]*)\)/g)].map((m) => m[1]);
    ok("!! BEFORE THE VERDICT THIS GATE TRAINS ONLY DRAW 900 WITH 2 ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", calls.length === 3 && calls.every((x) => /OWN, TINY/.test(x)) && !/path\.join\(ENG, C\.RESULTS\)/.test(pre) && !/import[^;]*child_process/.test(me), J(calls));
});
// === THE VERDICT (brain/FLY_ESCAPE_HOLD_WIP.md section 8): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at b43a25cb3 before it was read, and is read here from the file; three flies scored again, and every fly flown again for the described line)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines, r23, r23sha), rec = (s) => lines.find((r) => r.kind === "draw" && r.s === s);
    ok("!! the results file is the one the run wrote: 49 records, sha256 0647f6c865bb... (53.1 minutes)", lines.length === 49 && createHash("sha256").update(bytes).digest("hex") === "0647f6c865bb720aa9c18f7397617b7de260778f75cbca4a7e9feec501ceaecc");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R)) === J([
        "the checks hold: round 23's file as committed and passing its checks; 48 trainings through the hold at 0.9 in the take-off scene, each once and whole; draw 3401 the same twice",
        "held (48): mean 0.9553 median 0.9553 least 0.9553 most 0.9553; above the reflex 48, above the model 0; a fly's mean caught 0.00, fled 12.0 of 329.0 passes, fed 0.9107; round 23's mean 0.9386",
        "      described, flown again on the 200 audit lives: a strike jump at 2.34 cells (the mean of 48 flies that made one), 1.82 jumps a life; the score again 0.9553",
        "H1 (against the model fly's 0.9587): 0 above, 48 below, 0 equal; exact two-sided p 7.105e-15",
        "  HELD UNTIL A STRIKE IS NEAR, THE TRAINED ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL",
        "H2 (against round 23's 48): ranks sum to 3048 (the middle is 2328), ties 0; exact two-sided p 3.379e-8",
        "  HOLDING THE JUMP UNTIL A STRIKE IS NEAR TRAINS A BETTER TAKE-OFF FLY THAN ROUND 23'S"]), J(C.readingLines(R).slice(1, 3)));
    ok("!! *** H1: WORSE THAN THE PUBLISHED GIANT FIBER MODEL (0 above, 48 below) *** -- *** H2: A BETTER TAKE-OFF FLY THAN ROUND 23'S (p 3.4e-8) ***", R.H1.word === C.WORDS.H1[1] && R.H1.above === 0 && R.H1.below === 48 && R.H2.word === C.WORDS.H2[0] && R.H2.sumA === 3048);
    const ds = lines.filter((r) => r.kind === "draw");
    ok("!! AS THE NOTE SAYS, READ AFTER SEEING: all 48 held flies have one score to the bit with 48 different weight sets", new Set(ds.filter((r) => r.arm === "HELD" && r.s !== undefined).map((r) => r.score)).size === 1 && new Set(ds.map((r) => r.weightsHash)).size === 48);
    const again = (s) => C.ROUND.auditScore(C.heldFly(rec(s))).score;
    ok("!! SCORED AGAIN AFTER THE READING (chosen before it: the first, middle and last draws): 3401, 3424 and 3448 give their scores again from their weights to the bit, through the hold", again(3401) === rec(3401).score && again(3424) === rec(3424).score && again(3448) === rec(3448).score);
    const note = src("brain/FLY_ESCAPE_HOLD_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 8. The result"));
    ok("the registration's RESULT SECTION (section 8) carries both words, the commit, the run, the one score said and what it does to H2's meaning, every expectation against what came",
        /## 8\. The result/.test(note) && res.includes(`\`${R.H1.word}\``) && res.includes(`\`${R.H2.word}\``) && /b43a25cb3/.test(res) && /in one run of 53\.1 minutes at 2 jobs, with no restart/.test(res) &&
        /\*\*Read after seeing the scores, and not tested:\*\*/.test(res) && /All 48 held flies score 0\.9553281 to every printed digit, though their 48 weight sets are all different/.test(res) && /the held flies beat round 23's because of the hold/.test(res) &&
        /H2 BETTER \(50\): \*\*came\*\*/.test(res) && /H2 CANNOT \(25\): \*\*did not come\*\*/.test(res) && /H2 WORSE \(25\): \*\*did not come\*\*/.test(res) &&
        /H1 WORSE \(60\): \*\*came\*\*/.test(res) && /H1 CANNOT \(30\): \*\*did not come\*\*/.test(res) && /H1 BETTER \(10\): \*\*did not come\*\*/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "fly-escape-hold"')[1].split("},")[0];
    ok("the backlog row is DONE, names section 8, both words and that the gain is the hold rule's", /blocker: "DONE -- read 2026-12-17 \(brain\/FLY_ESCAPE_HOLD_WIP\.md section 8, results b43a25cb3\): HELD UNTIL A STRIKE IS NEAR[^"]*WORSE[^"]*TRAINS A BETTER TAKE-OFF FLY[^"]*the gain is the hold rule's, not the training's/.test(row) && /was TAKEN 2026-12-17/.test(row));
    const post = src("tools/ship/flyEscapeHold-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing: it scores and flies flies from their weights and starts no process", !/trainJob\(|trainOne\(/.test(post) && (post.match(/C\.heldFly\(/g) || []).length === 1 && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});
console.log(`\nflyEscapeHold-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
