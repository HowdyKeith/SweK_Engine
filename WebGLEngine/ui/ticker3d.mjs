// WebGLEngine/ui/ticker3d.mjs -- 2026-12-24 -- THE 3-D TICKER, AS A STRIP ANY PAGE CAN MOUNT.
//
// Keith, of Gauges 3000: "Does it have our 3d ticker enabled in it?" It did not: it had a flat line that always read ALL SYSTEMS GREEN. slug-ticker.html is the real one (every letter a
// Box3D body drawn from the font's own outlines, render/slugTicker.mjs) and it is a page of its own, with one fixed text. This is that ticker made to be read: it runs right to left,
// the letters stand on a floor without friction, and each drops in at the right-hand end. say(text) changes the line; it takes the place of the old one as that runs out.
// Nothing here polls or speaks. Without a GPU backend mountTicker3d answers null and the caller keeps its flat line. Gate: tools/ship/gauges3000-selfcheck.mjs.
"use strict";
import { requestDevice } from "../gfx/device.js";
import { parseFont } from "../text/slugFont.js";
import { SlugFontDevice, SlugDeviceBatch } from "../render/slugDevice.mjs";
import { TICKER, glyphBodies, worldFromModule, cameraFor, bodyRows } from "../render/slugTicker.mjs";
import { box3d } from "../physics/box3d/box3dLoader.js";

export const FONT = "/vendor/fonts/IBMPlexSerif-Regular.ttf", MAX_CHARS = 90, DROP = 0.16, VIEW = Object.freeze({ fov: 0.16, eye: [0, 0.32, 2.6], target: [0, 0.1, 0] });
export const CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:;'!?%()/+-_=&#*\u00b7";
/** What the font can draw of a line: anything else (an emoji, a control) goes, and a long line is cut. */
export function clean(text) { const t = [...String(text ?? "").replace(/[\u2010-\u2015]/g, "-").replace(/[\u2018\u2019]/g, "'")].filter((c) => CHARS.includes(c)).join("").replace(/\s+/g, " ").trim(); return t.length > MAX_CHARS ? t.slice(0, MAX_CHARS - 3).trimEnd() + "..." : t; }
/** Half the width in world units that a strip of this shape shows at the letters' distance. */
export const laneFor = (w, h) => Math.tan(VIEW.fov / 2) * Math.hypot(VIEW.eye[1] - VIEW.target[1], VIEW.eye[2]) * w / h + 0.15;
/** Where letter k of a line starts: the line enters whole from the right-hand end, in reading order. */
export const startX = (lane, centreX) => lane + centreX;
/** One tick: every letter is driven left, and one that has gone past the left end is taken out. Answers the letters still on their way. */
export function drive(world, live, speed, lane, xf = world.readTransforms()) {
    const vel = world.readVelocities(), on = []; for (const b of live) { const o = b.id * 7; if (xf[o] < -lane - 0.3) { world.setTransform(b.id, [0, -50 - b.id, 0]); world.setType(b.id, "static"); b.gone = true; continue; }
        // (a box is narrower than its letter: kerned pairs overlap, and would push each other over)
        // it waits upright above the floor until it reaches the right-hand end, and is let go there
        if (!b.let && xf[o] <= lane) { b.let = true; world.setType(b.id, "dynamic"); } world.setVelocity(b.id, [-speed, b.let ? vel[b.id * 3 + 1] : 0, b.let ? vel[b.id * 3 + 2] : 0]); on.push(b); } return on;
}
export async function mountTicker3d(canvas, { text = "", color = [0.35, 0.82, 1, 1], back = [0.02, 0.03, 0.07, 1], speed = 0.55, webgl = false } = {}) {
    let device, font, fonts, module; try {
        device = await requestDevice(canvas, webgl ? { backend: "webgl2" } : { prefer: "webgpu" }); if (!device || device.backend === "null") return null;
        const r = await fetch(FONT); if (!r.ok) return null; font = parseFont(await r.arrayBuffer()); fonts = new SlugFontDevice(device, font, CHARS); const st = await box3d.init(); if (!st || !st.ready) return null; module = box3d._mod;
    } catch (e) { console.warn("[ticker3d] not shown:", e && e.message); return null; }
    let world = null, live = [], line = clean(text), dead = false, made = 0, lane = 3, shown = "", raf = 0, last = 0, owed = 0; const size = TICKER.size;
    const fresh = () => { if (world) world.destroy(); world = worldFromModule(module, TICKER.gravity); const f = world.addBox({ type: "static", pos: [0, -0.5, 0], half: [400, 0.5, 4] }); world.setFriction(f, 0); made = 1; };
    fresh();
    function enter() {
        if (!line) return; if (made + line.length > 3500 && !live.length) fresh(); else if (made + line.length > 4000) return; shown = line;
        const { bodies } = glyphBodies(font, (i) => fonts.entryFor(i), { text: line, size, color }); for (const b of bodies) {
            const id = world.addBox({ type: "kinematic", pos: [startX(lane, b.centre[0] + 0.1), b.centre[1] + DROP, 0], half: [b.half[0] * 0.75, b.half[1], b.half[2]], density: 1 }); world.setFriction(id, 0); made++;
            const draw = new SlugDeviceBatch(fonts); draw.setBuilt(b.built); live.push({ id, draw }); } }
    function frame(now) {
        if (dead) return; raf = requestAnimationFrame(frame); const d = Math.min(2, devicePixelRatio || 1), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (!w || !h) return;
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } lane = laneFor(w, h);
        owed = Math.min(0.1, owed + (last ? (now - last) / 1000 : 0)); last = now; let xf = world.readTransforms();
        while (owed >= TICKER.dt) { owed -= TICKER.dt; const was = live; live = drive(world, live, speed, lane, xf); for (const b of was) if (b.gone) b.draw.destroy(); world.step(TICKER.dt, TICKER.substeps); xf = world.readTransforms(); }
        if (!live.length || Math.max(...live.map((b) => xf[b.id * 7])) < lane - 0.6) { enter(); xf = world.readTransforms(); }   // the next line follows the last one in
        const PV = cameraFor(w, h, VIEW); device.frame(({ pass }) => { pass.clear(back); for (const b of live) if (xf[b.id * 7] < lane + 0.2) b.draw.draw(pass, bodyRows(PV, xf, b.id), [w, h]); });
    }
    raf = requestAnimationFrame(frame);
    return { say(t) { const c = clean(t); if (c) line = c; return line; }, get text() { return shown; }, get letters() { return live.length; }, backend: device.backend,
        /** each letter on the strip: [x, y, how far it leans from upright, 0..1] */
        state() { const xf = world.readTransforms(); return live.map((b) => { const o = b.id * 7; return [xf[o], xf[o + 1], 1 - Math.abs(xf[o + 6])]; }); },
        destroy() { dead = true; cancelAnimationFrame(raf); for (const b of live) b.draw.destroy(); live = []; if (world) world.destroy(); world = null; try { fonts.destroy(); } catch (e) {} } };
}
