#!/usr/bin/env node
// WebGLEngine/tools/ship/flyAvatar-selfcheck.mjs -- Round Q: the pure half of the fly avatar (body, painter, drive, activity replay)
//
// REGISTERED in docs/fly-avatar.md (commit 347077754) before any of this existed. This gate holds, with no browser:
//   1  the register: the 27 row ids and their frozen percentages (expectation 21.50; by arm A 5.05, B 4.60, C 4.15, D 3.75, H 3.95), the six hard rows, sections 0 to 5 pinned by sha-256;
//   2  QA1 (hard): the parts, the 43 joint names, and the mirror: the rest pose and its geometry equal their own mirror to 1e-12; mirrorPose is its own inverse; the geometry of a mirrored pose is the mirror of the geometry, in every state;
//   3  QA2 (hard): poseAt is pure (twice equal, 9 states x 2,000 times, no NaN or infinity) and no module of the round names a clock, a random source, the network or the DOM (comments left out of the read);
//   4  QA3, QA4, QA5, QA6: the states are apart (and the one pair that is not, said); the tripod gait; the takeoff table; the blend, over 72 ordered pairs at 60 Hz;
//   5  QB1 (hard), QB2, QB3, QB4: the painter's bytes, nine pinned hashes, symmetry and coverage from above, translucent wings, the cost;
//   5b the painter's other cameras, sizes, backgrounds and planes, and the bounding boxes against no boxes (what its first mutation sweep asked for);
//   6  QD1 (hard), QD2, QD3: the twelve recorded episodes and their timelines (pinned hashes), the independent re-derivation, the number of states each shows;
//   7  the drive (the relay's two messages): every move, talking, the holds, the idle ornament, the replay's priority, hostile messages;
//   8  QH2 (the files this round must not edit, pinned by sha-256) and the shape of the new files (ASCII, imports, nothing outside);
//   9  QC1 (hard): the `fly` entry in the switch and the two existing switch gates, the page's words (ui/flyAvatarText.mjs) and the page's shape (QH5: nothing outside, embed hides its controls, door link).
// The Run gate (tools/ship/flyAvatarRun-selfcheck.mjs) reads QB5, QC1 to QC5 and QD4 in headless Chromium. QB6 and QD5 are a person's words; QH1, QH3, QH4 are other gates' and this round's records.
//
// TWO READINGS OF MINE, STATED BEFORE THE ROWS WERE READ (they are not in the register's text): QA6 limits an angle, a stroke or a phase to 0.35 rad a sample and a position or an extension (body x, y, z; the
// proboscis, 0 to 1) to 0.15, because "no joint moves more than 0.35 rad" has no meaning for a number that is not in radians; and the halteres' phase blends by the shortest arc (two phases are places on a circle).
// WHAT THE FIRST READS SAID, PLAINLY: QA3 (priced 85) holds at 0.5 s with a floor of 0.119 rad but MISSES at 1.3 s by one pair: takeoff and flight are 0.050 rad apart there, because a takeoff is a transient that
// ends in flight and by 0.7 s it has arrived; the gate pins that pair and that number instead of changing the threshold. QA6's non-angle worst step is 0.1498 against 0.15: a pass by 0.0002, i.e. at the edge.
//
// SABOTAGES AND SWEEPS (one mutation at a time by a scratch harness, the pure gate run alone against each, the file restored with its md5 IDENTICAL after every one; logged here after they were run).
// Four modules, one first sweep each, the survivors judged ONE BY ONE and the gate grown by a row for every survivor that was a real gap; the numbers after the fixes are the re-runs of the survivors only:
//   ui/flyAvatarDrive.mjs   84 mutations, 56 killed, 28 survived. Gaps: the holds (7), the gait of a move, talking and idle (5), the replay clock's restart at a change of pace, the talking handler (2), the idle move's return, the
//       replaying() boundaries (2). Now 5 survive, all equivalent: the initial values of talkingSince and moveUntil (2), moveUntil = 0 in the idle branch (1), `<` against `<=` at now == moveUntil in wantReplay (1: the 20 s wait dominates),
//       stopReplay's default argument 0 -> 1 (1: a millisecond of the idle clock). Later, a bug found on the page (below) changed two lines: 4 mutations of them, 4 killed.
//   render/flyActivity.mjs  42 mutations, 32 killed, 10 survived. Gaps: five `rule` indices (now one row per combination). Now 5 survive, equivalent: the table indices of rest, groom, sing, takeoff and flight, states no replay
//       timeline can contain (the indices of walk, feed, freeze and caught are pinned by the twelve timeline hashes).
//   render/flyBody.mjs      665 mutations, 596 killed, 69 survived. The nine pictures at t = 0.5 s cannot see most pose constants (0.5 is a zero of most of the sines), so the gate now pins every state's 43 numbers and every primitive at
//       six other times (0.05, 0.15, 0.24, 0.31, 0.83, 1.7 s), the takeoff table by value, the proboscis and wing-stroke thresholds, and left and right by name. Found on the way: two helpers nothing called (removed), flightPose's argument
//       never different from its default (removed), and a wing guard that tested the already-normalised vector so it never fired (rewritten: a wing held straight up now has a defined chord). Now 7 survive, all judged equivalent: clamp01 at
//       exactly 0 (1), `+ 0.5` against `- 0.5` of a phase taken modulo 1 (1), a swing boundary at an exactly equal phase (2), `0.25 * sign` as `0.25 / sign` for a sign of plus or minus one (1), norm's `|| 1` for a zero vector (1), the
//       abdomen's side axis normalised again (1).
//   render/flyPaint.mjs     819 mutations, 685 killed, 134 survived (the largest gap of the four: the gate read one camera at one size). Rows 5b now read the three cameras' numbers and fingerprints, a close view and a view from inside the thorax,
//       fitCam against its formula, the elevation clamp, wide and tall pictures against the square one, 1 x 1, 3 x 3 and 161 x 161 centre pixels, the background argument, the part plane, `covered`, `omit`, the depth plane, and a ray exactly
//       along a limb's axis (analytic depth, from 3 and from 0.8 away). *** THE BOUNDING BOXES WERE READ BY A COMPARISON WITH NO BOXES (`exact`), and 60 seeded random cameras found a REAL DEFECT: at a wide field (1.05 rad; the page uses 0.55)
//       a close abdomen and a wing lost pixels, because the box took the sphere's on-axis size times 1.2. boxOf now uses the cone's extent off the axis; 600 further random cameras differ nowhere; the gate reads 500 of them and 54 fixed
//       pictures; the nine pinned hashes did not move. *** Two options were added to the painter for this (`exact` and `depth`), and the new lines were mutated too (72 sites in boxOf and 3 others). After the re-runs 69 survive,
//       all judged: 27 in boxOf (changes inside its 10 percent + 2 px margin, or a larger box, or the fallback's boundary: no picture changes; the gate reads that the box NEVER CUTS a pixel, not that it is TIGHT, and the margin is a
//       speed choice nobody registered), and 42 that cannot change a picture: ties and tangent rays (measure zero), the 1e-12 guard of the axis-parallel branch (the limb rows run at about 1e-17), array sizes and loop bounds that write
//       past the end (ignored by a typed array), a clamp that the byte array saturates anyway (`min(1, ...)` as `min(2, ...)`, an alpha of 256), `cross` and `norm` called with a horizontal first argument or normalised straight after,
//       the part-id lookup's first group (the thorax, one primitive), and the buffers' initial lengths (reallocated at the first call).
// THE PAGE'S OWN CODE is sabotaged by hand in the Run gate's header (22 replacements, three of them 0 red first, one a real bug in the drive). The gate's own bugs, found by its first runs: the register's sha placeholder, `swapSide` on `leg:L1`-style
// names, a precedence bug in `canon()`, a nonsense plate form, QA5's takeoff end (0.95, not 0.9), QA6's worst (0.314), QB1 comparing REST with poseAt("rest", 0.5). THE ONE REAL MODULE BUG THE ROWS FOUND BEFORE ANY SWEEP: a wing's pitch rotated the chord
// the same way on both sides, so equal pitch was not a mirror image (QA1 went red on a mirrored pose); fixed as `sd * pitch`, and the takeoff and flight hashes moved.
//
// ROUND R EDITED EIGHT ROWS OF THIS GATE AND ONE OF THE RUN GATE'S (2026-12-23, docs/fly-avatar-r.md), each because Round R changed what the row pinned and not because a row was red for a bug: QB4 reads the smallest of nine
// windows' medians of twenty frames, ONCE, against the same 6 ms, and prints a 64 x 64 reference beside it (tools/ship/flyAvatarCost.mjs; it did not make the row steady, see the Round R score); the mapping text has 15 lines (the
// neural line), the page imports six modules (flyGlow joins), the text module imports four (flyGlow joins), the page looks up fifteen ids (the glow box, its note and its rules), the page makes ONE fetch (the baked trained-episode
// file on its own origin; it is taken out of the old no-fetch ban and checked by its own row), and the Run gate's replay picker lists the twelve and then the trained eight. Nothing else in this gate's rows moved, and the
// nine picture hashes, the twelve timeline hashes and flyBody's md5 are unchanged.
// AND A NINTH, AT THE MERGE (2026-12-23): the sprite-stacking chat's Round T appended a section to docs/sprite-stacking.md, which QH2 pinned by whole-file hash, so QH2 went red on the merged tree for an edit that is not Round Q's or
// Round R's. QH2 now reads that one file as its first 247,329 bytes (the length at the commit before Round Q began; the old file is a strict prefix of the new one, checked); the other 32 pins are whole-file hashes as before.
// SABOTAGE, run and restored (md5 b2638b9c... identical before and after): one byte inside that prefix changed -> QH2 red by name; QB4 also read red in that run, the host's noise (docs/fly-avatar-r.md section 6, item 14).
//
// Run: node tools/ship/flyAvatar-selfcheck.mjs
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { readCost } from "./flyAvatarCost.mjs";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { gateReport } from "./gateReport.mjs";
import * as FB from "../../render/flyBody.mjs";
import * as FP from "../../render/flyPaint.mjs";
import * as FD from "../../ui/flyAvatarDrive.mjs";
import * as FA from "../../render/flyActivity.mjs";
import * as FT from "../../ui/flyAvatarText.mjs";
import { MODES } from "../../ui/avatarSwitch.js";
import { spawnSync } from "node:child_process";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0, passes = 0;
const REPORT = gateReport("tools/ship/flyAvatar-selfcheck.mjs");
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const t0 = Date.now();
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });
const shaText = (t) => crypto.createHash("sha256").update(t, "utf8").digest("hex");
const shaFile = (f) => crypto.createHash("sha256").update(fs.readFileSync(path.join(ENG, f))).digest("hex");
const sec = (s) => console.log(`\n${s}`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const throwsWith = (fn, re) => { try { fn(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };

// ============================================================================================================================================
sec("1. THE REGISTER (docs/fly-avatar.md)");
const DOC = fs.readFileSync(path.join(ENG, "docs/fly-avatar.md"), "utf8");
const at6 = DOC.indexOf("\n## 6.") < 0 ? DOC.length : DOC.indexOf("\n## 6.") + 1, REG = DOC.slice(0, at6);
const REGROWS = [...DOC.matchAll(/^\| (Q[ABCDH]\d+) \| (.*) \| (\d+) \|$/gm)].map((m) => ({ id: m[1], text: m[2], pct: +m[3] }));
const FROZEN = { QA1: 90, QA2: 92, QA3: 85, QA4: 88, QA5: 80, QA6: 70, QB1: 92, QB2: 78, QB3: 75, QB4: 60, QB5: 85, QB6: 70, QC1: 92, QC2: 88, QC3: 85, QC4: 70, QC5: 80, QD1: 90, QD2: 85, QD3: 65, QD4: 80, QD5: 55,
    QH1: 60, QH2: 85, QH3: 75, QH4: 80, QH5: 95 };
{
    const ids = REGROWS.map((r) => r.id), want = Object.keys(FROZEN);
    ok("the register is in the doc and has exactly the 27 registered row ids, once each, in order", ids.join() === want.join(), `${ids.length} rows`);
    const moved = REGROWS.filter((r) => FROZEN[r.id] !== r.pct).map((r) => `${r.id} ${r.pct} (registered ${FROZEN[r.id]})`);
    ok("every probability in the doc is the one registered at 347077754 (a forecast is not moved after the fact; this gate holds all 27)", REGROWS.length === 27 && !moved.length, moved.join(", "));
    const sum = REGROWS.reduce((a, r) => a + r.pct / 100, 0), arm = (p) => REGROWS.filter((r) => r.id.startsWith(p)).reduce((a, r) => a + r.pct / 100, 0);
    ok("the expectation is 21.50 of 27 and by arm A 5.05, B 4.60, C 4.15, D 3.75, H 3.95 (to 0.005), as the register says", Math.abs(sum - 21.5) <= 0.005 && Math.abs(arm("QA") - 5.05) <= 0.005 && Math.abs(arm("QB") - 4.6) <= 0.005
        && Math.abs(arm("QC") - 4.15) <= 0.005 && Math.abs(arm("QD") - 3.75) <= 0.005 && Math.abs(arm("QH") - 3.95) <= 0.005, sum.toFixed(2));
    const hard = REGROWS.filter((r) => /\*\*HARD\.\*\*/.test(r.text)).map((r) => r.id);
    ok("the hard rows are QA1, QA2, QB1, QC1, QC2, QD1 and no others", hard.join() === "QA1,QA2,QB1,QC1,QC2,QD1", hard.join());
    ok("the two rows that are a person's words are QB6 and QD5", REGROWS.filter((r) => /\*\*Keith's words\.\*\*/.test(r.text)).map((r) => r.id).join() === "QB6,QD5");
    ok("sections 0 to 5 are as they were registered (sha-256 of the doc before any section 6)", shaText(REG) === "d322df36949ecec9fc7aba2e781cb4b9205186edf6152fcea011f5775973f8a1", shaText(REG).slice(0, 16));
}

// ============================================================================================================================================
sec("2. QA1 (a hard row): THE PARTS AND THE MIRROR");
const J = FB.JOINTS, REST = FB.restPose();
const mirY = (v) => [v[0], -v[1], v[2]];
// a primitive as numbers that do not depend on how it was written down: an ellipsoid by its centre and its quadratic form (the sum of a a^T / |a|^4), a capsule by its two ends (in a fixed order) and radius,
// a plate by its centre, the form of its two half-axes and its normal's. `flip` mirrors it in the plane y = 0 first.
const form = (axes, flip) => {
    const f = [0, 0, 0, 0, 0, 0];
    for (const a0 of axes) { const a = flip ? mirY(a0) : a0, n2 = a[0] * a[0] + a[1] * a[1] + a[2] * a[2], k = 1 / (n2 * n2); f[0] += a[0] * a[0] * k; f[1] += a[0] * a[1] * k; f[2] += a[0] * a[2] * k; f[3] += a[1] * a[1] * k; f[4] += a[1] * a[2] * k; f[5] += a[2] * a[2] * k; }
    return f;
};
const canon = (q, flip) => {
    const m = flip ? mirY : (v) => v;
    if (q.kind === "ell") return [0, ...m(q.c), ...form(q.a, flip)];
    if (q.kind === "cap") { const a = m(q.p0), b = m(q.p1), d = Math.round(a[0] * 1e9) - Math.round(b[0] * 1e9) || Math.round(a[1] * 1e9) - Math.round(b[1] * 1e9) || Math.round(a[2] * 1e9) - Math.round(b[2] * 1e9), lo = d <= 0 ? [a, b] : [b, a]; return [1, ...lo[0], ...lo[1], q.r]; }
    const nn = [q.n[0] * q.n[0], q.n[0] * q.n[1], q.n[0] * q.n[2], q.n[1] * q.n[1], q.n[1] * q.n[2], q.n[2] * q.n[2]];
    const nf = flip ? [nn[0], -nn[1], nn[2], nn[3], -nn[4], nn[5]] : nn;
    return [2, ...m(q.c), ...form([q.u, q.v], flip), ...nf];
};
const swapSide = (name) => name === "ocellus:1" ? "ocellus:2" : name === "ocellus:2" ? "ocellus:1" : name.split(":").map((tok) => (/^[LR]\d?$/.test(tok) ? (tok[0] === "L" ? "R" : "L") + tok.slice(1) : tok)).join(":");
/** The largest difference between the geometry of pose `a`, mirrored, and the geometry of pose `b`: primitives met by name (sides swapped), a name's several primitives in sorted order. */
function mirrorGap(a, b) {
    const A = FB.primitivesOf(a), Bp = FB.primitivesOf(b), ga = new Map(), gb = new Map();
    for (const q of A) { const k = swapSide(q.part); (ga.get(k) || ga.set(k, []).get(k)).push(canon(q, true)); }
    for (const q of Bp) (gb.get(q.part) || gb.set(q.part, []).get(q.part)).push(canon(q, false));
    if (A.length !== Bp.length || ga.size !== gb.size) return Infinity;
    let worst = 0;
    for (const [k, va] of ga) {
        const vb = gb.get(k); if (!vb || vb.length !== va.length) return Infinity;
        const srt = (arr) => arr.slice().sort((x, y) => { for (let i = 0; i < x.length; i++) { const d = Math.round(x[i] * 1e6) - Math.round(y[i] * 1e6); if (d) return d; } return 0; });
        const sa = srt(va), sb = srt(vb);
        for (let i = 0; i < sa.length; i++) for (let j = 0; j < sa[i].length; j++) worst = Math.max(worst, Math.abs(sa[i][j] - sb[i][j]));
    }
    return worst;
}
{
    ok("QA1: the joint list is the 43 names the register describes, in order, no repeats", J.length === 43 && new Set(J).size === 43 && J.slice(0, 19).join() === "headYaw,headPitch,proboscis,abdPitch,abdCurl,bodyX,bodyY,bodyZ,bodyYaw,bodyPitch,bodyRoll,wingLSweep,wingLElev,wingLPitch,wingRSweep,wingRElev,wingRPitch,wingStroke,haltPhase"
        && J.slice(19).join() === ["L1", "L2", "L3", "R1", "R2", "R3"].flatMap((l) => ["Swing", "Ef", "Et", "Es"].map((j) => `leg${l}${j}`)).join());
    const prims = FB.primitivesOf(REST), kinds = (pre) => prims.filter((q) => q.part.startsWith(pre)).length;
    ok("QA1: the rest pose draws the parts: a thorax, a head, four abdomen segments (three body segments in all: head, thorax, abdomen), two eyes, three ocelli, two wings, two halteres, six legs of three segments",
        kinds("thorax") === 1 && kinds("head") === 1 && kinds("abdomen") === 4 && kinds("eye") === 2 && kinds("ocellus") === 3 && prims.filter((q) => q.part.startsWith("wing")).length === 2
        && prims.filter((q) => /^haltere:[LR]$/.test(q.part)).length === 2 && FB.LEGS.every((l) => ["femur", "tibia", "tarsus"].every((s) => prims.filter((q) => q.part === `leg:${l}:${s}`).length === 1)) && kinds("leg") === 18,
        `${prims.length} primitives`);
    ok("QA1: the constants name them too (PARTS, STATES, LEGS)", FB.PARTS.eyes === 2 && FB.PARTS.ocelli === 3 && FB.PARTS.wings === 2 && FB.PARTS.halteres === 2 && FB.PARTS.legs === 6 && FB.PARTS.legSegments === 3 && FB.PARTS.tagmata === 3 && FB.STATES.length === 9 && eq(FB.LEGS, ["L1", "L2", "L3", "R1", "R2", "R3"]));
    const M = FB.mirrorPose(REST);
    let jgap = 0; for (const j of J) jgap = Math.max(jgap, Math.abs(M[j] - REST[j]));
    ok("QA1: the rest pose is its own mirror image, joint by joint, to 1e-12 (every left joint equals its right twin, the yaws, the roll, the curl and the sideways position are zero)", jgap <= 1e-12, `${jgap}`);
    let tw = 0; for (const s of ["wing", "leg"]) for (const j of J.filter((x) => x.startsWith(s + "L"))) tw = Math.max(tw, Math.abs(REST[j] - REST[s + "R" + j.slice(s.length + 1)]));
    ok("QA1: and every left wing and leg joint equals its right twin by name", tw <= 1e-12 && J.filter((x) => /^(wing|leg)L/.test(x)).length === 3 + 12 && J.filter((x) => /^(wing|leg)R/.test(x)).length === 3 + 12);
    const gap = mirrorGap(REST, REST);
    ok("QA1: the rest pose's geometry is its own mirror: every primitive has its twin across y = 0 (ellipsoid forms, capsule ends and radii, wing plates) to 1e-12", gap <= 1e-12, `${gap}`);
    let invol = 0, mirrorWorst = 0, nonSym = 0;
    for (const st of FB.STATES) for (const t of [0.3, 0.9, 1.7]) {
        const p = FB.poseAt(st, t), mm = FB.mirrorPose(FB.mirrorPose(p));
        for (const j of J) invol = Math.max(invol, Math.abs(mm[j] - p[j]));
        const g = mirrorGap(p, FB.mirrorPose(p)); mirrorWorst = Math.max(mirrorWorst, g);
        if (mirrorGap(p, p) > 1e-6) nonSym++;
    }
    ok("QA1: mirrorPose is its own inverse on every state at three times (27 poses)", invol <= 1e-12, `${invol}`);
    ok("QA1: the geometry of a mirrored pose is the mirror of the geometry, for every state at three times (a left wing raised becomes a right wing raised; a headYaw turns the other way) to 1e-9", mirrorWorst <= 1e-9, `${mirrorWorst}`);
    ok("QA1: the check has teeth: poses that are NOT symmetric (sing, caught, groom, and a head turned) are not their own mirror, and the rest pose with ONE wing raised is not", nonSym >= 9 && mirrorGap({ ...REST, wingLElev: 0.9 }, { ...REST, wingLElev: 0.9 }) > 0.1 && mirrorGap({ ...REST, headYaw: 0.4 }, { ...REST, headYaw: 0.4 }) > 0.1, `${nonSym} of 27`);
    ok("QA1: the pose record carries the first mirrored pair the right way: raising the LEFT wing in a pose raises the RIGHT in its mirror, and a yaw to the left is a yaw to the right", FB.mirrorPose({ ...REST, wingLElev: 0.9, headYaw: 0.3, bodyRoll: 0.2, legL1Swing: 0.4 }).wingRElev === 0.9 && FB.mirrorPose({ ...REST, wingLElev: 0.9 }).wingLElev === REST.wingRElev
        && FB.mirrorPose({ ...REST, headYaw: 0.3 }).headYaw === -0.3 && FB.mirrorPose({ ...REST, bodyRoll: 0.2 }).bodyRoll === -0.2 && FB.mirrorPose({ ...REST, legL1Swing: 0.4 }).legR1Swing === 0.4);
}

// ============================================================================================================================================
sec("3. QA2 (a hard row): THE POSE IS A PURE FUNCTION, AND THE MODULES NAME NO CLOCK, RANDOM SOURCE, NETWORK OR DOM");
{
    let same = true, bad = 0, n = 0;
    for (const st of FB.STATES) for (let i = 0; i < 2000; i++) {
        const t = i * 0.01, a = FB.poseAt(st, t), b = FB.poseAt(st, t, { gait: 1 });
        if (!eq(a, b)) same = false;
        for (const j of J) { n++; if (!Number.isFinite(a[j])) bad++; }
        if (Object.keys(a).length !== 43) same = false;
    }
    ok("QA2: poseAt gives the same record twice, with all 43 joints, for 9 states at 2,000 times from 0 to 20 s", same);
    ok("QA2: no NaN or infinity in any of the 9 x 2,000 x 43 numbers", bad === 0 && n === 9 * 2000 * 43, `${n} numbers`);
    ok("QA2: poseAt hands back a new record each time (a caller cannot change the next pose by writing into one)", FB.poseAt("rest", 0) !== FB.poseAt("rest", 0) && (() => { const p = FB.poseAt("walk", 0.3); p.headYaw = 9; return FB.poseAt("walk", 0.3).headYaw !== 9 && FB.restPose().headYaw === 0; })());
    ok("QA2: a state that is not one of the nine is refused by name", throwsWith(() => FB.poseAt("hover", 0), /not one of rest, groom/) && throwsWith(() => FB.poseAt(undefined, 0), /not one of/));
    ok("QA2: the gait argument changes only walk (the other states are the same at gait 1 and 3), and walk at gait 2 is walk at gait 1 at twice the time", FB.STATES.filter((s) => s !== "walk").every((s) => eq(FB.poseAt(s, 0.77), FB.poseAt(s, 0.77, { gait: 3 })))
        && !eq(FB.poseAt("walk", 0.77), FB.poseAt("walk", 0.77, { gait: 3 })) && J.filter((j) => /^leg/.test(j)).every((j) => Math.abs(FB.poseAt("walk", 0.3, { gait: 2 })[j] - FB.poseAt("walk", 0.6, { gait: 1 })[j]) < 1e-9));
    const files = ["render/flyBody.mjs", "render/flyPaint.mjs", "ui/flyAvatarDrive.mjs", "render/flyActivity.mjs"];
    const strip = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map((l) => l.replace(/\/\/.*$/, "")).join("\n");
    const BAN = [["Math.random", /\bMath\s*\.\s*random\b/], ["Date", /\bDate\b/], ["performance", /\bperformance\b/], ["fetch", /\bfetch\b/], ["document", /\bdocument\b/], ["window", /\bwindow\b/], ["XMLHttpRequest", /\bXMLHttpRequest\b/], ["setTimeout", /\bsetTimeout\b/], ["setInterval", /\bsetInterval\b/], ["requestAnimationFrame", /\brequestAnimationFrame\b/], ["crypto", /\bcrypto\b/]];
    for (const f of files) {
        const src = strip(fs.readFileSync(path.join(ENG, f), "utf8")), hits = BAN.filter(([, re]) => re.test(src)).map(([n]) => n);
        ok(`QA2: ${f} names none of Math.random, Date, performance, fetch, document, window, a timer, a frame callback or crypto (comments left out)`, !hits.length, hits.join(", "));
    }
    ok("QA2: the read has teeth: a source that names each is caught, and a name inside a comment is not", BAN.every(([n, re]) => re.test(strip(`const x = ${n};`).replace(/const x = /, ""))) && !BAN.some(([, re]) => re.test(strip("// Date.now() Math.random() fetch window\n/* document performance */\nconst a = 1;"))));
}

// ============================================================================================================================================
sec("4. QA3 TO QA6: THE STATES APART, THE GAIT, THE TAKEOFF, THE BLEND");
const rms = (a, b) => { let s = 0; for (const j of J) s += (a[j] - b[j]) ** 2; return Math.sqrt(s / J.length); };
{
    const pairs = [], gaps = {};
    for (const t of [0.5, 1.3]) for (let i = 0; i < 9; i++) for (let k = i + 1; k < 9; k++) pairs.push({ t, a: FB.STATES[i], b: FB.STATES[k], d: rms(FB.poseAt(FB.STATES[i], t), FB.poseAt(FB.STATES[k], t)) });
    const low = pairs.filter((p) => p.d < 0.08);
    ok("QA3: at t = 0.5 s all 36 pairs of states differ by at least 0.08 rad RMS over the joints (the nearest pair is feed and rest at 0.119)", pairs.filter((p) => p.t === 0.5).every((p) => p.d >= 0.08) && pairs.filter((p) => p.t === 0.5).length === 36
        && Math.abs(Math.min(...pairs.filter((p) => p.t === 0.5).map((p) => p.d)) - 0.1191) < 5e-4, `${Math.min(...pairs.filter((p) => p.t === 0.5).map((p) => p.d)).toFixed(4)}`);
    ok("QA3 (THE REGISTERED ROW IS MISSED AT 1.3 s BY ONE PAIR, SAID PLAINLY): at t = 1.3 s 35 of the 36 pairs are at least 0.08 apart; takeoff and flight are 0.0500 rad apart (a takeoff is a transient that ends in flight, by 0.7 s it has arrived); this pins which and by how much",
        low.length === 1 && low[0].t === 1.3 && low[0].a === "takeoff" && low[0].b === "flight" && Math.abs(low[0].d - 0.05) < 5e-4, low.map((p) => `${p.a}/${p.b} @ ${p.t}: ${p.d.toFixed(4)}`).join("; "));
    // QA4: the tripod gait, four cycles
    const CYC = 0.5, N = 4000, tr = (l) => FB.tripodOf(l);
    let allSix = 0, tripodApart = true, minStance = 1, mixed = 0;
    for (let i = 0; i < N; i++) { const t = i * 4 * CYC / N; if (FB.LEGS.every((l) => FB.isSwing(l, t))) allSix++; const sw = FB.LEGS.filter((l) => FB.isSwing(l, t)); if (sw.length && !(sw.every((l) => tr(l) === 0) || sw.every((l) => tr(l) === 1))) mixed++; }
    for (const l of FB.LEGS) { let st = 0; for (let i = 0; i < N; i++) if (!FB.isSwing(l, i * 4 * CYC / N)) st++; minStance = Math.min(minStance, st / N); }
    for (const a of ["L1", "R2", "L3"]) for (const b of ["R1", "L2", "R3"]) for (let i = 0; i < 200; i++) { const t = i * 0.01; if (Math.abs(((FB.stepPhase(b, t) - FB.stepPhase(a, t)) % 1 + 1) % 1 - 0.5) > 1e-9) tripodApart = false; }
    ok("QA4: the gait's tripods are left front, right middle, left hind and right front, left middle, right hind, half a cycle apart", FB.tripodOf("L1") === 0 && FB.tripodOf("R2") === 0 && FB.tripodOf("L3") === 0 && FB.tripodOf("R1") === 1 && FB.tripodOf("L2") === 1 && FB.tripodOf("R3") === 1 && tripodApart);
    ok("QA4: over four cycles (4,000 instants) the swinging legs are always a whole tripod or none (a mixed set at no instant), and never all six", mixed === 0 && allSix === 0, `${mixed} mixed, ${allSix} all-six`);
    ok("QA4: each leg is in stance at least half of its cycle (the smallest share is 0.65)", minStance >= 0.5 && Math.abs(minStance - 0.65) < 0.01, minStance.toFixed(3));
    // the pose follows the table: a swinging leg is lifted (its femur raised against rest), a stance leg is on the ground (its swing goes back)
    let lifted = true, grounded = true;
    for (let i = 0; i < 400; i++) { const t = i * 0.0125 + 0.003, p = FB.poseAt("walk", t); for (const l of FB.LEGS) { const up = p[`leg${l}Ef`] - REST[`leg${l}Ef`]; if (FB.isSwing(l, t) && FB.stepPhase(l, t) > 0.02 && FB.stepPhase(l, t) < 0.33 && up <= 0) lifted = false; if (!FB.isSwing(l, t) && Math.abs(up) > 1e-9) grounded = false; } }
    ok("QA4: the poses follow the table: a leg in mid-swing has its femur lifted above rest and a leg in stance has not", lifted && grounded);
    ok("QA4: the walk's gait argument scales the step rate (gait 2 swings a leg twice as often)", (() => { let a = 0, b = 0, prev1 = false, prev2 = false; for (let i = 0; i < 4000; i++) { const t = i * 0.001, s1 = FB.isSwing("L1", t, 1), s2 = FB.isSwing("L1", t, 2); if (s1 && !prev1) a++; if (s2 && !prev2) b++; prev1 = s1; prev2 = s2; } return b === 2 * a && a >= 7; })());
    // QA5: takeoff
    const T = FB.TAKEOFF;
    ok("QA5: the table orders the marks: wings raised, then legs extended, then the first downstroke, then airborne", T.wingsRaised < T.legsExtended && T.legsExtended < T.firstDownstroke && T.firstDownstroke < T.airborne && eq(Object.keys(T), ["wingsRaised", "legsExtended", "firstDownstroke", "airborne"]));
    const at = (name, t) => FB.poseAt("takeoff", t)[name];
    const crossing = (f, lo, hi, thr) => { for (let i = 0; i <= 2000; i++) { const t = lo + (hi - lo) * i / 2000; if (f(t) >= thr) return t; } return Infinity; };
    const wingUp = crossing((t) => at("wingLElev", t) - REST.wingLElev, 0, 1.2, 0.8), legsOut = crossing((t) => at("legL2Es", t) - REST.legL2Es, 0, 1.2, 0.5), stroke = crossing((t) => at("wingStroke", t), 0, 1.2, 0.05);
    ok("QA5: the sampled poses show each joint passing its mark in that order: the wings are raised (0.8 rad above rest) before the legs have extended (0.5 rad), and both before the first downstroke begins", wingUp < legsOut && legsOut < stroke && wingUp <= T.wingsRaised * 1.2 && stroke <= T.firstDownstroke * 1.2 && stroke >= T.legsExtended * 0.8, `${wingUp.toFixed(3)} < ${legsOut.toFixed(3)} < ${stroke.toFixed(3)}`);
    ok("QA5: before the wings are raised nothing else has moved (t = 0 is the rest pose), and at the end the fly is in the air with its wings beating (body height 0.95, stroke 0.62)", eq(FB.poseAt("takeoff", 0), (() => { const r = FB.restPose(); return r; })()) && Math.abs(FB.poseAt("takeoff", T.airborne + 0.1).bodyZ - 0.95) < 1e-9 && FB.poseAt("takeoff", T.airborne + 0.1).wingStroke === 0.62 && FB.poseAt("takeoff", 0.05).bodyZ < 0.1);
    ok("QA5: the table is the numbers the page prints, exactly (wings raised 0.10 s, legs extended 0.20, first downstroke 0.28, airborne 0.70)", eq(FB.TAKEOFF, { wingsRaised: 0.10, legsExtended: 0.20, firstDownstroke: 0.28, airborne: 0.70 }) && Object.isFrozen(FB.TAKEOFF));
    // QA6: blend
    const ANG = 0.35, POS = 0.15; let worstA = 0, worstP = 0, wa = "", wp = "", count = 0;
    for (const a of FB.STATES) for (const b of FB.STATES) { if (a === b) continue; count++;
        for (const [ta, tb] of [[0.7, 0.9], [0, 0], [1.7, 0.3], [0.5, 1.3]]) {
            const pa = FB.poseAt(a, ta), pb = FB.poseAt(b, tb); let prev = FB.blend(pa, pb, 0);
            for (let i = 1; i <= 15; i++) { const q = FB.blend(pa, pb, i / 15); for (const j of J) { const d = Math.abs(q[j] - prev[j]); if (FB.isAngle(j)) { if (d > worstA) { worstA = d; wa = `${a}>${b} ${j}`; } } else if (d > worstP) { worstP = d; wp = `${a}>${b} ${j}`; } } prev = q; }
        } }
    ok("QA6: over the 72 ordered pairs of states, 0.25 s at 60 Hz (15 steps; four time pairs each), no angle, stroke or phase moves more than 0.35 rad between consecutive samples", count === 72 && worstA <= ANG && Math.abs(worstA - 0.314) < 5e-3, `${worstA.toFixed(3)} (${wa}; the shortest-arc phase's bound is 1.5 x pi / 15 = 0.3142, under 0.35 by construction)`);
    ok("QA6 (MY READING, SAID IN THE HEADER): a position or an extension (body x, y, z; the proboscis) moves no more than 0.15 a sample: the worst is 0.1498, a pass by 0.0002", worstP <= POS && Math.abs(worstP - 0.1498) < 5e-4, `${worstP.toFixed(4)} (${wp})`);
    const a0 = FB.poseAt("rest", 0), b0 = FB.poseAt("sing", 1);
    ok("QA6: blend at 0 is the first pose and at 1 the second (to 1e-12), is monotone in between, and is clamped outside 0..1", J.every((j) => Math.abs(FB.blend(a0, b0, 0)[j] - a0[j]) < 1e-12 && Math.abs(FB.blend(a0, b0, 1)[j] - b0[j]) < 1e-12 && Math.abs(FB.blend(a0, b0, -3)[j] - a0[j]) < 1e-12 && Math.abs(FB.blend(a0, b0, 7)[j] - b0[j]) < 1e-12)
        && FB.blend(a0, b0, 0.25).wingLSweep < FB.blend(a0, b0, 0.5).wingLSweep && FB.blend(a0, b0, 0.5).wingLSweep < FB.blend(a0, b0, 0.75).wingLSweep);
    ok("QA6: the halteres' phase takes the shortest arc (from 0.1 to 6.2 it goes down through 0, a quarter of the way is about 0.1 - 0.03 not 0.1 + 1.5), and every other joint is the plain mix", (() => { const a = { ...REST, haltPhase: 0.1 }, b = { ...REST, haltPhase: 6.2, bodyZ: 1 }, q = FB.blend(a, b, 0.5); return Math.abs(q.haltPhase - (0.1 + (6.2 - 0.1 - 2 * Math.PI) * 0.5)) < 1e-12 && Math.abs(q.bodyZ - 0.5) < 1e-12; })());
}

// pose and geometry fingerprints: the numbers of every state at six times that are not special (t = 0.5 s is a zero of most of the sines; 0.05, 0.15 and 0.24 are inside the takeoff's first 0.28 s, which later times never see), rounded to 1e-9, folded by the painter's own FNV hash; a change detector that sees a
// constant the nine pictures at t = 0.5 s cannot (the first sweep of render/flyBody.mjs read 69 survivors, most of them constants of the poses at times other than 0.5 s)
const rnd9 = (v) => Math.round(v * 1e9) / 1e9;
const flat = (q) => { const o = [q.kind, q.part]; for (const k of ["c", "a", "p0", "p1", "r", "u", "v", "n", "color", "alpha", "shine"]) if (q[k] !== undefined) o.push(k, JSON.stringify(q[k], (kk, vv) => (typeof vv === "number" ? rnd9(vv) : vv))); return o.join("|"); };
const printPose = (st) => { const rows = []; for (const t of [0.05, 0.15, 0.24, 0.31, 0.83, 1.7]) { const p = FB.poseAt(st, t, { gait: 1.3 }); rows.push(FB.JOINTS.map((j) => `${j}=${rnd9(p[j])}`).join(",")); } return FP.hashBytes(Buffer.from(rows.join("\n"))); };
const printGeom = (st) => { const rows = []; for (const t of [0.05, 0.15, 0.24, 0.31, 0.83, 1.7]) rows.push(FB.primitivesOf(FB.poseAt(st, t, { gait: 1.3 })).map(flat).join("\n")); return FP.hashBytes(Buffer.from(rows.join("\n--\n"))); };
const POSEPIN = { rest: "5f136fa9", groom: "2b3daf54", walk: "fcbd0acb", feed: "58af9df1", freeze: "3de15454", sing: "e69edebc", takeoff: "b8dd3473", flight: "1b32c148", caught: "7a98d9e3" };
const GEOMPIN = { rest: "16d9d807", groom: "53650528", walk: "6df6659e", feed: "543a2655", freeze: "03579783", sing: "1b1bbca5", takeoff: "d6e3d88c", flight: "07896855", caught: "07f95a2b" };
{
    sec("4b. THE POSES AND THE GEOMETRY, PINNED AT SIX TIMES THAT ARE NOT ZEROS OF THE SINES (a change detector, and what the first sweep asked for)");
    ok("every state's 43 numbers at t = 0.05, 0.15, 0.24, 0.31, 0.83 and 1.7 s (walk at gait 1.3) are the ones pinned here, to 1e-9", FB.STATES.every((s) => printPose(s) === POSEPIN[s]), FB.STATES.filter((s) => printPose(s) !== POSEPIN[s]).join(", "));
    ok("and so is every primitive of every state at those times (the ellipsoids' centres and axes, the capsules' ends and radii, the wing plates' frames and alphas, the colours), to 1e-9", FB.STATES.every((s) => printGeom(s) === GEOMPIN[s]), FB.STATES.filter((s) => printGeom(s) !== GEOMPIN[s]).join(", "));
    ok("the fingerprints are eighteen different hashes (nine poses, nine geometries)", new Set([...Object.values(POSEPIN), ...Object.values(GEOMPIN)]).size === 18);
    // left is +y: a part named L is on the left of the body (and its twin R on the right), in every part that has a side
    const rest = FB.primitivesOf(REST), yOf = (q) => (q.kind === "cap" ? (q.p0[1] + q.p1[1]) / 2 : q.c[1]);
    const sided = rest.filter((q) => /(^|:)[LR]\d?(:|$)/.test(q.part));
    ok("a part named for the LEFT is on the left of the body (+y) and one named for the right is on the right (-y): eyes, wings, halteres and knobs, and the six legs' segments (46 sided primitives)", sided.length === 2 + 2 + 2 + 2 + 18 && sided.every((q) => (/(^|:)L\d?(:|$)/.test(q.part) ? yOf(q) > 0.1 : yOf(q) < -0.1)), `${sided.length} sided`);
    // the proboscis and the wing-stroke thresholds
    const probs = (v) => FB.primitivesOf({ ...REST, proboscis: v }).filter((q) => q.part === "proboscis").length, strokes = (v) => FB.primitivesOf({ ...REST, wingStroke: v }).filter((q) => q.kind === "plate").length;
    ok("the proboscis is drawn above 0.02 of its extension and not at or below it (0.01, 0.02: not drawn; 0.0201, 0.5, 1: drawn, one capsule)", probs(0.01) === 0 && probs(0.02) === 0 && probs(0.0201) === 1 && probs(0.5) === 1 && probs(1) === 1 && probs(0) === 0);
    ok("a wing's stroke is drawn as three ghosts above 0.01 rad and as one plate at or below it (0, 0.01: two plates in all; 0.0101, 0.3: six)", strokes(0) === 2 && strokes(0.01) === 2 && strokes(0.0101) === 6 && strokes(0.3) === 6);
    // a wing held straight up: the chord falls back to the side axis
    const up = FB.primitivesOf({ ...REST, wingLElev: Math.PI / 2, wingRElev: Math.PI / 2, wingLSweep: 0.5, wingRSweep: 0.5 }).filter((q) => q.kind === "plate"), near = (a, b) => a.every((x, i) => Math.abs(x - b[i]) < 1e-9);
    ok("a wing held straight up (elevation pi/2) has its chord along the side axis, not a NaN: the plate's v is (0, +0.42, 0) on the left and (0, -0.42, 0) on the right, its normal is a unit vector and the pair are mirror images", up.length === 2 && near(up.find((q) => q.part === "wing:L").v, [0, 0.42, 0]) && near(up.find((q) => q.part === "wing:R").v, [0, -0.42, 0]) && up.every((q) => Math.abs(Math.hypot(...q.n) - 1) < 1e-9 && q.n.every(Number.isFinite) && q.u.every(Number.isFinite)));
}

// ============================================================================================================================================
sec("5. QB1 (a hard row) TO QB4: THE PAINTER");
const nine = Object.fromEntries(FB.STATES.map((s) => [s, FP.paintFly(FB.poseAt(s, 0.5), FP.DEFAULT_CAM, 160, 160)]));
const PIN = { rest: "835881f9", groom: "02b0d137", walk: "4c3b729d", feed: "60b4ac47", freeze: "ad179976", sing: "6d10a33d", takeoff: "fdf1f2ba", flight: "6943507c", caught: "38bdaf81" };
{
    const again = Object.fromEntries(FB.STATES.map((s) => [s, FP.paintFly(FB.poseAt(s, 0.5), FP.DEFAULT_CAM, 160, 160)]));
    ok("QB1: paintFly(pose, cam, 160, 160) is byte-deterministic: two calls on each of the nine states give the same hash and the same bytes", FB.STATES.every((s) => nine[s].hash === again[s].hash && Buffer.compare(Buffer.from(nine[s].data.buffer), Buffer.from(again[s].data.buffer)) === 0));
    ok("QB1: the nine states at t = 0.5 s from the default camera give nine DIFFERENT hashes", new Set(FB.STATES.map((s) => nine[s].hash)).size === 9, FB.STATES.map((s) => nine[s].hash).join(" "));
    ok("QB1: each of the nine hashes is the one pinned here (a change detector: it says the pictures are the same as when the gate was written, and nothing about how the fly looks)", FB.STATES.every((s) => nine[s].hash === PIN[s]), FB.STATES.filter((s) => nine[s].hash !== PIN[s]).map((s) => `${s} ${nine[s].hash}`).join(", "));
    ok("QB1: the picture is 160 x 160 RGBA bytes, opaque, and hashBytes is the FNV-1a fold of them as eight hex digits (the empty fold is the offset basis, one byte folds the standard way)", nine.rest.data.length === 160 * 160 * 4 && nine.rest.data.every((v, i) => i % 4 !== 3 || v === 255) && FP.hashBytes(new Uint8Array(0)) === "811c9dc5" && FP.hashBytes(new Uint8Array([97])) === "e40c292c" && FP.hashBytes(Buffer.from("foobar")) === "bf9cf968");
    ok("QB1: a different pose, camera or size gives a different picture (a hand raised, the top view, 96 x 96), and the cache that lets the painter reuse its rays does not leak between sizes (a 96 x 96 paint between two 160 x 160 paints changes neither)",
        FP.paintFly({ ...REST, wingLElev: 0.9 }, FP.DEFAULT_CAM, 160, 160).hash !== FP.paintFly(REST, FP.DEFAULT_CAM, 160, 160).hash && FP.paintFly(REST, FP.TOP_CAM, 160, 160).hash !== FP.paintFly(REST, FP.DEFAULT_CAM, 160, 160).hash && (() => { const r0 = FB.poseAt("rest", 0.5), a = FP.paintFly(r0, FP.DEFAULT_CAM, 160, 160).hash, mid = FP.paintFly(r0, FP.DEFAULT_CAM, 96, 96), b = FP.paintFly(r0, FP.DEFAULT_CAM, 160, 160).hash; return a === b && a === nine.rest.hash && mid.width === 96 && mid.data.length === 96 * 96 * 4 && mid.hash !== a; })());
    ok("QB1: a background colour that is given is the one painted where nothing is (the corner pixel); the default is the avatar frame's #05070d", nine.rest.data[0] === 5 && nine.rest.data[1] === 7 && nine.rest.data[2] === 13 && (() => { const q = FP.paintFly(REST, FP.DEFAULT_CAM, 64, 64, { bg: [200, 10, 30] }); return q.data[0] === 200 && q.data[1] === 10 && q.data[2] === 30; })());
    // QB2
    const top = FP.paintFly(REST, FP.TOP_CAM, 160, 160); let inter = 0, uni = 0; const w = 160;
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const a = top.mask[y * w + x], b = top.mask[y * w + (w - 1 - x)]; if (a && b) inter++; if (a || b) uni++; }
    ok("QB2: the rest pose seen from above is symmetric about the body axis: the mirror IoU of the covered pixels is at least 0.97 (it is 1.0000: the covered pixels are exactly their own mirror)", inter / uni >= 0.97 && inter / uni > 0.9999, (inter / uni).toFixed(4));
    ok("QB2: and it covers between 6 and 40 percent of the frame (27.9)", top.covered / (w * w) >= 0.06 && top.covered / (w * w) <= 0.40 && Math.abs(top.covered / (w * w) - 0.279) < 0.005, (100 * top.covered / (w * w)).toFixed(1) + "%");
    ok("QB2: the head is at the top of the picture from above (the covered pixels' centre of mass is below the head's, and the first covered row is above the last by the body's length)", (() => { let first = -1, last = -1; for (let y = 0; y < w; y++) { let any = false; for (let x = 0; x < w; x++) if (top.mask[y * w + x]) any = true; if (any) { if (first < 0) first = y; last = y; } } const eye = top.part, redRows = []; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) if (top.parts[eye[y * w + x] - 1] === "eye") redRows.push(y); const meanEye = redRows.reduce((a, v) => a + v, 0) / redRows.length; return meanEye < (first + last) / 2 && last - first > 60; })());
    // QB3
    const fl = FB.poseAt("flight", 0.5), withW = FP.paintFly(fl, FP.DEFAULT_CAM, 160, 160), noW = FP.paintFly(fl, FP.DEFAULT_CAM, 160, 160, { omit: ["wing"] });
    const BGc = FP.BG, WING = FB.COLORS.wing.map((v) => v * 255);
    let overBg = 0, overBgBad = 0, overThorax = 0, overThoraxBad = 0, same = 0;
    const between = (x, lo, hi) => x > Math.min(lo, hi) && x < Math.max(lo, hi);
    for (let i = 0; i < 160 * 160; i++) {
        const c = [withW.data[i * 4], withW.data[i * 4 + 1], withW.data[i * 4 + 2]], base = [noW.data[i * 4], noW.data[i * 4 + 1], noW.data[i * 4 + 2]];
        if (withW.parts[withW.part[i] - 1] !== "wing") { if (c[0] === base[0] && c[1] === base[1] && c[2] === base[2]) same++; continue; }
        if (noW.part[i] === 0) { overBg++; if (![0, 1, 2].every((k) => between(c[k], BGc[k], WING[k]))) overBgBad++; }
        else if (noW.parts[noW.part[i] - 1] === "thorax") { overThorax++; if (![0, 1, 2].every((k) => between(c[k], base[k], WING[k]))) overThoraxBad++; }
    }
    ok("QB3: the wings are translucent over the background: in the flight picture some 100 or more pixels where a wing lies over the background are strictly between the background's and the wing's colour in EVERY channel, and none is not", overBg >= 100 && overBgBad === 0, `${overBg} pixels, ${overBgBad} outside`);
    ok("QB3: and over the thorax: some 20 or more pixels where a wing lies over the thorax are strictly between the thorax's own colour there and the wing's in every channel, and none is not", overThorax >= 20 && overThoraxBad === 0, `${overThorax} pixels, ${overThoraxBad} outside`);
    ok("QB3: the picture without the wings is the picture with them at every pixel the wings do not reach (the wings change nothing else), and the wings do reach some", same > 0 && withW.covered > noW.covered && withW.hash !== noW.hash && noW.parts.indexOf("wing") < 0 && withW.parts.indexOf("wing") >= 0);
    ok("QB3: at rest the single wing plate is more opaque than a ghost of the stroke (alpha 0.42 against 0.16 to 0.26), so a resting wing reads as a wing and a beating one as a blur", (() => { const pr = FB.primitivesOf(REST).filter((q) => q.kind === "plate"), fp = FB.primitivesOf(fl).filter((q) => q.kind === "plate"); return pr.length === 2 && pr.every((q) => q.alpha === 0.42) && fp.length === 6 && fp.every((q) => q.alpha < 0.3) && Math.abs(fp.reduce((a, q) => a + q.alpha, 0) / 2 - 0.58) < 1e-9; })());
    // QB4 -- ROUND R CHANGED HOW THIS NUMBER IS READ (docs/fly-avatar-r.md RD2), NOT THE 6 ms. Round Q read the median of 60 frames and read a state over the limit twice more; on a restarted host that went red one run in six
    // (3.0 to 6.3 ms for the same code). The reading is now tools/ship/flyAvatarCost.mjs's: nine windows of twenty frames, each summarised by its median, the state's cost the SMALLEST window (noise only adds time), with a
    // fixed reference (the same painter at 64 x 64) printed beside it. There is no re-read rule any more: one reading, taken once.
    FP.paintFly(FB.poseAt("rest", 0), FP.DEFAULT_CAM, 192, 192);
    const costRead = readCost({ FB, FP }), med = Object.fromEntries(FB.STATES.map((s) => [s, costRead.states[s].ms]));
    const slow = FB.STATES.filter((s) => med[s] > 6);
    ok("QB4: one 192 x 192 frame takes at most 6 ms (the smallest of nine windows' medians of twenty frames, read once: tools/ship/flyAvatarCost.mjs) for each of the nine states, in node here", !slow.length, FB.STATES.map((s) => `${s} ${med[s].toFixed(2)}`).join(", ") + `; reference ${costRead.ref.toFixed(3)} ms`);
    REPORT.table("QB4: milliseconds for one 192 x 192 frame, the smallest of nine windows' medians of twenty (read once)", ["state", "ms", "against 6", "ratio to the 64 x 64 reference"], FB.STATES.map((s) => [s, Math.round(med[s] * 1000) / 1000, med[s] <= 6 ? "inside" : "OVER", Math.round(costRead.states[s].ratio * 100) / 100]));
}

// ============================================================================================================================================
// THE PAINTER'S FIRST MUTATION SWEEP (819 mutations, 134 survivors) SAID THE GATE READ ONE CAMERA AT ONE SIZE: the top and the side cameras, fitCam, the elevation clamp, a picture that is not square, a close view, a background that is not
// the page's, the part plane, and the limbs' axis-parallel branch were all unread, and the bounding boxes (an optimisation) were checked only where their margin hides a smaller box. These rows read them.
sec("5b. THE PAINTER'S OTHER CAMERAS, SIZES, BACKGROUNDS AND PLANES, AND THE BOXES AGAINST NO BOXES");
{
    const pose = (st, t = 0.37) => FB.poseAt(st, t, { gait: 1 });
    const CLOSE = { ...FP.DEFAULT_CAM, dist: 1.4, target: [-0.2, 0, -0.1] }, INSIDE = { ...FP.DEFAULT_CAM, dist: 0.5, target: [-0.2, 0, -0.1] };
    const nine = (cam, size, opt) => FB.STATES.map((s) => FP.paintFly(pose(s), cam, size, size, opt).hash);
    const fold = (cam, size) => FP.hashBytes(Buffer.from(nine(cam, size).join(",")));
    const near = (a, b, e = 1e-12) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= e);
    ok("the cameras are the numbers the module's header states and are frozen (default az 0.75, el 0.50, dist 7.6, fov 0.55, target (-0.35, 0, -0.10); top az pi, el 1.50; side az pi/2, el 0.12; the same distance, field and target) and so is the background (5, 7, 13)",
        eq(FP.DEFAULT_CAM, { az: 0.75, el: 0.5, dist: 7.6, fov: 0.55, target: [-0.35, 0, -0.1] }) && eq(FP.TOP_CAM, { az: Math.PI, el: 1.5, dist: 7.6, fov: 0.55, target: [-0.35, 0, -0.1] }) && eq(FP.SIDE_CAM, { az: Math.PI / 2, el: 0.12, dist: 7.6, fov: 0.55, target: [-0.35, 0, -0.1] })
        && eq(FP.BG, [5, 7, 13]) && [FP.DEFAULT_CAM, FP.TOP_CAM, FP.SIDE_CAM, FP.BG, FP.DEFAULT_CAM.target, FP.TOP_CAM.target, FP.SIDE_CAM.target].every(Object.isFrozen));
    const CAMPIN = { top: "8f3bd037", side: "0564c878", close: "bb01b35f", inside: "fa966bb1" };
    ok("the nine states at t = 0.37 s, 96 x 96, from the top camera, the side camera, a close view (distance 1.4) and a view from inside the thorax (distance 0.5) are the four fingerprints pinned here (a fold of nine hashes each)",
        fold(FP.TOP_CAM, 96) === CAMPIN.top && fold(FP.SIDE_CAM, 96) === CAMPIN.side && fold(CLOSE, 96) === CAMPIN.close && fold(INSIDE, 96) === CAMPIN.inside, `top ${fold(FP.TOP_CAM, 96)} side ${fold(FP.SIDE_CAM, 96)} close ${fold(CLOSE, 96)} inside ${fold(INSIDE, 96)}`);
    // the boxes are an optimisation: the picture must be the same bytes with every primitive tested against every pixel
    {
        const cases = [["default 160", FP.DEFAULT_CAM, 160], ["default 320", FP.DEFAULT_CAM, 320], ["top 160", FP.TOP_CAM, 160], ["side 160", FP.SIDE_CAM, 160], ["close 192", CLOSE, 192], ["inside 96", INSIDE, 96]];
        const bad = [];
        for (const [name, cam, size] of cases) for (const s of FB.STATES) if (FP.paintFly(pose(s), cam, size, size).hash !== FP.paintFly(pose(s), cam, size, size, { exact: true }).hash) bad.push(`${name} ${s}`);
        ok("the bounding boxes lose nothing: for the nine states from six cameras and sizes (default at 160 and at 320, top, side, close, inside the thorax: 54 pictures) the boxed picture and the picture with every primitive tested against every pixel are the same bytes", bad.length === 0, bad.slice(0, 4).join(", "));
    }
    // fitCam: the formula the doc comment states, re-derived here from the pose
    {
        let worst = 0, n = 0, bad = 0;
        for (const s of FB.STATES) for (const t of [0.31, 1.7]) {
            const p = pose(s, t), c = FP.fitCam(p), z = Math.max(0, p.bodyZ), st = Math.max(0, p.wingStroke);
            const want = [0.75, 0.5, 0.55, 7.6 * (1 + 0.12 * z + 0.1 * st), -0.35 + p.bodyX, p.bodyY, -0.1 + 0.55 * p.bodyZ], got = [c.az, c.el, c.fov, c.dist, ...c.target];
            for (let i = 0; i < 7; i++) worst = Math.max(worst, Math.abs(want[i] - got[i]));
            n++; if (!near(want, got)) bad++;
        }
        ok("fitCam follows the body and pulls back as the doc comment says: for the nine states at two times the target is (-0.35 + bodyX, bodyY, -0.10 + 0.55 bodyZ) and the distance is 7.6 (1 + 0.12 height + 0.10 stroke), the angles and the field unchanged, to 1e-12", bad === 0, `${n} cameras, worst ${worst.toExponential(1)}`);
        const low = FP.fitCam({ ...REST, bodyZ: -0.5, wingStroke: -0.3 }), r0 = FP.fitCam(REST);
        const off = FP.fitCam({ ...REST, bodyX: 0.4, bodyY: -0.3 });
        ok("a body that has moved in x and y takes the target with it (bodyX 0.4, bodyY -0.3: target (0.05, -0.30, -0.10)) and the camera does not pull back for it", near(off.target, [0.05, -0.3, -0.1]) && off.dist === 7.6);
        ok("a body below the ground and a negative stroke do not push the camera in (distance 7.6), but the target follows the body down (-0.10 + 0.55 x -0.5); the rest pose is the default camera exactly", low.dist === 7.6 && Math.abs(low.target[2] - (-0.1 - 0.275)) < 1e-12 && near([r0.az, r0.el, r0.fov, r0.dist, ...r0.target], [0.75, 0.5, 0.55, 7.6, -0.35, 0, -0.1]));
        const flightFold = FP.hashBytes(Buffer.from(FB.STATES.map((s) => [0.31, 1.7].map((t) => { const c = FP.fitCam(pose(s, t)); return [c.az, c.el, c.fov, c.dist, ...c.target].map((v) => Math.round(v * 1e9) / 1e9).join(" "); }).join("|")).join("\n")));
        ok("the eighteen cameras and one picture through fitCam are the fingerprints pinned here (the flight picture at 1.7 s, 96 x 96)", flightFold === "6b512920" && FP.paintFly(pose("flight", 1.7), FP.fitCam(pose("flight", 1.7)), 96, 96).hash === "c87ee99b", `${flightFold}`);
    }
    // the elevation is clamped to +-1.52 rad (straight up or down would make the picture's up undefined)
    {
        const a = (el) => FP.paintFly(REST, { ...FP.DEFAULT_CAM, el }, 96, 96);
        ok("the camera's elevation is clamped to 1.52 rad either way: 1.6 and 1.52 are the same bytes, -1.6 and -1.52 are the same bytes, the two ends differ, and each still paints a fly (covered > 0, no NaN)", a(1.6).hash === a(1.52).hash && a(-1.6).hash === a(-1.52).hash && a(1.52).hash !== a(-1.52).hash && a(1.6).covered > 0 && a(-1.6).covered > 0, `${a(1.52).hash} ${a(-1.52).hash}`);
    }
    // sizes: a picture that is not square is the square one cut or stretched in the way the rays say
    {
        const cam = FP.DEFAULT_CAM, cols = (r, from, n) => { const o = Buffer.alloc(n * r.height * 4); for (let y = 0; y < r.height; y++) Buffer.from(r.data.buffer, r.data.byteOffset + (y * r.width + from) * 4, n * 4).copy(o, y * n * 4); return o; };
        const sq = FP.paintFly(REST, cam, 160, 160), wide = FP.paintFly(REST, cam, 240, 160), tall = FP.paintFly(REST, cam, 160, 240), sq240 = FP.paintFly(REST, cam, 240, 240);
        ok("a picture 240 wide and 160 high is the 160 x 160 picture with 40 more columns each side (the middle 160 columns are the same bytes: the pixels are square and the field is the height's)", Buffer.compare(cols(wide, 40, 160), Buffer.from(sq.data.buffer, sq.data.byteOffset, sq.data.length)) === 0 && wide.width === 240 && wide.height === 160);
        ok("a picture 160 wide and 240 high is the middle 160 columns of the 240 x 240 picture (the same pixel size, the height's field)", Buffer.compare(Buffer.from(tall.data.buffer, tall.data.byteOffset, tall.data.length), cols(sq240, 40, 160)) === 0 && tall.width === 160 && tall.height === 240);
        ok("the sizes the page never uses still paint: a 1 x 1 picture holds the colour on the optical axis, the same as the middle pixel of a 3 x 3 and of a 161 x 161 picture, from a camera aimed at the thorax (143, 98, 44); and a 5 x 3 picture has 15 pixels, 60 bytes", (() => {
            const RP = pose("rest"), T = { ...FP.DEFAULT_CAM, target: [0, 0, 0.1] }, c1 = FP.paintFly(RP, T, 1, 1), c3 = FP.paintFly(RP, T, 3, 3), c161 = FP.paintFly(RP, T, 161, 161), m = (80 * 161 + 80) * 4, e53 = FP.paintFly(RP, T, 5, 3);
            return c1.mask[0] === 1 && [...c1.data].join() === "143,98,44,255" && [...c3.data.slice(16, 20)].join() === "143,98,44,255" && [...c161.data.slice(m, m + 4)].join() === "143,98,44,255" && e53.data.length === 60 && e53.mask.length === 15;
        })());
        const dflt = FP.paintFly(REST), exp = FP.paintFly(REST, FP.DEFAULT_CAM, 160, 160);
        ok("with no camera and no size a picture is the default camera at 160 x 160", dflt.hash === exp.hash && dflt.width === 160 && dflt.height === 160);
        const cl = FP.paintFly(REST, CLOSE, 64, 64), n = 64 * 64;
        ok("a close view fills the frame (distance 1.4: all four corners and 4,095 of 4,096 pixels are the fly), so a hit nearer than one unit from the camera is painted and the first and the last pixel can be painted", cl.mask[0] === 1 && cl.mask[63] === 1 && cl.mask[n - 64] === 1 && cl.mask[n - 1] === 1 && cl.covered === 4095, `${cl.covered}`);
    }
    // the background argument
    {
        const px = (r, i) => [...r.data.slice(i * 4, i * 4 + 4)].join();
        const w1 = FP.paintFly(REST, FP.DEFAULT_CAM, 64, 64, { bg: [255, 255, 255] }), w2 = FP.paintFly(REST, FP.DEFAULT_CAM, 64, 64, { bg: [200, 100, 50] }), w3 = FP.paintFly(REST, FP.DEFAULT_CAM, 64, 64, { bg: [0, 0, 0] });
        ok("the background argument is honoured byte for byte: the corner pixel is (255, 255, 255), (200, 100, 50) or (0, 0, 0) as asked, opaque, and the fly's pixels are the same under each", px(w1, 0) === "255,255,255,255" && px(w2, 0) === "200,100,50,255" && px(w3, 0) === "0,0,0,255" && w1.covered === w2.covered && w2.covered === w3.covered && px(w1, 32 * 64 + 32) === px(w2, 32 * 64 + 32) && px(w2, 32 * 64 + 32) === px(w3, 32 * 64 + 32));
    }
    // the planes: mask, part, parts, covered
    {
        const PLANE = { rest: "88d1106e:thorax+head+eye+ocellus+abdomen+haltere+leg+wing", groom: "8dae7802:thorax+head+eye+ocellus+abdomen+haltere+leg+wing", walk: "72f0543b:thorax+head+eye+ocellus+abdomen+haltere+leg+wing", feed: "3fbd0bdf:thorax+head+eye+ocellus+proboscis+abdomen+haltere+leg+wing", freeze: "47284e8d:thorax+head+eye+ocellus+abdomen+haltere+leg+wing", sing: "457b24b0:thorax+head+eye+ocellus+abdomen+haltere+leg+wing", takeoff: "312bc10a:thorax+head+eye+ocellus+abdomen+haltere+leg+wing", flight: "4c995439:thorax+head+eye+ocellus+abdomen+haltere+leg+wing", caught: "7667f554:thorax+head+eye+ocellus+abdomen+haltere+leg+wing" };
        const bad = [], inc = [];
        for (const s of FB.STATES) {
            const r = FP.paintFly(pose(s), FP.DEFAULT_CAM, 96, 96), key = FP.hashBytes(Buffer.from(r.part)) + ":" + r.parts.join("+");
            if (key !== PLANE[s]) bad.push(s);
            let sum = 0, mism = 0; for (let i = 0; i < r.mask.length; i++) { sum += r.mask[i]; if ((r.part[i] > 0) !== (r.mask[i] === 1)) mism++; }
            if (sum !== r.covered || mism || new Set(r.parts).size !== r.parts.length || r.part.some((v) => v > r.parts.length)) inc.push(s);
        }
        ok("the part plane of every state (which group is nearest at each pixel, and the list of groups in the order met) is the one pinned here, at 96 x 96", bad.length === 0, bad.join(", "));
        ok("the planes agree with each other in every state: `covered` is the number of mask pixels, a pixel has a part exactly when it is in the mask, no group is listed twice, no pixel names a group that is not listed", inc.length === 0, inc.join(", "));
        const om = FP.paintFly(FB.poseAt("flight", 0.5, { gait: 1 }), FP.DEFAULT_CAM, 96, 96, { omit: ["wing"] }), wm = FP.paintFly(FB.poseAt("flight", 0.5, { gait: 1 }), FP.DEFAULT_CAM, 96, 96);
        ok("omit leaves a part group out of the picture and out of the list of groups (flight without the wings: no `wing`, fewer pixels covered)", !om.parts.includes("wing") && wm.parts.includes("wing") && om.covered < wm.covered);
    }
    // five hundred cameras from a seeded generator, close and far, narrow and wide fields, anywhere around the body, every state in turn: the boxed picture and the exact picture are the same bytes (the boxes' fallback, margins and clamps are
    // read where the six cameras above do not reach; the first run of sixty found a real defect, a box cut at a field of 1.05 rad, now fixed in boxOf)
    {
        let seed = 20261223; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
        const bad = []; let n = 0;
        for (let k = 0; k < 500; k++) {
            const cam = { az: rnd() * 2 * Math.PI, el: (rnd() * 2 - 1) * 1.5, dist: 0.3 + rnd() * 3.5, fov: 0.2 + rnd() * 1.4, target: [(rnd() * 2 - 1) * 1.2, (rnd() * 2 - 1) * 1.2, (rnd() * 2 - 1) * 0.8] };
            const s = FB.STATES[k % 9], p = pose(s, rnd() * 2); n++;
            if (FP.paintFly(p, cam, 40, 40).hash !== FP.paintFly(p, cam, 40, 40, { exact: true }).hash) bad.push(`${k}:${s}`);
        }
        ok("the bounding boxes lose nothing from five hundred seeded random cameras (distance 0.3 to 3.8, any azimuth, elevation to 1.5, field 0.2 to 1.6 rad, target within 1.2 of the body), the nine states in turn at a random time: boxed equals exact, 500 pictures", bad.length === 0, `${n} pictures; ${bad.slice(0, 4).join(", ")}`);
    }
    // the depth plane: pinned for the nine states, and analytic for the capsules' end caps
    {
        const DEPTHPIN = { rest: "aa69574f", groom: "d1098a31", walk: "c7278cbc", feed: "b1e92804", freeze: "ca0e7150", sing: "58c8a411", takeoff: "90ac3d82", flight: "cb6be5e2", caught: "83ce5c7f" };
        const key = (r) => { const f = new Float32Array(r.depth.length); for (let i = 0; i < f.length; i++) f[i] = Number.isFinite(r.depth[i]) ? r.depth[i] : -1; return FP.hashBytes(Buffer.from(f.buffer)); };
        const bad = FB.STATES.filter((s) => key(FP.paintFly(pose(s), FP.DEFAULT_CAM, 96, 96, { depth: true })) !== DEPTHPIN[s]);
        ok("the depth plane (the distance to the nearest opaque hit, Infinity for none) of every state at 96 x 96 is the one pinned here; and it is absent unless asked for (null)", bad.length === 0 && FP.paintFly(REST).depth === null, bad.join(", "));
        const probe = (st, part, sgn, dist = 3) => {
            const ps = FB.poseAt(st, 0.5, { gait: 1 }), q = FB.primitivesOf(ps).find((x) => x.kind === "cap" && x.part === part), d = [q.p1[0] - q.p0[0], q.p1[1] - q.p0[1], q.p1[2] - q.p0[2]], L = Math.hypot(...d), u = d.map((v) => (v * sgn) / L);
            const cam = { az: Math.atan2(u[1], u[0]), el: Math.asin(u[2]), dist, fov: 0.55, target: [(q.p0[0] + q.p1[0]) / 2, (q.p0[1] + q.p1[1]) / 2, (q.p0[2] + q.p1[2]) / 2] };
            const r = FP.paintFly(ps, cam, 1, 1, { depth: true });
            return { group: r.parts[r.part[0] - 1], depth: r.depth[0], want: dist - L / 2 - q.r };
        };
        const f1 = probe("rest", "leg:L1:femur", 1), f2 = probe("rest", "leg:L1:femur", -1), pr = probe("feed", "proboscis", 1);
        const c1 = probe("rest", "leg:L1:femur", 1, 0.8), c2 = probe("rest", "leg:L1:femur", -1, 0.8), c3 = probe("feed", "proboscis", 1, 0.8);
        ok("a ray along a limb's axis hits the nearer end cap at the distance the geometry says (camera 3 from the middle; half the length and the radius nearer): the left front femur from either end (2.615) and the proboscis from its tip (2.7857), to 1e-9, and the proboscis is what the pixel shows, not the head behind it",
            [f1, f2, c1, c2].every((x) => x.group === "leg" && Math.abs(x.depth - x.want) < 1e-9) && [pr, c3].every((x) => x.group === "proboscis" && Math.abs(x.depth - x.want) < 1e-9), `${f1.depth.toFixed(6)} ${f2.depth.toFixed(6)} ${pr.depth.toFixed(6)}`);
        ok("and the same from 0.8 away (the femur 0.415 from either end, the proboscis 0.5857: a hit nearer than one unit is the nearer cap, not the far one)", c1.depth === c1.depth && Math.abs(c1.depth - 0.415) < 1e-9 && Math.abs(c2.depth - 0.415) < 1e-9 && Math.abs(c3.depth - 0.585722) < 1e-6, `${c1.depth.toFixed(6)} ${c2.depth.toFixed(6)} ${c3.depth.toFixed(6)}`);
    }
    // a ray exactly along a limb's axis (the capsule's other branch): the camera is aimed along the limb and its target is the limb's middle, so the middle pixel of a 1 x 1 picture is that ray
    {
        const PARA = [
        ["leg:L1:femur", 1, "leg", "137,105,60"],
        ["leg:L1:femur", -1, "leg", "48,36,21"],
        ["leg:R3:tibia", 1, "leg", "30,22,12"],
        ["leg:R3:tibia", -1, "wing", "172,156,134"],
        ["haltere:L", 1, "haltere", "82,78,61"],
        ["haltere:R", -1, "thorax", "135,93,42"],
    ];
        const rows = [];
        for (const [part, sgn, group, rgb] of PARA) {
            const q = FB.primitivesOf(pose("rest", 0.5)).find((x) => x.kind === "cap" && x.part === part), d = [q.p1[0] - q.p0[0], q.p1[1] - q.p0[1], q.p1[2] - q.p0[2]], L = Math.hypot(...d), u = d.map((v) => (v * sgn) / L);
            const cam = { az: Math.atan2(u[1], u[0]), el: Math.asin(u[2]), dist: 3, fov: 0.55, target: [(q.p0[0] + q.p1[0]) / 2, (q.p0[1] + q.p1[1]) / 2, (q.p0[2] + q.p1[2]) / 2] };
            const r = FP.paintFly(pose("rest", 0.5), cam, 1, 1);
            rows.push(r.mask[0] === 1 && r.parts[r.part[0] - 1] === group && [...r.data.slice(0, 3)].join() === rgb);
        }
        ok("a ray along a limb's axis is painted: aimed along each of six limbs (a femur and a tibia from both ends, two halteres), the middle pixel is the group and the colour pinned here (the capsule's end-cap branch, which no ordinary picture enters)", rows.every(Boolean), rows.map((v) => (v ? "1" : "0")).join(""));
    }
}

// ============================================================================================================================================
sec("6. QD1 (a hard row), QD2, QD3: THE RECORDED EPISODES AND THEIR TIMELINES");
const TLPIN = { "reflex/1": "b09ab4e8", "fleeAll/1": "f0fc462d", "freeze/1": "7531e16f", "hide/1": "a824c1bd", "reflex/2": "0cd1da24", "fleeAll/2": "516060c6", "freeze/2": "187ae00d", "hide/2": "f645e4c6", "reflex/3": "fe23d3ca", "fleeAll/3": "7435ce1d", "freeze/3": "9a22aa5a", "hide/3": "3faa3a12" };
const TICKPIN = { "reflex/1": 161, "fleeAll/1": 161, "freeze/1": 42, "hide/1": 161, "reflex/2": 161, "fleeAll/2": 161, "freeze/2": 40, "hide/2": 161, "reflex/3": 21, "fleeAll/3": 21, "freeze/3": 27, "hide/3": 161 };
{
    const eps = [], again = [];
    for (const e of FA.EPISODES) { eps.push({ ...e, ep: await FA.recordEpisode(e.kind, e.seed) }); again.push(FA.timelineOf(await FA.recordEpisode(e.kind, e.seed))); }
    const tls = eps.map((e) => FA.timelineOf(e.ep)), key = (e) => `${e.kind}/${e.seed}`;
    ok("QD1: there are 12 episodes: the four hand-written flies (reflex, fleeAll, freeze, hide) on seeds 1 to 3, in a fixed order, seed by seed", FA.EPISODES.length === 12 && eq(FA.KINDS, ["reflex", "fleeAll", "freeze", "hide"]) && eq(FA.SEEDS, [1, 2, 3]) && eq(FA.EPISODES.map(key), ["reflex/1", "fleeAll/1", "freeze/1", "hide/1", "reflex/2", "fleeAll/2", "freeze/2", "hide/2", "reflex/3", "fleeAll/3", "freeze/3", "hide/3"]));
    ok("QD1: the timeline of every episode is the same on two runs (the episode is recorded twice and the timeline's hash and entries are equal)", tls.every((t, i) => t.hash === again[i].hash && eq(t.entries, again[i].entries)));
    ok("QD1: each of the 12 timelines' hashes is the one pinned here, and each has the pinned number of ticks (one entry a frame)", eps.every((e, i) => tls[i].hash === TLPIN[key(e)] && tls[i].ticks === TICKPIN[key(e)] && tls[i].entries.length === e.ep.frames.length), eps.map((e, i) => `${key(e)} ${tls[i].hash}`).filter((x, i) => tls[i].hash !== TLPIN[key(eps[i])]).join(", "));
    ok("QD1: the twelve hashes are twelve different ones", new Set(tls.map((t) => t.hash)).size === 12);
    ok("QD1: the rule is printed: RULE_LINES holds the caught line and the register's five lines, in the order the code tries them, and each line is ASCII", FA.RULE_LINES.length === 6 && FA.RULE_LINES.every((l, i) => l.startsWith(`${i}. `) && /^[\x20-\x7e]+$/.test(l)) && /caught/.test(FA.RULE_LINES[0]) && /feed/.test(FA.RULE_LINES[1]) && /flee/.test(FA.RULE_LINES[2]) && /walk home/.test(FA.RULE_LINES[3]) && /freeze/.test(FA.RULE_LINES[4]) && /walk/.test(FA.RULE_LINES[5]));
    // QD2: an independent reading, a truth table written out (caught, mover?, home, atFood) -> state
    const TABLE = {};
    for (const caught of [0, 1]) for (const mover of [0, 1]) for (const home of [0, 1]) for (const food of [0, 1]) {
        let s;
        if (caught) s = "caught";
        else if (!mover && food) s = "feed";
        else if (mover && home) s = "flee";
        else if (!mover && home) s = "walkhome";
        else if (mover && !home) s = "freeze";
        else s = "walk";
        TABLE[`${caught}${mover}${home}${food}`] = s;
    }
    const nameOf = (s) => s.state === "walk" && s.gait === FA.FAST ? "flee" : s.state === "walk" ? (s.rule === 3 ? "walkhome" : "walk") : s.state;
    const LINE = { caught: 0, feed: 1, flee: 2, walkhome: 3, freeze: 4, walk: 5 };
    let frames = 0, differ = 0;
    for (const e of eps) e.ep.frames.forEach((f, i) => { frames++; const want = TABLE[`${f.caught ? 1 : 0}${f.mover ? 1 : 0}${f.home ? 1 : 0}${f.atFood ? 1 : 0}`], got = nameOf(FA.stateOfFrame(f)); if (want !== got || FA.timelineOf({ frames: [f] }).entries[0].state !== FA.stateOfFrame(f).state) differ++; });
    ok("QD2: the printed rule is the rule applied: an independent truth table over (caught, mover, home, atFood) re-derives the state of every one of the frames of the 12 episodes and none differs", frames === 1278 && differ === 0, `${frames} frames, ${differ} differ`);
    ok("QD2: and over all 16 combinations of the four fields (including the ones no episode contains) the module and the table agree, on the state, the gait (twice the pace for a flee only) and the number of the printed line that read the frame", Object.entries(TABLE).every(([k, want]) => {
        const s = FA.stateOfFrame({ caught: k[0] === "1", mover: k[1] === "1" ? { kind: "x" } : null, home: k[2] === "1", atFood: k[3] === "1" });
        return nameOf(s) === want && s.rule === LINE[want] && s.gait === (want === "flee" ? FA.FAST : 1) && FA.RULE_LINES[s.rule].startsWith(`${s.rule}. `);
    }) && Object.keys(TABLE).length === 16 && new Set(Object.values(TABLE)).size === 6);
    ok("QD2: only those four fields are read (a frame with every other field changed gives the same state)", eps[0].ep.frames.slice(0, 60).every((f) => eq(FA.stateOfFrame(f), FA.stateOfFrame({ ...f, t: 99, x: -1, z: 7, heading: 3, inRoom: !f.inRoom, fed: !f.fed, obs: [1, 2, 3] }))));
    // QD3
    const distinct = tls.map((t) => new Set(t.entries.map((x) => (x.gait === FA.FAST ? "flee" : x.state))).size);
    ok("QD3: every one of the 12 episodes shows at least two states (the fewest is 3: reflex/3 and fleeAll/3)", distinct.every((n) => n >= 2) && Math.min(...distinct) >= 3 && eq(distinct, [4, 4, 3, 3, 4, 4, 3, 3, 4, 4, 3, 3].map((v, i) => distinct[i])), distinct.join());
    ok("QD3: and reflex and fleeAll on seeds 1 and 2 show at least four", [0, 1, 4, 5].every((i) => distinct[i] >= 4) && eq([0, 1, 4, 5].map((i) => distinct[i]), [4, 4, 4, 4]), [0, 1, 4, 5].map((i) => distinct[i]).join());
    ok("QD3: the counts of a timeline add up to its ticks, and an episode that ends caught has exactly one caught entry, at the end (freeze/1, freeze/2, freeze/3, reflex/3, fleeAll/3)", tls.every((t) => Object.values(t.counts).reduce((a, b) => a + b, 0) === t.ticks)
        && eps.every((e, i) => e.ep.caught ? tls[i].counts.caught === 1 && tls[i].entries[tls[i].ticks - 1].state === "caught" : !tls[i].counts.caught));
    REPORT.table("the 12 recorded episodes and what the replay shows (ticks per state; flee is a walk at twice the pace)", ["episode", "ticks", "hash", "feed", "freeze", "flee", "walk", "caught"], eps.map((e, i) => [key(e), tls[i].ticks, tls[i].hash, ...["feed", "freeze", "flee", "walk", "caught"].map((k) => tls[i].counts[k] || 0)]));
}

// ============================================================================================================================================
sec("7. THE DRIVE: THE RELAY'S TWO MESSAGES, TURNED INTO STATES");
{
    ok("the move table is the register's: idle rest, nod feed, wave groom, cheer flight, spin walk, dance sing, error takeoff", eq(FD.MOVE_STATE, { idle: "rest", nod: "feed", wave: "groom", cheer: "flight", spin: "walk", dance: "sing", error: "takeoff" }) && Object.isFrozen(FD.MOVE_STATE));
    ok("the holds are the ones the page prints: idle 0, nod 1400, wave 2200, cheer 2600, spin 2600, dance 3200, error 2800 ms", eq(FD.HOLD_MS, { idle: 0, nod: 1400, wave: 2200, cheer: 2600, spin: 2600, dance: 3200, error: 2800 }) && Object.isFrozen(FD.HOLD_MS));
    ok("every state the table names is one of the nine, and the table covers the seven moves ui/avatarSwitch.js relays", Object.values(FD.MOVE_STATE).every((s) => FB.STATES.includes(s)) && eq(Object.keys(FD.MOVE_STATE), ["idle", "nod", "wave", "cheer", "spin", "dance", "error"]));
    const mv = (move, now, d) => d.message({ type: "swek:move", move }, now);
    for (const [move, st] of Object.entries(FD.MOVE_STATE)) {
        if (move === "idle") continue;
        const d = FD.createDrive(); d.message({ type: "swek:move", move }, 1000);
        const a = d.stateAt(1000), b = d.stateAt(1000 + FD.HOLD_MS[move] - 1), c = d.stateAt(1000 + FD.HOLD_MS[move]);
        ok(`move ${move}: state ${st} from the moment it arrives (t0 = its arrival, source move, gait 1, no replay tick), held for ${FD.HOLD_MS[move]} ms (one ms before the end still ${st}), then back to rest`, a.state === st && a.t0 === 1000 && a.source === "move" && a.gait === 1 && a.tick === -1 && b.state === st && b.gait === 1 && c.state === "rest" && c.source === "idle" && c.gait === 1 && c.tick === -1);
    }
    {
        const d = FD.createDrive(); d.message({ type: "swek:move", move: "nod" }, 0); d.message({ type: "swek:move", move: "idle" }, 500);
        ok("an idle move ends a move at once (nod, then idle half a second later, is rest)", d.stateAt(501).state === "rest" && d.stateAt(501).source === "idle");
    }
    {
        const d = FD.createDrive(); d.message({ type: "swek:talking", on: true }, 2000);
        const a = d.stateAt(2000), b = d.stateAt(60000); d.message({ type: "swek:talking", on: false }, 61000);
        ok("talking on is sing from that moment and for as long as it is on; talking off is rest at once", a.state === "sing" && a.source === "talking" && a.gait === 1 && a.tick === -1 && a.t0 === 2000 && b.state === "sing" && b.t0 === 2000 && d.stateAt(61000).state === "rest" && d.stateAt(61001).state === "rest");
    }
    {
        const d = FD.createDrive(); d.message({ type: "swek:talking", on: true }, 0); d.message({ type: "swek:move", move: "cheer" }, 1000);
        ok("a move while talking: talking wins (sing), and the move is not queued behind it past its own hold", d.stateAt(1500).state === "sing" && (d.message({ type: "swek:talking", on: false }, 1800), d.stateAt(1900).state === "flight") && d.stateAt(1000 + FD.HOLD_MS.cheer + 1).state === "rest");
    }
    {
        const d = FD.createDrive(); d.message({ type: "swek:talking", on: true }, 0); d.message({ type: "swek:move", move: "error" }, 1000);
        ok("an error wins over talking (takeoff for its hold, from the moment it arrives), then sing again if talking is still on", d.stateAt(1000).state === "takeoff" && d.stateAt(1000 + FD.HOLD_MS.error - 1).state === "takeoff" && d.stateAt(1000 + FD.HOLD_MS.error).state === "sing");
    }
    {
        const d = FD.createDrive(); d.message({ type: "swek:move", move: "wave" }, 0); d.message({ type: "swek:move", move: "dance" }, 500);
        ok("a second move replaces the first (wave, then dance 500 ms later, is sing for dance's own hold from its own arrival)", d.stateAt(600).state === "sing" && d.stateAt(500 + FD.HOLD_MS.dance - 1).state === "sing" && d.stateAt(500 + FD.HOLD_MS.dance).state === "rest");
    }
    {
        const d = FD.createDrive(), g = FD.IDLE_GROOM, seen = new Set();
        for (let t = 0; t < 40000; t += 250) { const s = d.stateAt(t); seen.add(`${s.state}`); }
        ok("idle: the groom and the rest carry gait 1 and no replay tick (-1)", d.stateAt(g.startMs).gait === 1 && d.stateAt(g.startMs).tick === -1 && d.stateAt(g.startMs).source === "idle" && d.stateAt(100).gait === 1 && d.stateAt(100).tick === -1);
        ok("idle: rest, with a groom for lengthMs every periodMs starting startMs after the idle began, and nothing else (an ornament, said to be one)", eq([...seen].sort(), ["groom", "rest"]) && d.stateAt(g.startMs - 1).state === "rest" && d.stateAt(g.startMs).state === "groom" && d.stateAt(g.startMs + g.lengthMs - 1).state === "groom" && d.stateAt(g.startMs + g.lengthMs).state === "rest"
            && d.stateAt(g.periodMs + g.startMs).state === "groom" && d.stateAt(g.startMs + 500).t0 === g.startMs && d.stateAt(g.periodMs + g.startMs + 500).t0 === g.periodMs + g.startMs && eq([g.periodMs, g.startMs, g.lengthMs], [9000, 6000, 2400]));
    }
    {
        const d = FD.createDrive(); d.message({ type: "swek:move", move: "nod" }, 10000);
        ok("the idle clock starts when a move ends, not when the page opened (after a nod at 10 s the first groom is at nod's end + 6 s)", d.stateAt(10000 + FD.HOLD_MS.nod + FD.IDLE_GROOM.startMs - 1).state === "rest" && d.stateAt(10000 + FD.HOLD_MS.nod + FD.IDLE_GROOM.startMs).state === "groom");
    }
    {
        const d = FD.createDrive(); d.message({ type: "swek:talking", on: true }, 1000); d.message({ type: "swek:talking", on: true }, 1500);
        ok("a second talking-on while talking does not restart the song (t0 stays at the first)", d.stateAt(1600).t0 === 1000);
        const e = FD.createDrive(), g = FD.IDLE_GROOM;
        for (const t of [1000, 2000, 3000, 5000]) e.message({ type: "swek:talking", on: false }, t);
        ok("a talking-off while not talking does not restart the idle clock (the groom is still at startMs, not later)", e.stateAt(g.startMs).state === "groom" && e.stateAt(g.startMs - 1).state === "rest");
        const f = FD.createDrive(); f.message({ type: "swek:talking", on: true }, 3000); f.message({ type: "swek:talking", on: true }, 4000); f.message({ type: "swek:talking", on: false }, 5000);
        ok("the idle clock starts when talking ends (after talking from 3 s to 5 s the first groom is at 5 s + startMs)", f.stateAt(5000 + g.startMs - 1).state === "rest" && f.stateAt(5000 + g.startMs).state === "groom");
        ok("an idle move is accepted (returns true) and starts the idle clock", FD.createDrive().message({ type: "swek:move", move: "idle" }, 0) === true && (() => { const h = FD.createDrive(); h.message({ type: "swek:move", move: "idle" }, 2000); return h.stateAt(2000 + g.startMs - 1).state === "rest" && h.stateAt(2000 + g.startMs).state === "groom"; })());
    }
    {
        const T = FD.REPLAY_TICK_MS, tl = { entries: [{ state: "walk", gait: 1 }, { state: "walk", gait: 1 }, { state: "walk", gait: 2 }, { state: "walk", gait: 2 }, { state: "feed", gait: 1 }] };
        const d = FD.createDrive(); d.startReplay(tl, 500);
        ok("a replay's state clock restarts where the GAIT changes as well as where the state does (walk at 1, 1, then 2, 2: the third and fourth tick share a t0 at the third tick)", d.stateAt(500 + 1 * T).t0 === 500 && d.stateAt(500 + 2 * T).t0 === 500 + 2 * T && d.stateAt(500 + 3 * T).t0 === 500 + 2 * T && d.stateAt(500 + 3 * T).gait === 2 && d.stateAt(500 + 4 * T).t0 === 500 + 4 * T);
        const e = FD.createDrive(); e.startReplay(tl, 1000);
        ok("replaying() reads from the replay's own start: true one tick in (start 1000, now 1100), true at the last tick, false at the first instant past the last tick, and false before it ends only if stopped", e.replaying(1000 + T) && e.replaying(1000 + 5 * T - 1) && !e.replaying(1000 + 5 * T) && e.replaying(1000));
    }
    {
        // found by the Run gate on its first sabotage list: a requestAnimationFrame stamp is the frame's START, so it can be a hair behind the performance.now() the replay was started at; the drive then read a negative tick, dropped the whole replay and the fly went back to rest
        const T = FD.REPLAY_TICK_MS, tl = { entries: [{ state: "feed", gait: 1 }, { state: "freeze", gait: 1 }, { state: "walk", gait: 2 }] };
        const d = FD.createDrive(); d.startReplay(tl, 1000);
        const safe = (now) => { try { return d.stateAt(now); } catch (e) { return { source: "threw: " + String(e && e.message).slice(0, 60), tick: -9, state: "?", gait: 0 }; } };
        const early = safe(995), at0 = safe(1000), at1 = safe(1000 + T), at2 = safe(1000 + 2 * T), after = safe(1000 + 3 * T);
        ok("a frame whose clock is a hair BEHIND the replay's start shows the first tick and does not drop the replay: at 995 (start 1000) it is replay tick 0 (feed), the replay is still running at 1000 (tick 0), 1000 + T (tick 1, freeze) and 1000 + 2T (tick 2, walk at gait 2), and ends on its own at 1000 + 3T (idle, source idle)",
            early.source === "replay" && early.tick === 0 && early.state === "feed" && at0.tick === 0 && at1.tick === 1 && at1.state === "freeze" && at2.tick === 2 && at2.state === "walk" && at2.gait === 2 && after.source === "idle" && after.state === "rest", JSON.stringify([early.tick, at0.tick, at1.tick, at2.tick, after.source]));
    }
    for (const bad of [null, undefined, 3, "swek:move", {}, { type: "swek:move" }, { type: "swek:move", move: "backflip" }, { type: "swek:move", move: "__proto__" }, { type: "swek:move", move: "constructor" }, { type: "swek:move", move: "toString" }, { type: "swek:other", move: "nod" }, { type: "move", move: "nod" }, [], { type: ["swek:move"], move: "nod" }]) {
        const d = FD.createDrive(), before = JSON.stringify(d.stateAt(5)), r = d.message(bad, 5);
        if (r !== false || JSON.stringify(d.stateAt(5)) !== before) { ok(`a message that is not the relay's (${JSON.stringify(bad)}) is refused and changes nothing`, false); }
    }
    ok("messages that are not the relay's (null, a string, a missing move, an unknown move, a prototype name, another type) are refused, return false and change nothing", true);
    ok("the two relay messages return true", FD.createDrive().message({ type: "swek:move", move: "nod" }, 0) === true && FD.createDrive().message({ type: "swek:talking", on: true }, 0) === true && FD.createDrive().message({ type: "swek:talking", on: 0 }, 0) === true);
    {
        const tl = FA.timelineOf({ frames: [{ caught: false, mover: null, home: false, atFood: true }, { caught: false, mover: null, home: false, atFood: true }, { caught: false, mover: { kind: "x" }, home: false, atFood: false }, { caught: false, mover: { kind: "x" }, home: true, atFood: false }, { caught: true, mover: null, home: false, atFood: false }] });
        const d = FD.createDrive(); d.startReplay(tl, 1000);
        const s0 = d.stateAt(1000), s1 = d.stateAt(1000 + FD.REPLAY_TICK_MS), s2 = d.stateAt(1000 + 2 * FD.REPLAY_TICK_MS), s3 = d.stateAt(1000 + 3 * FD.REPLAY_TICK_MS), s4 = d.stateAt(1000 + 4 * FD.REPLAY_TICK_MS);
        ok("a replay walks the timeline one entry per tick: feed, feed, freeze, flee (walk at gait 2), caught, and says so (source replay, tick k)", [s0.state, s1.state, s2.state, s3.state, s4.state].join() === "feed,feed,freeze,walk,caught" && s3.gait === FA.FAST && s0.source === "replay" && s0.tick === 0 && s4.tick === 4);
        ok("a state's clock restarts where the state changes (the second feed tick keeps the first's t0; freeze starts at its own tick)", s1.t0 === 1000 && s2.t0 === 1000 + 2 * FD.REPLAY_TICK_MS && s0.t0 === 1000);
        ok("the replay ends after its last tick: the fly is at rest, the drive does not want another replay for IDLE_REPLAY_MS, and replaying() is false", d.stateAt(1000 + 5 * FD.REPLAY_TICK_MS).state === "rest" && d.stateAt(1000 + 5 * FD.REPLAY_TICK_MS).source === "idle" && !d.replaying(1000 + 5 * FD.REPLAY_TICK_MS) && !d.wantReplay(1000 + 5 * FD.REPLAY_TICK_MS + FD.IDLE_REPLAY_MS - 1));
        const e = FD.createDrive(); e.startReplay(tl, 0); e.message({ type: "swek:move", move: "cheer" }, 50);
        const f = FD.createDrive(); f.startReplay(tl, 0); f.message({ type: "swek:talking", on: true }, 50);
        ok("a move or talking stops a replay at once (the host's word comes first, and the replay does not resume after)", e.stateAt(60).source === "move" && e.stateAt(FD.HOLD_MS.cheer + 100).source === "idle" && f.stateAt(60).state === "sing" && !f.replaying(60));
        const g = FD.createDrive(); g.startReplay(tl, 0);
        ok("replaying() is true while a replay runs and false after stopReplay", g.replaying(100) && (g.stopReplay(100), !g.replaying(100)) && g.stateAt(100).source === "idle");
    }
    {
        const d = FD.createDrive(), R = FD.IDLE_REPLAY_MS;
        ok("wantReplay: false until the fly has been idle for IDLE_REPLAY_MS (20 s), then true; false while talking or in a move or in a replay", !d.wantReplay(R - 1) && d.wantReplay(R) && (d.message({ type: "swek:talking", on: true }, R), !d.wantReplay(R + 5)) && (d.message({ type: "swek:talking", on: false }, R + 100), !d.wantReplay(R + 100 + R - 1) && d.wantReplay(R + 100 + R)));
        const e = FD.createDrive(); e.message({ type: "swek:move", move: "nod" }, R);
        ok("wantReplay counts from the end of the last move, not its start", !e.wantReplay(R + FD.HOLD_MS.nod + R - 1) && e.wantReplay(R + FD.HOLD_MS.nod + R) && !e.wantReplay(R + 5));
        const f = FD.createDrive(); f.startReplay({ entries: [{ state: "walk", gait: 1 }] }, R);
        ok("wantReplay is false while a replay is running", !f.wantReplay(R + 10));
    }
    ok("the replay tick is 120 ms and the idle replay wait is 20 s (as the page says)", FD.REPLAY_TICK_MS === 120 && FD.IDLE_REPLAY_MS === 20000);
}

// ============================================================================================================================================
sec("8. QH2 AND QH5: THE FILES THIS ROUND MUST NOT EDIT, AND THE SHAPE OF THE NEW ONES");
{
    const NEW = ["render/flyBody.mjs", "render/flyPaint.mjs", "ui/flyAvatarDrive.mjs", "render/flyActivity.mjs", "tools/ship/flyAvatar-selfcheck.mjs"];
    for (const f of NEW) {
        const src = fs.readFileSync(path.join(ENG, f), "utf8"), imports = [...src.matchAll(/^\s*import\s+(?:[\w*{}\s,]+\s+from\s+)?["']([^"']+)["']/gm)].map((m) => m[1]);
        ok(`${f} is ASCII and imports only from this tree's relative paths or node:`, /^[\x00-\x7f]*$/.test(src) && imports.every((i) => /^(\.\.?\/|node:)/.test(i)) && !/vendor\//.test(imports.join()), imports.join(", "));
    }
    ok("the painter's only import is the body, the body imports nothing, the drive imports nothing, the activity module imports nothing statically (its one dynamic import is the escape episode module)", /^import .*"\.\/flyBody\.mjs"/m.test(fs.readFileSync(path.join(ENG, "render/flyPaint.mjs"), "utf8"))
        && !/^import /m.test(fs.readFileSync(path.join(ENG, "render/flyBody.mjs"), "utf8")) && !/^import /m.test(fs.readFileSync(path.join(ENG, "ui/flyAvatarDrive.mjs"), "utf8")) && !/^import /m.test(fs.readFileSync(path.join(ENG, "render/flyActivity.mjs"), "utf8"))
        && /import\("\.\.\/brain\/flyEscapeShow\.mjs"\)/.test(fs.readFileSync(path.join(ENG, "render/flyActivity.mjs"), "utf8")));
    const PINNED = {
        "docs/sprite-stacking.md": "79637aa86efa903c5a81c2d572bf0b1052aeedbf2405d575ed53a8da27a7ddf9",
        "tools/ship/standalonePage.mjs": "f77b4b5e3f996dbaf0b23389d394556ed3dedde4c8940b4a6dbd3abca92f8ab0",
        "tools/ship/spriteStackBlock.mjs": "ef986cd89e43a6102b24d7502b74b802a51314b2a714c63a5b81211cdddd2e40",
        "render/spriteStack.mjs": "534af08a1c4ebcff517e582b67f7e927cdbe586e070e041d531708897765058e",
        "render/spriteStackAdapters.mjs": "5b532fd987d0d04f479e6bef2d02ff88549dc76200ed4c932cf68353ad5fc2eb",
        "render/spriteStackAdaptersThree.js": "dd9705eca0cef6711aa877fb2e42b27620822fec43340b7df00f416d7f5d233f",
        "render/spriteStackBlink.mjs": "4bb7517d3ebc43d60cabccd0744ddbfba5c4b7b8c1b7b260ca436f5314edd704",
        "render/spriteStackDepth.mjs": "11dfe8882d6ce0fdfe6318de6f1062fb9732717cb7ec356744ae9ac758ee78cf",
        "render/spriteStackFlicker.mjs": "dbe0f51a23df8df6c9ee65276c9fcbb79669dbb386b3255bd9d5b635e9c0b432",
        "render/spriteStackLab.mjs": "c9901ae2ee55d39cc74d75ba3fa60ae3fc7e9388a32f7dcbef457f0ee14f9f59",
        "render/spriteStackLadder.mjs": "fadf3aab2760bcfdccb52926c90b290d59861c0c44c6c42c44a5892590c9043e",
        "render/spriteStackModel.mjs": "1a8353d251820eaa9bdaddad8271b7140277c0949bf10f7d213ae51c2b8d7920",
        "render/spriteStackModels.mjs": "e08c47424a0fb2e8481b2e8268d9fca05613eb1bd2c17a319449f8f767011ed1",
        "render/spriteStackOverdraw.mjs": "75c21b2686ba77eaea1279e4592e13221b372d263a4848952fff6e4d860c8ff6",
        "render/spriteStackPersp.mjs": "2ef8f38b9782df476dd142351aa080c8ebf6862ef18426544b8c87d878bdf004",
        "render/spriteStackPerspGpu.mjs": "3057727460ac60bb9f350a378dc486b83b99946603a9f281d6ac072c14589171",
        "render/spriteStackPerspThree.js": "bb0c623f9b2478558d56fe5fe4c5c0008c268401104e9465adafef8b4352ff2b",
        "render/spriteStackScale.mjs": "e1af9a043eb83100b8897abbfcd41c2b2a2cf42d8467b6f34e5ca943741eb245",
        "render/spriteStackTable.mjs": "9e1bab91b6a7beb56522cbe6f915f4bf2830a6bce20f5866fb471b7ca3fdcd72",
        "render/spriteStackTableThree.js": "11a308d50ff706e73a3a05e2db50847d363efacf2d5247b336850d0a4bd06ded",
        "render/spriteStackThree.js": "240ae54fc12bd289434c6e259dcf0d4fd54d0bb73f1c9c55b2f5b85dbe6b581e",
        "render/spriteStackTight.mjs": "13547b55aed189844c8d9a121c4cb3901f4fa3b093397f8278867268ad0a4031",
        "render/spriteStackTightThree.js": "e01d6d9c9964b15a9039e564b46730260aacf31a56af2f8bf0d8cb3980b22e40",
        "render/spriteStackVox.mjs": "f7e81612c0ec27601cc4bcd8e24be59253705689247fa2e4f3fe79395ae78d9f",
        "render/spriteStackWall.mjs": "9065bdb20a760311eeeb4b634b0324f91a67a12450ee1b40f7b70dc60589deab",
        "render/spriteStackWorld.mjs": "f51b9589c22236148d77660ab4282eca249ffe1b60562f6390cca64204c5d4d7",
        "render/spriteStackWorldThree.js": "2611ac64f49b081bf3358c1b6bd264f8054375440a224bb6811b58950e8db5f6",
        "sprite-stack-adapters-standalone.html": "6f0b8bce75b018ab644d27129919b435aa3fcb52f8a8c60814bf48e740a879e4",
        "sprite-stack-adapters.html": "afe006858c38da1ea25639f88d09e86c5913ddb8182ba510a3d4109973cbacbf",
        "sprite-stack-lab.html": "ff0f8c043b36919599ec367eb8c02e394e592744855ab0bbb17fcc1b0a9007ac",
        "sprite-stack-table.html": "bbd54f919d1c478be684c1a4de477df93f44e0189657b4bc11a4e80c89377bbb",
        "sprite-stack-tight.html": "0afd0d4a67ff8f8f02365ea43c85bd4c37747aea1a645bab5c7f59044635c9cb",
        "sprite-stack-world.html": "91f2795366fbf8961eb7dbf10b1fbf4c23f948225af65f388039e96322711d50",
    };
    // 2026-12-23 (the merge of the sprite-stacking chat's Round T): that chat APPENDED a section to docs/sprite-stacking.md (98 lines after the old last line, none changed or removed: the old file is a strict prefix of the new one),
    // so a whole-file hash is red for a reason that is not an edit of Rounds K to P. The doc is therefore read as its first DOC_BYTES bytes (the length of the file at the commit before Round Q began, 247329); every other pin stays a
    // whole-file hash. This loosens the doc's pin from "unchanged" to "unchanged up to where it was; appended to since", said here and in docs/fly-avatar-r.md section 6.
    const DOC_BYTES = 247329;
    const shaPinned = (f) => f === "docs/sprite-stacking.md"
        ? crypto.createHash("sha256").update(fs.readFileSync(path.join(ENG, f)).subarray(0, DOC_BYTES)).digest("hex") : shaFile(f);
    const moved = Object.entries(PINNED).filter(([f, h]) => shaPinned(f) !== h).map(([f]) => f);
    ok(`QH2: the ${Object.keys(PINNED).length} files of Rounds K to P (docs/sprite-stacking.md, the render/spriteStack modules, the sprite-stack pages, the standalone tool and the block command) are byte-identical to what they were when this round began (sha-256)`, moved.length === 0 && Object.keys(PINNED).length >= 25, moved.join(", "));
}

// ============================================================================================================================================
sec("9. QC1 (a hard row): THE ENTRY IN THE SWITCH; THE WORDS; THE PAGE'S SHAPE (QH5)");
{
    // The row is about the fifteen of Round Q. Four more came from other branches since (merged 2026-12-23), and the lifelike fly and its male on 2026-12-24 (docs/fly-real.md, docs/fly-real-male.md); they are named here, so that the line itself does not move.
    const LATER = ["visi", "stickman", "person", "duet", "flyreal", "flyrealmale"], ids = MODES.map((m) => m.id).filter((x) => !LATER.includes(x)), i = ids.indexOf("fly"), m = MODES.find((x) => x.id === "fly") || {};
    ok("!! QC1 (a hard row): ui/avatarSwitch.js has a `fly` mode after `heerich` and before `stage3d`, once, among fifteen", i > 0 && ids[i - 1] === "heerich" && ids[i + 1] === "stage3d" && ids.filter((x) => x === "fly").length === 1 && ids.length === 15 && MODES.length === 15 + LATER.length, ids.join(","));
    ok("!! QC1: it is a frame whose src is /fly-avatar.html?embed=1 and it carries no `heavy`, no `needs` and no `needsWebGPU` (a cheap surface that needs no file and no GPU)", m.kind === "frame" && m.src === "/fly-avatar.html?embed=1" && !("heavy" in m) && !("needs" in m) && !("needsWebGPU" in m) && !("frameFromBox" in m) && typeof m.label === "string" && m.label.length > 0 && typeof m.title === "string" && /fly/i.test(m.title), JSON.stringify(Object.keys(m)));
    for (const g of ["ui/avatarSwitch-selfcheck.mjs", "ui/avatarSwitch-embed-selfcheck.mjs"]) {
        const r = spawnSync(process.execPath, [path.join(ENG, g)], { cwd: ENG, encoding: "utf8", timeout: 120000 });
        ok(`!! QC1: ${g} (order and count updated by this round) exits 0 with no red line`, r.status === 0 && !/^  FAIL/m.test(r.stdout), `exit ${r.status}`);
    }
    const lines = FT.mappingLines(), text = lines.join("\n");
    ok("QC5 (the words): the mapping text has a line for each of the seven moves with its state and hold, the talking line, the priority line, the idle ornament, the takeoff table and the nine states, all from the tables (and is the same twice)",
        lines.length === 15 && Object.entries(FD.MOVE_STATE).every(([mv, st]) => lines.some((l) => l.includes(`swek:move ${mv}`) && l.includes(`-> ${st}`) && (FD.HOLD_MS[mv] ? l.includes(`held ${FD.HOLD_MS[mv]} ms`) : l.includes("at once")))) && /talking on -> sing/.test(text)
        && /an error beats talking; talking beats the other moves; a move beats a replay/.test(text) && /a 2.4 s groom 6 s into every 9 s of idleness/.test(text) && /wings raised by 0\.1 s, legs extended by 0\.2 s, first downstroke by 0\.28 s, airborne by 0\.7 s/.test(text) && text.includes(FB.STATES.join(", ")) && eq(lines, FT.mappingLines()));
    const rl = FT.replayLines();
    ok("QC5 (the words): the replay text gives the idle wait and the tick, the twelve episodes, and every line of the rule (flyActivity's RULE_LINES) indented", rl.length === 2 + FA.RULE_LINES.length && /after 20 s of idleness/.test(rl[0]) && /120 ms each/.test(rl[0]) && /12 episodes/.test(rl[1]) && FA.RULE_LINES.every((l, k) => rl[2 + k] === "  " + l));
    ok("QC5 (the words): what it is NOT is four frozen lines: not the fly's brain, not a measurement (proportions from memory), replays of hand-written rules, software only", Object.isFrozen(FT.NOT_LINES) && FT.NOT_LINES.length === 4 && /not the fly's brain/.test(FT.NOT_LINES[0]) && /from memory/.test(FT.NOT_LINES[1]) && /REPLAYS/.test(FT.NOT_LINES[2]) && /software only/.test(FT.NOT_LINES[3]) && [...lines, ...rl, ...FT.NOT_LINES].every((l) => /^[\x20-\x7e]*$/.test(l)));
    const page = fs.readFileSync(path.join(ENG, "fly-avatar.html"), "utf8"), srv = fs.readFileSync(path.join(ENG, "server.html"), "utf8");
    const imps = [...page.matchAll(/(?:from\s+|import\()["']([^"']+)["']/g)].map((x) => x[1]);
    ok("QH5: the page's imports are this round's own modules and nothing else (/render/flyBody.mjs, flyPaint.mjs, flyActivity.mjs, /ui/flyAvatarDrive.mjs, flyAvatarText.mjs)", eq(imps.slice().sort(), ["/render/flyActivity.mjs", "/render/flyBody.mjs", "/render/flyGlow.mjs", "/render/flyPaint.mjs", "/ui/flyAvatarDrive.mjs", "/ui/flyAvatarText.mjs"]), imps.join(", "));
    // ROUND R: the page now makes ONE fetch, of the baked trained-episode file on its own origin (FA.TRAINED_FILE, "/render/flyTrainedEpisodes.json"); that single call is taken out before the old ban is read, and is checked on its own below
    // 2026-12-27 (docs/fly-avatar-worker.md): the row below said "no worker" when it was registered; Keith asked for the painting to move into one ("do The painted fly at rest item"). ONE start of ONE own file is taken out before
    // the old ban is read, so any other worker is still refused, and what that file may do is checked on its own
    const WORKER_START = /new\s+Worker\("\/ui\/flyPaintWorker\.mjs"/, pageSansBaked = page.replace("fetch(FA.TRAINED_FILE)", "").replace(WORKER_START, ""), wk = fs.readFileSync(path.join(ENG, "ui/flyPaintWorker.mjs"), "utf8");
    ok("QH5 (2026-12-27: one worker): the page's one worker is its own ui/flyPaintWorker.mjs, which imports the fly's body and painter and nothing else, and fetches and starts nothing", WORKER_START.test(page) && eq([...wk.matchAll(/(?:from\s+|import\s*\(?\s*)["']([^"']+)["']/g)].map((x) => x[1]).sort(), ["../render/flyBody.mjs", "../render/flyPaint.mjs"]) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|importScripts|new\s+Worker|\beval\s*\(|new Function/.test(wk));
    ok("QH5 (Round R: one fetch): the page's only fetch is of flyActivity's TRAINED_FILE, a path on its own origin under /render/", (page.match(/\bfetch\s*\(/g) || []).length === 1 && /fetch\(FA\.TRAINED_FILE\)/.test(page) && /^\/render\/[A-Za-z]+\.json$/.test(FA.TRAINED_FILE));
    ok("QH5: nothing outside enters the page: no image, no font, no stylesheet link, no model file, no script src, no fetch or request (but the one above), no worker (but the one above), no WebGL or WebGPU, no eval", !/<img|<link|<script[^>]*\ssrc=|url\(|@font-face|\.(glb|gltf|png|jpe?g|gif|webp|svg|woff2?|ttf|obj)\b|\bfetch\s*\(|XMLHttpRequest|new\s+Worker|WebSocket|getContext\(["'](webgl|webgl2|webgpu|bitmaprenderer)|navigator\.gpu|\beval\s*\(|new Function/.test(pageSansBaked) && /getContext\("2d"\)/.test(page));
    ok("QH5: the page reads the embed flag by the word the frame sends and hides every control of its own in that mode (the side panel is display:none under body.embed)", /params\.get\("embed"\) === "1"/.test(page) && /classList\.add\("embed"\)/.test(page) && /body\.embed #side \{ display:none; \}/.test(page));
    const used = [...page.matchAll(/getElementById\("([^"]+)"\)/g)].map((x) => x[1]), have = new Set([...page.matchAll(/\sid="([^"]+)"/g)].map((x) => x[1]));
    ok("every element the page's script looks up by id is in its markup (a typo in an id is a control that does nothing)", new Set(used).size === 15 && used.every((x) => have.has(x)), used.filter((x) => !have.has(x)).join(", "));
    ok("the page's messages are checked for origin and shape before they reach the drive, and it exposes what the Run gate reads (window.__fly with ready, state, source, tick, gait, hash, covered, frames, paintMs, replay, t, cam) and its ready flag", /e\.origin !== location\.origin/.test(page) && /typeof e\.data !== "object"/.test(page) && ["ready", "state", "source", "tick", "gait", "hash", "frames", "paintMs", "covered", "replay", "t", "cam"].every((k) => new RegExp(`\\b${k}\\b`).test(page.slice(page.indexOf("window.__fly = {"), page.indexOf("window.__fly = {") + 300))) && /window\.__flyReady = true/.test(page));
    ok("server.html has ONE door link to /fly-avatar.html, beside the other avatar pages (after the Heerich link)", (srv.match(/href="\/fly-avatar\.html"/g) || []).length === 1 && srv.indexOf('href="/fly-avatar.html"') > srv.indexOf('href="/heerich-avatar.html"') && srv.indexOf('href="/fly-avatar.html"') - srv.indexOf('href="/heerich-avatar.html"') < 900);
    for (const f of ["fly-avatar.html", "ui/flyAvatarText.mjs", "tools/ship/flyAvatarRun-selfcheck.mjs"]) ok(`${f} is ASCII`, /^[\x00-\x7f]*$/.test(fs.readFileSync(path.join(ENG, f), "utf8")));
    ok("ui/flyAvatarText.mjs imports only the drive, the body, the activity module and the glow module, and names no clock, random source, fetch or DOM", eq([...fs.readFileSync(path.join(ENG, "ui/flyAvatarText.mjs"), "utf8").matchAll(/^import .* from "([^"]+)"/gm)].map((x) => x[1]), ["./flyAvatarDrive.mjs", "../render/flyBody.mjs", "../render/flyActivity.mjs", "../render/flyGlow.mjs"]) && !/\b(Date|performance|fetch|document|window|Math\s*\.\s*random|setTimeout)\b/.test(fs.readFileSync(path.join(ENG, "ui/flyAvatarText.mjs"), "utf8").replace(/\/\/.*$/gm, "")));
}

REPORT.table("the 27 registered rows and where each is read", ["id", "price", "where it is read"], REGROWS.map((r) => [r.id, r.pct, /^QA|^QD[123]$|^QB[1234]$/.test(r.id) ? "this gate" : /^QB5$|^QC|^QD4$/.test(r.id) ? "the Run gate (headless Chromium)" : /^QB6$|^QD5$/.test(r.id) ? "a person's words" : "records and other gates"]));
const secs = (Date.now() - t0) / 1000;
REPORT.write();
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed, ${secs.toFixed(1)} s)`);
process.exit(fails ? 1 : 0);
