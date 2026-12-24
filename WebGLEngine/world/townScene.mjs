// WebGLEngine/world/townScene.mjs -- 2026-12-24 -- THE SEA, THE BOAT, THE DOORS AND THE WEATHER OF avatar-town.html, DRAWN.
// world/townPlaces.mjs says where things are and how a boat sits; world/townWeather.mjs says what a storm does. Everything here is made from plain shapes, so there is no model to load.
"use strict";
import * as THREE from "three";
import { buildWater, refillWater } from "./oceanWater.mjs";
import { DOORS, PIER, SHORE, SEA_LEVEL, FAR, createSea } from "./townPlaces.mjs";
import { KINDS, blend, gust, growBolt, placeBolt, flash, thunder } from "./townWeather.mjs";

const box = (w, h, d, color, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
function sign(text, color) { const c = document.createElement("canvas"); c.width = 512; c.height = 96; const g = c.getContext("2d"); g.fillStyle = "#" + new THREE.Color(color).getHexString(); g.fillRect(0, 0, 512, 96); g.fillStyle = "#fff"; g.font = "700 52px system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 256, 52, 480); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.Mesh(new THREE.PlaneGeometry(3, 0.56), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); }

export function createPlaces(scene, ground = 0.4) {
    // the land stops at a beach, and the sea floor goes on under it
    const land = new THREE.Mesh(new THREE.PlaneGeometry(2 * FAR + 200, 260), new THREE.MeshLambertMaterial({ color: 0x86b36a })); land.rotation.x = -Math.PI / 2; land.position.set(0, -0.05, SHORE - 6 - 130); land.receiveShadow = true; scene.add(land);
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(2 * FAR + 200, 26), new THREE.MeshLambertMaterial({ color: 0xe0cfa0 })); sand.rotation.x = -Math.PI / 2 + Math.atan(3.4 / 26); sand.position.set(0, -0.05 - 1.7, SHORE - 6 + 13); scene.add(sand);
    const pier = new THREE.Group(); for (let z = PIER.from + 2; z < PIER.to; z += 0.62) pier.add(box(PIER.half * 2, 0.1, 0.54, (Math.round(z * 7) % 3) ? 0x9a7650 : 0x8a6844, 0, ground - 0.05, z)); for (let z = PIER.from + 4; z <= PIER.to; z += 4) for (const s of [-1, 1]) pier.add(box(0.24, 4.2, 0.24, 0x6d5238, s * PIER.half, ground - 1.4, z)); scene.add(pier);
    // the water: near the boat a fine grid of the very waves she floats on, and past it a flat sheet that the fog takes
    const sea = createSea(), half = 70, n = 72, water = buildWater(sea.surface, { half, n, cx: 0, cz: 0 }), geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(water.positions, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(water.normals, 3)); geo.setAttribute("foam", new THREE.BufferAttribute(water.foam, 1)); geo.setIndex(new THREE.BufferAttribute(water.indices, 1));
    const wet = new THREE.MeshPhongMaterial({ color: 0x2b7f9e, specular: 0x9fc6d6, shininess: 70, transparent: true, opacity: 0.93 }); wet.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float foam; varying float vFoam;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvFoam = foam;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vFoam;").replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.97, 1.0), smoothstep(0.45, 0.95, vFoam));"); };
    const mesh = new THREE.Mesh(geo, wet); mesh.frustumCulled = false; mesh.position.y = SEA_LEVEL; scene.add(mesh); const far = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshPhongMaterial({ color: 0x2b7f9e, specular: 0x55727c, shininess: 40 })); far.rotation.x = -Math.PI / 2; far.position.set(0, SEA_LEVEL - 1.1, SHORE + 450); scene.add(far);
    // the boat, 4.4 m, bow to +z
    const boat = new THREE.Group(), hull = new THREE.Shape(); hull.moveTo(-0.55, -2.1); hull.lineTo(0.55, -2.1); hull.quadraticCurveTo(0.95, 0, 0.72, 0.9); hull.quadraticCurveTo(0.4, 1.9, 0, 2.3); hull.quadraticCurveTo(-0.4, 1.9, -0.72, 0.9); hull.quadraticCurveTo(-0.95, 0, -0.55, -2.1);
    const skin = new THREE.Mesh(new THREE.ExtrudeGeometry(hull, { depth: 0.62, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.12, bevelSegments: 2, curveSegments: 10 }), new THREE.MeshLambertMaterial({ color: 0xb4473c })); skin.rotation.x = Math.PI / 2; skin.position.y = 0.42; skin.castShadow = true; const deck = new THREE.Mesh(new THREE.ShapeGeometry(hull, 10), new THREE.MeshLambertMaterial({ color: 0xc9a56d, side: THREE.DoubleSide })); deck.rotation.x = Math.PI / 2; deck.position.y = 0.56; boat.add(skin, deck, box(1.3, 0.08, 0.3, 0x8a6844, 0, 0.72, -1.3));
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 4.2, 8), new THREE.MeshLambertMaterial({ color: 0x7b5c3a })); mast.position.set(0, 2.6, 0.7); mast.castShadow = true; const cloth = new THREE.BufferGeometry(), S = 8, at = []; for (let i = 0; i < S; i++) for (let j = 0; j < S - i; j++) for (const q of [[[i, j], [i + 1, j], [i, j + 1]], ...(j < S - i - 1 ? [[[i + 1, j], [i + 1, j + 1], [i, j + 1]]] : [])]) for (const [a, b] of q) at.push(0, 0.35 + 3.4 * b / S, -2.5 * a / S); cloth.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
    const flat = Float32Array.from(at), sail = new THREE.Mesh(cloth, new THREE.MeshLambertMaterial({ color: 0xf5efe2, side: THREE.DoubleSide })); sail.position.set(0, 0.8, 0.66); sail.castShadow = true; boat.add(mast, sail); scene.add(boat);
    // the doors: a frame, a sheet of moving light, and a name over it
    const doors = DOORS.map((d) => { const g = new THREE.Group(), glow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.5, 1, 1), new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, c: { value: new THREE.Color(d.color) }, near: { value: 0 } }, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying vec2 u; uniform float t, near; uniform vec3 c; void main(){ vec2 p = u - 0.5; float r = length(p * vec2(1.0, 1.3)); float w = 0.5 + 0.5 * sin(18.0 * r - 2.5 * t + 3.0 * sin(atan(p.y, p.x) * 2.0 + t)); gl_FragColor = vec4(mix(c * 0.7, vec3(1.0), 0.25 * w + 0.25 * near), 0.72 + 0.2 * w); }" })); glow.position.y = 1.25;
        const top = sign(d.sign, d.color); top.position.set(0, 2.95, 0.13); const back = top.clone(); back.rotation.y = Math.PI; back.position.z = -0.13; g.add(glow, box(0.24, 2.7, 0.24, 0xf0e9dc, -1.07, 1.35), box(0.24, 2.7, 0.24, 0xf0e9dc, 1.07, 1.35), box(3.1, 0.66, 0.2, 0xf0e9dc, 0, 2.95), top, back); g.position.set(d.x, ground, d.z); g.rotation.y = d.face; scene.add(g); return { ...d, glow }; });
    return {
        sea, boat, water, mesh,
        /** t in seconds; b is townPlaces' boat after sit(); wind from the weather. The grid of water follows whoever is looking. */
        step(t, b, { swell = 1, wind = 0.3, near = null, x = 0, z = 0 } = {}) {
            const step = 2 * half / n, cx = Math.round(x / step) * step, cz = Math.max(SHORE + half - 6, Math.round(z / step) * step); if (cx !== this.cx || cz !== this.cz) { for (let v = 0, j = 0; j <= n; j++) for (let i = 0; i <= n; i++, v++) { water.labels[v * 2] = cx - half + i * step; water.labels[v * 2 + 1] = cz - half + j * step; } this.cx = cx; this.cz = cz; }
            refillWater(water, sea.surface, t); mesh.scale.y = swell; for (const k of ["position", "normal", "foam"]) geo.attributes[k].needsUpdate = true;
            boat.position.set(b.x, b.y, b.z); boat.rotation.set(b.pitch, b.head, b.roll, "YXZ"); const p = cloth.attributes.position, full = Math.min(1.3, 0.25 + 0.5 * wind + 0.09 * Math.abs(b.v)); for (let i = 0; i < p.count; i++) { const Y = flat[i * 3 + 1], Z = flat[i * 3 + 2], u = -Z / 2.5, v = (Y - 0.35) / 3.4; p.setX(i, full * 0.9 * 4 * u * (1 - u - v + 0.12) * (1 - v) + 0.04 * u * Math.sin(9 * t + 7 * u)); } p.needsUpdate = true; cloth.computeVertexNormals();
            for (const d of doors) { d.glow.material.uniforms.t.value = t; d.glow.material.uniforms.near.value = near === d.id ? 1 : 0; }
        },
    };
}

