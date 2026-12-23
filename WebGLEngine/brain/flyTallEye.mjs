// WebGLEngine/brain/flyTallEye.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyTallEye-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 13 (committed at 69e4f282c, before this file existed).
//
// AN EYE THAT REACHES THE ZENITH. The generic eye of brain/flyEyeView.mjs ends 78 degrees from an axis that looks level to the side, so what comes from straight overhead is outside it. Zhao et al. 2025 (Nature, doi 10.1038/s41586-025-09276-5) give the
// field of a real one in words: "from directly above to -70 degrees in elevation, and in azimuth, from less than 10 degrees into the opposite hemisphere in front to around 155 degrees behind". This is the same lattice of lenses carried on over that field.
// Then the flights that ask if a dive from straight overhead is seen now, and what the birch's shade costs. Pure: no node import, no DOM.
"use strict";
import * as F from "./flyEyeView.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as W from "./flyWide.mjs";
import { evenJobs, measuredCells, makeEvenScreen, BROAD, EVEN_RUNS } from "./flyEven.mjs";
import { netJobs, runNet, NET_RUNS } from "./flyTreeShade.mjs";
import { fires } from "./flyCalm.mjs";

/** The published field, in degrees: across the front, behind, down, up. */
export const FIELD = Object.freeze({ front: -10, behind: 155, down: -70, up: 90 });
/** The generic right eye with its lattice carried on over FIELD: makeEye's shape. The generic eye's own lenses are all kept, below FIELD's floor too. */
export function makeTallEye() {
    const big = F.makeEye({ radiusDeg: 120 }), keep = [], pick = (a, n) => a.constructor.from(keep.flatMap((c) => Array.from(a.subarray(n * c, n * c + n))));
    for (let c = 0; c < big.n; c++) { const d = big.dirs.subarray(3 * c, 3 * c + 3), { az, el } = F.azelOf(d); if (F.angleDeg(d, big.axis) <= F.EYE.radiusDeg + 1e-9 || (az >= FIELD.front && az <= FIELD.behind && el >= FIELD.down)) keep.push(c); }
    return { ...big, n: keep.length, dirs: pick(big.dirs, 3), ij: pick(big.ij, 2), plane: pick(big.plane, 2) };
}
/** A screen made for one eye, for the cell values of another that has all its lenses: the same pixels, looking the same way. */
export function screenThrough(screen, eye, tall) {
    const at = new Map(); for (let c = 0; c < tall.n; c++) at.set(tall.ij[2 * c] + "," + tall.ij[2 * c + 1], c); const to = Array.from({ length: eye.n }, (_, c) => at.get(eye.ij[2 * c] + "," + eye.ij[2 * c + 1])); if (to.includes(undefined)) throw new Error("screenThrough: the second eye lacks a lens of the first");
    return { ...screen, map: { ...screen.map, n: tall.n, idx: screen.map.idx.map((c) => (c < 0 ? -1 : to[c])) } };
}
/** Section 13's two screens for TALL's cell values: NOW (section 12's BROAD on the generic eye) and TALL. `cal`: brain/flyLatticeCalibration48Run.json. */
export function tallScreens(tall, cal) { const cells = measuredCells(cal), eye = F.makeEye(); return { NOW: screenThrough(makeEvenScreen(eye, cells, BROAD.degPerPixel), eye, tall), TALL: makeEvenScreen(tall, cells, BROAD.degPerPixel) }; }

/** What rain-garden.html needs: { eye (TALL), map (the model's own flat screen, as it is on the generic eye), wide (TALL's screen) }. */
export function pageEye(cal) { const eye = makeTallEye(), own = F.makeEye(); return { eye, map: screenThrough({ map: B.makeFrameMap(own, "mosaic") }, own, eye).map, wide: tallScreens(eye, cal).TALL }; }

// ---- the flights ------------------------------------------------------------------------------------------------------------------------------------------------

