// WebGLEngine/ui/cloudLabSky.mjs -- 2027-01-02 -- A REAL CLOUD SKY FOR THE TOWNS, from below. Registered first: docs/rain-skies.md section 3. Gate: tools/ship/cloudLabSky-selfcheck.mjs.
//
// vendor/cloud-lab (Lovis Odin, MIT) draws clouds with depth on a canvas of its own. This looks up through it from the ground in five directions, one at a time with a pause between, and puts them together in one picture, the sheet.
// Since 2027-01-02 it is drawn beside the page, by ui/cloudLabWorker.mjs, so ticking the box does not stop the page; where that cannot be, on the page (onPage).
// world/townScene.mjs's dome shows the last two sheets, fading from one to the next, so the clouds drift and no frame waits for a whole sky.
//   recipeFor(weather)     which cloud, which light, how dense, and where the eye stands in it
//   createCloudLabSky()    the sheets, as they come
//   SHEET_GLSL             how a shader reads a sheet in a direction
//   cloudBox(weather)      the box to tick
"use strict";

export const SKY = Object.freeze({ size: 384, pause: 0.35, fade: 4, fast: 5, step: 6 });   // pixels of a side; seconds between two sides; seconds to fade in a sheet; how much faster than real the clouds go; degrees the sun moves before its light is worked out again
const KEEP = "swek-town-real-clouds", RAD = Math.PI / 180;
/** kind, cover, wind, lit, dusk, orb: world/townWeather.mjs's weather and world/townDay.mjs's hour. Null: the painted sky, for it rains fire, which this cannot draw. Lengths in cloud-lab's kilometres. */
export function recipeFor({ kind = "fine", cover = 0.3, lit = 1, dusk = 0, orb = [0, 1, 0] } = {}) {
    if (kind === "fire") return null; const cloud = kind === "storm" ? "mammatus" : kind === "fine" ? "cumulus" : "stratocumulus", grey = kind !== "fine" && kind !== "cloudy", to = (v) => Math.round(v / SKY.step) * SKY.step;
    const lighting = lit < 0.25 ? "moon" : grey ? "storm" : dusk > 0.45 ? "gold" : "alpine", l = Math.hypot(...orb) || 1;
    return { cloud, lighting, seed: 5, density: +(0.3 + cover).toFixed(1), rays: 0, bearing: to(Math.atan2(orb[0], orb[2]) / RAD), elevation: Math.max(SKY.step, to(Math.asin(Math.max(-1, Math.min(1, orb[1] / l))) / RAD)), eye: cloud === "mammatus" ? [0, -0.3, 0] : cloud === "cumulus" ? [0, -0.2, -7] : [0, -0.6, 0] };
}
/** The five ways it looks: north, east, south, west (+z, +x, -z, -x) and up, and where each goes on the sheet, 2 x 2 sides large: of the first four only the upper half. */
export const SIDES = Object.freeze([0, 1, 2, 3].map((i) => Object.freeze({ yaw: (i * Math.PI) / 2, pitch: 0, x: i & 1, y: (i >> 1) / 2, h: 0.5 })).concat(Object.freeze({ yaw: 0, pitch: Math.PI / 2, x: 0, y: 1, h: 1 })));
/** Where on the sheet a direction is, in sides from its upper left corner, kept half a pixel inside its own side: what SHEET_GLSL does, for the gate. */
export function onSheet([x, y, z], half = 0.5 / SKY.size) {
    const a = Math.abs(x), c = Math.abs(z), keep = (v, n) => Math.min(n - half, Math.max(half, v)); if (y > Math.max(a, c)) return [keep(0.5 + (0.5 * x) / y, 1), 1 + keep(0.5 + (0.5 * z) / y, 1)];
    const i = c >= a ? (z > 0 ? 0 : 2) : x > 0 ? 1 : 3, u = c >= a ? x / z : -z / x, s = SIDES[i]; return [s.x + keep(0.5 + 0.5 * u, 1), s.y + keep(0.5 - (0.5 * y) / Math.max(a, c), 0.5)];
}
export const SHEET_GLSL = `vec3 onSheet(sampler2D s, vec3 d){ float a = abs(d.x), c = abs(d.z), e = ${(0.5 / SKY.size).toFixed(7)}; vec2 p;
  if (d.y > max(a, c)) p = vec2(clamp(0.5 + 0.5 * d.x / d.y, e, 1.0 - e), 1.0 + clamp(0.5 + 0.5 * d.z / d.y, e, 1.0 - e));
  else { bool f = c >= a; float u = f ? d.x / d.z : -d.z / d.x; vec2 o = f ? (d.z > 0.0 ? vec2(0.0) : vec2(0.0, 0.5)) : (d.x > 0.0 ? vec2(1.0, 0.0) : vec2(1.0, 0.5)); p = o + vec2(clamp(0.5 + 0.5 * u, e, 1.0 - e), clamp(0.5 - 0.5 * d.y / max(a, c), e, 0.5 - e)); }
  return texture2D(s, vec2(p.x, 2.0 - p.y) * 0.5).rgb; }`;

