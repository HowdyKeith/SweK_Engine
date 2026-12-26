// WebGLEngine/world/pondMirror.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/pondMirror-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 19.
//
// THE BIRCH IN THE POND. The water of world/pondWater.mjs mirrored the sky and the predator, not the tree that stands behind it. Here is what it shows of anything made of world/swayTree.mjs's parts, two ways that share no step but the parts:
//   makeGrove(parts).image: for the answer key. Every ray the water throws back is asked of every part it can meet.
//   paneFrame(parts, eye, steep): for the card. The one picture the water's shader looks the image up in: from as far under the water as the eye is over it, turned to the parts the pond can show.
// Ripples smear an image up and down, not sideways, so a look is followed along its patch of water as the ripples lean there, not blurred round. Only the pond mirrors them: puddles and wet soil show the sky alone. Pure: no node import, no DOM.
"use strict";
import { TREE, PART, coverPart, partLinear } from "./swayTree.mjs";
import { POND } from "./pondWater.mjs";

/**
 * steps: a look's patch is followed at so many places along it; shares: the lean of the ripples too fine for it, as the middles of twenty equal shares of a bell curve, brought to a spread of 1 (POND.nodes has five); wide: a look wider than this (radians) is one of many in a lens and is thrown back
 * once for each of the five, from the middle of its patch. blur, bend: a thrown ray is wider than its look by so much of the lean that is lost, and of what the ripples turn it by from one step to the next. All four chosen on practice looks against the mean of hair-thin ones.
 */
export const MIRROR = Object.freeze({ steps: 4, wide: 0.015, blur: 0.2, bend: 0.5, shares: Object.freeze([-2.0231, -1.4859, -1.1874, -0.9647, -0.7797, -0.617, -0.4684, -0.3289, -0.1952, -0.0647, 0.0647, 0.1952, 0.3289, 0.4684, 0.617, 0.7797, 0.9647, 1.1874, 1.4859, 2.0231]), few: 4, grow: 1.3, widest: 3, steepest: 3.5, ringLean: 0.5 });
const Q = MIRROR, clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

