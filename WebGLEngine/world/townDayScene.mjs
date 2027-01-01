// WebGLEngine/world/townDayScene.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// THE HOURS OF AVATAR TOWN, DRAWN: windows that light up one by one, street lamps with light under them, and the hour going on. world/townDay.mjs says what each hour looks like; the sky is world/townScene.mjs's.
//
// Kenney's houses are one model each with one picture of plain colours, so a pane of glass is known by the column of that picture it takes its colour from (GLASS). The heads of the lamps are known by their height.
// Every lamp has a pool of light on the ground, which costs one draw for all; only the two nearest are lights that people and walls are lit by, and those only while the lamps are on.
// Gate: tools/ship/townDay-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { MOST } from "./townLamps.mjs"; import { HOURS, HEAD, dayOf, hourOf, skyAt, lampSpots, nearLamps, ease } from "./townDay.mjs";

export const GLASS = 0.094, STORE = "swek.town.hour";
export const LAMPS = { swekLamps: { value: 0 }, swekShare: { value: 0 }, swekMine: { value: Array.from({ length: MOST }, () => new THREE.Vector4(0, 0, 0, -1)) }, swekTone: { value: Array.from({ length: MOST }, () => new THREE.Vector3()) } };   // one for the whole page, like the wind
function lit(material, key, code) {
    const was = Object.hasOwn(material, "onBeforeCompile") ? material.onBeforeCompile : null, old = Object.hasOwn(material, "customProgramCacheKey") ? material.customProgramCacheKey() : "";
    material.onBeforeCompile = (s, r) => {
        if (was) was(s, r); Object.assign(s.uniforms, LAMPS);
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSwekAt; varying vec2 vSwekHouse, vSwekUv;\n#ifdef SWEK_HEADS\nvarying vec2 vSwekWorld;\n#endif").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSwekAt = position; vSwekUv = uv; vSwekHouse = vec2(0.0);\n#ifdef USE_INSTANCING\nvSwekHouse = instanceMatrix[3].xz;\n#ifdef SWEK_HEADS\nvSwekWorld = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xz;\n#endif\n#endif");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vSwekAt; varying vec2 vSwekHouse, vSwekUv; uniform float swekLamps, swekShare;\n#ifdef SWEK_HEADS\nvarying vec2 vSwekWorld; uniform vec4 swekMine[" + MOST + "]; uniform vec3 swekTone[" + MOST + "];\n#endif").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n" + code);
    }; material.customProgramCacheKey = () => old + key; return material;
}
/** A house: each window is a room of its own, that somebody has a lamp on in or not, and not all lamps are alike. */
export const lightWindows = (material) => lit(material, "townWindows", `if (abs(vSwekUv.x - ${GLASS}) < 0.02 && vSwekAt.z > 0.3) { vec2 room = vec2(step(0.0, vSwekAt.x), floor((vSwekAt.y - 0.05) / 0.4)); float who = fract(sin(dot(vec4(room, floor(vSwekHouse + 0.5)), vec4(12.99, 78.23, 37.72, 9.13))) * 43758.55);
  float on = swekLamps * smoothstep(who, who + 0.03, swekShare); totalEmissiveRadiance += on * mix(vec3(1.0, 0.60, 0.24), vec3(1.0, 0.80, 0.52), fract(who * 7.3)) * (0.75 + 0.35 * fract(who * 13.7)); }`);
/** A road with lamps: their heads shine, below most. */
export const lightHeads = (material) => (material.defines = { ...material.defines, SWEK_HEADS: "" }, lit)(material, "townHeads", `if (vSwekAt.y > ${(HEAD.high - 0.004).toFixed(3)} && abs(vSwekAt.x) < 0.45) { vec3 how = swekLamps * vec3(1.0, 0.82, 0.52);
  for (int i = 0; i < ${MOST}; i++) if (swekMine[i].w >= 0.0 && distance(vSwekWorld, swekMine[i].xy) < 1.2) how = swekMine[i].w * swekTone[i];   // the owner's own lamp, whatever the hour
  totalEmissiveRadiance += how * (vSwekAt.y < ${(HEAD.high + 0.004).toFixed(3)} ? 1.6 : 0.35); }`);

