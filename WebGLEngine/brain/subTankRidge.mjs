// WebGLEngine/brain/subTankRidge.mjs -- UNNUMBERED (the registration is "FOLLOW-UP 46" of brain/SUB_FIELD_NAV_WIP.md, the gate brain/subTankRidge-selfcheck.mjs, the user render/subAquariumSim.mjs setRidge)
//
// A RIDGE ACROSS THE SUB AQUARIUM'S FLOOR, and the three things a sub needs to live with one: the depth target held off it (brain/subTerrain3dNav.mjs shallowestAhead and heightToHold, the rules of FOLLOW-UPs 44 and 45), the test of a hull that touches it, and the ICE RULE: a berg or a ship the
// floor will not let the vessel pass under is planned round. The floor is a function (x, y) -> depth in metres. Pure: no DOM, no clock, no Math.random.
"use strict";
import * as T from "./subTerrain3dNav.mjs";
import { segmentDistance } from "./subFieldNav.mjs";

export const RIDGE = Object.freeze({ base: 50, sigma: 22, midLo: 0.44, midHi: 0.56, crestLo: 15, crestHi: 24, swayLo: 4, swayHi: 12, waveLo: 180, waveHi: 320 });
/** 3 m above the floor within 40 m of the goal (FOLLOW-UP 44); a goal is drawn at least GOAL_FLOOR m above it; the look the page uses and the one of before. */
export const GOAL_RULE = Object.freeze({ within: 40, altitude: 3 }), GOAL_FLOOR = 3, LOOK = 40, OLD_LOOK = 20;
/** What the page offers: the floor as each choice asks the tank for it (render/subAquariumSim.mjs setRidge); null is the flat floor. */
export const CHOICES = Object.freeze({ "": null, ahead: Object.freeze({ look: LOOK, ice: false }), old: Object.freeze({ look: OLD_LOOK, ice: false }),
    over: Object.freeze({ look: LOOK, ice: false, pass: true, round: false }), round: Object.freeze({ look: LOOK, ice: false, pass: true, round: true }) });   // over first: FOLLOW-UP 47's read
const mulberry = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// FOLLOW-UP 47: A PASS through the ridge, and the plan told of it. The gap is flat-bottomed, `w` its half width; its middle is the place on the ridge's line the sea leaves most open. ROUND is what the plan reads: the floor every `step` m on lines `line` m apart, as capsules of radius line / 2.
export const PASS = Object.freeze({ w: 50, lo: 70, hi: 230, step: 4 }), ROUND = Object.freeze({ step: 2.5, line: 10, goalClear: 28 });
/** The ridge of a sea: { mid, crest, sway, wave, phase, pass, floor(x, y) } -- across the whole width, its line at x = mid + sway sin(2 pi y / wave + phase), its top `crest` m deep and rising and falling by up to 2 m along it (never shallower than crest). */
/** `pass` ({ y, w } or null, the default: none) cuts it: at |dy| well inside w the floor is `base` again. */
export function tankRidge(seed, { length = 500, pass = null } = {}) {
    const r = mulberry((seed * 2246822519 + 46) >>> 0), u = (lo, hi) => lo + (hi - lo) * r(), R = RIDGE;
    const mid = length * u(R.midLo, R.midHi), crest = u(R.crestLo, R.crestHi), sway = u(R.swayLo, R.swayHi), wave = u(R.waveLo, R.waveHi), phase = u(0, 6.28);
    const floor = (x, y) => { const a = 2 * Math.PI * y / wave + phase, top = crest + 1 + Math.sin(2.3 * a); return R.base - (R.base - top) * Math.exp(-((x - mid - sway * Math.sin(a)) ** 2) / (2 * R.sigma ** 2)) * (pass ? 1 - Math.exp(-Math.pow((y - pass.y) / pass.w, 4)) : 1); };
    return Object.freeze({ seed, mid, crest, sway, wave, phase, pass, floor });
}
/** Where a ridge's pass goes in a sea: { y, w } at the one of the PASS places on its line farthest from the edges of the obstacles that do not move, the lower y on a tie. */
export function passOf(ridge, obstacles, { w = PASS.w } = {}) {
    let y = PASS.lo, best = -Infinity;
    for (let q = PASS.lo; q <= PASS.hi; q += PASS.step) {
        const x = ridge.mid + ridge.sway * Math.sin(2 * Math.PI * q / ridge.wave + ridge.phase), room = obstacles.reduce((m, o) => (o.lane ? m : Math.min(m, Math.hypot(o.x - x, o.y - q) - o.r)), Infinity);
        if (room > best) { best = room; y = q; }
    }
    return Object.freeze({ y, w });
}
/** The floor read once for the plans: a function need -> the capsules ({ ax, ay, bx, by, r }, brain/subHardNav.mjs planShapes) that cover every reading shallower than `need` metres in a tank of length x width. */
export function shallows(floor, { length, width }) {
    const { step, line } = ROUND, r = line / 2, nx = Math.floor(length / step) + 1, rows = Array.from({ length: Math.round(width / line) }, (_, i) => (i + 0.5) * line).map((y) => ({ y, d: Float64Array.from({ length: nx }, (_, i) => floor(i * step, y)) }));
    return (need) => {
        const out = [];
        for (const { y, d } of rows) for (let i = 0; i < nx; i++) if (d[i] < need) {
            let j = i; while (j + 1 < nx && d[j + 1] < need) j++;
            const a = i * step, b = j * step, mid = (a + b) / 2; out.push({ ax: Math.min(a + r, mid), ay: y, bx: Math.max(b - r, mid), by: y, r }); i = j;
        }
        return out;
    };
}
/** Is a goal at least ROUND.goalClear m from every place too shallow for a boat at its depth? */
export const clearOfRidge = (shapes, g) => shapes.every((s) => segmentDistance(g.x, g.y, s.ax, s.ay, s.bx, s.by) >= s.r + ROUND.goalClear);
/** The floor depth a boat bound for `goal` needs so that nothing makes it climb. */
export const roomFor = (goal) => goal.depth + T.ALTITUDE;
/** The depth to ask for at (x, y) on heading h when `want` is wanted: `want`, or as deep as the floor under and out to `look` metres ahead allows. `goal` ({ x, y }, a courier's) brings the goal rule in and ends the look at the goal. look 0 asks for `want` as it is. */
export function holdOff(floor, x, y, h, want, look, goal = null) {
    if (!(look > 0)) return want;
    const reach = goal ? Math.hypot(goal.x - x, goal.y - y) : Infinity, up = goal ? T.heightToHold(GOAL_RULE, goal, x, y) : T.ALTITUDE;
    return Math.min(want, T.shallowestAhead(floor, x, y, h, look, reach) - up);
}
/** The water under the hull's lowest point (m): the floor less the depth, the half height and what the pitch adds; at or below 0 it touches. */
export const underKeel = (floor, spec, x, y, depth, pitch) => floor(x, y) - depth - (spec.radius * Math.cos(pitch) + 0.5 * spec.length * Math.abs(Math.sin(pitch)));
/** THE ICE RULE: can no vessel held ALTITUDE off this floor pass under the obstacle (at [x, y], disc grown by `look`)? True for a finite keel deeper, with its clearance, than the shallowest of nine points allows. An island (no keel) is planned round anyway: false. */
export const blockedByFloor = (floor, o, [x, y], look) => Number.isFinite(o.keel) && T.keelNeed(o) > T.footprintFloor(floor, { x, y, r: o.r + look }) - T.ALTITUDE;
