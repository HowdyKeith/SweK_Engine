// WebGLEngine/ui/roomLamps.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- YOUR REAL LAMPS IN YOUR SCANNED ROOMS, behind your own front door in my-town.html. The owner: "continue with real lights".
//
// The owner says of a room which of their real lamps is the one in it; from then on the lamp of that room is what the real one is: on or off, how bright, what colour. The lamps come from the bridge's /town/home (ai-bridge/townHome.js), as in Avatar Town.
//   followed   only the lamp that was chosen, only for the owner (a guest of the bridge gets nothing here), and only while one is at home or stands before the open door
//   switched   only by a press, and only after the owner has allowed it here (may, off until then). Dusk, or walking in, never switches a real lamp
//   honest     the room shows what the real lamp SAYS it is, not what was wished; when it does not answer that is told. One that cannot be asked (seen: false) is not followed: the room's own lamp leads
//   left out   whatever is guarded there (a freezer, a heater) cannot be chosen
// No picture in here. ask(body or null) and clock() can be given for a test. Gate: tools/ship/roomLamps-selfcheck.mjs.
"use strict";
import { createHome, lightOf } from "../world/townHome.mjs";
export const LAMPS = "voxelengine.myRoomLamps", IN = 2000, NEAR = 6000, NONE = 15000;
export const fits = (l) => !l.guard && l.can.includes("power") && ["light", "plug", "switch"].includes(l.kind);
const talk = async (body) => { const r = await fetch("/town/home", body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : { cache: "no-store" }), j = await r.json().catch(() => null); if (!j) throw new Error("the bridge answered " + r.status); return j; };

export function createRoomLamps({ store = null, ask = talk, clock = () => performance.now(), changed = () => {}, tell = () => {} } = {}) {
    let links = {}, may = false, asked = -1e9, due = [], flying = false, up = false, was = "", told = new Map();
    try { const q = JSON.parse(store && store.getItem(LAMPS)); if (q && typeof q === "object") { may = q.may === true; for (const [k, v] of Object.entries(q.links || {})) if (typeof v === "string") links[k] = v; } } catch (e) { /* then none */ }
    const keep = () => { try { if (store) store.setItem(LAMPS, JSON.stringify({ links, may })); } catch (e) { /* then only for now */ } }, soon = () => { const t = clock(); due = [300, 1100, 2600].map((d) => t + d); };
    const home = createHome({ send: async (w) => { try { return await ask(w); } finally { soon(); } } }), list = () => (up ? home.lamps.filter(fits) : []), find = (id) => list().find((l) => l.id === id) || null;
    async function look() {
        if (flying) return; flying = true; asked = clock(); try { const a = await ask(null); up = !!(a && a.ok && a.yours); if (up) home.take(a, clock()); } catch (e) { up = false; } finally { flying = false; }
        const now = JSON.stringify(list().map((l) => [l.id, l.name, l.on, l.here])); if (now !== was) { was = now; changed(); }
    }
    return {
        look, get list() { return list(); }, get may() { return may; }, set may(v) { may = !!v; keep(); changed(); }, linked: (room) => links[room] || "",
        link(room, id) { if (id) links[room] = id; else delete links[room]; keep(); if (id) look(); changed(); },
        /** What the real lamp of a room says: { id, name, seen, on, much, rgb }, or null when none is chosen or it cannot be reached. */
        of(room) { const l = links[room] && find(links[room]); if (!l || !l.here) return null; const g = l.kind === "light" ? lightOf(l) : { rgb: [1, 0.76, 0.5], much: l.on ? 1 : 0 }; return { id: l.id, name: l.name, seen: l.seen !== false, on: !!l.on, much: g.much, rgb: g.rgb }; },
        /** Asks the real lamp of a room to go on or off. False: there is none, or the owner has not allowed it. */
        press(room, on) { const l = may && links[room] && find(links[room]); if (!l || !l.here) return false; told.delete(l.id); return home.want(l.id, "power", !!on, clock()); },
        /** where: "in", "near" the open door, or "" away. Many times a second. */
        step(where) {
            const now = clock(), some = Object.keys(links).length; if (where && !(some && where === "near" ? now - asked < NEAR : some || where === "in" ? now - asked < (some && up ? IN : NONE) : true)) look(); else if (due.length && now > due[0]) { while (due.length && now > due[0]) due.shift(); look(); }
            home.step(now); for (const l of home.view(now)) if (l.note && told.get(l.id) !== l.note) { told.set(l.id, l.note); tell(`${l.name}: ${l.note}.`); }
        },
    };
}
