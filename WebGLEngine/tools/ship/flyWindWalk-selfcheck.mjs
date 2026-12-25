// WebGLEngine/tools/ship/flyWindWalk-selfcheck.mjs -- UNNUMBERED. The PURE gate of stage 17b, two bent antennae in place of the handed wind (brain/FLY_DAY_DEMO_WIP.md section 30): brain/flyWindWalk.mjs (SENSE
// against values written here; the deflections, the estimate and the number the walker is handed, against angles worked here by hand; THE REGISTERED TEST, 30.2's: the true wind turned 180° with the two
// deflections held, and the walker walks the same; the two walks on a SYNTHETIC plume, every sample of them; every row at its bound; the readings; the Brier; the run file's shape), the hook 30.10 put in
// brain/flyPlume.mjs, the runner tools/flyWindWalkRun.mjs and the one reader tools/flyDayStage17bAgg.mjs (both whole, on made-up files).
// NOTHING HERE READS THE MEASURED PLUME, ITS COPY OR ANY RUN: the plume is 11a's own synthetic one (flyPlume.synthPlume), and every run file, 11b's among them, is made up here. The real files it reads are the
// note (for 30.10's words) and this engine's own modules (their text and their hashes).
// EVERY EXPECTATION IS WORKED HERE, NOT ASKED OF THE CODE UNDER TEST: the first form of this gate compared a call with itself where 30.2's test should have been, and could not fail (30.11).
// SABOTAGE LOG: tools/flyWindWalkSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let n = 0, fails = 0, finished = false;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("unhandledRejection", (e) => { console.log(`  FAIL  the gate ended in an unhandled rejection   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const near = (a, b, tol = 1e-9) => typeof a === "number" && Math.abs(a - b) < tol;
const nearPair = (p, l, r, tol) => p.length === 2 && near(p[0], l, tol) && near(p[1], r, tol);
const sha = (b) => createHash("sha256").update(b).digest("hex");
const clone = (x) => JSON.parse(JSON.stringify(x));
const threw = (f, re) => { try { f(); return false; } catch (e) { return re.test(String(e.message)); } };
const src = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");

const W = await import("../../brain/flyWindWalk.mjs");
const P = await import("../../brain/flyPlume.mjs");
const F = await import("../../brain/fixedMath.mjs");
const C = await import("../../brain/flyPlumeCopy.mjs");
const FOLLOW = await import("../../brain/flyDayFollow.mjs");
const RUN = await import("../flyWindWalkRun.mjs");
const AGG = await import("../flyDayStage17bAgg.mjs");
const { modulesOf } = await import("../flyDayPlumeRun.mjs");
const S = W.SENSE, rad = Math.PI / 180, c45 = Math.SQRT1_2;

// ---- 1 -----------------------------------------------------------------------------------------------------------------------------------------------------
sec("1. SENSE: the registered numbers, written again here");
ok("the antennae, the speed and the two σ are 30.2's and 30.10's", S.antennaDeg === 45 && S.speed === 1 && S.noise === 0.2 && S.reportedNoise === 0.4, `±${S.antennaDeg}°, speed ${S.speed}, σ ${S.noise} and ${S.reportedNoise}`);
ok("the noise has a stream of its own, and upwind is the table's heading 180", S.noiseSeedStep === 17000000 && S.upwindDeg === 180, `+${S.noiseSeedStep}, ${S.upwindDeg}°`);
ok("the trials are 11a's: 2,000 from 770000001, 2,700 samples, FULL; the try-out's start at 870000001", S.trials === 2000 && S.seed0 === 770000001 && S.samples === 2700 && S.cond === "FULL" && S.trySeed0 === 870000001, `${S.trials} from ${S.seed0}`);
ok("the bounds are 30.3's and the forecasts 30.4's", eq(S.bounds, { estimateDeg: 30, findsNum: 2, findsDen: 3 }) && eq(S.forecasts, { ESTIMATE: 0.7, FINDS: 0.65 }) && eq(S.rows, ["ESTIMATE", "FINDS"]), `${JSON.stringify(S.bounds)} ${JSON.stringify(S.forecasts)}`);
ok("it carries 30.10's commit, section 30, stage 17b and the stage's name", S.registeredAt === "01c9bb5c9" && S.section === 30 && S.stage === "17b" && S.name === "fly-day-stage17b", S.registeredAt);
ok("11b's run is the file, the commit and the hash that stage 15b holds it by", eq(S.told11b, FOLLOW.DAY_FOLLOW.held.node11b) && S.told11b.sha256.startsWith("85922dbafe38958f") && S.told11b.commit === "bef80ff38", S.told11b.file);
ok("none of it can be changed", [S, S.bounds, S.forecasts, S.rows, S.told11b].every(Object.isFrozen));
ok("trialSeed is 11a's trial k, and takes only a whole k from 0", W.trialSeed(0) === 770000001 && W.trialSeed(1999) === 770002000 && W.trialSeed(3, { tryout: true }) === 870000004 && [-1, 1.5, "3"].every((k) => threw(() => W.trialSeed(k), /whole number from 0/)));

// ---- 2 -----------------------------------------------------------------------------------------------------------------------------------------------------
sec("2. angleGap: the smallest angle between two bearings");
ok("it is signed, and it goes the short way round zero", W.angleGap(50, 40) === 10 && W.angleGap(40, 50) === -10 && W.angleGap(5, 355) === 10 && W.angleGap(355, 5) === -10 && W.angleGap(40, 40) === 0);
ok("the opposite bearing is +180, never −180", W.angleGap(180, 0) === 180 && W.angleGap(0, 180) === 180 && W.angleGap(-180, 0) === 180);
ok("whole turns do not change it", W.angleGap(400, 30) === 10 && W.angleGap(-320, 30) === 10 && W.angleGap(40, 1110) === 10 && W.angleGap(40, -1050) === 10);

// ---- 3 -----------------------------------------------------------------------------------------------------------------------------------------------------
sec("3. deflectionsOf: cos(wind − antenna) × speed, the left antenna at heading + 45°");
ok("a wind from dead ahead bends both by cos 45°, one from behind by −cos 45°", nearPair(W.deflectionsOf(180, 180), c45, c45) && nearPair(W.deflectionsOf(180, 0), -c45, -c45));
ok("a wind 45° to the left bends the left antenna whole and the right not at all; to the right, the other way", nearPair(W.deflectionsOf(180, 135), 1, 0) && nearPair(W.deflectionsOf(180, 225), 0, 1));
ok("a wind that does not blow from 180° bends them by its own direction", nearPair(W.deflectionsOf(90, 45), 1, 0) && nearPair(W.deflectionsOf(270, 45), -1, 0) && nearPair(W.deflectionsOf(100, 70), Math.cos(15 * rad), Math.cos(75 * rad)), "from 90°, 270° and 100°");
ok("they scale with the speed", nearPair(W.deflectionsOf(100, 70, { speed: 3 }), 3 * Math.cos(15 * rad), 3 * Math.cos(75 * rad)));
ok("the noise is σ × speed × a draw, the left antenna's draw first", nearPair(W.deflectionsOf(180, 180, { noise: 0.2, speed: 5, rng: F.replayStream([2, -1]) }), 5 * c45 + 2, 5 * c45 - 1), "draws 2 and −1, σ 0.2, speed 5");
ok("σ is 0.2 unless it is given", nearPair(W.deflectionsOf(180, 180, { rng: F.replayStream([1, 1]) }), c45 + 0.2, c45 + 0.2));
ok("at σ = 0 the two draws are still made, and not felt", (() => { const rng = F.replayStream([5, 7, 9]); return nearPair(W.deflectionsOf(180, 180, { noise: 0, rng }), c45, c45) && rng.used() === 2; })(), "so every σ sees one stream");
ok("the draws are normal ones, not flat ones", (() => { let z = 0; W.deflectionsOf(0, 0, { rng: { u: () => 0.5, z: () => { z++; return 0; } } }); return z === 2; })());
ok("with no stream there is no noise", nearPair(W.deflectionsOf(180, 180, { noise: 9 }), c45, c45));
ok("a wind or a heading that is not a number is refused", threw(() => W.deflectionsOf("180", 0), /numbers of degrees/) && threw(() => W.deflectionsOf(180, NaN), /numbers of degrees/));

