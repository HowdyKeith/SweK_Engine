// WebGLEngine/ui/flyRideDeck.mjs -- 2026-12-29 -- RIDING WITH THE FLY IN A HEADSET, THE PART THAT IS THE SAME IN EVERY GAME: the seat (world/flyRide.mjs), the board and the spots you point at (ui/flyRideBoard.mjs), the sound (ui/flySound.mjs), the lenses
// (ui/flyRideView.mjs), and in which order they are drawn. The voxel world has it (ui/voxelFlyHere.mjs) and Quake (ui/flyQuakeRide.mjs). Keith: "Both" and "2 through 6" (4: ride along in Quake).
//   createRideDeck(gl, { leave(), meets(from, way) -> { spot, dot, ... } or null, call(hit) -> whether the fly goes there, next() and many(): another fly to ride with, and whether there is one })
//     everything is in blocks, y up, a block as long as a metre of yours. meets: the first thing from there along `way`; spot: where, dot: a little before it, to be seen
//   start({ eyes, calm, lenses }), press("select" or "squeeze", whose), picture({...}) for each picture, end() -> what to say about the ride
// Gates: tools/ship/flyRide-selfcheck.mjs, tools/ship/flyQuakeRide-selfcheck.mjs.
"use strict";
import { LEVELS, createPace, createRide } from "../world/flyRide.mjs"; import { createRideView } from "./flyRideView.mjs"; import { createRideBoard } from "./flyRideBoard.mjs"; import { createFlySound } from "./flySound.mjs"; import { stateOf } from "./flyBody.mjs";
const pointing = ({ x, y, z, w }) => [-2 * (x * z + w * y), -2 * (y * z - w * x), -(1 - 2 * (x * x + y * y))], less = (a, b) => a.map((v, i) => v - b[i]), REACH = 60;
export function createRideDeck(gl, { leave, meets, call, next = null, many = () => false }) {
    let trip = null, lenses = true, loud = true, pace = null, had = null, board = null, over = null, sound = null, rays = [], spot = null, rode = 0; const hush = () => { if (sound) sound.end(); sound = null; };
    /** What a hand points at, or null. Looking out through its eyes your hand is under them, and so in the ground it sits on: then the same way is asked from your eyes, and then from the fly (from: null). */
    const at = (r) => { const a = trip.place(r.o), way = less(trip.place(r.o.map((v, i) => v + REACH * r.d[i])), a); for (const from of [a, trip.at, null]) { const m = meets(from, way); if (m !== "inside") return m; } return null; };
    return {
        get trip() { return trip; }, get lenses() { return lenses; }, get pace() { return pace; }, /** Asked once a ride: asking makes the page wait for the graphics card. */ get had() { return had; },
        start({ eyes, calm, lenses: l, back: sit }) { trip = createRide({ eyes, calm, back: sit }); lenses = l; spot = null; rode = 0; rays = []; /* made now, for a page may only sound when somebody presses */ hush(); try { sound = createFlySound(new AudioContext()); } catch (e) { sound = null; } return trip; },
        /** A trigger or a pinch, from: whose. On the board it is that button, elsewhere it calls the fly to what is pointed at. The grip: its lenses, or none. */
        press(kind, from) {
            if (!trip) return; if (kind === "squeeze") { lenses = !lenses; return; } if (kind !== "select" || !trip.seat) return; const r = rays.find((x) => x.from === from) || rays[0]; if (!r) return;
            const b = board && board.hit(r.o, r.d); if (b) { if (b.id === "view") trip.swap(); else if (b.id === "lenses") lenses = !lenses; else if (b.id === "calm") trip.soothe(!trip.calm); else if (b.id === "sound") loud = !loud; else if (b.id === "next") next(); else if (b.id === "leave") leave(); return; }
            const m = at(r); if (m && call(m)) spot = { at: m.spot, t: performance.now() };
        },
        /** One picture. views: an eye each, { camera, viewport, projection, eye }; head: where the head is; fly: { mid, eye, f, u }; going: whether it is on its way to where it was called; sparse: whether land can leave things out; land(cam, viewport, level, view) draws the place, body(cam, had) the fly in it. */
        picture({ views, layer, head, stick = 0, hz, hands = [], fly, clear, ground, going, wings, line, health, sparse = true, back, land, body }) {
            if (!trip) return false; const now = performance.now(), dt = rode ? (now - rode) / 1000 : 0; rode = now; if (!pace) { pace = createPace(hz || 72); if ("fixedFoveation" in layer) layer.fixedFoveation = 1; /* sharp where you look, coarser at the edge: the cheapest thing it can do */ had = stateOf(gl); } if (dt) pace.feed(1000 * dt);
            trip.step(fly, head, dt, { stick, ground, clear }); const h = [head.position.x, head.position.y, head.position.z]; rays = (hands.length ? hands : [{ from: null, position: head.position, orientation: head.orientation }]).map((k) => ({ from: k.from, o: [k.position.x, k.position.y, k.position.z], d: pointing(k.orientation) }));
            board = board || createRideBoard(gl); board.seat(trip.seat); board.more = !!next && many(); let hot = ""; const dots = [], far = (p, o) => Math.max(1, Math.hypot(...less(p, o))); for (const r of rays) { const b = board.hit(r.o, r.d); if (b) { hot = b.id || hot; dots.push([b.at, 0.03, [1, 1, 1]]); } else if (hands.length) { const m = at(r); if (m) { const p = trip.room(m.dot); dots.push([p, 0.025 * far(p, r.o), [1, 0.83, 0.47]]); } } }
            if (spot && (!going || now - spot.t > 12000)) spot = null; if (spot) { const p = trip.room(spot.at); dots.push([p, 0.05 * far(p, h) * (1 + 0.25 * Math.sin(now / 120)), [0.5, 1, 0.6]]); }
            board.show({ line: going ? "It comes where you called it." : line, health: Math.max(0, Math.ceil(health)), small: pace.fps ? `${pace.fps} of ${pace.hz} pictures a second${sparse ? `, ${LEVELS[pace.level]}` : ""}` : "Counting the pictures a second\u2026", on: { view: trip.eyes, lenses, calm: trip.calm, sound: loud && !!sound }, hot }); if (sound) sound.step({ on: wings, at: trip.room(fly.mid), head, speed: trip.speed, loud });
            over = over || createRideView(gl, had); const lens = trip.eyes && lenses, wipe = () => { gl.disable(gl.SCISSOR_TEST); gl.depthMask(true); gl.colorMask(true, true, true, true); gl.clearColor(back[0], back[1], back[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); };
            if (!lens) { gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer); wipe(); } else { over.into(layer, views[0].viewport); wipe(); }
            for (const e of views) {
                const cam = trip.carry(e.camera, had.depthFunc), v = lens ? over.into(layer, e.viewport) : e.viewport; gl.viewport(...v); gl.scissor(...v); gl.enable(gl.SCISSOR_TEST); if (trip.dim < 1) { land(cam, v, pace.level, e); if (!trip.eyes) body(cam, had); } if (lens) over.lenses(layer, e.viewport, e.projection, trip.dim, trip.rim); else over.shade(e.viewport, e.projection, trip.dim, trip.rim);
                /* the board and the spots are in your room, over everything */ const vp = e.camera.getViewProjMatrix(), E = e.camera.position, eye = [E.x, E.y, E.z]; board.draw(vp, had); for (const [p, size, col] of dots) board.dot(vp, p, eye, size, col, had);
            }
            gl.disable(gl.SCISSOR_TEST); return true;
        },
        end() { hush(); const p = pace, said = trip && p && p.fps ? `Your last ride: ${p.fps} pictures a second of the ${p.hz} your headset asks for${p.level ? `, with ${LEVELS[p.level]}` : ""}.${p.late > 0.2 ? " That was not smooth." : ""}` : ""; trip = pace = null; rode = 0; return said; },
    };
}
