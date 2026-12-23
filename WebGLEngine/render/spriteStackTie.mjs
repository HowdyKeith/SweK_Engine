// FILE: render/spriteStackTie.mjs
// VERSION: v1 -- Round T (docs/sprite-stacking.md section 21, registered at a839e8093 before this file existed)
//
// WHICH STACK WINS WHERE TWO STAND INSIDE ONE ANOTHER. A pixel's ray meets the plane of height y at one point, so the closeness the shader writes there depends on the pixel and on y, NOT on the stack: two stacks whose
// slices of one height both have a texel at that point have exactly the same depth, and rounding picks the winner, differently from frame to frame as the camera moves. This file says where that happens and how to settle it.
// THE SECOND CAUSE (section 21.9, after the first read showed ties are not all of it): a pixel whose centre lies almost on the edge between two texels, where the card's rounding of a quad's corners picks the side.
//
//   heightStep, closenessStep   the smallest step between two slice heights, and the closeness between two such slices along a pixel's ray: (tilt + lift^2 / tilt) times it.
//   tieOffsets                  one constant a stack, SHARE of that step times frac(i * GOLD): never enough to put a lower slice in front of a higher one, and the same every frame.
//   tieFinder                   the CPU's answer for one pixel: the highest slice with a texel there, every stack that has one at that height, and whether their colours differ (a TIE PIXEL).
//   nudged                      the answers over the centre and the centre moved a little in eight directions: what an EDGE PIXEL can show, and whether the winner is steady.
//   winnerOf                    which of them the fix puts in front.
//   classify                    a list of unexplained pixels sorted by it: how many are tie pixels, and how many show, before and after, a colour of one of the tied stacks.
//   tieRows / tieWords          the registered rows over a read, and the sentence.
//
// Imports render/spriteStack.mjs (not edited). No three, no GL, no DOM.
"use strict";
import { quarterTurn, discRadius } from "./spriteStack.mjs";

export const SHARE = 0.25;                    // at most a quarter of a slice
export const GOLD = 0.6180339887;             // frac(i * GOLD) keeps the numbers of near neighbours apart
export const FEW = 0.01;                      // TB2, TC1: at most one percent of the same policy without the fix
export const MOST = 0.99;                     // TA1, TA2, TC3
export const COST_MAX = 1.05, BOTH_COST_MAX = 1.10;   // TC4, TV5
export const REACH = 1 / 16, CARD_REACH = 1 / 64;     // TU1 and TU2, in pixels
const CELL = 8;                               // the finder's bins, in texels
export const LOOKS = 6, LOOKS_RIGHT = 5;      // TD1
export const POLICY_IDS = Object.freeze(["exact", "Q", "4Q", "wide"]);

/** The smallest difference between two different slice heights of a stack (1 if it has fewer than two heights). */
export function heightStep(stack) {
    const ys = [...new Set(stack.slices.map((s) => s.y))].sort((a, b) => a - b);
    let step = Infinity;
    for (let i = 1; i < ys.length; i++) step = Math.min(step, ys[i] - ys[i - 1]);
    return Number.isFinite(step) ? step : 1;
}

/** How much nearer the next slice up is, along one pixel's ray. */
export const closenessStep = (stack, view) => (view.tilt + view.lift * view.lift / view.tilt) * heightStep(stack);

/** The constant of each of n stacks, in closeness units: 0 <= b < SHARE * step. */
export function tieOffsets(n, step) {
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) { const g = i * GOLD; out[i] = SHARE * step * (g - Math.floor(g)); }
    return out;
}

/** The world with every stack's place multiplied by m (TA3: twice the spacing, the same yaws). */
export const spreadObjects = (objects, m) => objects.map((o) => ({ x: o.x * m, z: o.z * m, yaw: o.yaw }));

