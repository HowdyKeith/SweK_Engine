// WebGLEngine/render/letterReader.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE MANUAL ALPHABET READ OFF A HAND IN FRONT OF A CAMERA. MediaPipe gives 21 points a hand; LetterWatch says which letter they make, once the hand has held it. The page is
// fingerspell.html ("Copy it with your hand"); the gate is tools/ship/letterReader-selfcheck.mjs.
//
// THE 24 LETTERS THAT STAND STILL are named by a linear classifier (render/fingerspellReader.json) taught 2,070 of the ASL Now! recordings: MediaPipe's points of people's hands, which is what a camera
// gives here too. Of 48 recordings of still letters it was never shown it names 44. It always names something, so it is believed only when the best letter leads the next by SURE and has stayed the best for
// SETTLE seconds, and a letter once told is kept until another has been the best for SLIP seconds. It knows the letters' look and nothing of what a signer meant, and it is a good deal surer of some letters than of others (E and O, R and U, M and T are near neighbours).
//
// J AND Z ARE MOVEMENTS, and one picture of either is an I or a D. They are read from the path a fingertip has drawn over the last two seconds, matched against render/fingerspell.mjs's own path for the
// letter at any size and speed, with the right finger standing: the little finger for J, the index finger for Z. The recordings are single pictures, so NO PERSON'S MOVING J OR Z HAS TRIED THIS:
// it was made and tested on the character's own hand and on recorded hands moved along the path.
import * as THREE from "../vendor/three/three.module.js";
import { boneDirections, handPoints, palmTurn } from "./handPose.mjs";
import { ALPHABET, MOVES } from "./fingerspell.mjs";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), DIGITS = Object.freeze(["index", "middle", "ring", "pinky", "thumb"]), TIP = Object.freeze({ index: 8, pinky: 20 });
export const STILL = Object.freeze(ALPHABET.filter((l) => !MOVES[l])), SURE = 0.3, SETTLE = 0.3, SLIP = 0.15;
/** How long a hand may be out of sight before what it was doing is forgotten, how long a drawn letter stands, and the longest and shortest a drawing takes: seconds. */
export const LOST = 0.35, STANDS = 1, DRAW = Object.freeze({ longest: 2.2, shortest: 0.25 });
/** A drawing: its height at least `size` palm lengths, no more than `off` heights from the letter's path on average, and its first and last tenth of a second at most `still` of its mean speed. */
export const MATCH = Object.freeze({ size: 0.55, off: 0.16, still: 0.4 });
/** The finger that draws stands, and these are folded. People often leave a neighbour half up, so not every other finger is asked. */
const FOLDED = Object.freeze({ J: Object.freeze(["index", "middle"]), Z: Object.freeze(["ring"]) });

/** Which way a hand's fingers curl: above 0 for the points of a right hand, below for a left; near 0 when all four are straight. */
export function curl(p) { const d = boneDirections(p); if (!d) return 0; let b = 0; for (let f = 0; f < 4; f++) for (const k of [0, 1]) b += V().crossVectors(d[f * 3 + k], d[f * 3 + k + 1]).y; return b; }
/** The points as a right hand's, as the classifier was taught: a left hand mirrored. The curl decides; where the fingers are too straight to say, the tracker's label does. */
export function asRight(points, label) { const b = curl(points), side = Math.abs(b) > 0.2 ? (b < 0 ? "l" : "r") : label === "Left" ? "l" : "r"; return { side, points: side === "l" ? points.map((p) => V(-p.x, p.y, p.z)) : points }; }
/** The classifier's 51 numbers for a right hand: 15 bone directions, the palm's long axis, the way it faces. null for points that make no palm. */
export function features(points) { const d = boneDirections(points), q = d && palmTurn(points); return q ? [...d.flatMap((v) => v.toArray()), ...V(1, 0, 0).applyQuaternion(q).toArray(), ...V(0, 0, -1).applyQuaternion(q).toArray()] : null; }
/** Every still letter's score for those numbers. */
export const scoresOf = (weights, f) => STILL.map((l) => weights[l].reduce((a, w, i) => a + w * (i < f.length ? f[i] : 1), 0));

