// WebGLEngine/brain/flyEven.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyEven-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 10 (committed at 8eafde9e8, before this file existed).
//
// AN EVEN SCREEN, AND THE LOOMING CELLS WHERE THEY WERE MEASURED. The fly chat's model places its cells by a rule of thumb on a flat screen: a third of them fall off it, the high ones among them, and what is far from its middle is stretched. EVEN keeps
// angles from its middle true at the model's own 0.59 degrees a pixel and holds the right eye's LPLC2 cells at the directions of brain/flyLatticeCalibration48Run.json (derived from Zhao et al. 2025's eye map, Nature, doi 10.1038/s41586-025-09276-5).
// BROAD (section 12) is the same screen at the scale where a cell's cross is as wide everywhere as in the middle of the flat one.
// Then the flights that ask whether a dive from overhead is seen, and at what price in false alarms. A screen is { map, units, w, h }, as brain/flyWide.mjs's; the models are used as they are. Pure: no node import, no DOM.
"use strict";
import * as B from "./flyEyeToFrame.mjs";
import * as F from "./flyEyeView.mjs";
import * as W from "./flyWide.mjs";
import { fires } from "./flyCalm.mjs";

const DEG = Math.PI / 180, dot = (a, b, o = 0) => a[0] * b[o] + a[1] * b[o + 1] + a[2] * b[o + 2];
export const EVEN = Object.freeze({ degPerPixel: B.FRAME.fovDeg / B.FRAME.w });
/** Section 12's scale: a cross of CROSS pixels spans on it what it spans in the middle of the flat screen. */
const CROSS = 100; export const BROAD = Object.freeze({ degPerPixel: (2 * Math.atan(((CROSS / 2) * Math.tan((B.FRAME.fovDeg / 2) * DEG)) / (B.FRAME.w / 2))) / DEG / CROSS });

/** The right eye's LPLC2 cells that Part 48 found inside the eye map: [{ bodyId, az, el, dir }]. `cal`: brain/flyLatticeCalibration48Run.json. */
export function measuredCells(cal) {
    const cells = ((cal && cal.cells) || []).filter((c) => c.type === "LPLC2" && c.side === "R" && c.at === "lop" && c.inside).map((c) => ({ bodyId: c.bodyId, az: c.az, el: c.el, dir: F.dirOf(c.az, c.el) }));
    if (!cells.length) throw new Error("measuredCells: no right LPLC2 cell inside the map in this calibration"); return cells;
}
/** A direction as degrees from the eye's axis, [toward the fly's front, up]: the angle kept as a distance. */
export function evenPlace(eye, dir) {
    const { az, el } = F.azelOf(eye.axis), { tu, tv } = F.tangentBasis(az, el), front = az >= 0 ? -1 : 1, x = front * dot(dir, tu), y = dot(dir, tv), q = Math.hypot(x, y), t = Math.atan2(q, dot(dir, eye.axis)) / DEG; return q > 1e-12 ? [(t * x) / q, (t * y) / q] : [0, 0];
}
/** The even screen for an eye and measured cells: { map, units, w, h }. It ends where the eye does; past that a pixel is grey and still, so a cross that runs on past it sees there what the eye does, nothing. */
export function makeEvenScreen(eye, cells, g = EVEN.degPerPixel) {
    if (!(g > 0 && g < 10)) throw new Error(`makeEvenScreen: ${g} degrees a pixel -- over 0, under 10`);
    const { az, el } = F.azelOf(eye.axis), { tu, tv } = F.tangentBasis(az, el), front = az >= 0 ? -1 : 1, near = Math.cos(B.FRAME.mosaicMaxDeg * DEG); let far = 0; for (let c = 0; c < eye.n; c++) far = Math.max(far, Math.acos(Math.min(1, dot(eye.axis, eye.dirs, 3 * c))) / DEG);
    const reach = far + B.FRAME.mosaicMaxDeg, r = Math.ceil(reach / g), w = 2 * r + 1, idx = new Int32Array(w * w).fill(-1);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
        const a = (x - r) * g, b = (r - y) * g, t = Math.hypot(a, b); if (t > reach) continue; const s = t ? Math.sin(t * DEG) / t : 0, c0 = Math.cos(t * DEG), d = [0, 1, 2].map((i) => c0 * eye.axis[i] + s * (front * a * tu[i] + b * tv[i])); let best = -2, at = -1;
        for (let c = 0; c < eye.n; c++) { const q = dot(d, eye.dirs, 3 * c); if (q > best) { best = q; at = c; } } if (best >= near) idx[y * w + x] = at;
    }
    return { map: { kind: "mosaic", w, h: w, n: eye.n, idx }, units: cells.map((c) => { const [a, b] = evenPlace(eye, c.dir); return { x: r + a / g, y: r - b / g, bodyId: c.bodyId }; }), w, h: w };
}
/** The measured cells on a flat screen of brain/flyWide.mjs, at the pixels that look where they do; those it cannot hold are left out. */
export function cellsOnFlat(eye, screen, cells) {
    const { az, el } = F.azelOf(eye.axis), { tu, tv } = F.tangentBasis(az, el), front = az >= 0 ? -1 : 1, f = B.FRAME.w / (2 * Math.tan((B.FRAME.fovDeg / 2) * DEG)), units = [];
    for (const { bodyId, dir } of cells) { const c = dot(dir, eye.axis); if (c <= 0) continue; const x = (screen.w - 1) / 2 + (f * front * dot(dir, tu)) / c, y = (screen.h - 1) / 2 - (f * dot(dir, tv)) / c; if (x >= 0 && y >= 0 && x <= screen.w - 1 && y <= screen.h - 1) units.push({ x, y, bodyId }); }
    return { ...screen, units };
}
/** Section 10's three screens. `units`: the model's own 57. */
export function threeScreens(eye, units, cal) { const WIDE = W.makeScreen(eye, units), cells = measuredCells(cal); return { WIDE, CELLS: cellsOnFlat(eye, WIDE, cells), EVEN: makeEvenScreen(eye, cells) }; }
/** Section 12's three. */
export function broadScreens(eye, units, cal) { const { WIDE, EVEN: even } = threeScreens(eye, units, cal); return { WIDE, EVEN: even, BROAD: makeEvenScreen(eye, measuredCells(cal), BROAD.degPerPixel) }; }

