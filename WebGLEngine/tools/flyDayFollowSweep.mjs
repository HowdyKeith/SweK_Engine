// WebGLEngine/tools/flyDayFollowSweep.mjs -- the sabotage sweep of A Day in the Life, stage 15b, the walk it learned in the day and on the page (brain/FLY_DAY_DEMO_WIP.md section 28):
// MUTANTS against the pure gate tools/ship/flyDayFollow-selfcheck.mjs. Each mutant is one exact text replacement; the file is restored after each. Every mutant must apply once and turn the gate red.
// Before any mutant, the gate is run unmutated and must be green.
//   node tools/flyDayFollowSweep.mjs [--dry (only check that every mutant applies once)] [--only 17,41 (those mutants)] [--part i/k (every k-th mutant from the i-th, 1-based: k copies of the engine can
//   sweep at once, each its own)]
// RUN IT IN A COPY OF THE ENGINE (it writes the files it mutates). NO MUTANT HERE MAKES THE GATE RUN A WALK OF ANY REGISTERED RUN, READ A REGISTERED FORAGE LIFE, OR OPEN A RUN'S RECORD: the gate's plumes
// are a pair of ribbons made up in it, its circuits and flies are made up, its lives are stage 3's try-out lives, and the five files it reads are built in the gate itself. The seeds and the try-out flags
// are swept because the gate holds them as values, not because any run is started here.
// Left out as equal on every real use (2026-12-25, by reading the code):
//   * clockWithFollow's copy of the acts up to and including forage (`.map((s) => ({ ...s }))`): nothing in the function writes to them, and the acts after forage are copied by the next map, so the clock
//     it was given is unchanged either way;
//   * the reader's filter of 11b's walks by cond ("FULL" against any): upDays is a set of day numbers, and both the gate's made-up record and the committed one hold all five
//     conditions of each day they walked, so the set is the same either way;
//   * memoryKeptOf's Object.is against ===: a connection is a float32 that is never NaN and never a signed zero here (the forage act's weights are sums of positive lessons), so the two agree;
//   * the first shown sample's time (`shown ? now() : w0`), which only moves the views' setting-up cost into sample 0: D3-FOLLOW reads the samples a run kept, and no row reads where that cost sits;
//   * tools/flyDayFollowRun.clocksOf, which only reads the two committed records: the pure gate may not open them, so nothing here mutates it (the reader's DAY row holds the same ticks to the files);
//   * the names of the runner's worker arguments and the parent's `--worker` spelling, which only the runner reads;
//   * the reader's number formatting and the wording of its reported lines, which no row reads;
//   * FRAMES as the recording's `frame.loop` against its `frame.frames`: both are 3,600 in the committed plume (measured 2026-12-25), so the two spellings are the same number;
//   * the order of the two inserts in the runner's clock, clockWithFollow(clockWithWalk(c5, up), f) against clockWithWalk(clockWithFollow(c5, f), up): the walk goes in after the morning and this act
//     after forage, so neither insert moves the other's place, and the two give the same clock on all 96 (forage, threat, walk, follow) tick counts they were tried on (measured 2026-12-25).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const budgetIsOwn = "no per-gate budget: this is a hand-run sabotage sweep, and its limit is a ceiling so that a mutant that hangs its gate cannot hang the sweep; how long a run took is not read, so gateBudget.MEASURED has nothing to say about it.";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyDayFollow-selfcheck.mjs");
const W = "brain/flyDayFollow.mjs", P = "brain/flyDayFollowPage.mjs", R = "tools/flyDayFollowRun.mjs", A = "tools/flyDayStage15bAgg.mjs";
export const MUTANTS = [
    // 28.2's fixed choices (brain/flyDayFollow.mjs)
    [W, 'section: 28, registeredAt: "eb894d193"', 'section: 28, registeredAt: "eb894d194"'],
    [W, 'note: "brain/FLY_DAY_DEMO_WIP.md", section: 28,', 'note: "brain/FLY_DAY_DEMO_WIP.md", section: 27,'],
    [W, 'integrity: Object.freeze(["FILES"])', 'integrity: Object.freeze(["FILES", "SAME-15a"])'],
    [W, 'weighed: Object.freeze(["SAME-15a", "WALKS", "DAY", "MEMORY", "D3-FOLLOW"])', 'weighed: Object.freeze(["SAME-15a", "WALKS", "DAY", "D3-FOLLOW"])'],
    [W, 'claim: "IN-DAY-15b" }', 'claim: "IN-DAY" }'],
    [W, 'FILES: 0.96, "SAME-15a": 0.90,', 'FILES: 0.95, "SAME-15a": 0.90,'],
    [W, 'FILES: 0.96, "SAME-15a": 0.90,', 'FILES: 0.96, "SAME-15a": 0.91,'],
    [W, '"D3-FOLLOW": 0.92, "IN-DAY-15b": 0.67', '"D3-FOLLOW": 0.92, "IN-DAY-15b": 0.70'],
    [W, 'round: "fly-day-stage15b", stage: "15b",', 'round: "fly-day-stage15b", stage: "15a",'],
    [W, 'act: "follow", after: "forage",', 'act: "walk2", after: "forage",'],
    [W, 'act: "follow", after: "forage",', 'act: "follow", after: "morning",'],
    [W, 'nodeDays: X15a.days, days: range(0, 10), kept: range(0, 2),', 'nodeDays: X15a.days, days: range(0, 9), kept: range(0, 2),'],
    [W, 'nodeDays: X15a.days, days: range(0, 10), kept: range(0, 2),', 'nodeDays: X15a.days, days: range(0, 10), kept: range(0, 3),'],
    [W, 'nodeDays: X15a.days, days: range(0, 10), kept: range(0, 2),', 'nodeDays: 50, days: range(0, 10), kept: range(0, 2),'],
    [W, 'tryDays: range(0, 2), tryout: X15a.tryDays,', 'tryDays: range(0, 3), tryout: X15a.tryDays,'],
    [W, 'arm: "LEARNED",                   ', 'arm: "FROZEN",                    '],
    [W, 'bounds: Object.freeze({ median: 6.67, p95: 13.3, tol: 1e-9 })', 'bounds: Object.freeze({ median: 6.68, p95: 13.3, tol: 1e-9 })'],
    [W, 'bounds: Object.freeze({ median: 6.67, p95: 13.3, tol: 1e-9 })', 'bounds: Object.freeze({ median: 6.67, p95: 13.4, tol: 1e-9 })'],
    [W, 'commit: "245d47320", sha256: "c92ccd2343', 'commit: "245d47320", sha256: "c92ccd2344'],
    [W, 'commit: "bef80ff38"', 'commit: "bef80ff39"'],
    [W, 'node: "brain/flyDay-stage15b.node.json"', 'node: "brain/flyDay-stage15b.json"'],
    [W, 'export const ROWS = Object.freeze(["FILES", "SAME-15a", "WALKS", "DAY", "MEMORY", "D3-FOLLOW"]);', 'export const ROWS = Object.freeze(["FILES", "WALKS", "SAME-15a", "DAY", "MEMORY", "D3-FOLLOW"]);'],
    // the day's walk and the runs' lists
    [W, 'return D.walksOfDay(k, { days })[0];', 'return D.walksOfDay(k, { days })[1];'],
    [W, 'return { k, j, arm, seed: D.walkSeed(j, tryout), sniffSeed: D.sniffSeed(j, tryout) };', 'return { k, j, arm, seed: D.walkSeed(k, tryout), sniffSeed: D.sniffSeed(j, tryout) };'],
    [W, 'return { k, j, arm, seed: D.walkSeed(j, tryout), sniffSeed: D.sniffSeed(j, tryout) };', 'return { k, j, arm, seed: D.walkSeed(j, tryout), sniffSeed: D.sniffSeed(j, !tryout) };'],
    [W, 'const j = walkOfDay(k, { days: tryout ? Y.tryout : Y.nodeDays });', 'const j = walkOfDay(k, { days: Y.nodeDays });'],
    [W, 'for (const a of ARM_NAMES) if (a !== Y.arm) out.push(dayWalk(k, { arm: a, tryout }));', 'for (const a of ARM_NAMES) out.push(dayWalk(k, { arm: a, tryout }));'],
    [W, 'const days = tryout ? Y.tryDays : range(0, Y.nodeDays), out = days.map((k) => dayWalk(k, { tryout }));', 'const days = tryout ? Y.tryDays : range(0, Y.nodeDays - 1), out = days.map((k) => dayWalk(k, { tryout }));'],
    [W, 'show: a === Y.arm, every: a === Y.arm && kept.includes(k)', 'show: true, every: a === Y.arm && kept.includes(k)'],
    [W, 'show: a === Y.arm, every: a === Y.arm && kept.includes(k)', 'show: a === Y.arm, every: kept.includes(k)'],
    // the record and the two comparisons
    [W, 'const parts = [...COLUMNS, "turn"].map', 'const parts = [...COLUMNS].map'],
    [W, 'parts.push(new Uint8Array(walk.sniff.buffer, walk.sniff.byteOffset, walk.sniff.byteLength));', 'parts.push(new Uint8Array(walk.sniff.buffer, walk.sniff.byteOffset, walk.sniff.byteLength - 1));'],
    [W, 'if (!walk || !walk.trace || !walk.sniff)', 'if (!walk || !walk.trace)'],
    [W, 'a.j === b.j && a.seed === b.seed && a.sniffSeed === b.sniffSeed && a.good === b.good', 'a.j === b.j && a.seed === b.seed && a.sniffSeed === b.sniffSeed'],
    [W, 'a.j === b.j && a.seed === b.seed && a.sniffSeed === b.sniffSeed && a.good === b.good', 'a.j === b.j && a.seed === b.seed && a.good === b.good'],
    [W, 'export const SAME_FIELDS = Object.freeze(["n", "who", "found", "sniffs", "through"]);', 'export const SAME_FIELDS = Object.freeze(["n", "who", "found", "sniffs"]);'],
    [W, '["k", "arm", "j", "seed", "sniffSeed", "good", ...SAME_FIELDS, "sha256"]', '["k", "arm", "j", "seed", "sniffSeed", "good", ...SAME_FIELDS]'],
    [W, '["k", "arm", "j", "seed", "sniffSeed", "good", ...SAME_FIELDS, "sha256"]', '["k", "j", "seed", "sniffSeed", "good", ...SAME_FIELDS, "sha256"]'],
    // the day's clock
    [W, '    acts.push("forage");\n    if (follow) acts.push(Y.act);', '    if (follow) acts.push(Y.act);\n    acts.push("forage");'],
    [W, 'return Object.freeze([...acts, "threat", "chase", "evening"]);', 'return Object.freeze([...acts, "chase", "threat", "evening"]);'],
    [W, 'return [...before, spanOf(Y.act, before[i].to + 1, ticks),', 'return [...before, spanOf(Y.act, before[i].to, ticks),'],
    [W, '...clock.slice(i + 1).map((s) => ({ ...s, from: s.from + ticks, to: s.to + ticks }))', '...clock.slice(i + 1).map((s) => ({ ...s, from: s.from + ticks, to: s.to }))'],
    [W, 'if (!Array.isArray(clock) || !Array.isArray(acts) || clock.length !== acts.length) return false;', 'if (!Array.isArray(clock) || !Array.isArray(acts) || clock.length < acts.length) return false;'],
    [W, 'if (!s || s.act !== acts[i] || s.from !== at ||', 'if (!s || s.act !== acts[i] || s.from < at ||'],
    [W, 's.ticks !== s.to - s.from + 1 || s.ticks < 0 || (s.absent && s.ticks !== 0)', 's.ticks !== s.to - s.from || s.ticks < 0 || (s.absent && s.ticks !== 0)'],
    [W, 's.ticks !== s.to - s.from + 1 || s.ticks < 0 || (s.absent && s.ticks !== 0)', 's.ticks !== s.to - s.from + 1 || s.ticks < 0'],
    [W, 'export const walkTicks = (w) => (w.early ? ticksOf(w.shown) : ticksOf(w.n));', 'export const walkTicks = (w) => ticksOf(w.n);'],
    // the rows, the claim, the Brier score
    [W, 'export const drawOf = (w) => w.draw.map((d) => d + w.computeMs / w.n);', 'export const drawOf = (w) => w.draw.map((d) => d);'],
    [W, 'const B = Y.bounds, nw = Y.days.length * ARM_NAMES.length, ns = runWalks().length + nw, nd = Y.days.length;', 'const B = Y.bounds, nw = Y.days.length * ARM_NAMES.length, ns = runWalks().length, nd = Y.days.length;'],
    [W, '"SAME-15a": sameOf === ns && same === ns,', '"SAME-15a": sameOf === ns && same >= ns,'],
    [W, 'WALKS: walksOf === nw && walks === nw,', 'WALKS: walks === nw,'],
    [W, 'DAY: daysOf === nd && days === nd,', 'DAY: days === nd,'],
    [W, 'MEMORY: memoryOf === nd && memory === nd,', 'MEMORY: memoryOf === nd && memory >= nd,'],
    [W, '"D3-FOLLOW": isNum(median) && isNum(p95) && median <= B.median && p95 <= B.p95,', '"D3-FOLLOW": isNum(median) && isNum(p95) && median <= B.p95 && p95 <= B.p95,'],
    [W, '"D3-FOLLOW": isNum(median) && isNum(p95) && median <= B.median && p95 <= B.p95,', '"D3-FOLLOW": median !== null && p95 !== null && median <= B.median && p95 <= B.p95,'],
    [W, 'if (Y.registration.integrity.some((r) => rows[r] !== true))', 'if (Y.registration.weighed.some((r) => rows[r] !== true))'],
    [W, 'return { weighed: true, [name]: Y.registration.weighed.every((r) => rows[r] === true) ? "SUPPORTED" : "NOT SUPPORTED" };', 'return { weighed: true, [name]: Y.registration.weighed.some((r) => rows[r] === true) ? "SUPPORTED" : "NOT SUPPORTED" };'],
    [W, 'const F = Y.forecasts, name = Y.registration.claim, keys = claim.weighed ? [...ROWS, name] : [...Y.registration.integrity];', 'const F = Y.forecasts, name = Y.registration.claim, keys = claim.weighed ? [...ROWS] : [...Y.registration.integrity];'],
    [W, 'each = Object.fromEntries(keys.map((k) => [k, (F[k] - (came(k) ? 1 : 0)) ** 2]))', 'each = Object.fromEntries(keys.map((k) => [k, (F[k] - (came(k) ? 1 : 0)) ** 1]))'],
    [W, 'score: keys.reduce((s, k) => s + each[k], 0) / keys.length', 'score: keys.reduce((s, k) => s + each[k], 0) / (keys.length + 1)'],
    [W, 'export const goodOf = (bad) => D.goodAt("END", bad);', 'export const goodOf = (bad) => D.goodAt("NOON", bad);'],
    // the page module (brain/flyDayFollowPage.mjs)
    [P, 'export const SIDES = Object.freeze(["west", "east"]);', 'export const SIDES = Object.freeze(["east", "west"]);'],
    [P, 'export const SRC = Object.freeze({ food: COL.source, other: "#9aa7b8" });', 'export const SRC = Object.freeze({ food: COL.source, other: COL.source });'],
    [P, 'export const framesAt = (i) => { const t = i % Y.FRAMES + 1;', 'export const framesAt = (i) => { const t = i % Y.FRAMES;'],
    [P, 'return [(t - 1 + D.LEARNED_PLUME.shiftFrames) % Y.FRAMES + 1, t]; };', 'return [(t + D.LEARNED_PLUME.shiftFrames) % Y.FRAMES + 1, t]; };'],
    [P, 'return { fly: Y.walkerFor(arm, kit, end.fly.w), source: end.fly.w,', 'return { fly: end.fly, source: end.fly.w,'],
    [P, 'if (!end || !end.fly || !end.odors) throw new Error', 'if (!end || !end.odors) throw new Error'],
    [P, 'export const memoryKeptOf = (m) => (!m.source ? null : !m.fly ? true : m.fly.w.every((v, i) => Object.is(v, m.source[i])));', 'export const memoryKeptOf = (m) => (!m.source ? null : true);'],
    [P, 'const m = ends && ends[k] ? memoryFromDay({ kit, arm, end: ends[k] }) : memoryOf({ kit, k, arm, tryout, now });', 'const m = memoryOf({ kit, k, arm, tryout, now });'],
    [P, 'if (kept !== null) rec.memoryKept = kept;', 'if (kept === null) rec.memoryKept = kept;'],
    [P, '        if (rec.early) break;\n', ''],
    [P, 'text(g, `\\u2190 the wind, 10 cm/s; the fly is not told which source carries the food`, 8, 15);', 'text(g, `\\u2190 the wind, 10 cm/s`, 8, 15);'],
    [P, 'text(g, "the memory at each sniff: filled, it let the smell through; hollow, it blocked it", x0, y1 - 6, COL.ink);', 'text(g, "the memory at each sniff", x0, y1 - 6, COL.ink);'],
    [P, 'text(g, "2 cm: reached", x1,', 'text(g, "2 cm", x1,'],
    [P, 'const spec = Y.dayWalk(k, { tryout });', 'const spec = Y.dayWalk(k, { tryout: !tryout });'],
    [P, 'walks: [{ ...spec, show: true, every: false }]', 'walks: [{ ...spec, show: false, every: false }]'],
    [P, 'return { walk, ticks: Y.walkTicks(walk) };', 'return { walk, ticks: Y.walkTicks({ ...walk, early: false }) };'],
    // the runner (tools/flyDayFollowRun.mjs)
    [R, 'return Array.from({ length: days }, (_, k) => ({ kind: "day", k, arms: few.has(k) ? [...Y.ARM_NAMES] : [C.arm] }));', 'return Array.from({ length: days }, (_, k) => ({ kind: "day", k, arms: few.has(k) ? [C.arm] : [...Y.ARM_NAMES] }));'],
    [R, 'const few = new Set(tryout ? C.tryDays : C.days);', 'const few = new Set(tryout ? C.tryDays : C.kept);'],
    [R, 'export const idOf = (j) => `day:${j.k}`;', 'export const idOf = (j) => `day:${j.kind}`;'],
    [R, 'const kept = !walker || walker.w.every((v, i) => Object.is(v, fg.memory.END[i]));', 'const kept = !walker || walker.w.every((v, i) => Object.is(v, fg.memory.NOON[i]));'],
    [R, 'const walk = Y.walkOf(plume, { fly: walker, odors: fg.odors, seed: spec.seed, sniffSeed: spec.sniffSeed, trace: true });', 'const walk = Y.walkOf(plume, { fly: walker, odors: fg.odors, seed: spec.sniffSeed, sniffSeed: spec.sniffSeed, trace: true });'],
    [R, 'if (!c5) throw new Error(`flyDayFollowRun.runDay: no stage-8 clock for day ${k}`);', 'if (!c5) throw new Error(`flyDayFollowRun.runDay: no clock for day ${k}`);'],
    [R, 'if (!tryout && a.includes("--days")) return { ok: false };', 'if (false) return { ok: false };'],
    [R, 'if (!out || out.startsWith("--") || tryout === registered ||', 'if (!out || out.startsWith("--") || (tryout && registered) ||'],
    [R, 'if (!Number.isInteger(days) || days < 1 || days > (tryout ? C.tryout : C.nodeDays)) return { ok: false };', 'if (!Number.isInteger(days) || days < 1 || days > (tryout ? C.tryout + 1 : C.nodeDays)) return { ok: false };'],
    [R, 'registration: C.registration, path: "node", tryout,', 'registration: C.registration, path: "page", tryout,'],
    [R, 'seeds: { life0: D.lifeSeed(0, tryout), walk0: D.walkSeed(0, tryout), sniff0: D.sniffSeed(0, tryout) }', 'seeds: { life0: D.lifeSeed(0, !tryout), walk0: D.walkSeed(0, tryout), sniff0: D.sniffSeed(0, tryout) }'],
    [R, 'if (got !== h.sha256) throw new Error', 'if (got === h.sha256) throw new Error'],
    [R, 'if (!C.held[which]) throw new Error', 'if (false) throw new Error'],
    // the reader (tools/flyDayStage15bAgg.mjs)
    [A, 'for (const [f, v] of [["k", ask.k], ["arm", ask.arm], ["j", ask.j], ["seed", ask.seed], ["sniffSeed", ask.sniffSeed]])', 'for (const [f, v] of [["k", ask.k], ["arm", ask.arm], ["j", ask.j], ["sniffSeed", ask.sniffSeed]])'],
    [A, 'if (!(int(w.sniffs) && w.sniffs >= 0 && w.sniffs <= w.n))', 'if (!(int(w.sniffs) && w.sniffs >= 0 && w.sniffs <= w.n + 1))'],
    [A, 'if (!(int(w.through) && w.through >= 0 && w.through <= w.sniffs))', 'if (!(int(w.through) && w.through >= 0 && w.through <= w.n))'],
    [A, 'if (w.found !== (w.who >= 0))', 'if (w.found !== (w.who > 0))'],
    [A, 'if (!hex64(w.sha256))', 'if (!w.sha256)'],
    [W, 'export const ACTS6 = actsOf({ follow: true });', 'export const ACTS6 = actsOf({ walk: true, follow: true });'],
    [R, 'out.clock = Y.clockWithFollow(up === undefined ? c5 : clockWithWalk(c5, up), Y.walkTicks(w));', 'out.clock = Y.clockWithFollow(c5, Y.walkTicks(w));'],
    [R, 'out.walkUp = up === undefined ? null : up;', 'out.walkUp = null;'],
    [A, 'if (f.tryout !== false) why.push', 'if (f.tryout === undefined) why.push'],
    [A, 'if (f.registration && f.registration.registeredAt !== C.registration.registeredAt)', 'if (f.registration && f.registration.registeredAt === C.registration.registeredAt)'],
    [A, 'if (!sameCopy(f.copy, want.copy))', 'if (false)'],
    [A, 'if (jobs.length !== want.nodeDays)', 'if (jobs.length > want.nodeDays)'],
    [A, 'jobs.forEach((d, i) => { if (d.k !== i)', 'jobs.forEach((d, i) => { if (false)'],
    [A, 'if (!Y.clockOkActs(d.clock, seven ? Y.ACTS7 : Y.ACTS6))', 'if (false)'],
    [A, 'const seven = !upDays || upDays.has(d.k);', 'const seven = true;'],
    [A, 'const seven = !upDays || upDays.has(d.k);', 'const seven = !upDays || !upDays.has(d.k);'],
    [A, 'if (!Y.clockOkActs(d.clock, seven ? Y.ACTS7 : Y.ACTS6))', 'if (!Y.clockOkActs(d.clock, seven ? Y.ACTS7 : Y.ACTS7))'],
    [A, 'if (hasUp !== seven) why.push', 'if (false) why.push'],
    [A, 'const upDays = new Set((node11b.walks || []).filter((w) => w.cond === "FULL").map((w) => w.k));', 'const upDays = new Set();'],
    [A, 'if (walks.length !== want.pageWalks.length)', 'if (walks.length > want.pageWalks.length)'],
    [A, 'if (!(int(w.shown) && w.shown === w.n && w.early === false))', 'if (!(int(w.shown) && w.shown <= w.n))'],
    [A, 'if (!(Array.isArray(w.draw) && w.draw.length === w.n && w.draw.every((d) => fin(d) && d >= 0)))', 'if (!(Array.isArray(w.draw) && w.draw.length >= 1 && w.draw.every((d) => fin(d) && d >= 0)))'],
    [A, '} else if (w.draw !== undefined) why.push', '} else if (false) why.push'],
    [A, 'else if (sha256(Buffer.from(w.every, "base64")) !== w.sha256)', 'else if (sha256(Buffer.from(w.every, "base64")) === w.sha256)'],
    [A, 'if (!d.follow) why.push(`the page\'s day ${d.k} has no follow act`);', 'if (false) why.push(`the page\'s day ${d.k} has no follow act`);'],
    [A, 'if (!d.walk) why.push(`the page\'s day ${d.k} has no walk upwind`);', 'if (false) why.push(`the page\'s day ${d.k} has no walk upwind`);'],
    [A, 'return Object.entries(C.held).filter(([k, h]) => sha[k] !== h.sha256)', 'return Object.entries(C.held).filter(([k, h]) => sha[k] === h.sha256)'],
    [A, 'for (const job of node15a.jobs || []) if (job.kind === "arm")', 'for (const job of node15a.jobs || []) if (job.kind === "draw")'],
    [A, 'const w = (job.walks && job.walks.END || [])[0];', 'const w = (job.walks && job.walks.NOON || [])[0];'],
    [A, 'if (Y.sameAs15a(w, b)) { n++; return; }', 'if (true) { n++; return; }'],
    [A, 'for (const w of page.walks || []) one(w, "the page\'s");', 'for (const w of page.walks || []) if (false) one(w, "the page\'s");'],
    [A, 'if (Y.sameWalk(w, b)) n++; else why.push', 'if (true) n++; else why.push'],
    [A, 'if (!Pl.sameWalk(w, d.walk)) why.push', 'if (false) why.push'],
    [A, 'if (!Y.sameWalk({ ...d.follow }, fw)) why.push', 'if (false) why.push'],
    [A, 'if (J(d.clock) !== J(Y.clockWithFollow(Pl.clockWithWalk(n.clock, w.ticks), Y.walkTicks(fw))))', 'if (false)'],
    [A, 'if (!Y.clockOkActs(d.clock)) why.push("the clock is not seven acts, whole from tick 0");', 'if (false) why.push("the clock is not seven acts, whole from tick 0");'],
    [A, 'if (!s.forage) why.push("forage (C1)");', 'if (false) why.push("forage (C1)");'],
    [A, 'if (!s.threat) why.push(`the threat (${s.threatMiss.join(", ")})`);', 'if (false) why.push(`the threat (${s.threatMiss.join(", ")})`);'],
    [A, 'if (!s.chase) why.push("the chase (C1\')");', 'if (false) why.push("the chase (C1\')");'],
    [A, 'for (const f of SIX) if (!(o.fields[f] <= tol))', 'for (const f of SIX) if (!(o.fields[f] <= 1))'],
    [A, 'if (o.phi.ticks !== 1500 || !(o.phi.largest <= tol))', 'if (o.phi.ticks !== 1500 || !(o.phi.largest <= 1))'],
    [A, 'if (d.follow.memoryKept !== true) why.push', 'if (d.follow.memoryKept === false) why.push'],
    [A, 'for (const f of ["sniffs", "through"]) if (d.follow[f] !== b[f])', 'for (const f of ["sniffs"]) if (d.follow[f] !== b[f])'],
    [A, 'const a = (page.walks || []).filter((w) => w.draw).flatMap((w) => Y.drawOf(w));', 'const a = (page.walks || []).filter((w) => w.every).flatMap((w) => Y.drawOf(w));'],
    [A, 'p95: a.length ? nearestRank(a, 0.95) : null', 'p95: a.length ? nearestRank(a, 0.90) : null'],
    [A, 'nodeWalks: Y.runWalks(false), pageWalks: Y.pageWalks(false), days: C.days, nodeDays: C.nodeDays', 'nodeWalks: Y.runWalks(true), pageWalks: Y.pageWalks(false), days: C.days, nodeDays: C.nodeDays'],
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
