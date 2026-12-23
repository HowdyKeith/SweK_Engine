// WebGLEngine/render/fingerspell.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE MANUAL ALPHABET OF AMERICAN SIGN LANGUAGE, ON A CHARACTER'S HAND: 26 letters, and a Speller that spells a word with them. The page is
// fingerspell.html; the gate is tools/ship/fingerspell-selfcheck.mjs.
//
// THIS IS SPELLING, NOT SIGNING. Signers spell names and words that have no sign of their own; the rest of the language is its own signs and grammar, on both
// hands, the face and the body, and none of that is here. NO FLUENT SIGNER HAS CHECKED THESE LETTERS. What they were checked against is below.
//
// WHERE THE SHAPES COME FROM. Each began as the middle one of 53 to 155 recordings of people making that letter in front of a camera: the ASL Now!
// fingerspelling set (sid220/asl-now-fingerspelling on Hugging Face, MIT licence, doi 10.57967/hf/1494), 2,124 hands as MediaPipe's 21 points. A camera is
// worst where fingers hide each other, so each shape was then moved as little as possible until it kept what the letter is known by (Wikipedia's "American manual
// alphabet" and its public-domain chart): the thumb beside a fist (A), across its front (S), under one, two or three fingers (T, N, M), on the middle finger
// (K), the fingers crossed (R), and no finger passing through another on this character's thicker hand. H is U's shape and J is I's, turned and moved.
//
// WHAT WAS MEASURED, 2026-12-23. A linear classifier was taught 2,070 of those recordings and tried on 52 others: it names 47. Shown these letters, read off
// the character's own joints, it names all 24 that stand still. J it calls I, which is how J starts, and Z it calls D: both are known by their movement. The
// gate carries that classifier (render/fingerspellReader.json) and asks it again. The shapes began in the same recordings, so this says that they still look like
// those people's letters, not that a signer would find them right.
import * as THREE from "../vendor/three/three.module.js";
import { handSolver, otherHand } from "./handPose.mjs";
import { armSolver, palmFacing, seenFrom } from "./armPose.mjs";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), RAD = Math.PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/**
 * A right hand's shape as 22 whole degrees. Index, middle, ring and little finger, four each: spread toward the index side, then the bend toward the palm at the
 * knuckle, the middle joint and the end joint. The thumb's three bones, two each: turned from the palm's long axis toward the index side, and out of the palm's plane
 * on the palm's side.
 */
