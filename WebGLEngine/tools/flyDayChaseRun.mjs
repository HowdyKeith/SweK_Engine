// WebGLEngine/tools/flyDayChaseRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayChase-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 11.
//
//   node tools/flyDayChaseRun.mjs --out <json path> --registered | --tryout
//
// STAGE 4a ON THE KEY PATH, IN NODE (section 11.3's rows S1, CHASE, NULL, FLAT, SINE, SCR, ORI, SHUF, DELAY, ACQ; C1 is the page's, tools/ship/flyDay.mjs --stage 4a, read against this file's card block).
// For every arm (brain/flyDayChase.WIRINGS: 29), every delay (DAY_CHASE.delays: 0..5 ticks) and every registered life (DAY_CHASE.lives, 540000001 + 7919 k), one chase (flyDayChase.runChase) whose
// circuit is brain/flyTracking.wiringOf's own read-out ("none": 0). On every bearing the circuit sees, the page's reader (flyDayChase.wiringOf) is asked too and compared bit for bit: row S1's count.
// Written: per arm and delay, each life's scores as columns (in-front ticks, scored ticks, the sum of |e|, the first in-front tick, never, ticks standing, the least distance, the passer's last place);
// S1's counts per arm; the sha256s of the circuit's modules; the card block (DAY_CHASE.card's wiring and delay on the two card lives, every tick, for C1). PRINTS NO ROW: tools/flyDayStage4aAgg.mjs
// (committed before the run) reads it once.
// One of --registered or --tryout must be named (2026-12-22, after the registered run was once started by a command that meant a try-out and left --tryout off; FLY_DAY_DEMO_WIP 11.7).
// --tryout: two lives that are not registered (640000001 + 7919 k, k 0 and 1), the arms fly:medial, flat and none, at 3 ticks only: a check that the command works. The file says so, and the reader
// refuses it.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as C from "../brain/flyDayChase.mjs";
import * as T from "../brain/flyTracking.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const TRYOUT = Object.freeze({ lives: Object.freeze([C.DAY_CHASE.tryout[0], C.DAY_CHASE.tryout[1]]), wirings: Object.freeze(["fly:medial", "flat", "none"]), delays: Object.freeze([3]) });
/** The circuit's modules, whose sha256s the file keeps. */
export const MODULES = Object.freeze(["brain/flyTracking.mjs", "brain/lc10Topology.mjs", "brain/lc10Synapses.mjs", "brain/lc10Places.mjs", "brain/flyDayChase.mjs"]);
export const modulesSha = (read = (rel) => fs.readFileSync(path.join(ENG, rel))) => Object.fromEntries(MODULES.map((m) => [m, createHash("sha256").update(read(m)).digest("hex")]));

/** flyTracking's read-out for an arm (the key path's circuit), and the page's reader's. */
export const keyS = (w) => (w === "none" ? () => 0 : T.wiringOf(w).S);
export const pageS = (w) => C.wiringOf(w).S;
/** One arm at one delay over lives: the scores as columns, and S1's comparisons. The circuit the life runs on is keyS's; pageS is asked on the same bearing and compared bit for bit. */
export function runArm(w, delay, lives, { key = keyS(w), page = pageS(w) } = {}) {
    let compared = 0, mismatches = 0;
    const S = (e) => { const a = key(e), b = page(e); compared++; if (!Object.is(a, b)) mismatches++; return a; };
    const col = { inFront: [], scored: [], sumAbsE: [], first: [], never: [], stood: [], least: [], passer: [] };
    for (const seed of lives) {
        const life = new C.ChaseLife({ delay }).reset(seed); while (!life.done) life.advance(S);
        const s = C.scoresOf(life); for (const f of ["inFront", "scored", "sumAbsE", "first", "never", "stood", "least"]) col[f].push(s[f]);
        col.passer.push([life.px, life.py]);
    }
    return { wiring: w, delay, ...col, s1: { compared, mismatches } };
}
/** The card block's lives: the registered card lives, or the try-out's first life. Pure. */
export const cardLivesOf = (tryout = false) => (tryout ? [TRYOUT.lives[0]] : C.cardLives());
/** The card block: the card's wiring and delay on its lives, every tick (flyDayChase.TRACE_FIELDS as columns) and the scores. */
export function cardOf(tryout = false) {
    const { wiring, delay } = C.DAY_CHASE.card, lives = cardLivesOf(tryout);
    return { wiring, delay, lives: lives.map((seed) => { const r = C.runChase(seed, keyS(wiring), { delay, trace: true }), { trace, ...scores } = r; return { seed, scores, trace: C.columnsOf(trace) }; }) };
}
/** The whole run: { arms: [runArm ...] in wiring-major order, s1 }. */
export function runAll({ lives, wirings, delays }) {
    const arms = []; for (const w of wirings) for (const d of delays) arms.push(runArm(w, d, lives));
    const s1 = { compared: arms.reduce((s, a) => s + a.s1.compared, 0), mismatches: arms.reduce((s, a) => s + a.s1.mismatches, 0) };
    return { arms, s1 };
}

/** The command's arguments: { ok, out, tryout } or { ok: false } (exactly one of --registered and --tryout, and --out). Pure: the gate checks the refusals here, so that no broken refusal can make
 *  a gate start the registered run. */
export function argsOf(a) {
    const opt = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };
    const out = opt("--out"), tryout = a.includes("--tryout"), registered = a.includes("--registered");
    if (!out || out.startsWith("--") || tryout === registered || a.some((x) => x.startsWith("--") && x !== "--out" && x !== "--tryout" && x !== "--registered")) return { ok: false };
    return { ok: true, out, tryout };
}
const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const A = argsOf(process.argv.slice(2));
    if (!A.ok) { console.error("usage: node tools/flyDayChaseRun.mjs --out <json path> --registered | --tryout"); process.exit(2); }
    const { out, tryout } = A, t0 = Date.now(), lives = tryout ? TRYOUT.lives : C.DAY_CHASE.lives, wirings = tryout ? TRYOUT.wirings : C.WIRINGS, delays = tryout ? TRYOUT.delays : C.DAY_CHASE.delays;
    const run = runAll({ lives, wirings, delays });
    fs.writeFileSync(out, JSON.stringify({ round: "fly-day-stage4a", section: C.DAY_CHASE.section, registration: C.REGISTRATION, path: "key", tryout, lives, wirings, delays,
        world: { ticks: C.DAY_CHASE.ticks, scoredFrom: C.DAY_CHASE.scoredFrom, gain: C.DAY_CHASE.gain, turnPerTick: C.DAY_CHASE.turnPerTick, stopCm: C.DAY_CHASE.stopCm, meander: C.DAY_CHASE.meander, overlap: C.DAY_CHASE.overlap },
        modules: modulesSha(), ...run, card: cardOf(tryout), seconds: (Date.now() - t0) / 1000 }) + "\n");
    console.log(`[flyDayChaseRun] wrote ${out}: ${run.arms.length} arm-delays x ${lives.length} lives${tryout ? " (TRYOUT: not the registered experiment)" : ""}; no row is printed here (tools/flyDayStage4aAgg.mjs reads it)`);
}