/** The fingers that stand: a finger whose two outer joints together bend less than 60 degrees. */
export function standing(dirs) { return DIGITS.slice(0, 4).filter((_, f) => (dirs[f * 3].angleTo(dirs[f * 3 + 1]) + dirs[f * 3 + 1].angleTo(dirs[f * 3 + 2])) * 180 / Math.PI < 60); }
const N = 32, lengthOf = (p) => { let a = 0; for (let i = 1; i < p.length; i++) a += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return a; };
/** A path as N points evenly along it, its middle at the origin and its height 1. null for a path of no height. */
export function evenly(path) {
    const whole = lengthOf(path), out = [path[0]]; let gone = 0, next = 1; if (!(whole > 0)) return null;
    for (let i = 1; i < path.length; i++) { const [a, b] = [path[i - 1], path[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); while (next < N - 1 && gone + d >= whole * next / (N - 1)) { const x = (whole * next / (N - 1) - gone) / d; out.push([a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x]); next++; } gone += d; }
    while (out.length < N) out.push(path.at(-1));
    const lo = [0, 1].map((k) => Math.min(...out.map((p) => p[k]))), hi = [0, 1].map((k) => Math.max(...out.map((p) => p[k]))), tall = hi[1] - lo[1]; return tall > 0 ? out.map((p) => [0, 1].map((k) => (p[k] - (lo[k] + hi[k]) / 2) / tall)) : null;
}
const PATHS = Object.fromEntries(Object.entries(MOVES).map(([l, { path, round }]) => { const curve = round ? new THREE.CatmullRomCurve3(path.map(([x, y]) => V(x, y)), false, "centripetal").getPoints(60).map((p) => [p.x, p.y]) : path, e = evenly(curve); return [l, e]; }));
const TILTS = [-20, -10, 0, 10, 20].map((d) => [Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)]);
/**
 * How far a fingertip's path (palm lengths, x to the viewer's right as a right hand draws it, y down) is from a letter's: the mean distance in path heights, or Infinity for one too small.
 * People draw on a slant, so the path is tried turned up to 20 degrees either way.
 */
export function offPath(path, letter) {
    if (path.length < 5) return Infinity; let lo = Infinity, hi = -Infinity; for (const p of path) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); } if (hi - lo < MATCH.size) return Infinity;
    const want = PATHS[letter], flat = evenly(path); let best = Infinity; if (!flat) return best;
    for (const [c, s] of TILTS) { const e = evenly(flat.map(([x, y]) => [x * c - y * s, x * s + y * c])); let off = 0; for (let i = 0; i < N; i++) off += Math.hypot(e[i][0] - want[i][0], e[i][1] - want[i][1]) / N; best = Math.min(best, off); }
    return best;
}

/**
 * Watches the tracker's answers and says what is being spelled. see() takes each answer with its time in seconds. After it:
 *   letter   the letter the hand is making, once it has held it (or drawn it), else null
 *   held     for how many seconds it has been that letter
 *   guess    the best still letter now, however unsure; lead, by how much it is the best
 *   seen     whether a hand is in sight, and side, which hand it is
 * onLetter(letter) is called once each time a letter is first told. With two hands in sight the higher one is read.
 */