// ---- 4 -----------------------------------------------------------------------------------------------------------------------------------------------------
sec("4. estimateOf: the wind two deflections imply");
ok("(1, 0) is 45° to the left, (0, 1) 45° to the right, both alike dead ahead, both alike and backward behind", near(W.estimateOf(1, 0).thetaDeg, 45) && near(W.estimateOf(0, 1).thetaDeg, -45) && near(W.estimateOf(c45, c45).thetaDeg, 0) && near(Math.abs(W.estimateOf(-c45, -c45).thetaDeg), 180));
ok("a noiseless pair gives the bearing back at every heading", (() => { let worst = 0; for (let h = -720; h <= 720; h += 3) { const [l, r] = [Math.cos((180 - h - 45) * rad), Math.cos((180 - h + 45) * rad)]; worst = Math.max(worst, Math.abs(W.angleGap(W.estimateOf(l, r).thetaDeg, 180 - h))); } return worst < 1e-9; })(), "481 headings, the pair worked here with Math.cos");
ok("the speed is √(dL² + dR²)", near(W.estimateOf(3, 4).speed, 5) && near(W.estimateOf(-0.6, 0.8).speed, 1));
ok("a deflection that is not a number is refused", threw(() => W.estimateOf(1, "0"), /are numbers/) && threw(() => W.estimateOf(NaN, 0), /are numbers/));

// ---- 5 -----------------------------------------------------------------------------------------------------------------------------------------------------
sec("5. senseTermOf: the one number the walker is handed, and windAt, the table it comes from");
const published = (deg) => { const m = ((deg % 359) + 359) % 359; return -Math.sin((Math.floor(m + 0.5) + 1) * rad); };   // line 123 and line 236, worked here: −sin of round(mod(h, 359)) + 1 degrees
ok("windAt is 11a's published table, whole turns and all", [0, 1, 90, 180, 270, 358, 359, 360, 361, 720, -1, -90, -359, -720, 45.5, 123.4].every((h) => near(P.windAt(h), published(h), 1e-12)), "16 headings");
ok("a noiseless pair is handed the table's own value, at every heading and on every turn", (() => { let off = 0; for (let h = -720; h <= 720; h += 3) if (W.senseTermOf(...W.deflectionsOf(180, h), h) !== P.windAt(h)) off++; return off === 0; })(), "481 headings");
ok("a pair that says the wind is 45° to the left is handed the table at 135°, and one to the right at 225°", near(W.senseTermOf(1, 0, 135), published(135), 1e-12) && near(W.senseTermOf(0, 1, 225), published(225), 1e-12) && W.senseTermOf(1, 0, 135) < 0 && W.senseTermOf(0, 1, 225) > 0, `${W.senseTermOf(1, 0, 135).toFixed(4)}, ${W.senseTermOf(0, 1, 225).toFixed(4)}`);
ok("within a turn the fly's heading changes nothing: the two deflections decide", [[1, 0], [0.9, 0.1], [-0.3, 0.7], [-1, -0.2]].every(([l, r]) => { const h0 = 180 - Math.atan2(l - r, l + r) / rad; for (let d = -179; d <= 179; d++) if (W.senseTermOf(l, r, h0 + d) !== P.windAt(h0)) return false; return true; }), "four held pairs, 359 headings each");
ok("a whole turn moves the published look-up by one degree, and that is all the heading does", [[0.9, 0.1], [-0.3, 0.7]].every(([l, r]) => { const h0 = 180 - Math.atan2(l - r, l + r) / rad; return [-2, -1, 1, 2].every((t) => near(W.senseTermOf(l, r, h0 + 360 * t), -Math.sin((Math.round(h0) + 1 + t) * rad), 1e-12)); }), "two held pairs, two turns each way");

