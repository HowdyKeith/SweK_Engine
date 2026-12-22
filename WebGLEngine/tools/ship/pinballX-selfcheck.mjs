#!/usr/bin/env node
// WebGLEngine/tools/ship/pinballX-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The gate of round V's simulator half (brain/VPX_LOOP_V_WIP.md, registered at 9e9425ea9
// before any code). Run: node tools/ship/pinballX-selfcheck.mjs   (about half a minute: it plays a few balls on each VX audit table; it trains nothing).
//
// WHAT THIS GATE GUARDS: the register's text (its sha as committed); VX against the register's section 1 (every wall point at y 30 or above moved up by 15 and no other, the top wall at 54,
// gravity drawn in 32 to 40, bumpers in y 14 to 46 and round 6's x range with round 6's gap, the launch 58.8 + 22.4 x plunger with 1.4 times the seed's jitter, the relaunch at full strength,
// the cap 84, the tables from mulberry32(7000 + k) and none of them round 6's); round 6's file and tables untouched (by their sha); round U's yardstick reading each VX audit table's own
// gravity back within 5 percent (section 5, step 2); a ball reaching the top; the environment and the brain's ball the same play to the bit; the recipe as round 8's at limit 60; the
// validation and audit balls; the record checks on whole and broken records; VR and VA's rule and words; the command's arguments.
//
// SABOTAGES (35, each one edit, the gate run, the file restored and its md5 checked; red counts in brackets; logged AFTER they were run, while the training ran from its own worktree):
//   in brain/pinball/pinballVariantX.mjs: Y01 the raise 14 (1), Y02 the raise from y 35 (1), Y03 gravity from 30 (2), Y04 bumpers to y 45 (1), Y05 the scale 1.5 (3), Y06 round 6's seed base
//   (1), Y07 the jitter not scaled (1), Y08 a relaunch at the player's strength (1), Y09 round 1's cap (4), Y10 gravity 36 on every table (1), Y11 the flippers not moved by the gap (1), Y12 no gap
//   between bumpers (1), Y13 the right inlane not moved by the gap (3, after the mend below), Y31 a node: import (1), Y35 the gap drawn before the gravity (2, after the mend below);
//   in tools/ship/pinballX.mjs: Y14 99 iterations (1), Y15 limit 600 (4), Y16 the environment's table one seed off (1, after the mend), Y17 the brain's ball launched at full strength (1), Y18 SCRIPTED
//   told table 501's flippers on every table (1, after the mend), Y19 validation from 880002 (1), Y20 the audit tables dealt round robin (1), Y21 p equal to alpha a difference (1), Y22 the
//   direction swapped (1), Y23 a brain on another simulation passed (1), Y24 no repeat passed (1), Y25 the audit by any brain passed (1), Y26 only SCRIPTED's balls checked (1), Y27 VR on the
//   validation mean alone (1), Y28 a failed check still read (1), Y29 VA's minimum 1,201 (1), Y32 four jobs by default (1), Y33 trained on round 8's environment (1, after the mend), Y34 L600's sha
//   not checked (1, after the mend); in the register: Y30 one word changed (1).
//   FOUND ON THE SWEEP, said plainly: Y13, Y16, Y18, Y33, Y34 and Y35 went 0 red at first (nothing checked the right inlane, the environment's own table, which table SCRIPTED was told, which
//   environment trained, L600's sha in the players' record, or pinned the tables). Mended with checks for each, and the VX validation and audit tables pinned by their sha as drawn when the
//   training started; all six went red on the re-run. No survivor is left. (A first sweep was void: two sweeps ran at once and their edits collided; it was discarded and run again alone.)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as VX from "../../brain/pinball/pinballVariantX.mjs";
import * as X from "./pinballX.mjs";
import * as P8 from "./pinball8.mjs";
import * as U from "../../brain/vpxLoopU.mjs";
import { makeVariant, scriptedOn, BUMPER_X, BUMPER_GAP } from "../../brain/pinball/pinballVariant.mjs";
import { WALLS3 } from "../../brain/pinball/pinballTable3.mjs";
import { R } from "../../brain/pinball/pinballSim.mjs";
import { FlightPolicy, trainDockES } from "../../brain/rl/dockPolicy.js";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const sha = (b) => createHash("sha256").update(b).digest("hex"), J = JSON.stringify;
let n = 0, fails = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  (" + detail + ")" : ""}`); };
const near = (a, b, tol = 1e-9) => Number.isFinite(a) && Math.abs(a - b) <= tol;
export const REGISTER_V_SHA = "91b547600aede77641defa987da1af4dca3afe4aebb95478a5a4afbb570d9c7c";

