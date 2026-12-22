// WebGLEngine/render/fingerLayer.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A FINGER CLIP LAID OVER A BODY CLIP. The character (vendor/emotes, kevintngo/emotes, MIT) plays one of its 36 body clips; one of
// handcraft's 64 hand motions (vendor/handcraft, kevintngo/handcraft, MIT) takes over the 15 finger joints of either hand, and no other
// joint. The page is finger-layer.html; the gate is tools/ship/fingerLayer-selfcheck.mjs.
//
// THE NAMES MATCH AND THE HANDS DO NOT. Both rigs call their joints hand_l, index_01_l ... thumb_03_r, so a handcraft clip binds to the
// character by name with nothing to map. But handcraft's hand holds the fingers along its +X with the index side up +Y, and the character's
// holds the index side along +Z: the same local rotation that curls a finger on one bends it sideways on the other. byNameClip() is that
// wrong answer, kept because the gate measures it and the page can show it. layerSource() is the right one: handcraft's own
// retarget/adapter.js, which reads both rest poses, turns each rotation into the character's palm frame, and moves fingers apart where the
// character's thicker ones would pass through each other.
//
// THE LAYER IS A MASK, NOT A BLEND OVER EVERYTHING. three.js averages two actions that drive the same joint, so a finger clip played on top
// of a body clip that also has finger tracks (all 36 do) gives half of each. splitBody() takes the body clip's own finger rotations out into
// one clip a hand, and FingerLayer stacks the layers over it so the weights on a hand always add to 1: a layer at 1 alone drives the fingers,
// with none the body clip's own fingers are back, and on the way between the two, or from one layer to the next, they cross-fade. The wrist is
// never touched: handcraft's separate wrist clips are not used here.
import * as THREE from "../vendor/three/three.module.js";
import { adapter } from "../vendor/handcraft/retarget/adapter.js";
import { motions, unpack } from "../vendor/handcraft/retarget/glb.js";

export { unpack };
export const SIDES = Object.freeze(["l", "r"]), DIGITS = Object.freeze(["index", "middle", "ring", "pinky", "thumb"]);
const JOINTS = Object.freeze(Object.fromEntries(SIDES.map((s) => [s, Object.freeze(DIGITS.flatMap((d) => [1, 2, 3].map((n) => `${d}_0${n}_${s}`)))])));
/** The 15 finger joints of a hand, "l" or "r", in handcraft's order. */
export function fingerJoints(side) { if (!JOINTS[side]) throw new Error(`fingerLayer: a hand is l or r, got ${side}`); return JOINTS[side]; }

const clipOf = (name, keys, nameOf) => new THREE.AnimationClip(name, -1, keys.map((k) => new THREE.QuaternionKeyframeTrack(`${nameOf(k.node)}.quaternion`, k.times, k.values)));

/**
 * One hand's clips, fitted to a character. hands and character are unpacked GLBs (unpack(bytes)); side is "l" or "r".
 * clip("Point") is a THREE.AnimationClip of 15 quaternion tracks, made the first time it is asked for and kept.
 */
export function layerSource(hands, character, side, { fit = true } = {}) {
    fingerJoints(side);
    const a = adapter(hands, character, side, { fit }), nameOf = (n) => character.doc.nodes[n].name, made = new Map();
    return { side, joints: fingerJoints(side).map((j) => a.names[j]), clip(id) {
        if (!made.has(id)) made.set(id, clipOf(`${id}_${side}`, a.track(`${id}_${side}`).keys, nameOf));
        return made.get(id);
    } };
}

/** handcraft's rotations put on the character's joints of the same name with nothing turned: binds, and bends the fingers the wrong way. */
export function byNameClip(hands, id, side) {
    const m = motions(hands).get(`${id}_${side}`);
    if (!m) throw new Error(`fingerLayer: handcraft has no clip ${id}_${side}`);
    return clipOf(`${id}_${side}`, m.keys, (n) => hands.doc.nodes[n].name);
}

/** A body clip in three: everything but the finger rotations, and the finger rotations of each hand. */
export function splitBody(clip) {
    const of = Object.fromEntries(SIDES.map((s) => [s, new Set(fingerJoints(s).map((j) => `${j}.quaternion`))]));
    const part = (name, keep) => new THREE.AnimationClip(name, clip.duration, clip.tracks.filter(keep));
    return { body: part(`${clip.name}:body`, (t) => !of.l.has(t.name) && !of.r.has(t.name)), l: part(`${clip.name}:l`, (t) => of.l.has(t.name)), r: part(`${clip.name}:r`, (t) => of.r.has(t.name)) };
}

