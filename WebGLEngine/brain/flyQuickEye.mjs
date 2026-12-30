// WebGLEngine/brain/flyQuickEye.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyQuickEye-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 23 (committed at df77f2c42, before this file existed).
//
// THE LOOMING CELLS OF ONE EYE, WORKED OUT A LENS AT A TIME, TO THE LAST BIT AS BEFORE. On a mosaic screen every pixel of a lens shows the same number, so all of them have the same past in every filter, and the half-detector between two pixels of one
// lens gives exactly nothing. So: one sum a lens, one a pair of lenses that touch, and the tables of sums only where a looming cell's arms have a corner. The sums run in the reference's order, stored as finely as it stores them, or the last bit would move.
// The references are brain/flyLasts.mjs (LASTS), brain/flyHush.mjs (HUSH) and brain/flyModelFast.mjs (the paper's); they are not touched, and the registered flights go on using them. Pure: no node import, no DOM.
"use strict";
import * as M from "./flyEmdLplc2Gf.mjs";
import * as B from "./flyEyeToFrame.mjs";
import { boxCorners } from "./flyModelFast.mjs";
import { countHushed } from "./flyHush.mjs";
import { createMemory } from "./flyLasts.mjs";

const pos = (x) => (x > 0 ? x : 0), plans = new WeakMap();