/** Wind through a material's leaves: what stands higher moves more, and each tree in its own time. `u` is shared, so one number moves them all. */
export function swayWith(material, u) {
    material.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uWind, uTime;").replace("#include <begin_vertex>", "#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.4;\nfloat up = max(0.0, transformed.y - 0.08);\ntransformed.x += uWind * up * up * 0.32 * (0.65 + 0.35 * sin(uTime * 1.9 + ph) + 0.12 * sin(uTime * 5.3 + ph * 3.0 + transformed.z * 9.0));\n#endif"); }; material.customProgramCacheKey = () => "townSway"; return material;
}

export function createWeather(scene, { sun, hemi, still = false } = {}) {
    const wind = { uWind: { value: 0.25 }, uTime: { value: 0 } }, dome = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: 0 }, cover: { value: 0.3 }, dark: { value: 0 }, lit: { value: 0 }, from: { value: new THREE.Vector3(0, 0.4, -1) } },
        vertexShader: "varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }",
        fragmentShader: `varying vec3 d; uniform float t, cover, dark, lit; uniform vec3 from;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 17.7; a *= 0.5; } return s; }
void main(){ vec3 v = normalize(d); float up = max(v.y, 0.0); vec3 low = mix(vec3(0.61, 0.78, 0.90), vec3(0.42, 0.47, 0.52), dark), sky = mix(mix(vec3(0.72, 0.86, 0.95), vec3(0.24, 0.50, 0.80), pow(up, 0.55)), low * 0.8, dark);
  vec2 q = v.xz / (up + 0.16) * 1.1 + vec2(t * 0.012, t * 0.004); float c = fbm(q + 0.6 * fbm(q * 1.7)), thick = smoothstep(1.0 - cover * 0.92, 1.28 - cover * 0.92, c + 0.24), under = fbm(q + vec2(0.09, 0.05));
  vec3 cloud = mix(vec3(1.0), vec3(0.62, 0.67, 0.73), clamp((c - under) * 2.6 + 0.35, 0.0, 1.0)); cloud = mix(cloud, cloud * vec3(0.36, 0.40, 0.46), dark); cloud += lit * vec3(0.75, 0.8, 1.0) * pow(max(dot(v, normalize(from)), 0.0), 6.0);
  gl_FragColor = vec4(mix(mix(low, sky, smoothstep(0.0, 0.12, up)), cloud, thick * smoothstep(0.0, 0.16, up)), 1.0);
  #include <colorspace_fragment>
}` })); dome.renderOrder = -1; dome.frustumCulled = false; scene.add(dome);
    // the rain is a box of streaks that goes where the eye goes; each falls, and comes in again at the top
    const N = 2600, at = new Float32Array(N * 6), end = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const p = [Math.random(), Math.random(), Math.random()]; at.set([...p, ...p], i * 6); end[i * 2 + 1] = 1; } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(at, 3)); g.setAttribute("end", new THREE.BufferAttribute(end, 1));
    const rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, eye: { value: new THREE.Vector3() }, wind: { value: 0 }, much: { value: 0 } }, vertexShader: "attribute float end; uniform float t, wind, much; uniform vec3 eye; varying float a; void main(){ vec3 b = vec3(26.0, 16.0, 26.0); vec3 v = vec3(wind * 4.0, -15.0, 0.0); vec3 p = position * b + v * t; p = mod(p - eye, b) - b * 0.5 + eye; p += v * 0.03 * end; a = step(fract(position.x * 91.7), much) * (1.0 - 0.75 * end) * smoothstep(13.0, 5.0, distance(p.xz, eye.xz)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }", fragmentShader: "varying float a; void main(){ if (a < 0.01) discard; gl_FragColor = vec4(0.80, 0.88, 0.96, a * 0.5); }" })); rain.frustumCulled = false; rain.visible = false; scene.add(rain);
    const line = (o, w) => { const m = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xeaf0ff, transparent: true, opacity: 0, fog: false })); m.frustumCulled = false; m.visible = false; scene.add(m); return m; }, main = [0, 0.14, -0.14].map(() => line()), side = line(), light = new THREE.DirectionalLight(0xcfdcff, 0); scene.add(light, light.target);
    let now = { ...KINDS.fine }, from = now, to = now, k = 1, kind = "fine", next = 4, bolt = null, seed = 1; const day = new THREE.Color(0x9cc7e6), grey = new THREE.Color(0x5f6b76), base = { sun: sun.intensity, hemi: hemi.intensity };
    return {
        wind, get kind() { return kind; }, get now() { return now; }, get bolt() { return bolt; }, onThunder: null,
        set(id, { atOnce = false } = {}) { if (!KINDS[id]) return; from = now; to = KINDS[id]; kind = id; k = atOnce ? 1 : 0; if (atOnce) now = { ...to }; next = 3; },
        /** A bolt now, seen from `ear`. Answers when its thunder comes. */
        strike(ear, s = seed++) { const a = ear.yaw + (((s * 0.618) % 1) - 0.5) * 1.1, far = 90 + ((s * 37) % 11) * 9, pieces = placeBolt(growBolt(s), { x: ear.x - Math.sin(a) * far, z: ear.z - Math.cos(a) * far, top: 78, ground: 0 }); main.forEach((m, i) => m.geometry.setAttribute("position", new THREE.Float32BufferAttribute(pieces.filter((p) => p[6]).flatMap((p) => [p[0] + (i - 1) * 0.16, ...p.slice(1, 3), p[3] + (i - 1) * 0.16, ...p.slice(4, 6)]), 3))); side.geometry.setAttribute("position", new THREE.Float32BufferAttribute(pieces.filter((p) => !p[6]).flatMap((p) => p.slice(0, 6)), 3));
            const T = thunder(pieces, ear); bolt = { s: 0, pieces, ...T, heard: false }; light.position.set(pieces[0][0], 60, pieces[0][2]); light.target.position.set(ear.x, 0, ear.z); dome.material.uniforms.from.value.set(pieces[0][0] - ear.x, 45, pieces[0][2] - ear.z); return T; },
        step(dt, t, eye, ear) {
            if (k < 1) { k = Math.min(1, k + dt / 5); now = blend(from, to, k); } const w = gust(now.wind, t); wind.uWind.value = w; wind.uTime.value = t; let lit = 0;
            if (kind === "storm" && k > 0.6 && (next -= dt) < 0) { this.strike(ear); next = 6 + ((seed * 53) % 9); }
            if (bolt) { bolt.s += dt; const f = flash(bolt.s); lit = still ? 0.25 * f : f; for (const m of [...main, side]) { m.visible = f > 0.02; m.material.opacity = m === side ? 0.55 * f : f; } if (!bolt.heard && bolt.s >= bolt.after) { bolt.heard = true; if (this.onThunder) this.onThunder(bolt); } if (bolt.heard && bolt.s > 2) bolt = null; }
            const u = dome.material.uniforms; u.t.value = t * (0.6 + now.wind); u.cover.value = now.cover; u.dark.value = now.dark; u.lit.value = lit; dome.position.copy(eye); rain.visible = now.rain > 0.01; const r = rain.material.uniforms; r.t.value = t; r.eye.value.copy(eye); r.wind.value = w; r.much.value = now.rain;
            scene.fog.color.copy(day).lerp(grey, now.dark); scene.fog.near = now.fog[0]; scene.fog.far = now.fog[1]; sun.intensity = base.sun * (1 - 0.88 * now.dark); hemi.intensity = base.hemi * (1 - 0.42 * now.dark); light.intensity = 2.4 * lit; return { wind: w, swell: now.swell, lit };
        },
    };
}
/** Rain and thunder as sound, from noise: nothing to download. Silent until start(), which a press of a button must call. */
export function weatherSound(Ctx = globalThis.AudioContext) {
    let ac = null, hiss = null, buf = null; return {
        start() { if (ac || !Ctx) return; ac = new Ctx(); buf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(); hiss = ac.createGain(); hiss.gain.value = 0; f.type = "bandpass"; f.frequency.value = 2600; f.Q.value = 0.4; s.buffer = buf; s.loop = true; s.connect(f).connect(hiss).connect(ac.destination); s.start(); },
        rain(much, on = true) { if (hiss) hiss.gain.setTargetAtTime(on ? 0.07 * much : 0, ac.currentTime, 0.4); },
        thunder({ lasts, loud }) { if (!ac) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = buf; s.loop = true; f.type = "lowpass"; f.frequency.setValueAtTime(420, t); f.frequency.exponentialRampToValueAtTime(55, t + lasts + 1.5); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.55 * loud + 0.02, t + 0.06); for (let u = 0.3; u < lasts; u += 0.35) g.gain.linearRampToValueAtTime((0.12 + 0.3 * Math.random()) * loud, t + u); g.gain.exponentialRampToValueAtTime(0.0005, t + lasts + 1.8); s.connect(f).connect(g).connect(ac.destination); s.start(t, Math.random() * 2); s.stop(t + lasts + 2); },
    };
}