export const SHAPES = Object.freeze({
    A: [-3, 26, 113, 14, -3, 31, 113, 17, -2, 34, 113, 20, 5, 29, 114, 17, 33, 17, 15, 15, -6, 7],
    B: [4, 7, 9, -1, 5, 4, 9, -1, 2, 6, 9, -1, 0, 7, 0, 1, 16, 22, -33, 10, -87, -5],
    C: [-6, 16, 31, 17, -5, 14, 36, 25, -4, 11, 32, 22, -2, 12, 28, 18, 27, 27, 33, 43, 26, 42],
    D: [4, 9, 2, -2, 0, 33, 112, 21, -3, 39, 113, 25, -1, 31, 113, 23, 32, 18, -8, 20, -46, 9],
    E: [2, 17, 112, 12, -2, 18, 113, 18, -7, 13, 113, 16, -4, 9, 113, 17, 30, 23, -11, 15, -75, 5],
    F: [7, 32, 73, 35, 6, 12, 9, -4, 3, 12, 3, -3, 0, 8, -5, 0, 30, 25, 19, 26, -22, 14],
    G: [10, 8, 6, 4, 7, 74, 90, 37, 7, 82, 98, 45, 9, 77, 96, 42, 24, 18, 10, 20, 12, 22],
    I: [3, 67, 115, 42, 2, 61, 113, 21, -1, 38, 113, 19, -11, 11, -5, -8, 15, 59, -5, 44, -45, 20],
    K: [10, 14, -1, -6, -8, 16, -1, -8, -8, 48, 112, 23, 1, 44, 113, 19, 8, 24, -18, 11, -12, 2],
    L: [-3, 6, -1, -3, 9, 43, 112, 21, 9, 49, 113, 28, 11, 31, 113, 21, 43, 14, 51, 23, 62, 32],
    M: [17, 39, 96, 24, 16, 35, 111, 19, 17, 40, 105, 7, 12, 54, 93, 18, -1, 26, -48, 7, -85, 2],
    N: [19, 47, 86, 26, 19, 37, 92, 26, 10, 95, 70, 21, 16, 95, 65, 21, 13, 25, -31, 15, -47, 12],
    O: [-5, 33, 61, 25, -4, 38, 73, 33, -4, 34, 67, 33, 2, 35, 49, 32, 10, 36, 0, 44, -18, 27],
    P: [4, 50, 4, 4, -1, 76, 20, 1, 0, 84, 95, 46, 2, 81, 90, 61, 15, 27, -2, 42, -7, 38],
    Q: [-6, 68, 9, 1, -3, 75, 99, 51, -2, 80, 105, 53, 0, 81, 96, 60, 14, 42, 2, 66, -4, 74],
    R: [-9, 23, 0, -5, 16, 0, 2, -8, -2, 38, 113, 20, 5, 39, 113, 17, 15, 23, -32, 10, -61, -1],
    S: [0, 71, 111, 45, 0, 70, 111, 45, 0, 68, 110, 45, 4, 62, 110, 40, 19, 64, -21, 39, -70, 17],
    T: [8, 39, 66, 54, 8, 38, 94, 17, 14, 57, 112, 19, 17, 44, 113, 18, 34, 21, -16, 24, -37, 24],
    U: [7, 11, -3, -8, 9, 13, -3, -8, 12, 53, 107, 23, 22, 51, 112, 18, 19, 24, -21, 13, -56, 5],
    V: [16, 13, -1, -6, -6, 7, -1, -8, -3, 45, 112, 23, 8, 42, 112, 20, 17, 23, -30, 11, -62, 4],
    W: [17, 5, 3, -2, 6, 0, 7, -2, -15, 9, 8, -6, 0, 43, 104, 12, -4, 23, -52, 9, -67, 7],
    X: [0, 2, 72, 42, 3, 39, 112, 21, -1, 52, 112, 27, 1, 44, 113, 25, 32, 19, -4, 18, -52, 9],
    Y: [0, 30, 112, 14, -2, 44, 112, 14, -7, 37, 113, 15, -22, 7, -5, -7, 45, 12, 47, 17, 59, 19],
    Z: [0, 4, 4, 3, 3, 44, 112, 22, -1, 52, 112, 27, 1, 44, 112, 25, 29, 36, 3, 34, -33, 18],
    rest: [4, 22, 28, 14, 1, 26, 30, 15, -2, 30, 32, 16, -6, 34, 32, 16, 34, 22, 20, 20, 12, 20],
});
/**
 * How each letter is held, as someone facing the signer sees a right hand: x to their right, y down, z away from them. fingers is the palm's long axis, faces the way
 * the palm looks. Most letters stand up with the palm out, turned ten degrees in.
 */
const UP = { fingers: [0, -1, 0], faces: [0.17, 0, -0.985] }, ACROSS = { fingers: [0.86, -0.3, -0.42], faces: [0.55, 0.14, 0.82] };
export const HELD = Object.freeze({ ...Object.fromEntries([..."ABDEFIJKLMNRSTUVWXY"].map((l) => [l, UP])), C: { fingers: [0.12, -0.99, 0], faces: [0.6, 0.1, -0.79] }, O: { fingers: [0, -1, 0], faces: [0.72, 0, -0.69] },
    G: ACROSS, H: ACROSS, P: { fingers: [0.68, -0.43, -0.59], faces: [0.39, 0.91, -0.17] }, Q: { fingers: [0.85, -0.43, -0.3], faces: [0.4, 0.91, -0.11] }, Z: { fingers: [0, -0.88, -0.47], faces: [0.17, 0.46, -0.87] }, rest: { fingers: [0, 1, 0], faces: [1, 0, 0] } });
/**
 * The two letters that move: the path of a fingertip in metres, as the viewer sees a right hand do it, so the signer sees a printed letter and the viewer its mirror
 * image. J: the little finger goes down and hooks round while the hand turns over; the turns are from the recordings. Z: the index finger, three strokes.
 */
