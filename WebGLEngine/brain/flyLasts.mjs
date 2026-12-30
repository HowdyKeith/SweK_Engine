// WebGLEngine/brain/flyLasts.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyHard-selfcheck.mjs. Registered with: brain/FLY_RAIN_WORLD_WIP.md section 22.
//
// LASTS: A SHORT MEMORY IN EACH LOOMING CELL OF HOW NEAR ITS BAR IT HAS BEEN. Leaves flick, an attacker keeps growing: a cell that stays near its bar counts though it never passes it. It goes on top of brain/flyHush.mjs's HUSH and only adds cells.
// That the real cells do this is not known: the device and its numbers are this repo's, chosen on practice flights, and brain/flyHard.mjs holds the flights that tried it. Pure: no node import, no DOM.
"use strict";
import * as B from "./flyEyeToFrame.mjs";
import { createArmModel } from "./flyCalm.mjs";
import { createLateLevel } from "./flyBothEyes.mjs";
import { HUSH_RULES, createBright, countHushed } from "./flyHush.mjs";

const STEP = B.STIM.step;
/** Section 22.1's rule: HUSH, the memory's `hold` (s, how fast it forgets), `share` (what it must pass for the cell to count) and `least` (how low the bar can be that it is measured against, in the arms' own units: a flicker in a quiet view is not worth remembering). */
export const LASTS = Object.freeze({ ...HUSH_RULES.HUSH, hold: 0.05, share: 0.25, least: 2000 });

/**
 * The memories of `n` cells under a rule: step(weakest, bright, at, active) puts in how near its bar each cell is now -- the level `at` or `least`, whichever is higher; 1 at the most, 0 where it does not pass `hush` times its own brightening, a bar too, so what passes it is measured against the others -- marks in `active` the cells whose memory passes `share`, and returns how many it added.
 * held: the memories. A rule without `hold` adds none.
 */
export function createMemory(n, { hush = 0, hold = 0, share = 1, least = 0 } = {}) {
    const held = new Float64Array(n), part = hold && STEP / hold; return { held, step(weakest, bright, at, active) {
        if (!hold) return 0; let more = 0; for (let k = 0; k < n; k++) { const x = weakest[k], own = hush * bright[k]; held[k] += part * ((x > own ? Math.min(1, x / Math.max(at, least)) : 0) - held[k]); if (held[k] > share && !active[k]) { active[k] = 1; more++; } } return more;
    } };
}
/** The looming model under LASTS, in flyHush's createHushModel's shape: step(frame) -> { nAct, active, level }. `level`: a createLateLevel to go on with; it is HUSH's own. */
export function createLastsModel({ w = B.FRAME.w, h = B.FRAME.h, units, rule = LASTS, level = createLateLevel(rule) }) {
    const m = createArmModel({ w, h, units }), b = createBright({ w, h, units: m.units }), active = new Uint8Array(m.units.length), memory = createMemory(active.length, rule);
    return { units: m.units, step(frame) { const { weakest } = m.step(frame), bright = b.step(frame), at = level.at(), { n, top } = countHushed(weakest, bright, at, rule, active), more = memory.step(weakest, bright, at, active); level.saw(top); return { nAct: n + more, active, level: at }; } };
}
