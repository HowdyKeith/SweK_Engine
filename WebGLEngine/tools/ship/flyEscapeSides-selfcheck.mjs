// WebGLEngine/tools/ship/flyEscapeSides-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeSides-selfcheck.mjs      (a few seconds; IT NEVER RUNS THE ROUND -- before the verdict it trains only on draw 900 with recipes of a few iterations, reads no record of the
// round's, and starts no process)
//
// THE GATE OF ESCAPE ROUND 15 (registered in brain/FLY_ESCAPE_SIDES_WIP.md before tools/ship/flyEscapeSides.mjs, tools/ship/takeFlyEscapeSides.mjs and the scene's sided view existed): real left and
// right eyes, sides only.
//
//   1  THE ROUND'S NUMBERS      the draws (none any escape round trained), the arms, the recipe, the words; the registration says the same
//   2  THE SCENE                the sided view is off by default and changes nothing; on, the first 13 numbers are the same to the bit and the four new ones are copies by side; the facing; left is left
//   3  THE ARMS                 SIDES gives each cell its own side, CROSS the other, BOTH is round 5's GF arm and trains to the bit as it does; the start is the reflex
//   4  THE RECORDS              made here, scores planted: E1 and E2 each better, worse and not told, ties against the claim; the broken sets refused
//   5  THE COMMAND              it is this round's; before the verdict no training of the round's draws, no read of its records
//   6  THE VERDICT              the results file as committed unread at c51593d36: the checks, the reading to the line, E1 and E2, what is described, re-scores, the note
// SABOTAGE LOG (2026-12-04) -- byte-safe runner, this gate alone, rows red: T1 the draws round 13's 6 | T2 SIDES given both eyes 1 | T3 CROSS the real sides 1 | T4 left the other way 1 | T5 the
//   facing never turns 2 | T6 the start faces home 1 | T7 dead ahead the left eye only 1 | T8 the sided view draws a new number 1 | T9 the round in the plain scene 3 | T10 the trainer's scene plain 1 |
//   T11 E1 against CROSS 1 | T12 E1 not paired by draw 2 | T13 alpha 0.05 1 | T14 the recheck unchecked 1 | T15 the untrained flies unchecked 1 | T16 the command rechecks BOTH 1 | T17 a round draw
//   trained before the verdict 1 | T18 an expectation moved 1. FINDING: T7 first went 0 red -- no mover is ever dead ahead on the gate's lives, and the check asked sideOf, not the view; section 2 now
//   reads the view at bearings -90, 90 and 0 degrees. Restored, sha256 all identical.
// THE VERDICT'S SABOTAGES (2026-12-04, after the reading, the same runner, this gate alone): V1 the file's hash one digit off 1 | V2 the pinned reading 25 above 1 | V3 E1 against CROSS 4 | V4 the
//   pairs reversed 7 | V5 left the other way 3 | V6 the note names another commit 1 | V7 the note drops that it is the sides 1 | V8 the note's E1 CANNOT came 1 | V9 the re-scores in the plain scene 4 |
//   V10 a training after the marker 1 | V11 the failure mark 0.75 3 | V12 the note drops what it means 1. None went 0 red. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeSides.mjs";
import * as V5 from "./flyEscapeVision.mjs";
import * as R3 from "./flyEscapeFresh.mjs";
import * as R4 from "./flyEscapeMemory.mjs";
import * as R2 from "./flyEscapeReflex.mjs";
import * as E1 from "./flyEscape.mjs";
import * as V6 from "./flyEscapeDegree.mjs";
import * as V7 from "./flyEscapeSplit.mjs";
import * as V8 from "./flyEscapeFibres.mjs";
import * as V9 from "./flyEscapeHabituate.mjs";
import * as V10 from "./flyEscapeCoact.mjs";
import * as V11 from "./flyEscapeFibreOnly.mjs";
import * as C12 from "./flyEscapeFishMemory.mjs";
import * as C13 from "./flyEscapeMemoryStep.mjs";
import { EscapeEnv, RULES, OBS_DIM, SIDED_OBS_DIM, SIZE_L, LOOM_L, SIZE_R, LOOM_R } from "../../brain/rl/escapeEnv.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";
import { unpackWeights } from "./paintingFly.mjs";
import { createHash } from "node:crypto";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const OWN = 900, TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 2, battery: 24 }), LIVES = Object.freeze([123457, 123459, 123461, 123463]);