console.log("1. the register");
ok("!! the register is the committed text (sha256 as at 9e9425ea9, up to its section 6) -- not edited after the code", () => {
    const t = fs.readFileSync(path.join(ENG, "brain", "VPX_LOOP_V_WIP.md"), "utf8"), cut = t.indexOf("\n## 6.");
    return sha(cut < 0 ? t : t.slice(0, cut + 1)) === REGISTER_V_SHA;
});

console.log("\n2. VX is the register's section 1");
ok("!! every wall point at y 30 or above moved up by 15, every other point unchanged; the top wall at 54, the side walls to 49.5, the lane's inner wall to 48", () =>
    VX.WALLS_X.length === WALLS3.length && WALLS3.every((w, i) => [0, 1, 2, 3].every((c) => VX.WALLS_X[i][c] === (c % 2 === 1 && w[c] >= 30 ? w[c] + 15 : w[c])))
    && Math.max(...VX.WALLS_X.flatMap((w) => [w[1], w[3]])) === 54 && VX.WALLS_X.some((w) => J(w) === J([0, 0, 0, 49.5])) && VX.WALLS_X.some((w) => J(w) === J([18.6, 1.5, 18.6, 48])));
ok("!! the numbers: gravity 32 to 40, bumpers y 14 to 46, seed base 7000, scale 1.4, launch 58.8 + 22.4, cap 84", () =>
    J(VX.G_RANGE_X) === "[32,40]" && J(VX.BUMPER_Y_X) === "[14,46]" && VX.VARIANT_SEED_X === 7000 && VX.SCALE_X === 1.4 && near(VX.LAUNCH_MIN_X, 58.8, 1e-9) && near(VX.LAUNCH_SPAN_X, 22.4, 1e-9) && near(VX.MAX_SPEED_X, 84, 1e-9) && VX.H_X === 55);
const TABS = Array.from({ length: 300 }, (_, i) => VX.makeVariantX(i + 1));
ok("!! 300 VX tables: gravity inside 32 to 40 (and spread across it), bumpers inside x 2.5 to 16.5 and y 14 to 46 with round 6's gap between, flippers and walls moved by the gap", () => {
    const gs = TABS.map((t) => t.g);
    return gs.every((g) => g >= 32 && g <= 40) && Math.min(...gs) < 32.5 && Math.max(...gs) > 39.5
        && TABS.every((t) => t.bumpers.every((b) => b.x - b.r >= BUMPER_X[0] - 1e-9 && b.x + b.r <= BUMPER_X[1] + 1e-9 && b.y - b.r >= 14 - 1e-9 && b.y + b.r <= 46 + 1e-9)
            && t.bumpers.every((a, i) => t.bumpers.every((b, j) => i === j || Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r + BUMPER_GAP - 1e-9)))
        && TABS.some((t) => t.bumpers.some((b) => b.y > 35)) && TABS.every((t) => t.flippers[0].side === "left" && near(t.flippers[0].x, 4.9 - t.gap, 1e-9) && near(t.flippers[1].x, 13.7 + t.gap, 1e-9)
            && t.walls.some((w) => J(w) === J([0, 8.5, 4.6 - t.gap, 4.6])) && t.walls.some((w) => J(w) === J([18.6, 8.5, 14 + t.gap, 4.6])));
});
ok("!! a VX table is drawn the same every time, from its own seed, and is none of round 6's", () =>
    J(VX.makeVariantX(507)) === J(VX.makeVariantX(507)) && J(VX.makeVariantX(507)) !== J(VX.makeVariantX(508)) && Array.from({ length: 12 }, (_, i) => 501 + i).every((k) => VX.makeVariantX(k).g !== makeVariant(k).g));
