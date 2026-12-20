// WebGLEngine/brain/subRoughFloor.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 34" of brain/SUB_FIELD_NAV_WIP.md, the command tools/ship/subRoughFloorStudy.mjs, the gate brain/subRoughFloor-selfcheck.mjs)
//
// A FLOOR THAT RISES INTO THE VESSEL'S DEPTH (`nav-3d-rough-floor`). brain/subTerrain3dNav.mjs flew the hard-islands scenarios over a floor 47 to 105 m deep and nothing ever grounded. Here the floor is a function (x, y): a base of 25 to 45 m, one sinusoid along the track and one RIDGE across
// the route (Gaussian along the chord, flat-topped across it, a crest at 14 to 26 m), flown with the three arms of subTerrain3dNav (`any`, `any+floor`, `any+3d`) under two conditions: the floor read exactly, and read with the terrain mission's own sonar error (0.3 m).
// OPTIMISTIC, said plainly: one ridge, no cliffs or overhangs, white reading error, the plan is a plan view (a ridge is flown over by the depth clamp, never planned round). Pure: no DOM, no clock, no Math.random.
"use strict";
import * as T from "./subTerrain3dNav.mjs";
import * as H from "./subHardNav.mjs";
import * as MT from "./missionTask.mjs";
import * as N from "./subFieldNav.mjs";
import * as P from "../tools/ship/subTerrainStudy.mjs";

export const CONDITIONS = Object.freeze(["exact", "noisy"]), SONAR_SD = MT.SONAR_NOISE;
export const HELD34 = Object.freeze(N.range(34001, 34060)), SETS = Object.freeze({ dev: T.SETS.dev, held34: HELD34 });
export const ROUGH = Object.freeze({ baseLo: 25, baseHi: 45, aLo: 2, aHi: 4, lLo: 100, lHi: 160, fracLo: 0.35, fracHi: 0.65, offMax: 20, sigma: 22, halfLo: 50, halfHi: 90, crestLo: 14, crestHi: 26 });
const mulberry = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** The parameters for a seed, from the seed's own generator (not the scenario's): { base, a, l, p, u0, v0, half, crest, H (the ridge's height), ux, uy (the unit chord), sx, sy (the start) }. */
export function roughParams(seed, scenario = H.hardScenario(seed, T.KIND)) {
    const r = mulberry((seed * 1103515245 + 12345) >>> 0), u = (lo, hi) => lo + (hi - lo) * r(), R = ROUGH, st = scenario.start, g = scenario.goal;
    const dx = g.x - st.x, dy = g.y - st.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
    const base = u(R.baseLo, R.baseHi), a = u(R.aLo, R.aHi), l = u(R.lLo, R.lHi), p = u(0, 6.28), u0 = len * u(R.fracLo, R.fracHi), v0 = u(-R.offMax, R.offMax), half = u(R.halfLo, R.halfHi), crest = u(R.crestLo, R.crestHi);
    const Hh = Math.max(0, base + a * Math.sin(2 * Math.PI * u0 / l + p) - crest);
    return Object.freeze({ base, a, l, p, u0, v0, half, crest, H: Hh, ux, uy, sx: st.x, sy: st.y });
}
/** The floor (x, y) -> depth of metres for the parameters: base + a sin(2 pi u / l + p) - H exp(-(u - u0)^2 / (2 sigma^2)) exp(-((v - v0) / half)^4), u along the chord from the start and v across it. */
export function floorFn(q) {
    return (x, y) => {
        const du = (x - q.sx) * q.ux + (y - q.sy) * q.uy, dv = -(x - q.sx) * q.uy + (y - q.sy) * q.ux, w = (dv - q.v0) / q.half;
        return q.base + q.a * Math.sin(2 * Math.PI * du / q.l + q.p) - q.H * Math.exp(-((du - q.u0) ** 2) / (2 * ROUGH.sigma ** 2)) * Math.exp(-(w ** 4));
    };
}
/** The point of the ridge's centre line and the floor there (the crest as flown). */
export const crestAt = (q) => { const x = q.sx + q.u0 * q.ux - q.v0 * q.uy, y = q.sy + q.u0 * q.uy + q.v0 * q.ux; return { x, y, depth: floorFn(q)(x, y) }; };

/** Fly one seed under an arm and a condition: subTerrain3dNav.flyTerrain over the rough floor, the record plus { condition, crest }. */
export function flyRough(pilot, seed, arm, condition, o = {}) {
    if (!CONDITIONS.includes(condition)) throw new Error(`subRoughFloor.flyRough: unknown condition "${condition}" (${CONDITIONS.join(", ")})`);
    const q = roughParams(seed), r = T.flyTerrain(pilot, seed, arm, { ...o, terrain: floorFn(q), sonarSd: condition === "noisy" ? SONAR_SD : 0 });
    return { ...r, condition, crest: q.crest };
}
/** Every seed's three arms under both conditions: seed-major, then condition, then arm. */
export function evaluateRough(pilot, seeds, o = {}) { const out = []; for (const seed of seeds) for (const c of CONDITIONS) for (const arm of T.TERRAIN_ARMS) out.push(flyRough(pilot, seed, arm, c, o)); return out; }
export const defaultPilot = P.pilot;