/** Balls round the parts, in a tree of balls. `was`: an earlier grove of as many parts, whose order is used again (the same tree a moment later). */
export function makeGrove(parts, was = null) {
    const n = parts.length / PART, ball = new Float64Array(4 * n); if (!Number.isInteger(n) || !n) throw new Error(`makeGrove: ${parts.length} words -- ${PART} for each part, one part at least`);
    for (let i = 0, o = 0; i < n; i++, o += PART) { ball[4 * i] = parts[o]; ball[4 * i + 1] = parts[o + 1]; ball[4 * i + 2] = parts[o + 2]; ball[4 * i + 3] = Math.hypot(parts[o + 3] + TREE.lap * parts[o + 7], parts[o + 7] + Math.abs(parts[o + 11])); }
    const { order, first, count, skip } = was && was.n === n ? was : sortBalls(ball, n), m = first.length, round = new Float64Array(4 * m), lo = [0, 0, 0], hi = [0, 0, 0];
    for (let j = m - 1; j >= 0; j--) {   // round what is in each branch of the tree of balls, from the last up
        const from = count[j] ? ball : round, inside = count[j] ? Array.from(order.subarray(first[j], first[j] + count[j])) : [j + 1, skip[j + 1]]; lo.fill(Infinity); hi.fill(-Infinity); for (const i of inside) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], from[4 * i + k] - from[4 * i + 3]); hi[k] = Math.max(hi[k], from[4 * i + k] + from[4 * i + 3]); }
        const c = lo.map((x, k) => (x + hi[k]) / 2); round.set([...c, Math.max(...inside.map((i) => Math.hypot(from[4 * i] - c[0], from[4 * i + 1] - c[1], from[4 * i + 2] - c[2]) + from[4 * i + 3]))], 4 * j);
    }
    const met = [], h = { s: 0, ny: 0 }, one = [0, 0, 0, 0], all = [0, 0, 0, 0], O = [0, 0, 0], e = [0, 0, 0];
    /** What the parts show along unit d from O: out = [r, g, b (linear light, times the share covered), the share covered]. At s cm from O the ray is ang s - less wide. Nothing from `stop` on counts. `lit`: the light against the daylight. */
    const seen = (from, d, ang, less, stop, lit, out) => {
        const [ox, oy, oz] = from, [dx, dy, dz] = d; met.length = 0;
        for (let j = 0; j < m;) {
            const x = round[4 * j] - ox, y = round[4 * j + 1] - oy, z = round[4 * j + 2] - oz, r = round[4 * j + 3], t = x * dx + y * dy + z * dz, far = t + r, wide = r + 0.75 * Math.max(0, ang * far - less); if (far <= 0 || t - wide > stop || x * x + y * y + z * z - t * t > wide * wide) { j = skip[j]; continue; }
            for (let i = first[j], last = i + count[j]; i < last; i++) { const k = order[i], q = 4 * k, a = ball[q] - ox, b = ball[q + 1] - oy, c = ball[q + 2] - oz, w = a * dx + b * dy + c * dz, reach = ball[q + 3] + 0.75 * Math.max(0, ang * (w + ball[q + 3]) - less); if (a * a + b * b + c * c - w * w > reach * reach) continue; const v = coverPart(parts, PART * k, from, d, ang, h, less); if (v > 0 && h.s < stop) met.push([h.s, v, k, h.ny]); }
            j++;
        }
        out.fill(0); if (met.length > 1) met.sort((a, b) => b[0] - a[0]); for (const [, v, k, ny] of met) { const c = partLinear(parts, PART * k, ny, lit); for (let i = 0; i < 3; i++) out[i] += v * (c[i] - out[i]); out[3] += v * (1 - out[3]); } return out;
    };
    /**
     * What the pond shows of the parts in one of the five shares of a look (REUSED), as `seen` gives it. look: { x, z (where it meets the water), d, dist, ang, tilt (the pond's), ring (the rings' slope there) }; stop: how far from the water something else is in the way.
     */
    const image = (node, { x, z, d, dist, ang, tilt: s, ring }, stop, lit) => {
        const lost = s.left > 1e-4; if (node && !lost) return all; const turned = 2 * Math.hypot(s.bx, s.bz) * s.along, K = ang > Q.wide || !(lost || turned > 0) ? 1 : Q.steps, wider = Q.blur * s.left + (Q.bend * turned) / Q.steps; all.fill(0);
        for (let q = 0; q < K; q++) {
            const o = ((q + 0.5) / K - 0.5) * s.along, v = lost ? (K === 1 ? POND.nodes[node] : Q.shares[K * node + q]) * s.left : 0, bx = dist * d[0] + o * s.hx, by = dist * d[1], bz = dist * d[2] + o * s.hz, far = Math.sqrt(bx * bx + by * by + bz * bz), dx = bx / far, dy = by / far, dz = bz / far;
            const gx = s.gx + ring[0] + o * s.bx + v * s.hx, gz = s.gz + ring[1] + o * s.bz + v * s.hz, l = 1 / Math.sqrt(1 + gx * gx + gz * gz), c = clamp((dx * gx - dy + dz * gz) * l, 0.001, 1), rx = dx - 2 * c * gx * l, ry = Math.max(0.001, dy + 2 * c * l), rz = dz - 2 * c * gz * l, k = 1 / Math.sqrt(rx * rx + ry * ry + rz * rz);
            e[0] = rx * k; e[1] = ry * k; e[2] = rz * k; O[0] = x + o * s.hx - far * e[0]; O[1] = -far * e[1]; O[2] = z + o * s.hz - far * e[2]; seen(O, e, ang + wider, wider * far, far + stop, lit, one); for (let i = 0; i < 4; i++) all[i] += one[i] / K;
        } return all;
    };
    return { n, order, first, count, skip, seen, image };
}
/** The order the balls stand in, halved along the longest side again and again: { order, first and count (what a last branch holds), skip (where to go on when one is passed by) }. */
function sortBalls(ball, n) {
    const order = Array.from({ length: n }, (_, i) => i), first = [], count = [], skip = [];
    const split = (a, b) => {
        const me = first.length; first.push(a); count.push(b - a > Q.few ? 0 : b - a); skip.push(0); if (b - a > Q.few) {
            let k = 0, most = -1; for (let c = 0; c < 3; c++) { let lo = Infinity, hi = -Infinity; for (let i = a; i < b; i++) { const v = ball[4 * order[i] + c]; lo = Math.min(lo, v); hi = Math.max(hi, v); } if (hi - lo > most) { most = hi - lo; k = c; } }
            const part = order.slice(a, b).sort((i, j) => ball[4 * i + k] - ball[4 * j + k] || i - j); for (let i = a; i < b; i++) order[i] = part[i - a]; const m = (a + b) >> 1; split(a, m); split(m, b);
        } skip[me] = first.length;
    }; split(0, n); return { order: Uint32Array.from(order), first: Uint32Array.from(first), count: Uint32Array.from(count), skip: Uint32Array.from(skip) };
}

// ---- the card's picture --------------------------------------------------------------------------------------------------------------------------------------------