console.log("flyEscapeSides-selfcheck -- escape round 15 (real left and right eyes, sides only): the numbers, the scene, the arms, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! draws 501 to 532; three arms: SIDES, BOTH, CROSS", J(C.DRAWS) === J(Array.from({ length: 32 }, (_, k) => 501 + k)) && J(C.ARM_NAMES) === J(["SIDES", "BOTH", "CROSS"]));
    const used = new Set([...E1.SEEDS, ...R2.SEEDS, ...R3.SEEDS, ...R4.SEEDS, ...V5.SEEDS, ...V6.DRAWS, ...V7.DRAWS, ...V8.DRAWS, ...V9.SEEDS, ...V10.SEEDS, ...V11.SEEDS, ...C12.DRAWS, ...C13.DRAWS]);
    ok("!! NONE OF THE DRAWS ANY ESCAPE ROUND TRAINED (rounds 1 to 13: 1 to 208, 301 to 332, 401 to 448), nor the gate's own", C.DRAWS.every((s) => !used.has(s)) && Math.max(...used) === 448 && !C.DRAWS.includes(OWN) && !used.has(OWN));
    ok("!! round 3's recipe (round 5's), started at the reflex, the best return kept, no memory, THE SIDED SCENE (17 numbers), these draws; 454 weights", J(C.RECIPE) === J(R3.RECIPE) && J(C.RECIPE) === J(V5.RECIPE) && C.ROUND.START === "reflex" && C.ROUND.REPORT === "return" &&
        C.ROUND.MEMORY === false && C.ROUND.SIDES === true && C.ROUND.OBS_DIM === 17 && E1.makeEscapeRound({ results: "x" }).SIDES === false && E1.makeEscapeRound({ results: "x" }).OBS_DIM === 13 && J(C.ROUND.SEEDS) === J(C.DRAWS) && C.WEIGHT === 454 && C.ARM_NAMES.every((a) => C.ROUND.WEIGHTS[a] === 454));
    ok("!! the words, alpha 0.01, the floors, the failure mark 0.72, the results file", J(C.WORDS.E1) === J(["A FLY WITH SIDED EYES ESCAPES BETTER THAN ONE THAT SEES WITH BOTH EYES IN EVERY CELL", "A FLY WITH SIDED EYES ESCAPES WORSE THAN ONE THAT SEES WITH BOTH EYES IN EVERY CELL", "A FLY WITH SIDED EYES CANNOT BE TOLD APART FROM ONE THAT SEES WITH BOTH EYES IN EVERY CELL"]) &&
        J(C.WORDS.E2) === J(["THE REAL SIDES ESCAPE BETTER THAN SWAPPED SIDES", "THE REAL SIDES ESCAPE WORSE THAN SWAPPED SIDES", "THE REAL SIDES CANNOT BE TOLD APART FROM SWAPPED SIDES"]) &&
        C.ALPHA === 0.01 && C.FLOORS.reflex === 0.6465 && C.FAIL_BELOW === 0.72 && C.RESULTS === "brain/flyEscapeSidesRound.jsonl");
    const note = src("brain/FLY_ESCAPE_SIDES_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the draws, the arms, the facing, the tests, the expectations", /\*\*Draws 501 to 532\*\* \(32\), none trained by any escape round/.test(note) && /\*\*CROSS\*\*: SIDES with the sides swapped/.test(note) &&
        /The facing is the way the fly last walked/.test(note) && /\(dx, dz\) \. \(fz, -fx\) > 0/.test(note) && /the exact sign test over the 32 draws paired by draw/.test(note) && /E1 CANNOT: 70\. E1 BETTER: 15\. E1 WORSE: 15\. E2 CANNOT: 85\./.test(note));
});