/** weather: townScene's. pieces: avatarTown's. now(): the date; tests bring their own. home(): { lat, lon } where you live, for the sun's real times, or null. */
export function createDay({ scene, weather, sun, pieces, tile = 8, ground = 0.4, still = false, store = null, home = () => null, now = () => new Date() }) {
    const spots = lampSpots(pieces, tile), S = 64, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d"), r = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); for (const [t, a] of [[0, 0.62], [0.25, 0.42], [0.55, 0.15], [0.8, 0.035], [1, 0]]) r.addColorStop(t, `rgba(255,255,255,${a})`); g.fillStyle = r; g.fillRect(0, 0, S, S);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(8.4, 8.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }), spots.length), at = new THREE.Matrix4();
    spots.forEach(([x, z], i) => pools.setMatrixAt(i, at.makeTranslation(x, ground + 0.03 + 0.002 * (i % 5), z))); const WARMTH = new THREE.Color(0xffcd82), tone = new THREE.Color(); spots.forEach((_, i) => pools.setColorAt(i, WARMTH)); let mine = [], drawn = "[]", shone = ""; pools.frustumCulled = false; pools.renderOrder = 1; pools.visible = false; scene.add(pools);
    const lights = [0, 1].map(() => { const l = new THREE.PointLight(0xffd29a, 0, 13, 1.5); l.position.y = HEAD.high * tile - 0.7; l.visible = false; scene.add(l); return l; });
    let kind = "real", hour = null, sky = null; const was = store && (() => { try { return store.getItem(STORE); } catch (e) { return null; } })(); if (HOURS[was]) kind = was;
    const goal = () => { const d = now(); return HOURS[kind].at === undefined ? { hour: hourOf(d), day: dayOf(d, home()) } : { hour: HOURS[kind].at, day: { rise: 6, set: 18 } }; }; let day = goal().day;
    return {
        get kind() { return kind; }, get sky() { return sky; }, spots, lights, pools,
        /** The owner's real lamps, each on a street lamp of its own (world/townLamps.mjs): [{ i, on, tone, much }]. None: all keep the hours. */
        get mine() { return mine; }, follow(list) { const key = JSON.stringify(list); if (key === drawn) return; drawn = key; mine = list; LAMPS.swekMine.value.forEach((v, k) => { const l = mine[k]; if (l) { v.set(...spots[l.i], 0, l.much); LAMPS.swekTone.value[k].set(...l.tone); } else v.set(0, 0, 0, -1); }); },
        set(k) { if (!HOURS[k]) return; kind = k; try { if (store) store.setItem(STORE, k); } catch (e) {} },
        /** (x, z): where whoever looks is. The hour runs forward to the one chosen, a day in eight seconds, so that you see the sun go. */
        step(dt, x, z) {
            const g9 = goal(), gap = hour === null ? 0 : ((g9.hour - hour) % 24 + 24) % 24; hour = hour === null || still || gap < 0.05 || gap > 23.95 ? g9.hour : (hour + Math.min(gap, 3 * dt)) % 24; const k = Math.min(1, 1.5 * dt); day = hour === g9.hour && (still || !sky) ? g9.day : { rise: day.rise + (g9.day.rise - day.rise) * k, set: day.set + (g9.day.set - day.set) * k };
            sky = skyAt(hour, day); weather.hour(sky); const on = Math.max(sky.lamps, ease(0.5, 0.72, weather.now.dark)); LAMPS.swekLamps.value = on; LAMPS.swekShare.value = sky.windows; const lit9 = mine.some((l) => l.on), dark = 0.25 + 0.75 * sky.night; pools.visible = on > 0.01 || lit9; pools.material.opacity = pools.visible ? dark : 0; const key = drawn + "|" + on.toFixed(3); if (pools.visible && key !== shone) { shone = key; const own = new Map(mine.map((l) => [l.i, l])); spots.forEach((_, i) => { const l = own.get(i); pools.setColorAt(i, l ? tone.setRGB(l.tone[0] * l.much, l.tone[1] * l.much, l.tone[2] * l.much) : tone.copy(WARMTH).multiplyScalar(on)); }); pools.instanceColor.needsUpdate = true; }
            const own = (n) => mine.find((l) => spots[l.i][0] === n.x && spots[l.i][1] === n.z), near = pools.visible ? nearLamps(spots, x, z) : []; lights.forEach((l, i) => { const n = near[i]; const o = n && own(n), how = o ? o.much : on; l.visible = pools.visible; l.intensity = n ? 20 * how * n.much * (0.3 + 0.7 * sky.night) : 0; if (o) l.color.setRGB(...o.tone); else l.color.setHex(0xffd29a); if (n) { const far = Math.hypot(n.x - x, n.z - z) || 1, to = Math.min(1, far) / far; l.position.x = n.x + to * (x - n.x); l.position.z = n.z + to * (z - n.z);   /* a step toward you, off its own post, which it would burn white */ } });
            sun.position.set(sun.target.position.x + 30 * sky.from[0], 30 * sky.from[1], sun.target.position.z + 30 * sky.from[2]); return sky;
        },
    };
}