// ---- 6 -----------------------------------------------------------------------------------------------------------------------------------------------------
sec("6. toldWalk and sensedWalk: one seed, two walks, in a SYNTHETIC plume");
const plume = P.synthPlume(), T = 600, tseeds = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => W.trialSeed(k, { tryout: true })), COLS = ["x", "y", "heading", "odour", "on", "off", "turn"];
const sameWalk = (a, b) => a.found === b.found && eq(a.last, b.last) && COLS.every((f) => a.trace[f].length === b.trace[f].length && a.trace[f].every((v, i) => v === b.trace[f][i]));
const told = tseeds.map((seed) => W.toldWalk(seed, { plume, samples: T, trace: true }));
ok("some of these flies smell the plume and one never does, so both wind terms act", told.filter((t) => t.trace.on.some((v) => v > 0)).length >= 5 && told.some((t) => t.trace.on.every((v) => v === 0)), `${told.filter((t) => t.trace.on.some((v) => v > 0)).length} of 8 smell it`);
ok("the told walk is 11a's own trial, in FULL, with nothing handed to it", tseeds.every((seed, k) => sameWalk(told[k], P.runTrial(seed, { plume, cond: "FULL", samples: T, trace: true }))), "8 seeds, every sample");
ok("the hook is asked once a sample, with the fly's own heading and the sample's number", (() => { const got = []; const t = P.runTrial(tseeds[0], { plume, samples: 50, trace: true, windOf: (h, i) => { got.push([h, i]); return P.windAt(h); } }); return got.length === 50 && got.every(([h, i], j) => i === j + 1 && h === t.trace.heading[j]); })());
ok("what the hook gives is the term itself: kdown with it, and kup against it while the odour is on", (() => {
    const p = P.paramsOf("FULL"), K = 1 + told[0].trace.on.findIndex((v) => v > 0.05), on = told[0].trace.on[K - 1];
    const turnBy = (v) => { const t = P.runTrial(tseeds[0], { plume, samples: K + 1, trace: true, windOf: (h, i) => (i === K ? v : P.windAt(h)) }); return t.trace.heading[K] - t.trace.heading[K - 1]; };
    return K > 1 && on > 0.05 && near(turnBy(1) - turnBy(-1), 2 * (p.kdown - p.kup * on)) && near(turnBy(1) - turnBy(0), p.kdown - p.kup * on);
})(), "one sample, the term forced to +1, 0 and −1");
ok("with σ = 0 the sensed walk is the told walk, step for step", tseeds.every((seed, k) => sameWalk(told[k], W.sensedWalk(seed, { plume, samples: T, noise: 0, trace: true }))), "8 seeds, all seven columns, every sample");
ok("with σ = 0.2 it is another walk", tseeds.every((seed, k) => !sameWalk(told[k], W.sensedWalk(seed, { plume, samples: T, trace: true }))), "8 of 8");
// 30.2's test: the deflections of a walk are held while the TRUE wind is turned half round; only the scorer may notice
const heldTest = tseeds.map((seed) => {
    const rng = F.streamOf(seed + 17000000), bends = [], opts = { plume, samples: T, trace: true, keep: true };
    const a = W.sensedWalk(seed, { ...opts, windFromDeg: 180, bendOf: (h, i) => (bends[i] = [Math.cos((180 - h - 45) * rad) + 0.2 * rng.z(), Math.cos((180 - h + 45) * rad) + 0.2 * rng.z()]) });
    return { a, b: W.sensedWalk(seed, { ...opts, windFromDeg: 0, bendOf: (h, i) => bends[i] }), loose: W.sensedWalk(seed, { ...opts, windFromDeg: 0 }) };
});
ok("THE TRUE WIND NEVER REACHES THE WALKER: turned 180° with the two deflections held, the walk is the same", heldTest.every(({ a, b }) => sameWalk(a, b)), "8 seeds, all seven columns, every sample (30.2's test)");
ok("and the wind really was turned: every error the scorer sees is now 180° less the old one", heldTest.every(({ a, b }) => a.errors.length === T && b.errors.length === T && a.errors.every((e, i) => near(e + b.errors[i], 180, 1e-6))), `${8 * T} samples`);
ok("let go of the deflections and the turned wind changes the walk", heldTest.every(({ a, loose }) => !sameWalk(a, loose)), "8 of 8");
const still = Object.freeze({ ...plume, at: () => 0 });
const drift = [180, 0, 90, 270].map((from) => tseeds.reduce((sum, seed) => { const t = W.sensedWalk(seed, { plume: still, samples: T, windFromDeg: from }), d = (from - 270) * rad; return sum + (t.last[0] - t.x0) * Math.cos(d) + (t.last[1] - t.y0) * Math.sin(d); }, 0) / 8);
ok("where nothing smells, the flies drift downwind, whichever way the wind blows", drift.every((d) => d > 3), `winds from 180°, 0°, 90° and 270°: ${drift.map((d) => d.toFixed(1)).join(", ")} cm downwind on average over 8 seeds`);
ok("the noise is the registered stream's, draw for draw, the whole walk through, at both σ", [0.2, 0.4].every((noise) => tseeds.slice(0, 3).every((seed) => {
    const rng = F.streamOf(seed + 17000000), mine = W.sensedWalk(seed, { plume, samples: T, trace: true, keep: true, bendOf: (h) => [F.cosDeg(180 - (h + 45)) + noise * rng.z(), F.cosDeg(180 - (h - 45)) + noise * rng.z()] });
    const its = W.sensedWalk(seed, { plume, samples: T, noise, trace: true, keep: true });
    return sameWalk(mine, its) && its.errors.every((e, i) => e === mine.errors[i]) && its.noise === noise;
})), "worked here from streamOf(seed + 17000000)");
const kept = W.sensedWalk(tseeds[0], { plume, samples: T, keep: true });
ok("the error's count, sum, sum of squares and worst are those of its samples", kept.error.n === T && kept.errors.length === T && near(kept.error.sum, kept.errors.reduce((a, e) => a + e, 0), 1e-6) && near(kept.error.sq, kept.errors.reduce((a, e) => a + e * e, 0), 1e-4) && kept.error.worst === Math.max(...kept.errors) && kept.errors.every((e) => e >= 0 && e <= 180), `${kept.error.n} samples`);
ok("σ is 0.2 unless another is given", (() => { const a = W.sensedWalk(tseeds[0], { plume, samples: 40, keep: true }), b = W.sensedWalk(tseeds[0], { plume, samples: 40, noise: 0.2, keep: true }); return a.noise === 0.2 && eq(a.errors, b.errors); })());
ok("the errors are kept only when they are asked for", W.sensedWalk(tseeds[0], { plume, samples: 20 }).errors === undefined);
ok("the sensed speed is the mean of √(dL² + dR²)", near(W.sensedWalk(tseeds[0], { plume, samples: 40, bendOf: (h, i) => (i % 2 ? [3, 4] : [0, 1]) }).sensedSpeedMean, 3));
// the two antennae are at right angles, so the noise is the same in every direction and the error owes nothing to the walk: its density is a unit signal's phase error in Gaussian noise, integrated here
const phase = (s) => { const N = 3600, h = 2 * Math.PI / N, erf = (x) => { let a = 0; for (let i = 0; i <= 400; i++) a += (i === 0 || i === 400 ? 1 : i % 2 ? 4 : 2) * Math.exp(-((i * x / 400) ** 2)); return 2 / Math.sqrt(Math.PI) * a * x / 1200; }; let abs = 0, sq = 0;
    for (let i = 0; i < N; i++) { const e = -Math.PI + (i + 0.5) * h, g = Math.cos(e) / (s * Math.SQRT2), p = Math.exp(-1 / (2 * s * s)) / (2 * Math.PI) * (1 + Math.sqrt(Math.PI) * g * Math.exp(g * g) * (1 + erf(g))) * h; abs += Math.abs(e) * p; sq += e * e * p; } return [abs / rad, Math.sqrt(sq) / rad]; };
ok("ESTIMATE IS DECIDED BY σ ALONE: worked by integration, the mean error is 9.28° at σ 0.2 and 19.72° at σ 0.4", near(phase(0.2)[0], 9.275, 0.001) && near(phase(0.4)[0], 19.717, 0.001) && near(phase(0.2)[1], 11.716, 0.001), `${phase(0.2)[0].toFixed(3)}°, ${phase(0.4)[0].toFixed(3)}°`);
ok("and the walks' own errors land there", [0.2, 0.4].every((noise) => { let a = 0, m = 0; for (const seed of tseeds) { const e = W.sensedWalk(seed, { plume, samples: T, noise }).error; a += e.sum; m += e.n; } return near(a / m, phase(noise)[0], 5 * phase(noise)[1] / Math.sqrt(m)); }), `${8 * T} samples at each σ, within five standard errors`);
ok("leftOf is the distance from the source", near(W.leftOf({ last: [3, 4] }), 5) && near(W.leftOf({ last: [-3, -4], at: [0, 0] }), 5));

// ---- 7 -----------------------------------------------------------------------------------------------------------------------------------------------------
sec("7. recordOf and walkPair: what a run file keeps");
const pair = W.walkPair(tseeds[1], { plume, samples: 250 });
ok("a told walk keeps found, success and left, and nothing else", eq(pair.told, { found: P.runTrial(tseeds[1], { plume, samples: 250 }).found, success: false, left: W.leftOf(P.runTrial(tseeds[1], { plume, samples: 250 })) }) && pair.seed === tseeds[1], JSON.stringify(pair.told));
ok("a sensed walk keeps its σ, its error's four numbers and its speed as well", pair.sensed.every((w) => eq(Object.keys(w), ["found", "success", "left", "noise", "error", "speed"]) && eq(Object.keys(w.error), ["n", "sum", "sq", "worst"]) && w.error.n === 250));
ok("the pair is one told walk, then the sensed walks at σ 0.2 and 0.4 in that order", eq(pair.sensed, [0.2, 0.4].map((noise) => { const t = W.sensedWalk(tseeds[1], { plume, samples: 250, noise }); return { found: t.found, success: t.found >= 1, left: W.leftOf(t), noise, error: t.error, speed: t.sensedSpeedMean }; })));
ok("the pair walks the σ it is given", eq(W.walkPair(tseeds[1], { plume, samples: 30, noises: [0, 0.1, 0.3] }).sensed.map((w) => w.noise), [0, 0.1, 0.3]));
ok("a walk that found the source keeps the sample it found it at", eq(W.recordOf({ found: 5, last: [3, 4] }, { samples: 9 }), { found: 5, success: true, left: 5 }));
ok("a success is a find within the samples walked: the last one counts, the next does not", W.recordOf({ found: 5, last: [3, 4] }, { samples: 5 }).success === true && W.recordOf({ found: 6, last: [3, 4] }, { samples: 5 }).success === false && W.recordOf({ found: 0, last: [3, 4] }, { samples: 5 }).success === false && W.recordOf({ found: 2700, last: [3, 4] }).success === true && W.recordOf({ found: 2701, last: [3, 4] }).success === false);
ok("a pair with no σ is refused", threw(() => W.walkPair(1, { plume, noises: [] }), /at least one/) && threw(() => W.walkPair(1, { plume, noises: 0.2 }), /at least one/));

