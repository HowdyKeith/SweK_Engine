// WebGLEngine/tools/ship/mixedLives-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/mixedLives-selfcheck.mjs      (a few seconds)
//
// THE GATE OF fly-life-seeds-mixed (registered in brain/FLY_LIFE_SEEDS_MIXED_WIP.md before brain/rl/mixedLives.mjs existed): a round's lives drawn from a mixed stream are not lumpy where the compass
// scene's arithmetic runs are.
//
//   1  THE HELPER     fmix32 is murmur3's finaliser (its published values), a bijection on a sample; mixedLives gives distinct seeds, never 0, refuses what is not a base and a count
//   2  THE MEASURE    the arithmetic runs are lumpy on draw 0 (at least 200 of 400 blocks of 150 past the 99.9th percentile) -- the measure sees the problem
//   3  M1 M2 M3       mixed lives: draw 0, draws 1 to 5 (each at most 2 of 400 blocks of 150), the two azimuths jointly (at most 2 of 100 blocks of 1200)
//   4  THE NOTE       the registration says the same rules
// SABOTAGE LOG (2026-12-05) -- byte-safe runner, this gate alone, rows red: M1 the lives an arithmetic run again 4 | M2 a weak mix (one multiply) 1 | M3 seeds from k, so a 0 seed 1 | M4 the rule
//   widened to 300 1 | M5 the percentile the 99th 2 | M6 the note's rule moved 1 | M7 a count of 0 not refused 1. FINDINGS: M4 first went 0 red (mixed lives were 0 of 400, under any rule) -- section
//   4 now pins the rule and the percentiles to the note. M2's one red is the published values: ONE multiply already passes M1 to M3 by this measure, so the measure alone would not have told a weak
//   mix from murmur3's; the published values do. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fmix32, mixedLives } from "../../brain/rl/mixedLives.mjs";
import { stream } from "../../brain/rl/compassEnv.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify;
export const CHI9 = 27.877, CHI35 = 66.619, RULE = 2;
const draws = (seeds, j) => seeds.map((s) => { const r = stream(s); let x = 0; for (let i = 0; i <= j; i++) x = r(); return x; });
const chi = (v, bins) => { const h = new Array(bins).fill(0); for (const x of v) h[Math.min(bins - 1, Math.floor(x * bins))]++; const e = v.length / bins; return h.reduce((a, c) => a + (c - e) ** 2 / e, 0); };
const joint = (seeds) => { const h = new Array(36).fill(0); for (const s of seeds) { const r = stream(s), a = r(); r(); const b = r(); h[Math.min(5, Math.floor(a * 6)) * 6 + Math.min(5, Math.floor(b * 6))]++; } const e = seeds.length / 36; return h.reduce((x, c) => x + (c - e) ** 2 / e, 0); };
const arith = (base, n) => Array.from({ length: n }, (_, k) => base + 7919 * k);

console.log("mixedLives-selfcheck -- a round's lives from a mixed stream: the helper, the measure, M1 to M3, the note\n");

console.log("1. THE HELPER");
section(() => {
    ok("!! fmix32 is murmur3's 32-bit finaliser: 0 -> 0, 1 -> 0x514e28b7, 0xffffffff -> 0x81f16f39", fmix32(0) === 0 && fmix32(1) === 0x514e28b7 && fmix32(0xffffffff) === 0x81f16f39, [fmix32(1), fmix32(0xffffffff)].map((x) => x.toString(16)).join(" "));
    const L = mixedLives(12345, 20000);
    ok("!! mixedLives(base, n): n seeds, distinct, never 0, unsigned 32-bit, the k-th fmix32(base + k + 1)", L.length === 20000 && new Set(L).size === 20000 && L.every((s) => Number.isInteger(s) && s > 0 && s <= 0xffffffff) && L[0] === fmix32(12346) && L[19999] === fmix32(32345) && Object.isFrozen(L));
    ok("!! it refuses what is not a base and a count", [[-1, 5], [1.5, 5], [0, 0], [0xffffffff, 1], ["1", 2]].every(([b, n]) => { try { mixedLives(b, n); return false; } catch { return true; } }));
});

const blocks150 = Array.from({ length: 400 }, (_, j) => 1 + 1000003 * j);
console.log("\n2. THE MEASURE SEES THE PROBLEM");
section(() => {
    const n = blocks150.filter((b) => chi(draws(arith(b, 150), 0), 10) > CHI9).length;
    ok("!! the arithmetic runs (base + 7919 k): at least 200 of 400 blocks of 150 past the 99.9th percentile on draw 0", n >= 200, `${n} of 400`);
});

console.log("\n3. MIXED LIVES (the registration's rules: at most 2 of 400, at most 2 of 100)");
section(() => {
    const per = [0, 1, 2, 3, 4, 5].map((j) => blocks150.filter((b) => chi(draws(mixedLives(b, 150), j), 10) > CHI9).length);
    ok("!! M1: draw 0 (the first landmark's azimuth) past the 99.9th percentile in at most 2 of 400 blocks of 150", per[0] <= RULE, `${per[0]} of 400`);
    ok("!! M2: draws 1 to 5 each in at most 2 of 400", per.slice(1).every((c) => c <= RULE), J(per.slice(1)));
    const b1200 = Array.from({ length: 100 }, (_, j) => 7 + 40000037 * j), m = b1200.filter((b) => joint(mixedLives(b, 1200)) > CHI35).length, a = b1200.filter((b) => joint(arith(b, 1200)) > CHI35).length;
    ok("!! M3: the two azimuths jointly (6 x 6, 35 degrees of freedom) past the 99.9th percentile in at most 2 of 100 blocks of 1200", m <= RULE, `mixed ${m} of 100; the arithmetic runs ${a} of 100`);
});

console.log("\n4. THE NOTE");
section(() => {
    const note = noComments(fs.readFileSync(path.join(ENG, "brain/FLY_LIFE_SEEDS_MIXED_WIP.md"), "utf8")).replace(/\s+/g, " ");   // noComments leaves this note unchanged (it has no // or /*); it marks the read as unwrapped for gateQuality and commentFalsePass
    ok("!! the registration says the same, and the gate uses it: fmix32 of base + k + 1, the 99.9th percentiles 27.877 and 66.619, at most 2 of 400 and 2 of 100, the arithmetic runs at least 200", CHI9 === 27.877 && CHI35 === 66.619 && RULE === 2 && /fmix32\) of base \+ k \+ 1/.test(note) && /27\.877/.test(note) && /66\.619/.test(note) &&
        /\*\*The rule: at most 2 of 400\.\*\*/.test(note) && /at most 2 of 100/.test(note) && /\(at least 200 of 400\)/.test(note) && /every new round of the compass scene draws its lives with it/.test(note));
});

console.log(`\nmixedLives-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