export class LetterWatch {
    constructor(weights, { onLetter = () => {}, sure = SURE, settle = SETTLE } = {}) { Object.assign(this, { weights, onLetter, sure, settle }); this.clear(); }
    clear() { Object.assign(this, { letter: null, held: 0, guess: null, lead: 0, seen: false, side: null, sums: null, last: null, since: null, trail: [], until: -Infinity }); return this; }
    #tell(letter, now) { if (letter === this.letter) { this.held = now - this.told; return; } this.letter = letter; this.told = now; this.held = 0; if (letter) this.onLetter(letter); }
    see(result, width, height, now) {
        const all = (result?.landmarks ?? []).map((lm, i) => ({ p: handPoints(lm, width, height), label: result.handedness?.[i]?.[0]?.categoryName })).filter((h) => h.p).sort((a, b) => a.p[0].y - b.p[0].y);
        const h = all.map(({ p, label }) => { const r = asRight(p, label); return { ...r, raw: p, f: features(r.points) }; }).find((x) => x.f);
        if (!h) { this.seen = false; if (this.last !== null && now - this.last > LOST) this.clear(); return this; }
        const dt = this.last === null ? Infinity : now - this.last; this.last = now; this.side = h.side; this.seen = true;
        // the still letter: the scores of the last tenth of a second or so together
        const s = scoresOf(this.weights, h.f), k = 1 - Math.exp(-dt / 0.12); this.sums = this.sums ? this.sums.map((v, i) => v + (s[i] - v) * k) : s;
        const order = this.sums.map((v, i) => [v, STILL[i]]).sort((a, b) => b[0] - a[0]); this.lead = order[0][0] - order[1][0]; if (order[0][1] !== this.guess) { this.guess = order[0][1]; this.since = now; }
        // the drawn letters: every fingertip's trail, in palm lengths
        const palm = h.points[9].distanceTo(h.points[0]), up = standing(boneDirections(h.points)); this.trail.push({ now, palm, up, ...Object.fromEntries(Object.keys(TIP).map((d) => [d, [h.points[TIP[d]].x, h.points[TIP[d]].y]])) });
        while (now - this.trail[0].now > DRAW.longest) this.trail.shift();
        const drew = this.#drawn(now); if (drew) { this.until = now + STANDS; this.trail = []; this.#tell(drew, now); return this; }
        if (now < this.until && MOVES[this.letter]) { this.held = now - this.told; return this; }
        if (this.lead >= this.sure && now - this.since >= this.settle) this.#tell(this.guess, now); else if (this.guess !== this.letter && now - this.since >= SLIP) this.#tell(null, now); else this.held = now - this.told;
        return this;
    }
    /** The letter whose path ends now, or null: over every start in the trail, the nearest path under MATCH.off that began and ended nearly still, with the right fingers up through most of its first half. */
    #drawn(now) {
        const t = this.trail, n = t.length; let best = null; if (n < 8) return null;
        for (const [letter, { tip }] of Object.entries(MOVES)) {
            // each point the mean of the tenth of a second about it: a camera's shake would make the path long
            const path = t.map((x, i) => { let a = i, b = i; while (a > 0 && x.now - t[a - 1].now < 0.055) a--; while (b < n - 1 && t[b + 1].now - x.now < 0.055) b++; const m = Math.min(i - a, b - i), w = t.slice(i - m, i + m + 1); return [0, 1].map((k) => w.reduce((u, y) => u + y[tip][k] / y.palm, 0) / w.length); });
            const gone = [0]; for (let i = 1; i < n; i++) gone.push(gone[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
            const ready = t.map((x) => (x.up.includes(tip) && !FOLDED[letter].some((d) => x.up.includes(d)) ? 1 : 0)), rate = (a, b) => Math.hypot(path[b][0] - path[a][0], path[b][1] - path[a][1]) / (t[b].now - t[a].now); let e = n - 1; while (e > 0 && now - t[e].now < 0.1) e--;
            for (let i = 0; i < n - 6 && now - t[i].now >= DRAW.shortest; i++) {
                const mean = (gone[n - 1] - gone[i]) / (now - t[i].now); if (rate(e, n - 1) > MATCH.still * mean) continue; let j = i; while (t[j].now - t[i].now < 0.1) j++; if (rate(i, j) > MATCH.still * mean) continue;
                const half = ready.slice(i, i + Math.ceil((n - i) / 2)); if (half.reduce((u, v) => u + v, 0) < 0.7 * half.length) continue;
                const off = offPath(path.slice(i), letter); if (off < MATCH.off && (!best || off < best.off)) best = { letter, off };
            }
        }
        return best?.letter ?? null;
    }
}