console.log("\n2. THE SCENE");
section(() => {
    const plain = new EscapeEnv({ maxSteps: 160 }), sided = new EscapeEnv({ maxSteps: 160, sides: true });
    ok("!! off by default: 13 numbers; on: 17, the four at 13 to 16; anything but true refused", plain.obsDim === OBS_DIM && OBS_DIM === 13 && sided.obsDim === SIDED_OBS_DIM && SIDED_OBS_DIM === 17 && J([SIZE_L, LOOM_L, SIZE_R, LOOM_R]) === J([13, 14, 15, 16]) &&
        (() => { try { new EscapeEnv({ sides: 1 }); return false; } catch { return true; } })());
    let same = true, copies = true, sidedTicks = 0, left = 0, right = 0, rets = [];
    for (const seed of LIVES) {
        let a = plain.reset(seed), b = sided.reset(seed), done = false, k = 0;
        while (!done) {
            if (J([...a]) !== J([...b].slice(0, 13))) same = false;
            if (b[0] > 0) { sidedTicks++; const s = sided.sideOf(Math.atan2(b[5], b[4])); if (s > 0) left++; if (s < 0) right++;
                const want = [s >= 0 ? b[1] : 0, s >= 0 ? b[2] : 0, s <= 0 ? b[1] : 0, s <= 0 ? b[2] : 0]; if (J([...b].slice(13)) !== J(want)) copies = false; }
            else if (J([...b].slice(13)) !== J([0, 0, 0, 0])) copies = false;
            const act = (k++ % 7 < 3) ? [1] : RULES.reflex(a), ra = plain.step(act), rb = sided.step(act); a = ra.obs; b = rb.obs; done = ra.done;
            if (ra.reward !== rb.reward || ra.done !== rb.done) same = false;
        }
        rets.push(plain.ret === sided.ret);
    }
    ok("!! WITH IT ON THE SCENE IS THE SAME TO THE BIT: the first 13 numbers, every reward and every end, on 4 lives with a fly that walks both ways", same && rets.every(Boolean));
    ok("!! THE FOUR NEW NUMBERS ARE COPIES BY SIDE: the left eye's size and rate are obs[1] and obs[2] when the mover is on the left (else 0), the right eye's when on the right; no mover, all 0", copies && sidedTicks > 50 && left > 10 && right > 10, J([sidedTicks, left, right]));
    const e = new EscapeEnv({ maxSteps: 160, sides: true }); e.reset(LIVES[0]);
    const fx = e.food[0] + 0.5 - e.plan.w / 2, fz = e.food[1] + 0.5 - e.plan.d / 2, n = Math.hypot(fx, fz);
    const start = Math.abs(e.facing[0] - fx / n) < 1e-12 && Math.abs(e.facing[1] - fz / n) < 1e-12;
    const x0 = e.x, z0 = e.z; e.step([1]); const dx = e.x - x0, dz = e.z - z0, d = Math.hypot(dx, dz);
    const walked = d > 0 && Math.abs(e.facing[0] - dx / d) < 1e-12 && Math.abs(e.facing[1] - dz / d) < 1e-12;
    ok("!! THE FACING: at the start the way from the middle of its room to its food; after a step, the way it walked", start && walked);
    e.facing = [1, 0];
    const seen = (b) => [...e._obs(null, { d: 3, size: 0.2, bearing: b })].slice(13).map((x) => (x > 0 ? 1 : 0)).join("");
    ok("!! LEFT IS LEFT with y up: facing +x, a mover toward -z is on the left, toward +z on the right, dead ahead both -- and the view says so (the sizes: left eye only, right eye only, both)", e.sideOf(-Math.PI / 2) === 1 && e.sideOf(Math.PI / 2) === -1 && e.sideOf(0) === 0 &&
        seen(-Math.PI / 2) === "1000" && seen(Math.PI / 2) === "0010" && seen(0) === "1010", J([seen(-Math.PI / 2), seen(Math.PI / 2), seen(0)]));
});

