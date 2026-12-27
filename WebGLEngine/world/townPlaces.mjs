// WebGLEngine/world/townPlaces.mjs -- 2026-12-24 -- WHERE THE TOWN LEADS (avatar-town.html).
//
// Keith picked "one connected world: walk out of Avatar Town to the ocean, the racing city or a flight". The sea is really there: the road south ends in a pier, and a boat at the end of
// it sails on the same waves a hull floats on elsewhere (physics/ocean/oceanSurface.mjs). The other places are pages of their own, so they stand in the town as doors: the page opens
// over the town and the town is where you left it when you come back. This file is all of it without a picture. Gate: tools/ship/townWorld-selfcheck.mjs.
"use strict";
import { createSurface, defaultComponents } from "../physics/ocean/oceanSurface.mjs";

export const DOORS = Object.freeze([
    { id: "race", page: "/race-lockstep.html", name: "Racing city", sign: "RACING CITY", about: "You drive the red car round the streets with W A S D, and a robot drives the green one.", x: 16, z: -8, face: 0, color: 0xe2574c },
    { id: "flight", page: "/dogfight.html", name: "Flying field", sign: "FLYING FIELD", about: "Two planes fight up there, and one of the pilots is a brain wired like a fruit fly's.", x: -16, z: 8, face: 0, color: 0x4c8be2 },
    { id: "subs", page: "/sub-aquarium.html", name: "Submarine tank", sign: "SUBMARINES", about: "A tank of submarines, each with a pilot of its own. You can follow any of them.", x: 16, z: 8, face: 0, color: 0x2fa58c },
    // 2026-12-27 -- `open` goes after the page's address, and what a page `needs` is said at its door where the browser has none of it (doorHint)
    { id: "garden", page: "/rain-garden.html", open: "?roam", needs: "webgpu", name: "Rain garden", sign: "RAIN GARDEN", about: "A trained fly finds its way between two flowers there. Make it rain, let clouds drift over or send lightning, and see what the fly sees.", x: -16, z: 0, face: Math.PI / 2, color: 0x5b8f3a },
]);
export const DOOR_REACH = 2.4, SHORE = 43, SEA_LEVEL = -1.15, FAR = 260, MOOR = Object.freeze({ x: 3.5, z: 55, head: 0 });
export const PIER = Object.freeze({ half: 1.7, from: 34, to: 58 });   // the deck: 2 * half wide, from the end of the road out over the water
/** On the deck, a body's half width inside its edges. */
export const onPier = (x, z, r = 0.35) => Math.abs(x) <= PIER.half - r && z >= PIER.from && z <= PIER.to - r;

/** The sea off the town: a gentler set of waves than the open ocean's, so that a small boat is a pleasure. `swell` 1 is a fine day; the picture and the boat are given the same one. */
export function createSea(seed = 7) {
    const surface = createSurface({ components: defaultComponents(seed, { n: 5, longest: 30, shortest: 5, totalSlope: 0.3 }) });
    return { surface, height: (x, z, t, swell = 1) => SEA_LEVEL + swell * surface.height(x, z, t) };
}
export const newBoat = () => ({ ...MOOR, v: 0, aboard: false, y: SEA_LEVEL, pitch: 0, roll: 0 });
/** Water deep enough for the boat: off the beach, inside the bay, and not through the pier. */
export const afloat = (x, z) => z > SHORE + 5 && Math.hypot(x, z) < FAR && !(Math.abs(x) < PIER.half + 1.1 && z < PIER.to + 1.6);
/** One step. go is -1..1 and turn -1..1, port being plus. She carries her way, answers the helm only while moving, and stops against what she cannot cross. */
export function sail(b, go, turn, dt) {
    const want = go > 0 ? 9 * go : 2.5 * go, v = b.v + (want - b.v) * (1 - Math.exp(-dt * (go ? 0.7 : 0.45))), head = b.head + turn * dt * 0.75 * Math.max(-1, Math.min(1, v / 3)), x = b.x + Math.sin(head) * v * dt, z = b.z + Math.cos(head) * v * dt;
    if (afloat(x, z)) return { ...b, v, head, x, z }; return { ...b, v: 0, head };
}
/** How she sits on the water: her height, and how the water under bow, stern and both sides tips her. */
export function sit(b, sea, t, swell = 1) {
    const s = Math.sin(b.head), c = Math.cos(b.head), h = (f, r) => sea.height(b.x + s * f + c * r, b.z + c * f - s * r, t, swell), bow = h(1.9, 0), stern = h(-1.9, 0), left = h(0, 0.8), right = h(0, -0.8);
    return { ...b, y: (bow + stern + left + right) / 4, pitch: -Math.atan2(bow - stern, 3.8), roll: Math.atan2(left - right, 1.6) };
}
/** Near enough to the pier's end to step ashore, and where that puts you. */
export const ashore = (b) => (Math.hypot(b.x, b.z - PIER.to) < 6.5 ? { x: 0.8, z: PIER.to - 1.6 } : null);
export const doorNear = (p, reach = DOOR_REACH) => DOORS.find((d) => Math.hypot(p.x - d.x, p.z - d.z) < reach) || null;
/** What is said at a door. `gpu`: what ui/webgpuProbe.mjs's probeAdapter() found out about the browser, or null while nobody has asked. The door opens all the same: the page behind it says what can be done. */
export const doorHint = (d, gpu = null) => `The ${d.name.toLowerCase()}. ` + (d.needs !== "webgpu" || !gpu || gpu.available ? "Press Enter, or tap, to go in." : "It is drawn with WebGPU, " + (gpu.reason === "insecure-origin" ? "which a browser has only at an https or localhost address. Press Enter, or tap, to see how to get there." : gpu.reason === "no-webgpu" ? "and this browser does not have that. A current Chrome, Edge or Safari does." : "and this browser found no graphics card for it."));
export const canBoard = (p, b) => !b.aboard && Math.hypot(p.x - b.x, p.z - b.z) < 3.6 && onPier(p.x, p.z);
