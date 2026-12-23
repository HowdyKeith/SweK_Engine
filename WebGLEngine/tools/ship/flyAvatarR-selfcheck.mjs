#!/usr/bin/env node
// WebGLEngine/tools/ship/flyAvatarR-selfcheck.mjs -- Round R: the pure half of the fly avatar's second round (trained episodes, the circuit's glow, the placement interface, the cost, the house rows)
//
// REGISTERED in docs/fly-avatar-r.md (commit 39f15e67e) before any of this existed: 28 rows, expected 20.99 hold. This gate holds, with no browser, the rows that need none:
//   1  the register's own numbers, hard rows, words row, and that sections 0 to 5 are as they were registered (sha-256)
//   2  RA1 (hard), RA2, RA3, RA5, RA6: the six trained episodes (and two added after looking) baked from the committed weights, the rule applied to them, the file's size, what Round Q pinned
//   3  RB1 (hard), RB2 (hard), RB3, RB4, RB6: the painter's bytes with no tint (an A/B against the committed Round Q painter rebuilt from this one), the glow rule re-derived, what the glow lights, the neural switch
//   4  RC1 (hard), RC2, RC3, RC4: the placement against the body's own turn and the environment's heading, the camera adapter, the interface document
//   5  RD1 (hard): the painter's work counts; RD2 and RD3's arithmetic (the 30-run reading itself is taken by tools/ship/flyAvatarCost.mjs --runs 30 and written in the doc's score)
//   6  RH: what the round did not touch, that nothing outside enters, ASCII
//   7  SW rows: what the mutation sweeps found the rows above did not read (22 added after the first sweeps, 5 after the second, 1 after a second check of the place survivors), each answering a named survivor
// Read by tools/ship/flyAvatarRRun-selfcheck.mjs (headless Chromium): RA4, RA5 (the page's requests), RB5, RB6 (through the page). Read on the rig: RE1 to RE3. A person's words: RB7.
//
// WHAT I SAW BEFORE THIS GATE WAS WRITTEN, SAID BEFORE ITS FIRST READ (docs/fly-avatar-r.md section 6 says it again): (1) five of the six registered trained episodes ARE the hand-written reflex's episodes (same hash on seeds 1 to 3),
// which is why two extras were added; (2) the camera adapter's hash row (RC3) misses for a turned body because the painter's light is fixed in the world, so RC3 here reads the geometry (mask, part, depth) and the hash only for a
// zero turn, and the registered form is scored as not held; the same light means the mirror clause of RB3 cannot be byte for byte, and is read on geometry, with the literal count printed; (3) three readings of tools/ship/flyAvatarCost.mjs
// showed a ratio-to-reference spread of 1.1 to 1.9 (RD3 asks for 1.25 over 30 runs); (4) tools/ship/flyAvatarBake.mjs ran and printed each episode's tick counts. I did NOT look at the glow numbers, RB4's question, or the trained
// episodes' states against the rule before this gate.
//
// SABOTAGE LOG (mutated, run, restored, md5 checked; every one logged only after it was run). The page's own sabotages (S1 to S18) are in tools/ship/flyAvatarRRun-selfcheck.mjs's header.
//  A. HAND SABOTAGE OF THE PAINTER, as RD1 registered it: the painter's ray tests widened (the call site `boxOf(B, c, R * 1.1, ...)`, same picture, more work) read 1.16 to 1.18 times the pinned counts in all nine states ->
//     RD1 "the counts are pinned" RED BY NAME, and the "ten edits undone" row of RB1 red (the file is not what it was); Round Q's gate stayed green (the bytes did not change), so ONLY the counts see a slower painter with the same
//     picture. (My first try replaced the function's own definition too, a syntax error that proved nothing; redone on the call site alone.)
//  B. THE TEXT MODULE'S NEW LINES, by hand (the mutation harness has six sites in all of ui/flyAvatarText.mjs, none in the new lines: they are template strings): eight; the extras joined with "or", only the first trained fly
//     described, the reflex wording changed and the RECORDED wording changed went 0 RED FIRST in both pure gates (T1, T5, T6, T8); three rows were added (the SW text rows) and each of the eight now goes red by name (T1, T5, T6, T8 on those rows; T2 on RB2, T3 T4 T7 on RB6).
//  C. MUTATION SWEEPS, one mutation at a time over each file against this gate (Round Q's gate beside it for the painter and the drive); sites = the harness's operator, constant and comparison sites:
//       render/flyGlow.mjs            60 sites: 53 killed, 7 survived -> 6 killed by SW rows; 1 left, EQUIVALENT (m > top becomes m >= top assigns the same value)
//       tools/ship/flyAvatarBake.mjs  25 sites (1 invalid): 12 killed, 12 survived -> 7 killed by SW rows; 5 left: the extras' kind test (EQUIVALENT: both extras are seed 4), the mismatch exit code 1 to 2 (EQUIVALENT for "a mismatch
//                                     is a failure"), and the three mask literals of summary(), which gave the same decode on this data (a caught tick always has a mover and never home or food): FIXED BY DESIGN, summary now
//                                     names the bits from the activity module and the line has no site left
//       render/flyActivity.mjs        new lines, 29 sites: 22 killed, 7 survived -> all 7 killed by SW rows
//       tools/ship/flyAvatarCost.mjs  61 sites: 19 killed, 42 survived (the gate had read windowedCost, readCost and the spread with equal-frame fakes and never the command line) -> 31 of the 33 still present killed by SW rows (9
//                                     went with the refactor that made runsOf, DEFAULT_RUNS and isRed exported); the 2 left (the argv guard, the printed RED at equality) were FIXED BY DESIGN and the bare-run row; the new lines
//                                     (16 + 6 sites) and the command-line lines (7 sites) all killed
//       render/flyPlace.mjs           191 sites: 169 killed, 22 survived -> 6 killed (3 by the named-error row, 1 by the vertical-camera scan, 2 more by a camera that targets the body's own place, which gave NaN: found by a
//                                     second differential check that I wrote for the survivors and that went further than the gate did); 16 left: 14 matrix-helper terms that are zero in both up matrices (EQUIVALENT: 18,020 comparisons through
//                                     every exported function, random, vertical and zero-target cameras, identical) and 2 on the asin clamp (1 to 2): NO CASE FOUND in 16,000 cameras where the clamp matters, so the clamp is
//                                     UNTESTED; I say so rather than call it equivalent
//       render/flyPaint.mjs           the lines this round added (tint, stats, the three counters), 89 sites: 89 killed, 0 survived (against this gate and Round Q's)
//       ui/flyAvatarDrive.mjs         lines 20 to 70 (the neural lines and the ones around them), 103 sites: 87 killed, 16 survived -> 12 killed by SW rows; 4 left, all EQUIVALENT: talkingSince and feedSince start at 0 (each is
//                                     written before it is read), feedUntil reset to 1 (idleSince is the larger of the old feedUntil and itself), now < feedUntil as <= (the line above resets at >=)
//     Every restore was md5-checked IDENTICAL. Two of my own new rows were wrong when first written (a guess that trainedEpisode returns null, when it throws its own named error; a drive row that let time run backwards) and were
//     fixed before they counted.
//  D. QB4's noise, said again: Round Q's QB4 row (6 ms) read red in three of eighteen first runs of the page-sabotage harness and in four of the sabotage re-runs here, none of them caused by the file being sabotaged; alone on an idle
//     box it read red once in four (takeoff 6.53 ms). See docs/fly-avatar-r.md section 7 (RD2).
//
// Run: node tools/ship/flyAvatarR-selfcheck.mjs
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gateReport } from "./gateReport.mjs";
import * as FB from "../../render/flyBody.mjs";
import * as FP from "../../render/flyPaint.mjs";
import * as FD from "../../ui/flyAvatarDrive.mjs";
import * as FA from "../../render/flyActivity.mjs";
import * as FT from "../../ui/flyAvatarText.mjs";
import * as FG from "../../render/flyGlow.mjs";
import * as FL from "../../render/flyPlace.mjs";
import * as BK from "./flyAvatarBake.mjs";
import * as FC from "./flyAvatarCost.mjs";
import * as TOPO from "../../brain/gfVisualTopology.mjs";
import { spawnSync, spawn } from "node:child_process";
import os from "node:os";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0, passes = 0;
const REPORT = gateReport("tools/ship/flyAvatarR-selfcheck.mjs");
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const t0 = Date.now();
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n1 FAIL   (${passes} passed)`); process.exit(1); });
const shaText = (t) => crypto.createHash("sha256").update(t, "utf8").digest("hex");
const md5File = (f) => crypto.createHash("md5").update(fs.readFileSync(path.join(ENG, f))).digest("hex");
const readF = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const sec = (s) => console.log(`\n${s}`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const r3 = (x) => Math.round(x * 1000) / 1000;

// ============================================================================================================================================
sec("1. THE REGISTER (docs/fly-avatar-r.md)");
const DOC = readF("docs/fly-avatar-r.md");
const at6 = DOC.indexOf("\n## 6.") < 0 ? DOC.length : DOC.indexOf("\n## 6.") + 1, REG = DOC.slice(0, at6);
const REGROWS = [...DOC.matchAll(/^\| (R[ABCDEH]\d+) \| (.*) \| (\d+) \|$/gm)].map((m) => ({ id: m[1], text: m[2], pct: +m[3] }));
const FROZEN = { RA1: 88, RA2: 90, RA3: 55, RA4: 80, RA5: 80, RA6: 90, RB1: 88, RB2: 85, RB3: 85, RB4: 55, RB5: 80, RB6: 75, RB7: 50, RC1: 88, RC2: 65, RC3: 70, RC4: 80, RD1: 80, RD2: 60, RD3: 50, RE1: 65, RE2: 80, RE3: 85, RH1: 50, RH2: 80, RH3: 75, RH4: 75, RH5: 95 };
{
    const ids = REGROWS.map((r) => r.id), want = Object.keys(FROZEN);
    ok("the register is in the doc and has exactly the 28 registered row ids, once each, in order", ids.join() === want.join(), `${ids.length} rows`);
    const moved = REGROWS.filter((r) => FROZEN[r.id] !== r.pct).map((r) => `${r.id} ${r.pct} (registered ${FROZEN[r.id]})`);
    ok("every probability in the doc is the one registered at 39f15e67e (a forecast is not moved after the fact; this gate holds all 28)", REGROWS.length === 28 && !moved.length, moved.join(", "));
    const sum = REGROWS.reduce((a, r) => a + r.pct / 100, 0), arm = (p) => REGROWS.filter((r) => r.id.startsWith(p)).reduce((a, r) => a + r.pct / 100, 0);
    ok("the expectation is 20.99 of 28 and by arm A 4.83, B 5.18, C 3.03, D 1.90, E 2.30, H 3.75 (to 0.005), as the register says", near(sum, 20.99, 0.005) && near(arm("RA"), 4.83, 0.005) && near(arm("RB"), 5.18, 0.005) && near(arm("RC"), 3.03, 0.005)
        && near(arm("RD"), 1.9, 0.005) && near(arm("RE"), 2.3, 0.005) && near(arm("RH"), 3.75, 0.005), sum.toFixed(2));
    const hard = REGROWS.filter((r) => /\*\*HARD\.\*\*/.test(r.text)).map((r) => r.id);
    ok("the hard rows are RA1, RB1, RB2, RC1, RD1 and no others", hard.join() === "RA1,RB1,RB2,RC1,RD1", hard.join());
    ok("the one row that is a person's words is RB7", REGROWS.filter((r) => /\*\*Keith's words\.\*\*/.test(r.text)).map((r) => r.id).join() === "RB7");
    ok("sections 0 to 5 are as they were registered (sha-256 of the doc before any section 6)", shaText(REG) === "44b565fbf02c1ad333b7bb7dd7b3a4f5f4b7b6df292092df44ba8f4cfd09a60f", shaText(REG).slice(0, 16));
}

// ============================================================================================================================================
sec("2. RA1 (a hard row), RA2, RA3, RA5, RA6: THE TRAINED EPISODES");
const rec = await BK.recordAll();
const baked = BK.bakeFrom(rec);
const onDisk = readF(BK.OUT);
{
    ok("!! RA1 (a hard row): render/flyTrainedEpisodes.json is, byte for byte, what flyAvatarBake.mjs makes by playing FLY draw 1 of round 3 and GF draw 1 of round 5 from the committed weights (six registered episodes, two added after looking)", onDisk === BK.textOf(baked), `${onDisk.length} bytes`);
    ok("!! RA1: the file holds exactly those eight keys, each with its tick count, episode hash, timeline hash and one mask per frame, and the four GF ones carry 42 activities a frame (the FLY ones none)",
        eq(Object.keys(baked.episodes), ["FLY/1", "FLY/2", "FLY/3", "FLY/4", "GF/1", "GF/2", "GF/3", "GF/4"]) && Object.entries(baked.episodes).every(([k, e]) => e.masks.length === e.ticks + 1 && /^[0-9a-f]{8}$/.test(e.hash) && /^[0-9a-f]{8}$/.test(e.timeline) && (k.startsWith("GF") ? e.units && e.units.length === e.masks.length && e.units.every((u) => u.length === 42 && u.every(Number.isInteger)) : !e.units)));
    const SRC = baked.sources;
    ok("RA1: the two source records are the registered draws (FLY draw 1 of round 3 in brain/flyEscapeFreshRound.jsonl, GF draw 1 of round 5 in brain/flyEscapeVisionRound.jsonl) and carry the weights' own hash", SRC.FLY.round === 3 && SRC.FLY.draw === 1 && SRC.FLY.file === "brain/flyEscapeFreshRound.jsonl" && SRC.GF.round === 5 && SRC.GF.draw === 1 && SRC.GF.file === "brain/flyEscapeVisionRound.jsonl" && typeof SRC.FLY.weightsHash === "string" && typeof SRC.GF.weightsHash === "string", `${SRC.FLY.weightCount} and ${SRC.GF.weightCount} weights`);
    // the four fields a decoded frame carries are the four fields of the recorded frame
    let diffFields = 0, frames = 0;
    for (const r of rec.runs) { const dec = FA.trainedEpisode(JSON.parse(onDisk), r.key); r.ep.frames.forEach((f, k) => { frames++; const d = dec.frames[k]; if (d.caught !== !!f.caught || d.mover !== !!f.mover || d.home !== !!f.home || d.atFood !== !!f.atFood) diffFields++; }); }
    ok("RA1: the file read back by flyActivity.trainedEpisode gives, for every frame of every episode, the recorded frame's caught, mover, home and atFood", diffFields === 0 && frames > 1000, `${frames} frames, ${diffFields} differ`);
}
// RA2: a truth table written from the rule's WORDS, not from stateOfFrame
const TRUTH = (() => {
    const t = {};
    for (let m = 0; m < 16; m++) {
        const caught = !!(m & 1), mover = !!(m & 2), home = !!(m & 4), food = !!(m & 8);
        let st;
        if (caught) st = ["caught", 1]; else if (!mover && food) st = ["feed", 1]; else if (mover && home) st = ["walk", 2]; else if (!mover && home) st = ["walk", 1]; else if (mover && !home) st = ["freeze", 1]; else st = ["walk", 1];
        t[m] = st;
    }
    return t;
})();
{
    let bad = 0, n = 0; const seen = new Set();
    for (const r of rec.runs) for (const f of r.ep.frames) { const m = (f.caught ? 1 : 0) | (f.mover ? 2 : 0) | (f.home ? 4 : 0) | (f.atFood ? 8 : 0), s = FA.stateOfFrame(f), w = TRUTH[m]; n++; seen.add(m); if (s.state !== w[0] || s.gait !== w[1]) bad++; }
    ok("RA2: an independent truth table of the five-line rule (sixteen cases, written from the rule's lines) agrees with flyActivity.stateOfFrame on every frame of the eight trained episodes", bad === 0 && n > 1000, `${n} frames, ${bad} differ, ${seen.size} of 16 field combinations seen`);
    ok("RA2: and on all sixteen combinations of the four fields, including the ones no episode reached", Object.keys(TRUTH).every((m) => { const f = { caught: !!(m & 1), mover: !!(m & 2), home: !!(m & 4), atFood: !!(m & 8) }, s = FA.stateOfFrame(f); return s.state === TRUTH[m][0] && s.gait === TRUTH[m][1]; }));
    ok("RA2: the masks pack the four fields as the module says (caught 1, mover 2, home 4, at food 8) and maskOf is the inverse of the decoding for all sixteen", eq(FA.MASK, { caught: 1, mover: 2, home: 4, atFood: 8 }) && [...Array(16).keys()].every((m) => FA.maskOf({ caught: !!(m & 1), mover: !!(m & 2), home: !!(m & 4), atFood: !!(m & 8) }) === m));
}
const counts = {};
for (const r of rec.runs) counts[r.key] = FA.timelineOf(r.ep).counts;
{
    const six = ["FLY/1", "FLY/2", "FLY/3", "GF/1", "GF/2", "GF/3"], states = (k) => Object.keys(counts[k]).length;
    ok("RA3: each of the six registered trained episodes shows at least two states", six.every((k) => states(k) >= 2), six.map((k) => `${k} ${states(k)}`).join(", "));
    ok("RA3: across the six there is at least one flee tick (a walk at twice the pace) and at least one freeze tick", six.some((k) => counts[k].flee > 0) && six.some((k) => counts[k].freeze > 0), `${six.reduce((a, k) => a + (counts[k].flee || 0), 0)} flee, ${six.reduce((a, k) => a + (counts[k].freeze || 0), 0)} freeze ticks`);
    REPORT.table("RA3: what the eight trained episodes do, tick counts by state (flee is a walk at twice the pace)", ["seed", "ticks", "feed", "walk", "flee", "freeze", "caught", "which"], rec.runs.map((r) => [r.seed, r.ep.ticks, counts[r.key].feed || 0, counts[r.key].walk || 0, counts[r.key].flee || 0, counts[r.key].freeze || 0, counts[r.key].caught || 0, r.key + (r.extra ? " (picked after looking)" : "")]));
}
{
    const TLPIN = { "reflex/1": "b09ab4e8", "fleeAll/1": "f0fc462d", "freeze/1": "7531e16f", "hide/1": "a824c1bd", "reflex/2": "0cd1da24", "fleeAll/2": "516060c6", "freeze/2": "187ae00d", "hide/2": "f645e4c6", "reflex/3": "fe23d3ca", "fleeAll/3": "7435ce1d", "freeze/3": "9a22aa5a", "hide/3": "3faa3a12" };
    const PIN = { rest: "835881f9", groom: "02b0d137", walk: "4c3b729d", feed: "60b4ac47", freeze: "ad179976", sing: "6d10a33d", takeoff: "fdf1f2ba", flight: "6943507c", caught: "38bdaf81" };
    const got = {}; for (const e of FA.EPISODES) got[`${e.kind}/${e.seed}`] = FA.timelineOf(await FA.recordEpisode(e.kind, e.seed)).hash;
    ok("RA6: the twelve hand-written timelines have the hashes Round Q pinned", eq(got, TLPIN), Object.keys(TLPIN).filter((k) => got[k] !== TLPIN[k]).join(", "));
    const pic = Object.fromEntries(FB.STATES.map((s) => [s, FP.paintFly(FB.poseAt(s, 0.5), FP.DEFAULT_CAM, 160, 160).hash]));
    ok("RA6: the nine pictures at t = 0.5 from the default camera at 160 x 160 have the hashes Round Q pinned", eq(pic, PIN), FB.STATES.filter((s) => pic[s] !== PIN[s]).join(", "));
    ok("RA6: render/flyBody.mjs is the file Round Q ended with (md5 e4c1d41df5f8f54b92bbdea1c4b5d530)", md5File("render/flyBody.mjs") === "e4c1d41df5f8f54b92bbdea1c4b5d530");
    ok("RA6: and the five trained episodes of seeds 1 to 3 that equal a hand-written one say so: FLY/2, FLY/3 and GF/1 to GF/3 are the reflex's timelines, FLY/1 is not (found before this gate; the page and the doc say it)",
        baked.episodes["FLY/2"].timeline === TLPIN["reflex/2"] && baked.episodes["FLY/3"].timeline === TLPIN["reflex/3"] && baked.episodes["GF/1"].timeline === TLPIN["reflex/1"] && baked.episodes["GF/2"].timeline === TLPIN["reflex/2"] && baked.episodes["GF/3"].timeline === TLPIN["reflex/3"] && baked.episodes["FLY/1"].timeline !== TLPIN["reflex/1"]
        && baked.episodes["FLY/4"].timeline !== baked.episodes["GF/4"].timeline);
    ok("RA5: the baked file is at most 60 KB, ASCII, and parses as JSON with the format the module reads", onDisk.length <= 60 * 1024 && /^[\x00-\x7f]*$/.test(onDisk) && JSON.parse(onDisk).format === BK.FORMAT && JSON.parse(onDisk).decimals === 3, `${onDisk.length} bytes`);
    REPORT.table("RA5: the baked file", ["what", "value"], [["bytes", onDisk.length], ["limit in bytes", 60 * 1024], ["episodes", Object.keys(baked.episodes).length]]);
}

// ============================================================================================================================================
sec("3. RB1 (a hard row), RB2 (a hard row), RB3, RB4, RB6: THE PAINTER'S BYTES, THE GLOW AND THE NEURAL SWITCH");
const PAINT_EDITS = [
    ["//   paintFly(pose, cam, width, height, { bg, omit, exact, depth, tint, stats })   { width, height, data (RGBA bytes, opaque), mask (1 where a primitive was hit), part, parts, covered, hash, depth (null, or with `depth` the distance to the nearest opaque hit per pixel, Infinity for none), stats (null, or with `stats` { prims, rays, hits }: the primitives painted, the ray-primitive tests made over the screen boxes and the writes that landed) }",
     "//   paintFly(pose, cam, width, height, { bg, omit, exact, depth })   { width, height, data (RGBA bytes, opaque), mask (1 where a primitive was hit), part, parts, covered, hash, depth (null, or with `depth` the distance to the nearest opaque hit per pixel, Infinity for none) }"],
    ["export function paintFly(pose, cam = DEFAULT_CAM, width = 160, height = 160, { bg = BG, omit = null, exact = false, depth = false, tint = null, stats = false } = {}) {",
     "export function paintFly(pose, cam = DEFAULT_CAM, width = 160, height = 160, { bg = BG, omit = null, exact = false, depth = false } = {}) {"],
    ["    const base = omit ? primitivesOf(pose).filter((q) => !omit.some((o) => q.part.startsWith(o))) : primitivesOf(pose);\n    // ROUND R (docs/fly-avatar-r.md, RB1): `tint` is { \"<part name>\": [r, g, b, amount] }, the part's own colour moved `amount` (0 to 1) of the way to (r, g, b) before it is lit. With no tint the bytes are the old bytes.\n    const prims = tint ? base.map((q) => { const t = Object.hasOwn(tint, q.part) ? tint[q.part] : null; return t ? { ...q, color: [q.color[0] + (t[0] - q.color[0]) * t[3], q.color[1] + (t[1] - q.color[1]) * t[3], q.color[2] + (t[2] - q.color[2]) * t[3]] } : q; }) : base;\n    let nRays = 0, nHits = 0;   // ROUND R (RD1): the work done, which does not depend on the host the way a clock does",
     "    const prims = omit ? primitivesOf(pose).filter((q) => !omit.some((o) => q.part.startsWith(o))) : primitivesOf(pose);"],
    ["            const [x0, y0, x1, y1] = boxFor(q.c, R); nRays += (x1 - x0 + 1) * (y1 - y0 + 1);",
     "            const [x0, y0, x1, y1] = boxFor(q.c, R);"],
    ["                zb[idx] = t; rgb[di] = c[0]; rgb[di + 1] = c[1]; rgb[di + 2] = c[2]; mask[idx] = 1; part[idx] = pq; nHits++;",
     "                zb[idx] = t; rgb[di] = c[0]; rgb[di + 1] = c[1]; rgb[di + 2] = c[2]; mask[idx] = 1; part[idx] = pq;"],
    ["            const [x0, y0, x1, y1] = boxFor(mid, R); nRays += (x1 - x0 + 1) * (y1 - y0 + 1);",
     "            const [x0, y0, x1, y1] = boxFor(mid, R);"],
    ["                zb[idx] = t; rgb[di] = col[0]; rgb[di + 1] = col[1]; rgb[di + 2] = col[2]; mask[idx] = 1; part[idx] = pq; nHits++;",
     "                zb[idx] = t; rgb[di] = col[0]; rgb[di + 1] = col[1]; rgb[di + 2] = col[2]; mask[idx] = 1; part[idx] = pq;"],
    ["        const [x0, y0, x1, y1] = boxFor(q.c, Math.max(Lu, Lv)); nRays += (x1 - x0 + 1) * (y1 - y0 + 1);\n        const on = (q.c[0] - ox) * q.n[0] + (q.c[1] - oy) * q.n[1] + (q.c[2] - oz) * q.n[2];",
     "        const [x0, y0, x1, y1] = boxFor(q.c, Math.max(Lu, Lv)), on = (q.c[0] - ox) * q.n[0] + (q.c[1] - oy) * q.n[1] + (q.c[2] - oz) * q.n[2];"],
    ["            rgb[di] = rgb[di] * ia + cr; rgb[di + 1] = rgb[di + 1] * ia + cg; rgb[di + 2] = rgb[di + 2] * ia + cb; mask[idx] = 1; part[idx] = pq; nHits++;",
     "            rgb[di] = rgb[di] * ia + cr; rgb[di + 1] = rgb[di + 1] * ia + cg; rgb[di + 2] = rgb[di + 2] * ia + cb; mask[idx] = 1; part[idx] = pq;"],
    ["    return { width: w, height: h, data, mask, part, parts, covered, hash: hashBytes(data), depth: depth ? Float64Array.from(zb.subarray(0, n)) : null, stats: stats ? { prims: prims.length, rays: nRays, hits: nHits } : null };",
     "    return { width: w, height: h, data, mask, part, parts, covered, hash: hashBytes(data), depth: depth ? Float64Array.from(zb.subarray(0, n)) : null };"],
];

const paintSrc = readF("render/flyPaint.mjs");
let oldSrc = paintSrc; for (const [n, o] of PAINT_EDITS) { if (oldSrc.split(n).length !== 2) oldSrc = null; else oldSrc = oldSrc.replace(n, () => o); if (oldSrc === null) break; }
const OLD = oldSrc ? await import("data:text/javascript;base64," + Buffer.from(oldSrc.replace('from "./flyBody.mjs"', `from "${pathToFileURL(path.join(ENG, "render/flyBody.mjs")).href}"`)).toString("base64")) : null;
{
    ok("!! RB1 (a hard row): the ten edits Round R made to render/flyPaint.mjs, undone, give back the file Round Q ended with (md5 073ace4994465e74236835871972635c): the only edits are the tint and stats options", oldSrc !== null && crypto.createHash("md5").update(oldSrc).digest("hex") === "073ace4994465e74236835871972635c", oldSrc === null ? "an edit's text is not in the file once" : "");
    const cams = [FP.DEFAULT_CAM, FP.TOP_CAM, FP.SIDE_CAM];
    let seed = 12345; const rnd = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296;
    for (let i = 0; i < 12; i++) cams.push({ az: rnd() * 6.28, el: -0.9 + rnd() * 2.3, dist: 5 + rnd() * 6, fov: 0.4 + rnd() * 0.5, target: [-0.35 + rnd() * 0.4 - 0.2, rnd() * 0.4 - 0.2, -0.1 + rnd() * 0.3 - 0.15] });
    let same = 0, total = 0, diffs = [];
    for (const s of FB.STATES) for (const c of cams) for (const [w, h] of [[96, 96], [64, 80]]) {
        const pose = FB.poseAt(s, 0.37), a = FP.paintFly(pose, c, w, h), b = OLD.paintFly(pose, c, w, h); total++;
        if (a.hash === b.hash && a.covered === b.covered && Buffer.compare(Buffer.from(a.data.buffer), Buffer.from(b.data.buffer)) === 0 && Buffer.compare(Buffer.from(a.part), Buffer.from(b.part)) === 0) same++; else diffs.push(`${s}`);
    }
    ok("!! RB1: with no tint the painter is the old painter: nine states by fifteen cameras (three fixed, twelve drawn) at two sizes give the same bytes, part plane and coverage as the Round Q painter rebuilt from it", same === total, `${same} of ${total} pictures`);
    const pose = FB.poseAt("walk", 0.4), plain = FP.paintFly(pose, FP.DEFAULT_CAM, 128, 128), none = FP.paintFly(pose, FP.DEFAULT_CAM, 128, 128, { tint: {} }), zero = FP.paintFly(pose, FP.DEFAULT_CAM, 128, 128, { tint: { "eye:L": [0.3, 0.9, 1, 0], thorax: [0, 0, 0, 0] } }), withStats = FP.paintFly(pose, FP.DEFAULT_CAM, 128, 128, { stats: true });
    ok("!! RB1: an empty tint, a tint whose amounts are all 0 and the stats option each leave the bytes alone", plain.hash === none.hash && plain.hash === zero.hash && plain.hash === withStats.hash && plain.stats === null && withStats.stats && withStats.stats.prims > 0);
}
// RB2: the rule, re-derived
const BUNDLE = JSON.parse(onDisk);
{
    const types = TOPO.NEURON_TYPES, sides = TOPO.NEURON_SIDES, optic = (side) => types.map((t, i) => ((t === "LC4" || t === "LPLC2") && sides[i] === side ? i : -1)).filter((i) => i >= 0);
    ok("!! RB2 (a hard row): the glow's three groups are what the topology says: the left eye is the left-side LC4 and LPLC2 cells (20), the right eye the right-side ones (20), the thorax the two Giant Fibers (brain/gfVisualTopology.mjs GF)", eq(FG.GROUPS.eyeL, optic("L")) && eq(FG.GROUPS.eyeR, optic("R")) && eq(FG.GROUPS.thorax, TOPO.GF) && FG.GROUPS.eyeL.length === 20 && FG.GROUPS.eyeR.length === 20 && FG.GROUPS.thorax.length === 2 && FG.UNITS === types.length,
        `${optic("L").length} + ${optic("R").length} + ${TOPO.GF.length} of ${types.length}`);
    let worst = 0, ticks = 0, rngOk = true;
    const own = {};
    for (const k of ["GF/1", "GF/2", "GF/3", "GF/4"]) {
        const u = BUNDLE.episodes[k].units, g = FG.glowOf(u);
        for (const [key, idx] of Object.entries(FG.GROUPS)) {
            // written another way: the group's mean per tick, then its largest over the episode, then the square root of the ratio
            const means = []; for (let t = 0; t < u.length; t++) { let s = 0; for (let j = 0; j < idx.length; j++) s += u[t][idx[j]]; means.push(s / idx.length); }
            const top = means.reduce((a, b) => (b > a ? b : a), 0);
            for (let t = 0; t < u.length; t++) { const want = top > 0 ? Math.sqrt(means[t] / top) : 0; worst = Math.max(worst, Math.abs(want - g[key][t])); ticks++; if (!(g[key][t] >= 0 && g[key][t] <= 1)) rngOk = false; }
            own[`${k} ${key}`] = { top, max: Math.max(...g[key]) };
        }
    }
    ok("!! RB2: for the four GF episodes every tick's three glow numbers equal an independent computation (group mean, over its episode's largest, square-rooted) to 1e-12, and all lie in 0 to 1", worst <= 1e-12 && rngOk && ticks > 1000, `${ticks} numbers, worst difference ${worst.toExponential(1)}`);
    ok("RB2: each group's glow reaches 1 at its own largest tick (the normalisation is the episode's largest) wherever the group was active at all", Object.values(own).every((v) => (v.top > 0 ? near(v.max, 1, 1e-12) : v.max === 0)));
    ok("RB2: glowOf is null for no activities and for an empty list, and tintOf names exactly the parts eye:L, eye:R and thorax with the glow colour and 0.65 times the glow", FG.glowOf(null) === null && FG.glowOf([]) === null && (() => { const g = FG.glowOf(BUNDLE.episodes["GF/1"].units), t = FG.tintOf(g, 5); return eq(Object.keys(t).sort(), ["eye:L", "eye:R", "thorax"]) && t["eye:L"].slice(0, 3).join() === FG.GLOW_COLOUR.join() && near(t["eye:L"][3], 0.65 * g.eyeL[5], 1e-15) && near(t["eye:R"][3], 0.65 * g.eyeR[5], 1e-15) && near(t.thorax[3], 0.65 * g.thorax[5], 1e-15); })());
    ok("RB2: the rule's lines are the module's own and the page's glow text carries them (ASCII, from the table)", FG.RULE_LINES.every((l) => /^[\x20-\x7e]*$/.test(l)) && FT.glowLines().some((l) => l === FG.RULE_LINES[2]) && /not anatomy/.test(FG.RULE_LINES[0]));
}
// RB3: what the glow lights
{
    const rest = FB.poseAt("rest", 0.5), cam = { az: 0, el: 0.3, dist: 7.6, fov: 0.55, target: [-0.35, 0, -0.1] }, G = FG.GLOW_COLOUR.map((x) => x * 255);
    const eyes = (omitEye, tint) => FP.paintFly(rest, cam, 160, 160, { omit: ["wing", omitEye], tint });
    const baseL = eyes("eye:R", null), litL = eyes("eye:R", { "eye:L": [...FG.GLOW_COLOUR, 1] }), halfL = eyes("eye:R", { "eye:L": [...FG.GLOW_COLOUR, 0.65] });
    const baseR = eyes("eye:L", null), litR = eyes("eye:L", { "eye:R": [...FG.GLOW_COLOUR, 1] });
    const idOf = (r, name) => r.parts.indexOf(name) + 1;
    const stat = (base, lit) => {
        const e = idOf(base, "eye"); let eyePx = 0, nearer = 0, totalNearer = 0, notFarther = 0, otherChanged = 0, partChanged = 0; const shift = [0, 0, 0];
        for (let i = 0; i < base.part.length; i++) {
            if (base.part[i] !== lit.part[i]) partChanged++;
            if (base.part[i] === e && e > 0) {
                eyePx++; let n = 0, nf = 0, tb = 0, tl = 0;
                for (let c = 0; c < 3; c++) { const b = base.data[i * 4 + c], l = lit.data[i * 4 + c], dB = Math.abs(b - G[c]), dL = Math.abs(l - G[c]); if (dL < dB) n++; if (dL <= dB) nf++; tb += dB; tl += dL; shift[c] += l - b; }
                if (n === 3) nearer++; if (nf === 3) notFarther++; if (tl < tb) totalNearer++;
            } else for (let c = 0; c < 4; c++) if (base.data[i * 4 + c] !== lit.data[i * 4 + c]) { otherChanged++; break; }
        }
        return { eyePx, nearer, totalNearer, notFarther, otherChanged, partChanged, shift: shift.map((s) => s / Math.max(1, eyePx)) };
    };
    const SL = stat(baseL, litL), SR = stat(baseR, litR);
    ok("RB3 AS REGISTERED (every pixel of an eye strictly nearer the UNSHADED glow colour in all three channels) does NOT hold: the glow colour is moved toward BEFORE the pixel is shaded, so a dark (shaded) pixel can end farther from the bright colour in one channel (44 of the left eye's 230 pixels, 77 of the right's 230; none of them near the clamp)", SL.eyePx > 100 && SL.nearer === 186 && SL.nearer < SL.eyePx && SR.nearer === 153 && SR.nearer < SR.eyePx, `left ${SL.nearer} of ${SL.eyePx}, right ${SR.nearer} of ${SR.eyePx}`);
    ok("RB3 (read as the corrected form): a glow of 1 moves EVERY pixel of each eye nearer the glow colour in total (the three channels' distances summed), and the glow of 1 is nearer than the glow of 0.65 which is nearer than none", SL.totalNearer === SL.eyePx && SR.totalNearer === SR.eyePx && SL.eyePx > 100 && (() => { const e = idOf(baseL, "eye"); let d0 = 0, d65 = 0, d1 = 0; for (let i = 0; i < baseL.part.length; i++) if (baseL.part[i] === e) for (let c = 0; c < 3; c++) { d0 += Math.abs(baseL.data[i * 4 + c] - G[c]); d65 += Math.abs(halfL.data[i * 4 + c] - G[c]); d1 += Math.abs(litL.data[i * 4 + c] - G[c]); } return d1 < d65 && d65 < d0; })(), `${SL.totalNearer} of ${SL.eyePx} left, ${SR.totalNearer} of ${SR.eyePx} right`);
    ok("RB3: the amount is the glow: at every eye pixel and channel that no picture clamps at 0 or 255, the picture at a glow of 0.65 is the picture at 0 plus 0.65 of the way to the picture at 1, to one level (shading is linear in the colour); the clamped ones are counted", (() => { const e = idOf(baseL, "eye"); let worst = 0, clamped = 0, n = 0; for (let i = 0; i < baseL.part.length; i++) if (baseL.part[i] === e) for (let c = 0; c < 3; c++) { const b0 = baseL.data[i * 4 + c], l1 = litL.data[i * 4 + c], h = halfL.data[i * 4 + c]; n++; if ([b0, l1, h].some((v) => v === 0 || v === 255)) { clamped++; continue; } worst = Math.max(worst, Math.abs(h - (b0 + 0.65 * (l1 - b0)))); } return worst <= 1.001 && clamped < n / 5 && n - clamped > 400; })());
    ok("RB3: lighting an eye changes no pixel of any other part and not the part plane", SL.otherChanged === 0 && SL.partChanged === 0 && SR.otherChanged === 0 && SR.partChanged === 0, `${SL.otherChanged} + ${SR.otherChanged} other pixels, ${SL.partChanged} + ${SR.partChanged} plane pixels`);
    ok("RB3: a glow of 0.65 on the eye moves it less than a glow of 1 (the amount is the glow: the picture is not a switch)", (() => { let a = 0, b = 0; const e = idOf(baseL, "eye"); for (let i = 0; i < baseL.part.length; i++) if (baseL.part[i] === e) for (let c = 0; c < 3; c++) { a += Math.abs(halfL.data[i * 4 + c] - baseL.data[i * 4 + c]); b += Math.abs(litL.data[i * 4 + c] - baseL.data[i * 4 + c]); } return a > 0 && a < b; })());
    // the mirror clause: GEOMETRY, then the literal count printed
    const w = 160; let maskDiff = 0, lit = 0, literal = 0, eyeL = idOf(litL, "eye"), eyeR = idOf(litR, "eye");
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
        const a = y * w + x, m = y * w + (w - 1 - x), la = litL.part[a] === eyeL && eyeL > 0, rb = litR.part[m] === eyeR && eyeR > 0;
        if (la !== rb) maskDiff++; if (la) lit++;
        for (let c = 0; c < 4; c++) if (litL.data[a * 4 + c] !== litR.data[m * 4 + c]) { literal++; break; }
    }
    ok("RB3: the mirror clause READ AS GEOMETRY: lighting the right eye lights the mirror image of the pixels lighting the left lights (the pose at rest, a camera on the body's plane of symmetry)", maskDiff === 0 && lit > 100, `${lit} pixels, ${maskDiff} differ`);
    ok("RB3: the mirror clause AS REGISTERED (the two pictures byte for byte mirror images) does NOT hold, because the painter's light has a sideways part (0.35 of y) and so shades a left eye and a right eye differently; the same signs of colour shift hold", literal > 0 && SL.shift.every((s, c) => Math.sign(s) === Math.sign(SR.shift[c])), `${literal} pixels differ as bytes; mean shift left ${SL.shift.map(r3).join("/")} right ${SR.shift.map(r3).join("/")}`);
    REPORT.table("RB3: the left eye lit to 1: mean change of its pixels (0 to 255 per channel)", ["pixels", "red", "green", "blue"], [[SL.eyePx, r3(SL.shift[0]), r3(SL.shift[1]), r3(SL.shift[2])]]);
}
// RB4: does the circuit's activity follow the mover?
{
    const rows = [];
    for (const k of ["GF/1", "GF/2", "GF/3", "GF/4"]) {
        const e = BUNDLE.episodes[k], g = FG.glowOf(e.units), f = FA.trainedEpisode(BUNDLE, k).frames, eye = g.eyeL.map((v, t) => (v + g.eyeR[t]) / 2);
        let sm = 0, nm = 0, sn = 0, nn = 0; f.forEach((fr, t) => { if (fr.mover) { sm += eye[t]; nm++; } else { sn += eye[t]; nn++; } });
        rows.push({ k, nm, nn, withMover: nm ? sm / nm : null, without: nn ? sn / nn : null, spanL: Math.max(...g.eyeL) - Math.min(...g.eyeL), spanThorax: Math.max(...g.thorax) - Math.min(...g.thorax) });
    }
    const both = rows.filter((r) => r.nm > 0 && r.nn > 0);
    const lower = both.filter((r) => r.withMover <= r.without).map((r) => r.k);
    ok("RB4 AS REGISTERED (in every GF episode with ticks of both kinds the mean eye glow is higher with a mover in the sky) does NOT hold: it is lower with a mover in GF/1 and GF/2 and higher in GF/3 and GF/4, so the circuit's eye activity, as this mapping draws it, does not follow the mover's presence", both.length === 4 && lower.join() === "GF/1,GF/2", both.map((r) => `${r.k} ${r3(r.withMover)} with vs ${r3(r.without)} without`).join(", "));
    ok("RB4: and the left eye's glow spans at least 0.2 over each GF episode (it is not a constant)", rows.every((r) => r.spanL >= 0.2), rows.map((r) => `${r.k} ${r3(r.spanL)}`).join(", "));
    REPORT.table("RB4: the eye glow with and without a mover, and each glow's span, over the four GF episodes", ["seed", "ticks with a mover", "ticks without", "mean eye glow with", "mean eye glow without", "left eye span", "thorax span", "which"], rows.map((r) => [+r.k.split("/")[1], r.nm, r.nn, r3(r.withMover ?? 0), r3(r.without ?? 0), r3(r.spanL), r3(r.spanThorax), r.k]));
}
// RB6: the neural switch, in the drive
{
    const D = (o) => FD.createDrive(o), msg = (mn9) => ({ type: "swek:neural", mn9 });
    const d = D({ neural: true });
    ok("RB6: with the switch on, mn9 of 0.8 shows feed AT ONCE (inside 300 ms), from source neural, and holds it for 1000 ms after the message", d.message(msg(0.8), 1000) === true && (() => { const a = d.stateAt(1000), b = d.stateAt(1999), c = d.stateAt(2001); return a.state === "feed" && a.source === "neural" && b.state === "feed" && c.source === "idle" && c.state !== "feed"; })());
    const d2 = D({ neural: true }); d2.message(msg(0.8), 1000);
    ok("RB6: a number under 0.5 is read and does nothing (it does not end a feed already held, and starts none)", d2.message(msg(0.3), 1500) === true && d2.stateAt(1600).state === "feed" && D({ neural: true }).message(msg(0.49), 1) === true && (() => { const x = D({ neural: true }); x.message(msg(0.49), 1000); return x.stateAt(1100).state !== "feed"; })());
    ok("RB6: a second message at or over 0.5 extends the hold to a second after it", (() => { const x = D({ neural: true }); x.message(msg(0.5), 1000); x.message(msg(0.9), 1800); return x.stateAt(2700).state === "feed" && x.stateAt(2801).state !== "feed"; })());
    ok("RB6: malformed messages are ignored and return false: a string, NaN, Infinity, over 1, under 0, a missing number, null", [{ type: "swek:neural", mn9: "0.8" }, msg(NaN), msg(Infinity), msg(1.5), msg(-0.1), { type: "swek:neural" }, null, "swek:neural", { type: "swek:neural", mn9: null }].every((m) => { const x = D({ neural: true }); return x.message(m, 1000) === false && x.stateAt(1100).state !== "feed"; }));
    ok("RB6: without the switch (the default, and the empty option) the message is ignored: false, no feed", [D(), D({}), D({ neural: false }), FD.createDrive()].every((x) => x.message(msg(0.9), 1000) === false && x.stateAt(1100).state !== "feed"));
    ok("RB6: priority: an error beats the neural feed, talking beats it, a move beats it, and it beats a replay and the idle groom", (() => {
        const mk = () => { const x = D({ neural: true }); x.message(msg(0.9), 1000); return x; };
        const e = mk(); e.message({ type: "swek:move", move: "error" }, 1100);
        const tk = mk(); tk.message({ type: "swek:talking", on: true }, 1100);
        const mv = mk(); mv.message({ type: "swek:move", move: "nod" }, 1100);
        const rp = D({ neural: true }); rp.startReplay({ entries: [{ state: "walk", gait: 1 }, { state: "walk", gait: 1 }, { state: "walk", gait: 1 }] }, 900); const before = rp.stateAt(1000).source; rp.message(msg(0.9), 1000);
        return e.stateAt(1200).state === "takeoff" && tk.stateAt(1200).state === "sing" && mv.stateAt(1200).source === "move" && before === "replay" && rp.stateAt(1100).source === "neural" && rp.stateAt(2100).source !== "replay";
    })());
    ok("RB6: the drive does not ask for a replay while a neural feed is held, and asks again after the usual idleness once it has ended", (() => { const x = D({ neural: true }); x.message(msg(0.9), 25000); return !x.wantReplay(25500) && !x.wantReplay(27000) && x.stateAt(26001).source === "idle" && !x.wantReplay(26000 + FD.IDLE_REPLAY_MS - 1) && x.wantReplay(26000 + FD.IDLE_REPLAY_MS); })());
    ok("RB6: the page's words say what it does and that nothing sends it yet", FT.mappingLines().some((l) => /\?neural=1/.test(l) && /swek:neural/.test(l) && /NOTHING SENDS IT YET/.test(l) && l.includes(String(FD.NEURAL_MN9)) && l.includes(String(FD.NEURAL_HOLD_MS))));
}

// ============================================================================================================================================
sec("4. RC1 (a hard row), RC2, RC3, RC4: THE FLY IN A WORLD");
const PR = FB.primitivesOf(FB.poseAt("walk", 0.3)), kinds = ["ell", "cap", "plate"];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const maxDiff = (a, b) => { let w = 0; const go = (x, y) => { if (typeof x === "number") w = Math.max(w, Math.abs(x - y)); else if (Array.isArray(x)) x.forEach((e, i) => go(e, y[i])); }; go(a, b); return w; };
const FIELDS = ["c", "a", "p0", "p1", "r", "u", "v", "n"];
const compare = (A, B) => { let w = 0; A.forEach((q, i) => { for (const f of FIELDS) if (q[f] !== undefined) w = Math.max(w, maxDiff(q[f], B[i][f])); }); return w; };
{
    const idn = FL.placePrimitives(PR, FL.DEFAULT_PLACEMENT);
    ok("!! RC1 (a hard row): the identity placement returns the primitives of flyBody.primitivesOf to 1e-12 (every kind, every field, colour, shine, alpha and part untouched)", compare(idn, PR) <= 1e-12 && idn.every((q, i) => q.part === PR[i].part && q.kind === PR[i].kind && eq(q.color, PR[i].color) && q.shine === PR[i].shine && q.alpha === PR[i].alpha) && kinds.every((k) => PR.some((q) => q.kind === k)), `${PR.length} primitives, worst ${compare(idn, PR).toExponential(1)}`);
    const pos = [1.5, -0.7, 0.4], moved = FL.placePrimitives(PR, { pos, yaw: 0, scale: 1, up: "z" });
    ok("!! RC1: a translation moves every centre, capsule end and plate centre by exactly pos, and leaves axis vectors, normals and radii alone", PR.every((q, i) => { const m = moved[i]; return (q.c ? maxDiff(sub3(m.c, q.c), pos) <= 1e-12 : true) && (q.p0 ? maxDiff(sub3(m.p0, q.p0), pos) <= 1e-12 && maxDiff(sub3(m.p1, q.p1), pos) <= 1e-12 && m.r === q.r : true) && (q.a ? maxDiff(m.a, q.a) === 0 : true) && (q.n ? maxDiff(m.n, q.n) === 0 && maxDiff(m.u, q.u) === 0 : true); }));
    const turned = FL.placePrimitives(PR, { pos: [0, 0, 0], yaw: 0.9, scale: 1, up: "z" }), forward = (p) => { const h = p.find((q) => q.part === "head"), ab = p.find((q) => q.part === "abdomen:0"); return sub3(h.c, ab.c); };
    ok("!! RC1: a yaw turns the body about the vertical: forward goes from +x to (cos yaw, sin yaw) in the ground plane, heights are kept, and lengths are kept", (() => { const f0 = forward(PR), f1 = forward(turned), ang = Math.atan2(f1[1], f1[0]) - Math.atan2(f0[1], f0[0]); return near(ang, 0.9, 1e-12) && near(f1[2], f0[2], 1e-12) && near(Math.hypot(...f1), Math.hypot(...f0), 1e-12); })());
    const big = FL.placePrimitives(PR, { pos: [0, 0, 0], yaw: 0, scale: 2.5, up: "z" });
    ok("!! RC1: a scale multiplies positions, axis vectors, capsule radii and plate half-axes by it and leaves unit normals unit", PR.every((q, i) => (q.c ? maxDiff(big[i].c, q.c.map((x) => x * 2.5)) <= 1e-12 : true) && (q.a ? maxDiff(big[i].a, q.a.map((v) => v.map((x) => x * 2.5))) <= 1e-12 : true) && (q.r ? near(big[i].r, q.r * 2.5, 1e-15) : true) && (q.n ? near(Math.hypot(...big[i].n), 1, 1e-12) : true)));
    // the body's OWN turn and offset are an independent oracle for a z-up placement at scale 1 (rotZ outermost, the offset added after)
    const p0 = { ...FB.poseAt("walk", 0.3), bodyX: 0, bodyY: 0, bodyZ: 0, bodyYaw: 0 };
    const placed = FL.placePrimitives(FB.primitivesOf(p0), { pos: [1.5, -0.7, 0.4], yaw: 0.9, scale: 1, up: "z" }), oracle = FB.primitivesOf({ ...p0, bodyX: 1.5, bodyY: -0.7, bodyZ: 0.4, bodyYaw: 0.9 });
    ok("RC1: against the body's own bodyYaw and bodyX/Y/Z (an independent route to the same placement) the placed primitives agree to 1e-12", compare(placed, oracle) <= 1e-12, `worst ${compare(placed, oracle).toExponential(1)}`);
    ok("RC1: a placement that is not one is refused by name: a missing yaw, a zero or negative scale, an up that is neither z nor y, a short pos", [{ pos: [0, 0, 0], yaw: NaN, scale: 1, up: "z" }, { pos: [0, 0, 0], yaw: 0, scale: 0, up: "z" }, { pos: [0, 0, 0], yaw: 0, scale: -1, up: "z" }, { pos: [0, 0, 0], yaw: 0, scale: 1, up: "x" }, { pos: [0, 0], yaw: 0, scale: 1, up: "z" }, null].every((pl) => { try { FL.placePrimitives(PR, pl); return false; } catch (e) { return /flyPlace/.test(String(e.message)); } }));
}
{
    // RC2 against the environment: all twenty episodes the page can play
    const all = [...FA.EPISODES.map((e) => ({ key: `${e.kind}/${e.seed}`, ep: null, e })), ...rec.runs.map((r) => ({ key: r.key, ep: r.ep }))];
    for (const a of all) if (!a.ep) a.ep = await FA.recordEpisode(a.e.kind, a.e.seed);
    const rest = FB.primitivesOf(FB.restPose()), fwd = (p) => { const h = p.find((q) => q.part === "head"), ab = p.find((q) => q.part === "abdomen:0"); const d = sub3(h.c, ab.c), n = Math.hypot(...d); return d.map((x) => x / n); };
    let moves = 0, worstDot = 1, worstAxis = 0, still = 0;
    for (const a of all) {
        const F = a.ep.frames;
        for (let k = 1; k < F.length; k++) {
            const dx = F[k].x - F[k - 1].x, dz = F[k].z - F[k - 1].z, len = Math.hypot(dx, dz);
            if (len < 1e-9) { still++; continue; }
            const pl = FL.placementOfFrame(F[k], { up: "y", scale: 0.05 }), f = fwd(FL.placePrimitives(rest, pl));
            moves++; worstDot = Math.min(worstDot, f[0] * dx / len + f[1] * 0 + f[2] * dz / len); worstAxis = Math.max(worstAxis, Math.abs(f[0] - Math.cos(F[k].heading)), Math.abs(f[1]), Math.abs(f[2] - Math.sin(F[k].heading)));
        }
    }
    ok("RC2: over every tick where the environment moved the fly, in all twenty episodes the page can play (twelve hand-written, eight trained), the placed body (y up, 0.05 scale) faces (cos h, 0, sin h) and its dot with the way the fly really moved is at least 0.999", moves > 500 && worstDot >= 0.999 && worstAxis <= 1e-9, `${all.length} episodes, ${moves} moves (${still} ticks still), worst dot ${worstDot.toFixed(12)}, worst axis error ${worstAxis.toExponential(1)}`);
    ok("RC2: and the position is the fly's place: pos is (x, 0, z) in a y-up world and (x, z, 0) in a z-up one, the yaw is minus the heading in the first and the heading in the second", (() => { const f = { x: 3, z: -2, heading: 0.7 }, a = FL.placementOfFrame(f, { up: "y" }), b = FL.placementOfFrame(f, { up: "z" }); return eq(a.pos, [3, 0, -2]) && a.yaw === -0.7 && eq(b.pos, [3, -2, 0]) && b.yaw === 0.7 && a.scale === 1 && FL.headingToYaw(0.7, "y") === -0.7 && FL.headingToYaw(0.7, "z") === 0.7; })());
    REPORT.table("RC2: the placed body against the environment's moves", ["episodes", "moves", "worst dot", "worst axis error"], [[all.length, moves, worstDot, worstAxis]]);
}
{
    const M = (m) => m, det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const orth = (m) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let s = 0; for (let k = 0; k < 3; k++) s += m[k][i] * m[k][j]; if (Math.abs(s - (i === j ? 1 : 0)) > 1e-12) return false; } return true; };
    ok("RC3: both up maps are rotations: orthonormal, determinant +1 to 1e-12 (so a mirror image stays a mirror image)", orth(FL.UP.z) && orth(FL.UP.y) && near(det(M(FL.UP.z)), 1, 1e-12) && near(det(M(FL.UP.y)), 1, 1e-12) && eq(FL.UP.y, [[1, 0, 0], [0, 0, 1], [0, -1, 0]]));
    const pl = { pos: [0.4, 1.1, -0.6], yaw: 0.8, scale: 1.7, up: "z" }, z = FL.placePrimitives(PR, pl), y = FL.placePrimitives(PR, { ...pl, pos: FL.UP.y.map((r) => r[0] * pl.pos[0] + r[1] * pl.pos[1] + r[2] * pl.pos[2]), up: "y" });
    ok("RC3: the y-up output is the z-up output turned by the y map, to 1e-12, for every primitive (positions, axes, normals; radii unchanged)", (() => { let w = 0; z.forEach((q, i) => { for (const f of ["c", "p0", "p1", "u", "v", "n"]) if (q[f]) w = Math.max(w, maxDiff(y[i][f], FL.UP.y.map((r) => r[0] * q[f][0] + r[1] * q[f][1] + r[2] * q[f][2]))); if (q.a) q.a.forEach((v, j) => { w = Math.max(w, maxDiff(y[i].a[j], FL.UP.y.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]))); }); if (q.r !== undefined) w = Math.max(w, Math.abs(q.r - y[i].r)); }); return w <= 1e-12; })());
    // a mirrored pose stays mirrored: reflect the placed original in the placed body's plane of symmetry
    const pose = FB.poseAt("walk", 0.3), mir = FB.mirrorPose(pose), plY = { pos: [0.4, 0.2, -0.6], yaw: 0.8, scale: 1.7, up: "y" };
    const P1 = FL.placePrimitives(FB.primitivesOf(pose), plY), P2 = FL.placePrimitives(FB.primitivesOf(mir), plY), origin = plY.pos;
    const left = FL.placePrimitives([{ kind: "cap", part: "probe", p0: [0, 0, 0], p1: [0, 1, 0], r: 0.1, color: [1, 1, 1] }], plY)[0], nrm = sub3(left.p1, left.p0), nn = Math.hypot(...nrm), nv = nrm.map((x) => x / nn);
    const reflect = (p) => { const d = sub3(p, origin), s = d[0] * nv[0] + d[1] * nv[1] + d[2] * nv[2]; return [p[0] - 2 * s * nv[0], p[1] - 2 * s * nv[1], p[2] - 2 * s * nv[2]]; };
    const swapLR = (name) => name === "ocellus:1" ? "ocellus:2" : name === "ocellus:2" ? "ocellus:1" : name.replace(/:L/g, ":#").replace(/:R/g, ":L").replace(/:#/g, ":R");
    let worst = 0, pairs = 0;
    for (const q of P2) { const o = P1.find((r) => r.part === swapLR(q.part)); if (!o) continue; for (const f of ["c", "p0", "p1"]) if (q[f]) { worst = Math.max(worst, maxDiff(q[f], reflect(o[f]))); pairs++; } }
    ok("RC3: a mirrored pose placed in a y-up world is the placed original reflected in the placed body's plane of symmetry (left parts land where right parts were), to 1e-9", pairs > 20 && worst <= 1e-9, `${pairs} points, worst ${worst.toExponential(1)}`);
    // the camera adapter: the placed body from a world camera against the unplaced body from the equivalent body-frame camera; geometry (mask, part, depth), and the hash for a zero turn
    const base = { ...FB.poseAt("walk", 0.3), bodyX: 0, bodyY: 0, bodyZ: 0, bodyYaw: 0 };
    const rows = [];
    for (const [yaw, pos] of [[0, [1.5, -0.7, 0.4]], [0.9, [1.5, -0.7, 0.4]], [-2.2, [-0.6, 0.9, 0.1]]]) {
        const pl2 = { pos, yaw, scale: 1, up: "z" }, wc = { az: 0.4, el: 0.5, dist: 9, fov: 0.55, target: [pos[0] - 0.35, pos[1], pos[2] - 0.1] }, bc = FL.bodyCameraOf(wc, pl2);
        const A = FP.paintFly({ ...base, bodyX: pos[0], bodyY: pos[1], bodyZ: pos[2], bodyYaw: yaw }, wc, 128, 128, { depth: true }), B = FP.paintFly(base, bc, 128, 128, { depth: true });
        let md = 0, pd = 0, dd = 0; for (let i = 0; i < A.mask.length; i++) { if (A.mask[i] !== B.mask[i]) md++; if (A.part[i] !== B.part[i]) pd++; if (isFinite(A.depth[i]) && isFinite(B.depth[i])) dd = Math.max(dd, Math.abs(A.depth[i] - B.depth[i])); else if (isFinite(A.depth[i]) !== isFinite(B.depth[i])) md++; }
        rows.push({ yaw, md, pd, dd, hashSame: A.hash === B.hash, covered: A.covered });
    }
    ok("RC3: the camera adapter: for three placements (a translation, a turn, a turn and a move elsewhere) the picture of the placed body from the world camera and the unplaced body from bodyCameraOf agree in mask, part plane and depth (1e-9)", rows.every((r) => r.md === 0 && r.pd === 0 && r.dd <= 1e-9 && r.covered > 500), rows.map((r) => `yaw ${r.yaw}: ${r.md}+${r.pd} pixels, depth ${r.dd.toExponential(1)}`).join("; "));
    ok("RC3 AS REGISTERED (the same HASH for a turned body) does NOT hold, because the painter's light is fixed in the world and a turned body is lit from another side; with a zero turn it does", rows[0].hashSame && !rows[1].hashSame && !rows[2].hashSame, rows.map((r) => `yaw ${r.yaw}: ${r.hashSame ? "same hash" : "different hash"}`).join("; "));
    ok("RC3: the camera adapter composes with the y-up map: a world camera in a y-up world on a y-up placed body equals the z-up one on the same body (the same body-frame camera)", (() => { const plz = { pos: [0.5, 0.3, -0.2], yaw: 0.6, scale: 1.4, up: "z" }, ply = { pos: FL.UP.y.map((r) => r[0] * 0.5 + r[1] * 0.3 + r[2] * -0.2), yaw: 0.6, scale: 1.4, up: "y" }, wz = { az: 0.8, el: 0.4, dist: 9, fov: 0.55, target: [1, 2, 0.5] }, wy = { az: 0.8, el: 0.4, dist: 9, fov: 0.55, target: FL.UP.y.map((r) => r[0] * 1 + r[1] * 2 + r[2] * 0.5) }; const a = FL.bodyCameraOf(wz, plz), b = FL.bodyCameraOf({ ...wy, az: -0.8 }, ply); return maxDiff(a.target, b.target) <= 1e-12 && near(a.dist, b.dist, 1e-12) && near(a.el, b.el, 1e-12) && near(Math.cos(a.az), Math.cos(b.az), 1e-12) && near(Math.sin(a.az), Math.sin(b.az), 1e-12); })());
}
{
    const doc = readF("docs/fly-body-interface.md"), exp = Object.keys(FL).sort();
    const sectionOf = (h) => { const a = doc.indexOf(h); const b = doc.indexOf("\n## ", a + 1); return doc.slice(a, b < 0 ? doc.length : b); };
    const exportsSec = sectionOf("## Module exports"), fieldsSec = sectionOf("## Fields the interface relies on");
    const listed = [...exportsSec.matchAll(/^- `([A-Za-z_]+)`/gm)].map((m) => m[1]).sort();
    ok("RC4: every export of render/flyPlace.mjs is listed in docs/fly-body-interface.md and every name listed is an export", eq(listed, exp), `${listed.length} listed, ${exp.length} exported`);
    const names = [...new Set([...fieldsSec.matchAll(/`([A-Za-z0-9]+)`/g)].map((m) => m[1]))];
    const have = new Set([...PR.flatMap((q) => Object.keys(q)), "pos", "yaw", "scale", "up", "x", "z", "heading", ...FB.JOINTS, ...PR.flatMap((q) => [q.kind]), "ell", "cap", "plate", "scale"]);
    const unknown = names.filter((n) => !have.has(n));
    ok("RC4: every field name the interface document lists exists (a placement field, an escape-frame field, a primitive field, a primitive kind or a pose joint)", unknown.length === 0 && names.length >= 20, `${names.length} names${unknown.length ? ", unknown: " + unknown.join(", ") : ""}`);
    const used = new Set(); for (const q of PR) for (const f of Object.keys(q)) used.add(f);
    ok("RC4: and every field a primitive carries is listed (nothing a world would have to guess)", [...used].every((f) => names.includes(f)), [...used].filter((f) => !names.includes(f)).join(", "));
    ok("RC4: the document says what the fixed light does to a turned body and that the fly world of the other chats is not read", /light is fixed in the WORLD/.test(doc) && /not in the tree when this was written/.test(doc) && /^[\x00-\x7f]*$/.test(doc));
    ok("RC4: render/flyPlace.mjs and render/flyGlow.mjs import nothing and name no clock, random source, fetch or DOM (pure arithmetic)", ["render/flyPlace.mjs", "render/flyGlow.mjs"].every((f) => { const s = readF(f).replace(/\/\/.*$/gm, ""); return !/^import /m.test(s) && !/\b(Date|performance|fetch|document|window|Math\s*\.\s*random|setTimeout|process)\b/.test(s); }));
}

// ============================================================================================================================================
sec("5. RD1 (a hard row), RD2 and RD3: THE PAINTER'S WORK, AND HOW ITS COST IS READ");
{
    const STATS = {"rest":{"prims":35,"rays":84504,"hits":8515},"groom":{"prims":35,"rays":85390,"hits":8640},"walk":{"prims":35,"rays":84254,"hits":8406},"feed":{"prims":36,"rays":85553,"hits":8853},"freeze":{"prims":35,"rays":82290,"hits":8205},"sing":{"prims":35,"rays":88091,"hits":9837},"takeoff":{"prims":39,"rays":138628,"hits":14002},"flight":{"prims":39,"rays":136090,"hits":11367},"caught":{"prims":35,"rays":79015,"hits":6373}};   // read once from the painter at the register's commit plus this round's edits, then pinned
    const a = {}, b = {}; for (const s of FB.STATES) { a[s] = FP.paintFly(FB.poseAt(s, 0.5), FP.DEFAULT_CAM, 192, 192, { stats: true }); b[s] = FP.paintFly(FB.poseAt(s, 0.5), FP.DEFAULT_CAM, 192, 192, { stats: true }); }
    ok("!! RD1 (a hard row): the painter's work counts (primitives painted, ray-primitive tests over the screen boxes, writes that landed) are the same on two runs for each of the nine states at 192 x 192", FB.STATES.every((s) => eq(a[s].stats, b[s].stats) && a[s].stats.prims > 0 && a[s].stats.rays > a[s].stats.hits && a[s].stats.hits > 0 && a[s].hash === b[s].hash), FB.STATES.map((s) => `${s} ${a[s].stats.rays}`).join(", "));
    ok("!! RD1: and are the counts pinned for them (a change in the painter's work, with the bytes the same, is seen)", STATS !== null && FB.STATES.every((s) => eq(a[s].stats, STATS[s])), STATS === null ? "not pinned yet" : FB.STATES.filter((s) => !eq(a[s].stats, STATS[s])).join(", "));
    REPORT.table("RD1: the painter's work counts, nine states, 192 x 192, default camera, t = 0.5", ["state", "primitives", "ray tests", "hits"], FB.STATES.map((s, i) => [i, a[s].stats.prims, a[s].stats.rays, a[s].stats.hits]));
    // RD2 and RD3: the spread's arithmetic, driven with readings written here
    const fake = (worsts, refs) => { let k = 0; return () => { const w = worsts[k], rf = refs[k]; k++; return { worst: w, ref: rf, limit: 6, states: { a: { ratio: w / rf }, b: { ratio: (w * 0.8) / rf } } }; }; };
    const s1 = FC.spread(fake([3, 4, 6.5, 5, 7], [1, 1, 1, 1, 1]), 5);
    ok("RD2: the spread tool counts a run red when its worst state is over 6 ms (here 2 of 5) and reports each state's ratio to the reference as smallest, largest and largest over smallest", s1.red === 2 && s1.rows.length === 5 && near(s1.ratios.a.over, 7 / 3, 1e-12) && near(s1.ratios.b.over, 7 / 3, 1e-12) && near(s1.worstOver, 7 / 3, 1e-12));
    const windows = FC.windowedCost((() => { let n = 0; return () => { n++; }; })(), (() => { let calls = 0, t = 0; const per = [4, 4, 4, 4, 1, 1, 1, 1, 7, 7, 7, 7]; return () => { const c = calls++; if (c % 2 === 0) return t; t += per[(c - 1) / 2]; return t; }; })(), 3, 4);
    ok("RD2: a window is summarised by its median and a state's cost is the smallest window (noise only adds time): windows of 4, 1 and 7 ms per frame read 1 ms, not the 4 of a plain median", windows.medians.join() === "4,1,7" && windows.ms === 1, windows.medians.join("/"));
    ok("RD2: the reading's constants are the registered ones (nine windows of twenty frames, 6 ms, a 192 x 192 picture, a 64 x 64 reference) and readCost covers every state and a reference, once", FC.WINDOWS === 9 && FC.FRAMES === 20 && FC.LIMIT_MS === 6 && FC.SIZE === 192 && FC.REF_SIZE === 64 && (() => { let calls = 0; const clock = () => { calls++; return calls * 0.001; }; const r = FC.readCost({ FB, FP, now: clock }); return eq(Object.keys(r.states), [...FB.STATES]) && r.ref > 0 && r.limit === 6 && calls === 2 * 9 * 20 * (FB.STATES.length + 1); })());
    ok("RD3: the tool refuses an option it does not know, by name, before anything runs (exit 2)", (() => { const r = FC_RUN(["--nope"]); return r.status === 2 && /unknown option --nope/.test(r.out) && /nothing was run/.test(r.out); })() && (() => { const r = FC_RUN(["--runs", "0"]); return r.status === 2; })());
}

// ============================================================================================================================================
sec("6. RH: WHAT THE ROUND DID NOT TOUCH, AND THAT NOTHING OUTSIDE ENTERS");
{
    ok("RH2: render/flyBody.mjs is the file it was at the register (md5; fly-brain.html and ui/avatarSwitch.js are other chats' to change, so they are checked at the end of the round with git and not pinned here)", md5File("render/flyBody.mjs") === "e4c1d41df5f8f54b92bbdea1c4b5d530");
    const FILES = ["render/flyGlow.mjs", "render/flyPlace.mjs", "render/flyTrainedEpisodes.json", "docs/fly-body-interface.md", "docs/fly-avatar-r.md", "tools/ship/flyAvatarBake.mjs", "tools/ship/flyAvatarCost.mjs", "tools/ship/flyAvatarR-selfcheck.mjs", "tools/ship/flyAvatarRRun-selfcheck.mjs"];
    ok("RH2: this round's new files are ASCII", FILES.filter((f) => fs.existsSync(path.join(ENG, f))).every((f) => /^[\x00-\x7f]*$/.test(readF(f))), FILES.filter((f) => fs.existsSync(path.join(ENG, f)) && !/^[\x00-\x7f]*$/.test(readF(f))).join(", "));
    const imports = (f) => [...readF(f).matchAll(/^import [^;]*? from "([^"]+)"/gm)].map((m) => m[1]);
    ok("RH5: the new tools import only this tree's own modules, the parser and node's own (no package, no URL, no vendor)", ["tools/ship/flyAvatarBake.mjs", "tools/ship/flyAvatarCost.mjs"].every((f) => imports(f).every((i) => /^node:/.test(i) || /^\.\.?\//.test(i) && !/vendor/.test(i))));
    ok("RH5: the weights come only from the two committed result files, and neither command accepts --eyemap (Zhao et al.'s values stay outside the tree)", eq(FA.TRAINED.map((t) => t.file), ["brain/flyEscapeFreshRound.jsonl", "brain/flyEscapeVisionRound.jsonl"]) && fs.existsSync(path.join(ENG, "brain/flyEscapeFreshRound.jsonl")) && fs.existsSync(path.join(ENG, "brain/flyEscapeVisionRound.jsonl")) && !/eyemap/i.test(readF("tools/ship/flyAvatarBake.mjs").replace(/\/\/.*$/gm, "")) && !/eyemap/i.test(readF("tools/ship/flyAvatarCost.mjs").replace(/\/\/.*$/gm, "")) && FC_RUN(["--eyemap", "x"]).status === 2);
    const page = readF("fly-avatar.html");
    ok("RH5: the page's one new fetch is its own origin's baked file; the page imports six modules of this tree and nothing else", (page.match(/\bfetch\s*\(/g) || []).length === 1 && [...page.matchAll(/from\s+"([^"]+)"/g)].every((m) => /^\/(render|ui)\/fly[A-Za-z]+\.mjs$/.test(m[1])));
    ok("RH2: the new page code carries no non-ASCII character (the existing files' own non-ASCII, where any, is not this round's)", /^[\x00-\x7f]*$/.test(page));
}

// ============================================================================================================================================
sec("7. ROWS ADDED BY THE MUTATION SWEEP (each answers a mutation that survived the rows above; docs/fly-avatar-r.md section 7 lists them)");
const runNode = (args, tmo, until = null) => new Promise((res) => { const p = spawn(process.execPath, args, { cwd: ENG }); let out = "", seen = false; const grab = (d) => { out += d; if (until && !seen && until.test(out)) { seen = true; p.kill(); } }; p.stdout.on("data", grab); p.stderr.on("data", grab); const t = setTimeout(() => { p.kill(); res({ status: "timeout", out }); }, tmo); p.on("close", (code) => { clearTimeout(t); res({ status: seen ? "seen" : code, out }); }); });
// the slow ones start now and are read at the end of the section, side by side
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "flyR-")), importOf = (f) => { const t = path.join(tmpDir, f.replace(/[^a-z]/gi, "") + ".mjs"); fs.writeFileSync(t, `import ${JSON.stringify(pathToFileURL(path.join(ENG, f)).href)};\n`); return runNode([t], 15000); };
const procs = { bare: runNode(["tools/ship/flyAvatarBake.mjs"], 60000), check: runNode(["tools/ship/flyAvatarBake.mjs", "--check"], 60000), cost1: runNode(["tools/ship/flyAvatarCost.mjs", "--runs", "1"], 60000), costBare: runNode(["tools/ship/flyAvatarCost.mjs"], 60000, /^run {2}1: /m), impBake: importOf("tools/ship/flyAvatarBake.mjs"), impCost: importOf("tools/ship/flyAvatarCost.mjs") };
{
    // flyGlow
    ok("SW glow: the glow colour is the one the page shows (0.30, 0.95, 1.00), each channel is in 0 to 1, and the amount is 0.65", eq(FG.GLOW_COLOUR, [0.30, 0.95, 1.00]) && FG.GLOW_COLOUR.every((x) => x >= 0 && x <= 1) && FG.AMOUNT === 0.65);
    const u3 = BUNDLE.episodes["GF/3"].units, g3 = FG.glowOf(u3);
    const small = FG.glowOf(u3.map((u) => u.map((v) => v * 1e-4))), big = FG.glowOf(u3.map((u) => u.map((v) => v * 7)));
    ok("SW glow: the glow does not depend on the scale of the activities (units times 0.0001 or times 7 give the same three series to 1e-9): it is a ratio to the episode's own largest", Object.keys(FG.GROUPS).every((k) => g3[k].every((v, t) => near(v, small[k][t], 1e-9) && near(v, big[k][t], 1e-9))));
    const z = Array(42).fill(0), one = z.slice(); one[0] = 5;
    const gz = FG.glowOf([z, one]), gzero = FG.glowOf([z, z]);
    ok("SW glow: a group that is silent over the whole episode glows 0 (not 1 and not NaN), and a group's largest tick glows exactly 1 (a made-up pair of ticks: only cell 0, in the right eye, is ever active)", eq(gz.eyeR, [0, 1]) && eq(gz.eyeL, [0, 0]) && eq(gz.thorax, [0, 0]) && eq(gzero.eyeL, [0, 0]) && eq(gzero.eyeR, [0, 0]) && eq(gzero.thorax, [0, 0]));
    // flyActivity
    const kindsOk = ["FLY", "GF"].every((k) => FA.isTrained(k) === true) && ["reflex", "fleeAll", "freeze", "hide", "", "x", undefined, null].every((k) => FA.isTrained(k) === false);
    ok("SW activity: isTrained is true for FLY and GF and false for the four hand-written kinds and anything else", kindsOk);
    const safe = (f) => { try { return f(); } catch (e) { return "threw"; } };
    const why = (f) => { try { f(); return "no throw"; } catch (e) { return String(e && e.message); } };
    ok("SW activity: trainedEpisode throws its own named error (no baked episode KEY, not a TypeError) for no baked object, an empty one, an unknown key, the inherited names toString and __proto__, and no key", [() => FA.trainedEpisode(null, "GF/3"), () => FA.trainedEpisode(undefined, "GF/3"), () => FA.trainedEpisode({}, "GF/3"), () => FA.trainedEpisode({ episodes: null }, "GF/3"), () => FA.trainedEpisode(BUNDLE, "GF/99"), () => FA.trainedEpisode(BUNDLE, "toString"), () => FA.trainedEpisode(BUNDLE, "__proto__"), () => FA.trainedEpisode(BUNDLE, undefined)].every((f) => /^flyActivity\.trainedEpisode: no baked episode /.test(why(f))));
    const keys = Object.keys(BUNDLE.episodes);
    ok("SW activity: for each of the eight baked episodes trainedEpisode gives its kind, seed, ticks (one fewer than its frames), hash, trained flag and frames (one per baked mask, the cells where there are cells)", keys.length === 8 && keys.every((k) => { const e = BUNDLE.episodes[k], f = FA.trainedEpisode(BUNDLE, k); return f.kind === k.split("/")[0] && f.seed === Number(k.split("/")[1]) && f.ticks === e.masks.length - 1 && f.frames.length === e.masks.length && f.hash === e.hash && f.trained === true && f.frames.every((fr, t) => (e.units ? eq(fr.units, e.units[t]) : fr.units === null)); }));
    // flyAvatarBake: the summary the tool prints, built another way
    const sumWant = keys.map((k) => { const e = BUNDLE.episodes[k], tl = FA.timelineOf(FA.trainedEpisode(BUNDLE, k)); return `${k.padEnd(6)} ${String(e.ticks).padStart(3)} ticks  ${JSON.stringify(tl.counts)}  episode ${e.hash}  timeline ${tl.hash}${e.units ? "  (42 cells)" : ""}`; });
    ok("SW bake: the summary rows the tool prints are, character for character, built from the page's own decoder of the baked masks (counts, timeline hash), the episode hash and the cell flag", eq(BK.summary(BUNDLE), sumWant), `${sumWant.length} rows`);
    // ui/flyAvatarText.mjs: the new lines, built from the tables another way
    const gl = FT.glowLines(), tr = gl[0], ex = gl[1];
    ok("SW text: the first glow line names every trained fly and what it is (FLY and GF, from the table, joined by semicolons) and says they are read from the baked file, not the weights", FA.TRAINED.length === 2 && FA.TRAINED.every((t) => tr.includes(`${t.kind}: ${t.what}`)) && tr.includes("; ") && /read from render\/flyTrainedEpisodes\.json, not from the weights/.test(tr));
    ok("SW text: the second says that on seeds 1 to 3 most of them play EXACTLY what the hand-written reflex played, and names the two extras (FLY seed 4 and GF seed 4) as picked after looking; the lines after those two are the glow rule, line for line", /^on seeds 1 to 3 most of these play EXACTLY what the hand-written reflex played \(a trained fly here starts at the reflex\); FLY seed 4 and GF seed 4 were picked after looking, because they differ\.$/.test(ex) && eq(gl.slice(2), [...FG.RULE_LINES]) && gl.length === 2 + FG.RULE_LINES.length);
    ok("SW text: the first line of what this is NOT says a trained replay plays back a RECORDED episode and the glow draws recorded numbers", FT.NOT_LINES[0].includes("A trained replay plays back a RECORDED episode; the glow draws recorded numbers.") && /not driven by the Giant Fiber circuit, by a trained fly or by the live fly-brain page/.test(FT.NOT_LINES[0]));
    // flyPlace
    const bad = [null, {}, { x: 1, z: 2 }, { x: 1, heading: 0 }, { z: 1, heading: 0 }, { x: NaN, z: 0, heading: 0 }, { x: 0, z: NaN, heading: 0 }, { x: 0, z: 0, heading: NaN }, { x: Infinity, z: 0, heading: 0 }, { x: 0, z: 0, heading: "a" }];
    ok("SW place: placementOfFrame throws ITS OWN error (a frame has finite x, z and heading) for no frame and for a frame missing x, z or heading or holding NaN, Infinity or a string where a number goes, and not for a good frame", bad.every((f) => /^flyPlace\.placementOfFrame: a frame has finite x, z and heading$/.test(why(() => FL.placementOfFrame(f)))) && why(() => FL.placementOfFrame({ x: 1, z: 2, heading: 0.5 })) === "no throw");
    ok("SW place: a camera whose target is the body's own place gets the body-frame target [0, 0, 0] and a finite az, el and dist, with either up axis, turned and scaled (looking at the body is the commonest camera)", ["z", "y"].every((up) => [[0, 1], [0.7, 2], [-2.1, 0.25]].every(([yaw, scale]) => { const c = FL.bodyCameraOf({ az: 0.3, el: 0.4, dist: 5, fov: 0.8, target: [1, 2, 3] }, { pos: [1, 2, 3], yaw, scale, up }); return c.target.every((x) => x === 0) && [c.az, c.el, c.dist].every(Number.isFinite) && near(c.dist, 5 / scale, 1e-12); })));
    let finiteEl = true, scans = 0;
    for (const up of ["z", "y"]) for (let i = 0; i < 4000; i++) for (const el of [Math.PI / 2, -Math.PI / 2]) { const c = FL.bodyCameraOf({ az: i * 0.37, el, dist: 3, fov: 0.8, target: [0, 0, 0] }, { pos: [0.1 * i, 0, 0.3], yaw: i * 0.011, scale: 0.05 + i * 0.0013, up }); scans++; if (!Number.isFinite(c.el) || Math.abs(c.el) > Math.PI / 2 + 1e-12) finiteEl = false; }
    ok("SW place: a camera straight above or below the body keeps a finite elevation of at most a quarter turn however the rounding falls (the asin is clamped), over 16000 scaled and turned placements", finiteEl, `${scans} cameras`);
    // flyAvatarDrive
    const D2 = (o) => FD.createDrive(o), m9 = (mn9) => ({ type: "swek:neural", mn9 });
    ok("SW drive: a drive nobody has spoken to is at rest from time 0 (state rest, clock 0, source idle), with the switch off or on, at 0 and at 0.5 ms", [D2(), D2({ neural: true })].every((d) => eq(d.stateAt(0), { state: "rest", t0: 0, gait: 1, source: "idle", tick: -1 }) && eq(d.stateAt(0.5), { state: "rest", t0: 0, gait: 1, source: "idle", tick: -1 })));
    ok("SW drive: the thresholds are the registered ones (mn9 0.5, a hold of 1000 ms), a message of exactly 0.5 feeds, one just under does not, and 0 and 1 are both well formed (read, true)", FD.NEURAL_MN9 === 0.5 && FD.NEURAL_HOLD_MS === 1000 && (() => { const a = D2({ neural: true }), b = D2({ neural: true }), c = D2({ neural: true }), d = D2({ neural: true }); return a.message(m9(0.5), 1000) === true && a.stateAt(1100).source === "neural" && b.message(m9(0.4999999), 1000) === true && b.stateAt(1100).source !== "neural" && c.message(m9(0), 1000) === true && c.stateAt(1100).source !== "neural" && d.message(m9(1), 1000) === true && d.stateAt(1100).source === "neural"; })());
    ok("SW drive: the hold ends exactly 1000 ms after the last message (feed at 1999.999, rest from 2000, its clock then 2000), the feed's state is {feed, clock at the FIRST message, pace 1, source neural, tick -1} and stays at that clock when a second message extends it, and a drive told to stop its replay with no time starts its rest clock at 0", (() => { const x = D2({ neural: true }), z = D2({ neural: true }); x.message(m9(0.9), 1000); z.message(m9(0.9), 1000); z.message(m9(0.9), 1800); const a = x.stateAt(1999.999), b = x.stateAt(2000), c = z.stateAt(1900), d = z.stateAt(2799), e = z.stateAt(2800); const y = D2(); y.startReplay({ entries: [{ state: "walk", gait: 1 }] }, 500); y.stopReplay(); return eq(a, { state: "feed", t0: 1000, gait: 1, source: "neural", tick: -1 }) && eq(b, { state: "rest", t0: 2000, gait: 1, source: "idle", tick: -1 }) && eq(c, { state: "feed", t0: 1000, gait: 1, source: "neural", tick: -1 }) && d.source === "neural" && e.source === "idle" && y.stateAt(100).t0 === 0; })());
    // flyAvatarCost
    const calls = []; let clk = 0;
    const durs = [5, 5, 5, 100, 100, 3, 4, 2, 50, 50, 8, 8, 8, 8, 8], wc = FC.windowedCost((i) => { calls.push(i); clk += durs[i]; }, () => clk, 3, 5);
    ok("SW cost: windowedCost calls the frame with 0 to 14 in order, takes each window's MEDIAN (5, 4 and 8 here, with two slow outliers in two windows) and answers the smallest", eq(calls, [...Array(15).keys()]) && eq(wc.medians, [5, 4, 8]) && wc.ms === 4);
    const ev = []; let ck2 = 0; const dv = [4, 1, 3, 2], wc2 = FC.windowedCost((i) => { ck2 += dv[i]; }, () => ck2, 1, 4);
    ok("SW cost: the median of an even number of frames is the upper of the two middle ones (4, 1, 3, 2 reads 3)", wc2.ms === 3 && wc2.medians.join() === "3");
    const rc = []; let ck3 = 0; const sizeCost = { 64: 1, "s1:192": 4, "s2:192": 9 };
    const FBf = { STATES: ["s1", "s2"], poseAt: (s, t) => ({ s, t }) }, FPf = { DEFAULT_CAM: { tag: "cam" }, paintFly: (pose, cam, w, h) => { rc.push([pose.s, pose.t, cam.tag, w, h]); ck3 += w === 64 ? sizeCost[64] : sizeCost[`${pose.s}:192`] ?? 4; } };
    const rr = FC.readCost({ FB: FBf, FP: FPf, now: () => ck3 });
    const want = [["rest", 0, "cam", 192, 192], ["rest", 0, "cam", 64, 64]]; for (let i = 0; i < 180; i++) want.push(["rest", 0.5 + i * 0.01, "cam", 64, 64]);
    for (const s of ["s1", "s2"]) { want.push([s, 0, "cam", 192, 192]); for (let i = 0; i < 180; i++) want.push([s, 0.5 + i * 0.01, "cam", 192, 192]); }
    ok("SW cost: readCost warms up at 192 and 64, paints the reference at 64 and each state at 192 over poses 0.5 + 0.01 i for i = 0 to 179, in that order, and reads ref 1, s1 4 ms (ratio 4), s2 9 ms (ratio 9), worst 9, limit 6", eq(rc, want) && rr.ref === 1 && rr.states.s1.ms === 4 && rr.states.s1.ratio === 4 && rr.states.s2.ms === 9 && rr.states.s2.ratio === 9 && rr.worst === 9 && rr.limit === 6 && rr.states.s1.medians.length === 9, `${rc.length} paints`);
    const fakeA = [6, 6.01, 3, 4], ratA = [2, 3, 4, 6], ratB = [8, 4, 5, 2]; let ka = 0;
    const sp = FC.spread(() => { const k = ka++; return { worst: fakeA[k], ref: 1, limit: 6, states: { a: { ratio: ratA[k] }, b: { ratio: ratB[k] } } }; }, 4);
    ok("SW cost: the spread numbers its readings 1 to 4, calls only a worst over the limit red (6 exactly is not: 1 of 4), and gives each state's smallest, largest and largest-over-smallest ratio (a 2 to 6 is 3, b 2 to 8 is 4) and the widest of them (4)", sp.red === 1 && sp.rows.map((r) => r.k).join() === "1,2,3,4" && sp.rows.map((r) => r.red).join() === "false,true,false,false" && sp.ratios.a.min === 2 && sp.ratios.a.max === 6 && sp.ratios.a.over === 3 && sp.ratios.b.min === 2 && sp.ratios.b.max === 8 && sp.ratios.b.over === 4 && sp.worstOver === 4);
    ok("SW cost: isRed is true only for a worst strictly over the limit (5.99, 6 and 6.01 against 6 read false, false, true)", FC.isRed({ worst: 5.99, limit: 6 }) === false && FC.isRed({ worst: 6, limit: 6 }) === false && FC.isRed({ worst: 6.01, limit: 6 }) === true);
    ok("SW cost: the run count is 30 when none is given and 1 to 200 when one is (1 and 200 are taken; 0, 201, 1.5, -3, a string, NaN and null are refused)", FC.DEFAULT_RUNS === 30 && FC.MAX_RUNS === 200 && FC.runsOf(undefined) === 30 && FC.runsOf(1) === 1 && FC.runsOf(200) === 200 && [0, 201, 1.5, -3, "7", NaN, null].every((v) => FC.runsOf(v) === null));
    ok("SW cost: the tool refuses --runs 201 and --runs 1.5 (exit 2, whole number from 1 to 200)", [["--runs", "201"], ["--runs", "1.5"]].every((a) => { const r = FC_RUN(a); return r.status === 2 && /whole number from 1 to 200/.test(r.out); }));
    // the slow ones
    const P = {}; for (const k of Object.keys(procs)) P[k] = await procs[k];
    fs.rmSync(tmpDir, { recursive: true, force: true });
    const bakeLines = P.bare.out.split("\n"), bytesLine = `[flyAvatarBake] ${BK.textOf(baked).length} bytes`;
    ok("SW bake: run bare, the tool prints the eight summary rows and its byte count, exits 0, and writes nothing", P.bare.status === 0 && BK.summary(baked).every((l) => bakeLines.includes(l)) && bakeLines.includes(bytesLine) && !/wrote|NOT/.test(P.bare.out), String(P.bare.status));
    ok("SW bake: with --check it says the file is what the weights replay and exits 0", P.check.status === 0 && /render\/flyTrainedEpisodes\.json is what the weights replay/.test(P.check.out) && BK.summary(baked).every((l) => P.check.out.split("\n").includes(l)), String(P.check.status));
    ok("SW bake and cost: importing either tool from another file runs nothing (no output, exit 0): the command line is taken only when the file is the one node was started with", P.impBake.status === 0 && P.impBake.out === "" && P.impCost.status === 0 && P.impCost.out === "", `${P.impBake.status}/${P.impCost.status}`);
    const cl = P.cost1.out.split("\n");
    ok("SW cost: run with no arguments the tool starts its 30 readings (its first run line shows at once, and the gate stops it there)", P.costBare.status === "seen" && /^run {2}1: \d+\.\d\d ms worst, reference \d+\.\d{3} ms/m.test(P.costBare.out), String(P.costBare.status));
    ok("SW cost: --runs 1 prints its run line, its tally, nine state lines (name padded to 8, ratios to one decimal, the spread to three) and the widest spread (1.000 for one run), and exits 0", P.cost1.status === 0 && /^run  1: \d+\.\d\d ms worst, reference \d+\.\d{3} ms( {2}RED)?$/m.test(P.cost1.out) && /^\[flyAvatarCost\] [01] of 1 readings red against 6 ms$/m.test(P.cost1.out) && FB.STATES.every((s) => cl.some((l) => new RegExp(`^  ${s.padEnd(8)} ratio to the reference \\d+\\.\\d to \\d+\\.\\d  \\(largest over smallest 1\\.000\\)$`).test(l))) && /^\[flyAvatarCost\] the widest ratio spread over the nine states: 1\.000$/m.test(P.cost1.out), String(P.cost1.status));
}

REPORT.table("the 28 registered rows and where each is read", ["id", "price", "where it is read"], REGROWS.map((r) => [r.id, r.pct, /^RA[1235]$|^RA6$|^RB[1236]$|^RC|^RD1$|^RD[23]$|^RH[25]$/.test(r.id) ? "this gate" : /^RA4$|^RB5$/.test(r.id) ? "the Run gate (headless Chromium)" : /^RE/.test(r.id) ? "peer jobs on the rig" : /^RB7$/.test(r.id) ? "a person's words" : "records and other gates"]));
const secs = (Date.now() - t0) / 1000;
REPORT.write();
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed, ${secs.toFixed(1)} s)`);
process.exit(fails ? 1 : 0);

function FC_RUN(args) {
    const r = spawnSync(process.execPath, [path.join(ENG, "tools/ship/flyAvatarCost.mjs"), ...args], { cwd: ENG, encoding: "utf8", timeout: 60000 });
    return { status: r.status, out: (r.stdout || "") + (r.stderr || "") };
}