export const MOVES = Object.freeze({
    J: { tip: "pinky", path: [[0, 0], [0, 0.05], [0.004, 0.1], [0.026, 0.128], [0.056, 0.126], [0.074, 0.1]], held: [UP, { fingers: [-0.2, -0.8, -0.56], faces: [0.75, 0.18, -0.64] }, { fingers: [0.6, -0.5, -0.62], faces: [0.78, 0.3, 0.55] }], round: true },
    Z: { tip: "index", path: [[0.05, 0], [-0.05, 0], [0.05, 0.09], [-0.05, 0.09]], held: [HELD.Z] },
});
/** How each letter is made, in a sentence, for someone copying it: from the chart the shapes were checked against. */
export const HOW = Object.freeze({
    A: "A fist, with the thumb up beside it.", B: "Four fingers up and together, the thumb folded across the palm.", C: "Fingers and thumb curved into a C.", D: "The index finger up, the other fingertips meeting the thumb.",
    E: "Fingertips bent down to the thumb, which lies across the palm.", F: "The thumb and index finger touch in a ring, the other three fingers up.", G: "The index finger and thumb point sideways, a small gap between them.",
    H: "The index and middle fingers point sideways, together.", I: "The little finger up, the rest a fist.", J: "The little finger up, then draw a J with it: down, and round.", K: "The index finger up, the middle finger away from it, the thumb between them.",
    L: "The index finger up and the thumb out to the side.", M: "A fist with the thumb under three fingers.", N: "A fist with the thumb under two fingers.", O: "All the fingertips meet the thumb in an O.", P: "The same hand as K, pointing down.", Q: "The same hand as G, pointing down.",
    R: "The index and middle fingers up and crossed.", S: "A fist, with the thumb across the front.", T: "A fist with the thumb under the index finger.", U: "The index and middle fingers up, together.", V: "The index and middle fingers up, apart.",
    W: "Three fingers up, apart, the little finger under the thumb.", X: "The index finger hooked, the rest a fist.", Y: "The thumb and little finger out, the rest a fist.", Z: "The index finger out, then draw a Z in the air with it.",
});
export const ALPHABET = Object.freeze([..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"]);
/** Where the wrist is, in metres in the character's space, for a right hand: in front of the signer's own shoulder; and with the arm down. */
export const PLACE = Object.freeze({ up: Object.freeze([0.2, 1.25, 0.3]), down: Object.freeze([0.05, 0.79, 0.24]) });
const shapeOf = (letter) => SHAPES[{ H: "U", J: "I" }[letter] ?? letter];

/** A right hand's 15 bone directions in its palm's frame (render/handPose.mjs) from 22 degrees. */
export function directions(a) {
    const out = [], at = (long, up) => V(Math.cos(up * RAD) * Math.cos(long * RAD), Math.cos(up * RAD) * Math.sin(long * RAD), -Math.sin(up * RAD));
    for (let f = 0; f < 4; f++) { const [spread, ...bends] = a.slice(f * 4, f * 4 + 4); let b = 0; for (const more of bends) { b += more; out.push(V(Math.cos(b * RAD) * Math.cos(spread * RAD), Math.cos(b * RAD) * Math.sin(spread * RAD), -Math.sin(b * RAD))); } }
    for (let k = 0; k < 3; k++) out.push(at(a[16 + k * 2], a[17 + k * 2]));
    return out;
}
/** The letters of a text, one entry a letter, a space or a mark: { char, letter } with letter null where there is nothing to spell. An accent is dropped, as it is on the hand. */
export const lettersOf = (text) => [...text].map((char) => { const l = char.normalize("NFD")[0].toUpperCase(); return { char, letter: ALPHABET.includes(l) ? l : null }; });

/** Along a path of points: share 0 to 1 by length, straight from point to point or rounded. */
function along(path, share, round) {
    const curve = round ? new THREE.CatmullRomCurve3(path.map(([x, y]) => V(x, y)), false, "centripetal") : null; if (curve) return curve.getPointAt(clamp(share, 0, 1));
    const p = path.map(([x, y]) => V(x, y)), len = p.slice(1).map((q, i) => q.distanceTo(p[i])); let left = clamp(share, 0, 1) * len.reduce((a, b) => a + b, 0);
    for (let i = 0; i < len.length; i++) { if (left <= len[i] || i === len.length - 1) return p[i].clone().lerp(p[i + 1], Math.min(1, left / len[i])); left -= len[i]; }
}
const ease = (x) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, x) => a + (b - a) * x;

/**
 * One hand of a character, spelling. say(text) lays out the times; at(seconds) is the whole pose then: `joints`, the rotations of `names` (15 of the fingers, 3 of the arm), and the letter being made.
 * The same time always gives the same pose. rate is letters a second.
 *
 * The timing follows how spelling is described: an even pace, the first letter of a word held a little longer, a pause between words and no bounce. A letter twice running
 * is made once and slid outward. J and Z are given the time their movement needs, so they do not keep pace at high rates.
 */
export class Speller {
    constructor(character, side = "r") {
        this.side = side; this.k = side === "l" ? -1 : 1; this.hand = handSolver(character, side); this.arm = armSolver(character, side); this.names = [...this.hand.joints, ...this.arm.names];
        this.made = new Map(); this.elbows = new Map(); this.say("");
    }
    /** The bone directions of a letter (or "rest") on this hand. */
    shape(letter) { const d = directions(shapeOf(letter)); return this.k < 0 ? otherHand(d) : d; }
    /** Its 15 finger rotations. fit is off: the shapes already fit this hand, and moving fingers apart would uncross R. */
    fingers(letter) { if (!this.made.has(letter)) this.made.set(letter, this.hand.solve(this.shape(letter), { fit: false })); return this.made.get(letter); }
    /** A way of holding, as a turn of the palm in the character's space. A left hand is the mirror image. */
    turn({ fingers, faces }) { const m = ([x, y, z]) => V(x * this.k, y, z); return seenFrom(palmFacing(this.side, m(fingers), m(faces))); }
    /**
     * A letter as it is held, part of the way (0 to 1) through its movement if it has one: palm, wrist, elbow. slid: how many times it has been slid outward.
     * The middle of the hand stays near one spot whichever way it points, so the wrist gives way a little; a moving letter puts its fingertip on the path.
     */
    held(letter, share = 0, slid = 0) {
        const move = MOVES[letter], ways = move?.held ?? [HELD[letter]], x = clamp(share, 0, 1) * (ways.length - 1), i = Math.min(ways.length - 2, Math.floor(x));
        const palm = ways.length < 2 ? this.turn(ways[0]) : this.turn(ways[i]).slerp(this.turn(ways[i + 1]), x - i), home = letter === "rest" ? PLACE.down : PLACE.up, wrist = V(home[0], home[1], home[2] * this.k);
        if (letter !== "rest") wrist.add(V(0, 1, 0).sub(V(1, 0, 0).applyQuaternion(this.turn(ways[0]))).multiplyScalar(0.045));
        if (move) { const tip = this.hand.tip(this.shape(letter), move.tip), from = tip.clone().applyQuaternion(this.turn(ways[0])), now = tip.applyQuaternion(palm), p = along(move.path, share, move.round);
            wrist.y += from.y - now.y - p.y; wrist.z += from.z - now.z - p.x * this.k; }   // depth is left to the hand's own turn
        wrist.z += 0.03 * slid * this.k;
        const elbow = (w) => { const key = `${letter}${w}`; if (!this.elbows.has(key)) { const was = ways[w]; this.elbows.set(key, this.arm.solve(letter === "rest" || !move ? wrist.clone().setZ(wrist.z - 0.03 * slid * this.k) : V(...PLACE.up).setZ(PLACE.up[2] * this.k), this.turn(was)).swing); } return this.elbows.get(key); };
        return { palm, wrist, swing: ways.length < 2 ? elbow(0) : mix(elbow(i), elbow(i + 1), x - i) };
    }
    /** Lays out a text. Returns this; `marks` has one entry a letter with its times, `skipped` the characters that have no letter, `duration` the whole length in seconds. */
    say(text, { rate = 2 } = {}) {
        const beat = 1 / rate, go = Math.min(0.3, beat / 2), all = lettersOf(text); this.marks = []; this.skipped = all.filter((x) => !x.letter && x.char.trim()).map((x) => x.char); this.raise = 0.6; let t = this.raise, first = true;
        all.forEach(({ char, letter }, i) => { const last = this.marks.at(-1);
            if (!letter) { if (last && !first && !char.trim()) { last.leave += 0.7 * beat; t += 0.7 * beat; first = true; } return; }
            const again = last?.letter === letter, stay = Math.max(beat - go, MOVES[letter] ? 0.45 + 0.2 * beat : 0) + (first ? 0.35 * beat : 0), arrive = this.marks.length ? t + go : t;
            this.marks.push({ letter, char, index: i, arrive, leave: arrive + stay, slid: again ? last.slid + 1 : 0 }); t = arrive + stay; first = false; });
        this.duration = this.marks.length ? t + this.raise : 0; return this;
    }
    at(seconds) {
        const m = this.marks, whole = (k, share) => { const h = k ? this.held(k.letter, share, k.slid) : this.held("rest"); return [...this.fingers(k ? k.letter : "rest"), ...this.arm.solve(h.wrist, h.palm, { swing: h.swing }).joints]; };
        let i = -1; while (i + 1 < m.length && seconds >= m[i + 1].arrive) i++;
        const now = m[i], next = m[i + 1], end = next ? next.arrive : this.duration, of = (k) => ({ letter: k?.letter ?? null, index: k?.index ?? -1 });
        if (now && seconds <= now.leave) return { ...of(now), joints: whole(now, MOVES[now.letter] ? ease((seconds - now.arrive) / (now.leave - now.arrive)) : 0) };
        if (seconds >= end || seconds <= 0) return { ...of(null), joints: whole(null) };
        // between two letters each joint takes its own shortest way: the palm on its own can turn through a place no arm reaches
        const x = ease((seconds - (now?.leave ?? 0)) / (end - (now?.leave ?? 0))), a = whole(now, 1), b = whole(next, 0);
        return { ...of(x > 0.5 ? next : now), joints: a.map((q, k) => q.clone().slerp(b[k], x)) };
    }
    /** Puts a pose of at() on the character in the scene. */
    show(root, pose) { this.names.forEach((n, i) => root.getObjectByName(n).quaternion.copy(pose.joints[i])); return pose; }
}
