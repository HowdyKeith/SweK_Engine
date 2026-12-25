// WebGLEngine/tools/ship/bomberTrainerHeadon.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY TRAINERS NEVER WIN HEAD-ON, AND WHETHER TIME FIXES IT (registered first in docs/BOMBER-TRAINER-HEADON.md, before this code). The page's trainer fight head-on (scale 2, BF.build's default pilots, the hand
// gunner's rule) flown 300 s: REG-3 (three trainers, regular gunners), MID-3 and MID-5 (three and five, middle gunners); seeds 9201-9264. Per fight the bomber's and each trainer's end and when, and the hits, also
// as they stood at 90 and 180 s. Per trainer its FIRST PASS: from the first tick inside 450 m until the range is 140 m or less, or starts to open, or it is lost -- how long, ticks with a parts-trigger solution,
// ticks held for a team-mate, rounds fired, the smallest predicted miss in part radii, and, two seconds (a round's life) after the pass ended, its rounds with those fired inside 140 m (firedAll) and its hits. Everything is read from the states a tick starts with; nothing is
// changed. The check: seeds 9201-9208 also flown at 90 s must be the 300 s fight as it stood at 90 s. Flies the seeds in four parallel shares.
// Writes brain/rig-results/bomber-trainer-headon.json unread; --read reads it once. The gate is tools/ship/bomberTrainerHeadon-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-trainer-headon.json");
export const SEEDS = Object.freeze(Array.from({ length: 64 }, (_, i) => 9201 + i)), CHECK_SEEDS = SEEDS.slice(0, 8), SHARES = 4;
export const SECONDS = 300, MARKS = Object.freeze([90, 180]), REACH = 450, BREAK = 140, AFTER_S = 2;
export const SETUPS = Object.freeze({ "reg-3": Object.freeze({ fighters: 3, gunners: "regular" }), "mid-3": Object.freeze({ fighters: 3, gunners: "middle" }), "mid-5": Object.freeze({ fighters: 5, gunners: "middle" }) });
export const ARMS = Object.freeze(Object.keys(SETUPS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name, seconds = SECONDS) {
    const S = SETUPS[name]; if (!S) throw new Error(`bomberTrainerHeadon: no arm ${name}`);
    return BF.build(seed, "head-on", { fighterClass: "trainer", fighters: S.fighters, gunners: S.gunners, seconds });
}
const standing = (arena) => ({ bomber: arena.crafts[0].status, trainers: arena.crafts.slice(1).map((c) => c.status), hits: BF.tally(arena).hitsOnBomber, tick: arena.i });
/** One fight with its log. `arena.i` counts ticks done, so before a step it is the tick about to be flown. */
export function flyArm(seed, name, seconds = SECONDS) {
    const { arena } = armArena(seed, name, seconds), bomber = arena.crafts[0], hz = Math.round(1 / arena.dt), at = {}, ends = new Map();
    const L = arena.crafts.slice(1).map((c) => ({ c, p: null, before: Infinity }));
    const close = (q, how) => { q.p.end = how; q.p.ticks = arena.i - q.p.from; q.p.fired = q.c.gun.fired; };
    while (!arena.done) {
        for (const q of L) {
            const { c } = q; if (q.p && q.p.end) { if (q.p.hits === null && arena.i >= q.p.from + q.p.ticks + AFTER_S * hz) { q.p.hits = c.hits; q.p.firedAll = c.gun.fired; } continue; }
            if (c.status !== "airborne") { if (q.p) close(q, "lost"); continue; }
            const r = Math.hypot(...c.state.pos.map((v, k) => v - bomber.state.pos[k]));
            if (!q.p) { if (r <= REACH) q.p = { from: arena.i, end: null, ticks: 0, solution: 0, held: 0, fired: 0, firedAll: 0, hits: null, best: null }; }
            else if (r <= BREAK) close(q, "through"); else if (r > q.before) close(q, "opened");
            if (q.p && !q.p.end) {
                const parts = BM.partCentres(bomber.bomber, bomber.state), f = D.fireControlParts(c.state, bomber.state, parts, c.gun, c.spec, c.guide);
                if (f.fire) q.p.solution++;
                if (f.part >= 0) { const m = f.miss / parts[f.part].radius; if (q.p.best === null || m < q.p.best) q.p.best = m; }
                q.heldBefore = c.held;
            }
            q.before = r;
        }
        A.stepArena(arena);
        for (const q of L) if (q.p && !q.p.end) q.p.held += q.c.held - q.heldBefore;
        for (const c of arena.crafts) if (c.status !== "airborne" && !ends.has(c.id)) ends.set(c.id, arena.t);
        for (const m of MARKS) if (arena.i === m * hz) at[m] = standing(arena);
    }
    for (const q of L) if (q.p) { if (!q.p.end) close(q, q.c.status === "airborne" ? "time" : "lost"); if (q.p.hits === null) { q.p.hits = q.c.hits; q.p.firedAll = q.c.gun.fired; } }
    const end = standing(arena); for (const m of MARKS) at[m] ??= end;   // over before the mark: it stood as it ended
    return { seed, arm: name, ...end, ends: arena.crafts.map((c) => ends.get(c.id) ?? null), at, passes: L.map((q) => q.p) };
}
/** The 90 s fight's end beside the 300 s fight as it stood at 90 s. */
export const checkOf = (seed, name) => { const s = standing(A.runArena(armArena(seed, name, 90).arena)); return { seed, arm: name, short: s }; };

const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const count = (F, key) => ({ down: F.filter((f) => key(f) === "destroyed").length, survived: F.filter((f) => key(f) === "airborne").length, rammed: F.filter((f) => key(f) === "collided").length });
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), T = F.flatMap((f) => f.trainers), P = F.flatMap((f) => f.passes), made = P.filter(Boolean), done = made.filter((p) => p.end === "through" || p.end === "opened"), lostBy = {};
        for (const s of T) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, at90: count(F, (f) => f.at[90].bomber), at180: count(F, (f) => f.at[180].bomber), at300: count(F, (f) => f.bomber), fell: F.filter((f) => FELL.includes(f.bomber)).length, medianDownS: median(F.filter((f) => f.bomber === "destroyed").map((f) => f.ends[0])), trainers: T.length, lostBy,
            passes: { made: made.length, lostIn: made.filter((p) => p.end === "lost").length, finished: done.length, noSolution: done.filter((p) => p.solution === 0).length, medianS: median(done.map((p) => p.ticks / 30)), medianBestMiss: median(done.filter((p) => p.best !== null).map((p) => p.best)), solutionTicks: done.reduce((n, p) => n + p.solution, 0), heldTicks: done.reduce((n, p) => n + p.held, 0), fired: done.reduce((n, p) => n + p.fired, 0), firedAll: done.reduce((n, p) => n + p.firedAll, 0), hits: done.reduce((n, p) => n + p.hits, 0), mostFired: Math.max(0, ...done.map((p) => p.fired)) } };
    }
    return per;
}
export function reading(fights, checks) {
    const per = report(fights), same = (c) => { const f = fights.find((x) => x.seed === c.seed && x.arm === c.arm); return !!f && JSON.stringify(f.at[90]) === JSON.stringify(c.short); };
    const checkHolds = checks.length === CHECK_SEEDS.length * ARMS.length && checks.every(same), valid = checkHolds && ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), gate = (a) => (!valid ? "VOID" : unflyable.includes(a) ? "VOID (UNFLYABLE)" : null);
    const time = (a, tag) => gate(a) ?? (per[a].at300.down < 8 ? "NOT SHOWN" : (per[a].at300.survived >= 8 ? "TIME MAKES HEAD-ON TWO-SIDED" : "TIME WINS IT FOR THE TRAINERS") + tag), p = per["mid-3"].passes;
    return { per, checkHolds, valid, unflyable, r1: time("mid-3", ""), r2: time("mid-5", " (FIVE)"), r3: gate("reg-3") ?? (per["reg-3"].at300.down <= 2 ? "REGULAR GUNNERS STILL STOP THEM" : "NOT SHOWN"),
        r4: gate("mid-3") ?? (p.finished < 40 ? "VOID (TOO FEW)" : p.noSolution * 2 >= p.finished ? "MOST FIRST PASSES NEVER GET A SHOT" : "NOT SHOWN") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberTrainerHeadon", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const R = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(R.fights, R.checks); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) { const S = shareSeeds(Number(at)); process.stdout.write(JSON.stringify({ fights: S.flatMap((s) => ARMS.map((a) => flyArm(s, a))), checks: S.filter((s) => CHECK_SEEDS.includes(s)).flatMap((s) => ARMS.map((a) => checkOf(s, a))) })); }
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const R = await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i))), order = (x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm), fights = R.flatMap((r) => r.fights).sort(order), checks = R.flatMap((r) => r.checks).sort(order);
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-trainer-headon", registered: "docs/BOMBER-TRAINER-HEADON.md", flownAt: new Date().toISOString(), fights, checks }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights, ${checks.length} checks) -- unread; commit it, then --read once`);
    }
}