console.log("\n3. THE ARMS");
section(() => {
    const lc = (inputs) => inputs.filter((p) => T.LC4.includes(p[0])), lp = (inputs) => inputs.filter((p) => T.LPLC2.includes(p[0]));
    const own = (u, l, r) => (T.NEURON_SIDES[u] === "L" ? l : r);
    ok("!! SIDES: each of the 20 LC4 cells is given its own side's looming rate and each of the 20 LPLC2 cells its own side's size; nothing into a Giant Fiber", C.INPUTS.SIDES.length === 40 &&
        lc(C.INPUTS.SIDES).every(([u, o]) => o === own(u, LOOM_L, LOOM_R)) && lp(C.INPUTS.SIDES).every(([u, o]) => o === own(u, SIZE_L, SIZE_R)) && J(C.INPUTS.SIDES.map((p) => p[0])) === J([...T.LC4, ...T.LPLC2]));
    ok("!! CROSS: the same cells, each given the OTHER side's number", C.INPUTS.CROSS.length === 40 && lc(C.INPUTS.CROSS).every(([u, o]) => o === own(u, LOOM_R, LOOM_L)) && lp(C.INPUTS.CROSS).every(([u, o]) => o === own(u, SIZE_R, SIZE_L)));
    ok("!! the sides are the data's: 10 LC4 and 10 LPLC2 on each side, one Giant Fiber each", ["L", "R"].every((sd) => T.LC4.filter((u) => T.NEURON_SIDES[u] === sd).length === 10 && T.LPLC2.filter((u) => T.NEURON_SIDES[u] === sd).length === 10) && J(T.GF.map((u) => T.NEURON_SIDES[u])) === J(["R", "L"]));
    ok("!! BOTH IS ROUND 5's GF ARM: its inputs and weight count", J(C.INPUTS.BOTH) === J(V5.VISUAL_INPUTS) && C.ROUND.WEIGHTS.BOTH === V5.WEIGHTS.GF);
    const b = C.trainJob("BOTH", OWN, TINY), v = V5.trainOne("GF", OWN, TINY);
    ok("!! AND IT TRAINS TO THE BIT AS ROUND 5's GF ARM DOES in the plain scene (draw 900, 2 iterations): the sided scene changes nothing it reads", b.weightsHash === v.weightsHash && b.score === v.score && b.sides === true, `${b.weightsHash} | ${v.weightsHash}`);
    const s = C.trainJob("SIDES", OWN, TINY), x = C.trainJob("CROSS", OWN, TINY);
    ok("!! and SIDES and CROSS each train another fly: the side reaches the cells", s.weightsHash !== b.weightsHash && x.weightsHash !== s.weightsHash && x.weightsHash !== b.weightsHash);
    const un = C.ARM_NAMES.map((a) => { const p = C.ROUND.policyOf(a, OWN); return C.ROUND.auditScore((o) => p.act(o), LIVES).score; }), rx = C.ROUND.auditScore(RULES.reflex, LIVES).score;
    ok("!! every untrained fly is the reflex on the gate's lives (the start)", un.every((u) => u === rx), J([un, rx]));
});

