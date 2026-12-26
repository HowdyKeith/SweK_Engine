// WebGLEngine/world/townCarBody.mjs -- 2026-12-24 -- THE TOWN'S CAR, DRAWN: Kenney's truck (vendor/kenney-racing, CC0), its wheels turning with the road under it and its brake lights on when
// it is slowing or waiting. Who drives it is brain/townDriver.mjs, on whichever computer that runs.
"use strict";
import * as THREE from "three";
import { SCALE } from "./townStreets.mjs";
import { heightAt } from "./avatarTown.mjs";
import { TRUCK_PARTS } from "./kenneyKit.mjs";

const PAINT = ["yellow", "green", "purple", "red"], LONG = TRUCK_PARTS["wheel-front-left"][2] - TRUCK_PARTS["wheel-back-left"][2], ROUND = TRUCK_PARTS["wheel-front-left"][1] * SCALE;
/** n picks the colour, so that two cars in one town are told apart. */
export async function createCarBody(scene, { n = 0, loader }) {
    const g = await loader.loadAsync(`/vendor/kenney-racing/models/vehicle-truck-${PAINT[n % PAINT.length]}.glb`), pivot = new THREE.Group(), car = g.scene; car.scale.setScalar(SCALE); pivot.add(car); scene.add(pivot); car.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    const wheels = ["wheel-front-left", "wheel-front-right", "wheel-back-left", "wheel-back-right"].map((k) => car.getObjectByName(k)); for (const w of wheels) w.rotation.order = "YXZ"; const lamp = new THREE.MeshBasicMaterial({ color: 0x5a1512 }), lamps = [-0.52, 0.52].map((x) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.05), lamp); m.position.set(x, 0.86, -1.41); car.add(m); return m; });
    let spin = 0, steer = 0, was = null, nod = 0, pace = 0, floor = null; return {
        pivot, wheels, x: 0, z: 0, y: 0, head: 0, want: null, doing: "", tall: 1.55 * SCALE, kind: "car", look() {}, get lit() { return lamp.color.r > 0.6; }, get steer() { return steer; }, get spin() { return spin; },
        step(dt, speed) {
            if (this.want !== null) this.head = this.want; const turned = was === null ? 0 : Math.atan2(Math.sin(this.head - was), Math.cos(this.head - was)); was = this.head; if (dt > 0) { const to = speed > 0.4 ? Math.atan(LONG * SCALE * turned / dt / speed) : 0; steer += (Math.max(-0.55, Math.min(0.55, to)) - steer) * (1 - Math.exp(-7 * dt)); spin = (spin + speed * dt / ROUND) % (2 * Math.PI); nod += (Math.max(-0.05, Math.min(0.05, 0.012 * (pace - speed) / dt)) - nod) * (1 - Math.exp(-6 * dt)); pace += (speed - pace) * (1 - Math.exp(-10 * dt)); }
            wheels.forEach((w, i) => { w.rotation.set(spin, i < 2 ? steer : 0, 0); }); lamp.color.setHex(/slow|wait|honk/.test(this.doing) ? 0xff3b2e : 0x5a1512); const under = heightAt(this.x, this.z); floor = floor === null ? under : floor + (under - floor) * (1 - Math.exp(-14 * dt)); pivot.position.set(this.x, floor, this.z); pivot.rotation.set(nod, this.head, 0, "YXZ");
        },
        leave() { scene.remove(pivot); car.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== lamp) o.material.dispose(); } }); lamp.dispose(); void lamps; },
    };
}
