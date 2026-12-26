// WebGLEngine/tools/flyDayLearnedPlumeSweep.mjs -- the sabotage sweep of A Day in the Life, stage 15a, the smell it learned choosing the plume it follows (brain/FLY_DAY_DEMO_WIP.md section 27):
// MUTANTS against the pure gate tools/ship/flyDayLearnedPlume-selfcheck.mjs. Each mutant is one exact text replacement; the file is restored after each. Every mutant must apply once and turn the gate red.
// Before any mutant, the gate is run unmutated and must be green.
//   node tools/flyDayLearnedPlumeSweep.mjs [--dry (only check that every mutant applies once)] [--only 17,41 (those mutants)] [--part i/k (every k-th mutant from the i-th, 1-based: k copies of the
//   engine can sweep at once, each its own)]
// RUN IT IN A COPY OF THE ENGINE (it writes the files it mutates). NO MUTANT HERE MAKES THE GATE RUN A WALK OF STAGE 15a'S REGISTERED RUN, READ A REGISTERED FORAGE LIFE, OR OPEN A RUN'S RECORD: the gate's
// plumes are all made up (11a's synthetic one, and a pair of ribbons), its circuits and flies are made up, its lives are stage 3's try-out lives, and its records are built in the gate itself. The seeds and
// the try-out flags are swept because the gate holds them as values, not because any run is started here.
// Left out as equal on every real use (2026-12-25, by reading the code):
//   * keptOf's byteOffset and byteLength (walkOf's columns are slices, which own their buffer from 0);
//   * driveOf's `s` argument (every caller passes one of the fly's own width, and the function fills it before use);
//   * the order of the two integrity rows in claimOf's refusal (either missing gives NOT WEIGHED);
//   * `trace` passed through to runTrial when the walk keeps nothing (the columns are then dropped unread);
//   * the names of the runner's worker arguments and the parent's `--worker` spelling, which only the runner reads;
//   * the reader's number formatting and the wording of its reported lines, which no row reads;
//   * SWITCH's `switches.both > 0` guard: switchesOf counts a pair as differing only inside the branch that counts it as both, so differed is 0 whenever both is, and 2 * 0 > 0 is already false;
//   * forageOf's first-visit check at `v.t === 0` against `v.t === 1`: the gate measures, over five flies and all 20 try-out lives, that the first visit whose read-out can differ at all is visit 2
//     (at visit 0 the weights were just set to w0, and at visit 1 no lesson has landed yet), so both spellings count the same one visit and find it equal.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const budgetIsOwn = "no per-gate budget: this is a hand-run sabotage sweep, and its limit is a ceiling so that a mutant that hangs its gate cannot hang the sweep; how long a run took is not read, so gateBudget.MEASURED has nothing to say about it.";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyDayLearnedPlume-selfcheck.mjs");
const W = "brain/flyDayLearnedPlume.mjs", R = "tools/flyDayLearnedPlumeRun.mjs", A = "tools/flyDayStage15aAgg.mjs";
export const MUTANTS = [
    // 27.2's fixed choices (brain/flyDayLearnedPlume.mjs)
    [W, 'section: 27, registeredAt: "19ecf90a0"', 'section: 27, registeredAt: "19ecf90a1"'],
    [W, 'note: "brain/FLY_DAY_DEMO_WIP.md", section: 27,', 'note: "brain/FLY_DAY_DEMO_WIP.md", section: 26,'],
    [W, 'days: 100, walksADay: 5, tryDays: 20,', 'days: 100, walksADay: 4, tryDays: 20,'],
    [W, 'days: 100, walksADay: 5, tryDays: 20,', 'days: 50, walksADay: 5, tryDays: 20,'],
    [W, 'sourcePx: 34, shiftFrames: 900,', 'sourcePx: 30, shiftFrames: 900,'],
    [W, 'sourcePx: 34, shiftFrames: 900,', 'sourcePx: 34, shiftFrames: 450,'],
    [W, 'samples: P.PLUME.scoreAt,', 'samples: 1350,'],
    [W, 'walkSeed0: 1820000001,', 'walkSeed0: 1820000002,'],
    [W, 'sniffSeed0: 1850000001,', 'sniffSeed0: 1850000002,'],
    [W, 'tryWalkSeed0: 1810000001,', 'tryWalkSeed0: 1810000002,'],
    [W, 'trySniffSeed0: 1860000001,', 'trySniffSeed0: 1860000002,'],
    [W, 'arm: "LEARNED", days: range(0, 2), inDay: 0', 'arm: "LEARNED", days: range(0, 3), inDay: 0'],
    [W, 'arm: "LEARNED", days: range(0, 2), inDay: 0', 'arm: "LEARNED", days: range(0, 2), inDay: 1'],
    [W, 'reported: Object.freeze({ arm: "LEARNED", days: 20 })', 'reported: Object.freeze({ arm: "LEARNED", days: 10 })'],
    [W, 'choose: 0.70,', 'choose: 0.60,'],
    [W, 'chanceLo: 0.40, chanceHi: 0.60,', 'chanceLo: 0.30, chanceHi: 0.60,'],
    [W, 'chanceLo: 0.40, chanceHi: 0.60,', 'chanceLo: 0.40, chanceHi: 0.70,'],
    [W, 'stuck: 0.02 }),', 'stuck: 0.05 }),'],
    [W, 'windows: F.DAY_FORAGE.windows,', 'windows: Object.freeze({ E1: Object.freeze([0, 4]) }),'],
    [W, 'commit: "c8bc82ac0", sha256: "2d384186', 'commit: "c8bc82ac1", sha256: "2d384186'],
    [W, 'c1d6b53a1a10cbe42c21d1d12123948d" }) }),', 'c1d6b53a1a10cbe42c21d1d12123948e" }) }),'],
    [W, 'files: Object.freeze({ node: "brain/flyDay-stage15a.node.json" })', 'files: Object.freeze({ node: "brain/flyDay-stage15.node.json" })'],
    [W, 'FILES: 0.96, "SAME-DRIVE": 0.92,', 'FILES: 0.95, "SAME-DRIVE": 0.92,'],
    [W, 'FEWER: 0.95, FOLLOWS: 0.68 }),', 'FEWER: 0.95, FOLLOWS: 0.69 }),'],
    [W, 'weighed: Object.freeze(["CHOOSES", "NOON", "CHANCE", "STUCK"])', 'weighed: Object.freeze(["CHOOSES", "NOON", "CHANCE"])'],
    [W, '"SWITCH", "PPL1", "OPEN", "FEWER"]);', '"SWITCH", "OPEN", "PPL1", "FEWER"]);'],
    [W, 'export const TIMES = Object.freeze(["NOON", "END"]);', 'export const TIMES = Object.freeze(["END", "NOON"]);'],
    [W, 'name: "RECOVOFF", fly: "RECOVOFF-9"', 'name: "RECOVOFF", fly: "RECOV-9"'],
    [W, 'name: "PPL1", fly: "RECOV-9", lesion: "PPL1"', 'name: "PPL1", fly: "RECOV-9", lesion: "PAM"'],
    [W, 'name: "OPEN", fly: null,', 'name: "OPEN", fly: "RECOV-9",'],
    [W, 'export const COLUMNS = Object.freeze(["x", "y", "heading", "odour", "on", "off"]);', 'export const COLUMNS = Object.freeze(["x", "y", "heading", "odour", "on"]);'],
    [W, 'SNIFF = Object.freeze({ NONE: 0, BLOCKED: 1, THROUGH: 2 });', 'SNIFF = Object.freeze({ NONE: 0, BLOCKED: 2, THROUGH: 1 });'],
    // the seeds and the lives
    [W, 'return range(k * X.walksADay, X.walksADay);', 'return range(k * X.walksADay, X.walksADay - 1);'],
    [W, 'if (!Number.isInteger(k) || k < 0 || k >= days) throw', 'if (!Number.isInteger(k) || k < 0 || k > days) throw'],
    [W, 'j >= X.days * X.walksADay) throw', 'j > X.days * X.walksADay) throw'],
    [W, 'return seed0 + j;', 'return seed0 + 2 * j;'],
    [W, 'const lives = tryout ? F.DAY_FORAGE.tryout : F.DAY_FORAGE.lives;', 'const lives = F.DAY_FORAGE.lives;'],
    [W, 'k >= (tryout ? X.tryDays : X.days)) throw', 'k >= X.days) throw'],
    [W, 'const t = time === "NOON" ? SWAP_AT - 1 : F.DAY_FORAGE.visits - 1;', 'const t = time === "NOON" ? SWAP_AT : F.DAY_FORAGE.visits - 1;'],
    [W, 'return F.badAt(0, bad, t) ? 1 : 0;', 'return F.badAt(0, bad, t) ? 0 : 1;'],
    [W, 'if (bad !== 0 && bad !== 1) throw', 'if (bad !== 0 && bad !== 2) throw'],
    // the sniff and the read-out
    [W, 'for (let k = 0; k < odor.length; k++) if (odor[k] ? draw() < P_ON : draw() < P_BG) into.push(k);', 'for (let k = 0; k < odor.length; k++) if (odor[k] ? draw() < P_BG : draw() < P_ON) into.push(k);'],
    [W, 'if (odor[k] ? draw() < P_ON : draw() < P_BG) into.push(k);', 'if (odor[k] && draw() < P_ON) into.push(k);'],
    [W, 'export function sniffCells(odor, draw, into = []) {\n    into.length = 0;', 'export function sniffCells(odor, draw, into = []) {'],
    [W, 'for (const k of x) for (let e = st[k]; e < st[k + 1]; e++) s[to[e]] += w[e];', 'for (const k of x) for (let e = st[k]; e < st[k + 1]; e++) s[to[e]] += 1;'],
    [W, 'let drive = fly.p[nm];', 'let drive = 0;'],
    [W, 'if (v !== 0 && fly.base[m] > 0) drive += v * (s[m] / fly.base[m] - 1);', 'if (v !== 0 && fly.base[m] > 0) drive += v * (s[m] / fly.base[m]);'],
    [W, 'const stillFly = (fly) => !!fly && fly.rate() === 0 && (typeof fly.recovery !== "function" || fly.recovery() === 0);', 'const stillFly = (fly) => !!fly && fly.rate() === 0;'],
    // the world
    [W, 'const px = j === 1 ? X.sourcePx : -X.sourcePx;', 'const px = j === 1 ? -X.sourcePx : X.sourcePx;'],
    [W, 'return { px, cm: px * P.PLUME.frame.pxMm / 10 };', 'return { px, cm: px * P.PLUME.frame.pxMm / 100 };'],
    [W, 'farOf = (x, y) => SOURCES.map((s) => Math.sqrt((x - s.cm) ** 2 + y * y));', 'farOf = (x, y) => SOURCES.map((s) => Math.sqrt((x - s.cm) ** 2));'],
    [W, 'return d[0] <= P.PLUME.successCm ? 0 : d[1] <= P.PLUME.successCm ? 1 : -1;', 'return d[0] < P.PLUME.successCm ? 0 : d[1] < P.PLUME.successCm ? 1 : -1;'],
    [W, 'const c = xi + (j === 1 ? -X.sourcePx : X.sourcePx);', 'const c = xi + (j === 1 ? X.sourcePx : -X.sourcePx);'],
    [W, 'if (c < 1 || c > P.PLUME.frame.cols) return 0;', 'if (c < 1) return 0;'],
    [W, 'return P.maxM0(plume.at(yi, c, j === 1 ? t : (t - 1 + X.shiftFrames) % P.PLUME.frame.loop + 1));', 'return P.maxM0(plume.at(yi, c, t));'],
    [W, '(t - 1 + X.shiftFrames) % P.PLUME.frame.loop + 1));', '(t - 1 + X.shiftFrames) % P.PLUME.frame.loop));'],
    [W, 'return P.maxM0(plume.at(yi, c,', 'return (plume.at(yi, c,'],
    // the wrapper plume
    [W, 'const i = state.i + 1;', 'const i = state.i;'],
    [W, 'if (state.n) return 0;                                   // the walk has ended', 'if (false) return 0;                                   // the walk has ended'],
    [W, 'if (!(c0 > 0) && !(c1 > 0)) return 0;', 'if (!(c0 > 0) || !(c1 > 0)) return 0;'],
    [W, 'const j = c1 > c0 ? 1 : 0, odour = j === 1 ? c1 : c0;', 'const j = c1 > c0 ? 0 : 1, odour = j === 1 ? c1 : c0;'],
    [W, 'const j = c1 > c0 ? 1 : 0, odour = j === 1 ? c1 : c0;', 'const j = c1 > c0 ? 1 : 0, odour = j === 1 ? c0 : c1;'],
    [W, '        state.sniffs++;\n', '\n'],
    [W, 'if (!fly) { state.through++;', 'if (!fly) {'],
    [W, 'if (driveOf(fly, sniffCells(odors[j], draw, cells), s) > 0)', 'if (driveOf(fly, sniffCells(odors[1 - j], draw, cells), s) > 0)'],
    [W, 'if (driveOf(fly, sniffCells(odors[j], draw, cells), s) > 0)', 'if (driveOf(fly, sniffCells(odors[j], draw, cells), s) >= 0)'],
    [W, 'if (state.sniff) state.sniff[i - 1] = SNIFF.BLOCKED;', 'if (state.sniff) state.sniff[i - 1] = SNIFF.THROUGH;'],
    [W, 'rows: plume.rows, cols: plume.cols, frames: plume.frames, at(yi, xi, t) {', 'rows: plume.rows, cols: plume.cols, frames: 1, at(yi, xi, t) {'],
    // a walk
    [W, 'if (!Array.isArray(odors) || odors.length !== 2) throw', 'if (!Array.isArray(odors)) throw'],
    [W, 'if (!Number.isInteger(samples) || samples < 1) throw', 'if (!Number.isInteger(samples) || samples < 0) throw'],
    [W, 'if (who >= 0) { state.n = i; state.who = who; }', 'if (who >= 0) { state.n = i + 1; state.who = who; }'],
    [W, 'const who = reached(x, y);\n        if (who >= 0)', 'const who = reached(y, x);\n        if (who >= 0)'],
    [W, 'const n = state.n || samples,', 'const n = samples,'],
    [W, 'found: state.who >= 0,', 'found: true,'],
    [W, 'left: farOf(last[0], last[1]) };', 'left: farOf(0, 0) };'],
    [W, 'state.i = i;', 'state.i = i - 1;'],
    [W, 'out.trace = Object.fromEntries([...COLUMNS, "turn"].map((f) => [f, r.trace[f].slice(0, n)])); out.sniff = state.sniff.slice(0, n);',
        'out.trace = Object.fromEntries([...COLUMNS, "turn"].map((f) => [f, r.trace[f]])); out.sniff = state.sniff.slice(0, n);'],
    [W, 'n: walk.n, who: walk.who, good, found: walk.found,', 'n: walk.n + 1, who: walk.who, good, found: walk.found,'],
    [W, 'n: walk.n, who: walk.who, good, found: walk.found,', 'n: walk.n, who: walk.who, good: 1 - good, found: walk.found,'],
    // the memory
    [W, 'const life = new F.ForageLife({ order: "alt", nk }).reset(seed);', 'const life = new F.ForageLife({ order: "coin", nk }).reset(seed);'],
    [W, 'if (!fly) return { seed, bad: life.bad, odors: life.odors, day: null,', 'if (!fly) return { seed, bad: life.bad, odors: life.odors, day: F.dayOf(life),'],
    [W, 'const still = stillFly(fly), every = checkEvery === null ? still : checkEvery,', 'const still = stillFly(fly), every = checkEvery === null ? !still : checkEvery,'],
    [W, 'if (v && v.tick === life.tick && (every || v.t === 0)) {', 'if (v && (every || v.t === 0)) {'],
    [W, 'drive.visits++; if (Object.is(d, v.drive)) drive.equal++;', 'drive.visits++; if (Math.abs(d - v.drive) < 1e-9) drive.equal++;'],
    [W, 'if (off > drive.worst) drive.worst = off;', 'if (off > drive.worst) drive.worst = 0;'],
    [W, 'if (memNoon === null && life.t === SWAP_AT) memNoon = Float64Array.from(fly.w);', 'if (memNoon === null && life.t === SWAP_AT + 1) memNoon = Float64Array.from(fly.w);'],
    [W, 'memory: { NOON: memNoon, END: Float64Array.from(fly.w) },', 'memory: { NOON: memNoon, END: memNoon },'],
    [W, 'if (fly && memory) { if (memory.length !== fly.w.length) throw', 'if (fly && memory) { if (memory.length !== fly.w.length + 1) throw'],
    [W, 'connections for ${fly.w.length}`); fly.w.set(memory); }', 'connections for ${fly.w.length}`); }'],
    [W, 'export function kitFor(arm, kit) {\n    if (!arm.lesion) return kit;', 'export function kitFor(arm, kit) {\n    return kit;\n    // eslint-disable-next-line no-unreachable\n    if (!arm.lesion) return kit;'],
    [W, 'flyFor = (arm, kit) => (arm.fly === null ? null : F.flyOf(arm.fly, kitFor(arm, kit)));', 'flyFor = (arm, kit) => (arm.fly === null ? null : F.flyOf(arm.fly, kit));'],
    // the rows
    [W, 'if (w.who < 0) c.none++; else if (w.who === good(w)) c.food++;', 'if (w.who <= 0) c.none++; else if (w.who === good(w)) c.food++;'],
    [W, 'else if (w.who === good(w)) c.food++; else c.other++;', 'else if (w.who !== good(w)) c.food++; else c.other++;'],
    [W, 'c.food + c.other > 0 ? c.food / (c.food + c.other) : null', 'c.food + c.other > 0 ? c.food / c.walks : null'],
    [W, 'if (noon.length !== end.length) throw', 'if (noon.length < 0) throw'],
    [W, 'if (a.who >= 0 && b.who >= 0) { both++;', 'if (a.who >= 0 || b.who >= 0) { both++;'],
    [W, 'if (a.who !== b.who) differed++;', 'if (a.who === b.who) differed++;'],
    [W, 'if (a.j !== b.j) throw', 'if (a.j !== b.j + 1) throw'],
    [W, 'drive.visits === want && drive.equal === want && drive.worst === 0,', 'drive.equal === want && drive.worst === 0,'],
    [W, 'drive.visits === want && drive.equal === want && drive.worst === 0,', 'drive.visits === want && drive.equal === want && drive.worst < 1e-12,'],
    [W, 'CHOOSES: typeof at("LEARNED", "END") === "number" && at("LEARNED", "END") >= B.choose,', 'CHOOSES: typeof at("LEARNED", "END") === "number" && at("LEARNED", "END") > B.choose,'],
    [W, 'NOON: typeof at("LEARNED", "NOON") === "number" && at("LEARNED", "NOON") >= B.choose,', 'NOON: typeof at("FROZEN", "NOON") === "number" && at("FROZEN", "NOON") >= B.choose,'],
    [W, 'CHANCE: within(at("FROZEN", "END"), B.chanceLo, B.chanceHi),', 'CHANCE: within(at("FROZEN", "NOON"), B.chanceLo, B.chanceHi),'],
    [W, 'counts.RECOVOFF.END.food + counts.RECOVOFF.END.other <= B.stuck * counts.RECOVOFF.END.walks', 'counts.RECOVOFF.END.food + counts.RECOVOFF.END.other <= 2 * B.stuck * counts.RECOVOFF.END.walks'],
    [W, 'SWITCH: !!switches && switches.both > 0 && 2 * switches.differed > switches.both,', 'SWITCH: !!switches && switches.both > 0 && 2 * switches.differed >= switches.both,'],
    [W, 'PPL1: within(at("PPL1", "END"), B.chanceLo, B.chanceHi),', 'PPL1: within(at("PPL1", "NOON"), B.chanceLo, B.chanceHi),'],
    [W, 'OPEN: TIMES.every((t) => within(at("OPEN", t), B.chanceLo, B.chanceHi)),', 'OPEN: TIMES.some((t) => within(at("OPEN", t), B.chanceLo, B.chanceHi)),'],
    [W, 'FEWER: walks("LEARNED") > 0 && walks("OPEN") > 0 && arrived("LEARNED") < arrived("OPEN"),', 'FEWER: walks("LEARNED") > 0 && walks("OPEN") > 0 && arrived("LEARNED") <= arrived("OPEN"),'],
    [W, 'if (X.registration.integrity.some((r) => rows[r] !== true)) return { weighed: false,', 'if (X.registration.integrity.every((r) => rows[r] !== true)) return { weighed: false,'],
    [W, 'FOLLOWS: X.registration.weighed.every((r) => rows[r] === true) ? "SUPPORTED" : "NOT SUPPORTED"', 'FOLLOWS: X.registration.weighed.some((r) => rows[r] === true) ? "SUPPORTED" : "NOT SUPPORTED"'],
    [W, 'const F2 = X.forecasts, keys = claim.weighed ? [...ROWS, "FOLLOWS"] : [...X.registration.integrity];', 'const F2 = X.forecasts, keys = claim.weighed ? [...ROWS] : [...X.registration.integrity];'],
    [W, 'each = Object.fromEntries(keys.map((k) => [k, (F2[k] - (came(k) ? 1 : 0)) ** 2]));', 'each = Object.fromEntries(keys.map((k) => [k, Math.abs(F2[k] - (came(k) ? 1 : 0))]));'],
    [W, 'const which = w.who === 0 ? "west" : "east";', 'const which = w.who === 0 ? "east" : "west";'],
    [W, '`, which carried ${w.who === good ? "the food" : "the other smell"}`', '`, which carried ${w.who !== good ? "the food" : "the other smell"}`'],
    // the runner (tools/flyDayLearnedPlumeRun.mjs)
    [R, 'for (const a of D.ARMS) for (let k = 0; k < days; k++) out.push({ kind: "arm", arm: a.name, k });', 'for (const a of D.ARMS) for (let k = 0; k <= days; k++) out.push({ kind: "arm", arm: a.name, k });'],
    [R, 'for (let k = 0; k < Math.min(X.reported.days, days); k++) out.push({ kind: "draw", draw: s, k });', 'for (let k = 0; k < days; k++) out.push({ kind: "draw", draw: s, k });'],
    [R, 'const idOf = (j) => (j.kind === "arm" ? `arm:${j.arm}:${j.k}`', 'const idOf = (j) => (j.kind === "arm" ? `arm:${j.k}:${j.arm}`'],
    [R, 'if (got.has(id)) throw new Error(`flyDayLearnedPlumeRun.assemble: ${id} came back twice`);', 'if (false) throw new Error(`flyDayLearnedPlumeRun.assemble: ${id} came back twice`);'],
    [R, 'if (!r) throw new Error(`flyDayLearnedPlumeRun.assemble: ${idOf(j)} came back missing`);', 'if (false) throw new Error(`flyDayLearnedPlumeRun.assemble: ${idOf(j)} came back missing`);'],
    [R, 'if (got.size !== jobs.length) throw new Error("flyDayLearnedPlumeRun.assemble: a result no job asked for came back");', ''],
    [R, 'const fg = D.forageOf({ seed, fly: D.flyFor(arm, kit), nk });\n    const out = { kind: "arm",', 'const fg = D.forageOf({ seed, fly: D.flyFor(arm, kit), nk, checkEvery: true });\n    const out = { kind: "arm",'],
    [R, 'out.day = fg.day === null ? null : { g: F.goOf(fg.day), ret: fg.day.ret, ticks: fg.day.ticks };', 'out.day = fg.day === null ? null : { g: F.goOf(fg.day), ret: fg.day.ret, ticks: fg.day.ret };'],
    [R, 'const good = D.goodAt(time, fg.bad), walker = D.walkerOf(arm, kit, fg.memory[time]), recs = [];\n        for (const j of D.walksOfDay(k, { days: tryout ? X.tryDays : X.days }).slice(0, nw)) {',
        'const good = D.goodAt(time, 1 - fg.bad), walker = D.walkerOf(arm, kit, fg.memory[time]), recs = [];\n        for (const j of D.walksOfDay(k, { days: tryout ? X.tryDays : X.days }).slice(0, nw)) {'],
    [R, 'const good = D.goodAt(time, fg.bad), walker = D.walkerOf(arm, kit, fg.memory[time]), recs = [];\n        for (const j of D.walksOfDay(k, { days: tryout ? X.tryDays : X.days }).slice(0, nw)) {',
        'const good = D.goodAt(time, fg.bad), walker = D.walkerOf(arm, kit, fg.memory.END), recs = [];\n        for (const j of D.walksOfDay(k, { days: tryout ? X.tryDays : X.days }).slice(0, nw)) {'],
    [R, 'const keep = name === X.kept.arm && X.kept.days.includes(k) && j === k * X.walksADay + X.kept.inDay;', 'const keep = name === X.kept.arm && (X.kept.days.includes(k) || j === k * X.walksADay + X.kept.inDay);'],
    [R, 'const arm = { name: `RECOV-${draw}`, fly: `RECOV-${draw}`, lesion: null },', 'const arm = { name: `RECOV-${draw}`, fly: "RECOV-9", lesion: null },'],
    [R, 'if (!out || out.startsWith("--") || tryout === registered', 'if (!out || tryout === registered'],
    [R, 'if (!out || out.startsWith("--") || tryout === registered', 'if (!out || out.startsWith("--") || (tryout && registered)'],
    [R, '|| !(Number.isInteger(workers) && workers >= 1)', '|| !(Number.isInteger(workers) && workers >= 0)'],
    [R, '|| a.some((x) => x.startsWith("--") && !known.has(x))) return { ok: false };', ') return { ok: false };'],
    [R, 'if (!tryout && (a.includes("--days") || a.includes("--walks"))) return { ok: false };', 'if (!tryout && a.includes("--days")) return { ok: false };'],
    [R, 'days > (tryout ? X.tryDays : X.days)', 'days > X.days'],
    [R, '|| !Number.isInteger(walks) || walks < 1 || walks > X.walksADay) return { ok: false };', '|| !Number.isInteger(walks) || walks < 1 || walks > X.walksADay + 1) return { ok: false };'],
    [R, 'return { round: X.round, stage: X.stage, section: X.registration.section,', 'return { round: X.round, stage: "15", section: X.registration.section,'],
    [R, 'days, walksADay: walks, arms: D.ARM_NAMES, times: D.TIMES, sources: D.SOURCES,', 'days, walksADay: X.walksADay, arms: D.ARM_NAMES, times: D.TIMES, sources: D.SOURCES,'],
    [R, 'seeds: { life0: D.lifeSeed(0, tryout), walk0: D.walkSeed(0, tryout), sniff0: D.sniffSeed(0, tryout) }', 'seeds: { life0: D.lifeSeed(0, tryout), walk0: D.walkSeed(0, !tryout), sniff0: D.sniffSeed(0, tryout) }'],
    [R, 'turn: Buffer.from(w.trace.turn).toString("base64"), sniff: Buffer.from(w.sniff).toString("base64")', 'turn: Buffer.from(w.trace.turn).toString("base64"), sniff: Buffer.from(w.trace.turn).toString("base64")'],
    [R, 'const text = Object.fromEntries(Object.entries(F.DAY_FORAGE.files).map(([k, rel]) => [k, read(rel)])), sha = Object.fromEntries(Object.entries(text).map(([k, b]) => [k, sha256(b)]));',
        'const text = Object.fromEntries(Object.entries(F.DAY_FORAGE.files).map(([k, rel]) => [k, read(rel)])), sha = F.DAY_FORAGE.sha256;'],
    // the reader (tools/flyDayStage15aAgg.mjs)
    [A, 'export const seOf = (c) => { const n = c.food + c.other; return n ? Math.sqrt((c.food / n) * (c.other / n) / n) : null; };',
        'export const seOf = (c) => { const n = c.food + c.other; return n ? Math.sqrt((c.food / n) * (c.other / n) / (n - 1)) : null; };'],
    [A, 'export const committedFly = (arm) => (arm.lesion || arm.fly === null ? null : arm.fly);', 'export const committedFly = (arm) => (arm.fly === null ? null : arm.fly);'],
    [A, 'jobs: jobsOf(false), forage: F.DAY_FORAGE.sha256 });', 'jobs: jobsOf(true), forage: F.DAY_FORAGE.sha256 });'],
    [A, 'days: X.days, walksADay: X.walksADay,', 'days: X.tryDays, walksADay: X.walksADay,'],
    [A, '!!c && ["gzip", "unpacked"].every((k) => !!c[k] && c[k].bytes === want[k].bytes && c[k].sha256 === want[k].sha256)', '!!c && ["gzip", "unpacked"].every((k) => !!c[k] && c[k].sha256 === want[k].sha256)'],
    [A, '!!c && ["gzip", "unpacked"].every((k) => !!c[k] && c[k].bytes === want[k].bytes && c[k].sha256 === want[k].sha256)', '!!c && ["gzip"].every((k) => !!c[k] && c[k].bytes === want[k].bytes && c[k].sha256 === want[k].sha256)'],
    [A, 'if (w.j !== j || w.seed !== D.walkSeed(j, tryout) || w.sniffSeed !== D.sniffSeed(j, tryout))', 'if (w.j !== j || w.seed !== D.walkSeed(j, tryout))'],
    [A, 'if (!int(w.n) || w.n < 1 || w.n > X.samples || ![-1, 0, 1].includes(w.who) || w.found !== (w.who >= 0) || (w.who < 0 && w.n !== X.samples))',
        'if (!int(w.n) || w.n < 1 || w.n > X.samples || ![-1, 0, 1].includes(w.who) || (w.who < 0 && w.n !== X.samples))'],
    [A, '|| w.found !== (w.who >= 0) || (w.who < 0 && w.n !== X.samples)) why.push', '|| w.found !== (w.who >= 0)) why.push'],
    [A, 'if (w.good !== good) why.push', 'if (false) why.push'],
    [A, 'if (!int(w.sniffs) || !int(w.through) || w.sniffs < 0 || w.through < 0 || w.through > w.sniffs || w.sniffs > w.n)', 'if (!int(w.sniffs) || !int(w.through) || w.sniffs < 0 || w.through < 0 || w.through > w.sniffs)'],
    [A, '|| w.through > w.sniffs || w.sniffs > w.n) why.push', '|| w.sniffs > w.n) why.push'],
    [A, 'if (!b || b.length !== 8 * n) { why.push', 'if (!b || b.length !== 4 * n) { why.push'],
    [A, 'if (turn.length !== n) why.push(`turn: ${turn.length} bytes for ${n} samples`);', ''],
    [A, 'if ((col.odour[i] > 0) !== (s === D.SNIFF.THROUGH)) off++;', 'if ((col.odour[i] >= 0) !== (s === D.SNIFF.THROUGH)) off++;'],
    [A, 'if (sniffs !== walk.sniffs || through !== walk.through) why.push', 'if (sniffs !== walk.sniffs) why.push'],
    [A, 'if (sniffs !== walk.sniffs || through !== walk.through) why.push', 'if (through !== walk.through) why.push'],
    [A, 'if (walk.who >= 0 ? !(far[walk.who] <= P.PLUME.successCm) : far.some((d) => d <= P.PLUME.successCm)) why.push', 'if (walk.who >= 0 ? !(far[walk.who] >= P.PLUME.successCm) : far.some((d) => d <= P.PLUME.successCm)) why.push'],
    [A, 'if (R.tryout !== false) why.push("a TRYOUT file: not the registered run");', 'if (R.tryout === undefined) why.push("a TRYOUT file: not the registered run");'],
    [A, 'if (R.days !== want.days || R.walksADay !== want.walksADay) why.push', 'if (R.days !== want.days) why.push'],
    [A, 'if (!f || f.file !== rel || f.sha256 !== want.forage[k]) why.push', 'if (!f || f.file !== rel) why.push'],
    [A, 'if (!f || f.file !== rel || f.sha256 !== want.forage[k]) why.push', 'if (!f || f.sha256 !== want.forage[k]) why.push'],
    [A, 'if (sha3 !== want.held.stage3.sha256) why.push', 'if (false) why.push'],
    [A, 'if (jobs.length !== want.jobs.length || want.jobs.some((j, i) => !jobs[i] || idOf(jobs[i]) !== idOf(j)))', 'if (jobs.length !== want.jobs.length)'],
    [A, 'if (job.seed !== seed) { why.push(`${idOf(job)}: life ${job.seed}, not ${seed}`); continue; }', 'if (false) { why.push(`${idOf(job)}: life ${job.seed}, not ${seed}`); continue; }'],
    [A, 'if (!d3 || job.bad !== d3.bad) { why.push', 'if (!d3) { why.push'],
    [A, 'if (job.still !== (arm.name === "FROZEN")) why.push', 'if (false) why.push'],
    [A, 'if (arm.fly === null) { if (job.day !== null) why.push', 'if (arm.fly === null) { if (false) why.push'],
    [A, 'else if (job.day.g !== r3.alt.g || job.day.ret !== r3.alt.ret || job.day.ticks !== r3.alt.ticks) why.push', 'else if (job.day.g !== r3.alt.g || job.day.ret !== r3.alt.ret) why.push'],
    [A, 'else if (job.day.g !== r3.alt.g || job.day.ret !== r3.alt.ret || job.day.ticks !== r3.alt.ticks) why.push', 'else if (job.day.ret !== r3.alt.ret || job.day.ticks !== r3.alt.ticks) why.push'],
    [A, 'if (!Array.isArray(list) || list.length !== js.length) { why.push', 'if (!Array.isArray(list)) { why.push'],
    [A, 'else if (job.kept && job.kept[t]) why.push(`${idOf(job)} ${t}: a kept walk no day asked for`);', ''],
    [A, 'if (!c || c.walks !== want.walksADay || c.food + c.other + c.none !== c.walks) why.push', 'if (!c || c.walks !== want.walksADay) why.push'],
    [A, 'if (D.armOf(job.arm).fly !== null) want += job.still ? F.DAY_FORAGE.visits : 1;', 'if (D.armOf(job.arm).fly !== null) want += 1;'],
    [A, 'drive.visits += d.visits || 0; drive.equal += d.equal || 0; if ((d.worst || 0) > drive.worst) drive.worst = d.worst || 0;',
        'drive.visits += d.visits || 0; drive.equal += d.equal || 0; drive.worst = d.worst || 0;'],
    [A, 'const g = gatherOf(run, { days: want.days }), sw = D.switchesOf(g.walks.LEARNED.NOON, g.walks.LEARNED.END);', 'const g = gatherOf(run, { days: want.days }), sw = D.switchesOf(g.walks.LEARNED.NOON, g.walks.LEARNED.NOON);'],
    [A, 'if (job.kind !== "arm" || job.arm !== arm || !job.day) continue;', 'if (job.kind !== "arm" || !job.day) continue;'],
    [A, 'lines.push("FILES MISSED: nothing else is weighed (27.3).",', 'lines.push("FILES missed.",'],
    [A, 'lines.push("SAME-DRIVE MISSED: nothing else is weighed (27.3).",', 'lines.push("SAME-DRIVE missed.",'],
    [A, 'const miss = filesWhy(run, stage3, sha3, want), files = miss.length === 0;', 'const miss = filesWhy(run, stage3, sha3, want), files = miss.length < 2;'],
];