// ---- the flights ------------------------------------------------------------------------------------------------------------------------------------------------

export const EVEN_RUNS = Object.freeze({ ...W.WIDE_RUNS, seeds: Object.freeze([811, 812, 813, 814, 815, 816, 817, 818, 819, 820]), dives: Object.freeze([0, 30, 45, 60, 75, 90]), passes: Object.freeze([0, 45, 60]), up: 60 });
export const EVEN_BOUNDS = Object.freeze({ steepAtLeast: 18, steeperAtLeast: 7, topAtMost: 2, plainAtLeast: 18, passAtMost: 3, upAtMost: 2, quietAtMost: 3, leaveMore: 2, perchAtLeast: 9, cellsAtLeast: 5, cellsAtMost: 2 });
/** The registered flights of section 10.3, in order: section 9's, with its raised set replaced by PASS and by RECEDE and VANISH from 60 degrees up. */
export function evenJobs(q = EVEN_RUNS) {
    const sun = { scene: "shadow", on: "ground", cover: 0, show: "BOTH" }, each = (set, job) => q.seeds.map((seed) => ({ set, ...job, seed })), all = W.wideJobs(q), keep = (...s) => all.filter((j) => s.includes(j.set));
    return [...keep("DIVE"), ...q.passes.flatMap((el) => each("PASS", { ...sun, kind: "pass", el })), ...["recede", "vanish"].flatMap((kind) => each("UP", { ...sun, kind, el: q.up })), ...keep("QUIET", "LEAVE", "PERCH LOOM", "SIDE")];
}
/** Section 10.4, V1 to V11: { id: { held (null when a set is not whole), said } }. */
export function scoreEven(rows, q = EVEN_RUNS, b = EVEN_BOUNDS) {
    const n = q.seeds.length, of = (set, f = () => true) => rows.filter((r) => r.set === set && f(r)), dive = (...els) => of("DIVE", (r) => els.includes(r.el)), timely = (a, s) => a.filter((r) => W.firstSpike(r, s).inTime).length, bad = (a, s) => a.filter((r) => fires({ from: r.from, rules: r.screens[s] }, "CALM")).length, out = {};
    const put = (id, a, full, f, held, what) => { out[id] = a.length === full ? { held: held(f(a, "EVEN"), f(a, "WIDE")), said: `${what}: WIDE ${f(a, "WIDE")}, CELLS ${f(a, "CELLS")}, EVEN ${f(a, "EVEN")} of ${full}` } : { held: null, said: "NOT READ" }; };
    put("V1", dive(45, 60), 2 * n, timely, (e) => e >= b.steepAtLeast, "from 45 and 60 up, in time"); put("V2", dive(75), n, timely, (e) => e >= b.steeperAtLeast, "from 75 up, in time"); put("V3", dive(90), n, timely, (e) => e <= b.topAtMost, "from 90 up, in time"); put("V4", dive(0, 30), 2 * n, timely, (e) => e >= b.plainAtLeast, "level and from 30 up, in time");
    put("V5", of("PASS"), 3 * n, bad, (e) => e <= b.passAtMost, "passing, false"); put("V6", of("UP"), 2 * n, bad, (e) => e <= b.upAtMost, "leaving or gone, 60 up, false"); put("V7", of("QUIET"), 5 * n, bad, (e) => e <= b.quietAtMost, "nothing there, false"); put("V8", of("LEAVE"), 2 * n, bad, (e, w) => e - w <= b.leaveMore, "leaving or gone over water, false");
    put("V9", of("PERCH LOOM"), n, timely, (e) => e >= b.perchAtLeast, "at the perched fly, in time"); put("V10", of("SIDE"), 3 * n, timely, (e, w) => e >= w, "from the sides, in time");
    const s = dive(60), t = dive(75); out.V11 = s.length === n && t.length === n ? { held: timely(s, "CELLS") >= b.cellsAtLeast && timely(t, "CELLS") <= b.cellsAtMost, said: `CELLS alone, in time: from 60 up ${timely(s, "CELLS")}, from 75 up ${timely(t, "CELLS")} of ${n}` } : { held: null, said: "NOT READ" }; return out;
}