/** The share each layer of a hand gets, bottom to top, and what is left for the body clip's own fingers: a layer covers what is under it by its weight. They add to 1. */
export function shares(weights) { let left = 1; const of = weights.map(() => 0); for (let i = weights.length - 1; i >= 0; i--) { of[i] = left * weights[i]; left *= 1 - weights[i]; } return { of, own: left }; }

/** A character playing a body clip, with finger layers on either hand. root is the character's scene graph; advance it with update(seconds). */
export class FingerLayer {
    constructor(root) { this.root = root; this.mixer = new THREE.AnimationMixer(root); this.base = null; this.stack = { l: [], r: [] }; }
    /** Plays a body clip from its start, looping. The hands' layers carry on over it. */
    playBody(clip) {
        if (this.base) for (const k of ["body", ...SIDES]) this.#drop(this.base[k]);
        const parts = splitBody(clip);
        this.base = Object.fromEntries(["body", ...SIDES].map((k) => [k, this.mixer.clipAction(parts[k]).play()]));
        this.#weigh(); return this;
    }
    /** Lays a finger clip over a hand, from the clip's start; fade is the seconds from what the hand was doing to the clip alone. */
    lay(side, clip, { fade = 0.2, loop = true } = {}) {
        fingerJoints(side); const st = this.stack[side], again = st.findIndex((h) => h.action.getClip() === clip);
        if (again >= 0) this.#drop(st.splice(again, 1)[0].action);   // three.js keeps one action a clip: the same clip laid again starts over
        const action = this.mixer.clipAction(clip); action.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1); action.clampWhenFinished = true; action.play();
        st.push({ action, weight: fade > 0 ? 0 : 1, want: 1, rate: fade > 0 ? 1 / fade : 0 });
        this.#settle(side); this.#weigh(); return this;
    }
    /** Gives a hand back to the body clip over fade seconds. */
    lift(side, { fade = 0.2 } = {}) {
        fingerJoints(side); for (const h of this.stack[side]) { h.want = 0; h.rate = fade > 0 ? 1 / fade : 0; if (!(fade > 0)) h.weight = 0; }
        this.#settle(side); this.#weigh(); return this;
    }
    /** How much of a hand its layers have, 0 to 1. */
    cover(side) { fingerJoints(side); return 1 - shares(this.stack[side].map((h) => h.weight)).own; }
    update(seconds) {
        for (const s of SIDES) { for (const h of this.stack[s]) { const d = h.rate * seconds; h.weight = h.want > h.weight ? Math.min(h.want, h.weight + d) : Math.max(h.want, h.weight - d); } this.#settle(s); }
        this.#weigh(); this.mixer.update(seconds); return this;
    }
    dispose() { this.mixer.stopAllAction(); this.mixer.uncacheRoot(this.root); this.base = null; this.stack = { l: [], r: [] }; }
    /** Drops what no longer shows: a layer faded out, and everything under a layer that has the whole hand. */
    #settle(side) {
        const st = this.stack[side], top = st.findLastIndex((h) => h.weight === 1), keep = st.filter((h, i) => i >= top && !(h.weight === 0 && h.want === 0));
        for (const h of st) if (!keep.includes(h)) this.#drop(h.action);
        this.stack[side] = keep;
    }
    #weigh() { for (const s of SIDES) { const w = shares(this.stack[s].map((h) => h.weight)); this.stack[s].forEach((h, i) => h.action.setEffectiveWeight(w.of[i])); if (this.base) this.base[s].setEffectiveWeight(w.own); } }
    #drop(action) { action.stop(); this.mixer.uncacheAction(action.getClip(), this.root); }
}

/**
 * Which way each finger bone points, in its own palm's frame: 15 unit vectors [toward the fingertips, toward the index side, out of the
 * palm's plane], from joint positions (at(name) -> THREE.Vector3). A fingertip bone has no next joint, so it takes its bone's own +X, which
 * is along the bone in both rigs. Two rigs in the same hand shape give the same 15 vectors, whatever their bones' own axes are.
 */
export function palmShape(side, at, turn) {
    const n = (j) => `${j}_${side}`, sub = (a, b) => at(n(a)).clone().sub(at(n(b)));
    const x = at(n("middle_01")).clone().lerp(at(n("ring_01")), 0.5).sub(at(n("hand"))).normalize(), z = new THREE.Vector3().crossVectors(x, sub("index_01", "pinky_01")).normalize(), y = new THREE.Vector3().crossVectors(z, x);
    return DIGITS.flatMap((d) => [1, 2, 3].map((k) => { const v = k < 3 ? sub(`${d}_0${k + 1}`, `${d}_0${k}`).normalize() : new THREE.Vector3(1, 0, 0).applyQuaternion(turn(n(`${d}_03`))).normalize(); return new THREE.Vector3(v.dot(x), v.dot(y), v.dot(z)); }));
}
