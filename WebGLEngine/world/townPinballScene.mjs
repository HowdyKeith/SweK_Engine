// WebGLEngine/world/townPinballScene.mjs -- 2026-12-25 -- THE TOWN'S PINBALL TABLE, DRAWN: the design that vpx/townTable.mjs makes for Visual Pinball, here by three.js, with a game of vpx/townTableSim.mjs on it.
//
// The buildings, the ground, the walls, the flippers and the fly are the very ones in the file one downloads, for they are taken from the same design; only the light is another. It draws on a canvas of its
// own, which ui/townPinballShow.mjs lays into the picture for the town's big screen and for /town-pinball.html.
//   createPinballScene(design, { wide, high, spots })   spots: where the brain's cells look, [{ x, y, r, fast }]. Gives { canvas, draw(table, { sign, fires }), leave() }
"use strict";
import * as THREE from "three";
import { WIDE, LONG, AT, FLIP } from "../vpx/townTableSim.mjs";
import { SIGN } from "../vpx/townTable.mjs";
import { letter, LETTERS } from "../vpx/pictures.mjs";

const RAD = Math.PI / 180, colour = (c) => new THREE.Color(c);
/** What the design has in table lengths, x to the right, y toward the player and z up, stands here as x, z, y; that turns every triangle over, so its corners are taken the other way round. */
function geometry(mesh) {
    const n = mesh.at.length / 3, at = new Float32Array(3 * n), out = new Float32Array(3 * n); for (let i = 0; i < 3 * n; i += 3) { at[i] = mesh.at[i]; at[i + 1] = mesh.at[i + 2]; at[i + 2] = mesh.at[i + 1]; out[i] = mesh.out[i]; out[i + 1] = mesh.out[i + 2]; out[i + 2] = mesh.out[i + 1]; }
    const faces = new Uint32Array(mesh.faces.length); for (let i = 0; i < faces.length; i += 3) { faces[i] = mesh.faces[i]; faces[i + 1] = mesh.faces[i + 2]; faces[i + 2] = mesh.faces[i + 1]; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(at, 3)); g.setAttribute("normal", new THREE.BufferAttribute(out, 3)); g.setAttribute("uv", new THREE.BufferAttribute(Float32Array.from(mesh.uv), 2)); g.setIndex(new THREE.BufferAttribute(faces, 1)); return g;
}
/** A shape seen from above, from height `low` to `high`. */
function block(points, low, high) { const s = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), g = new THREE.ExtrudeGeometry(s, { depth: high - low, bevelEnabled: false, curveSegments: 1 }); g.rotateX(Math.PI / 2); g.translate(0, high, 0); return g; }
const capsule = (r1, r2, long, n = 14) => { const s = Math.asin((r1 - r2) / long), dots = []; for (let i = 0; i <= n; i++) { const a = Math.PI / 2 - s + (Math.PI + 2 * s) * (i / n); dots.push([r1 * Math.cos(a), r1 * Math.sin(a)]); } for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 - s + (Math.PI - 2 * s) * (i / n); dots.push([long + r2 * Math.cos(a), r2 * Math.sin(a)]); } return dots; };