/** What a screen { map, units, w, h } asks for, found once: the columns C and rows R the arms' corners stand on, each corner's place in a table of just those, which lens is at each pixel (map.n: none, grey), and the pairs of lenses that touch, row by row. */
export function planOf(screen) {
    if (plans.has(screen)) return plans.get(screen);
    const { map, units, w = B.FRAME.w, h = B.FRAME.h } = screen; if (!map || map.kind !== "mosaic") throw new Error("flyQuickEye.planOf: a mosaic screen only -- on any other the pixels of a lens differ"); if (map.w !== w || map.h !== h) throw new Error(`flyQuickEye.planOf: the lenses are laid on ${map.w} x ${map.h}, the cells on ${w} x ${h}`);
    const W = w + 1, n = map.n, corners = boxCorners(w, h, units.map((u) => u.x), units.map((u) => u.y), M.PARAMS.rfSide), xs = new Set(), ys = new Set(); for (const o of corners) if (o >= 0 && o % W && o >= W) { xs.add(o % W); ys.add(Math.floor(o / W)); }
    const C = Int32Array.from(xs).sort(), R = Int32Array.from(ys).sort(), nc = C.length, high = R.length ? R[R.length - 1] : 0, column = new Map([...C].map((x, i) => [x, i])), row = new Map([...R].map((y, i) => [y, i]));
    const corner = Int32Array.from(corners, (o) => (o < 0 ? -1 : o % W && o >= W ? row.get(Math.floor(o / W)) * nc + column.get(o % W) : R.length * nc));   // the last place holds 0: the table's own edge
    const lens = Int32Array.from(map.idx, (i) => (i >= 0 ? i : n)), known = new Map(), I = [], J = [], pair = (a, b) => { const k = a * (n + 1) + b; if (!known.has(k)) { known.set(k, I.length); I.push(a); J.push(b); } return known.get(k); };
    const meet = (dx, dy) => {   // list: the pairs met, in reading order; ends: where each row's stop; last: how many of its row's are met before each column
        const list = [], ends = new Int32Array(high), last = new Int32Array(high * nc);
        for (let y = 0; y < high; y++) { const from = list.length; for (let k = 0, x = 0; k < nc; k++) { for (; x < C[k]; x++) if (x + dx < w && y + dy < h) { const a = lens[y * w + x], b = lens[(y + dy) * w + x + dx]; if (a !== b) list.push(pair(a, b)); } last[y * nc + k] = list.length - from; } ends[y] = list.length; }
        return { list: Int32Array.from(list), ends, last };
    };
    const across = meet(1, 0), down = meet(0, 1), plan = { n, w, nc, high, C, R, corner, lens, across, down, I: Int32Array.from(I), J: Int32Array.from(J), cells: units.length }; plans.set(screen, plan); return plan;
}
/** One eye's looming cells on a mosaic screen: step(values, one a lens) -> { nAct, active, level, weakest, bright } (the lists REUSED; without a rule only the first two). `rule`: flyLasts's LASTS or flyHush's HUSH with a createLateLevel to go on with; null: the cells as the paper has them. */
export function createQuickEye(screen, { rule = null, level = null } = {}) {
    if (rule && !level) throw new Error("createQuickEye: level -- a createLateLevel, for a rule goes by it"); const { n, w, nc, high, C, R, corner, lens, across, down, I, J, cells } = planOf(screen), P = M.PARAMS, N = n + 1, keep = P.tauHP / (P.tauHP + P.step), pass = P.step / (P.tauLP + P.step), scale = P.lumScale;
    const f32 = () => new Float32Array(N), seen = f32(), hp = f32(), was = f32(), on = f32(), off = f32(), onLp = f32(), offLp = f32(), half = new Float64Array(I.length), held = new Float64Array(N), before = new Float64Array(N), bright2 = new Float64Array(N);
    const table = () => new Float64Array(nc * R.length + 1), H = table(), V = table(), L = table(), sofar = new Float64Array(nc), pre = new Float64Array(w + 1), wide = nc ? C[nc - 1] : 0, active = new Uint8Array(cells), weakest = new Float64Array(cells), bright = new Float64Array(cells), memory = rule && createMemory(cells, rule); let started = false;
    const box = (t, o) => (corner[o] < 0 ? 0 : t[corner[o]] - t[corner[o + 1]] - t[corner[o + 2]] + t[corner[o + 3]]);
    const addUp = ({ list, ends, last }, t) => { sofar.fill(0); pre[0] = 0; for (let y = 0, e = 0, b = 0, r = 0; y < high; y++) { let row = 0, m = 0; for (const z = ends[y]; e < z; e++) pre[++m] = row += half[list[e]]; for (let k = 0; k < nc; k++) sofar[k] += pre[last[b++]]; if (R[r] === y + 1) t.set(sofar, nc * r++); } };
    return { step(values) {
        if (!values || values.length < n) throw new Error(`createQuickEye: ${values ? values.length : "no"} values for ${n} lenses`); for (let i = 0; i < n; i++) seen[i] = values[i]; seen[n] = B.FRAME.grey;
        if (rule) {   // createBright's: what has just brightened, squared, over the arms' pixels
            for (let i = 0; i < N; i++) { const x = seen[i] * scale; if (started) held[i] = keep * (held[i] + x - before[i]); before[i] = x; bright2[i] = held[i] > 0 ? held[i] * held[i] : 0; }
            sofar.fill(0); pre[0] = 0; for (let y = 0, r = 0; y < high; y++) { let row = 0; for (let x = 0, b = y * w; x < wide; x++) pre[x + 1] = row += bright2[lens[b + x]]; for (let k = 0; k < nc; k++) sofar[k] += pre[C[k]]; if (R[r] === y + 1) L.set(sofar, nc * r++); }
        }
        if (!started) for (let i = 0; i < N; i++) was[i] = seen[i] * scale;
        else {
            for (let i = 0; i < N; i++) { const x = Math.fround(seen[i] * scale); hp[i] = keep * (hp[i] + x - was[i]); was[i] = x; on[i] = P.onGain * pos(hp[i] - P.cutOn); off[i] = pos(-hp[i] - P.cutOff); }
            for (let k = 0; k < half.length; k++) { const i = I[k], j = J[k]; half[k] = onLp[i] * on[j] + offLp[i] * off[j] - (on[i] * onLp[j] + off[i] * offLp[j]); }
            addUp(across, H); addUp(down, V); for (let i = 0; i < N; i++) { onLp[i] += pass * (on[i] - onLp[i]); offLp[i] += pass * (off[i] - offLp[i]); }
        }
        started = true; let nAct = 0;
        for (let k = 0; k < cells; k++) {
            const o = 16 * k, r = box(H, o), l = -box(H, o + 4), d = box(V, o + 8), u = -box(V, o + 12); if (!rule) { active[k] = pos(r - P.L0) * pos(l - P.L0) * pos(d - P.L0) * pos(u - P.L1) > 0 ? 1 : 0; nAct += active[k]; continue; }
            weakest[k] = Math.min(r, l, d, u); let s = 0; for (let a = 0; a < 16; a += 4) s += box(L, o + a); bright[k] = s;
        }
        if (!rule) return { nAct, active }; const at = level.at(), { n: past, top } = countHushed(weakest, bright, at, rule, active), more = memory.step(weakest, bright, at, active); level.saw(top); return { nAct: past + more, active, level: at, weakest, bright };
    } };
}
