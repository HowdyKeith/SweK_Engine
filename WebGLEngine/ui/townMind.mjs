// WebGLEngine/ui/townMind.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- THE GPU BRAIN'S STATUE FOR THE TOWN'S PAGE: asks its bridge, or the friend's whose town you are in, what the brain is mapping, and has world/townMindScene.mjs draw it.
//
// Once a second while you are near enough to see it, every ten seconds otherwise, and never two questions at once. Gate: tools/ship/townMind-selfcheck.mjs.
"use strict";
import { MIND, byMind, heardMind, hintOf } from "../world/townMind.mjs"; const SEEN = 1000, FAR = 10000 /* with the robots about: AWAKE */, AWAKE = 1500;
export async function createTownMindUi({ scene, me, data = {}, member = () => null, live = () => true, still = false, ground = 0.4, heard = () => {}, fetcher = (...a) => fetch(...a) }) {
    const { createMindScene } = await import("../world/townMindScene.mjs"), room = createMindScene(scene, { ground, still }), clock = () => performance.now(); let rev = null, asked = -1e9, at = null, busy = false, town = false; const far = () => { const p = me(); return Math.hypot(p.x - MIND.x, p.z - MIND.z); };
    async function look() {
        const m = member(), here = m ? m.door + m.room : ""; if (busy || (m && !m.in)) return; busy = true; asked = clock();
        try { const j = heardMind(await (await fetcher(`${m ? m.door : ""}/town/mind${rev === null ? "" : "?rev=" + rev}`, { cache: "no-store", headers: m ? { "X-Town-Room": m.room, "X-Town-Key": m.key } : {} })).json()), now = member(); if (here === (now ? now.door + now.room : "")) { const o = j.ok ? j : { state: "off", map: null, same: false }; rev = j.ok ? j.rev : null; if (!o.same) town = !!o.ground; heard(o); room.show(o); data.gpuMind = o.state; } } catch (e) {} busy = false;
    }
    return { room, look, get state() { return room.state; },
        step(dt) { const m = member(), here = m ? m.door + m.room : "", d = far(); if (here !== at) { at = here; rev = null; asked = -1e9; town = false; heard({ state: "off", same: false }); room.show({ state: "off", map: null, same: false }); } if (live() && clock() - asked > (d < MIND.wake ? SEEN : town ? AWAKE : FAR)) look(); room.step(dt, d); },
        hint: () => (byMind(me()) ? hintOf(room.state, town) : "") };
}
