// WebGLEngine/world/townFishBody.mjs -- 2026-12-24 -- THE FISH OF AVATAR TOWN'S POND, DRAWN: a zebrafish made of rings, with its stripes, its fins and a wave that runs down it to the tail.
// It is 85 cm long so that it can be seen from the bank; the real one is four. Who decides where it swims is world/townFish.mjs, on whichever computer that runs; the wave is only the picture of
// how fast it goes and which way it turns. The body's frame: nose at +z, x its left, y up.
"use strict";
import * as THREE from "three";
import { LONG } from "./townFish.mjs";
import { WATER } from "./townPond.mjs";
import { underwater } from "./townPondScene.mjs";

// along the body, nose to the root of the tail: how far back, half its height, half its width, and how far its middle lies from the straight line, in body lengths
const FORM = [[0, 0.006, 0.006, 0.004], [0.025, 0.026, 0.022, 0.002], [0.08, 0.055, 0.042, 0], [0.16, 0.08, 0.056, -0.004], [0.27, 0.1, 0.062, -0.008], [0.4, 0.106, 0.058, -0.009], [0.53, 0.092, 0.047, -0.004], [0.66, 0.066, 0.032, 0.002], [0.76, 0.045, 0.02, 0.004], [0.83, 0.037, 0.012, 0.004]];
function at(s) { let i = 0; while (i < FORM.length - 2 && FORM[i + 1][0] < s) i++; const a = FORM[Math.max(0, i - 1)], b = FORM[i], c = FORM[i + 1], d = FORM[Math.min(FORM.length - 1, i + 2)], u = (s - b[0]) / (c[0] - b[0]); return [1, 2, 3].map((k) => { const m = (c[k] - a[k]) / (c[0] - a[0]) * (c[0] - b[0]), n = (d[k] - b[k]) / (d[0] - b[0]) * (c[0] - b[0]), t = u * u, w = t * u; return (2 * w - 3 * t + 1) * b[k] + (w - 2 * t + u) * m + (3 * t - 2 * w) * c[k] + (w - t) * n; }); }
/** One fish as a mesh of numbers: skin is 1 on the body, 0.5 on a fin and 0 in the eye, and up runs from -1 at the belly to 1 on the back. */
export function fishShape(rings = 34, round = 18) {
    const P = [], skin = [], up = [], idx = [], put = (x, y, z, s, u) => { P.push(x * LONG, y * LONG, (0.5 - z) * LONG); skin.push(s); up.push(u); return skin.length - 1; };
    for (let i = 0; i <= rings; i++) { const s = 0.83 * (i / rings) ** 1.25, [h, w, y] = at(s); for (let j = 0; j < round; j++) { const a = 2 * Math.PI * j / round, c = Math.cos(a); put(w * Math.sin(a) * (1 - 0.12 * c), y + h * c, s, 1, c); } }
    for (let i = 0; i < rings; i++) for (let j = 0; j < round; j++) { const a = i * round + j, b = i * round + (j + 1) % round, c = a + round, d = b + round; idx.push(a, c, b, b, c, d); }
    // a fin is a flat fan of points from its root; spread leans it out from the body
    const fan = (root, tip, n, out = null) => { const start = skin.length; for (let i = 0; i <= n; i++) for (const e of [root, tip]) { const [z, y] = e(i / n), x = out ? out(i / n, e === tip) : 0; put(x, y, z, 0.5, 0); } for (let i = 0; i < n; i++) { const k = start + 2 * i; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }, mix = (a, b, u) => a + (b - a) * u;
    fan((u) => [0.82, mix(0.038, -0.03, u)], (u) => { const w = 2 * u - 1; return [0.93 + 0.07 * w * w, -0.115 * w]; }, 12);                                                    // the tail, forked
    fan((u) => { const s = mix(0.52, 0.66, u); return [s, at(s)[2] + at(s)[0] * 0.95]; }, (u) => [mix(0.585, 0.71, u), mix(0.185, 0.105, u ** 0.8)], 6);                            // the fin on its back
    fan((u) => { const s = mix(0.53, 0.74, u); return [s, at(s)[2] - at(s)[0] * 0.95]; }, (u) => [mix(0.61, 0.775, u), mix(-0.165, -0.07, u ** 0.8)], 7);                           // and the one under it
    for (const side of [1, -1]) fan((u) => [mix(0.215, 0.235, u), mix(-0.03, -0.055, u)], (u) => [mix(0.315, 0.335, u), mix(-0.035, -0.098, u)], 4, (u, tip) => side * (tip ? 0.125 - 0.02 * u : 0.05));   // two at its sides
    for (const side of [1, -1]) { const [, w] = at(0.085), mid = skin.length, R = 0.019; put(side * (w + 0.004), 0.013, 0.085, 0, 0); for (let k = 1; k <= 2; k++) for (let j = 0; j < 10; j++) { const a = 2 * Math.PI * j / 10, q = R * k / 2; put(side * (w + 0.003 - 0.004 * k), 0.013 + q * Math.cos(a), 0.085 + q * Math.sin(a), k === 1 ? 0 : 0.2, 0); } for (let j = 0; j < 10; j++) { const a = mid + 1 + j, b = mid + 1 + (j + 1) % 10; idx.push(mid, a, b, a, a + 10, b, b, a + 10, b + 10); } }
    return { position: Float32Array.from(P), skin: Float32Array.from(skin), up: Float32Array.from(up), index: idx };
}
// so that two fish in one pond are told apart: the wild kind, and the colours pet shops have
const COATS = [[0xe9dcae, 0x2a3f86], [0xf6a07a, 0x8c2f3a], [0xa9e3b4, 0x1f6b57], [0xe3b9ee, 0x5a3390]];
/** n picks the colours; pond is createPond()'s, for the rings it leaves on the water. */
export function createFishBody(scene, { n = 0, pond = null } = {}) {
    const f = fishShape(), g = new THREE.BufferGeometry(), [flank, stripe] = COATS[n % COATS.length], U = { uPhase: { value: 0 }, uBeat: { value: 0 }, uBend: { value: 0 }, uFlank: { value: new THREE.Color(flank) }, uStripe: { value: new THREE.Color(stripe) } }; g.setAttribute("position", new THREE.BufferAttribute(f.position, 3)); g.setAttribute("skin", new THREE.BufferAttribute(f.skin, 1)); g.setAttribute("up", new THREE.BufferAttribute(f.up, 1)); g.setIndex(f.index); g.computeVertexNormals();
    const mat = underwater(new THREE.MeshPhongMaterial({ color: 0xffffff, side: THREE.DoubleSide, shininess: 60, specular: 0x445566 }), function fish(s) {
        Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float skin, up; varying float vSkin, vUp, vBack; uniform float uPhase, uBeat, uBend;")
            .replace("#include <begin_vertex>", `#include <begin_vertex>\nvSkin = skin; vUp = up; vBack = 0.5 - position.z / ${LONG.toFixed(3)}; { float s = vBack, a = 0.012 + 0.105 * s * s; transformed.x += ${LONG.toFixed(3)} * (uBeat * a * sin(6.0 * s - uPhase) + uBend * (s - 0.35) * (s - 0.35)); }`);
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vSkin, vUp, vBack; uniform vec3 uFlank, uStripe;").replace("#include <color_fragment>", `#include <color_fragment>
{ float band = smoothstep(0.1, 0.55, sin(vUp * 11.5 + 1.2)) * smoothstep(0.16, 0.24, vBack) * smoothstep(-0.75, -0.6, vUp) * smoothstep(0.86, 0.74, vUp); vec3 body = mix(uFlank, vec3(0.95, 0.94, 0.90), smoothstep(-0.55, -0.95, vUp)); body = mix(body, uFlank * vec3(0.42, 0.42, 0.36), smoothstep(0.55, 0.98, vUp)); body = mix(body, uStripe, 0.92 * band);
  vec3 fin = mix(uFlank, uStripe, 0.35 + 0.35 * sin(vBack * 150.0)) * 0.95; diffuseColor.rgb = vSkin > 0.75 ? body : vSkin > 0.35 ? fin : vSkin > 0.1 ? vec3(0.92, 0.86, 0.55) : vec3(0.012); }`);
    }); const mesh = new THREE.Mesh(g, mat), pivot = new THREE.Group(); mesh.frustumCulled = false; pivot.add(mesh); scene.add(pivot); let was = null, bend = 0, beat = 0, state = "", next = 0, tilt = 0, high = null;
    return {
        pivot, U, x: 0, z: 0, y: 0, head: 0, want: null, doing: "", tall: 0.25, kind: "fish", look() {},
        step(dt, speed) {
            if (this.want !== null) this.head = this.want; const turned = was === null || !(dt > 0) ? 0 : Math.atan2(Math.sin(this.head - was), Math.cos(this.head - was)) / dt; was = this.head; const now = this.doing.split("/")[1] || "swim", hard = now === "dart" ? 1 : Math.min(1, 0.18 + speed / 0.8 + 0.12 * Math.abs(turned)); beat += (hard - beat) * (1 - Math.exp(-6 * dt)); bend += (Math.max(-1.3, Math.min(1.3, 0.24 * turned)) - bend) * (1 - Math.exp(-9 * dt));
            U.uPhase.value = (U.uPhase.value + dt * 2 * Math.PI * (0.9 + 4.2 * beat)) % (2 * Math.PI * 64); U.uBeat.value = 0.25 + 0.9 * beat; U.uBend.value = bend; const climb = high === null || !(dt > 0) ? 0 : (this.y - high) / dt; high = this.y; tilt += (Math.max(-0.5, Math.min(0.5, 1.2 * Math.atan2(climb, Math.max(0.25, speed)))) - tilt) * (1 - Math.exp(-4 * dt));
            if (pond) { const deep = WATER - this.y; if (now === "dart" && state !== "dart") pond.ring(this.x, this.z, 1); else if (deep < 0.3 && speed > 0.05 && (next -= dt) < 0) { pond.ring(this.x, this.z, 0.4); next = 1.1 + 1.6 * Math.random(); } } state = now; pivot.position.set(this.x, this.y, this.z); pivot.rotation.set(-tilt, this.head, 0, "YXZ");   // its height is told as it is, not over the ground
        },
        leave() { scene.remove(pivot); g.dispose(); mat.dispose(); },
    };
}