ok("!! the VX validation and audit tables are the ones drawn when the training started (by their sha)", () =>
    sha(J(Array.from({ length: 12 }, (_, i) => VX.makeVariantX(501 + i)))) === "90a7801ad5ece3332fce2c319eaba2313754d89cef1e964eca864c566c67b2d6" && sha(J(Array.from({ length: 10 }, (_, i) => VX.makeVariantX(341 + i)))) === "b00d9a43eedc51041953ce147bcbd1c71d7393d4058f1f12d24fcf4bad2b2062");
ok("!! round 6's file and its audit tables are untouched (by their sha)", () =>
    sha(fs.readFileSync(path.join(ENG, "brain", "pinball", "pinballVariant.mjs"))) === "81931eb8bf68d2c17e42f6ad1055b02799cf6908233050ebad9c2b6739e73831"
    && sha(J(Array.from({ length: 12 }, (_, i) => makeVariant(501 + i)))) === "b3f1d7d69395579bbe7c54bd263c772b2ea9c20edf99230aa618dc5ed25386d0");
ok("!! the launch: the first at 58.8 + 22.4 x 0.5 + 1.4 x the seed's jitter (so within 2.1), a ball back down the lane at full strength", () => {
    const t = VX.makeVariantX(501), launches = [];
    for (let seed = 1; seed <= 40; seed++) { const s = new VX.PinballSimX({ table: t, seed, strength: 0.5, timeLimit: 60 }); launches.push([s.jitter, s.vy, s]); }
    const first = launches.every(([j, vy, s]) => s.launches === 1 && vy === 58.8 + 22.4 * 0.5 + 1.4 * j && Math.abs(1.4 * j) <= 2.1 + 1e-9), s = launches[0][2];
    const v0 = 58.8 + 22.4 * 0.5 + 1.4 * launches[0][0]; s.x = 19.3; s.y = 1.5 + R + 0.1; s.vx = 0; s.vy = -1; s.launch(); const again = s.vy === 58.8 + 22.4 * 1 + 1.4 * launches[0][0];
    return first && again && near(launches[0][1], v0, 1e-9) && Math.max(...launches.map(([j]) => Math.abs(j))) > 1.2;
});
ok("!! the cap: a ball at 200 units/s leaves one step at 84", () => { const s = new VX.PinballSimX({ table: VX.makeVariantX(501), seed: 1, strength: 0.5, timeLimit: 60 }); s.x = 10; s.y = 25; s.vx = 120; s.vy = 160; s.launches = 1; s.substep(false, false); return near(Math.hypot(s.vx, s.vy), 84, 1e-6); });

