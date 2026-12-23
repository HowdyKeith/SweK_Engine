// WebGLEngine/render/armPose.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A HAND HELD UP AND TURNED: the three arm joints that put a character's palm somewhere, facing some way. render/handPose.mjs uses it for the wrist
// a camera sees, render/fingerspell.mjs for the way each letter is held. The gate is tools/ship/handPose-selfcheck.mjs.
//
// A WRIST CANNOT BE COPIED WITHOUT ITS FOREARM. A camera says which way a palm faces, not where the elbow is, and a hand that is upright on an arm
// hanging down would be bent back on itself. So the arm is raised first and the hand turned on it: armSolver() places the wrist, picks the elbow, and
// shares the palm's turn between the forearm, which rolls, and the wrist, which bends.
//
// WHAT AN ARM CAN DO is LIMITS, in round numbers for an adult. The elbow goes where the wrist is least strained, near the arm's own side, and a palm
// that still cannot be reached is turned as far that way as the joints go: `off` says how far short it fell.
import * as THREE from "../vendor/three/three.module.js";
import { matrices } from "../vendor/handcraft/retarget/adapter.js";
import { twoBoneAngles } from "../anim/ik.mjs";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), RAD = Math.PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** Degrees: the forearm rolled from thumb-up, palm down (+) or up (-); the hand bent toward its palm and back; the hand tipped toward the thumb and the little finger; the elbow swung out from hanging below. */
export const LIMITS = Object.freeze({ roll: Object.freeze([-85, 85]), bend: Object.freeze([-70, 80]), tip: Object.freeze([-35, 25]), swing: Object.freeze([-30, 110]) });
export const ARM = Object.freeze(["upperarm", "lowerarm", "hand"]);
/** The body the forearm keeps out of, front to back and side to side, in half the distance between the shoulders, a forearm's thickness included. */
export const BODY = Object.freeze({ deep: 0.85, wide: 0.92 });
/**
 * WHERE A HAND IN A PICTURE IS IN FRONT OF THE CHARACTER, in arm's reaches: the picture is `wide` across and its middle a little above the shoulders, so an arm covers its own half and the hand that is
 * beside you in the picture is beside the character. The picture does not say how far off a hand is, so that is chosen: `near` in front of the shoulder when the hand is `side` out to its own side, coming
 * forward to `far` in front of the chest. It goes `across` past the middle and no further, and stops there: beyond that the forearm would lie in the chest.
 */
export const PICTURE = Object.freeze({ wide: 2.1, up: 0.04, side: 0.55, near: 0.42, far: 0.62, across: 0.22, low: 0.85, high: 0.85 });

/** A palm's frame: x toward the fingertips, y toward the index finger's side, z = x cross y (a right palm faces -z, a left palm +z). null when the two directions are one. */
export function palmFrame(fingers, side) {
    const x = fingers.clone(), z = V().crossVectors(x, side); if (x.lengthSq() < 1e-12 || z.lengthSq() < 1e-6 * x.lengthSq() * side.lengthSq() || !z.lengthSq()) return null;
    x.normalize(); z.normalize(); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, V().crossVectors(z, x), z));
}
/** The same for the way a palm faces: fingers toward the tips, faces out of the palm. */
export const palmFacing = (hand, fingers, faces) => palmFrame(fingers, hand === "l" ? V().crossVectors(faces, fingers) : V().crossVectors(fingers, faces));
/** A palm as someone facing the character sees it (x to their right, y down, z away from them) as a turn in the character's own space (it faces +x, up is +y). */
export const seenFrom = (q) => VIEW.clone().multiply(q);
const VIEW = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, -1), V(0, -1, 0), V(-1, 0, 0)));

