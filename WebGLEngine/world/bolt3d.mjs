// WebGLEngine/world/bolt3d.mjs -- 2027-01-02 -- A LIGHTNING BOLT THAT IS NOT FLAT, for world/townScene.mjs. Registered first: docs/rain-skies.md section 2. Gate: tools/ship/bolt3d-selfcheck.mjs.
//
// It grows by dielectric breakdown (Niemeyer, Pietronero and Wiesmann 1984) in a box: the potential solves Laplace's equation round what has grown (0 on the cloud and the channel, 1 on the ground, nothing through the sides), and the next
// cell is drawn with the field to the power eta. Its light falls with height, as measured (see FADE). The rain garden's own flash is world/stormLight.mjs; its fly was tested with that one. Pure: no node import, no DOM, no device.
"use strict";
import { rng } from "../physics/ocean/oceanSurface.mjs";
import { flash } from "./townWeather.mjs";

/** n x n x h cells; stands: the metres from cloud to ground that it stands for, however tall it is drawn. */
export const BOLT = Object.freeze({ n: 21, h: 34, eta: 2, sweeps: 3, stands: 1500 });
/** Metres of height in which the light falls by 1/e. later: Jordan and Uman 1983, 600 to 800 m for the first light peak of later strokes. first: a choice, the 2 km of the MTLE model's current; no measurement of the first stroke's light was found. */
export const FADE = Object.freeze({ first: 2000, later: 700, cloud: 0.1 });

/** A cell at a time: each yield is one cell more and gives the potential round it (n x n x h, by y, z, x), and what it returns is the bolt: { cells: [[x, y, z, parent]], main: from the ground back to the cloud, n, h }; y = 0 is the cloud and h - 1 the ground. Same seed, same bolt. */
export function* growing(seed = 1, { n = BOLT.n, h = BOLT.h, eta = BOLT.eta, sweeps = BOLT.sweeps } = {}) {
    if (!(Number.isInteger(n) && n >= 5 && n % 2 === 1 && Number.isInteger(h) && h >= 5)) throw new Error(`growBolt3: a grid ${n} x ${n} x ${h} -- whole numbers from 5, n odd`);
    const rand = rng(seed), L = n * n, P = new Float64Array(L * h), held = new Uint8Array(L * h), at = new Int32Array(L * h).fill(-1), cells = [], rim = new Map(), id = (x, y, z) => y * L + z * n + x, W = 1.75;
    for (let y = 0; y < h; y++) { P.fill(y / (h - 1), y * L, (y + 1) * L); if (!y || y === h - 1) held.fill(1, y * L, (y + 1) * L); }
    const relax = (k) => { while (k-- > 0) for (let y = 1; y < h - 1; y++) for (let z = 0; z < n; z++) for (let x = 0, i = id(0, y, z); x < n; x++, i++) { if (held[i]) continue; P[i] += W * ((P[i - L] + P[i + L] + P[x ? i - 1 : i + 1] + P[x < n - 1 ? i + 1 : i - 1] + P[z ? i - n : i + n] + P[z < n - 1 ? i + n : i - n]) / 6 - P[i]); } };
    /* rim: the free cells beside the channel, each with the nearest cell of it, the newest where there are several */
    const add = (x, y, z, from) => { const i = id(x, y, z); at[i] = cells.length; cells.push([x, y, z, from]); held[i] = 1; P[i] = 0; rim.delete(i); for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) for (let a = -1; a <= 1; a++) { const X = x + a, Y = y + b, Z = z + c; if (X < 0 || X >= n || Z < 0 || Z >= n || Y < 1 || Y >= h) continue; const j = id(X, Y, Z), d = Math.hypot(a, b, c), had = rim.get(j); if (at[j] < 0 && !(had && had.d < d)) rim.set(j, { X, Y, Z, d, c: cells.length - 1 }); } };
    add(n >> 1, 0, n >> 1, -1);
    for (;;) {
        relax(sweeps); let sum = 0, got = null; const list = []; for (const [j, r] of rim) { const p = Math.max(0, P[j] / r.d) ** eta; if (p > 0) list.push([(sum += p), r]); } const u = rand() * sum; got = (list.find((l) => l[0] >= u) || list[list.length - 1])[1];
        add(got.X, got.Y, got.Z, got.c); if (got.Y === h - 1) break; yield P;
    }
    const main = []; for (let i = cells.length - 1; i >= 0; i = cells[i][3]) main.push(i); return { cells, main, n, h };
}
export function growBolt3(seed, opts) { const g = growing(seed, opts); for (;;) { const r = g.next(); if (r.done) return r.value; } }
/** The next bolt, grown while nothing strikes: step(ms) works for about that long, take(seed) gives it, finished if it has to be. A whole one is a tenth of a second of work, and a picture has a hundredth. */
export function createNursery(clock = () => performance.now()) {
    let g = null, of = NaN, bolt = null; const begin = (seed) => { if (seed !== of) { of = seed; g = growing(seed); bolt = null; } };
    return { get ready() { return bolt ? of : null; }, step(seed, ms = 1.5) { begin(seed); const end = clock() + ms; while (!bolt && clock() < end) { const r = g.next(); if (r.done) bolt = r.value; } return !!bolt; }, take(seed) { begin(seed); while (!bolt) { const r = g.next(); if (r.done) bolt = r.value; } const b = bolt; of = NaN; g = bolt = null; return b; } };
}
/** In the scene, in metres: pieces [ax, ay, az, bx, by, bz, on the channel?], from `top` down to the ground at (x, z). As world/townWeather.mjs's placeBolt has them. */
export function placeBolt3(bolt, { x = 0, z = -120, top = 70, ground = 0, seed = 1 } = {}) {
    const main = new Set(bolt.main), k = (top - ground) / (bolt.h - 1), foot = bolt.cells[bolt.main[0]], rand = rng(seed * 7 + 3), off = bolt.cells.map((c, i) => (c[1] === bolt.h - 1 ? [0, 0, 0] : [0, 1, 2].map(() => 0.7 * (rand() - 0.5)))) /* or it would show its grid */, p = (i) => { const c = bolt.cells[i], o = off[i]; return [x + (c[0] - foot[0] + o[0]) * k, top - (c[1] + o[1]) * k, z + (c[2] - foot[2] + o[2]) * k]; };
    return bolt.cells.flatMap((c, i) => (c[3] < 0 ? [] : [[...p(c[3]), ...p(i), main.has(i) && main.has(c[3])]]));
}
/** How much light it has at a share `up` of its height (0 the ground, 1 the top), 1 at the ground. kind: "first" or "later". Its topmost tenth goes into the cloud. */
export const fadeAt = (up, kind) => { const u = Math.min(1, Math.max(0, up)); return Math.exp((-u * BOLT.stands) / FADE[kind]) * Math.min(1, (1 - u) / FADE.cloud); };
/** `s` seconds after it began, the light of its first stroke and of its later one, each 0 to 1; together they are world/townWeather.mjs's flash. Only the first lights the branches. */
export const strokesAt = (s) => { const first = s < 0.28 ? flash(s) : flash(0.28) * Math.max(0, 1 - (s - 0.28) / 0.1); return { first, later: Math.max(0, flash(s) - first) }; };