console.log("\n3. VX plays as measured");
const ref = (k, balls) => { const t = X.tableX(k), c = scriptedOn(t), out = []; let maxY = 0; for (let i = 0; i < balls; i++) { const s = new VX.PinballSimX({ table: t, seed: 1020001 + 100 * (k - 501) + i, strength: 0.5, timeLimit: 60 }); out.push(U.simSample(s, i)); while (!s.done) { const [l, r] = c(s.observe(), s); s.tick(l, r); out.push(U.simSample(s, i)); maxY = Math.max(maxY, s.y); } } return { samples: out, maxY, t }; };
const READ = X.AUDIT_TABLES.map((k) => { const r = ref(k, 3), m = U.measure(r.samples, () => r.t.flippers); return { k, g: r.t.g, read: m.gravity.g, kept: m.gravity.kept, maxY: r.maxY }; });
ok("!! round U's yardstick reads each VX audit table's own gravity back within 5 percent (SCRIPTED, 3 balls a table)", () => READ.every((r) => near(r.read, r.g, 0.05 * r.g)), READ.map((r) => `${r.k} ${r.g.toFixed(2)}/${Number(r.read).toFixed(2)}`).join(", "));
ok("!! SCRIPTED in the audit is told its own table's flippers: ruleBallX replays table 507's first ball as the yardstick's SCRIPTED played it", () => {
    const t = X.tableX(507), c = scriptedOn(t), s = new VX.PinballSimX({ table: t, seed: 1020601, strength: 0.5, timeLimit: 60 }); while (!s.done) { const [l, r] = c(s.observe(), s); s.tick(l, r); }
    const b = X.ruleBallX("SCRIPTED", t, 1020601), o = X.ruleBallX("SCRIPTED", X.tableX(507), 1020602), m = (() => { const t5 = X.tableX(501), c5 = scriptedOn(t5), q = new VX.PinballSimX({ table: t, seed: 1020602, strength: 0.5, timeLimit: 60 }); while (!q.done) { const [l, r] = c5(q.observe(), q); q.tick(l, r); } return Number(q.play.toFixed(6)); })();
    return b.seconds === Number(s.play.toFixed(6)) && b.points === s.points && o.seconds !== m;
});
ok("!! the ball reaches the new top (above y 50) on every audit table", () => READ.every((r) => r.maxY > 50), READ.map((r) => r.maxY.toFixed(1)).join(" "));
ok("!! the environment and brainBallX play one ball the same, to the bit (fixed weights, VX table 341, ball 880001)", () => {
    const p = new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3 }), w = Array.from(p.getParams(), (_, i) => Math.sin(i * 12.9898) * 0.5); p.setParams(Float32Array.from(w));
    const env = X.makeEnvX({ tableOf: () => X.tableX(341) }); let obs = env.reset(880001), info = null;
    for (let t = 0; t < X.RECIPE.maxSteps; t++) { const r = env.step(p.act(obs)); obs = r.obs; info = r.info; if (r.done) break; }
    const b = X.brainBallX(w, X.tableX(341), 880001);
    const env2 = X.makeEnvX(); obs = env2.reset(345); let info2 = null;
    for (let t = 0; t < X.RECIPE.maxSteps; t++) { const r = env2.step(p.act(obs)); obs = r.obs; info2 = r.info; if (r.done) break; }
    const b2 = X.brainBallX(w, VX.makeVariantX(345), 345);
    return Number(info.seconds.toFixed(6)) === b.seconds && info.points === b.points && info.end === b.end && b.seconds > 0 && Number(info2.seconds.toFixed(6)) === b2.seconds && info2.points === b2.points && env2.sim.table.k === 345;
});
ok("!! the recipe is round 8's at limit 60 (step limit 70 s of steps); eight trainer seeds; the champion is round 8's rule", () =>
    J({ ...X.RECIPE, maxSteps: undefined }) === J({ ...P8.RECIPE, maxSteps: undefined }) && X.RECIPE.maxSteps === 4200 && X.RECIPE.iters === 100 && X.RECIPE.pop === 48 && X.LIMIT === 60 && X.STRENGTH === 0.5 && J(X.BRAIN_SEEDS) === "[1,2,3,4,5,6,7,8]" && X.champion === P8.champion);
ok("!! a brain is trained on VX's environment (one tiny iteration through trainBrain is trainDockES with makeEnvX to the bit, and not with round 8's)", () => {
    const tiny = { ...X.RECIPE, iters: 1, pop: 2, trainEps: 1, batteryEps: 1 }, a = X.trainBrain(1, tiny), b = trainDockES({ ...tiny, envFactory: X.makeEnvX, seed: 1, obsDim: 6, actDim: 3 }), c = trainDockES({ ...tiny, envFactory: P8.makeEnv, seed: 1, obsDim: 6, actDim: 3 });
    return a.weightsHash === X.hashWeights(Array.from(b.params)) && J(a.history) === J(b.history) && J(c.history) !== J(b.history);
});
ok("!! the balls: validation 880001 to 880100 on 341 + (i mod 10); the audit 1020001 to 1021200 on 501 + floor(j / 100)", () =>
    X.VALID[0] === 880001 && X.VALID[99] === 880100 && X.validTable(0) === 341 && X.validTable(13) === 344 && X.AUDIT.length === 1200 && X.AUDIT[0] === 1020001 && X.AUDIT[1199] === 1021200 && X.auditTable(0) === 501 && X.auditTable(199) === 502 && X.auditTable(1199) === 512);

console.log("\n4. the records and the rows");
const fakeBalls = (f) => X.auditBalls().map(([s, k], j) => ({ k, s, seconds: f(j), points: 0, end: "drain", launches: 1 }));
const hash = "h".repeat(64);
const brain = (seed, v) => { const w = Array.from({ length: 10 }, (_, i) => seed + i / 10); return { kind: "brain", seed, recipe: X.RECIPE, limit: 60, simHash: hash, weights: w, weightsHash: X.hashWeights(w), trainMs: 60000, valid: X.VALID.map((s, i) => ({ s, k: X.validTable(i), seconds: v, points: 0 })), validReturn: v }; };
const whole = (xs = (j) => 10 + (j % 7), ss = (j) => 10 + (j % 7)) => { const b = X.BRAIN_SEEDS.map((s) => brain(s, s === 3 ? 30 : 20)), ch = b[2];
    return [...b, { ...b[0], kind: "recheck" }, { kind: "players", simHash: hash, l600Hash: "35bdaa52f15e2460c8218334f1ed3b84dd0c3f436b1b7ba1619bf331c29eefd1", players: { SCRIPTED: fakeBalls(ss), NONE: fakeBalls(() => 3), L600: fakeBalls(() => 5) } },
        { kind: "audit", seed: ch.seed, weightsHash: ch.weightsHash, simHash: hash, balls: fakeBalls(xs) }]; };