/** For one arm of a character (an unpacked GLB). Its rest pose must hold the arm out straight, palm down, as this rig's does. */
export function armSolver(character, side) {
    const chain = matrices(character), find = (n) => { const c = chain.find((c) => c?.name === `${n}_${side}`); if (!c) throw new Error(`armPose: no joint ${n}_${side}`); return c; };
    const [up, fore, hand] = ARM.map(find), at = (n) => find(n).position, out = side === "l" ? -1 : 1;   // the character's right is +z
    const upper = at("lowerarm").distanceTo(at("upperarm")), lower = at("hand").distanceTo(at("lowerarm")), reach = upper + lower, above = Q().copy(chain[up.parent].rotation), shoulder = at("upperarm").clone(), half = Math.abs(shoulder.z);
    const palm = palmFrame(at("middle_01").clone().lerp(at("ring_01"), 0.5).sub(at("hand")), at("index_01").clone().sub(at("pinky_01")));
    const along = V(0, 0, out), hinge = V(0, out, 0);   // at rest: down the arm, and the axis the elbow closes about, which brings the forearm to the front
    const frame = (x, y) => Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, V().crossVectors(x, y))), rest = frame(along, hinge).invert();
    const palmRest = rest.clone().multiply(palm);   // the palm in the forearm's frame: x down the arm, y the elbow's axis
    /** One choice of elbow: the arm's turns, and how hard they are on it. lead is the shoulder's own turn, from rest. */
    function pose(from, wrist, want, swing) {
        const line = wrist.clone().sub(from), far = clamp(line.length(), Math.abs(upper - lower) + 0.02, upper + lower - 0.002), dir = line.lengthSq() > 1e-9 ? line.normalize() : V(1, 0, 0);
        const { root } = twoBoneAngles(upper, lower, far), down = V(0, -1, 0).addScaledVector(dir, dir.y); if (down.lengthSq() < 1e-6) down.set(-1, 0, 0).addScaledVector(dir, dir.x);
        down.normalize().applyAxisAngle(dir, -out * swing * RAD);
        const u = dir.clone().multiplyScalar(Math.cos(root)).addScaledVector(down, Math.sin(root)), elbow = from.clone().addScaledVector(u, upper), end = from.clone().addScaledVector(dir, far), f = end.clone().sub(elbow).normalize();
        const axis = V().crossVectors(u, f).normalize();
        const U = frame(u, axis).multiply(rest), F0 = frame(f, axis);
        // the hand against the forearm: a roll about the forearm, then a bend at the wrist
        const rel = F0.clone().invert().multiply(want).multiply(palmRest.clone().invert()), x = V(1, 0, 0).applyQuaternion(rel), swingQ = Q().setFromUnitVectors(V(1, 0, 0), x), twist = swingQ.clone().invert().multiply(rel);
        let roll = 2 * Math.atan2(twist.x, twist.w) / RAD; roll -= 360 * Math.round(roll / 360);
        const r = clamp(-out * roll, ...LIMITS.roll), R = Q().setFromAxisAngle(V(1, 0, 0), -out * r * RAD);   // the rest pose, arm out and palm down, is thumb-up once the arm hangs and the elbow bends
        // what is left, in the palm's own frame: bent toward the palm or back, tipped toward the thumb or the little finger
        const left = R.clone().invert().multiply(rel), hx = V(1, 0, 0).applyQuaternion(palmRest.clone().invert().multiply(left).multiply(palmRest)), bend = Math.atan2(-out * hx.z, hx.x) / RAD, tip = Math.asin(clamp(hx.y, -1, 1)) / RAD;
        const b = clamp(bend, ...LIMITS.bend), t = clamp(tip, ...LIMITS.tip), hc = V(Math.cos(t * RAD) * Math.cos(b * RAD), Math.sin(t * RAD), -out * Math.cos(t * RAD) * Math.sin(b * RAD));
        const F = F0.clone().multiply(R), H = F.clone().multiply(palmRest).multiply(Q().setFromUnitVectors(V(1, 0, 0), hc)), off = H.angleTo(want) / RAD;
        // how far the forearm is into the body, which is taken as an upright column between the shoulders: nothing while it is clear
        let into = 0; for (const share of [0, 0.35, 0.7, 1]) { const p = elbow.clone().lerp(end, share).sub(from); if (p.y < 0.03) into = Math.max(into, 1 - Math.hypot(p.x / (BODY.deep * half), (p.z + out * half) / (BODY.wide * half))); }
        const strain = (r / 85) ** 2 + (b / 70) ** 2 + (t / 25) ** 2 + ((swing - 15) / 70) ** 2 + (off / 12) ** 2 + (into / 0.1) ** 2;
        return { U, F: F.multiply(rest), H: H.multiply(palm.clone().invert()), elbow, wrist: end, roll: r, bend: b, tip: t, swing, off, strain };
    }
    /**
     * The three joints' own rotations that put the wrist at `wrist` with the palm turned to `want`, both in the character's space.
     * shoulderAt and lead: where the shoulder is and how its parent joint is turned right now, when a body clip has moved them. swing: the elbow, when it is already chosen.
     */
    function solve(wrist, want, { shoulderAt = shoulder, lead = above, swing = null } = {}) {
        let best = swing === null ? null : pose(shoulderAt, wrist, want, swing); const [lo, hi] = LIMITS.swing;
        if (swing === null) for (let s = lo; s <= hi; s += 10) { const p = pose(shoulderAt, wrist, want, s); if (!best || p.strain < best.strain) best = p; }
        if (swing === null) for (let step = 5; step > 0.3; step /= 2) for (const s of [best.swing - step, best.swing + step]) if (s >= lo && s <= hi) { const p = pose(shoulderAt, wrist, want, s); if (p.strain < best.strain) best = p; }
        const world = [best.U.multiply(up.rotation), best.F.multiply(fore.rotation), best.H.multiply(hand.rotation)], over = [lead, world[0], world[1]];
        return { ...best, joints: world.map((w, i) => over[i].clone().invert().multiply(w).normalize()) };
    }
    /** The wrist's place for a hand at u (0 to 1 to the viewer's right) and v (0 to 1 down) in a picture `shape` times as high as wide. Outside the picture counts as its edge. */
    function place(u, v, shape) {
        const own = clamp((0.5 - u) * out * PICTURE.wide, -PICTURE.across, PICTURE.wide / 2), y = clamp(PICTURE.up + (0.5 - clamp(v, 0, 1)) * PICTURE.wide * shape, -PICTURE.low, PICTURE.high);
        return V(shoulder.x + reach * (PICTURE.near + (PICTURE.far - PICTURE.near) * clamp(1 - own / PICTURE.side, 0, 1)), shoulder.y + reach * y, out * own * reach);
    }
    return { side, place, names: ARM.map((n) => `${n}_${side}`), parent: chain[up.parent].name, shoulder, reach, palm, solve };
}