console.log("\n4. THE RECORDS (made here)");
const SH = Object.freeze({ left: 0.5, right: 0.5, both: 0, ticks: 1 });
function planted(score) {
    const rec = { kind: "floors", sides: true, untrained: {} }; for (const k of Object.keys(C.FLOORS)) rec[k] = { score: C.FLOORS[k] }; for (const a of C.ARM_NAMES) rec.untrained[a] = C.FLOORS.reflex;
    const base = C.trainJob("SIDES", OWN, TINY), out = [rec];
    for (const a of C.ARM_NAMES) for (const s of C.DRAWS) out.push({ ...base, arm: a, s, recipe: { ...C.RECIPE }, score: score(a, s), history: [{ it: 0 }, { it: C.RECIPE.iters - 1 }] });
    out.push({ ...out.find((r) => r.arm === "SIDES" && r.s === C.DRAWS[0]), kind: "recheck" });
    return out;
}
section(() => {
    const wob = (s) => 0.74 + 0.01 * Math.sin(s);
    const up = planted((a, s) => wob(s) + (a === "SIDES" ? 0.005 : 0)), dn = planted((a, s) => wob(s) - (a === "SIDES" ? 0.005 : 0)), eq = planted((a, s) => wob(s));
    const Ru = C.reading(up, SH), Rd = C.reading(dn, SH), Re = C.reading(eq, SH);
    ok("!! E1 and E2: SIDES above on every draw BETTER, below WORSE, the same on every draw CANNOT (a tie against the claim)", Ru.checks.length === 0 && Ru.E1.word === C.WORDS.E1[0] && Ru.E2.word === C.WORDS.E2[0] && Rd.E1.word === C.WORDS.E1[1] && Rd.E2.word === C.WORDS.E2[1] &&
        Re.E1.word === C.WORDS.E1[2] && Re.E1.ties === 32 && Re.E2.word === C.WORDS.E2[2], J(Ru.checks.slice(0, 2)));
    const by = planted((a, s) => (a === "SIDES" ? 0.74 + 0.0001 * s : a === "BOTH" ? 0.74 + 0.0001 * (1033 - s) : 0.73)), Rb = C.reading(by, SH);
    ok("!! E1 IS PAIRED BY DRAW: SIDES rising with the draw and BOTH falling, the same scores in all, is 16 above and 16 below, not told; E2 against CROSS alone", Rb.E1.above === 16 && Rb.E1.below === 16 && Rb.E1.word === C.WORDS.E1[2] && Rb.E2.word === C.WORDS.E2[0]);
    const near = planted((a, s) => (a === "SIDES" ? wob(s) + (s <= 524 ? 0.005 : -0.005) : wob(s))), Rn = C.reading(near, SH);
    ok("!! at 0.01: 24 above and 8 below is told (p 0.007); 23 to 9 is not", Rn.E1.above === 24 && Rn.E1.p < 0.01 && Rn.E1.word === C.WORDS.E1[0] && C.reading(planted((a, s) => (a === "SIDES" ? wob(s) + (s <= 523 ? 0.005 : -0.005) : wob(s))), SH).E1.word === C.WORDS.E1[2], Rn.E1.p.toExponential(3));
    const broke = [["a draw missing", up.filter((r) => !(r.arm === "CROSS" && r.s === 517))], ["a draw twice", [...up, up[5]]], ["another recipe", up.map((r) => (r.arm === "BOTH" && r.s === 509 ? { ...r, recipe: { ...C.RECIPE, lr: 0.1 } } : r))],
        ["a plain-scene record", up.map((r) => (r.arm === "SIDES" && r.s === 520 ? { ...r, sides: undefined } : r))], ["the recheck another fly", up.map((r) => (r.kind === "recheck" ? { ...r, weightsHash: "x" } : r))],
        ["the floors another scene's", up.map((r) => (r.kind === "floors" ? { ...r, reflex: { score: 0.65 } } : r))], ["an untrained fly not the reflex", up.map((r) => (r.kind === "floors" ? { ...r, untrained: { ...r.untrained, CROSS: 0.6 } } : r))],
        ["another wiring", up.map((r) => (r.arm === "BOTH" && r.s === 530 ? { ...r, edgesHash: "y" } : r))], ["a short history", up.map((r) => (r.arm === "SIDES" && r.s === 511 ? { ...r, history: [{ it: 0 }, { it: 10 }] } : r))], ["a record of no kind", [...up, { kind: "what" }]]];
    const R = broke.map(([n, L]) => [n, C.reading(L, SH)]);
    ok("!! each of 10 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.E1 === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const L = C.readingLines(Ru);
    ok("readingLines prints the checks, the three arms, E1 and E2 and their words, the sides' shares", L.length === 10 && L.includes("  " + C.WORDS.E1[0]) && L.includes("  " + C.WORDS.E2[0]) && /^described: of 1 ticks/.test(L.at(-1)));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S for the three arms and the round's draws only, recheck, floors -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["run", "--jobs", "3"])) === J({ cmd: "run", jobs: 3 }) &&
        J(C.parseArgs(["job", "CROSS", "505"])) === J({ cmd: "job", arm: "CROSS", s: 505 }) && [["job", "GF", "505"], ["job", "SIDES", "500"], ["job", "SIDES", "533"], ["job", "BOTH", "900"], ["bogus"], [], ["read", "x"], ["run", "--jobs", "0"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeSides.mjs");
    ok("!! the command is this round's: every arm of every draw, SIDES draw 501 a second time, the floors in the sided scene once, no score printed", /FP\.trainJob\(args\.arm, args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\("SIDES", FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) &&
        /JSON\.stringify\(FP\.floorsOf\(\)\) \+ "\\n"\);/.test(c) && /for \(const s of FP\.DRAWS\) for \(const a of FP\.ARM_NAMES\)/.test(c) && /import \* as FP from "\.\/flyEscapeSides\.mjs"/.test(c) && /no score is printed/.test(c) && !/SMALL|LONG|MemoryStep/.test(c));
    const me = src("tools/ship/flyEscapeSides-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0];
    const calls = [...pre.matchAll(/(?:C\.trainJob|V5\.trainOne)\(([^)]*)\)/g)].map((m) => m[1]), reads = [...pre.matchAll(/path\.join\(ENG, (C\.\w+)\)/g)];
    ok("!! BEFORE THE VERDICT THIS GATE TRAINS ONLY DRAW 900 WITH RECIPES OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", parts.length === 2 && calls.length === 5 && calls.every((x) => /OWN, TINY$/.test(x)) && reads.length === 0 && !/import[^;]*child_process/.test(me), J(calls));
});

// === THE VERDICT (brain/FLY_ESCAPE_SIDES_WIP.md section 7): the only trainings of the round's draws and reads of its records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at c51593d36 before it was read, and is read here from the file; three flies re-scored and the sides counted again, under a minute)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines);
    const draws = lines.filter((r) => r.kind === "draw"), rec = (a, s) => draws.find((r) => r.arm === a && r.s === s);
    ok("!! the results file is the one the run wrote: 98 records, sha256 d1058d744dfc06a3... (one start, 61.0 minutes, no restart)", lines.length === 98 && createHash("sha256").update(bytes).digest("hex") === "d1058d744dfc06a3089e00ee6483ef74877301c29e3cf31381c0c2fec16979ca");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once (the sides counted again on the 200 audit lives)", R.checks.length === 0 && J(C.readingLines(R).slice(1)) === J([
        "arm     n   mean    median  sd      least   most    below the reflex  below 0.72",
        "SIDES  32  0.7519  0.7525  0.0023  0.7450  0.7551   0                 0",
        "BOTH   32  0.7495  0.7494  0.0020  0.7436  0.7545   0                 0",
        "CROSS  32  0.7513  0.7516  0.0024  0.7465  0.7554   0                 0",
        "E1 (SIDES against BOTH, the same draw): 26 above, 6 below, 0 equal; exact two-sided p 5.351e-4",
        "  A FLY WITH SIDED EYES ESCAPES BETTER THAN ONE THAT SEES WITH BOTH EYES IN EVERY CELL",
        "E2 (SIDES against CROSS, the same draw): 18 above, 14 below, 0 equal; exact two-sided p 5.966e-1",
        "  THE REAL SIDES CANNOT BE TOLD APART FROM SWAPPED SIDES",
        "described: of 20252 ticks with a mover on the audit lives (the reflex flying), 0.4827 on the left only, 0.5173 on the right only, 0.0000 on both"]));
    ok("!! *** E1: A FLY WITH SIDED EYES ESCAPES BETTER THAN ONE THAT SEES WITH BOTH EYES IN EVERY CELL (26 above, 6 below, p 5.4e-4) *** -- E2: THE REAL SIDES CANNOT BE TOLD APART FROM SWAPPED SIDES (18 above, 14 below)",
        R.E1.word === C.WORDS.E1[0] && R.E1.above === 26 && R.E1.below === 6 && R.E1.ties === 0 && R.E2.word === C.WORDS.E2[2] && R.E2.above === 18 && R.E2.below === 14);
    const by = (a) => draws.filter((r) => r.arm === a).sort((x, y) => x.s - y.s), cr = by("CROSS"), bo = by("BOTH"), above = cr.filter((r, i) => r.score > bo[i].score).length, m = (a, k) => by(a).reduce((x, r) => x + r[k], 0) / 32;
    ok("!! DESCRIBED: CROSS is above BOTH on 23 of 32 (the sides, not which); caught a fly SIDES 4.22, CROSS 4.44, BOTH 5.94; no training below 0.72 in any arm",
        above === 23 && Math.abs(m("SIDES", "caught") - 4.219) < 1e-3 && Math.abs(m("CROSS", "caught") - 4.438) < 1e-3 && Math.abs(m("BOTH", "caught") - 5.938) < 1e-3 && draws.every((r) => r.score >= C.FAIL_BELOW));
    const again = (a, s) => { const r = rec(a, s), p = C.ROUND.policyOf(a, s); p.setParams(unpackWeights(r.weights)); return C.ROUND.auditScore((o) => p.act(o)).score; };
    ok("!! RE-SCORED AFTER THE READING: SIDES draw 517, BOTH draw 501 and CROSS draw 532 give their scores again from their weights to the bit, in the sided scene",
        again("SIDES", 517) === rec("SIDES", 517).score && again("BOTH", 501) === rec("BOTH", 501).score && again("CROSS", 532) === rec("CROSS", 532).score);
    const note = src("brain/FLY_ESCAPE_SIDES_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries both words, the commit, that it is the sides and not the real sides, the expectations against what came, and what it means",
        /## 7\. The result/.test(note) && res.includes(`\`${R.E1.word}\``) && res.includes(`\`${R.E2.word}\``) && /c51593d36/.test(res) && /\*\*And it is the sides, not the real sides\.\*\*/.test(res) &&
        /E1 CANNOT \(70\): \*\*did not come\*\*/.test(res) && /E1 BETTER \(15\): \*\*came\*\*/.test(res) && /E2 CANNOT \(85\): \*\*came\*\*/.test(res) && /\*\*What it means\.\*\*/.test(res));
    const post = src("tools/ship/flyEscapeSides-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing: it re-scores three flies from their weights and starts no process", !/trainJob\(|trainOne\(/.test(post) && (post.match(/p\.setParams\(/g) || []).length === 1);
});
console.log(`\nflyEscapeSides-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