ok("!! whole records check clean; the champion is the highest validation (brain 3)", () => { const Rd = X.reading(whole(), hash); return Rd.checks.length === 0 && Rd.champSeed === 3; }, J(X.checkRecords(whole(), hash)));
ok("!! broken records are named: a brain missing, a brain twice, a brain on another simulation, weights not their hash, the repeat missing, the players short, the audit by a brain not the champion, L600 not by its sha", () => {
    const cases = [(L) => L.filter((r) => !(r.kind === "brain" && r.seed === 5)), (L) => [...L, L[0]], (L) => { L[1] = { ...L[1], simHash: "x" }; return L; }, (L) => { L[2] = { ...L[2], weights: [...L[2].weights.slice(1), 9] }; return L; },
        (L) => L.filter((r) => r.kind !== "recheck"), (L) => { const p = L.find((r) => r.kind === "players"); p.players.NONE = p.players.NONE.slice(1); return L; }, (L) => { const a = L.find((r) => r.kind === "audit"); a.seed = 1; a.weightsHash = L[0].weightsHash; return L; }, (L) => { L.find((r) => r.kind === "players").l600Hash = "0".repeat(64); return L; }];
    return cases.every((f) => X.checkRecords(f(whole()), hash).length > 0);
});
ok("!! VR: the repeat the same to the bit is HELD, a repeat one bit off is MISSED", () => { const L = whole(); const a = X.reading(L, hash).VR.status; L.find((r) => r.kind === "recheck").weightsHash = "0".repeat(64); return a === "HELD" && X.reading(L, hash).VR.status !== "HELD"; });
ok("!! VA: X far above SCRIPTED is LONGER, far below SHORTER, the same CANNOT; the word is alpha 0.01's", () => {
    const up = X.reading(whole((j) => 30 + (j % 5), (j) => 10 + (j % 5)), hash).VA.word, dn = X.reading(whole((j) => 10 + (j % 5), (j) => 30 + (j % 5)), hash).VA.word, eq = X.reading(whole(), hash).VA.word;
    return up === "LONGER" && dn === "SHORTER" && eq === "CANNOT" && X.vaWord({ p: 0.0099, direction: "A" }) === "LONGER" && X.vaWord({ p: 0.01, direction: "A" }) === "CANNOT" && X.vaWord({ p: 0.001, direction: "B" }) === "SHORTER";
});
ok("!! a failed check leaves VR and VA NOT READ", () => { const L = whole().filter((r) => r.kind !== "players"); const Rd = X.reading(L, hash); return Rd.VA.status === "NOT READ" && Rd.VR.status === "NOT READ"; });
ok("the words are the register's form", () => X.VA_WORDS.LONGER.endsWith("LONGER THAN THE SCRIPT ON NEW TABLES") && X.VA_WORDS.CANNOT.includes("CANNOT BE TOLD APART FROM THE SCRIPT") && X.RESULTS === "brain/pinballXRound.jsonl");
ok("the command's arguments", () => J(X.parseArgs(["run"])) === J({ cmd: "run", jobs: 3 }) && X.parseArgs(["run", "--jobs", "2"]).jobs === 2 && X.parseArgs(["brain", "9"]) === null && X.parseArgs(["brain", "4"]).seed === 4 && X.parseArgs(["read", "x"]) === null && X.parseArgs([]) === null);
ok("!! brain/pinball/pinballVariantX.mjs imports no Node built-in", !/(?:from\s+|import\s*\(?\s*)["']node:/.test(fs.readFileSync(path.join(ENG, "brain", "pinball", "pinballVariantX.mjs"), "utf8")));

console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