// ---- 8 -----------------------------------------------------------------------------------------------------------------------------------------------------
sec("8. countsOf, pairedOf, rowsOf and readingsOf: 30.3's two rows, at their bounds");
const sensedOf = (found, noise, samples, mean, { worst = 3 * mean, sq = 1.5 * mean * mean, speed = 1 + noise / 10, left = 2 } = {}) => ({ found, success: found >= 1, left, noise, error: { n: samples, sum: mean * samples, sq: sq * samples, worst }, speed });
const runOf = (trials, { samples = 30, ...over } = {}) => ({ stage: "17b", section: 30, name: "fly-day-stage17b", registeredAt: "01c9bb5c9", path: "node", tryout: false, cond: "FULL", samples, noises: [0.2, 0.4], antennaDeg: 45, speed: 1, noiseSeedStep: 17000000, upwindDeg: 180, seeds: { seed0: 770000001, trials: trials.length }, copy: { file: C.COPY.file, gzip: { ...C.COPY.gzip }, unpacked: { ...C.COPY.unpacked } }, trials, ...over });
/** 16 made-up trials of 30 samples: the told walker finds the source in the first `toldN`, the sensed one in trials `from` to `to` − 1 at σ 0.2 and in none at σ 0.4. */
const small = ({ toldN = 9, from = 4, to = 10, mean = 10 } = {}) => runOf(Array.from({ length: 16 }, (_, k) => ({ seed: 770000001 + k, told: { found: k < toldN ? 10 + k : 0, success: k < toldN, left: 1.5 }, sensed: [sensedOf(k >= from && k < to ? 20 : 0, 0.2, 30, k % 2 ? mean + 2 : mean - 2), sensedOf(0, 0.4, 30, 20)] })));
const cA = W.countsOf(small(), 0.2);
ok("the counts are each walk's successes, and the four ways two walks of one seed can end", cA.trials === 16 && cA.told === 9 && cA.sensed === 6 && cA.both === 5 && cA.toldOnly === 4 && cA.sensedOnly === 1 && cA.neither === 6, `told ${cA.told}, sensed ${cA.sensed}; both ${cA.both}, told only ${cA.toldOnly}, sensed only ${cA.sensedOnly}, neither ${cA.neither}`);
ok("the error is pooled over every sample: its mean, its root mean square and its worst", cA.errorN === 480 && near(cA.mean, 10) && near(cA.rms, Math.sqrt(1.5 * (64 + 144) / 2)) && cA.worst === 36, `mean ${cA.mean}°, rms ${cA.rms.toFixed(3)}°, worst ${cA.worst}°`);
ok("a trial with more samples weighs more in the mean", (() => { const r = small(); r.trials.length = 2; r.trials[0].sensed[0].error = { n: 90, sum: 90, sq: 90, worst: 1 }; r.trials[1].sensed[0].error = { n: 10, sum: 110, sq: 1210, worst: 11 }; const c = W.countsOf(r, 0.2); return near(c.mean, 2) && near(c.rms, Math.sqrt(13)) && c.worst === 11; })(), "90 errors of 1° and 10 of 11° are 2°");
ok("the speed is the mean of the trials'", near(cA.speed, 1.02) && near(W.countsOf(small(), 0.4).speed, 1.04));
ok("each σ has its own counts, and σ 0.2 is counted unless another is asked for", W.countsOf(small(), 0.4).sensed === 0 && near(W.countsOf(small(), 0.4).mean, 20) && eq(W.countsOf(small()), cA));
ok("a σ the run never walked is refused", threw(() => W.countsOf(small(), 0.3), /no σ = 0\.3 \(it has 0\.2, 0\.4\)/));
ok("a run with no trial has no mean, and no division by nothing", eq(W.countsOf(runOf([]), 0.2), { trials: 0, told: 0, sensed: 0, both: 0, toldOnly: 0, sensedOnly: 0, neither: 0, errorN: 0, errorSum: 0, errorSq: 0, worst: 0, mean: 0, rms: 0, speed: 0 }));
const pA = W.pairedOf(cA);   // 16 trials, 1 found by the sensed alone and 4 by the told alone: −3, −0.1875 of the trials, standard error √((5/16 − 0.1875²)/16) = 0.131658
ok("the paired difference is the sensed less the told, with its 95% interval", pA.diff === -3 && near(pA.points, -18.75) && near(pA.lo, -44.555, 0.001) && near(pA.hi, 7.055, 0.001), `${pA.points} points, ${pA.lo.toFixed(3)} to ${pA.hi.toFixed(3)}`);
const row = (o) => { const r = W.rowsOf(small(o)); return [r.ESTIMATE, r.FINDS]; };
ok("ESTIMATE comes at a mean of exactly 30° and not past it", row({ mean: 30 })[0] === true && row({ mean: 30.0001 })[0] === false && row({ mean: 10 })[0] === true);
ok("FINDS comes at exactly two thirds and not one success under", row({ from: 4, to: 10 })[1] === true && row({ from: 4, to: 9 })[1] === false && row({ from: 0, to: 16 })[1] === true, "6 of 9, 5 of 9, 16 of 9");
ok("two thirds is rounded in no one's favour", row({ toldN: 10, from: 0, to: 7 })[1] === true && row({ toldN: 10, from: 0, to: 6 })[1] === false, "7 of 10 comes, 6 of 10 does not");
ok("ESTIMATE does not come of no sample at all", W.rowsOf(runOf([]), 0.2).ESTIMATE === false);
ok("the rows are read at σ 0.2 unless another is asked for, and carry their counts", eq(W.rowsOf(small()).counts, cA) && near(W.rowsOf(small(), 0.4).counts.mean, 20));
ok("the readings say each row's numbers and its bound", eq(W.readingsOf(W.rowsOf(small({ to: 9 }))), [["ESTIMATE", true, "the mean error is 10.00° over 480 samples (the bound is 30°)"], ["FINDS", false, "the sensed walker found the source in 5 of 16 trials, the told walker in 9 (the bound is 6, two thirds of 9)"]]));
ok("the bound they say is the least count that clears it", /the bound is 7, two thirds of 10/.test(W.readingsOf(W.rowsOf(small({ toldN: 10 })))[1][2]) && /no sample was taken/.test(W.readingsOf(W.rowsOf(runOf([])))[0][2]));

