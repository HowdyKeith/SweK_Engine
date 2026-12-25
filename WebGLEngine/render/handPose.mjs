// WebGLEngine/render/handPose.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A HAND SEEN BY A CAMERA, ON A CHARACTER'S FINGERS. face/MediaPipeHandTracker.js gives 21 points a hand, up to thirty times a second; a
// character's hand has 15 finger joints. handSolver() turns the one into the other: 15 local rotations for either hand of a rigged character.
// LiveHands follows the tracker's answers and lays them over a body clip with render/fingerLayer.mjs, like any other hand motion.
// The page is finger-layer.html; the gate is tools/ship/handPose-selfcheck.mjs.
//
// ONLY DIRECTIONS ARE USED, NEVER LENGTHS. Each finger bone is a direction between two of the points, read in the frame of the palm that made it
// (wrist, knuckles) and handed over in the frame of the character's own palm. So a small hand, a hand far away and a hand turned any way round
// give the same fingers.
//
// THE WRIST IS TURNED TOO, WITH THE ARM UNDER IT. How the palm lies in the picture is how the character holds its own: LiveHands gives that turn, smoothed, and
// render/armPose.mjs raises the arm to carry it, because the camera does not see the forearm. The arm also goes where the hand goes in the picture, side to side
// and up and down; how near the camera the hand is, is not used, because its size in the picture changes as much when it turns. Left alone, the wrist and the arm stay with the body clip, as they do for every other hand motion.
//
// THE IMAGE POINTS, NOT THE "WORLD" ONES. MediaPipe answers twice: points in the image (depth in the same units as x) and points in metres. On 740
// pictures drawn of handcraft's hands, whose bones we know, the image points were nearer (a finger bone 27 degrees off at the median against 31, a
// thumb bone 18 against 24), and on a photograph of a flat left hand the metric ones folded the palm to half its width. Both are MediaPipe's error,
// not this file's: from exact points a finger bone comes out within 2 degrees at the median.
//
// A FINGER BENDS IN ONE PLANE, AND THE POINTS DO NOT KNOW THAT. The two outer joints of a finger are hinges. Followed freely they take the
// camera's noise as sideways bends no hand can make, so solve() turns them about the knuckle's own axis only, within what a finger can do. The thumb
// is followed freely.
//
// WHICH HAND IT IS is MediaPipe's own label, right for the picture as the camera gives it, not mirrored. How the fingers bend was tried as a check
// on it and is none: when MediaPipe takes a left hand for a right one it turns the depth round to match.
import * as THREE from "../vendor/three/three.module.js";
import { resolve } from "../vendor/handcraft/retarget/adapter.js";
import { fitter, measure } from "../vendor/handcraft/retarget/fit.js";
import { DIGITS, fingerJoints } from "./fingerLayer.mjs";
import { armSolver, palmFrame, seenFrom } from "./armPose.mjs";

/**
 * THE THUMB'S ROLL IS LEARNED, BECAUSE THE POINTS DO NOT CARRY IT. Points say where a bone goes and not how it is rolled about itself. A finger's
 * roll follows from its hinges; a thumb rolls up to 98 degrees as it swings across the palm, and followed without it lands with its nail turned
 * away (36 degrees off on average). But the roll goes with where the thumb points: these are a least-squares fit of it to the directions of the
 * thumb's first two bones, over handcraft's 64 motions of a right hand. The gate fits them again from the same file, and tries them on motions left out.
 */
export const THUMB = Object.freeze({ toward: Object.freeze([0.624, 0.492, -0.607]), roll: Object.freeze([-17.16, 18.42, 50.68, 90.51, -59.42, -23.68, -60.17]) });
const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** MediaPipe's points along each digit, base to tip: three bones a digit. */
export const CHAIN = Object.freeze({ index: [5, 6, 7, 8], middle: [9, 10, 11, 12], ring: [13, 14, 15, 16], pinky: [17, 18, 19, 20], thumb: [1, 2, 3, 4] });
/** How far the two outer joints of a finger bend, in degrees: a little back, and in. */
export const HINGE = Object.freeze([-12, 115]);