/**
 * A finder over one world: at(px, py, frame) returns { y, hits: [{ object, rgb }], tie } for the pixel's centre, y null when nothing is there. Stacks are binned by the cells of the ground their turning disc's box
 * reaches, so a pixel asks only the stacks near the point its ray meets at each height. px and py may be fractions (nudged).
 */
export function tieFinder(stack, view, objects) {
    const { k, tilt, lift } = view, [FX, FZ] = stack.foot, R = discRadius(stack), atlas = stack.atlas, bins = new Map();
    const turns = objects.map((o) => quarterTurn(o.yaw)), slices = [...stack.slices].sort((a, b) => b.y - a.y);
    objects.forEach((o, i) => { for (let c = Math.floor((o.x - R) / CELL); c <= Math.floor((o.x + R) / CELL); c++) for (let d = Math.floor((o.z - R) / CELL); d <= Math.floor((o.z + R) / CELL); d++) { const id = c * 1048576 + d; let b = bins.get(id); if (!b) bins.set(id, b = []); b.push(i); } });
    return {
        at(px, py, frame) {
            const X = (px + 0.5 - frame.ox) / k, v = (py + 0.5 - frame.oy) / k, col = Math.floor(X / CELL) * 1048576;
            for (let a = 0; a < slices.length;) {
                const y = slices[a].y, zp = (v + lift * y) / tilt, near = bins.get(col + Math.floor(zp / CELL)) || [], hits = [];
                let b = a;
                for (; b < slices.length && slices[b].y === y; b++) {
                    const tile = slices[b].tile, x0 = (tile % atlas.cols) * FX, z0 = Math.floor(tile / atlas.cols) * FZ;
                    for (const i of near) {
                        const o = objects[i], zr = zp - o.z, { c, s } = turns[i], xr = X - o.x, tx = Math.floor(c * xr + s * zr + FX / 2), tz = Math.floor(-s * xr + c * zr + FZ / 2);
                        if (tx < 0 || tz < 0 || tx >= FX || tz >= FZ) continue;
                        const p = ((z0 + tz) * atlas.width + x0 + tx) * 4;
                        if (atlas.data[p + 3] !== 0) hits.push({ object: i, rgb: (atlas.data[p] << 16) | (atlas.data[p + 1] << 8) | atlas.data[p + 2] });
                    }
                }
                if (hits.length) return { y, hits, tie: hits.some((h) => h.rgb !== hits[0].rgb) };
                a = b;
            }
            return { y: null, hits: [], tie: false };
        },
    };
}

/** The hit the fix puts in front: the stack with the largest constant (null for none). */
export function winnerOf(hits, offsets) {
    let best = null;
    for (const h of hits) if (best === null || offsets[h.object] > offsets[best.object]) best = h;
    return best;
}

/** The packed colour of pixel p of an RGBA frame, or -1 where it is clear. */
export const rgbAt = (data, p) => (data[p * 4 + 3] === 0 ? -1 : (data[p * 4] << 16) | (data[p * 4 + 1] << 8) | data[p * 4 + 2]);

const AROUND = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
/** Over the pixel's centre and that centre moved by `reach` pixels in eight directions: { colours: the Set of every highest texel's colour (-1 for nothing there), steady: the winner's colour is the same at all nine }. */
export function nudged(finder, x, y, frame, reach, offsets) {
    const colours = new Set(), wins = new Set();
    for (const [dx, dy] of AROUND) {
        const { hits } = finder.at(x + dx * reach, y + dy * reach, frame), w = winnerOf(hits, offsets);
        for (const h of hits) colours.add(h.rgb);
        if (!hits.length) colours.add(-1);
        wins.add(w ? w.rgb : -1);
    }
    return { colours, steady: wins.size === 1 };
}

/**
 * The unexplained pixels `index` of `later` (y * width + x) against `earlier` moved by `pan` rows, sorted: { n, ties, swaps, edges, first }. ties = tie pixels in the later frame; swaps = those where both frames show a colour of one of
 * the tied stacks; edges = the edge pixels at `reach` (both colours are among the nudged answers, which is so for every swap); first = the first that is not an edge pixel. pan 0 with one frame drawn two ways reads a difference instead of a movement.
 */