// ---- 9 -----------------------------------------------------------------------------------------------------------------------------------------------------
sec("9. brierOf: 30.4's two forecasts");
ok("both came, both missed, and one of each", near(W.brierOf({ ESTIMATE: true, FINDS: true }).brier, 0.10625) && near(W.brierOf({ ESTIMATE: false, FINDS: false }).brier, 0.45625) && near(W.brierOf({ ESTIMATE: true, FINDS: false }).brier, 0.25625) && near(W.brierOf({ ESTIMATE: false, FINDS: true }).brier, 0.30625), "0.10625, 0.45625, 0.25625, 0.30625");
ok("each term says its row, its forecast, its outcome and its square", eq(W.brierOf({ ESTIMATE: true, FINDS: false }).terms.map((t) => [t.row, t.forecast, t.held, t.term.toFixed(4)]), [["ESTIMATE", 0.7, true, "0.0900"], ["FINDS", 0.65, false, "0.4225"]]));
ok("a row not weighed is left out and named, and no row at all is no score", (() => { const one = W.brierOf({ ESTIMATE: true, FINDS: null }), un = W.brierOf({ ESTIMATE: true }), none = W.brierOf({}); return one.n === 1 && near(one.brier, 0.09) && eq(one.skipped, ["FINDS"]) && un.n === 1 && eq(un.skipped, ["FINDS"]) && none.n === 0 && none.brier === null && none.skipped.length === 2; })());

// ---- 10 ----------------------------------------------------------------------------------------------------------------------------------------------------
sec("10. runShapeOk: what a run of this stage must be");
const asked = { trials: 16, samples: 30 };
ok("a made-up run of the asked shape has nothing wrong", eq(W.runShapeOk(small(), asked), []));
ok("nor has one whose errors are all alike, where the mean is the worst", (() => { const r = small(); r.trials[2].sensed[0].error = { n: 30, sum: 210, sq: 1470, worst: 7 }; return eq(W.runShapeOk(r, asked), []); })());
ok("WHAT IS EXPECTED IS THE REGISTRATION'S, not the file's own word: asked nothing, 16 trials of 30 samples are neither 2,000 nor 2,700", eq(W.runShapeOk(small()), ["30 samples, not 2700", "16 trials, not 2000"]), W.runShapeOk(small()).join("; "));
ok("nor is a σ the file names, nor its word that it is a try-out", (() => { const r = small(); r.noises = [0.1, 0.4]; r.trials.forEach((t) => { t.sensed[0].noise = 0.1; }); const t = small(); t.tryout = true; t.trials.forEach((x, k) => { x.seed = 870000001 + k; }); return W.runShapeOk(r, asked)[0] === "σ [0.1,0.4], not [0.2,0.4]" && W.runShapeOk(r, asked).length === 17 && W.runShapeOk(t, asked).length === 16; })());
const e0 = (f) => (r) => f(r.trials[2].sensed[0].error);
for (const [what, spoil, want] of [
    ["another stage", (r) => { r.stage = "17a"; }, "stage"], ["another section", (r) => { r.section = 29; }, "stage"], ["another registration", (r) => { r.registeredAt = "dcfc7fdcb"; }, "registeredAt"], ["another condition", (r) => { r.cond = "NO-ODOUR"; }, "cond"],
    ["another length", (r) => { r.samples = 29; }, "29 samples, not 30"], ["another σ", (r) => { r.noises[1] = 0.5; }, "σ [0.2,0.5], not [0.2,0.4]"], ["one σ only", (r) => { r.noises.pop(); }, "σ [0.2], not [0.2,0.4]"], ["no list of σ", (r) => { delete r.noises; }, "σ undefined, not [0.2,0.4]"],
    ["a trial missing", (r) => { r.trials.pop(); }, "15 trials, not 16"], ["a trial too many", (r) => { r.trials.push({ ...clone(r.trials[15]), seed: 770000017 }); }, "17 trials, not 16"], ["no trials", (r) => { delete r.trials; }, "no trials, not 16"], ["an empty place", (r) => { r.trials[2] = null; }, "trial 2: seed"], ["two seeds the wrong way round", (r) => { [r.trials[2], r.trials[3]] = [r.trials[3], r.trials[2]]; }, "trial 2: seed; trial 3: seed"],
    ["no told walk", (r) => { delete r.trials[2].told; }, "trial 2: walks"], ["no sensed walks", (r) => { delete r.trials[2].sensed; }, "trial 2: walks"], ["one sensed walk only", (r) => { r.trials[2].sensed.pop(); }, "trial 2: walks"],
    ["a find past the walk's end", (r) => { r.trials[2].told.found = 31; }, "trial 2: found 31"], ["a find before its start", (r) => { r.trials[2].told.found = -1; r.trials[2].told.success = false; }, "trial 2: found -1"], ["a find between samples", (r) => { r.trials[2].sensed[1].found = 1.5; r.trials[2].sensed[1].success = true; }, "trial 2: found 1.5"],
    ["a success with no find", (r) => { r.trials[12].told.success = true; }, "trial 12: success"], ["a find that is no success", (r) => { r.trials[5].sensed[0].success = false; }, "trial 5: success"], ["a distance under nothing", (r) => { r.trials[2].sensed[1].left = -1; }, "trial 2: left"], ["no distance", (r) => { r.trials[2].told.left = null; }, "trial 2: left"],
    ["the σ the wrong way round", (r) => { r.trials[2].sensed.reverse(); }, "trial 2: σ 0.4; trial 2: σ 0.2"], ["no error", (r) => { delete r.trials[2].sensed[0].error; }, "trial 2: no errors, not 30"], ["an error a sample short", e0((e) => { e.n = 29; }), "trial 2: 29 errors, not 30"],
    ["a sum under nothing", e0((e) => { e.sum = -1; }), "trial 2: error"], ["no sum", e0((e) => { e.sum = null; }), "trial 2: error"], ["no sum, where the rest is nothing", e0((e) => { e.sum = null; e.sq = 0; e.worst = 0; }), "trial 2: error"], ["no worst, where the rest is nothing", e0((e) => { e.sum = 0; e.sq = 0; e.worst = null; }), "trial 2: error"], ["no sum of squares", e0((e) => { delete e.sq; }), "trial 2: error"], ["no worst", e0((e) => { e.worst = null; }), "trial 2: error"],
    ["a worst past half a turn", e0((e) => { e.worst = 181; }), "trial 2: error"], ["a mean past the worst", e0((e) => { e.worst = 7.9; }), "trial 2: error"], ["a mean square past what the worst allows", e0((e) => { e.sq = e.sum * e.worst * 1.01; }), "trial 2: error"], ["a mean square under the mean squared", e0((e) => { e.sq = 0.99 * e.sum * e.sum / e.n; }), "trial 2: error"],
    ["no speed", (r) => { r.trials[2].sensed[1].speed = null; }, "trial 2: speed"], ["a speed of nothing", (r) => { r.trials[2].sensed[1].speed = 0; }, "trial 2: speed"],
]) { const r = small(); spoil(r); const bad = W.runShapeOk(r, asked).join("; "); ok(`it catches ${what}, and says so`, bad === want, bad || "NOTHING CAUGHT"); }
ok("no run at all is caught", eq(W.runShapeOk(null), ["no run"]) && eq(W.runShapeOk("a run"), ["no run"]));
ok("a try-out's seeds are the try-out's", (() => { const r = small(); r.trials.forEach((t, k) => { t.seed = 870000001 + k; }); return eq(W.runShapeOk(r, { ...asked, tryout: true }), []) && W.runShapeOk(r, asked).length === 16; })());

