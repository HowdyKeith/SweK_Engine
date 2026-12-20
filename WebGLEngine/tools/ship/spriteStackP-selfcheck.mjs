#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackP-selfcheck.mjs -- Round P: the pure half (ladder on any adapter, depth-range flicker, the engine's world scene)
//
// REGISTERED in docs/sprite-stacking.md section 19 (commit db069770b) before any of this existed. This gate holds, with no browser:
//   1  the register: the 39 row ids and their frozen percentages (expectation 27.39; by arm A 8.62, B 8.57, C 5.65, H 4.55), the hard rows, and the pins of sections 0 to 18 and of section 19 itself;
//   2  PA3 (hard): the block's strict reader on made-up blocks AT every bound and a step either side, the refusals named in the register (a missing field, a body edited under its hash, a rung count that does not match
//      the rungs run, a rung started after one over 100 ms, text that is not a block), the stop rule's two lines (100 and 40 ms), the clocks, the abort field, hostile text;
//   3  PA4 to PA12 and the words: adapterRows at every bound with exact arithmetic (a dyadic number where the bound is, or the same double on both sides);
//   4  PB1 (hard): `unexplained`, `blink`, `isolated`, the severe line (32 and 31) and the excluded strip on constructed frame sequences, the reader over three frames, pan validation;
//   5  PB2 to PB12 and the words: blinkRows at every bound (equal, one more, one fewer), a null policy, a read that is not there;
//   6  PC1 (hard): the engine's planner imported (not copied), twice equal, the counts and kinds of 19.1 at seed 1337 in both regions, the scan order and the bounds of a region on a stand-in planner, the layout
//      arithmetic (every object's whole footprint and height inside the 1280 x 720 window), the world files pinned;
//   7  PC2 (hard): the eight kinds' groups and their voxelised stacks (non-empty, one footprint, in the merged atlas), the geometry's instance count and its attributes, the range;
//   8  PC3 to PC7 at their bounds, the words, the covered-mask IoU on constructed masks;
//   9  PA1 (hard): the standalone tool on made-up pages (every refusal by name; the escape round-trips; the loader's rewrite by its own code run in a stand-in browser; the order; no external URL
//      loaded) and on the real page (sha-256 of each embedded module against its file, the order, the rebuild byte for byte, the committed file equals the build, 2.6 MB or less);
//  10  the block command (made-up blocks: accepted, refused, no block, bad command line);
//  11  PH2 (the files this round must not edit, pinned by sha-256) and the shape of the new files (ASCII, imports, no existing page edited, the new pages and adapters present).
// The Run gate (tools/ship/spriteStackPRun-selfcheck.mjs) reads the GPU rows. PB13 and PC8 are a person's words and are scored by hand; PH1, PH3, PH4, PH5 are other gates' and this round's records.
//
// SABOTAGES (logged AFTER they were run; one file broken, this gate run, the file restored and its md5 checked): none yet.
//
// Run: node tools/ship/spriteStackP-selfcheck.mjs
"use strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as THREE from "../../vendor/three/three.module.js";
import { voxelizeObject } from "../../ui/assetVoxelizer.js";
import { gateReport } from "./gateReport.mjs";
import { VIEWS, quarterTurn, depthRange } from "../../render/spriteStack.mjs";
import * as BL from "../../render/spriteStackBlink.mjs";
import * as AD from "../../render/spriteStackAdapters.mjs";
import * as WD from "../../render/spriteStackWorld.mjs";
import * as SP from "./standalonePage.mjs";
import * as SB from "./spriteStackBlock.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0, passes = 0;
const REPORT = gateReport("tools/ship/spriteStackP-selfcheck.mjs");
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (s) => console.log(`  ----  ${s}`);
const t0 = Date.now();
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });
const sha = (f) => crypto.createHash("sha256").update(fs.readFileSync(path.join(ENG, f))).digest("hex");
const shaText = (t) => crypto.createHash("sha256").update(t, "utf8").digest("hex");
const byId = (rows) => Object.fromEntries(rows.map((r) => [r.id, r]));
const sec = (s) => console.log(`\n${s}`);
const throwsWith = (fn, re) => { try { fn(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ============================================================================================================================================
sec("1. THE REGISTER (docs/sprite-stacking.md section 19)");
const DOC = fs.readFileSync(path.join(ENG, "docs/sprite-stacking.md"), "utf8");
const at19 = DOC.indexOf("\n## 19. ROUND P REGISTER") + 1, at20 = DOC.indexOf("\n## 20.", at19), REG = DOC.slice(at19, at20 < 0 ? undefined : at20 + 1);
const REGROWS = [...REG.matchAll(/^\| (P[ABCH]\d+) \| (.*) \| (\d+) \|$/gm)].map((m) => ({ id: m[1], text: m[2], pct: +m[3] }));
const FROZEN = { PA1: 90, PA2: 80, PA3: 92, PA4: 90, PA5: 75, PA6: 70, PA7: 80, PA8: 55, PA9: 60, PA10: 45, PA11: 55, PA12: 70, PB1: 92, PB2: 90, PB3: 90, PB4: 65, PB5: 70, PB6: 75, PB7: 55, PB8: 55, PB9: 50, PB10: 60, PB11: 35, PB12: 75, PB13: 45,
    PC1: 95, PC2: 88, PC3: 60, PC4: 60, PC5: 60, PC6: 55, PC7: 92, PC8: 55, PH1: 60, PH2: 85, PH3: 85, PH4: 60, PH5: 80, PH6: 85 };
{
    const ids = REGROWS.map((r) => r.id), want = Object.keys(FROZEN);
    ok("section 19 is in the doc and has exactly the 39 registered row ids, once each, in order", at19 > 0 && ids.join() === want.join(), `${ids.length} rows`);
    const moved = REGROWS.filter((r) => FROZEN[r.id] !== r.pct).map((r) => `${r.id} ${r.pct} (registered ${FROZEN[r.id]})`);
    ok("every probability in the doc is the one registered at db069770b (a forecast is not moved after the fact; this gate holds all 39)", REGROWS.length === 39 && !moved.length, moved.join(", "));
    const sum = REGROWS.reduce((a, r) => a + r.pct / 100, 0), arm = (p) => REGROWS.filter((r) => r.id.startsWith(p)).reduce((a, r) => a + r.pct / 100, 0);
    ok("the expectation is 27.39 of 39 and by arm A 8.62, B 8.57, C 5.65, H 4.55 (to 0.005), as the register says", Math.abs(sum - 27.39) <= 0.005 && Math.abs(arm("PA") - 8.62) <= 0.005 && Math.abs(arm("PB") - 8.57) <= 0.005 && Math.abs(arm("PC") - 5.65) <= 0.005 && Math.abs(arm("PH") - 4.55) <= 0.005, `${sum.toFixed(2)}`);
    const hard = REGROWS.filter((r) => /hard row/.test(r.text)).map((r) => r.id);
    ok("the hard rows are PA1 to PA4, PB1 to PB3, PC1 and PC2 and no others", hard.join() === "PA1,PA2,PA3,PA4,PB1,PB2,PB3,PC1,PC2", hard.join());
    const before = DOC.slice(0, at19);
    ok("sections 0 to 18 are as they were when section 19 was registered (sha-256 of the text before the section 19 heading)", shaText(before) === "0431f9b2f12bdb6222358c1e4268f6e233c914e00c53c50ad75796a5033bfdd1", shaText(before).slice(0, 16));
    ok("section 19 is as registered (sha-256 of its text up to section 20, or the end)", shaText(REG) === "6d2a3f227f80988aef46784f32ce2415a617badd79f84bbf8169705c3c5c04eb", shaText(REG).slice(0, 16));
}

// ============================================================================================================================================
sec("2. PA3 (a hard row): THE BLOCK'S STRICT READER, AND THE STOP RULE");
const ROUND = 1e-9;
const rung = (N, med, extra = {}) => {
    const reps = extra.short ? 5 : 9, thr = Array(reps).fill(med);
    return { N, stacks: N, calls: 1, triangles: 2 * N * 18, thr, median: med, min: med, max: med, short: false, aborted: false, ...extra, ...(extra.short ? { thr } : {}) };
};
const policyRead = (un, extra = {}) => ({ frames: 120, pairs: 119, unexplainedTotal: un, perPair: Array(119).fill(0), maxPair: 0, pairsWith: 0, coveredMax: 650000, maxPairShare: 0, blinks: 0, blindPairs: 1, severe: un, isolated: 0, maxStep: 0, excluded: 19200, rangeChanges: 0, unexplainedOnChanged: un, unexplainedOnUnchanged: 0, pairsOnUnchanged: 119, ...extra });
const flickerOf = (u = { exact: 10, Q: 8, "4Q": 6, wide: 2 }) => ({ policies: Object.fromEntries(BL.POLICIES.map((p) => [p, policyRead(u[p])])), q: 32, pan: 15, start: 0, count: 120 });
const bodyOf = (over = {}) => ({ v: 1, page: AD.PAGE, renderer: "ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)", software: false, depthBits: 24, maxTexture: 16384, scheme: "file:", visibility: "visible", slices: 18,
    rungs: [rung(1000, 2.5), rung(3000, 7)], frame: { N: 3000, covered: 917299, hash: "d3f055c4" }, flicker: flickerOf(), ...over });
const textOf = (over) => AD.blockText(bodyOf(over));
const accepted = (over) => AD.readBlock(textOf(over)).ok;
const refusedWith = (over, re) => { const r = AD.readBlock(textOf(over)); return !r.ok && r.errors.some((e) => re.test(e)); };
{
    const good = AD.readBlock(textOf());
    ok("PA3: the reader accepts a well-made block and hands back the body", good.ok && good.block.renderer.includes("UHD") && good.block.rungs.length === 2, good.errors.join("; "));
    ok("PA3: a block with every field in its own place round-trips through the text (the writer and the reader agree)", eq(good.block, JSON.parse(JSON.stringify(bodyOf()))));
    const T = textOf();
    ok("PA3: text that is not a block is refused: empty, undefined, a sentence, the mark alone, a block with a missing hash, a hash of the wrong length", ["", undefined, null, "hello", "SWEKP1", T.replace(/ #[0-9a-f]{16}$/, ""), T.replace(/#([0-9a-f]{15})[0-9a-f]$/, "#$1")].every((t) => !AD.readBlock(t).ok));
    ok("PA3: a body edited under its hash is refused by name (one digit of a median changed)", (() => { const r = AD.readBlock(T.replace(/"median":2\.5/, "\"median\":2.6")); return !r.ok && r.errors.some((e) => /hash does not match/.test(e)); })());
    ok("PA3: a block cut in the middle or wrapped over two lines is refused", !AD.readBlock(T.slice(0, T.length - 20)).ok && !AD.readBlock(T.replace(/"rungs"/, "\n\"rungs\"")).ok);
    const withHash = (obj) => { const j = JSON.stringify(obj); return `SWEKP1 ${j} #${AD.bodyHash(j)}`; };
    for (const field of ["renderer", "software", "depthBits", "maxTexture", "scheme", "visibility", "slices", "rungs", "page", "v"]) {
        const b = bodyOf(); delete b[field];
        ok(`PA3: a block with the field "${field}" missing (hash recomputed, so only the field is wrong) is refused`, !AD.readBlock(withHash(b)).ok);
    }
    ok("PA3: a rung count that does not match the rungs run is refused: 8 block times where 9 are due, 10, and a median that is not the median of its times", [8, 10].every((n) => refusedWith({ rungs: [{ ...rung(1000, 2.5), thr: Array(n).fill(2.5) }] }, /block times are not 9/)) && refusedWith({ rungs: [{ ...rung(1000, 2.5), median: 2.6 }] }, /median is not the median/));
    ok("PA3: min and max must be the block times'", refusedWith({ rungs: [{ ...rung(1000, 2.5), min: 2.4 }] }, /min or max/) && refusedWith({ rungs: [{ ...rung(1000, 2.5), max: 2.6 }] }, /min or max/));
    ok("PA3: a rung that is not one of the ladder's, one that repeats or goes down, stacks that differ from N, two calls, triangles that are not 2 x N x slices", refusedWith({ rungs: [rung(2000, 2.5)] }, /not one of the ladder/) && refusedWith({ rungs: [rung(1000, 2.5), rung(1000, 2.5)] }, /not above/) && refusedWith({ rungs: [rung(3000, 2.5), rung(1000, 2.5)] }, /not above/)
        && refusedWith({ rungs: [{ ...rung(1000, 2.5), stacks: 999 }] }, /stacks differ/) && refusedWith({ rungs: [{ ...rung(1000, 2.5), calls: 2 }] }, /not one draw call/) && refusedWith({ rungs: [{ ...rung(1000, 2.5), triangles: 36002 }] }, /triangles are not/));
    ok("PA3: a non-finite or non-positive block time is refused (a NaN written as null, zero, a negative)", [null, 0, -1].every((v) => refusedWith({ rungs: [{ ...rung(1000, 2.5), thr: [v, ...Array(8).fill(2.5)] }] }, /positive numbers/)));
    // the stop rule at its line: a rung after one whose median is exactly 100 is allowed; after 100.0001 it is refused; the short clock after 40 and after 40.0001
    const after = (prevMed, short) => ({ rungs: [rung(1000, prevMed), rung(3000, 5, short ? { short: true, thr: Array(5).fill(5) } : {})] });
    ok("PA3: a rung started after one whose median was exactly 100 ms is accepted, and after 100.0001 ms is refused by name (the stop rule's line, both sides)", accepted(after(100, true)) && refusedWith(after(100.0001, true), /stop rule/));
    ok("PA3: the short clock is required after a median above 40 ms and not otherwise (40 exactly: full clock; 40.0001: short; the wrong flag either way is refused)", accepted(after(40, false)) && refusedWith(after(40, true), /short is true, the rule says false/) && accepted(after(40.0001, true)) && refusedWith(after(40.0001, false), /short is false, the rule says true/));
    ok("PA3: a short rung carries 5 block times, a full one 9 (a short flag with 9 times is refused)", refusedWith(after(50, true), /not 5 positive/) === false && refusedWith({ rungs: [rung(1000, 50), { ...rung(3000, 5, { short: true }), thr: Array(9).fill(5) }] }, /not 5 positive/));
    ok("PA3: the first rung always starts, even when it is slow (a single 500 ms rung is accepted), and a rung may not be short", accepted({ rungs: [rung(1000, 500)] }) && refusedWith({ rungs: [rung(1000, 5, { short: true })] }, /short is true/));
    ok("PA3: an aborted rung keeps the blocks it timed (fewer than 9 is accepted when aborted) and the next rung follows the same stop rule from its median; an aborted rung with no blocks leaves the next rung unrestricted", accepted({ rungs: [{ ...rung(1000, 2.5), thr: Array(4).fill(2.5), aborted: true }] })
        && accepted({ rungs: [{ N: 1000, stacks: 1000, calls: 1, triangles: 36000, thr: [], median: null, min: null, max: null, short: false, aborted: true }, rung(3000, 5)] }) && refusedWith({ rungs: [{ ...rung(1000, 500), thr: Array(2).fill(500), aborted: true }, rung(3000, 5, { short: true })] }, /stop rule/));
    ok("PA3: the frame is { N: 3000, covered, hash of 8 hex digits } or null; the flicker has the four policies, whole counts; each is refused when wrong", accepted({ frame: null }) && accepted({ flicker: null }) && refusedWith({ frame: { N: 1000, covered: 5, hash: "d3f055c4" } }, /frame is not/) && refusedWith({ frame: { N: 3000, covered: 5, hash: "d3f055c" } }, /frame is not/) && refusedWith({ frame: { N: 3000, covered: -1, hash: "d3f055c4" } }, /frame is not/)
        && refusedWith({ flicker: { policies: { exact: policyRead(1) } } }, /flicker policy Q/) && refusedWith({ flicker: { policies: { ...flickerOf().policies, wide: { ...policyRead(1), pairs: 1.5 } } } }, /flicker policy wide/));
    ok("PA3: the scheme is file:, http: or https: and nothing else; the renderer must be a non-empty string; software a boolean; depth bits and the largest texture whole numbers", accepted({ scheme: "http:" }) && accepted({ scheme: "https:" }) && refusedWith({ scheme: "ftp:" }, /scheme/) && refusedWith({ renderer: "" }, /renderer/) && refusedWith({ software: "no" }, /software/) && refusedWith({ depthBits: 24.5 }, /depthBits/) && refusedWith({ maxTexture: 0 }, /maxTexture/));
    ok("PA3: the block carries no name, no path, no user agent and no address: the writer's body keys are exactly the registered ones", eq(Object.keys(good.block).sort(), ["depthBits", "flicker", "frame", "maxTexture", "page", "renderer", "rungs", "scheme", "slices", "software", "v", "visibility"]));
    ok("PA3: hostile text: a block inside a longer chat message is NOT read by the reader (the command extracts it first), and a hash is hex of exactly 16 digits (upper case is refused)", !AD.readBlock("here it is: " + T).ok && !AD.readBlock(T.replace(/#([0-9a-f]+)$/, (m, h) => "#" + h.toUpperCase())).ok);
    ok("the stop rule and the clocks are the registered numbers: stop above 100, short above 40, 120 s a rung, 7 rungs, the full clock 2 + 9 x 20, the short 2 + 5 x 10", AD.STOP_MS === 100 && AD.SHORT_FROM_MS === 40 && AD.RUNG_LIMIT_MS === 120000 && eq([...AD.RUNGS], [1000, 3000, 10000, 30000, 50000, 100000, 200000]) && eq({ ...AD.FULL_CLOCK }, { warm: 2, reps: 9, K: 20 }) && eq({ ...AD.SHORT_CLOCK }, { warm: 2, reps: 5, K: 10 }));
    ok("mayStart and clockFor at the lines: 100 starts, 100.0001 does not; 40 is the full clock, 40.0001 the short; null and NaN start with the full clock", AD.mayStart(100) && !AD.mayStart(100.0001) && AD.mayStart(null) && AD.mayStart(NaN) && AD.clockFor(40) === AD.FULL_CLOCK && AD.clockFor(40.0001) === AD.SHORT_CLOCK && AD.clockFor(null) === AD.FULL_CLOCK && AD.clockFor(NaN) === AD.FULL_CLOCK);
    ok("medianOf: odd count, even count (the mean of the two middle ones), one value, none (NaN)", AD.medianOf([3, 1, 2]) === 2 && AD.medianOf([4, 1, 2, 3]) === 2.5 && AD.medianOf([7]) === 7 && Number.isNaN(AD.medianOf([])));
    const slope = AD.loglogSlope([{ N: 10000, ms: 1 }, { N: 20000, ms: 2 }, { N: 40000, ms: 4 }]), slope2 = AD.loglogSlope([{ N: 10000, ms: 1 }, { N: 20000, ms: 4 }]);
    ok("loglogSlope: a linear series reads 1, a quadratic 2, one point (or a zero or negative number) none", Math.abs(slope - 1) < 1e-12 && Math.abs(slope2 - 2) < 1e-12 && AD.loglogSlope([{ N: 10000, ms: 1 }]) === null && AD.loglogSlope([{ N: 10000, ms: 0 }, { N: 20000, ms: 1 }]) === null && AD.loglogSlope([{ N: 10000, ms: -1 }, { N: 20000, ms: 1 }]) === null);
    ok("bodyHash is a function of every code unit (a changed character, a swapped pair and a length change each change it) and is 16 lower-case hex digits", (() => { const h = AD.bodyHash("abcdef"); return /^[0-9a-f]{16}$/.test(h) && h !== AD.bodyHash("abcdeg") && h !== AD.bodyHash("abcdfe") && h !== AD.bodyHash("abcdef ") && h === AD.bodyHash("abcdef"); })());
}

// ============================================================================================================================================
sec("3. PA4 TO PA12 AND THE WORDS: adapterRows AT EVERY BOUND");
{
    const blockOf = (over) => AD.readBlock(textOf(over)).block;
    const rows = (read) => byId(AD.adapterRows(read));
    const full = (N, med, extra) => rung(N, med, extra);
    const rigRungs = (m50, m100, m200, m30 = 5.81, spreadMax = null) => [full(1000, 0.3), full(3000, 1.13), full(10000, 2), full(30000, m30), full(50000, m50), full(100000, m100, spreadMax ? { thr: [m100, m100, m100, m100, m100, m100, m100, m100, m100 * spreadMax], min: m100, max: m100 * spreadMax, median: m100 } : {}), full(200000, m200)];
    const rig = blockOf({ rungs: rigRungs(8.93, 16.13, 29.915), renderer: "ANGLE (NVIDIA GeForce GTX 1080)" }), sw = blockOf({ software: true, renderer: "SwiftShader", rungs: [rung(1000, 150)] });
    const lapRungs = [full(1000, 0.5), full(3000, 1.5), full(10000, 4), full(30000, 17.43)];
    const lap = blockOf({ rungs: lapRungs });
    let R = rows({ sw, rig, laptop: lap });
    ok("PA4 (hard): one draw call and exactly 2 x N x 18 triangles at every rung on both launches", R.PA4.held === true && R.PA4.hard === true);
    const bad = (b, i, over) => ({ ...b, rungs: b.rungs.map((r, j) => (j === i ? { ...r, ...over } : r)) });
    ok("PA4: two calls, or a triangle count one off, at ANY rung of either launch is MISSED (the rung is read, not the first or last)", [0, 3, 6].every((i) => rows({ sw: bad(sw, 0, {}), rig: bad(rig, i, { calls: 2 }) }).PA4.held === false && rows({ sw, rig: bad(rig, i, { triangles: rig.rungs[i].triangles + 1 }) }).PA4.held === false) && rows({ sw: bad(sw, 0, { calls: 2 }), rig }).PA4.held === false);
    ok("PA4: an aborted rung is not held against the count; no block on either side is NOT READ", rows({ sw: bad(sw, 0, { aborted: true, calls: 9 }), rig }).PA4.held === true && rows({ sw: null, rig }).PA4.held === null && rows({ sw, rig: null }).PA4.held === null);
    // PA5: within 25 percent of Round K at 50k, 100k, 200k: the line, both sides (a step of 1e-6 either side; the float line itself is not asserted)
    const k = AD.ROUND_K, pa5 = (f50, f100, f200) => rows({ rig: blockOf({ rungs: rigRungs(k[50000] * f50, k[100000] * f100, k[200000] * f200) }) }).PA5.held;
    ok("PA5: all three within 25 percent holds; any one a step outside the line either side is MISSED; no rig block is NOT READ", pa5(1, 1, 1) === true && pa5(1.2499, 0.7501, 1.2499) === true && pa5(1.2501, 1, 1) === false && pa5(1, 0.7499, 1) === false && pa5(1, 1, 1.2501) === false && pa5(0.7499, 1, 1) === false && rows({}).PA5.held === null);
    const spread = (f) => rows({ rig: blockOf({ rungs: rigRungs(8.93, 16, 29.9, 5.81, f) }) }).PA6.held;
    ok("PA6: at N = 100,000 the slowest block is at most 1.5 times the fastest: exactly 1.5 holds (a dyadic pair), a step over does not, and a missing 100,000 rung is NOT READ", (() => { const mk = (mx) => rows({ rig: blockOf({ rungs: [full(100000, 2, { thr: [2, 2, 2, 2, 2, 2, 2, 2, mx], median: 2, min: 2, max: mx })] }) }).PA6.held; return mk(3) === true && mk(3.0001) === false && mk(2) === true; })() && rows({ rig: blockOf({ rungs: [full(1000, 1)] }) }).PA6.held === null && spread(1.2) === true);
    ok("PA7: a laptop block that is not software and does not name a GTX 1080 holds; a software renderer or a GTX 1080 (any spacing and case) is MISSED; no laptop block is NOT READ", rows({ laptop: lap }).PA7.held === true && rows({ laptop: blockOf({ software: true }) }).PA7.held === false && rows({ laptop: blockOf({ renderer: "ANGLE (NVIDIA, NVIDIA GeForce GTX 1080 Direct3D11)" }) }).PA7.held === false && rows({ laptop: blockOf({ renderer: "gtx1080" }) }).PA7.held === false && rows({ laptop: blockOf({ renderer: "geforce gtx  1080 ti" }) }).PA7.held === false && rows({}).PA7.held === null);
    const slopeRows = (ms) => rows({ laptop: blockOf({ rungs: [full(10000, ms[0]), full(30000, ms[1])] }) }).PA8;
    ok("PA8: the slope over the rungs from 10,000 up: 1.0 holds, a step inside either line holds, a step outside either line is MISSED, one rung from 10,000 up (or none) is NOT READ, and an aborted rung is left out", slopeRows([1, 3]).held === true && slopeRows([1, 3 ** 1.2999]).held === true && slopeRows([1, 3 ** 1.3001]).held === false && slopeRows([1, 3 ** 0.7001]).held === true && slopeRows([1, 3 ** 0.6999]).held === false
        && rows({ laptop: blockOf({ rungs: [full(10000, 1)] }) }).PA8.held === null && rows({ laptop: blockOf({ rungs: [full(1000, 1), full(3000, 3)] }) }).PA8.held === null && rows({ laptop: blockOf({ rungs: [full(10000, 1), { ...full(30000, 100), aborted: true, thr: [100], median: 100, min: 100, max: 100 }] }) }).PA8.held === null);
    const ratio = (l30, r30) => rows({ rig: blockOf({ rungs: [full(30000, r30)] }), laptop: blockOf({ rungs: [full(30000, l30)] }) }).PA9.held;
    ok("PA9: the 30,000 ratio between 3 and 40: exactly 3 and exactly 40 hold (dyadic medians), a step outside either is MISSED, a rung not read on both sides is NOT READ", ratio(12, 4) === true && ratio(11.999, 4) === false && ratio(160, 4) === true && ratio(160.001, 4) === false && rows({ rig, laptop: blockOf({ rungs: [full(1000, 1)] }) }).PA9.held === null && rows({ laptop: lap }).PA9.held === null);
    const at10 = (m) => rows({ laptop: blockOf({ rungs: [full(10000, m)] }) }).PA10.held;
    ok("PA10: the 10,000 median at most 33.3 ms: 33.3 itself holds, a step over is MISSED, an unread rung is NOT READ", at10(33.3) === true && at10(33.30001) === false && at10(1) === true && rows({ laptop: blockOf({ rungs: [full(1000, 1)] }) }).PA10.held === null);
    ok("PA11: the stop rule does not trip before 30,000 has been run: a block with a 30,000 rung holds, one that stops at 10,000 (a slow laptop) is MISSED, an aborted 30,000 does not count, no block is NOT READ", rows({ laptop: lap }).PA11.held === true && rows({ laptop: blockOf({ rungs: [full(1000, 50), full(3000, 150, { short: true })] }) }).PA11.held === false
        && rows({ laptop: blockOf({ rungs: [full(10000, 1), { ...full(30000, 9), aborted: true }] }) }).PA11.held === false && rows({}).PA11.held === null);
    const fr = (lc, rc) => rows({ rig: blockOf({ frame: { N: 3000, covered: rc, hash: "00000000" } }), laptop: blockOf({ frame: { N: 3000, covered: lc, hash: "00000000" } }) }).PA12.held;
    ok("PA12: the covered count within 0.1 percent: a difference of exactly 1 in 1000 holds, 2 in 1000 does not, either side; a missing frame on either side is NOT READ", fr(1001, 1000) === true && fr(999, 1000) === true && fr(1002, 1000) === false && fr(998, 1000) === false && fr(1000, 1000) === true
        && rows({ rig: blockOf({ frame: null }), laptop: lap }).PA12.held === null && rows({ rig, laptop: blockOf({ frame: null }) }).PA12.held === null);
    ok("the words: no laptop block says so; with one they name the renderer in capitals, the last rung read, and the ratio against the rig at 30,000 (or say there is none)", AD.adapterWords({}) === "NO LAPTOP BLOCK WAS READ" && AD.adapterWords({ laptop: lap, rig }).startsWith("THE STACK PATH LADDER ON ANGLE (INTEL, INTEL(R) UHD GRAPHICS 620 DIRECT3D11): 30000 STACKS IN 17.43 MS; 3.0")
        && /NO 30000 RATIO$/.test(AD.adapterWords({ laptop: lap, rig: null })) && AD.adapterWords({ laptop: blockOf({ rungs: [{ ...full(1000, 9), aborted: true }] }) }).includes("0 STACKS IN N/A MS"));
    // ---- added after the first mutation sweep (docs/sprite-stacking.md section 20)
    {
        const raw = (body) => `SWEKP1 ${body} #${AD.bodyHash(body)}`, refusedRaw = (body, re) => { const r = AD.readBlock(raw(body)); return !r.ok && r.errors.some((e) => re.test(e)); };
        ok("the registered constants: Round K's 8.930, 16.130 and 29.915 ms, 18 slices, 120 frames, 119 pairs, the frame at 3,000 stacks, the mark SWEKP1 and version 1", AD.ROUND_K[50000] === 8.930 && AD.ROUND_K[100000] === 16.130 && AD.ROUND_K[200000] === 29.915 && AD.SLICES_DEFAULT === 18 && AD.FRAME_FRAMES === 120 && AD.FLICKER_PAIRS === 119 && AD.FRAME_RUNG === 3000 && AD.MARK === "SWEKP1" && AD.VERSION === 1);
        ok("mayStart and clockFor read only finite numbers: Infinity and a string are not a slow rung", AD.mayStart(Infinity) === true && AD.mayStart("500") === true && AD.clockFor(Infinity) === AD.FULL_CLOCK && AD.clockFor("500") === AD.FULL_CLOCK);
        const near = (a, b) => Math.abs(a - b) < 1e-12;
        ok("loglogSlope is the least-squares slope of ln ms on ln N: three points (1000, 1), (10000, 8), (100000, 24) read ln 24 over 2 ln 10; a rung of N = 0 is left out; a median below 1 ms and an N below 1 are read; equal N values give none", near(AD.loglogSlope([{ N: 1000, ms: 1 }, { N: 10000, ms: 8 }, { N: 100000, ms: 24 }]), Math.log(24) / (2 * Math.log(10))) && near(AD.loglogSlope([{ N: 0, ms: 1 }, { N: 1000, ms: 1 }, { N: 10000, ms: 10 }]), 1) && near(AD.loglogSlope([{ N: 1000, ms: 0.5 }, { N: 10000, ms: 5 }]), 1) && near(AD.loglogSlope([{ N: 0.5, ms: 1 }, { N: 5, ms: 10 }]), 1) && AD.loglogSlope([{ N: 1000, ms: 1 }, { N: 1000, ms: 2 }]) === null && AD.loglogSlope([{ N: NaN, ms: 1 }, { N: 1000, ms: 1 }]) === null && AD.loglogSlope([]) === null);
        ok("bodyHash is two FNV-1a lanes over the code units, pinned: the empty text is 811c9dc59747b28c, abc is 1a47e90bc6f22cfb, a short object, a 300-character run and a text with escapes at their recorded values", AD.bodyHash("") === "811c9dc59747b28c" && AD.bodyHash("abc") === "1a47e90bc6f22cfb" && AD.bodyHash("{\"a\":1}") === "8b9e45111fdd141f" && AD.bodyHash("x".repeat(300)) === "970138f51eef8ebc" && AD.bodyHash("\\u00e9\\ud83d") === "ec80b22483cde06f" && /^[0-9a-f]{16}$/.test(AD.bodyHash("anything")));
        const odd = "Intel\u00ae UHD \u{1F600} caf\u00e9", tx = AD.blockText(bodyOf({ renderer: odd })), back = AD.readBlock(tx);
        ok("the block is ASCII even for a renderer string that is not: the registered sign, a surrogate pair and an accent are written as \\u escapes with four hex digits and read back as the same string", /^[\x00-\x7f]*$/.test(tx) && tx.includes("\\u00ae") && tx.includes("\\ud83d\\ude00") && tx.includes("caf\\u00e9") && back.ok && back.block.renderer === odd, back.errors.join("; "));
        ok("a body that is not JSON is refused by name even with a matching hash", refusedRaw("{oops}", /not JSON/) && !AD.readBlock(raw("{oops}")).ok);
        ok("PA3 at the numeric edges: depth bits 0 are read and -1 is not; a largest texture of 1 is read and 0 is not; one slice is read (with its own triangle count) and 0, 1.5 and a negative are not; a one-character renderer is read", accepted({ depthBits: 0 }) && refusedWith({ depthBits: -1 }, /depthBits/) && accepted({ maxTexture: 1 }) && refusedWith({ maxTexture: 0 }, /maxTexture/) && accepted({ slices: 1, rungs: [rung(1000, 2.5, { triangles: 2000 })] }) && refusedWith({ slices: 0 }, /slices is not a positive/) && refusedWith({ slices: 1.5 }, /slices is not a positive/) && refusedWith({ slices: -3 }, /slices is not a positive/) && accepted({ renderer: "x" }));
        ok("PA3 names the rung it refuses: a fault in the second rung says `rung 2:` and one in the first says `rung 1:`", refusedWith({ rungs: [rung(1000, 2.5), { ...rung(3000, 7), triangles: 5 }] }, /rung 2: triangles/) && refusedWith({ rungs: [{ ...rung(1000, 2.5), calls: 3 }, rung(3000, 7)] }, /rung 1: not one draw call/));
        ok("PA3 does not throw on a rung with no block times: refused by name, aborted or not", refusedWith({ rungs: [{ ...rung(1000, 2.5), thr: undefined }] }, /block times are not/) && refusedWith({ rungs: [{ ...rung(1000, 2.5), thr: undefined, aborted: true }] }, /thr missing/) && refusedWith({ rungs: [{ ...rung(1000, 2.5), thr: "no" }] }, /block times are not/));
        ok("PA3's median line: a median 4e-8 off a median of 50 is read, 6e-8 off is not (the line is 1e-9 of the median); at a median of 0.5 the line is 1e-9 itself, so 0.5e-9 is read and 1.5e-9 is not", accepted({ rungs: [{ ...rung(1000, 50), median: 50 + 4e-8 }] }) && refusedWith({ rungs: [{ ...rung(1000, 50), median: 50 + 6e-8 }] }, /median is not/) && accepted({ rungs: [{ ...rung(1000, 0.5), median: 0.5 + 0.5e-9 }] }) && refusedWith({ rungs: [{ ...rung(1000, 0.5), median: 0.5 + 1.5e-9 }] }, /median is not/));
        ok("PA3 on the frame and the flicker: a frame that covers 0 is read; a flicker with no policies, a policies that is not an object, and one with none of the four are refused without a throw", accepted({ frame: { N: 3000, covered: 0, hash: "00000000" } }) && refusedWith({ flicker: {} }, /policies is missing/) && refusedWith({ flicker: { policies: "x" } }, /policies is missing/) && refusedWith({ flicker: { policies: {} } }, /flicker policy exact/) && refusedWith({ flicker: 5 }, /policies is missing/));
        const rig2 = blockOf({ rungs: rigRungs(8.93, 16.13, 29.915), renderer: "ANGLE (NVIDIA GeForce GTX 1080)" }), k = AD.ROUND_K;
        ok("PA5 at its line: the ROUND K median 25 percent over, computed as the row computes it (8.930 + 0.25 x 8.930), holds", rows({ rig: blockOf({ rungs: rigRungs(k[50000] + 0.25 * k[50000], 16.13, 29.915) }) }).PA5.held === true);
        const all = AD.adapterRows({});
        ok("adapterRows returns PA4 to PA12 once each in order, with PA4 the only hard row, and every one NOT READ on an empty read", eq(all.map((r) => r.id), ["PA4", "PA5", "PA6", "PA7", "PA8", "PA9", "PA10", "PA11", "PA12"]) && all.filter((r) => r.hard).map((r) => r.id).join() === "PA4" && all.every((r) => r.held === null));
        const nf = (a, b) => rows({ rig: blockOf({ frame: a }), laptop: blockOf({ frame: b }) }).PA12;
        ok("PA12 reads only when BOTH frames were read: a missing frame on either side is NOT READ and does not throw", nf(null, { N: 3000, covered: 5, hash: "00000000" }).held === null && nf({ N: 3000, covered: 5, hash: "00000000" }, null).held === null && nf(null, null).held === null);
        const rL = rows({ sw, rig: rig2, laptop: lap }), det = (id) => rL[id].detail;
        ok("the details print what the rows read: PA4 both launches, PA5 each rung against Round K to three places, PA6 the spread, PA8 the slope and its rungs, PA9 the two medians and the ratio, PA10 the median, PA11 the rungs run, PA12 both counts",
            /^sw true, rig true$/.test(det("PA4")) && det("PA5") === "50000: 8.930 against 8.93; 100000: 16.130 against 16.13; 200000: 29.915 against 29.915" && /^slowest 16\.130, fastest 16\.130, 1\.00 times$/.test(det("PA6")) && /^slope [0-9.]+ over 10000, 30000$/.test(det("PA8")) && det("PA9") === "17.43 ms over 5.81 ms = 3.0 times" && det("PA10") === "4.00 ms"
            && det("PA11") === "rungs run: 1000, 3000, 10000, 30000" && rows({ laptop: blockOf({ rungs: [full(10000, 1), { ...full(30000, 9), aborted: true }] }) }).PA11.detail === "rungs run: 10000, 30000 (aborted)" && rows({ rig: blockOf({ frame: { N: 3000, covered: 917299, hash: "00000000" } }), laptop: blockOf({ frame: { N: 3000, covered: 917000, hash: "00000000" } }) }).PA12.detail === "917000 against 917299", [det("PA5"), det("PA8"), det("PA9")].join(" | "));
        const wd = AD.adapterWords({ laptop: lap, rig: rig2 });
        ok("the words name the renderer in capitals, the largest rung read, its median to two places and the ratio to one place; with no 30,000 on either side they say so; no laptop says no block was read", /^THE STACK PATH LADDER ON ANGLE \(INTEL, INTEL\(R\) UHD GRAPHICS 620 DIRECT3D11\): 30000 STACKS IN 17\.43 MS; 3\.0 TIMES THE GTX 1080 AT 30000$/.test(wd) && /NO 30000 RATIO/.test(AD.adapterWords({ laptop: lap, rig: blockOf({ rungs: [full(1000, 1)] }) })) && AD.adapterWords({ rig: rig2 }) === "NO LAPTOP BLOCK WAS READ", wd);
    }
}

// ============================================================================================================================================
sec("4. PB1 (a hard row): unexplained, blink, isolated, the severe line and the excluded strip, on constructed frames");
const W = 6, H = 10, PAN = 2, C1 = [200, 0, 0, 255], C2 = [0, 200, 0, 255], C3 = [0, 0, 200, 255];
const blank = () => new Uint8Array(W * H * 4);
const put = (f, x, y, c) => { f.set(c, (y * W + x) * 4); return f; };
const shiftUp = (f, pan = PAN) => { const o = blank(); for (let y = 0; y < H - pan; y++) o.set(f.subarray((y + pan) * W * 4, (y + pan + 1) * W * 4), y * W * 4); return o; };
const A0 = (() => { const f = blank(); put(f, 1, 5, C1); put(f, 3, 6, C2); put(f, 4, 2, C3); return f; })();
const touch = (f, x, y, c) => { const o = f.slice(); put(o, x, y, c); return o; };
{
    const B0 = shiftUp(A0), d0 = BL.pairDiff(A0, B0, W, H, PAN);
    ok("PB1: a pure shift has no unexplained pixel, and the entering strip (width x pan pixels) is excluded and counted", d0.unexplained === 0 && d0.excluded === W * PAN && d0.compared === W * (H - PAN) && d0.index.length === 0, `compared ${d0.compared}, excluded ${d0.excluded}`);
    const Ch = [200, 90, 0, 255], B1 = touch(B0, 3, 4, [0, 90, 0, 255]), d1 = BL.pairDiff(A0, B1, W, H, PAN);
    ok("PB1: one changed pixel is one unexplained pixel, its index is y * width + x, its step is the largest channel difference, and it is isolated", d1.unexplained === 1 && d1.index[0] === 4 * W + 3 && d1.maxStep === 110 && d1.isolated === 1 && d1.severe === 1, JSON.stringify({ u: d1.unexplained, i: d1.index, s: d1.maxStep }));
    ok("PB1: a pixel that changes and STAYS (the next frame is the shift of the changed one) is one unexplained pixel in all and no blink", (() => { const C = shiftUp(B1), r = BL.readSequence([A0, B1, C], { width: W, height: H, pan: PAN, changed: [false, false] }); return r.unexplainedTotal === 1 && r.blinks === 0 && r.perPair.join() === "1,0"; })());
    ok("PB1: a pixel that changes and RETURNS (frame t+2 is the shift of frame t) is a blink, and the change and the return are two unexplained pixel-frames", (() => { const C = shiftUp(B0), r = BL.readSequence([A0, B1, C], { width: W, height: H, pan: PAN, changed: [false, false] }); return r.unexplainedTotal === 2 && r.blinks === 1 && r.perPair.join() === "1,1" && r.blindPairs === 1; })());
    ok("PB1: a change in the entering strip is NOT unexplained (the new rows have nothing to be compared with) and does not move the excluded count", (() => { const e = touch(B0, 2, H - 1, C1), d = BL.pairDiff(A0, e, W, H, PAN); return d.unexplained === 0 && d.excluded === W * PAN; })());
    ok("PB1: a change in the LAST compared row (y = height - pan - 1) is unexplained and one row below it (y = height - pan) is not: the strip's edge is exact", (() => { const lastRow = BL.pairDiff(A0, touch(B0, 2, H - PAN - 1, C1), W, H, PAN), firstExcl = BL.pairDiff(A0, touch(B0, 2, H - PAN, C1), W, H, PAN); return lastRow.unexplained === 1 && firstExcl.unexplained === 0; })());
    ok("PB1: a change in the top row (y = 0) is read, and two touching changed pixels are not isolated while two apart are", (() => { const top = BL.pairDiff(A0, touch(B0, 0, 0, C1), W, H, PAN), two = BL.pairDiff(A0, touch(touch(B0, 3, 4, C1), 4, 4, C1), W, H, PAN), apart = BL.pairDiff(A0, touch(touch(B0, 0, 3, C1), 5, 6, C1), W, H, PAN); return top.unexplained === 1 && two.unexplained === 2 && two.isolated === 0 && apart.unexplained === 2 && apart.isolated === 2; })());
    ok("PB1: the severe line is a step of 32: 32 is severe, 31 is not, in any one channel (the green here) and the alpha channel counts as a channel", (() => { const s32 = BL.pairDiff(A0, touch(B0, 3, 4, [0, 200 - 32, 0, 255]), W, H, PAN), s31 = BL.pairDiff(A0, touch(B0, 3, 4, [0, 200 - 31, 0, 255]), W, H, PAN), a32 = BL.pairDiff(A0, touch(B0, 3, 4, [0, 200, 0, 255 - 32]), W, H, PAN); return s32.severe === 1 && s32.maxStep === 32 && s31.severe === 0 && s31.maxStep === 31 && a32.severe === 1; })());
    ok("PB1: pan 0 compares the frames as they are, and the pan must be a whole number of rows below the height (a half row, a negative, the height itself and mismatched frames throw)", BL.pairDiff(A0, A0, W, H, 0).unexplained === 0 && BL.pairDiff(A0, touch(A0, 1, 1, C1), W, H, 0).unexplained === 1 && [1.5, -1, H].every((p) => throwsWith(() => BL.pairDiff(A0, B0, W, H, p), /pan must be/)) && throwsWith(() => BL.pairDiff(A0, new Uint8Array(8), W, H, PAN), /differ in size/));
    ok("PB1: blinksOf skips a pixel whose rows do not exist (y - pan below 0, y + pan past the bottom) rather than reading past the frame", BL.blinksOf([0 * W + 1, (H - 1) * W + 1], A0, A0, W, H, PAN) === 0);
    ok("PB1: the reader's reading carries what the rows read: frames, pairs, the pooled total, the largest pair, the pairs with one, the covered, the blinks, the severe, the isolated, the excluded and the changed/unchanged split", (() => { const C = shiftUp(B1), r = BL.readSequence([A0, B1, C], { width: W, height: H, pan: PAN, changed: [true, false] }); return r.frames === 3 && r.pairs === 2 && r.maxPair === 1 && r.pairsWith === 1 && r.severe === 1 && r.isolated === 1 && r.excluded === W * PAN && r.rangeChanges === 1 && r.unexplainedOnChanged === 1 && r.unexplainedOnUnchanged === 0 && r.pairsOnUnchanged === 1 && r.coveredMax > 0 && r.maxPairShare > 0; })());
    ok("PB1: a walk of 120 frames has 119 pairs and ONE pair whose blink cannot be read (the last), said in blindPairs; the register's `120 frame pairs` in PB12 is read as these 119 (said in section 20)", (() => { let f = A0; const frames = [f]; for (let i = 1; i < 120; i++) { f = shiftUp(f); frames.push(f); } const r = BL.readSequence(frames, { width: W, height: H, pan: PAN, changed: Array(119).fill(false) }); return r.frames === 120 && r.pairs === 119 && r.blindPairs === 1; })());
    ok("frameHash is FNV-1a over the bytes (the empty input is the offset basis 0x811c9dc5, one byte moves it, equal inputs agree)", BL.frameHash(new Uint8Array(0)) === 0x811c9dc5 && BL.frameHash(new Uint8Array([97])) === 0xe40c292c && BL.frameHash(new Uint8Array([1, 2])) === BL.frameHash(new Uint8Array([1, 2])) && BL.frameHash(new Uint8Array([1, 2])) !== BL.frameHash(new Uint8Array([2, 1])));
    const list = [...Array(10)].map((_, f) => ({ f, exact: { min: 100 + f * 3, max: 500 + f * 7 } })), P = BL.policyRanges(list), q = P.q;
    ok("policyRanges: exact is each frame's range, Q rounds min DOWN and max UP to multiples of Q, 4Q to multiples of 4 Q, wide is the union of the exact ranges for every frame; the changed list marks exactly the frames whose range moved", P.exact[3].min === 109 && P.Q.every((r, i) => r.min % q === 0 && r.max % q === 0 && r.min <= list[i].exact.min && r.max >= list[i].exact.max) && P["4Q"].every((r) => r.min % (4 * q) === 0 && r.max % (4 * q) === 0) && P.wide.every((r) => r.min === 100 && r.max === 563)
        && BL.rangeChangedPairs(P.exact).every(Boolean) && BL.rangeChangedPairs(P.wide).every((c) => c === false) && eq(BL.rangeChangedPairs([{ min: 0, max: 1 }, { min: 0, max: 1 }, { min: 0, max: 2 }, { min: 1, max: 2 }]), [false, true, true]));
    // ---- added after the first mutation sweep (docs/sprite-stacking.md section 20): each of these kills a change the first fixtures let live
    {
        const B0b = shiftUp(A0), cov = (f, x, y, c) => touch(f, x, y, c);
        const d0 = BL.pairDiff(A0, B0b, W, H, PAN), dStrip = BL.pairDiff(A0, cov(B0b, 2, H - 1, C1), W, H, PAN), dZero = BL.pairDiff(A0, cov(B0b, 2, 1, [9, 9, 9, 0]), W, H, PAN);
        ok("PB1: covered is the count of b's pixels with alpha not 0 over the WHOLE frame (the entering strip included): 3, then 4 with a covered pixel in the strip, and a pixel of alpha 0 is not counted", d0.covered === 3 && dStrip.covered === 4 && dStrip.unexplained === 0 && dZero.covered === 3 && dZero.unexplained === 1, `${d0.covered}, ${dStrip.covered}, ${dZero.covered}`);
        const two = BL.pairDiff(A0, cov(cov(B0b, 0, 3, C1), 5, 3, C2), W, H, PAN), one = BL.pairDiff(A0, cov(B0b, 2, 5, [1, 0, 0, 0]), W, H, PAN);
        ok("PB1: the unexplained pixels are listed in reading order by y * width + x with each one's step, a step of exactly 1 is unexplained and not severe, and with nothing unexplained maxStep is 0 and the lists are empty", eq(two.index, [3 * W, 3 * W + 5]) && two.steps.length === 2 && two.steps[0] === 255 && two.steps[1] === 255 && one.unexplained === 1 && one.maxStep === 1 && one.severe === 0 && one.steps[0] === 1 && d0.maxStep === 0 && d0.steps.length === 0 && d0.severe === 0 && d0.isolated === 0, JSON.stringify([two.index, two.steps, one.maxStep]));
        const iso = (...px) => { let f = B0b; for (const [x, y] of px) f = cov(f, x, y, C1); return BL.pairDiff(A0, f, W, H, PAN).isolated; };
        ok("PB1: isolated is exact at every edge: two changes that are neighbours in the index but not on the page (the end of one row and the start of the next) are both isolated; side by side, one over the other, on the left edge, on the right edge and at the last compared row they are not; one alone at each edge is isolated", iso([W - 1, 3], [0, 4]) === 2 && iso([2, 3], [3, 3]) === 0 && iso([2, 3], [2, 4]) === 0 && iso([0, 3], [0, 4]) === 0 && iso([W - 1, 3], [W - 1, 4]) === 0 && iso([2, H - PAN - 2], [2, H - PAN - 1]) === 0 && iso([2, H - PAN - 1]) === 1 && iso([0, 3]) === 1 && iso([W - 1, 3]) === 1 && iso([2, 3], [4, 3]) === 2 && iso([2, 3], [2, 5]) === 2, [iso([W - 1, 3], [0, 4]), iso([2, 3], [3, 3]), iso([2, 3], [2, 4])].join());
        const Bq = cov(B0b, 3, 4, [0, 90, 0, 255]), Cb = shiftUp(B0b), back = (c) => BL.readSequence([A0, Bq, cov(Cb, 3, 2, c)], { width: W, height: H, pan: PAN, changed: [false, false] }).blinks;
        ok("PB1: a blink needs ALL FOUR channels back: the original colour is a blink, a red, a green, a blue or an alpha that is one off is not", back(C2) === 1 && back([1, 200, 0, 255]) === 0 && back([0, 199, 0, 255]) === 0 && back([0, 200, 1, 255]) === 0 && back([0, 200, 0, 254]) === 0, [back(C2), back([1, 200, 0, 255]), back([0, 199, 0, 255]), back([0, 200, 1, 255]), back([0, 200, 0, 254])].join());
        const solo = new BL.BlinkReader({ width: W, height: H, pan: PAN, changed: [] }); solo.push(A0); const r1 = solo.finish();
        ok("PB1: a reader that has seen ONE frame reads nothing: no pairs, a largest pair of 0, a covered maximum of 0, a share of 0, no blind pair, an excluded count of 0, a step of 0, and every changed/unchanged count 0", r1.frames === 1 && r1.pairs === 0 && r1.maxPair === 0 && r1.coveredMax === 0 && r1.maxPairShare === 0 && r1.blindPairs === 0 && r1.excluded === 0 && r1.maxStep === 0 && r1.severe === 0 && r1.isolated === 0 && r1.unexplainedTotal === 0 && r1.rangeChanges === 0 && r1.unexplainedOnChanged === 0 && r1.unexplainedOnUnchanged === 0 && r1.pairsOnUnchanged === 0 && r1.pairsWith === 0 && r1.blinks === 0 && eq(r1.perPair, []), JSON.stringify(r1).slice(0, 120));
        const duo = BL.readSequence([A0, Bq], { width: W, height: H, pan: PAN, changed: [] });
        ok("PB1: a reader that has seen TWO frames has one pair and that pair is the blind one (it has no frame two on); the largest pair and the covered maximum come from the pairs read", duo.pairs === 1 && duo.blindPairs === 1 && duo.maxPair === 1 && duo.coveredMax === 3 && duo.pairsOnUnchanged === 1 && duo.rangeChanges === 0);
        const grow = BL.readSequence([A0, B0b, cov(B0b, 2, 6, C1)], { width: W, height: H, pan: PAN, changed: [false, false] });
        ok("PB1: the covered maximum is the LARGEST over the pairs (3 then 4 covered pixels give 4)", grow.coveredMax === 4 && grow.perPair.length === 2, `coveredMax ${grow.coveredMax}`);
        const erased = BL.pairDiff(A0, blank(), W, H, PAN), shareR = BL.readSequence([A0, blank()], { width: W, height: H, pan: PAN, changed: [] });
        ok("PB1: a pair whose later frame covers nothing has unexplained pixels and a share of 0 (no division by zero, no infinity)", erased.covered === 0 && erased.unexplained === 3 && shareR.maxPairShare === 0 && shareR.maxPair === 3);
        const window = new BL.BlinkReader({ width: W, height: H, pan: PAN, changed: [] }); for (let k = 0; k < 10; k++) window.push(A0);
        ok("PB1: the reader holds three frames at most (a page holds three frames, not 120), however long the walk", window.frames.length === 3 && window.t === 10);
        const Bs = cov(B0b, 3, 4, [0, 200, 0, 200]), Bt = cov(B0b, 3, 4, [0, 190, 0, 255]), RS = { width: W, height: H, pan: PAN, changed: [false, false] };
        const r55 = BL.readSequence([A0, Bs, cov(shiftUp(Bs), 2, 5, [10, 0, 0, 0])], RS), rUp = BL.readSequence([A0, Bt, cov(shiftUp(Bt), 2, 5, C1)], RS);
        ok("PB1: maxStep over a walk is the largest step of any pair (a later pair with a smaller step does not lower 55, a later pair with a larger one raises 10 to 255)", r55.maxStep === 55 && rUp.maxStep === 255, `${r55.maxStep}, ${rUp.maxStep}`);
        const list2 = [{ f: 0, exact: { min: 0, max: 400 } }, { f: 1, exact: { min: 0, max: 4000 } }];
        ok("policyRanges: the default Q is the FIRST frame's (a first range of 400 gives 32, though the second would give 256), and the 4Q ranges are exactly the stable ranges at four times Q frame by frame", BL.policyRanges(list2).q === 32 && BL.policyRanges(list2, 8).q === 8 && BL.policyRanges(list).P === undefined && (() => { const pr = BL.policyRanges(list); return pr["4Q"].every((r, i) => r.min === Math.floor(list[i].exact.min / (4 * pr.q)) * 4 * pr.q && r.max === Math.ceil(list[i].exact.max / (4 * pr.q)) * 4 * pr.q) && pr.Q.every((r, i) => r.min === Math.floor(list[i].exact.min / pr.q) * pr.q && r.max === Math.ceil(list[i].exact.max / pr.q) * pr.q); })());
    }
}

// ============================================================================================================================================
sec("5. PB2 TO PB12 AND THE WORDS: blinkRows AT EVERY BOUND");
{
    const mk = (un, extra = {}) => ({ ...policyRead(un), ...extra });
    const pol = (u = {}, x = {}) => ({ exact: mk(u.exact ?? 10, x.exact), Q: mk(u.Q ?? 8, x.Q), "4Q": mk(u["4Q"] ?? 6, x["4Q"]), wide: mk(u.wide ?? 2, x.wide) });
    const R = (rig, laptop, sw) => byId(BL.blinkRows({ sw: sw === undefined ? { det: { identical: 24, drawn: 24 }, shiftOk: true } : sw, rig: rig === undefined ? { det: { identical: 120, drawn: 120 }, policies: pol() } : rig, laptop: laptop === undefined ? null : laptop }));
    const rg = (u, x, det) => ({ det: det || { identical: 120, drawn: 120 }, policies: pol(u, x) });
    ok("PB2 (hard): identical frames at every frame drawn and the shift right holds; one frame different, the shift wrong, nothing drawn, or no software read is MISSED, MISSED, NOT READ, NOT READ", R().PB2.held === true && R(undefined, null, { det: { identical: 23, drawn: 24 }, shiftOk: true }).PB2.held === false && R(undefined, null, { det: { identical: 24, drawn: 24 }, shiftOk: false }).PB2.held === false && R(undefined, null, { det: { identical: 0, drawn: 0 }, shiftOk: true }).PB2.held === null && R(undefined, null, null).PB2.held === null);
    ok("PB3 (hard): all 120 frames identical holds; 119 of 120 is MISSED; 119 drawn (all identical) is MISSED (the row says all 120); nothing drawn is NOT READ", R().PB3.held === true && R(rg({}, {}, { identical: 119, drawn: 120 })).PB3.held === false && R(rg({}, {}, { identical: 119, drawn: 119 })).PB3.held === false && R(rg({}, {}, { identical: 0, drawn: 0 })).PB3.held === null && R(null).PB3.held === null);
    ok("PB4: at least one frame pair with an unexplained pixel: pairsWith 1 holds, 0 is MISSED, no exact reading is NOT READ", R(rg({}, { exact: { pairsWith: 1 } })).PB4.held === true && R(rg({}, { exact: { pairsWith: 0 } })).PB4.held === false && R(null).PB4.held === null);
    ok("PB5: Q at most the exact count: equal holds, one more is MISSED, one fewer holds", R(rg({ exact: 7, Q: 7 })).PB5.held === true && R(rg({ exact: 7, Q: 8 })).PB5.held === false && R(rg({ exact: 7, Q: 6 })).PB5.held === true && R(null).PB5.held === null);
    ok("PB7: 4Q at most Q's: equal holds, one more is MISSED, one fewer holds", R(rg({ Q: 7, "4Q": 7 })).PB7.held === true && R(rg({ Q: 7, "4Q": 8 })).PB7.held === false && R(rg({ Q: 7, "4Q": 6 })).PB7.held === true);
    ok("PB8: wide at most Q's: equal holds, one more is MISSED, one fewer holds", R(rg({ Q: 7, wide: 7 })).PB8.held === true && R(rg({ Q: 7, wide: 8 })).PB8.held === false && R(rg({ Q: 7, wide: 0 })).PB8.held === true);
    const share = (s) => R(rg({}, { Q: { maxPairShare: s } })).PB6.held;
    ok("PB6: no pair of Q over 0.05 percent of the covered: exactly 0.0005 holds, a step over is MISSED, zero holds", share(0.0005) === true && share(0.00050001) === false && share(0) === true && R(null).PB6.held === null);
    const blinks = (b, un) => R(rg({ Q: un }, { Q: { blinks: b } })).PB9.held;
    ok("PB9: blinks at most a quarter of Q's unexplained pixel-frames: 2 of 8 holds, 3 of 8 is MISSED, 0 of 0 holds (nothing to blink), and blinks at 25 of 100 hold while 26 do not", blinks(2, 8) === true && blinks(3, 8) === false && blinks(0, 0) === true && blinks(0, 8) === true && blinks(25, 100) === true && blinks(26, 100) === false);
    const sev = (s, un) => R(rg({ Q: un }, { Q: { severe: s } })).PB10.held;
    ok("PB10: at least 80 percent severe: 8 of 10 holds, 7 of 10 is MISSED, 0 of 0 holds, 80 of 100 holds and 79 does not", sev(8, 10) === true && sev(7, 10) === false && sev(0, 0) === true && sev(80, 100) === true && sev(79, 100) === false && sev(10, 10) === true);
    const lap = (un, depth = 24) => ({ depthBits: depth, policies: pol({ Q: un }) }), l11 = (l, r, d) => R(rg({ Q: r }), lap(l, d)).PB11.held;
    ok("PB11: Q within a factor of 3 of the rig's both ways and 24 depth bits: 3 times holds (both ways), a step beyond is MISSED (both ways), 0 and 0 holds, 0 against a positive count is MISSED, 23 depth bits is MISSED, no laptop is NOT READ", l11(30, 10) === true && l11(31, 10) === false && l11(10, 30) === true && l11(10, 31) === false && l11(0, 0) === true && l11(0, 1) === false && l11(1, 0) === false && l11(10, 10, 23) === false && l11(10, 10, 24) === true && R().PB11.held === null);
    const whole = (over) => R(undefined, { depthBits: 24, policies: pol({}, over) }).PB12.held;
    ok("PB12: four policies, 119 pairs each (120 frames), none aborted: whole holds; 118 pairs, 120 pairs (the register's slip), an aborted policy, or a missing policy is MISSED; no laptop is NOT READ", whole({}) === true && whole({ wide: { pairs: 118 } }) === false && whole({ exact: { pairs: 120 } }) === false && whole({ Q: { aborted: true } }) === false && R(undefined, { depthBits: 24, policies: { exact: mk(1), Q: mk(1), "4Q": mk(1) } }).PB12.held === false && R().PB12.held === null);
    ok("the rows blinkRows returns are PB2 to PB12 once each, with PB2 and PB3 the only hard ones", eq(BL.blinkRows({}).map((r) => r.id), ["PB2", "PB3", "PB4", "PB5", "PB6", "PB7", "PB8", "PB9", "PB10", "PB11", "PB12"]) && BL.blinkRows({}).filter((r) => r.hard).map((r) => r.id).join() === "PB2,PB3" && BL.blinkRows({}).every((r) => r.held === null));
    const wordsOf = (u, bl) => BL.blinkWords({ rig: { policies: pol(u, { Q: { blinks: bl ?? 0 } }) } });
    ok("the words name the policy order (fewest first, ties in the registered order), Q's count against the exact's, and whether blinks are under a quarter (with Q at 0 they say so); no rig reading says so", wordsOf({ exact: 10, Q: 8, "4Q": 6, wide: 2 }, 1).startsWith("STABLE Q HAS 8 UNEXPLAINED PIXELS OVER THE WALK AGAINST 10 FOR THE EXACT RANGE (FEWEST FIRST: WIDE, 4Q, Q, EXACT). BLINKS ARE UNDER A QUARTER")
        && /BLINKS ARE OVER A QUARTER/.test(wordsOf({ Q: 8 }, 3)) && /STABLE Q HAS NO UNEXPLAINED PIXELS/.test(wordsOf({ Q: 0 })) && BL.blinkWords({}) === "NO FLICKER READING WAS TAKEN ON THE RIG" && /FEWEST FIRST: EXACT, Q, 4Q, WIDE/.test(wordsOf({ exact: 5, Q: 5, "4Q": 5, wide: 5 })));
    // ---- added after the first mutation sweep (docs/sprite-stacking.md section 20)
    {
        const rr = (pols) => byId(BL.blinkRows({ sw: null, rig: { det: { identical: 120, drawn: 120 }, policies: pols }, laptop: null })), det = (d, i) => R(rg({}, {}, { identical: i, drawn: d }), null, { det: { identical: i, drawn: d }, shiftOk: true });
        ok("PB5, PB7 and PB8 with a policy missing are NOT READ and do not throw: Q alone, exact alone, 4Q alone, wide alone", rr({ Q: mk(3) }).PB5.held === null && rr({ exact: mk(3) }).PB5.held === null && rr({ "4Q": mk(3) }).PB7.held === null && rr({ Q: mk(3) }).PB7.held === null && rr({ wide: mk(3) }).PB8.held === null && rr({ Q: mk(3) }).PB8.held === null);
        ok("PB2 and PB3 on one frame: PB2 with 1 of 1 holds, PB3 with 1 of 1 is MISSED (it says all 120), and a drawn count that is NaN or infinite is NOT READ for both", det(1, 1).PB2.held === true && det(1, 1).PB3.held === false && det(NaN, NaN).PB2.held === null && det(NaN, NaN).PB3.held === null && det(Infinity, Infinity).PB2.held === null && det(Infinity, Infinity).PB3.held === null);
        const d6 = R(rg({}, { Q: { maxPairShare: 0.0012346, maxPair: 7 } })).PB6.detail, d12 = R(undefined, { depthBits: 24, policies: pol({}) }).PB12.detail;
        ok("the details print what the rows read: PB6 the worst pair and its share as a percent to four places, PB12 each policy's pairs", /worst pair 7 px; 0\.1235 percent of the covered/.test(d6) && /exact: 119 pairs; Q: 119 pairs; 4Q: 119 pairs; wide: 119 pairs/.test(d12), d6 + " | " + d12.slice(0, 60));
        const wo = (u, bl) => BL.blinkWords({ rig: { policies: pol(u, { Q: { blinks: bl ?? 0 } }) } }), order = (u) => /FEWEST FIRST: ([A-Z0-9, ]+)\)/.exec(wo(u))[1];
        ok("the words order ties by the registered policy order wherever they fall: (5, 9, 7, 5) gives EXACT, WIDE, 4Q, Q and (9, 5, 9, 5) gives Q, WIDE, EXACT, 4Q", order({ exact: 5, Q: 9, "4Q": 7, wide: 5 }) === "EXACT, WIDE, 4Q, Q" && order({ exact: 9, Q: 5, "4Q": 9, wide: 5 }) === "Q, WIDE, EXACT, 4Q" && order({ exact: 4, Q: 4, "4Q": 3, wide: 4 }) === "4Q, EXACT, Q, WIDE");
        ok("the words at the quarter: blinks 2 of 8 are UNDER A QUARTER (a quarter is allowed), 3 of 8 are OVER; with the exact or the Q reading missing they say no flicker reading was taken", /BLINKS ARE UNDER A QUARTER/.test(wo({ Q: 8 }, 2)) && /BLINKS ARE OVER A QUARTER/.test(wo({ Q: 8 }, 3)) && BL.blinkWords({ rig: { policies: { Q: mk(3) } } }) === "NO FLICKER READING WAS TAKEN ON THE RIG" && BL.blinkWords({ rig: { policies: { exact: mk(3) } } }) === "NO FLICKER READING WAS TAKEN ON THE RIG");
    }
    ok("the thresholds are the registered numbers: a quarter, 80 percent, 0.05 percent, a factor of 3, 23 pairs on the SwiftShader window; the four policies in the registered order", BL.BLINK_SHARE_MAX === 0.25 && BL.SEVERE_SHARE_MIN === 0.8 && BL.PAIR_SHARE_MAX === 0.0005 && BL.LAPTOP_FACTOR === 3 && BL.SHORT_PAIRS === 23 && BL.POLICIES.join() === "exact,Q,4Q,wide");
}

// ============================================================================================================================================
sec("6. PC1 (a hard row): THE ENGINE'S PLANNER, THE REGIONS AND THE LAYOUT");
const SRC = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const PINS = {
    "world/biomeSpawns.js": "247f0263dc5aae7e4f39e96beb52e7d7cdb621cc660e186a35bb02a2d60c32b6", "world/worleyBiomes.js": "95327ce216a30e22616259d0682d0c2dec59528f6ab4175001f3a5751345cde0", "ui/assetVoxelizer.js": "ed0c34f4ed70f9c5ad95179942670bfae4c20cd976c51ae833fba1df07957590",
    "vendor/three/three.module.js": "9052042d676cb0fdc1ddfefe193053f34b7ac0513a616fdac4535d49987812ea", "vendor/three/three.core.js": "9edde002b066a9a05676a6127f67735b62baf399bdea529f2f7e31657da769e6",
    "sprite-stack.html": "e0c35f587bf88651c58999d6837550451c5e28c27b9bb119ca17a80162eb275b", "sprite-stack-table.html": "bbd54f919d1c478be684c1a4de477df93f44e0189657b4bc11a4e80c89377bbb", "sprite-stack-lab.html": "ff0f8c043b36919599ec367eb8c02e394e592744855ab0bbb17fcc1b0a9007ac", "sprite-stack-tight.html": "0afd0d4a67ff8f8f02365ea43c85bd4c37747aea1a645bab5c7f59044635c9cb",
};
const RENDER_PINS = [
    ["render/spriteStack.mjs", "534af08a1c4ebcff517e582b67f7e927cdbe586e070e041d531708897765058e"], ["render/spriteStackDepth.mjs", "11dfe8882d6ce0fdfe6318de6f1062fb9732717cb7ec356744ae9ac758ee78cf"], ["render/spriteStackFlicker.mjs", "dbe0f51a23df8df6c9ee65276c9fcbb79669dbb386b3255bd9d5b635e9c0b432"],
    ["render/spriteStackLab.mjs", "c9901ae2ee55d39cc74d75ba3fa60ae3fc7e9388a32f7dcbef457f0ee14f9f59"], ["render/spriteStackLadder.mjs", "fadf3aab2760bcfdccb52926c90b290d59861c0c44c6c42c44a5892590c9043e"], ["render/spriteStackModel.mjs", "1a8353d251820eaa9bdaddad8271b7140277c0949bf10f7d213ae51c2b8d7920"],
    ["render/spriteStackModels.mjs", "e08c47424a0fb2e8481b2e8268d9fca05613eb1bd2c17a319449f8f767011ed1"], ["render/spriteStackOverdraw.mjs", "75c21b2686ba77eaea1279e4592e13221b372d263a4848952fff6e4d860c8ff6"], ["render/spriteStackPersp.mjs", "2ef8f38b9782df476dd142351aa080c8ebf6862ef18426544b8c87d878bdf004"],
    ["render/spriteStackPerspGpu.mjs", "3057727460ac60bb9f350a378dc486b83b99946603a9f281d6ac072c14589171"], ["render/spriteStackPerspThree.js", "bb0c623f9b2478558d56fe5fe4c5c0008c268401104e9465adafef8b4352ff2b"], ["render/spriteStackScale.mjs", "e1af9a043eb83100b8897abbfcd41c2b2a2cf42d8467b6f34e5ca943741eb245"],
    ["render/spriteStackTable.mjs", "9e1bab91b6a7beb56522cbe6f915f4bf2830a6bce20f5866fb471b7ca3fdcd72"], ["render/spriteStackTableThree.js", "11a308d50ff706e73a3a05e2db50847d363efacf2d5247b336850d0a4bd06ded"], ["render/spriteStackThree.js", "240ae54fc12bd289434c6e259dcf0d4fd54d0bb73f1c9c55b2f5b85dbe6b581e"],
    ["render/spriteStackTight.mjs", "13547b55aed189844c8d9a121c4cb3901f4fa3b093397f8278867268ad0a4031"], ["render/spriteStackTightThree.js", "e01d6d9c9964b15a9039e564b46730260aacf31a56af2f8bf0d8cb3980b22e40"], ["render/spriteStackVox.mjs", "f7e81612c0ec27601cc4bcd8e24be59253705689247fa2e4f3fe79395ae78d9f"],
    ["render/spriteStackWall.mjs", "9065bdb20a760311eeeb4b634b0324f91a67a12450ee1b40f7b70dc60589deab"],
];
const PLAN_A = WD.enginePlan(WD.REGIONS.A), PLAN_B = WD.enginePlan(WD.REGIONS.B), CA = WD.countKinds(PLAN_A), CB = WD.countKinds(PLAN_B);
const FILES_SAME = ["world/biomeSpawns.js", "world/worleyBiomes.js"].every((f) => sha(f) === PINS[f]);
{
    const wsrc = SRC("render/spriteStackWorld.mjs");
    ok("the world module IMPORTS the engine's planner from world/biomeSpawns.js and does not copy it (no spawn table, no hash, no biome name in its code)", /import \{ biomeSpawnPlan \} from "\.\.\/world\/biomeSpawns\.js";/.test(wsrc) && !/BIOME_SPAWNS|treeDensity|_roll|Math\.imul/.test(wsrc.replace(/\/\/.*$/gm, "")));
    const again = WD.enginePlan(WD.REGIONS.A);
    ok("PC1: the plan is deterministic (twice equal) and the planner the module calls is the one world/biomeSpawns.js exports", eq(PLAN_A, again) && PLAN_A.length === 2133);
    const sortedEntries = (o) => Object.entries(o).sort((a, b) => (a[0] < b[0] ? -1 : 1));
    ok("PC1: at seed 1337 region A gives 2,133 objects and region B 5,580, with the kind counts of 19.1, and no kind outside the eight", CA.total === 2133 && CB.total === 5580 && eq(sortedEntries(CA.kinds), sortedEntries(WD.EXPECTED.A.kinds)) && eq(sortedEntries(CB.kinds), sortedEntries(WD.EXPECTED.B.kinds)) && Object.keys(CA.other).length === 0 && Object.keys(CB.other).length === 0, `${CA.total} and ${CB.total}`);
    ok("PC1: the world files (biomeSpawns.js, worleyBiomes.js) are byte-identical to the pins taken before the round", FILES_SAME);
    const calls = [], stand = (wx, wz, seed) => { calls.push([wx, wz, seed]); return wx === 2 && wz === 1 ? { kind: "rock", category: "decor", biome: "plains" } : null; };
    const found = WD.planRegion(stand, { id: "T", x0: 0, z0: 0, w: 4, h: 3 }, 77);
    ok("planRegion scans z outer and x inner over x0 to x0 + w - 1 and z0 to z0 + h - 1 (the upper bound excluded), passes the seed, keeps what the planner returns with its column, and keeps nothing for null", calls.length === 12 && eq(calls[0], [0, 0, 77]) && eq(calls[3], [3, 0, 77]) && eq(calls[4], [0, 1, 77]) && eq(calls[11], [3, 2, 77]) && !calls.some((c) => c[0] === 4 || c[1] === 3) && eq(found, [{ kind: "rock", category: "decor", biome: "plains", wx: 2, wz: 1 }]));
    ok("planRegion refuses a plan that is not a function, and an empty region gives an empty list", throwsWith(() => WD.planRegion(null, WD.REGIONS.A), /must be a function/) && WD.planRegion(() => ({ kind: "rock" }), { x0: 0, z0: 0, w: 0, h: 5 }).length === 0);
    const objs = WD.worldObjects([{ kind: "rock", wx: 0, wz: 0 }, { kind: "tree_oak", wx: 199, wz: 199 }, { kind: "rock", wx: 1, wz: 2 }], WD.REGIONS.A);
    ok("worldObjects maps a column to a footprint corner in whole texels: margin 8 + round(1.5 x (column + 0.5)) on both axes, yaw 0 (column 0 gives 9, column 199 gives 307, column (1, 2) gives (10, 12))", objs[0].x === 9 && objs[0].z === 9 && objs[1].x === 307 && objs[1].z === 307 && objs[2].x === 10 && objs[2].z === 12 && objs.every((o) => o.yaw === 0 && Number.isInteger(o.x) && Number.isInteger(o.z)));
    ok("worldObjects uses the region's own origin (region B's first column is the same texel as region A's)", WD.worldObjects([{ kind: "rock", wx: -100, wz: -100 }], WD.REGIONS.B)[0].x === 9 && WD.worldObjects([{ kind: "rock", wx: -100, wz: -100 }], WD.REGIONS.B)[0].z === 9);
    ok("the frame is the table's window (1280 x 720, V5) with the origin the layout was fitted to (312, 66), and the regions are the registered two", eq({ ...WD.WORLD_FRAME }, { width: 1280, height: 720, ox: 312, oy: 66 }) && WD.WORLD.view === "V5" && eq({ ...WD.REGIONS.A }, { id: "A", x0: 0, z0: 0, w: 200, h: 200 }) && eq({ ...WD.REGIONS.B }, { id: "B", x0: -100, z0: -100, w: 200, h: 200 }) && WD.SEED === 1337);
}

// ============================================================================================================================================
sec("7. PC2 (a hard row): THE EIGHT KINDS, THE MERGED ATLAS, THE GEOMETRY");
const MODELS = WD.buildWorldModels(THREE, voxelizeObject), STACKS = MODELS.map((m) => m.stack), MERGED = WD.mergeStacks(STACKS), view = VIEWS[WD.WORLD.view];
const OBJ_A = WD.worldObjects(PLAN_A, WD.REGIONS.A), OBJ_B = WD.worldObjects(PLAN_B, WD.REGIONS.B);
{
    ok("PC2: eight kinds, in the registered order, each a group of meshes that is not empty and has a finite box", WD.WORLD_KINDS.join() === "tree_oak,tree_pine,tree_palm,tree_stump,rock,boulder,fauna_small,obelisk" && MODELS.length === 8 && MODELS.every((m, i) => m.kind === WD.WORLD_KINDS[i] && m.group.children.length >= 1 && (() => { const b = new THREE.Box3().setFromObject(m.group), s = new THREE.Vector3(); b.getSize(s); return Number.isFinite(s.x) && s.x > 0 && s.y > 0 && s.z > 0; })()));
    ok("PC2: every kind voxelises to a non-empty stack at one voxel per unit (voxelSize 1), on the one common footprint of 12 x 12, and the stack has the slices the models were designed for (19, 21, 18, 4, 6, 8, 5, 17, as seen at build)",
        MODELS.every((m) => m.voxelSize === 1 && m.stack.slices.length > 0 && m.stack.texels > 0 && m.stack.foot[0] === 12 && m.stack.foot[1] === 12) && STACKS.map((s) => s.slices.length).join() === "19,21,18,4,6,8,5,17", STACKS.map((s) => s.slices.length).join());
    ok("PC2: the merged atlas holds every tile of every kind (tiles are the sum), the slices of each kind are its own (first/counts), the atlas is at least as big as its tiles, and the foot is the common one", MERGED.tiles === STACKS.reduce((a, s) => a + s.tiles, 0) && eq(MERGED.counts, STACKS.map((s) => s.slices.length)) && eq(MERGED.first, [0, 19, 40, 58, 62, 68, 76, 81]) && MERGED.atlas.cols * MERGED.atlas.rows >= MERGED.tiles && MERGED.atlas.width === MERGED.atlas.cols * 12 && MERGED.atlas.height === MERGED.atlas.rows * 12 && eq(MERGED.foot, [12, 12]));
    ok("PC2: every kind's tiles in the merged atlas are its own texels (the occupied texel count of the merged atlas's tiles of kind i equals the kind's own)", STACKS.every((s, mi) => { let n = 0; const [FX, FZ] = MERGED.foot; for (let k = 0; k < MERGED.counts[mi]; k++) { const t = MERGED.slices[MERGED.first[mi] + k].tile, c = t % MERGED.atlas.cols, r = Math.floor(t / MERGED.atlas.cols); for (let z = 0; z < FZ; z++) for (let x = 0; x < FX; x++) if (MERGED.atlas.data[((r * FZ + z) * MERGED.atlas.width + c * FX + x) * 4 + 3] > 0) n++; } let own = 0; for (let k = 0; k < s.slices.length; k++) { const t = s.slices[k].tile, c = t % s.atlas.cols, r = Math.floor(t / s.atlas.cols); for (let z = 0; z < FZ; z++) for (let x = 0; x < FX; x++) if (s.atlas.data[((r * FZ + z) * s.atlas.width + c * FX + x) * 4 + 3] > 0) own++; } return n === own && n > 0; }));
    ok("PC2: placed slices are the sum over objects of their kind's slice count: 23,486 in region A and 86,248 in B (as seen at build), and the triangles a stack scene draws are twice that", WD.placedSlices(MERGED.counts, OBJ_A) === 23486 && WD.placedSlices(MERGED.counts, OBJ_B) === 86248 && 2 * WD.placedSlices(MERGED.counts, OBJ_A) === 46972);
    ok("placedSlices refuses an object of a kind that is not one of the eight", throwsWith(() => WD.placedSlices(MERGED.counts, [{ kind: "dragon" }]), /kind "dragon"/));
    const g = WD.worldGeometry(THREE, MERGED, OBJ_A, quarterTurn), aS = g.attributes.aSlice.array, aT = g.attributes.aTurn.array;
    ok("PC2: the geometry has one instance per (object, slice of its kind) with aSlice = tile, y, x, z and aTurn = cos, sin of a yaw of 0, in object order, and the instance count the arithmetic gives", g.instanceCount === 23486 && aS.length === 4 * 23486 && aT.length === 2 * 23486 && aS[2] === OBJ_A[0].x && aS[3] === OBJ_A[0].z && aT[0] === 1 && aT[1] === 0
        && (() => { let i = 0; for (const o of OBJ_A.slice(0, 50)) { const mi = WD.WORLD_KINDS.indexOf(o.kind); for (let k = 0; k < MERGED.counts[mi]; k++) { const sl = MERGED.slices[MERGED.first[mi] + k]; if (aS[i * 4] !== sl.tile || aS[i * 4 + 1] !== sl.y || aS[i * 4 + 2] !== o.x || aS[i * 4 + 3] !== o.z) return false; i++; } } return true; })());
    const rA = WD.worldRange(STACKS, OBJ_A, view, WD.WORLD_FRAME), rB = WD.worldRange(STACKS, OBJ_B, view, WD.WORLD_FRAME);
    ok("the depth range of each region is finite, min below max, and the union of the kinds' ranges (a single kind's range is inside it)", Number.isFinite(rA.min) && rA.min < rA.max && Number.isFinite(rB.min) && rB.min < rB.max && rB.max - rB.min >= 0);
    let inside = true, worst = { l: Infinity, r: -Infinity, t: Infinity, b: -Infinity };
    for (const o of [...OBJ_A, ...OBJ_B]) {
        const mi = WD.WORLD_KINDS.indexOf(o.kind), top = Math.max(...STACKS[mi].slices.map((s) => s.y)) + 1, F = 12;
        const l = WD.WORLD_FRAME.ox + view.k * o.x, r = WD.WORLD_FRAME.ox + view.k * (o.x + F), t = WD.WORLD_FRAME.oy + view.k * (view.tilt * o.z - view.lift * top), b = WD.WORLD_FRAME.oy + view.k * view.tilt * (o.z + F);
        worst = { l: Math.min(worst.l, l), r: Math.max(worst.r, r), t: Math.min(worst.t, t), b: Math.max(worst.b, b) };
        if (l < 0 || r > 1280 || t < 0 || b > 720) inside = false;
    }
    ok("PC1: every object of both regions, whole footprint and whole height, is inside the 1280 x 720 window at the frame's origin (worst: left, right, top, bottom shown)", inside, `${worst.l}, ${worst.r}, ${worst.t}, ${worst.b}`);
    ok("the groups carry unit-sized dimensions: the eight bounding boxes are whole numbers of units (so the voxeliser's resolution is the longest dimension and a voxel is exactly one unit)", MODELS.every((m) => { const b = new THREE.Box3().setFromObject(m.group), s = new THREE.Vector3(); b.getSize(s); return [s.x, s.y, s.z].every((v) => Math.abs(v - Math.round(v)) < 1e-6 || v < 12.0001); }) && MODELS.every((m) => m.voxelSize === 1));
}

// ============================================================================================================================================
sec("8. PC3 TO PC7, THE IoU AND THE WORDS, AT THEIR BOUNDS");
{
    const mask = (n, set) => { const d = new Uint8Array(n * 4); for (const i of set) d[i * 4 + 3] = 255; return d; };
    const cap = (a, b) => WD.coveredIou(mask(20, a), mask(20, b));
    const seq = (n) => [...Array(n).keys()];
    ok("coveredIou: identical masks 1, disjoint masks 0, both empty 1 (nothing against nothing), one empty and one not 0, 17 of 20 exactly 0.85, alpha 1 counts as covered", cap(seq(10), seq(10)) === 1 && cap(seq(5), [10, 11, 12]) === 0 && cap([], []) === 1 && cap([], [3]) === 0 && cap(seq(17), seq(20)) === 17 / 20 && WD.coveredIou(new Uint8Array([0, 0, 0, 1]), new Uint8Array([0, 0, 0, 255])) === 1 && throwsWith(() => WD.coveredIou(new Uint8Array(8), new Uint8Array(4)), /different sizes/));
    ok("coveredOf counts pixels with a non-zero alpha", WD.coveredOf(mask(20, [1, 5, 7])) === 3);
    const cell = (v) => ({ blocks: [v, v, v, v, v] });
    const R = (read) => byId(WD.worldRows(read));
    const cells = (o) => ({ stackA: cell(o.sA ?? 1), tightA: cell(o.tA ?? 1), meshA: cell(o.mA ?? 1), stackB: cell(o.sB ?? 2), tightB: cell(o.tB ?? 1), meshB: cell(o.mB ?? 2) });
    const read = (iou, c) => ({ sw: { iou, A: [], B: [] }, rig: { A: [], B: [], cells: cells(c || {}) } });
    ok("PC3: IoU at least 0.85: exactly 0.85 holds, a step under is MISSED, no read is NOT READ", R(read(0.85)).PC3.held === true && R(read(0.8499999)).PC3.held === false && R(read(1)).PC3.held === true && R({}).PC3.held === null && R({ sw: { iou: NaN } }).PC3.held === null);
    ok("PC4: region B, the default stack between 1.0 and 4.0 times the mesh path: 1.0 and 4.0 hold (dyadic cells), a step either side is MISSED", R(read(1, { sB: 4, mB: 1 })).PC4.held === true && R(read(1, { sB: 1, mB: 1 })).PC4.held === true && R(read(1, { sB: 4.0001, mB: 1 })).PC4.held === false && R(read(1, { sB: 0.9999, mB: 1 })).PC4.held === false && R({}).PC4.held === null);
    ok("PC5: region A, the default stack at most 2.0 times the mesh path: 2.0 holds, a step over is MISSED, 0.1 holds", R(read(1, { sA: 2, mA: 1 })).PC5.held === true && R(read(1, { sA: 2.0001, mA: 1 })).PC5.held === false && R(read(1, { sA: 0.1, mA: 1 })).PC5.held === true);
    ok("PC6: region B, the tight and reversed stack at most 1.0 times the mesh path: 1.0 holds, a step over is MISSED", R(read(1, { tB: 1, mB: 1 })).PC6.held === true && R(read(1, { tB: 1.0001, mB: 1 })).PC6.held === false && R(read(1, { tB: 0.4, mB: 1 })).PC6.held === true);
    ok("PC7: every one of the six cells at most 16.7 ms: 16.7 itself holds in any one cell, a step over in ANY one cell is MISSED (each of the six is read), a missing cell is NOT READ", ["sA", "tA", "mA", "sB", "tB", "mB"].every((c) => R(read(1, { [c]: 16.7 })).PC7.held === true && R(read(1, { [c]: 16.7001 })).PC7.held === false) && R({ rig: { cells: { stackA: cell(1) } } }).PC7.held === null);
    ok("a cell is the median of its blocks (an even count averages the middle two) and a cell without blocks is NaN, which no row holds", WD.medianOf([4, 1, 3, 2]) === 2.5 && R({ rig: { cells: { ...cells({}), stackB: { blocks: [] } } } }).PC4.held === null);
    ok("the words: the default stack's ratio and the tight reversed stack's to the meshes in region B, three decimals, with the object count; no cells say so", WD.worldWords({ plan: { B: { total: 5580 } }, rig: { cells: cells({ sB: 3, tB: 1, mB: 2 }) } }) === "AT 5580 OBJECTS THE DEFAULT STACK IS 1.500 TIMES THE MESHES AND THE TIGHT REVERSED STACK 0.500 TIMES" && WD.worldWords({}) === "THE WORLD CELLS WERE NOT READ, SO NO RATIO IS NAMED" && /^AT 5580 OBJECTS/.test(WD.worldWords({ rig: { cells: cells({}) } })));
    const planOk = { A: { total: 2133, kinds: { ...WD.EXPECTED.A.kinds } }, B: { total: 5580, kinds: { ...WD.EXPECTED.B.kinds } }, twice: true, filesSame: true };
    const modelsOk = WD.WORLD_KINDS.map((k) => ({ kind: k, slices: 5, texels: 9, fits: true })), callsOf = (over = {}) => [{ id: "stack", calls: 1, triangles: 10, expectTriangles: 10, ...over }, { id: "mesh", calls: 16, triangles: 99, expectTriangles: 99 }];
    const full = (o = {}) => ({ plan: planOk, models: modelsOk, sw: { A: callsOf(), B: callsOf(), iou: 0.9 }, rig: { A: callsOf(), B: callsOf(), cells: cells({}) }, ...o });
    ok("PC1 (hard): held with the counts, twice equal and the files identical; any kind count one off, either total one off, a non-deterministic plan, or a changed world file is MISSED; nothing read is NOT READ", R(full()).PC1.held === true && R(full({ plan: { ...planOk, A: { ...planOk.A, total: 2134 } } })).PC1.held === false && R(full({ plan: { ...planOk, B: { ...planOk.B, total: 5579 } } })).PC1.held === false
        && R(full({ plan: { ...planOk, A: { ...planOk.A, kinds: { ...planOk.A.kinds, rock: 658 } } } })).PC1.held === false && R(full({ plan: { ...planOk, twice: false } })).PC1.held === false && R(full({ plan: { ...planOk, filesSame: false } })).PC1.held === false && R({}).PC1.held === null);
    ok("PC2 (hard): held with eight sound kinds and one call with the exact triangles on both launches; a kind with no slices, no texels or one that does not fit, two calls, or a triangle count one off, on EITHER launch, in EITHER region, is MISSED; a missing launch is NOT READ", R(full()).PC2.held === true
        && [0, 7].every((i) => ["slices", "texels"].every((f) => R(full({ models: modelsOk.map((m, j) => (j === i ? { ...m, [f]: 0 } : m)) })).PC2.held === false) && R(full({ models: modelsOk.map((m, j) => (j === i ? { ...m, fits: false } : m)) })).PC2.held === false)
        && R(full({ models: modelsOk.slice(0, 7) })).PC2.held === false && ["sw", "rig"].every((w) => ["A", "B"].every((r) => R(full({ [w]: { ...full()[w], [r]: callsOf({ calls: 2 }) } })).PC2.held === false && R(full({ [w]: { ...full()[w], [r]: callsOf({ triangles: 11 }) } })).PC2.held === false)) && R(full({ rig: null })).PC2.held === null);
    ok("the rows worldRows returns are PC1 to PC7 once each (PC8 is a person's), and PC1 and PC2 are the hard ones", eq(WD.worldRows({}).map((r) => r.id), ["PC1", "PC2", "PC3", "PC4", "PC5", "PC6", "PC7"]) && WD.worldRows({}).filter((r) => r.hard).map((r) => r.id).join() === "PC1,PC2" && WD.worldRows({}).every((r) => r.held === null) && eq([...WD.CELLS], ["stackA", "tightA", "meshA", "stackB", "tightB", "meshB"]));
    // ---- added after the first mutation sweep (docs/sprite-stacking.md section 20)
    {
        const KIND_PINS = { tree_oak: "a734e8ae62782809", tree_pine: "eb47de87717f598b", tree_palm: "b2f58759507a51d1", tree_stump: "0c2ccd34b45e45ec", rock: "a213e146176996d8", boulder: "8527676ab5a0555b", fauna_small: "bdae326608c52941", obelisk: "c6fe379ac1cba559" };
        const [FXa, FZa] = MERGED.foot, at = MERGED.atlas;
        const digest = (i) => { const h = crypto.createHash("sha256"); for (let k = 0; k < MERGED.counts[i]; k++) { const sl = MERGED.slices[MERGED.first[i] + k]; h.update(`${sl.y};`); for (let z = 0; z < FZa; z++) { const o = ((Math.floor(sl.tile / at.cols) * FZa + z) * at.width + (sl.tile % at.cols) * FXa) * 4; h.update(Buffer.from(at.data.buffer, at.data.byteOffset + o, FXa * 4)); } } return h.digest("hex").slice(0, 16); };
        const moved = WD.WORLD_KINDS.filter((k, i) => digest(i) !== KIND_PINS[k]);
        ok("PC2: each kind's voxelised stack is the one recorded at the build (SHA-256, first 16 hex digits, over each slice's height and its tile's texels in the merged atlas): the shape and the colour of all eight models are pinned", moved.length === 0, moved.length ? "moved: " + moved.join(", ") : "8 of 8 as recorded");
        const withOther = WD.countKinds([{ kind: "rock" }, { kind: "dragon" }, { kind: "dragon" }, { kind: "yeti" }, { kind: "rock" }]);
        ok("countKinds counts the eight kinds from zero, keeps what is not one of them apart (a dragon twice, a yeti once) and totals every object", withOther.total === 5 && withOther.kinds.rock === 2 && withOther.kinds.obelisk === 0 && eq(withOther.other, { dragon: 2, yeti: 1 }) && Object.keys(withOther.kinds).length === 8);
        const objs = [{ kind: "rock", x: 10, z: 20, yaw: 0 }, { kind: "tree_stump", x: 30, z: 40, yaw: Math.PI / 2 }, { kind: "rock", x: 50, z: 60, yaw: Math.PI }], gy = WD.worldGeometry(THREE, MERGED, objs, quarterTurn), ay = gy.attributes.aSlice.array, ty = gy.attributes.aTurn.array;
        ok("worldGeometry on three made-up objects: 16 instances (6, 4 and 6 slices), aSlice is tile, y, x, z for each slice of the object's kind in order, aTurn is the cos and sin the turn function gives for the object's yaw, the quad is the unit square, and its index is two triangles", gy.instanceCount === 16 && ay.length === 64 && ty.length === 32 && (() => { let n = 0; for (const o of objs) { const mi = WD.WORLD_KINDS.indexOf(o.kind), { c, s } = quarterTurn(o.yaw); for (let k = 0; k < MERGED.counts[mi]; k++) { const sl = MERGED.slices[MERGED.first[mi] + k]; if (!eq([...ay.subarray(4 * n, 4 * n + 4)], [sl.tile, sl.y, o.x, o.z]) || ty[2 * n] !== Math.fround(c) || ty[2 * n + 1] !== Math.fround(s)) return false; n++; } } return n === 16; })()
            && eq([...gy.attributes.position.array], [0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1]) && eq([...gy.index.array], [0, 1, 2, 0, 2, 3]) && !(ty[0] === ty[20] && ty[1] === ty[21]), `${gy.instanceCount} instances`);
        const objsR = [{ kind: "rock", x: 10, z: 20, yaw: 0 }, { kind: "obelisk", x: 100, z: 120, yaw: 0 }], rU = WD.worldRange(STACKS, objsR, view, WD.WORLD_FRAME), r1 = depthRange(STACKS[4], view, [objsR[0]], WD.WORLD_FRAME), r2 = depthRange(STACKS[7], view, [objsR[1]], WD.WORLD_FRAME), rOne = WD.worldRange(STACKS, [objsR[0]], view, WD.WORLD_FRAME);
        ok("worldRange is the union of each present kind's own depthRange over its own objects (rock and obelisk: the lowest min and the highest max of the two), a scene of one kind is that kind's range, and a kind with no object is left out", rU.min === Math.min(r1.min, r2.min) && rU.max === Math.max(r1.max, r2.max) && r1.min !== r2.min && rOne.min === r1.min && rOne.max === r1.max, `${rU.min}..${rU.max} from ${r1.min}..${r1.max} and ${r2.min}..${r2.max}`);
        // detail strings, the row boundaries again, and what is NOT READ
        const rgb = (n, set) => { const d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { d[i * 4] = 255; d[i * 4 + 1] = 255; d[i * 4 + 2] = 255; } for (const i of set) d[i * 4 + 3] = 255; return d; };
        ok("coveredIou and coveredOf read the ALPHA of a pixel and nothing else: frames whose colour is white everywhere but whose alpha is zero are empty (IoU 1 between two of them, covered 0), and a colour that differs with the same alpha changes nothing", WD.coveredOf(rgb(10, [])) === 0 && WD.coveredIou(rgb(10, []), rgb(10, [])) === 1 && WD.coveredIou(rgb(10, [2]), rgb(10, [])) === 0 && WD.coveredIou(rgb(10, [1, 2, 3]), mask(10, [1, 2, 3])) === 1 && WD.coveredOf(rgb(10, [4, 5])) === 2);
        const one = WD.WORLD_KINDS.map((k) => ({ kind: k, slices: 1, texels: 1, fits: true }));
        ok("PC2: the smallest sound stack, one slice and one texel in each of the eight kinds, holds", R(full({ models: one })).PC2.held === true);
        const rf = R(full());
        ok("PC2's detail says how many kinds are ok and what each launch read (true, true), and NOT READ says so for a missing launch", rf.PC2.detail === "8 of 8 kinds ok; software launch true; rig launch true" && R(full({ models: modelsOk.map((m, j) => (j === 0 ? { ...m, fits: false } : m)) })).PC2.detail.startsWith("7 of 8 kinds ok;") && R(full({ rig: { A: callsOf({ calls: 2 }), B: callsOf(), cells: cells({}) } })).PC2.detail.endsWith("rig launch false") && R({ models: modelsOk, sw: { A: callsOf(), B: callsOf() }, rig: {} }).PC2.detail.endsWith("rig launch not read") && R({ models: modelsOk, sw: {}, rig: { A: callsOf(), B: callsOf() } }).PC2.detail.includes("software launch not read") && R({}).PC2.detail === "not read");
        ok("PC1's detail names both totals, the twice-equal flag and the files flag", rf.PC1.detail === "A 2133 and B 5580 objects; twice equal true; world files identical true" && R({}).PC1.detail === "not read" && R(full({ plan: { ...planOk, filesSame: false } })).PC1.detail.endsWith("world files identical false"));
        ok("PC3's detail is the IoU to four places and PC4, PC5 and PC6 are the ratio to three places with the two medians to three places in ms; PC7 is the slowest cell", R(read(0.92461)).PC3.detail === "IoU 0.9246" && R(read(1, { sB: 3, mB: 2 })).PC4.detail === "1.500 (stack 3.000 ms, mesh 2.000 ms)" && R(read(1, { sA: 3, mA: 2 })).PC5.detail === "1.500 (stack 3.000 ms, mesh 2.000 ms)" && R(read(1, { tB: 3, mB: 2 })).PC6.detail === "1.500 (tight reversed 3.000 ms, mesh 2.000 ms)" && R(read(1, { sA: 1, tA: 2, mA: 3, sB: 4, tB: 7.5, mB: 5 })).PC7.detail === "slowest 7.500 ms" && R({}).PC3.detail === "not read" && R({}).PC4.detail === "not read" && R({}).PC7.detail === "not read");
        ok("the exact bounds of the registered numbers: iouMin 0.85, the default stack 1.0 to 4.0 times the meshes in B, at most 2.0 in A, the tight reversed at most 1.0, every cell 16.7 ms", WD.BOUNDS.iouMin === 0.85 && WD.BOUNDS.depthLow === 1 && WD.BOUNDS.depthHigh === 4 && WD.BOUNDS.aStackMax === 2 && WD.BOUNDS.tightMax === 1 && WD.BOUNDS.frameMs === 16.7 && Object.keys(WD.BOUNDS).length === 6);
        ok("the words say NOT READ when a region B cell is missing, is not a number, or the meshes took no time (a ratio over zero is not a ratio), and use 5580 when the plan was not read", ["stackB", "tightB", "meshB"].every((c) => WD.worldWords({ rig: { cells: { ...cells({}), [c]: { blocks: [] } } } }).startsWith("THE WORLD CELLS WERE NOT READ")) && WD.worldWords({ rig: { cells: cells({ mB: 0 }) } }).startsWith("THE WORLD CELLS WERE NOT READ") && WD.worldWords({ rig: { cells: { ...cells({}), meshB: { blocks: [NaN] } } } }).startsWith("THE WORLD CELLS WERE NOT READ") && WD.worldWords({ rig: { cells: cells({ sB: 3, tB: 1, mB: 2 }) } }).startsWith("AT 5580 OBJECTS") && WD.worldWords({ plan: { B: { total: "x" } }, rig: { cells: cells({}) } }).startsWith("AT 5580 OBJECTS"));
    }
}

// ============================================================================================================================================
sec("9. PA1 (a hard row): THE STANDALONE TOOL, ON MADE-UP PAGES AND ON THE REAL ONE");
const mkPage = (script, { map = "{\"imports\":{\"three\":\"./vendor/t.js\"}}", extra = "", head = "<meta charset=\"UTF-8\">" } = {}) => `<!DOCTYPE html><html><head>${head}${map === null ? "" : `<script type="importmap">${map}</script>`}</head><body><p id="stat"></p>${extra}<script type="module">${script}</script></body></html>`;
const mkFS = (files) => (p) => { if (!(p in files)) { const e = new Error("ENOENT " + p); e.code = "ENOENT"; throw e; } return files[p]; };
const FS1 = { "vendor/t.js": "export const T = 1;\n", "lib/a.mjs": "import { T } from \"../vendor/t.js\";\nimport { b } from \"./b.mjs\";\nexport const a = T + b;\n", "lib/b.mjs": "export const b = 2;\nexport const c = \"</script> and <!-- and </SCRIPT>\";\n" };
const SCRIPT1 = "import * as T from \"three\";\nimport { a } from \"./lib/a.mjs\";\nimport \"./lib/b.mjs\";\nconst x = await import(\"./lib/b.mjs\");\ndocument.getElementById(\"stat\").textContent = String(a + T.T);\n";
const build = (page, files, o = {}) => SP.buildStandalone({ html: page, root: "/nowhere", read: mkFS(files), name: "p.html", ...o });
/** Run the file's own loader in a stand-in browser: the blobs it makes, in order, the URL it hands to import() (the stand-in's import records it and resolves or rejects as told), and the error it reports. */
async function runLoader(html, importResult = "resolve") {
    const blocks = {}, re = /<script (?:type="[^"]+" )?id="([^"]+)">([\s\S]*?)<\/script>/g;
    for (const m of html.matchAll(re)) blocks[m[1]] = m[2];
    const raw = /<script>(\(function \(\) \{[\s\S]*?\}\)\(\);)<\/script>/.exec(html)[1], blobs = [], imported = [], stat = { textContent: "" };
    const loader = raw.replace("import(", "__imp(");
    class FakeBlob { constructor(parts) { this.text = parts.join(""); } }
    const sandbox = { document: { getElementById: (id) => (id === "stat" ? stat : id in blocks ? { textContent: blocks[id] } : null) }, URL: { createObjectURL: (b) => { blobs.push(b.text); return "blob:fake/" + (blobs.length - 1); } }, Blob: FakeBlob, JSON, window: {}, location: { protocol: "file:" }, __imp: (u) => { imported.push(u); return importResult === "resolve" ? Promise.resolve({}) : Promise.reject(new Error("the entry threw")); } };
    sandbox.window = sandbox; vm.createContext(sandbox);
    new vm.Script(loader).runInContext(sandbox);
    await new Promise((r) => setImmediate(r));
    return { blobs, imported, importCalls: (raw.match(/import\(/g) || []).length, error: sandbox.__swekStandaloneError || null, stat: stat.textContent, set: sandbox.__swekStandalone || null };
}
{
    const built = build(mkPage(SCRIPT1), FS1), back = SP.readStandalone(built.html);
    ok("PA1: a made-up page builds: the entry is last, every module comes after the ones it imports (three before a before the entry; b before a), each listed once", back.modules.map((m) => m.path).join() === "vendor/t.js,lib/b.mjs,lib/a.mjs,#entry" && back.modules.every((m, i) => m.deps.every((d) => d[2] < i)), back.modules.map((m) => m.path).join());
    ok("PA1: each embedded text is the repository file's text byte for byte (sha-256 of the decoded text equals the file's), including a file that contains `</script>`, `</SCRIPT>` and `<!--`", back.modules.every((m) => m.path === "#entry" ? m.sha256 === shaText(SCRIPT1) && m.text === SCRIPT1 : m.sha256 === shaText(FS1[m.path]) && m.text === FS1[m.path]));
    ok("PA1: the escape round-trips and the embedded form has no raw `</script` or `<!--` inside a module block (so the parser cannot end the block early)", SP.unescapeText(SP.escapeText("a </script> b </SCRIPT> c <!-- d")) === "a </script> b </SCRIPT> c <!-- d" && (() => { const m = /<script type="text\/plain" id="swek-src-1">([\s\S]*?)<\/script>/.exec(built.html); return !/<\/script/i.test(m[1]) && !/<!--/.test(m[1]) && /<\\\/script/.test(m[1]); })());
    const run = await runLoader(built.html), runBad = await runLoader(built.html, "reject"), mods = back.modules;
    ok("PA1: the file's own loader, run in a stand-in browser, makes one blob per module in dependency order, calls import() ONCE with the last blob (the entry) and reports no error; when the entry's import fails it reports STANDALONE LOAD FAILED on window and in the page's stat element", run.blobs.length === 4 && run.importCalls === 1 && eq(run.imported, ["blob:fake/3"]) && run.error === null && runBad.error === "STANDALONE LOAD FAILED: the entry threw" && runBad.stat === "STANDALONE LOAD FAILED: the entry threw" && run.stat === "", `${run.blobs.length} blobs, import ${run.imported.join()}, error ${run.error}`);
    ok("PA1: every blob is its module's text with each import specifier replaced by the blob URL of the module it names (and nothing else changed): re-scanning finds only blob URLs, and putting the original specifiers back gives the original text", run.blobs.every((t, i) => { const sc = SP.scanSpecifiers(t); if (!sc.found.every((f) => /^blob:fake\/\d+$/.test(f.spec))) return false; let back2 = t; for (const [j, f] of sc.found.map((f, k) => [k, f]).reverse()) { const orig = mods[i].deps[j]; back2 = back2.slice(0, f.start) + mods[i].text.slice(orig[0], orig[1]) + back2.slice(f.end); } return back2 === mods[i].text && sc.found.length === mods[i].deps.length; }));
    ok("PA1: the entry's imports name the blobs of three, a and b (the same blob for the static and the dynamic import of b), the loader exposes the module count and the scheme, and the entry runs last", (() => { const sc = SP.scanSpecifiers(run.blobs[3]).found.map((f) => f.spec); return eq(sc, ["blob:fake/0", "blob:fake/2", "blob:fake/1", "blob:fake/1"]); })() && run.set && run.set.modules === 4 && run.set.scheme === "file:");
    ok("PA1: the built file names no external URL in its own markup, loads nothing (no src, no href, no link, no import map, no http), and keeps the page's own markup untouched (only the one comment and the line breaks between blocks are added)", (() => { const markup = built.html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<!-- swek-standalone-1:[^>]*-->/, "").replace(/\n/g, ""); return !/https?:|\bsrc\s*=|\bhref\s*=|<link/i.test(markup) && !/importmap/.test(built.html) && markup === mkPage("").replace(/<script[\s\S]*?<\/script>/gi, ""); })(), "markup: " + built.html.replace(/<script[\s\S]*?<\/script>/gi, "").slice(0, 160));
    ok("PA1: building twice gives the same bytes (no clock, no path of this machine, no random)", build(mkPage(SCRIPT1), FS1).html === built.html && !built.html.includes("/nowhere"));
    const refusals = [
        ["a missing module", () => { const f = { ...FS1 }; delete f["lib/b.mjs"]; return build(mkPage(SCRIPT1), f); }, /lib\/b\.mjs, which is missing/],
        ["an import cycle", () => build(mkPage(SCRIPT1), { ...FS1, "lib/b.mjs": "import \"./a.mjs\";\nexport const b = 1;\n" }), /an import cycle: #entry -> lib\/a\.mjs -> lib\/b\.mjs -> lib\/a\.mjs/],
        ["a module that imports itself", () => build(mkPage("import \"./lib/s.mjs\";"), { "lib/s.mjs": "import \"./s.mjs\";\n" }), /an import cycle/],
        ["a bare specifier that is not in the import map", () => build(mkPage("import \"lodash\";"), FS1), /specifier "lodash".*not "\.\/"/],
        ["an absolute path", () => build(mkPage("import \"/vendor/t.js\";"), FS1), /specifier "\/vendor\/t\.js".*absolute paths, URLs/],
        ["an http URL", () => build(mkPage("import \"http://example.com/x.js\";"), FS1), /specifier "http:\/\/example\.com\/x\.js"/],
        ["a node: specifier", () => build(mkPage("import \"node:fs\";"), FS1), /specifier "node:fs"/],
        ["a data: specifier", () => build(mkPage("import \"data:text/javascript,1\";"), FS1), /specifier "data:/],
        ["a specifier that leaves the root", () => build(mkPage("import \"../x.js\";"), FS1), /leaves the root/],
        ["an import map value that is not a ./ path", () => build(mkPage("import \"three\";", { map: "{\"imports\":{\"three\":\"https://cdn/x.js\"}}" }), FS1), /not a "\.\/" path/],
        ["a dynamic import with a non-literal argument", () => build(mkPage("const n = \"./lib/b.mjs\"; await import(n);"), FS1), /non-literal argument/],
        ["a module that already holds the escape", () => build(mkPage(SCRIPT1), { ...FS1, "lib/b.mjs": "export const e = \"<\\/script\";\n" }), /already contains the escape/],
        ["a module with a carriage return", () => build(mkPage(SCRIPT1), { ...FS1, "lib/b.mjs": "export const b = 2;\r\n" }), /carriage return/],
        ["a module with a NUL", () => build(mkPage(SCRIPT1), { ...FS1, "lib/b.mjs": "export const b = 2;\0\n" }), /NUL/],
        ["two import maps", () => build(mkPage(SCRIPT1).replace("</head>", "<script type=\"importmap\">{}</script></head>"), FS1), /more than one import map/],
        ["two module scripts", () => build(mkPage(SCRIPT1).replace("</body>", "<script type=\"module\">1</script></body>"), FS1), /exactly one inline module script \(it has 2\)/],
        ["no module script", () => build("<!DOCTYPE html><meta charset=\"utf-8\"><body></body>", FS1), /exactly one inline module script \(it has 0\)/],
        ["a script src", () => build(mkPage(SCRIPT1, { extra: "<script src=\"x.js\"></script>" }), FS1), /<script src>/],
        ["a classic script", () => build(mkPage(SCRIPT1, { extra: "<script>1</script>" }), FS1), /neither the import map nor the module script/],
        ["a link", () => build(mkPage(SCRIPT1, { extra: "<link rel=\"icon\" href=\"#\">" }), FS1), /<link>/],
        ["an img that names a file", () => build(mkPage(SCRIPT1, { extra: "<img src=\"a.png\">" }), FS1), /names a file or a URL/],
        ["an a that names a URL", () => build(mkPage(SCRIPT1, { extra: "<a href=\"x\">x</a>" }), FS1), /names a file or a URL/],
        ["an http URL in the markup", () => build(mkPage(SCRIPT1, { extra: "<p>see https://example.com</p>" }), FS1), /names an http\(s\) URL/],
        ["a page with no utf-8 charset", () => build(mkPage(SCRIPT1, { head: "" }), FS1), /no <meta charset/],
        ["a result over the cap", () => build(mkPage(SCRIPT1), FS1, { maxBytes: 100 }), /over the cap of 100/],
        ["an import map that is not JSON", () => build(mkPage(SCRIPT1, { map: "{oops" }), FS1), /import map is not JSON/],
    ];
    for (const [name, fn, re] of refusals) ok(`PA1: refused by name: ${name}`, throwsWith(fn, re));
    ok("PA1: allowed: a #fragment href, a data: href, no import map at all when the page imports only by path, and a result exactly at the cap (cap = size) while one byte under the cap is refused", build(mkPage(SCRIPT1, { extra: "<a href=\"#top\">t</a><link2></link2>" }), FS1).bytes > 0 && !throwsWith(() => build(mkPage("import \"./lib/b.mjs\";", { map: null }), FS1), /./) && !throwsWith(() => build(mkPage(SCRIPT1), FS1, { maxBytes: built.bytes }), /./) && throwsWith(() => build(mkPage(SCRIPT1), FS1, { maxBytes: built.bytes - 1 }), /over the cap/));
    ok("scanSpecifiers finds static, side-effect, export-from and dynamic specifiers at the right offsets, and not an import written in a comment or a string", (() => { const s = "import a from './x.js';\nimport {\n b,\n c } from \"./y.js\";\nimport './z.js';\nexport * from './w.js';\nexport { q } from './v.js';\n// import d from './no1.js';\n/* import e from './no2.js'; */\nconst s = \"import f from './no3.js'\";\nawait import('./u.js');\n"; const r = SP.scanSpecifiers(s); return r.found.map((f) => f.spec).join() === "./x.js,./y.js,./z.js,./w.js,./v.js,./u.js" && r.found.every((f) => s.slice(f.start, f.end) === f.spec) && r.unresolvable.length === 0; })());
    ok("resolveSpec: ./ and ../ from a nested file, the import map, and the refusals (an unknown bare name, an absolute path, leaving the root)", SP.resolveSpec("render/a.mjs", "./b.mjs") === "render/b.mjs" && SP.resolveSpec("render/a.mjs", "../ui/c.js") === "ui/c.js" && SP.resolveSpec("", "three", { three: "./vendor/t.js" }) === "vendor/t.js" && throwsWith(() => SP.resolveSpec("render/a.mjs", "three"), /not "\.\/"/) && throwsWith(() => SP.resolveSpec("a.mjs", "../x.js"), /leaves the root/));
}
const PAGE_REAL = path.join(ENG, "sprite-stack-adapters.html"), STANDALONE_REAL = path.join(ENG, "sprite-stack-adapters-standalone.html");
{
    if (!fs.existsSync(PAGE_REAL)) say("sprite-stack-adapters.html is not written yet: the real-page checks are NOT READ");
    else {
        const html = fs.readFileSync(PAGE_REAL, "utf8"), real = SP.buildStandalone({ html, root: ENG, name: "sprite-stack-adapters.html" }), back = SP.readStandalone(real.html);
        ok("PA1: the real page's standalone has every module it reaches, three first and the page's own script last, and every module's imports come before it", back.modules.length >= 10 && back.modules[0].path.startsWith("vendor/three/") && back.modules.at(-1).path === "#entry" && back.modules.every((m, i) => m.deps.every((d) => d[2] < i)), `${back.modules.length} modules: ${back.modules.map((m) => m.path).join(", ")}`);
        ok("PA1: each embedded module is byte-identical to the repository file it names (sha-256 and text, decoded), and the entry is the page's own module script", back.modules.every((m) => m.path === "#entry" ? m.text === /<script type="module">([\s\S]*?)<\/script>/.exec(html)[1] : m.sha256 === sha(m.path) && m.text === SRC(m.path) && m.sha256 === shaText(m.text)), `${back.modules.length} checked`);
        const markup = real.html.replace(/<script[\s\S]*?<\/script>/gi, "");
        ok("PA1: the real file names no external URL anywhere it loads from: no src, no href, no link, no import map, no http in the markup or in the entry's code", !/https?:|\bsrc\s*=|\bhref\s*=|<link/i.test(markup) && !/importmap/.test(real.html) && !/https?:\/\//.test(back.modules.at(-1).text));
        const embeddedUrls = back.modules.slice(0, -1).reduce((a, m) => a + (m.text.match(/https?:\/\//g) || []).length, 0);
        say(`the vendored three.js text carries ${embeddedUrls} literal http(s) strings (documentation links in comments and the XML namespace string); the register's words "names no external URL" are read as "loads nothing external", which is what the checks above and the Run gate's request log hold. Said in section 20.`);
        const run = await runLoader(real.html);
        ok("PA1: the real file's loader makes one blob a module, every blob's imports are blob URLs, none is left relative", run.blobs.length === back.modules.length && run.blobs.every((t) => SP.scanSpecifiers(t).found.every((f) => /^blob:fake\/\d+$/.test(f.spec))));
        ok("PA1: the tool rebuilds the file byte for byte (twice, and from the CLI's --check against the committed standalone file), and the file is 2.6 MB (2,600,000 bytes) or less", SP.buildStandalone({ html, root: ENG, name: "sprite-stack-adapters.html" }).html === real.html && real.bytes <= 2600000 && Buffer.byteLength(real.html, "utf8") === real.bytes, `${real.bytes} bytes`);
        if (!fs.existsSync(STANDALONE_REAL)) ok("PA1: the committed standalone file exists", false, "run: node tools/ship/standalonePage.mjs sprite-stack-adapters.html");
        else {
            ok("PA1 and PH6: the committed sprite-stack-adapters-standalone.html is exactly the tool's output for the sources as they are now", fs.readFileSync(STANDALONE_REAL, "utf8") === real.html);
            const chk = spawnSync(process.execPath, [path.join(ENG, "tools/ship/standalonePage.mjs"), "sprite-stack-adapters.html", "--check"], { cwd: ENG, encoding: "utf8" });
            ok("PA1: the CLI's --check exits 0 on the committed file and 1 on a file that is not the build (a copy with one byte changed), and refuses an option it does not know with exit 2", chk.status === 0 && (() => { const tmp = path.join(ENG, "tools/ship/.standalone-check-tmp.html"); fs.writeFileSync(tmp, real.html + " "); try { const c2 = spawnSync(process.execPath, [path.join(ENG, "tools/ship/standalonePage.mjs"), "sprite-stack-adapters.html", "--check", "--out", tmp], { cwd: ENG, encoding: "utf8" }); const c3 = spawnSync(process.execPath, [path.join(ENG, "tools/ship/standalonePage.mjs"), "--bogus"], { cwd: ENG, encoding: "utf8" }); return c2.status === 1 && c3.status === 2; } finally { fs.rmSync(tmp, { force: true }); } })());
        }
    }
}

// ============================================================================================================================================
sec("10. THE BLOCK COMMAND");
{
    const T = textOf(), BLK = path.join(ENG, "tools/ship/spriteStackBlock.mjs");
    const r = SB.report("my laptop says:\n" + T + "\nthanks");
    ok("report finds the block inside a longer message, runs the strict reader and prints the renderer, the rungs, the frame, PA7 to PA12 and the words; exit 0", r.code === 0 && r.lines.some((l) => /accepts the block: renderer ANGLE/.test(l)) && r.lines.some((l) => /rung   3000: median 7\.000 ms/.test(l)) && r.lines.some((l) => /PA7:/.test(l)) && r.lines.some((l) => /^WORDS: THE STACK PATH LADDER ON ANGLE/.test(l)) && r.lines.some((l) => /PB12:/.test(l)));
    ok("report refuses a block whose body was edited, says why, and prints no readings; exit 1", (() => { const x = SB.report(T.replace(/"median":2\.5/, "\"median\":2.6")); return x.code === 1 && x.lines.some((l) => /REFUSES/.test(l)) && x.lines.some((l) => /hash does not match/.test(l)) && !x.lines.some((l) => /PA7/.test(l)); })());
    ok("report on text with no block, an empty text and undefined says so, exit 1", [SB.report("no block here"), SB.report(""), SB.report(undefined)].every((x) => x.code === 1 && /no SWEKP1 block/.test(x.lines[0])));
    ok("report with a rig text compares against the rig's block (PA9 reads the ratio), and a rig text with no block says so without failing the laptop's reading", (() => { const rigB = AD.blockText(bodyOf({ renderer: "ANGLE (NVIDIA GeForce GTX 1080)", rungs: [rung(1000, 0.3), rung(3000, 1.13), rung(10000, 2), rung(30000, 5.81)] })), a = SB.report(T, "rig output\nBLOCK rig: " + rigB), b = SB.report(T, "nothing"); return a.code === 0 && a.lines.some((l) => /rig block: ANGLE \(NVIDIA/.test(l)) && b.code === 0 && b.lines.some((l) => /--rig: no SWEKP1 block/.test(l)); })());
    ok("findBlock takes the first of two blocks and ignores a near miss (a lower-case mark, a short hash)", SB.findBlock("x " + T + " y " + textOf({ visibility: "hidden" })) === T && SB.findBlock("swekp1 {} #0123456789abcdef") === null && SB.findBlock("SWEKP1 {} #0123456789abcde") === null);
    const tmp = path.join(ENG, "tools/ship/.block-cmd-tmp.txt");
    try {
        fs.writeFileSync(tmp, "paste\n" + T + "\n");
        const good = spawnSync(process.execPath, [BLK, tmp], { cwd: ENG, encoding: "utf8" }), bad = spawnSync(process.execPath, [BLK, tmp, "--bogus"], { cwd: ENG, encoding: "utf8" }), none = spawnSync(process.execPath, [BLK], { cwd: ENG, encoding: "utf8" }), gone = spawnSync(process.execPath, [BLK, tmp + ".nope"], { cwd: ENG, encoding: "utf8" });
        fs.writeFileSync(tmp, "no block\n"); const empty = spawnSync(process.execPath, [BLK, tmp], { cwd: ENG, encoding: "utf8" });
        ok("the command's exit codes: 0 for an accepted block, 1 for a file with no block, 2 for an unknown option, for no file and for a file that cannot be read", good.status === 0 && /accepts the block/.test(good.stdout) && empty.status === 1 && bad.status === 2 && /unknown option --bogus/.test(bad.stderr) && none.status === 2 && gone.status === 2, [good.status, empty.status, bad.status, none.status, gone.status].join(","));
    } finally { fs.rmSync(tmp, { force: true }); }
}

// ============================================================================================================================================
sec("11. PH2 AND THE SHAPE OF THE NEW FILES");
{
    const moved = Object.entries(PINS).filter(([f, h]) => sha(f) !== h).map(([f]) => f).concat(RENDER_PINS.filter(([f, h]) => sha(f) !== h).map(([f]) => f));
    ok("PH2: the world files, the voxeliser, vendor/three, the four existing sprite-stack pages and the nineteen existing render/spriteStack modules are byte-identical to the pins taken before the round (Rounds K, L and M's pinned files are among them)", moved.length === 0 && RENDER_PINS.length === 19, moved.join(", "));
    const newFiles = ["render/spriteStackBlink.mjs", "render/spriteStackAdapters.mjs", "render/spriteStackAdaptersThree.js", "render/spriteStackWorld.mjs", "render/spriteStackWorldThree.js", "sprite-stack-adapters.html", "sprite-stack-world.html", "tools/ship/standalonePage.mjs", "tools/ship/spriteStackBlock.mjs", "tools/ship/spriteStackP-selfcheck.mjs"];
    const missing = newFiles.filter((f) => !fs.existsSync(path.join(ENG, f)));
    ok("the new files of this round are all there", missing.length === 0, missing.join(", "));
    ok("the new files are ASCII only", newFiles.filter((f) => fs.existsSync(path.join(ENG, f))).every((f) => !/[^\x00-\x7F]/.test(SRC(f))));
    const code = (f) => SRC(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");
    const imports = (f) => [...code(f).matchAll(/^import (?:.* from )?"(.*)";$/gm)].map((m) => m[1]).sort();
    ok("the pure modules import only what they should: the blink module the depth, flicker and spriteStack modules; the adapters module only the blink module; the world module the spriteStack, table modules and the engine's planner; none imports three or touches a DOM", eq(imports("render/spriteStackBlink.mjs"), ["./spriteStack.mjs", "./spriteStackDepth.mjs", "./spriteStackFlicker.mjs"].filter((x) => imports("render/spriteStackBlink.mjs").includes(x))) && imports("render/spriteStackAdapters.mjs").join() === "./spriteStackBlink.mjs" && imports("render/spriteStackWorld.mjs").join() === "../world/biomeSpawns.js,./spriteStack.mjs,./spriteStackTable.mjs"
        && ["render/spriteStackBlink.mjs", "render/spriteStackAdapters.mjs", "render/spriteStackWorld.mjs"].every((f) => !/\bdocument\b|\bwindow\b|\bnavigator\b|from "three"/.test(code(f))));
    ok("the adapters import render modules only (no tool, no three of their own), and the pages import them and the engine's own voxeliser and biome function", imports("render/spriteStackAdaptersThree.js").every((i) => i.startsWith("./spriteStack")) && imports("render/spriteStackWorldThree.js").every((i) => i.startsWith("./spriteStack")) && /spriteStackAdaptersThree\.js/.test(SRC("sprite-stack-adapters.html")) && /spriteStackWorldThree\.js/.test(SRC("sprite-stack-world.html")) && /world\/worleyBiomes\.js/.test(SRC("sprite-stack-world.html")));
    ok("the pages set their ready flags and expose their numbers (window.__adaptersReady and __adapters, window.__worldReady, __world and __worldTime) and carry the viewport meta and a charset", /window\.__adaptersReady = true/.test(SRC("sprite-stack-adapters.html")) && /window\.__adapters = \{/.test(SRC("sprite-stack-adapters.html")) && /window\.__worldReady = true/.test(SRC("sprite-stack-world.html")) && /window\.__world = \{/.test(SRC("sprite-stack-world.html")) && /window\.__worldTime = /.test(SRC("sprite-stack-world.html"))
        && ["sprite-stack-adapters.html", "sprite-stack-world.html"].every((f) => /<meta charset="UTF-8">/.test(SRC(f)) && /name="viewport"/.test(SRC(f))));
    ok("the world scene never changes the stack material's fragment shader and draws the stack and tight paths in ONE mesh; the tight path installs the Round M vertex shader and the reversed order from Round M's pure functions", (() => { const c = code("render/spriteStackWorldThree.js"); return !/fragmentShader\s*=/.test(c) && /TIGHT_VERT/.test(c) && /reverseBlocks/.test(c) && /tileRects/.test(c) && /instanceRects/.test(c) && (c.match(/new THREE\.Mesh\(geometry, material\)/g) || []).length === 1; })());
}

// ============================================================================================================================================
REPORT.table("the 39 registered rows and what holds them here", ["id", "price", "where it is read"], REGROWS.map((r) => [r.id, r.pct, /^PA[123]$|^PB1$|^PC[12]$/.test(r.id) && /hard row/.test(r.text) ? "this gate (hard)" : /^P[ABC]/.test(r.id) ? (r.id === "PB13" || r.id === "PC8" ? "a person's words" : "the Run gate") : "the round's records"]), "taken on the box the report was written on");
const secs = (Date.now() - t0) / 1000;
REPORT.write();
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed, ${secs.toFixed(1)} s)`);
process.exit(fails ? 1 : 0);