/** cloud-lab's renderer on the page's own thread: it stands still while the clouds are made ready. */
export const onPage = async (c) => (await import("../vendor/cloud-lab/engine/index.mjs")).createCloudRenderer(c);
/** The same in a worker: draw() answers with a promise of the picture. parts: how many ms each part of making ready took; slices: how many ms the card was waited for after each slice of the last cloud or light. split: whether four slices are drawn one by one; left out, as the browser needs it. Refuses where there is no worker that can draw. */
export function inWorker(c, { make = () => new Worker(new URL("./cloudLabWorker.mjs", import.meta.url), { type: "module" }), split } = {}) {
    return new Promise((yes, no) => { const w = make(), asked = new Map(); let n = 0, lost = ""; const fail = (why) => { lost = why; for (const q of asked.values()) q.no(new Error(why)); asked.clear(); w.terminate(); no(new Error(why)); };
        const it = { parts: null, slices: [], draw: (...a) => new Promise((yes, no) => { if (lost) return no(new Error(lost)); asked.set(++n, { yes, no }); w.postMessage({ draw: a, id: n }); }), dispose() { lost = "given back"; asked.clear(); w.terminate(); } };
        w.onerror = (e) => fail(String((e && e.message) || "the worker did not start")); w.onmessage = ({ data: m }) => { if (m.error) return fail(m.error); if (m.ready) { it.parts = m.parts; return yes(it); } const q = asked.get(m.id); asked.delete(m.id); if (m.slices.length) it.slices = m.slices; if (q) q.yes(m.picture); else m.picture.close(); }; w.postMessage({ open: c.width, split }); });
}
const beside = (c) => (typeof Worker === "function" && typeof OffscreenCanvas === "function" ? inWorker(c).catch(() => onPage(c)) : onPage(c));

/**
 * { want(weather), step(dt), sheets: [the older canvas, the newer], turn: how many sheets have been made, mix: 0..1 from the older to the newer, ready, error, ms: how long each side took until it was on the sheet, free() }.
 * still: one sheet for each weather, and then nothing moves. engine: what gives cloud-lab's renderer for a canvas, whose draw() draws on it or promises a picture, and canvas: what gives a canvas; both for tests.
 */