// ---- 11 ----------------------------------------------------------------------------------------------------------------------------------------------------
sec("11. the reader, whole, on a made-up registered run: 2,000 trials of 2,700 samples, and a made-up 11b beside it");
ok("it wants the registered run: 2,000 of 2,700 at σ 0.2 and 0.4, and 11b's committed file", AGG.WANT.trials === 2000 && AGG.WANT.samples === 2700 && eq(AGG.WANT.noises, [0.2, 0.4]) && AGG.WANT.told11b === S.told11b && AGG.WANT.file === "brain/flyDay-stage17b.run.json" && Object.isFrozen(AGG.WANT));
const names = ["tools/flyWindWalkRun.mjs", "tools/flyPlumeCopy.mjs", "brain/flyWindWalk.mjs", "brain/flyPlume.mjs", "brain/fixedMath.mjs", "brain/flyPlumeCopy.mjs", "vendor/plume/plume-10cms-6x6.bin"];
ok("it wants the seven files a run cannot do without", eq(AGG.WANT.modules, names), names.length + " files");
const toldFound = (k) => (k < 1200 ? 100 + (k % 7) : 0), bytesOf = (rel) => Buffer.from(`made-up bytes of ${rel}`);
// told: 1,200 found it. Sensed at 0.2: trials 200 to 1,099 and 1,500 to 1,539, so 940 (900 with the told, 40 alone). Sensed at 0.4: trials 0 to 699. Errors: 8° or 12° by turns at 0.2; 40° at 0.4, past the bound
const bigRun = () => runOf(Array.from({ length: 2000 }, (_, k) => ({ seed: 770000001 + k, told: { found: toldFound(k), success: k < 1200, left: 1.5 + (k % 2) }, sensed: [
    sensedOf((k >= 200 && k < 1100) || (k >= 1500 && k < 1540) ? 300 : 0, 0.2, 2700, k % 2 ? 12 : 8, { worst: k === 3 ? 61.25 : 50, speed: 1.02, left: 3.25 }), sensedOf(k < 700 ? 400 : 0, 0.4, 2700, 40, { worst: 170, sq: 2000, speed: 1.08, left: 4.5 })] })),
    { samples: 2700, modules: Object.fromEntries(names.map((m) => [m, sha(bytesOf(m))])), ran: { at: "2026-12-25T00:00:00.000Z", node: "v0", seconds: 12.5, load: { before: [0.25, 0, 0], after: [1.5, 0, 0] } } });
// 11b walked on to 3,600 samples: ten of its flies found the source after 2,700, which 17b's shorter walks must have missed
const big11b = () => ({ conditions: { FULL: { trials: Array.from({ length: 2000 }, (_, k) => ({ seed: 770000001 + k, found: k >= 1200 && k < 1210 ? 2701 + k - 1200 : toldFound(k) })) } } });
const theirs = Buffer.from(JSON.stringify(big11b())), want = { ...AGG.WANT, told11b: { ...S.told11b, sha256: sha(theirs) } };
/** The reader's command on made-up files: { code, out, asked: the files it read }. */
const command = (run, { argv = ["--run", "made/up.json"], b11 = theirs, disk = {}, w = want } = {}) => {
    const out = [], asked = [], read = (rel) => { asked.push(rel); if (rel === (argv[1] || AGG.WANT.file)) return Buffer.from(JSON.stringify(run)); if (rel === S.told11b.file) return b11; if (names.includes(rel)) return disk[rel] || bytesOf(rel); throw new Error(`the gate has no ${rel}`); };
    return { code: AGG.main(argv, { read, log: (l) => out.push(l), want: w }), out, asked };
};
const good = command(bigRun()), says = (line) => good.out.includes(line);
ok("every shape check holds, and the command ends in 0", good.code === 0 && says("SHAPE: 9 of 9 hold"), good.out.find((l) => l.startsWith("SHAPE")));
ok("its first lines name the file, its size and hash, and the run's time and load", good.out[0] === `STAGE 17b, THE ONE READ -- made/up.json (${JSON.stringify(bigRun()).length} bytes, sha256 ${sha(JSON.stringify(bigRun()))})` && good.out[1] === "  run 2026-12-25T00:00:00.000Z on node v0 in 12.5 s (load 0.25 before, 1.50 after)", good.out[1].trim());
ok("the rows, with their numbers", says("THE ROWS, at the scored σ = 0.2") && says("  CAME  ESTIMATE: the mean error is 10.00° over 5400000 samples (the bound is 30°)") && says("  CAME  FINDS: the sensed walker found the source in 940 of 2000 trials, the told walker in 1200 (the bound is 800, two thirds of 1200)"));
ok("the Brier and its two terms", says("BRIER 0.1063 over 2: ESTIMATE 0.70 came (0.0900), FINDS 0.65 came (0.1225)"), good.out.find((l) => l.startsWith("BRIER")));
ok("the reported σ is marked as never scored, and says what it would have done", says("REPORTED, never scored") && says("  σ = 0.2 (the scored one)") && says("  σ = 0.4 (reported only: ESTIMATE would have missed, FINDS would have missed)"));
ok("30.10's reported items at σ 0.2: the error's spread and worst, the speed, the successes, the ends", ["    the error: mean 10.000°, spread (root mean square) 12.490°, worst 61.25°, over 5400000 samples", "    the sensed wind speed: 1.0200 on average (the wind's own is 1)",
    "    found the source: sensed 940, told 1200, of 2000; by seed, both 900, only the told 300, only the sensed 40, neither 760", "    the sensed less the told, paired by seed: -260, -13.00 points (95% interval -14.71 to -11.29)",
    "    how far from the source the walks ended (the model walks on after it finds it): sensed 3.25 cm, told 2.00 cm on average"].every(says));
ok("and the same at σ 0.4", ["    the error: mean 40.000°, spread (root mean square) 44.721°, worst 170.00°, over 5400000 samples", "    the sensed wind speed: 1.0800 on average (the wind's own is 1)", "    found the source: sensed 700, told 1200, of 2000; by seed, both 700, only the told 500, only the sensed 0, neither 800",
    "    the sensed less the told, paired by seed: -500, -25.00 points (95% interval -26.90 to -23.10)", "    how far from the source the walks ended (the model walks on after it finds it): sensed 4.50 cm, told 2.00 cm on average"].every(says));
