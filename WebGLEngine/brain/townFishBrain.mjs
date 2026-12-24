// WebGLEngine/brain/townFishBrain.mjs -- 2026-12-24 -- A FISH'S BRAIN FOR AVATAR TOWN'S POND: TWO HALVES, EACH WIRED LIKE THE SAME PIECE OF A REAL ONE.
//
// The piece is vendor/zebrafish/fish1-hmi-spn.json: 99 cells of a larval zebrafish's hindbrain and the 148 connections between them that a person traced in the Fish1 volume (Petkova,
// Januszewski and others, 2025). It is where a young fish adds up which way the world is drifting past it, and 50 of its cells, the spinal projection neurons, send the answer down to the tail:
// 31 of them for turning and 19 for swimming ahead.
//
// WHAT IS THE FISH'S AND WHAT IS NOT, SAID PLAINLY:
//   the fish's   which cell talks to which, and whether it urges the next one on or holds it back.
//   learned      how strongly, and what each of the 49 cells that are not tail cells makes of the senses. Nobody has measured either. tools/ship/trainTownFish.mjs taught them in other ponds.
//   mine         that there are two halves with the same strengths, each the other's mirror: 46 of the 50 tail cells in the map are on the left, so the right half is the left one over again.
//                The senses themselves, how long a cell holds on to what it was told, and the body it steers.
// The senses reach the tail through the map and in no other way. Pure. Gate: tools/ship/townFish-selfcheck.mjs.
"use strict";
/** What each half is told. `near` is the side that half is on. Two that belong to the sides change places for the other half (MIRROR). */
export const SENSES = Object.freeze(["always on", "bank, near side", "bank, far side", "bank abreast, near side", "bank abreast, far side", "bank ahead", "goal, near side", "goal, far side", "goal ahead", "drifting to near side", "drifting to far side", "carried back", "speed"]);
const MIRROR = Object.freeze([0, 2, 1, 4, 3, 5, 7, 6, 8, 10, 9, 11, 12]), HOLDS = 0.18, MOST = 3;   // HOLDS: seconds a cell takes to forget; MOST: as hard as a cell can fire
export const FEATURES = SENSES.length;
export const mirrored = (s) => MIRROR.map((k) => s[k]);
export const mulberry = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** The map, read once: which cells take the senses in, which send to the tail, and the connections as [from, to, +1 or -1, how many synapses]. */
export function wiringOf(circuit) {
    const cells = circuit.neurons, inner = [], turn = [], swim = []; cells.forEach((c, i) => { if (c.layer > 0) inner.push(i); else (c.group === "forward" ? swim : turn).push(i); });
    if (!inner.length || !turn.length || !swim.length) throw new Error("townFishBrain: that map has no way from the senses to the tail"); const links = circuit.edges.map(([from, to, n, sign]) => { if (!cells[from] || !cells[to] || Math.abs(sign) !== 1) throw new Error("townFishBrain: a connection to nowhere"); return [from, to, sign, n]; });
    const at = { senses: 0, bias: inner.length * FEATURES }; at.links = at.bias + cells.length; at.turn = at.links + links.length; at.swim = at.turn + turn.length; return { cells, inner, turn, swim, links, at, count: at.swim + swim.length };
}
/** One fish's brain: step(senses, dt) -> { turn: -1 right to 1 left, swim: 0 to 1 }. halves: how hard each cell is firing, the left half's first. cut: every connection of the map gone. */
export function createBrain(W, w, { cut = false } = {}) {
    if (w.length !== W.count) throw new Error(`townFishBrain: ${w.length} weights for a brain of ${W.count}`); const n = W.cells.length, halves = [new Float64Array(n), new Float64Array(n)], a = new Float64Array(n), out = { turn: 0, swim: 0 };
    const half = (h, s, dt) => {
        for (let i = 0; i < n; i++) a[i] = w[W.at.bias + i]; for (let k = 0, p = 0; k < W.inner.length; k++) { let q = 0; for (let f = 0; f < FEATURES; f++) q += w[p++] * s[f]; a[W.inner[k]] += q; }
        if (!cut) for (let e = 0; e < W.links.length; e++) { const l = W.links[e]; a[l[1]] += l[2] * Math.abs(w[W.at.links + e]) * h[l[0]]; }
        const k = 1 - Math.exp(-dt / HOLDS); for (let i = 0; i < n; i++) h[i] += k * (Math.min(MOST, Math.max(0, a[i])) - h[i]); let t = 0, g = 0; for (let i = 0; i < W.turn.length; i++) t += Math.abs(w[W.at.turn + i]) * h[W.turn[i]]; for (let i = 0; i < W.swim.length; i++) g += Math.abs(w[W.at.swim + i]) * h[W.swim[i]]; return [t, g];
    };
    return { halves, step(s, dt) { const [lt, lg] = half(halves[0], s, dt), [rt, rg] = half(halves[1], mirrored(s), dt); out.turn = Math.tanh(lt - rt); out.swim = 1 - Math.exp(-(lg + rg)); return { ...out }; }, get last() { return { ...out }; } };
}
/** Where the learning starts: every cell that takes the senses in leans a little toward turning for the goal and away from the bank, and every connection counts for as much as it has synapses. */
export function startOf(W, seed = 1) {
    const r = mulberry(seed), w = new Float32Array(W.count), lean = [0.05, -0.3, 0.45, -0.2, 0.2, 0.1, 0.55, -0.35, 0.3, -0.1, 0.1, 0.15, 0]; for (let k = 0, p = 0; k < W.inner.length; k++) for (let f = 0; f < FEATURES; f++) w[p++] = lean[f] + 0.12 * (r() - 0.5); W.links.forEach((l, e) => { w[W.at.links + e] = 0.3 * Math.sqrt(l[3]); }); for (let i = 0; i < W.turn.length; i++) w[W.at.turn + i] = 0.12; for (let i = 0; i < W.swim.length; i++) w[W.at.swim + i] = 0.05; return w;
}
/** A child of w: a few of its numbers moved, or now and then all of them a little. */
export function child(w, r, size) { const o = Float32Array.from(w), g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); if (r() < 0.3) { for (let i = 0; i < o.length; i++) o[i] += 0.06 * size * g(); } else for (let k = 1 + Math.floor(16 * r()); k > 0; k--) o[Math.floor(r() * o.length)] += size * g(); return o; }
/** (1+1)-ES: a child is kept only if `mark` likes it better. onTry(i, best) says how it goes. */
export function learn(mark, start, { seed = 1, tries = 1000, size = 0.3, onTry = null } = {}) { const r = mulberry(seed); let best = Float32Array.from(start), top = mark(best), kept = 0; for (let i = 1; i <= tries; i++) { const c = child(best, r, size), m = mark(c); if (m > top) { best = c; top = m; kept++; size = Math.min(0.8, size * 1.1); } else size = Math.max(0.03, size * 0.99); if (onTry) onTry(i, { mark: top, kept, size }); } return { weights: best, mark: top, kept, tries }; }