export const BROAD_RUNS = Object.freeze({ ...EVEN_RUNS, seeds: Object.freeze([841, 842, 843, 844, 845, 846, 847, 848, 849, 850]) });
export const BROAD_BOUNDS = Object.freeze({ steepAtLeast: 18, steeperAtLeast: 8, topAtMost: 2, plainAtLeast: 18, passAtMost: 3, upAtMost: 2, quietAtMost: 3, leaveMore: 5, perchAtLeast: 9 });
/** Section 12.4, X1 to X11: { id: { held (null when a set is not whole), said } }. */
export function scoreBroad(rows, q = BROAD_RUNS, b = BROAD_BOUNDS) {
    const n = q.seeds.length, of = (set, ...els) => rows.filter((r) => r.set === set && (!els.length || els.includes(r.el))), timely = (a, s) => a.filter((r) => W.firstSpike(r, s).inTime).length, bad = (a, s) => a.filter((r) => fires({ from: r.from, rules: r.screens[s] }, "CALM")).length, out = {};
    const put = (id, a, full, f, held, what) => { const [w, e, x] = ["WIDE", "EVEN", "BROAD"].map((s) => (a.length === full ? f(a, s) : null)); out[id] = x === null ? { held: null, said: "NOT READ" } : { held: held(x, w, e), said: `${what}: WIDE ${w}, EVEN ${e}, BROAD ${x} of ${full}` }; };
    put("X1", of("DIVE", 45, 60), 2 * n, timely, (x) => x >= b.steepAtLeast, "from 45 and 60 up, in time"); put("X2", of("DIVE", 75), n, timely, (x) => x >= b.steeperAtLeast, "from 75 up, in time"); put("X3", of("DIVE", 90), n, timely, (x) => x <= b.topAtMost, "from 90 up, in time"); put("X4", of("DIVE", 0, 30), 2 * n, timely, (x) => x >= b.plainAtLeast, "level and from 30 up, in time");
    put("X5", of("PASS"), 3 * n, bad, (x) => x <= b.passAtMost, "passing, false"); put("X6", of("UP"), 2 * n, bad, (x) => x <= b.upAtMost, "leaving or gone, 60 up, false"); put("X7", of("QUIET"), 5 * n, bad, (x) => x <= b.quietAtMost, "nothing there, false"); put("X8", of("LEAVE"), 2 * n, bad, (x, w) => x - w <= b.leaveMore, "leaving or gone over water, false");
    put("X9", of("PERCH LOOM"), n, timely, (x) => x >= b.perchAtLeast, "at the perched fly, in time"); put("X10", of("SIDE"), 3 * n, timely, (x, w) => x >= w, "from the sides, in time"); put("X11", of("DIVE", 0), n, timely, (x, w, e) => e < x, "level, in time"); return out;
}