ok("a row that does not come says so, and is scored as a miss", (() => { const r = bigRun(); r.trials.forEach((t) => { t.sensed[0].found = 0; t.sensed[0].success = false; }); const g = command(r); return g.code === 0 && g.out.includes("  DID NOT COME  FINDS: the sensed walker found the source in 0 of 2000 trials, the told walker in 1200 (the bound is 800, two thirds of 1200)") && g.out.some((l) => /^BRIER 0\.256[23] over 2: ESTIMATE 0\.70 came \(0\.0900\), FINDS 0\.65 missed \(0\.4225\)$/.test(l)); })());
ok("a gain is written with its sign", (() => { const r = bigRun(); r.trials.forEach((t) => { t.sensed[0].found = 300; t.sensed[0].success = true; }); return command(r).out.some((l) => l.startsWith("    the sensed less the told, paired by seed: +800, +40.00 points (95% interval ")); })());
ok("a reported σ that would have come says that too", (() => { const r = bigRun(); r.trials.forEach((t) => { t.sensed[1] = { ...clone(t.sensed[0]), noise: 0.4 }; }); return command(r).out.includes("  σ = 0.4 (reported only: ESTIMATE would have come, FINDS would have come)"); })());
ok("and one of the two rows alone", (() => { const r = bigRun(); r.trials.forEach((t) => { t.sensed[1] = { ...clone(t.sensed[0]), noise: 0.4, found: 0, success: false }; }); return command(r).out.includes("  σ = 0.4 (reported only: ESTIMATE would have come, FINDS would have missed)"); })());
ok("it reads the run, 11b's file and the run's own modules, and no other file", eq([...new Set(good.asked)].sort(), ["made/up.json", S.told11b.file, ...names].sort()), `${new Set(good.asked).size} files`);
ok("with no argument it reads the registered run's file", command(bigRun(), { argv: [] }).out[0].startsWith("STAGE 17b, THE ONE READ -- brain/flyDay-stage17b.run.json ("));
ok("it takes --run <file> and nothing else", [["--trials", "5"], ["--run"], ["--run", "--run"], ["--run", "a", "b"], ["a"]].every((argv) => threw(() => AGG.argsOf(argv), /usage/)));
const checks = ["the file is this stage's", "it was run from the registration", "it is the registered run, not a try-out", "every registered trial is there, whole and in order", "the sense is 30.2's", "the plume is the committed copy", "every file the run needs is recorded", "those files are the ones on disk now", "the told walks are the walks 11b ran"];
const [IS, REG, TRY, WHOLE, SENSED, COPY, NEEDS, DISK, SAME] = checks;
/** Each spoil, and EVERY check that must miss on it: no more and no fewer. */
for (const [what, spoil, misses, opts] of [
    ["another stage", (r) => { r.stage = "17a"; }, [IS, WHOLE]], ["another section", (r) => { r.section = 29; }, [IS, WHOLE]], ["another name", (r) => { r.name = "fly-day-stage17"; }, [IS]], ["another registration", (r) => { r.registeredAt = "dcfc7fdcb"; }, [REG, WHOLE]],
    ["a try-out", (r) => { r.tryout = true; }, [TRY]], ["no word of whether it is one", (r) => { delete r.tryout; }, [TRY]],
    ["A SHORT RUN THAT SAYS IT IS THE REGISTERED ONE", (r) => { r.trials.length = 16; r.seeds.trials = 16; }, [WHOLE, SAME]], ["a run of fewer samples that agrees with itself throughout", (r) => { r.samples = 2000; r.trials.forEach((t) => t.sensed.forEach((w) => { w.error.sum *= 20 / 27; w.error.sq *= 20 / 27; w.error.n = 2000; })); }, [WHOLE]], ["another σ that says so itself", (r) => { r.noises = [0.1, 0.4]; r.trials.forEach((t) => { t.sensed[0].noise = 0.1; }); }, [WHOLE]],
    ["another antenna", (r) => { r.antennaDeg = 30; }, [SENSED]], ["another speed", (r) => { r.speed = 2; }, [SENSED]], ["another noise stream", (r) => { r.noiseSeedStep = 0; }, [SENSED]], ["another upwind", (r) => { r.upwindDeg = 0; }, [SENSED]],
    ["another plume file", (r) => { r.copy.file = "vendor/plume/other.bin"; }, [COPY]], ["a copy of another gzip", (r) => { r.copy.gzip.sha256 = "0"; }, [COPY]], ["a copy that unpacks to another", (r) => { r.copy.unpacked.sha256 = "0"; }, [COPY]], ["no copy", (r) => { delete r.copy; }, [COPY]], ["a copy with no hash", (r) => { r.copy = { file: r.copy.file }; }, [COPY]], ["a copy with one of its two hashes", (r) => { delete r.copy.unpacked; }, [COPY]],
    ["no record of the walker's module", (r) => { delete r.modules["brain/flyPlume.mjs"]; }, [NEEDS]], ["no modules at all", (r) => { delete r.modules; }, [NEEDS]], ["a module changed on disk since", () => {}, [DISK], { disk: { "brain/flyPlume.mjs": Buffer.from("changed") } }], ["a recorded module that is gone", (r) => { r.modules["brain/gone.mjs"] = "0"; }, [DISK]],
    ["a told walk that is not 11b's", (r) => { r.trials[7].told.found += 1; }, [SAME]], ["a told walk that found what 11b's found only after 2,700", (r) => { r.trials[1200].told.found = 2700; r.trials[1200].told.success = true; }, [SAME]],
    ["11b's file changed", () => {}, [SAME], { b11: Buffer.from(`${theirs} `) }], ["no trials, beside an 11b that is not the committed one", (r) => { r.trials = []; }, [WHOLE, SAME], { b11: Buffer.from(`${theirs} `) }], ["11b's seeds shifted by one", () => {}, [SAME], (() => { const o = big11b(); o.conditions.FULL.trials.forEach((t) => { t.seed += 1; }); const b = Buffer.from(JSON.stringify(o)); return { b11: b, w: { ...want, told11b: { ...want.told11b, sha256: sha(b) } } }; })()],
]) {
    const r = bigRun(); spoil(r);
    const g = command(r, opts), missed = g.out.filter((l) => l.startsWith("  MISSES  ")).map((l) => checks.find((c) => l.startsWith(`  MISSES  ${c}: `)));
    ok(`on ${what} it misses there, reads no row and ends in 1`, eq(missed, misses) && g.code === 1 && g.out.some((l) => l.endsWith("-- SO NOTHING ELSE IS READ, AND NOTHING IS SCORED")) && !g.out.some((l) => /CAME|COME|BRIER|REPORTED/.test(l)), missed.join(" | ") || "NOTHING MISSED");
}
ok("11b's real hash is what the command wants when nobody says otherwise", command(bigRun(), { w: AGG.WANT }).code === 1, "a made-up 11b is refused");
ok("no run at all misses, and does not throw", command(null).code === 1);