export function classify(finder, index, earlier, later, frame, pan, reach = REACH, offsets = []) {
    const W = frame.width, out = { n: index.length, ties: 0, swaps: 0, edges: 0, first: null };
    for (const p of index) {
        const x = p % W, y = (p - x) / W, t = finder.at(x, y, frame), before = rgbAt(earlier, p + pan * W), after = rgbAt(later, p), { colours } = nudged(finder, x, y, frame, reach, offsets);
        if (t.tie) { out.ties++; if (t.hits.some((h) => h.rgb === before) && t.hits.some((h) => h.rgb === after)) out.swaps++; }
        if (colours.has(before) && colours.has(after)) out.edges++;
        else if (!out.first) out.first = { x, y, before, after, hits: t.hits.slice(0, 4), height: t.y };
    }
    return out;
}

const num = (v) => typeof v === "number" && Number.isFinite(v);
const atLeast = (part, whole, share) => whole > 0 && part >= share * whole;
const total = (r, fix, p) => (r && r[fix] && r[fix][p] && num(r[fix][p].unexplained) ? r[fix][p].unexplained : null);

/** Every policy with `fix` at most `share` of the same policy without: null if any is missing or if there was nothing to remove. */
function fewer(r, fix, share) {
    const pairs = POLICY_IDS.map((p) => [total(r, "off", p), total(r, fix, p)]);
    if (pairs.some(([a, b]) => a === null || b === null || a === 0)) return null;
    return pairs.every(([a, b]) => b <= share * a);
}
const said = (r, fix) => (r ? POLICY_IDS.map((p) => `${p} ${total(r, "off", p)} -> ${total(r, fix, p)}`).join(", ") : "not read");

/**
 * The registered rows over { sw: { off, tie, both, spread, spreadPixel, picture, whole }, rig: { off, tie, both, cost, costBoth }, looks: { right, asked } }. off (no fix), tie (the tie-break), both (with the pixel texel):
 * { [policy]: { unexplained, ties, swaps, edges } }; spread, spreadPixel: the wide world without a fix and with the pixel texel alone, { unexplained, drawn }; picture: the tie-break against no fix, { differ, ties }; whole:
 * both fixes against the CPU's winner at every pixel, { pixels, wrong }; cost, costBoth: the frame time over the time without. Each row { id, held, text, detail }; held null = NOT READ.
 */