export function createCloudLabSky({ size = SKY.size, engine = beside, canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h }), clock = () => performance.now(), still = false } = {}) {
    const eye = canvas(size, size), sheets = [0, 1, 2].map(() => canvas(2 * size, 2 * size)), pens = sheets.map((c) => c.getContext("2d")); let draws = null, error = "", gone = false, recipe = null, key = "", side = 0, rest = 0, time = 0, turn = 0, mix = 1, at = 2, full = false, shot = null /* what this sheet is of: one cloud, one light and one moment for all five sides */, waits = false, ticket = 0; const ms = [];
    engine(eye).then((r) => { if (gone) r.dispose(); else draws = r; }, (e) => { error = String((e && e.message) || e); });
    eye.addEventListener && eye.addEventListener("webglcontextlost", () => { error = "the graphics card took its picture away"; draws = null; });
    return {
        ms, get parts() { return draws && draws.parts; }, get slices() { return (draws && draws.slices) || []; }, get error() { return error; }, get turn() { return turn; }, get mix() { return mix; }, get recipe() { return recipe; }, get ready() { return turn > 0 && !!recipe && !error; }, get sheets() { return [sheets[(at + 1) % 3], sheets[(at + 2) % 3]]; },
        want(w) { const r = recipeFor(w), k = JSON.stringify(r); if (k === key) return; const other = !recipe || !r || r.cloud !== recipe.cloud; key = k; recipe = r; if (other) { ticket++; side = 0; full = false; rest = 0; } },
        step(dt, wind = 0.5) {
            if (gone || error || !draws || !recipe) return; time += dt * SKY.fast * (0.4 + wind); if (mix < 1) mix = Math.min(1, mix + dt / SKY.fade);
            /* a whole sheet waits until the one before it is all there */ if (full) { if (mix < 1) return; at = (at + 1) % 3; turn++; mix = turn > 1 ? 0 : 1; full = false; side = 0; return; }
            if (still && !side && shot && shot.key === key) return; if (waits || (rest -= dt) > 0) return; rest = turn ? SKY.pause : 0; if (!side) shot = { key, time, recipe }; const s = SIDES[side], { eye: position, ...look } = shot.recipe, t = clock();
            const mine = ticket, put = (from) => { pens[at].drawImage(from, 0, 0, size, size * s.h, s.x * size, s.y * size, size, size * s.h); ms.push(clock() - t); if (ms.length > 200) ms.shift(); if (++side === SIDES.length) full = true; }, sorry = (e) => { error = String((e && e.message) || e); };
            try { const later = draws.draw(look, { position, yaw: s.yaw, pitch: s.pitch, fov: 90 }, shot.time, { quality: 0, accumulate: false }); if (!later || !later.then) return put(eye);
                /* a picture of a sky that is no longer asked for is thrown away */ waits = true; later.then((p) => { waits = false; if (!gone && mine === ticket) put(p); if (p.close) p.close(); }).catch((e) => { waits = false; if (!gone) sorry(e); });
            } catch (e) { sorry(e); }
        },
        free() { gone = true; if (draws) draws.dispose(); draws = null; },
    };
}
/** The box to tick, for a page that has a weather: it remembers, and says when it cannot be. `tell(words)` says it. `first`: ticked for whoever has never touched it (docs/rain-skies.md section 6: on a GTX 1080 nothing stops for it); who has taken the tick out keeps it out. */
export function cloudBox(weather, { store = globalThis.localStorage, tell = () => {}, make = createCloudLabSky, still = false, first = false, changed = () => {} } = {}) {
    const box = Object.assign(document.createElement("input"), { type: "checkbox", id: "realClouds" }), label = Object.assign(document.createElement("label"), { title: "Clouds with depth, seen from below, by Lovis Odin's Cloud Lab. They take more of the graphics card than the painted ones." }); label.append(box, " real clouds"); let was = null; try { was = store.getItem(KEEP); } catch (e) {}
    const set = () => { weather.clouds = box.checked ? make({ still }) : null; changed(box.checked); }; weather.onCloudsFail = (why) => { box.checked = false; weather.clouds = null; changed(false); tell("The real clouds cannot be drawn here: " + why + ". The painted ones stay."); };
    box.onchange = () => { try { store.setItem(KEEP, box.checked ? "on" : ""); } catch (e) {} set(); }; if (was === "on" || (was === null && first)) { box.checked = true; set(); } return label;
}