// ---- 12 ----------------------------------------------------------------------------------------------------------------------------------------------------
sec("12. the runner, whole, on the synthetic plume");
const A = RUN.argsOf;
ok("--registered is 30.10's run and takes nothing but --out", eq(A(["--registered", "--out", "x"]), { tryout: false, out: "x", trials: 2000, samples: 2700, noises: [0.2, 0.4] }) && ["--trials", "--samples", "--noises"].every((f) => threw(() => A(["--registered", "--out", "x", f, "5"]), /30\.10's/)));
ok("--tryout takes its own trials, samples and σ, and has defaults", eq(A(["--tryout", "--out", "x", "--trials", "7", "--samples", "80", "--noises", "0,0.2"]), { tryout: true, out: "x", trials: 7, samples: 80, noises: [0, 0.2] }) && eq(A(["--tryout", "--out", "x"]), { tryout: true, out: "x", trials: 20, samples: 2700, noises: [0.2, 0.4] }));
ok("one of the two, once, and an --out", threw(() => A(["--out", "x"]), /one of them/) && threw(() => A(["--registered", "--tryout", "--out", "x"]), /one of them/) && threw(() => A(["--tryout", "--tryout", "--out", "x"]), /twice/) && threw(() => A(["--tryout"]), /--out <file>/));
ok("a value for every option, once, and no other option", threw(() => A(["--tryout", "--out"]), /one value, once/) && threw(() => A(["--tryout", "--out", "--trials"]), /one value, once/) && threw(() => A(["--tryout", "--out", "x", "--out", "y"]), /one value, once/) && threw(() => A(["--tryout", "--out", "x", "--plume", "p"]), /unknown argument --plume/));
ok("a count that is not one is refused, and so is a walk longer than the plume or a σ under nothing", ["0", "1.5", "x"].every((v) => threw(() => A(["--tryout", "--out", "x", "--trials", v]), /--trials/) && threw(() => A(["--tryout", "--out", "x", "--samples", v]), /--samples/)) && threw(() => A(["--tryout", "--out", "x", "--samples", "3601"]), /1 to 3600/) && A(["--tryout", "--out", "x", "--samples", "3600"]).samples === 3600 && ["-1", "x"].every((v) => threw(() => A(["--tryout", "--out", "x", "--noises", v]), /σ from 0/)));
const ran = (argv, over = {}) => { const wrote = [], log = []; let hashedAfter = null, loaded = false; const go = () => RUN.main(argv, { load: () => { loaded = true; return { plume, gzip: { ...C.COPY.gzip }, unpacked: { ...C.COPY.unpacked } }; }, modules: () => { hashedAfter = loaded; return { m: "h" }; }, exists: () => false, write: (f, t) => wrote.push([f, t]), log: (l) => log.push(l), ...over }); return { go, wrote, log, loaded: () => loaded, hashedAfter: () => hashedAfter }; };
const one = ran(["--tryout", "--trials", "3", "--samples", "60", "--out", "made-up.json"]); one.go();
const wrote = JSON.parse(one.wrote[0][1]);
ok("it writes one file, where it was told to, and says so", one.wrote.length === 1 && one.wrote[0][0] === path.resolve("made-up.json") && one.log[0] === "TRY-OUT: 3 trials of 60 samples in vendor/plume/plume-10cms-6x6.bin, told then sensed at σ 0.2 and 0.4" && one.log.some((l) => l.includes(sha(one.wrote[0][1])) && l.includes(`${Buffer.byteLength(one.wrote[0][1])} bytes`)) && one.log.at(-1).startsWith("NOT READ"));
ok("the file is a try-out of the asked shape, from the try-out's seeds", eq(W.runShapeOk(wrote, { trials: 3, samples: 60, tryout: true }), []) && wrote.tryout === true && eq(wrote.seeds, { seed0: 870000001, trials: 3 }), W.runShapeOk(wrote, { trials: 3, samples: 60, tryout: true }).join("; "));
ok("its trials are the pairs, whole", eq(wrote.trials, [0, 1, 2].map((k) => W.walkPair(870000001 + k, { plume, samples: 60 }))));
ok("it carries the sense, the copy, the modules, the stage and the run's own record", wrote.antennaDeg === 45 && wrote.speed === 1 && wrote.noiseSeedStep === 17000000 && wrote.upwindDeg === 180 && eq(wrote.copy, { file: C.COPY.file, gzip: C.COPY.gzip, unpacked: C.COPY.unpacked }) && eq(wrote.modules, { m: "h" }) && wrote.name === "fly-day-stage17b" && wrote.path === "node" && wrote.ran.node === process.version && wrote.ran.load.before.length === 3 && wrote.ran.load.after.length === 3 && wrote.ran.seconds >= 0 && !Number.isNaN(Date.parse(wrote.ran.at)) && wrote.ran.cores >= 1);
ok("it carries no row, no mean and no verdict, and it prints none", !/mean|rows|brier|verdict|ESTIMATE|FINDS/i.test(one.wrote[0][1]) && !one.log.some((l) => /mean|°|ESTIMATE|FINDS|found/i.test(l)));
ok("the modules are hashed before the plume is loaded and walked", one.hashedAfter() === false);
ok("a file that is there is never written over, and nothing is walked for it", (() => { const r = ran(["--tryout", "--out", "x"], { exists: () => true }); return threw(r.go, /never written over/) && r.wrote.length === 0 && !r.loaded(); })());
ok("nor is one that appears while the walks run", (() => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "flyWindWalk-gate-")), f = path.join(dir, "run.json"); fs.writeFileSync(f, "theirs");
    try { const r = ran(["--tryout", "--trials", "1", "--samples", "20", "--out", f], { write: undefined }); return threw(r.go, /EEXIST/) && r.loaded() && fs.readFileSync(f, "utf8") === "theirs"; } finally { fs.rmSync(dir, { recursive: true, force: true }); }
})(), "the runner's own write, on a file that is there");
ok("a registered file says so, and is walked on the registered seeds", (() => { const a = { tryout: false, trials: 2, samples: 40, noises: [0.2, 0.4] }, f = RUN.fileOf(a, { gzip: {}, unpacked: {}, modules: {}, trialRecords: RUN.runTrials(plume, a), ran: {} }); return f.tryout === false && f.seeds.seed0 === 770000001 && eq(W.runShapeOk(f, { trials: 2, samples: 40 }), []); })(), "two registered seeds in the synthetic plume");
ok("the runner's hashes are this file and all it imports, the seven the reader wants among them", (() => { const m = modulesOf([...RUN.ENTRY], { data: [] }); return names.slice(0, 6).every((x) => m[x] === sha(fs.readFileSync(path.join(ENG, x)))); })(), "the plume's copy, the seventh, is modulesOf's own default");
const cli = (f, ...argv) => spawnSync(process.execPath, [path.join(ENG, f), ...argv], { encoding: "utf8", timeout: 60000 });
ok("both commands run from the command line, and end in 2 when asked for nonsense", (() => { const a = cli("tools/flyWindWalkRun.mjs"), b = cli("tools/flyDayStage17bAgg.mjs", "--bogus", "1"); return a.status === 2 && /--registered or --tryout/.test(a.stderr) && b.status === 2 && /usage/.test(b.stderr); })());

// ---- 13 ----------------------------------------------------------------------------------------------------------------------------------------------------
sec("13. the note: 30.10's words, which were committed before this code");
const note = src("brain/FLY_DAY_DEMO_WIP.md"), at = note.indexOf("### 30.10 "), end = note.indexOf("\n### ", at + 5), s3010 = note.slice(at, end < 0 ? undefined : end);
ok("30.10 is in the note, inside section 30", at > note.indexOf("\n## 30.") && !/\n## /.test(note.slice(note.indexOf("\n## 30.") + 1, at)) && s3010.length > 1500, `${s3010.length} characters`);
for (const [what, re] of [["the trials", /11a's 2,000 FULL trials from seed 770000001/], ["the length", /sample \*\*2700\*\*/], ["the error at every sample", /measured at every sample of the sensed walk/], ["the noise's stream, two draws, the left one first", /streamOf\(seed \+ 17000000\)`, two Gaussian draws a sample, the left antenna's first/],
    ["σ = 0 giving back the told walk", /With σ = 0 the sensed walk is the told walk step for step/], ["the speed", /the model's own wind speed, 1/], ["the estimate", /atan2\(dL − dR, dL \+ dR\)/], ["11a's table and its mod 359", /11a's own table.*round\(mod\(h, 359\)\) \+ 1/s], ["the hook in 11a", /gains an optional `windOf` hook to `runTrial` \(default `null`/],
    ["what is reported and never scored", /reported, never scored:\*\* the σ = 0\.4 pair of rows, the error's spread and its worst case, the sensed wind speed, the successes of each walk, and how far each walk ended/], ["the two rows as 30.3 has them", /at most 30°; \*\*FINDS\*\*: at least two thirds as many successes/]]) ok(`30.10 registers ${what}`, re.test(s3010));
ok("the module names both registrations and the commit it carries", /at dcfc7fdcb \(30\.2, 30\.3\)/.test(src("brain/flyWindWalk.mjs")) && src("brain/flyWindWalk.mjs").includes(`at ${S.registeredAt} (30.10)`));

finished = true;
console.log(`\n${n - fails}/${n} checks pass`); if (fails) console.log(`${fails} FAILED`);
process.exit(fails ? 1 : 0);
