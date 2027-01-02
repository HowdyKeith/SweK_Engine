// WebGLEngine/ui/townFriends.mjs -- 2026-12-24 -- THE PAGE'S SIDE OF ai-bridge/routes/town.js: says where you are, and moves the others smoothly between what it is told.
// 2026-12-27 -- `at` is the address of a friend's SweK engine whose town this is, anywhere: the steps then go there by way of this page's own bridge (ui/boxDoor.js), and everything else stays here.
"use strict";
import { createSteadyClock } from "./steadyClock.mjs"; import "./boxDoor.js";
export const EVERY = 200, LATE = 260;   // ms between steps, and how far behind the last word the others are drawn, so that there is always somewhere for them to be going
export const roomIn = (search) => { const r = new URLSearchParams(search).get("room") || ""; return /^[a-z0-9-]{3,24}$/.test(r) ? r : ""; };
/** What somebody pasted, as a town: { at, room } with at the engine's address, or null when it is no link to a town. */
export function townIn(link) { let u; try { u = new URL(String(link).trim()); } catch (e) { return null; } const room = roomIn(u.search); return room && /^https?:$/.test(u.protocol) && !u.username ? { at: u.origin, room } : null; }
export const newRoom = (rand = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n))) => [...rand(10)].map((b) => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
/** Where someone is between two words about them: a straight line, the short way round for the heading, and no guessing past the newest. */
export function between(a, b, t) {
    const k = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 1, mix = (p, q) => p + (q - p) * k, d = Math.atan2(Math.sin(b.head - a.head), Math.cos(b.head - a.head));
    return { x: mix(a.x, b.x), y: mix(a.y, b.y), z: mix(a.z, b.z), head: a.head + d * k, speed: k < 1 ? Math.hypot(b.x - a.x, b.z - a.z) / Math.max(0.001, (b.t - a.t) / 1000) : 0 };
}
/** where() -> { x, y, z, head, doing, aboard, hands, pose, name, avatar }. on: { came(p), left(p), said(p, text), trouble(why), asks() }, asks when that engine wants its password (login below). lab, screen: { out(folk), in(theirs, you, folk) }, the Physics Lab's yard (ui/townLab.mjs) and the big screen (ui/screenLink.mjs); voice the same for friends' microphones (ui/townVoice.mjs), and garden for the alien garden (world/townGarden.mjs). */
export function joinTown({ room, at = "", where, on = {}, lab = null, screen = null, voice = null, garden = null, fetcher = (...a) => fetch(...a), clock = () => performance.now(), every = EVERY, key = newRoom() + newRoom() }) {
    const door = globalThis.boxDoor(at), folk = new Map(), steady = createSteadyClock(); let you = 0, since, saying = "", busy = false, off = false, bad = 0;
    async function step(leave = false) {
        if (busy && !leave) return; busy = true; const say = saying; try {
            const r = await fetcher(door + "/town/step", { method: "POST", headers: { "Content-Type": "application/json" }, keepalive: leave, body: JSON.stringify({ room, key, ...where(), say, since, leave, ...(lab && !leave ? { lab: lab.out(folk) } : {}), ...(screen && !leave ? { screen: screen.out(folk) } : {}), ...(voice && !leave ? { voice: voice.out(folk) } : {}), ...(garden && !leave ? { garden: garden.out() } : {}) }) }), j = await r.json(); if (off) return; if (r.status === 401 && on.asks) on.asks(); if (!j.ok) throw new Error(j.error || "it answered " + r.status);
            if (saying === say) saying = ""; if (bad >= 3 && on.trouble) on.trouble(""); bad = 0; since = j.at; you = Number.isInteger(j.you) ? j.you : 0; const here = new Set(), t = clock();
            for (const p of j.folk) { here.add(p.n); const q = folk.get(p.n), now = { x: p.x, y: p.y, z: p.z, head: p.head, t }; if (!q) { const f = { ...p, a: now, b: now }; folk.set(p.n, f); if (on.came) on.came(f); } else { const was = between(q.a, q.b, t - LATE); q.hands = q.pose = q.game = q.street = q.voice = ""; Object.assign(q, p, { a: { ...was, t: t - LATE }, b: now }); } }
            for (const [n, q] of folk) if (!here.has(n)) { folk.delete(n); if (on.left) on.left(q); } for (const l of j.lines) if (on.said) on.said(folk.get(l.n) || { n: l.n, name: l.name }, l.text);
            if (lab) lab.in(j.lab || null, j.you, folk); if (screen) screen.in(j.screen || null, j.you, folk); if (voice) voice.in(j.voice || null, j.you, folk); if (garden) garden.in(j.garden || null);
        } catch (e) { if (++bad === 3 && !off && on.trouble) on.trouble(e.message || String(e)); } finally { busy = false; }
    }
    const go = async () => { if (off) return; await step(); if (!off) steady.after(bad ? Math.min(5000, every * 2 ** bad) : every, go); }; go();
    return { folk, room, key, door, /** Your number in this town, 0 until it has answered. */ get you() { return you; }, async login(password, name) { const r = await fetcher(door + "/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password, name }) }), j = await r.json(); if (j.ok) await step(); return j.ok ? "" : j.error || "it answered " + r.status; }, say(t) { saying = String(t).trim().slice(0, 200); }, at: (p, t = clock()) => between(p.a, p.b, t - LATE), step, leave() { if (off) return; off = true; steady.stop(); step(true); for (const q of folk.values()) if (on.left) on.left(q); folk.clear(); } };
}