export function createPinballScene(design, { wide = 640, high = 720, spots = [], canvas = document.createElement("canvas") } = {}) {
    canvas.width = wide; canvas.height = high; const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "low-power" }); renderer.setPixelRatio(1); renderer.setSize(wide, high, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    const scene = new THREE.Scene(), eye = new THREE.PerspectiveCamera(30, wide / high, 100, 9000), made = []; scene.background = colour(0x0b1220); eye.position.set(WIDE / 2, 1850, LONG + 1180); eye.lookAt(WIDE / 2, -40, LONG * 0.565);
    const keep = (o) => (made.push(o), o), lamb = (more) => keep(new THREE.MeshLambertMaterial(more)), put = (g, m, more = {}) => { const o = new THREE.Mesh(keep(g), m); Object.assign(o, { castShadow: true, receiveShadow: true, ...more }); scene.add(o); return o; };
    scene.add(new THREE.HemisphereLight(0xe8f1ff, 0x5a6b52, 1.7)); const sun = new THREE.DirectionalLight(0xfff0d8, 2.1); sun.position.set(-500, 1900, 900); sun.target.position.set(WIDE / 2, 0, LONG / 2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 2048); Object.assign(sun.shadow.camera, { left: -700, right: 700, top: 1300, bottom: -1300, near: 200, far: 4200 }); sun.shadow.bias = -0.0012; sun.shadow.normalBias = 2; scene.add(sun, sun.target);
    // pictures: the ground as it is, and those that colour the models
    const flat = (p) => { const from = p.rgba || p.rgb, k = p.rgba ? 4 : 3, rgba = new Uint8Array(4 * p.wide * p.tall).fill(255); for (let i = 0; i < p.wide * p.tall; i++) for (let c = 0; c < 3; c++) rgba[4 * i + c] = from[k * i + c]; const t = keep(new THREE.DataTexture(rgba, p.wide, p.tall)); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
    const paints = { kenney: flat(design.paints.kenney), fly: flat(design.paints.fly), flying: flat(design.paints.flying) }, ground = new THREE.PlaneGeometry(WIDE, LONG); ground.rotateX(-Math.PI / 2); ground.translate(WIDE / 2, 0, LONG / 2); { const uv = ground.attributes.uv, at = ground.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, at.getX(i) / WIDE, at.getZ(i) / LONG); } put(ground, lamb({ map: flat(design.floor) }), { castShadow: false });
    // what stands still
    const paint = {}, tone = Object.fromEntries(design.materials.map((m) => [m.name, m.colour])), of = (name) => (paint[name] = paint[name] || lamb({ color: tone[name] })), parts = Object.fromEntries(design.parts.map((p) => [p[1].name, p])), models = {};
    for (const [kind, f, more] of design.parts) {
        if (kind === "wall" && f.topSeen !== 0) put(block(more.points.map((p) => [p.x, p.y]), 0, f.top), of(f.topMaterial === "" ? "Stone" : f.topMaterial));
        if (kind === "model" && !/^Letter/.test(f.name)) { const m = put(geometry(more.mesh), f.picture ? lamb({ map: paints[f.picture], transparent: false }) : lamb({ color: 0x9fe4ff, transparent: true, opacity: 0.8 })); m.position.set(f.at[0], f.at[2] || 0, f.at[1]); m.visible = f.seen !== 0; models[f.name] = m; }
    }
    // what moves
    const flips = [AT.flippers.left, AT.flippers.right].map((at, i) => { const g = new THREE.Group(); g.position.set(at.x, 0, at.y); for (const [grow, low, top, name] of [[0, 17, 41, "Rubber"], [-5.5, 0, 50, "Plastic"]]) { const m = new THREE.Mesh(keep(block(capsule(FLIP.base + grow, FLIP.end + grow, FLIP.long), low, top)), of(name)); m.castShadow = m.receiveShadow = true; g.add(m); } scene.add(g); return { g, side: i ? 1 : -1 }; });
    const ball = put(new THREE.SphereGeometry(25, 32, 20), keep(new THREE.MeshPhongMaterial({ color: 0xd5dbe4, specular: 0xffffff, shininess: 90 })));
    const glow = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.35, "rgba(255,255,255,.45)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return keep(new THREE.CanvasTexture(c)); })();
    const shine = (x, y, r, c, z = 1.5) => { const g = new THREE.PlaneGeometry(2 * r, 2 * r); g.rotateX(-Math.PI / 2); const m = put(g, keep(new THREE.MeshBasicMaterial({ map: glow, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })), { castShadow: false, receiveShadow: false }); m.position.set(x, z, y); return m; }, lamps = { ada: shine(AT.ada.x + 30, AT.ada.y + 90, 250, 0xffb457), bo: shine(AT.bo.x - 30, AT.bo.y + 90, 250, 0xffb457), fountain: shine(AT.fountain.x, AT.fountain.y, 190, 0x9fe0ff) };
    // where the brain's cells look: a ring each, bright while its cell fires
    const ring = keep(new THREE.RingGeometry(0.86, 1, 40)); ring.rotateX(-Math.PI / 2); const rings = spots.map((s) => { const m = new THREE.Mesh(ring, keep(new THREE.MeshBasicMaterial({ color: s.fast ? 0x7ecbff : 0xffd27a, transparent: true, opacity: 0, depthWrite: false }))); m.position.set(s.x, 3, s.y); m.scale.set(s.r, 1, s.r); scene.add(m); return m; });
    // the sign: two rows of letters on one board, leaning back as the letters of the real one do
    const words = document.createElement("canvas"), types = {}; for (const ch of LETTERS) { const p = letter(ch), im = types[ch] = new ImageData(p.wide, p.tall); for (let i = 0; i < p.wide * p.tall; i++) { for (let c = 0; c < 3; c++) im.data[4 * i + c] = p.rgb[3 * i + c]; im.data[4 * i + 3] = 255; } } words.width = SIGN.letters * types.A.width; words.height = SIGN.rows * types.A.height; const board = keep(new THREE.CanvasTexture(words)); board.colorSpace = THREE.SRGBColorSpace; const face = new THREE.PlaneGeometry(SIGN.letters * SIGN.step, SIGN.rows * SIGN.tall); const sign = put(face, keep(new THREE.MeshBasicMaterial({ map: board })), { castShadow: false, receiveShadow: false }); sign.position.set(SIGN.x, SIGN.z, SIGN.y); sign.rotation.x = -(90 - SIGN.lean) * RAD; let said = null;
    function write(rows) { const key = rows.join("|"); if (key === said) return; said = key; const g = words.getContext("2d"); rows.forEach((t, r) => { const s = String(t).toUpperCase().slice(0, SIGN.letters), row = " ".repeat((SIGN.letters - s.length) >> 1) + s; for (let i = 0; i < SIGN.letters; i++) g.putImageData(types[row[i]] || types[" "], i * types.A.width, r * types.A.height); }); board.needsUpdate = true; }
    renderer.shadowMap.autoUpdate = true; let splash = -1e9, was = 0;
    return {
        canvas, renderer, scene, eye,
        /** table: a TableSim. sign: its two rows of words. fires: how strongly each spot's cell fires, 0 to 1. */
        draw(table, { sign: rows = ["", ""], fires = [] } = {}) {
            const b = table.ball; ball.visible = b.in; ball.position.set(b.x, 25 + b.z, b.y); table.flips.forEach((f, i) => { flips[i].g.rotation.y = Math.atan2(Math.cos(f.ang), -f.side * Math.sin(f.ang)); });
            const f = table.fly, up = f.does === "flies", F = models.Fly, U = models.FlyUp; F.visible = !up; U.visible = up; F.position.set(f.x, f.does === "caught" ? 24 * Math.abs(Math.sin(3 * Math.PI * (table.ms - f.at) / 900)) : 0, f.y); U.position.set(f.x, f.z, f.y); if (up && f.to) F.rotation.y = U.rotation.y = -Math.atan2(f.to.y - f.from.y, f.to.x - f.from.x); else if (f.does === "caught") F.rotation.y = -6 * Math.PI * (table.ms - f.at) / 900;
            if (table.hits.fountain !== was) { if (table.hits.fountain > was) splash = table.ms; was = table.hits.fountain; } const k = (table.ms - splash) / 420, wet = k >= 0 && k < 1; models.Splash.visible = wet; if (wet) models.Splash.position.y = 46 * Math.sin(Math.PI * k) - 14;
            lamps.ada.material.opacity = table.lit.ada ? 0.85 : 0; lamps.bo.material.opacity = table.lit.bo ? 0.85 : 0; lamps.fountain.material.opacity = wet ? 0.8 * (1 - k) : 0; rings.forEach((r, i) => { r.material.opacity = 0.16 + 0.84 * Math.min(1, fires[i] || 0); }); write(rows); renderer.render(scene, eye);
        },
        leave() { for (const o of made) o.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
    };
}