export function tieRows(read) {
    const sw = read && read.sw, rig = read && read.rig, looks = read && read.looks, rows = [], row = (id, held, text, detail) => rows.push({ id, held, text, detail });
    const w = sw && sw.off && sw.off.wide, rw = rig && rig.off && rig.off.wide, on = total(sw, "tie", "wide"), ron = total(rig, "tie", "wide"), of = (part, r) => (r ? `${r[part]} of ${r.unexplained}` : "not read"), some = (r) => !!r && r.unexplained > 0;
    const cost = (id, v, max, text) => row(id, num(v) ? v <= max : null, text, num(v) ? `${((v - 1) * 100).toFixed(2)} percent` : "not read");
    row("TA1", some(w) ? atLeast(w.ties, w.unexplained, MOST) : null, "SwiftShader: at least 99 percent of the unexplained pixels are tie pixels", of("ties", w));
    row("TA2", some(w) ? atLeast(w.swaps, w.unexplained, MOST) : null, "SwiftShader: at least 99 percent show a tied stack's colour before and after", of("swaps", w));
    row("TA3", sw && sw.spread && sw.spread.drawn > 0 ? sw.spread.unexplained === 0 : null, "SwiftShader: stacks 30 texels apart, no fix, 0 unexplained pixels", sw && sw.spread ? `${sw.spread.unexplained}` : "not read");
    row("TB1", on !== null ? on === 0 : null, "SwiftShader: with the tie-break, one range, 0 unexplained pixels", on !== null ? `${on}` : "not read");
    row("TB2", fewer(sw, "tie", FEW), "SwiftShader: with the tie-break, every policy at most 1 percent of itself without", said(sw, "tie"));
    row("TB3", sw && sw.picture && sw.picture.differ > 0 ? sw.picture.ties === sw.picture.differ : null, "SwiftShader: the tie-break changes a picture only at tie pixels", sw && sw.picture ? `${sw.picture.ties} of ${sw.picture.differ}` : "not read");
    row("TC1", fewer(rig, "tie", FEW), "GTX 1080: with the tie-break, every policy at most 1 percent of itself without", said(rig, "tie"));
    row("TC2", ron !== null ? ron === 0 : null, "GTX 1080: with the tie-break, wide, 0 unexplained pixels", ron !== null ? `${ron}` : "not read");
    row("TC3", some(rw) ? atLeast(rw.ties, rw.unexplained, MOST) : null, "GTX 1080: at least 99 percent of the unexplained pixels without a fix are tie pixels", of("ties", rw));
    cost("TC4", rig && rig.cost, COST_MAX, "GTX 1080, 30,000 stacks: the tie-break costs at most 5 percent");
    row("TD1", looks && looks.asked === LOOKS ? looks.right >= LOOKS_RIGHT : null, "Keith names the one without the fixes at least 5 times of 6", looks ? `${looks.right} of ${looks.asked}` : "not read");
    row("TU1", some(w) ? atLeast(w.edges, w.unexplained, MOST) : null, "SwiftShader: at least 99 percent of the unexplained pixels are edge pixels at reach 1/16", of("edges", w));
    row("TU2", some(rw) ? atLeast(rw.edges, rw.unexplained, MOST) : null, "GTX 1080: at least 99 percent of the unexplained pixels are edge pixels at reach 1/64", of("edges", rw));
    row("TV1", fewer(sw, "both", 0), "SwiftShader: with both fixes, every policy 0 unexplained pixels", said(sw, "both"));
    row("TV2", sw && sw.spreadPixel && sw.spreadPixel.drawn > 0 ? sw.spreadPixel.unexplained === 0 : null, "SwiftShader: stacks 30 texels apart, the pixel texel alone, 0 unexplained pixels", sw && sw.spreadPixel ? `${sw.spreadPixel.unexplained}` : "not read");
    row("TV3", sw && sw.whole && sw.whole.pixels > 0 ? sw.whole.wrong === 0 : null, "SwiftShader: with both fixes, every pixel of two frames is the CPU's", sw && sw.whole ? `${sw.whole.wrong} wrong of ${sw.whole.pixels}` : "not read");
    row("TV4", fewer(rig, "both", 0), "GTX 1080: with both fixes, every policy 0 unexplained pixels", said(rig, "both"));
    cost("TV5", rig && rig.costBoth, BOTH_COST_MAX, "GTX 1080, 30,000 stacks: both fixes cost at most 10 percent");
    return rows;
}

/** The sentence of one adapter's read. */
export function tieWords(r, who) {
    const none = fewer(r, "both", 0);
    if (none === null) return `${who}: NOT READ`;
    const t = r.off.wide, cause = atLeast(t.ties, t.unexplained, MOST) ? "STACKS TIED IN DEPTH" : atLeast(t.edges, t.unexplained, MOST) ? "STACKS TIED IN DEPTH AND PIXELS ON A TEXEL'S EDGE" : "NOT ONLY TIES AND TEXEL EDGES";
    return `${who}: THE FLOOR IS ${cause}; BOTH FIXES ${none ? "REMOVE ALL OF IT" : fewer(r, "both", FEW) ? "REMOVE AT LEAST 99 PERCENT OF IT" : "DO NOT REMOVE IT"}`;
}