const from = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i));
export const TALL_RUNS = Object.freeze({ ...EVEN_RUNS, seeds: from(851, 10), dives: Object.freeze([0, 30, 45, 60, 75, 85, 90]), shadeSeeds: from(851, 20), shadeRays: 128 });
export const TALL_BOUNDS = Object.freeze({ steepAtLeast: 18, steeperAtLeast: 18, topAtLeast: 7, plainAtLeast: 18, passAtMost: 3, upAtMost: 2, quietAtMost: 3, leaveMore: 3, perchAtLeast: 9, sideLess: 1, sooner: 3, shadeAtLeast: 16, shadeCost: 4 });
/** The registered flights of section 13.3, in order: 230, then SHADE's 40. */
export function tallJobs(q = TALL_RUNS) { return [...evenJobs(q), ...netJobs({ ...NET_RUNS, seeds: q.shadeSeeds }).filter((j) => j.set === "LOOM").map((j) => ({ ...j, set: "SHADE" }))]; }
/** A flight's line in the record. */
export const runTall = (kit, screens, job) => (job.set === "SHADE" ? runNet : W.runWide)(kit, screens, job);
/** Section 13.4, Y1 to Y13: { id: { held (null when a set is not whole), said } }. */
export function scoreTall(rows, q = TALL_RUNS, b = TALL_BOUNDS) {
    const n = q.seeds.length, of = (set, ...els) => rows.filter((r) => r.set === set && (!els.length || els.includes(r.el))), timely = (a, s) => a.filter((r) => W.firstSpike(r, s).inTime).length, bad = (a, s) => a.filter((r) => fires({ from: r.from, rules: r.screens[s] }, "CALM")).length, out = {};
    const put = (id, a, full, f, held, what) => { const w = f(a, "NOW"), x = f(a, "TALL"); out[id] = a.length === full ? { held: held(x, w), said: `${what}: NOW ${w}, TALL ${x} of ${full}` } : { held: null, said: "NOT READ" }; };
    put("Y1", of("DIVE", 45, 60), 2 * n, timely, (x) => x >= b.steepAtLeast, "from 45 and 60 up, in time"); put("Y2", of("DIVE", 75, 85), 2 * n, timely, (x) => x >= b.steeperAtLeast, "from 75 and 85 up, in time"); put("Y3", of("DIVE", 90), n, timely, (x) => x >= b.topAtLeast, "from 90 up, in time"); put("Y4", of("DIVE", 0, 30), 2 * n, timely, (x) => x >= b.plainAtLeast, "level and from 30 up, in time");
    put("Y5", of("PASS"), 3 * n, bad, (x) => x <= b.passAtMost, "passing, false"); put("Y6", of("UP"), 2 * n, bad, (x) => x <= b.upAtMost, "leaving or gone, 60 up, false"); put("Y7", of("QUIET"), 5 * n, bad, (x) => x <= b.quietAtMost, "nothing there, false"); put("Y8", of("LEAVE"), 2 * n, bad, (x, w) => x - w <= b.leaveMore, "leaving or gone over water, false");
    put("Y9", of("PERCH LOOM"), n, timely, (x) => x >= b.perchAtLeast, "at the perched fly, in time"); put("Y10", of("SIDE"), 3 * n, timely, (x, w) => x >= w - b.sideLess, "from the sides, in time");
    const t = of("DIVE", 75), d = t.map((r) => [W.firstSpike(r, "NOW").at, W.firstSpike(r, "TALL").at]).filter((p) => !p.includes(null)).map(([w, x]) => w - x), m = d.reduce((x, y) => x + y, 0) / d.length; out.Y11 = t.length === n ? { held: d.length > 0 && m >= b.sooner, said: `from 75 up, ${d.length} pairs: TALL's first spike ${d.length ? m.toFixed(1) : "-"} frames sooner on average` } : { held: null, said: "NOT READ" };
    const s = of("SHADE"), on = s.filter((r) => r.net), off = s.filter((r) => !r.net), whole = on.length === q.shadeSeeds.length && off.length === on.length, say = (a) => `NOW ${timely(a, "NOW")}, TALL ${timely(a, "TALL")} of ${a.length}`; out.Y12 = whole ? { held: timely(on, "TALL") >= b.shadeAtLeast, said: `level under the birch with its shade, in time: ${say(on)}` } : { held: null, said: "NOT READ" }; out.Y13 = whole ? { held: timely(off, "TALL") - timely(on, "TALL") <= b.shadeCost, said: `the same without the shade: ${say(off)}` } : { held: null, said: "NOT READ" }; return out;
}