const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** How steeply the water at [x, z] must lean to throw what is at p into the eye. */
export function leanFor(eye, p, x, z) {
    const ax = eye[0] - x, az = eye[2] - z, bx = p[0] - x, bz = p[2] - z, a = Math.hypot(ax, eye[1], az) || 1, b = Math.hypot(bx, p[1], bz) || 1; return Math.hypot(ax / a + bx / b, az / a + bz / b) / Math.max(1e-9, eye[1] / a + p[1] / b);
}
/**
 * The least lean anywhere on the pond, as near as three places tell: where still water would show p, if that is on the pond (0), else the pond's place nearest to it, and both ends of the way from the eye to p across the pond.
 * `enough`: a lean no greater than this will do; the places after the first such one are not asked.
 */
export function leastLean(eye, p, { at, half } = POND, grow = Q.grow, enough = 0) {
    const a = half[0] * grow, b = half[1] * grow, dx = p[0] - eye[0], dz = p[2] - eye[2], k = eye[1] / (eye[1] + Math.max(0, p[1])), X = eye[0] + k * dx - at[0], Z = eye[2] + k * dz - at[1], m = Math.hypot(X / a, Z / b); if (m <= 1) return 0; let least = leanFor(eye, p, at[0] + X / m, at[1] + Z / m); if (least <= enough) return least;
    const ux = dx / a, uz = dz / b, vx = (eye[0] - at[0]) / a, vz = (eye[2] - at[1]) / b, A = ux * ux + uz * uz, B = ux * vx + uz * vz, D = B * B - A * (vx * vx + vz * vz - 1); if (!(D > 0)) return least; const w = Math.sqrt(D), s = (-B - w) / A, t = (-B + w) / A;
    if (s > 0 && s < 1) least = Math.min(least, leanFor(eye, p, eye[0] + s * dx, eye[2] + s * dz)); if (least > enough && t > 0 && t < 1) least = Math.min(least, leanFor(eye, p, eye[0] + t * dx, eye[2] + t * dz)); return least;
}
/**
 * The camera of the card's picture: as far under the water as `eye` is over it, turned to the parts the pond can show when its water leans by `steep` at most. Returns { eye, fwd, right, up (each as long as half the picture), at (the trunk's place, and how high those parts
 * are on average: how far off the image is taken to be), words (those parts) }, or null when there are none or the eye is in the water.
 */
export function paneFrame(parts, eye, steep) {
    if (!(eye[1] > 0)) return null; const [ex, ey, ez] = eye, take = new Uint32Array(parts.length / PART), p = [0, 0, 0]; let n = 0, X = 0, Y = 0, Z = 0, high = 0, stem = -1;   // thousands of parts for every eye of every step: numbers by themselves, no lists
    for (let o = 0; o < parts.length; o += PART) {
        if (parts[o + 12] > 0.5 && (stem < 0 || parts[o + 7] > parts[stem + 7])) stem = o; p[0] = parts[o]; p[1] = parts[o + 1]; p[2] = parts[o + 2]; const x = p[0] - ex, y = p[1] + ey, z = p[2] - ez, away = Math.hypot(x, y, z), most = steep + (parts[o + 3] + parts[o + 7]) / away; if (leastLean(eye, p, POND, Q.grow, most) > most) continue;
        take[n++] = o; X += x / away; Y += y / away; Z += z / away; high += p[1];
    }
    if (!n) return null; const fwd = unit([X, Y, Z]), r = unit(cross(fwd, Math.abs(fwd[1]) > 0.999 ? [1, 0, 0] : [0, 1, 0])), u = cross(r, fwd), words = new Float32Array(PART * n), [fx, fy, fz] = fwd, [rx, ry, rz] = r, [ux, uy, uz] = u; let half = 0.01;
    for (let i = 0; i < n; i++) {
        const o = take[i], thick = parts[o + 7] + Math.abs(parts[o + 11]), long = parts[o + 3] + TREE.lap * parts[o + 7]; for (let k = 0; k < PART; k++) words[PART * i + k] = parts[o + k];
        for (let e = -1; e <= 1; e += 2) { const s = e * long, x = parts[o] + s * parts[o + 4] - ex, y = parts[o + 1] + s * parts[o + 5] + ey, z = parts[o + 2] + s * parts[o + 6] - ez, w = x * fx + y * fy + z * fz - thick; half = w > 0.3 * Math.hypot(x, y, z) ? Math.max(half, (Math.max(Math.abs(x * rx + y * ry + z * rz), Math.abs(x * ux + y * uy + z * uz)) + thick) / w) : Q.widest; }
    }
    half = Math.min(Q.widest, 1.01 * half); const s = stem < 0 ? take[0] : stem; return { eye: [ex, -ey, ez], fwd, right: r.map((x) => x * half), up: u.map((x) => x * half), at: [parts[s], Math.max(1, high / n), parts[s + 2]], words };
}