/** One hand of MediaPipe's image landmarks as 21 points in pixels: x right, y down, z away from the camera, a right-handed frame. null if any is missing. */
export function handPoints(landmarks, width, height) {
    if (!landmarks || landmarks.length < 21) return null;
    const p = Array.from({ length: 21 }, (_, i) => { const q = landmarks[i], [x, y, z] = Array.isArray(q) ? q : [q.x, q.y, q.z]; return V(x * width, y * height, z * width); });
    return p.every((v) => Number.isFinite(v.x + v.y + v.z)) ? p : null;
}
/** The palm's frame: x toward the fingers, y toward the index finger, z = x cross y. null when the points do not make a palm. */
const palmOf = (wrist, index, middle, ring, pinky) => palmFrame(middle.clone().lerp(ring, 0.5).sub(wrist), index.clone().sub(pinky));
/** How a hand is turned in the picture: its palm's frame, from the 21 points. */
export const palmTurn = (p) => p && palmOf(p[0], p[5], p[9], p[13], p[17]);
/** The 15 bone directions of a hand in its own palm's frame, in fingerJoints' order; null when there is no palm to read them in. */
export function boneDirections(p) {
    const palm = palmTurn(p); if (!palm) return null;
    const back = palm.invert(), out = DIGITS.flatMap((d) => [0, 1, 2].map((k) => p[CHAIN[d][k + 1]].clone().sub(p[CHAIN[d][k]])));
    return out.every((v) => v.lengthSq() > 1e-12) ? out.map((v) => v.normalize().applyQuaternion(back)) : null;
}
/** The same hand shape on the other hand: in its own palm's frame a hand and its mirror image differ in the sign of z. */
export const otherHand = (dirs) => dirs.map((v) => V(v.x, v.y, -v.z));
/** The palm's turn as a mirror shows it, left and right swapped: the turn of the other hand held the same way. */
export const mirrorTurn = (q) => { const m = (v) => { v.applyQuaternion(q); v.x = -v.x; return v; }; return palmFrame(m(V(1, 0, 0)), m(V(0, 1, 0))); };

/** The frame with x along a, y toward b: a finger bone and the palm's index side. */
const frame = (a, b) => { const x = a.clone().normalize(), z = V().crossVectors(x, b).normalize(); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, V().crossVectors(z, x), z)); };
const mirrored = (q) => Q().set(-q.x, -q.y, q.z, q.w);   // the same turn on the other hand, whose palm frame has its z reversed
const THUMB0 = V(...THUMB.toward).normalize(), THUMB_FRAME = frame(THUMB0, V(0, 1, 0));
/** A right thumb's frame before its roll is known: turned the shortest way from THUMB.toward to the bone's direction. */
export const thumbUnrolled = (d1) => Q().setFromUnitVectors(THUMB0, d1).multiply(THUMB_FRAME);
/** The roll of a right thumb, in degrees, from where its first two bones point. */
export const thumbRoll = (d1, d2) => [1, d1.x, d1.y, d1.z, d2.x, d2.y, d2.z].reduce((a, x, i) => a + x * THUMB.roll[i], 0);

