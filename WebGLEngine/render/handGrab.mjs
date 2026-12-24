// WebGLEngine/render/handGrab.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THINGS A CHARACTER'S HAND PICKS UP WHEN YOU PINCH. face/MediaPipeHandTracker.js says for each hand whether thumb and index finger are together (its pinch metric) or the hand a fist; render/handPose.mjs puts your hand on
// the character; this takes hold of the thing under the character's fingertips and carries it until you let go. The page is finger-layer.html ("Things to pick up"); the gate is
// tools/ship/handGrab-selfcheck.mjs.
//
// WHAT IS UNDER THE HAND IS ASKED ALONG THE LINE OF SIGHT. A camera does not say how far off a hand is, and the character's hand is held at a distance chosen for it, so a thing cannot be asked to be at the
// hand: it is asked to be behind it or in front of it as you see them, within `reach` of the line from your eye through the fingertips and within `deep` of them along it. When taken it comes to the hand.
//
// THINGS HANG IN THE AIR WHERE THEY ARE LEFT. There is no weight and no table: a hand held up to a camera could not reach down to one.
import * as THREE from "../vendor/three/three.module.js";

/** Metres from the line of sight, beyond the thing's own size, and along it; seconds a pinch may slip open before the thing is let go, and that a thing takes to come to the hand. */
export const GRAB = Object.freeze({ reach: 0.03, deep: 0.35, slip: 0.12, come: 0.12 });
const V = () => new THREE.Vector3();

export class HandGrab {
    /** things: { name, size, object } with object a THREE.Object3D in the character's space and size its radius. onTake(side, thing), onDrop(side, thing). */
    constructor(things, { onTake = () => {}, onDrop = () => {} } = {}) { Object.assign(this, { things, onTake, onDrop }); this.home = things.map((t) => [t.object.position.clone(), t.object.quaternion.clone()]); this.hands = Object.fromEntries(["l", "r"].map((s) => [s, { thing: null, over: null, pinched: false, open: Infinity, offset: V(), turn: new THREE.Quaternion() }])); }
    /** What the fingertips at `at` cover, seen from `eye`: the thing nearest the line of sight, or null. One that the other hand holds can be taken from it. */
    under(at, eye) {
        const ray = new THREE.Ray(eye.clone(), at.clone().sub(eye).normalize()), far = at.distanceTo(eye); let best = null, near = Infinity, p = V();
        for (const t of this.things) { t.object.getWorldPosition(p); if (Math.abs(p.clone().sub(eye).dot(ray.direction) - far) > GRAB.deep) continue; const off = ray.distanceToPoint(p) - t.size; if (off < GRAB.reach && off < near) { near = off; best = t; } }
        return best;
    }
    /**
     * One frame of one hand. now is { at, turn, pinch }: between its fingertips, how the palm is turned, and whether you are pinching or have made a fist; or null when the hand is not in sight.
     * A pinch takes hold as it closes, so a hand that is already pinched sweeps past things without gathering them.
     */
    update(side, now, eye, seconds) {
        const h = this.hands[side]; if (!now) { this.drop(side); Object.assign(h, { over: null, pinched: false, open: Infinity }); return null; }
        h.open = now.pinch ? 0 : h.open + seconds; const closed = h.open <= GRAB.slip && (now.pinch || h.pinched), closing = closed && !h.pinched; h.pinched = closed;
        if (h.thing && !closed) this.drop(side);
        h.over = h.thing ?? this.under(now.at, eye);
        const from = () => { const o = h.thing.object, back = now.turn.clone().invert(); h.offset.copy(o.position).sub(now.at).applyQuaternion(back); h.turn.copy(back).multiply(o.quaternion); };
        if (closing && h.over && !h.thing) { const t = h.over; for (const s of ["l", "r"]) if (this.hands[s].thing === t) this.drop(s); h.thing = t; from(); this.onTake(side, t); }
        if (h.thing && !now.pinch) from();   // the fingers are opening: it stays where it is, and comes to the hand again if that was a slip
        else if (h.thing) { h.offset.multiplyScalar(Math.exp(-seconds / (GRAB.come / 3))); h.thing.object.position.copy(h.offset).applyQuaternion(now.turn).add(now.at); h.thing.object.quaternion.copy(now.turn).multiply(h.turn); }
        return h.thing;
    }
    holding(side) { return this.hands[side].thing; }
    drop(side) { const h = this.hands[side], t = h.thing; if (!t) return; h.thing = null; this.onDrop(side, t); }
    /** Lets go of everything and puts it back where it began. */
    reset() { for (const s of ["l", "r"]) this.update(s, null); this.things.forEach((t, i) => { t.object.position.copy(this.home[i][0]); t.object.quaternion.copy(this.home[i][1]); }); }
}

/** Four plain things in front of a character, where its hands go: a ball, a cube, a ring and a cone, each { name, size, object }. */
export function fourThings() {
    const make = (name, geometry, color, size, at) => { const object = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.45, emissive: color, emissiveIntensity: 0.12 })); object.position.set(...at); object.name = `thing_${name}`; return { name, size, object }; };
    return [make("ball", new THREE.SphereGeometry(0.036, 32, 20), 0xff7a59, 0.036, [0.25, 1.52, 0.3]), make("cube", new THREE.BoxGeometry(0.058, 0.058, 0.058), 0x59b7ff, 0.04, [0.25, 1.3, 0.37]),
        make("ring", new THREE.TorusGeometry(0.036, 0.011, 16, 40).rotateY(Math.PI / 2), 0xffd24a, 0.045, [0.25, 1.52, -0.3]), make("cone", new THREE.ConeGeometry(0.034, 0.075, 32), 0x7fe0a4, 0.04, [0.25, 1.3, -0.37])];
}