const dry = process.argv.includes("--dry"), oi = process.argv.indexOf("--only"), only = oi >= 0 ? new Set(String(process.argv[oi + 1]).split(",")) : null;
const pi = process.argv.indexOf("--part"), part = pi >= 0 ? String(process.argv[pi + 1]).split("/").map(Number) : null;
if (part && !(part.length === 2 && part.every(Number.isInteger) && part[0] >= 1 && part[0] <= part[1])) { console.error("usage: --part i/k, 1 <= i <= k"); process.exit(2); }
const lastLine = (r) => ((r.stdout || "").trim().split("\n").filter((l) => /checks pass|FAIL/.test(l)).slice(-1)[0] || "").trim().slice(0, 160);
const run = () => spawnSync(process.execPath, [GATE], { cwd: ENG, encoding: "utf8", timeout: 300000, maxBuffer: 64 * 1024 * 1024 });
let green = 0, missing = 0, ran = 0, stalled = 0;
const mine = MUTANTS.map((m, i) => ({ m, i })).filter(({ i }) => (!only || only.has(String(i + 1))) && (!part || i % part[1] === part[0] - 1));
if (!dry && mine.length) {
    const g0 = run();
    if (g0.status !== 0) { console.log(`  THE PURE GATE IS RED UNMUTATED (${g0.status === null ? g0.signal || "no status" : "exit " + g0.status}): no mutant is counted   ${lastLine(g0)}`); process.exit(1); }
    console.log(`  the pure gate unmutated: green   ${lastLine(g0)}`);
}
for (const { m: [rel, from, to], i } of mine) {
    ran++;
    const f = path.join(ENG, rel), orig = fs.readFileSync(f, "utf8"), count = orig.split(from).length - 1;
    if (count !== 1 || from === to) { missing++; console.log(`  M${i + 1}  DOES NOT APPLY (${from === to ? "it changes nothing" : `${count} matches`})  ${rel}: ${from.slice(0, 90).replace(/\n/g, " ")}`); continue; }
    if (dry) continue;
    fs.writeFileSync(f, orig.replace(from, () => to));
    try {
        // a gate that timed out or was killed is neither red nor green: it is counted apart and fails the sweep, so a slow gate is never taken for a caught mutant
        const r = run(), stall = r.status === null, red = !stall && r.status !== 0;
        if (stall) stalled++; else if (!red) green++;
        console.log(`  M${i + 1}  ${stall ? `STALLED (${r.signal || (r.error && r.error.code) || "no status"})` : red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60).replace(/\n/g, " ")}   ${((r.stdout || "").split("\n").find((l) => l.startsWith("  FAIL")) || lastLine(r)).slice(0, 160)}`);
    } finally { fs.writeFileSync(f, orig); }
}
console.log(dry ? `\n${ran - missing}/${ran} mutants apply once; ${missing} do not (dry: the gate was not run)`
    : `\n${ran - green - missing - stalled}/${ran} mutants red; ${green} green, ${missing} do not apply, ${stalled} stalled (timed out or killed)${only ? ` (only ${[...only].join(", ")})` : ""}${part ? ` (part ${part.join("/")})` : ""}`);
process.exit(green || missing || stalled ? 1 : 0);