/** For one hand of a character (an unpacked GLB): solve(dirs) gives its 15 finger joints' local rotations. */
export function handSolver(character, side) {
    const target = resolve(character, side), { refs, chain, names } = target, joints = fingerJoints(side).map((j) => names[j]), at = (i) => refs[i].position, left = side === "l";
    const palm = palmOf(at(0), at(1), at(4), at(7), at(10)), back = palm.clone().invert(), lateral = V(0, 1, 0).applyQuaternion(palm), apart = fitter(measure(character, target));
    const rest = refs.slice(1).map((r, i) => (i % 3 < 2 ? at(i + 2).clone().sub(at(i + 1)) : at(i + 1).clone().sub(at(i))).normalize());   // a tip bone has no next joint: it goes on as the one before
    const above = refs.map((r) => Q().copy(chain[r.parent].rotation).invert());
    const thumbRest = back.clone().multiply(frame(rest[12], lateral)).invert();   // the thumb's first bone at rest, in the palm's frame
    const into = left ? -1 : 1;   // a right hand's fingers bend about the palm's +y, a left hand's about -y
    const thumbTurn = (a, b) => { const m = (v) => V(v.x, v.y, left ? -v.z : v.z), d1 = m(a), d2 = m(b);
        const f = Q().setFromAxisAngle(d1, thumbRoll(d1, d2) * Math.PI / 180).multiply(thumbUnrolled(d1)); return palm.clone().multiply(left ? mirrored(f) : f).multiply(thumbRest).multiply(back); };
    /** Each finger bone's turn from rest, in the character's own space, with the hand at rest; the hand itself first. */
    function turns(dirs, { hinge = true, fit = true } = {}) {
        const out = [Q()];
        for (let d = 0; d < 5; d++) { let turn = Q(); const axis = V();
            for (let k = 0; k < 3; k++) { const i = d * 3 + k, want = dirs[i].clone().applyQuaternion(palm), now = rest[i].clone().applyQuaternion(turn);
                if (d === 4 && k === 0) turn = thumbTurn(dirs[12], dirs[13]);
                else if (k === 0 || d === 4 || !hinge) turn.premultiply(Q().setFromUnitVectors(now, want));
                else {
                    axis.copy(lateral).applyQuaternion(turn); axis.addScaledVector(now, -axis.dot(now)).normalize();
                    const flat = want.addScaledVector(axis, -want.dot(axis)), bend = flat.lengthSq() < 1e-9 ? 0 : into * Math.atan2(axis.dot(V().crossVectors(now, flat)), now.dot(flat));
                    turn.premultiply(Q().setFromAxisAngle(axis, into * clamp(bend, HINGE[0] * Math.PI / 180, HINGE[1] * Math.PI / 180)));
                }
                out.push(turn.clone()); } }
        return fit ? apart([out])[0] : out;
    }
    /** Where a digit ends, from the wrist, in the palm's frame and the character's metres. The end bone has no joint after it: it is taken as four fifths of the one before. */
    function tip(dirs, digit) {
        const d = DIGITS.indexOf(digit), t = turns(dirs, { fit: false }), p = at(d * 3 + 1).clone().sub(at(0)), step = (k) => at(d * 3 + k + 1).clone().sub(at(d * 3 + k)).applyQuaternion(t[d * 3 + k]);
        const a = step(1), b = step(2); return p.add(a).add(b).add(rest[d * 3 + 2].clone().applyQuaternion(t[d * 3 + 3]).multiplyScalar(0.8 * b.length())).applyQuaternion(back);
    }
    return { side, joints, turns, tip, solve(dirs, opts) { const t = turns(dirs, opts);   // a joint's own rotation: what the bone before it has already turned by is taken out
        return joints.map((_, i) => above[i + 1].clone().multiply(t[i % 3 ? i : 0].clone().invert()).multiply(t[i + 1]).multiply(refs[i + 1].rotation).normalize()); } };
}

/** MediaPipe's answer sorted into hands: { l, r }, each { dirs, palm, at, index } (the 15 directions, the palm's turn in the picture, the wrist's place in it from 0 to 1, which of the answer's hands it is) or null. Two hands with one label: the surer keeps it. */
export function sortHands(result, width, height) {
    const out = { l: null, r: null };
    const seen = (result?.landmarks ?? []).map((lm, i) => { const p = handPoints(lm, width, height); return { index: i, dirs: boneDirections(p), palm: palmTurn(p), at: p && [p[0].x / width, p[0].y / height], side: result.handedness?.[i]?.[0]?.categoryName === "Left" ? "l" : "r", score: result.handedness?.[i]?.[0]?.score ?? 0 }; });
    for (const h of seen.filter((h) => h.dirs).sort((a, b) => b.score - a.score)) { const s = out[h.side] ? (h.side === "l" ? "r" : "l") : h.side; out[s] ??= { dirs: h.dirs, palm: h.palm, at: h.at, index: h.index }; }
    return out;
}