/**
 * An arm of a character in the scene, held up over whatever its body clip does. Call before() ahead of the mixer and after() behind it, every frame:
 * after() turns the three joints toward the pose by `weight` (0 the clip's own arm, 1 the pose), and before() puts the clip's own back, because
 * three.js writes a joint only when the clip's value changes and would otherwise blend with what was written here last time. The elbow follows its best
 * place over a few frames instead of jumping there; seconds is the time since the last call.
 */
export class RaisedArm {
    constructor(root, solver) { Object.assign(this, { root, solver, weight: 0, last: null, swing: null }); this.nodes = solver.names.map((n) => root.getObjectByName(n)); this.above = root.getObjectByName(solver.parent); this.own = null; }
    before() { if (this.own) this.nodes.forEach((n, i) => n.quaternion.copy(this.own[i])); this.own = null; }
    after(wrist, want, seconds = Infinity) {
        if (!(this.weight > 0)) { this.last = this.swing = null; return null; }
        this.above.updateWorldMatrix(true, false); const inv = this.root.matrixWorld.clone().invert(), m = inv.multiply(this.above.matrixWorld), lead = Q().setFromRotationMatrix(m), at = this.nodes[0].position.clone().applyMatrix4(m);
        const now = { shoulderAt: at, lead }, best = this.solver.solve(wrist, want, now); this.swing = this.swing === null ? best.swing : this.swing + (best.swing - this.swing) * (1 - Math.exp(-6 * seconds));
        this.last = this.solver.solve(wrist, want, { ...now, swing: this.swing }); this.own = this.nodes.map((n) => n.quaternion.clone());
        this.nodes.forEach((n, i) => n.quaternion.slerp(this.last.joints[i], this.weight)); return this.last;
    }
}
