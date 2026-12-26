// WebGLEngine/world/townFlyBody.mjs -- 2026-12-24 -- THE TOWN'S FLY, DRAWN: render/flyBody.mjs's rules (a fly's joints and poses) as balls, rods and wings, three draws in all.
// The body's frame there is x ahead, y left, z up; here it is z ahead, x left, y up. Who decides what it does is world/townFly.mjs, on whichever computer that runs.
"use strict";
import * as THREE from "three";
import { poseAt, primitivesOf, blend, STATES } from "../render/flyBody.mjs";
import { heightAt } from "./avatarTown.mjs";

export const SIZE = 0.3;   // metres for one of flyBody's units, so that it is about as long as a small dog and can be seen across the street
const MOST = 64, V = (a) => new THREE.Vector3(a[1], a[2], a[0]), UP = new THREE.Vector3(0, 1, 0);
/** How far below its middle the feet of a standing fly are, in flyBody's units. */
export const FEET = -Math.min(...primitivesOf(poseAt("rest", 0)).filter((p) => p.kind === "cap").map((p) => Math.min(p.p0[2], p.p1[2]) - p.r));
export function createFlyBody(scene) {
    const pivot = new THREE.Group(), inner = new THREE.Group(), mk = (geo, more = {}) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xffffff, ...more }), MOST); m.castShadow = !more.transparent; m.frustumCulled = false; m.count = 0; inner.add(m); return m; };
    const ell = mk(new THREE.SphereGeometry(1, 14, 10)), cap = mk(new THREE.CylinderGeometry(1, 1, 1, 8)), plate = mk(new THREE.CircleGeometry(1, 20), { transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false });
    inner.scale.setScalar(SIZE); inner.position.y = FEET * SIZE; pivot.add(inner); scene.add(pivot); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), s = new THREE.Vector3(), d = new THREE.Vector3(); let state = "rest", t = 0, from = null, since = 9, floor = null;
    return {
        pivot, x: 0, z: 0, y: 0, head: 0, want: null, doing: "", tall: 2 * FEET * SIZE + 0.35, kind: "fly", look() {}, get state() { return state; },
        step(dt, speed) {
            const now = this.doing.split("/")[1], next = STATES.includes(now) ? now : "rest"; if (next !== state) { from = this.pose; state = next; t = since = 0; } t += dt * (state === "takeoff" ? 2 : 1); since += dt; if (this.want !== null) this.head = this.want;
            let p = poseAt(state, t, { gait: Math.max(0.6, Math.min(2.5, speed / 0.45)) }); if (from && since < 0.18) p = blend(from, p, since / 0.18); this.pose = p; const at = { ell: 0, cap: 0, plate: 0 }, to = { ell, cap, plate };
            for (const o of primitivesOf(p)) {
                const i = at[o.kind]++, m = to[o.kind]; if (o.kind === "ell") M.makeBasis(V(o.a[1]), V(o.a[2]), V(o.a[0])).setPosition(V(o.c)); else if (o.kind === "plate") M.makeBasis(V(o.u), V(o.v), V(o.n)).setPosition(V(o.c));
                else { const a = V(o.p0), b = V(o.p1), len = d.subVectors(b, a).length(); M.compose(a.add(b).multiplyScalar(0.5), q.setFromUnitVectors(UP, d.normalize()), s.set(o.r, len, o.r)); } m.setMatrixAt(i, M); m.setColorAt(i, c.setRGB(...o.color, THREE.SRGBColorSpace));
            }
            for (const k of Object.keys(to)) { to[k].count = at[k]; to[k].instanceMatrix.needsUpdate = true; if (to[k].instanceColor) to[k].instanceColor.needsUpdate = true; } const under = heightAt(this.x, this.z); floor = floor === null ? under : floor + (under - floor) * (1 - Math.exp(-14 * dt)); pivot.position.set(this.x, floor + (this.y || 0), this.z); pivot.rotation.y = this.head;
        },
        leave() { scene.remove(pivot); for (const m of [ell, cap, plate]) { m.geometry.dispose(); m.material.dispose(); m.dispose(); } },
    };
}