/**
 * The hands in front of a camera, laid over a character's own. see() takes each answer of the tracker, update() is called every frame.
 * A hand takes over once it has been in view for `settle` seconds, so one wrong answer moves nothing, and is given back when it has been out of
 * view for `hold`. mirror true (the default) is a mirror: your right hand moves the character's left, which is on the same side of the screen.
 * onTake(side, clip) and onLose(side) say when to lay the clip and when to give the hand back. palm(side) is how the character should hold that palm, as a turn in
 * its own space, and place(side) where it should hold that wrist, while it stands facing whoever is looking. from(side) is which of the answer's hands moves it, or null.
 */
export class LiveHands {
    constructor(character, { mirror = true, settle = 0.1, hold = 0.4, onTake = () => {}, onLose = () => {} } = {}) {
        Object.assign(this, { mirror, settle, hold, onTake, onLose });
        this.hands = Object.fromEntries(["l", "r"].map((s) => { const solver = handSolver(character, s), pose = solver.joints.map(() => Q());
            // two equal keys: the layer plays this like any clip, and reads whatever the arrays hold at that moment
            const clip = new THREE.AnimationClip(`live_${s}`, 1, solver.joints.map((j) => new THREE.QuaternionKeyframeTrack(`${j}.quaternion`, [0, 1], [0, 0, 0, 1, 0, 0, 0, 1])));
            return [s, { solver, pose, clip, palm: Q(), place: V(0, 0, 0), spot: armSolver(character, s).place, want: null, turn: null, goal: null, index: null, on: false, seen: 0, unseen: Infinity }]; }));
    }
    /** Is this hand of the character following the camera? */
    has(side) { return this.hands[side].on; }
    /** How that hand's palm is turned, smoothed like the fingers. It stays where it was while a lost hand is given back. */
    palm(side) { return this.hands[side].palm; }
    /** Where its wrist is held, smoothed: a hand that has gone far goes fast, and the camera's shake is a slow drift. */
    place(side) { return this.hands[side].place; }
    from(side) { return this.hands[side].index; }
    /** One answer of the tracker, for a picture of width by height pixels. */
    see(result, width, height) {
        const found = sortHands(result, width, height);
        for (const s of ["l", "r"]) { const from = this.mirror ? (s === "l" ? "r" : "l") : s, h = this.hands[s], got = found[from];
            h.want = got ? h.solver.solve(this.mirror ? otherHand(got.dirs) : got.dirs) : null; h.turn = got ? seenFrom(this.mirror ? mirrorTurn(got.palm) : got.palm) : null;
            h.goal = got ? h.spot(this.mirror ? 1 - got.at[0] : got.at[0], got.at[1], height / width) : null; h.index = got ? got.index : null; }
    }
    update(seconds) {
        for (const s of ["l", "r"]) { const h = this.hands[s];
            if (h.want) { h.seen += seconds; h.unseen = 0; } else { h.unseen += seconds; if (h.unseen > this.hold) h.seen = 0; }
            if (h.want && !h.on && h.seen >= this.settle) { h.on = true; h.want.forEach((q, i) => h.pose[i].copy(q)); h.palm.copy(h.turn); h.place.copy(h.goal); this.#write(h); this.onTake(s, h.clip); }
            else if (h.on && h.unseen > this.hold) { h.on = false; this.onLose(s); }
            else if (h.on && h.want) { h.want.forEach((q, i) => h.pose[i].slerp(q, follow(h.pose[i].angleTo(q), seconds))); h.palm.slerp(h.turn, follow(h.palm.angleTo(h.turn), seconds)); h.place.lerp(h.goal, follow(h.place.distanceTo(h.goal), seconds)); this.#write(h); }
        }
    }
    /** Lets go of both hands at once. */
    clear() { for (const s of ["l", "r"]) { const h = this.hands[s]; Object.assign(h, { want: null, turn: null, goal: null, index: null, seen: 0, unseen: Infinity }); if (h.on) { h.on = false; this.onLose(s); } } }
    #write(h) { h.pose.forEach((q, i) => { const v = h.clip.tracks[i].values; q.toArray(v, 0); q.toArray(v, 4); }); }
}
/** The share of the way to go in one frame, for a turn in radians or a distance in metres: what is far off is fast (the hand moved), what is nearly there is slow (the camera shook). */
export const follow = (angle, seconds) => 1 - Math.exp(-seconds * (5 + 60 * angle));
