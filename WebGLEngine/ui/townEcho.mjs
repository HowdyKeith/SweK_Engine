// WebGLEngine/ui/townEcho.mjs -- 2026-12-28 -- YOUR SCANNED ROOM HEARD: voices and claps in it have its echo (world/roomEcho.mjs says how that is found), and Ada and Bo can be asked in to talk there.
//
// A voice has the echo when whoever speaks and you are both in the house. A BROWSER'S OWN VOICE CANNOT BE GIVEN ONE: a page never gets hold of its sound. So in your room Ada and Bo speak with this computer's voice
// (/tts/speak, what the town's films use); where it has none they speak as ever, and the panel says so. Nothing is recorded and no microphone is used. Gate: tools/ship/roomEcho-selfcheck.mjs.
"use strict";
import { KINDS, fanOf, impulse, kindOf, roomOf, within } from "../world/roomEcho.mjs";
import { toHouse } from "../world/roomSolid.mjs";
import { mapOf } from "../world/roomSurface.mjs";

const CELL = 0.1, EAR = 1.6, FADE = 0.12, AWAY = 14;   // metres of a cell, of an ear's height; seconds; metres after which guests go home

/** room: ui/townRoom.mjs's. noise: world/townScene.mjs's sounds. folk(): Ada and Bo. blocked(x, z). yaw(): the way one looks. busy(): why nobody can be asked in now, or "". */
export function createTownEcho({ room, noise, data = {}, me = () => null, folk = () => [], blocked = () => false, yaw = () => 0, busy = () => "", taken = () => false, back = () => {} }) {
    const maps = new WeakMap(); let making = false, fan = null, was = "", due = 0, graph = null, held = null, away = [], mute = false, tuned = "", fans = 0;
    const kind = () => kindOf(room.place.echo), at = (p) => { const f = room.frame(), [x, z] = toHouse(p.x, p.z, f); return [x, EAR, z]; }, inside = (p) => { if (!p || p.aboard || !room.rooms.length || !room.group.visible) return false; const [x, , z] = at(p); return !!within(room.rooms, x, z); };
    const keyOf = (r) => JSON.stringify(r.doors), mapped = () => room.rooms.every((r) => maps.get(r.soup)?.key === keyOf(r)), whole = () => room.rooms.map((r) => ({ map: maps.get(r.soup).map, size: r.size, at: r.at, doors: r.doors }));
    async function make() { if (making) return; making = true; try { for (const r of [...room.rooms]) { const key = keyOf(r); if (maps.get(r.soup)?.key !== key) maps.set(r.soup, { key, map: await mapOf(r.soup, { cell: CELL, doors: r.doors, pause: () => new Promise((f) => setTimeout(f, 0)) }) }); } } finally { making = false; } }
    /** Listens anew where you are, when you or the walls have moved. */
    function listen() {
        if (!inside(me())) { fan = null; was = ""; return null; } if (!mapped()) { make(); return fan; } const ear = at(me()), key = JSON.stringify(room.rooms.map((r) => [r.id, r.at, r.doors])); if (fan && was === key && Math.hypot(ear[0] - fan.ear[0], ear[2] - fan.ear[2]) < 0.7) return fan;
        was = key; fan = fanOf(whole(), ear); if (fan) { fan.ear = ear; fan.id = ++fans; } return fan;
    }

    // ---- the sound: into `into`; from there as it is, and through one of two rooms, so that a new one comes in softly
    function wires() { noise.start(); const ac = noise.context; if (!ac) return null; if (!graph) { const into = ac.createGain(), dry = ac.createGain(); into.connect(dry).connect(noise.out); graph = { ac, into, dry, wet: null }; } return graph; }
    function tune(source) {
        const g = graph, k = kind(), s = at(source), ok = k !== "none" && fan && inside(source), key = ok ? [fan.id, k, Math.round(2 * s[0]), Math.round(2 * s[2])].join() : ""; if (key === tuned) return ok; tuned = key; const t = g.ac.currentTime, old = g.wet; g.wet = null;
        if (old) { old.gain.gain.setTargetAtTime(0, t, FADE / 3); setTimeout(() => { try { g.into.disconnect(old.conv); } catch (e) {} old.conv.disconnect(); old.gain.disconnect(); }, 1000 * FADE + 200); }
        if (!ok) { g.dry.gain.setTargetAtTime(1, t, FADE / 3); return false; } const how = roomOf(fan, k), ir = impulse(fan, how, { rate: g.ac.sampleRate, ear: fan.ear, source: s, yaw: yaw(), rand: Math.random }), buf = g.ac.createBuffer(2, ir.left.length, g.ac.sampleRate); buf.copyToChannel(ir.left, 0); buf.copyToChannel(ir.right, 1);
        const conv = g.ac.createConvolver(), gain = g.ac.createGain(), all = 1 / Math.sqrt(1 + ir.energy); conv.normalize = false; conv.buffer = buf; gain.gain.setValueAtTime(old ? 0 : all, t); gain.gain.setTargetAtTime(all, t, FADE / 3); g.dry.gain.setTargetAtTime(all, t, old ? FADE / 3 : 0.001); g.into.connect(conv).connect(gain).connect(noise.out); g.wet = { conv, gain }; data.echoOf = how.t60.toFixed(2); return true;
    }
    /** What a sound made by `body` should be played into, or null where it has no echo. */
    function door(body) { if (kind() === "none" || !inside(me()) || !inside(body) || !listen() || !wires()) return null; return tune(body) ? graph.into : null; }
    noise.place = () => door(me());   // a clap of your own hands
    function clap() { noise.start(); if (noise.context && noise.context.state === "suspended") noise.context.resume(); const m = me(); if (!m) return; const p = { x: m.x + 0.9 * Math.sin(m.head), z: m.z + 0.9 * Math.cos(m.head) }; const to = door(inside(p) ? p : m); noise.clap(to || undefined); data.echoClap = to ? "echo" : "plain"; }

    // ---- Ada and Bo, asked in
    function seats(m, n) {
        const out = []; for (const far of [1.3, 1.7, 1.05, 2.2]) for (const a of [-0.5, 0.5, 0, -1, 1, -1.6, 1.6, 2.3, -2.3, 3.14]) {
            const x = m.x + far * Math.sin(m.head + a), z = m.z + far * Math.cos(m.head + a); if (!inside({ x, z }) || blocked(x, z) || out.some((q) => Math.hypot(q.x - x, q.z - z) < 1)) continue; let clear = true; for (let k = 0.2; k < 1 && clear; k += 0.1 / far) clear = !room.solid(m.x + (x - m.x) * k, m.z + (z - m.z) * k); if (clear) out.push({ x, z }); if (out.length === n) return out;
        } return out;
    }
    const put = (b, p) => { b.x = p.x; b.z = p.z; if (b.floor !== undefined) b.floor = null; };
    function ask() {
        if (away.length) return home(); const no = busy(), m = me(); if (no) return say(no); if (!inside(m)) return say("Go into your house first: \u201cTake me there\u201d."); const two = folk(), at9 = seats(m, two.length); if (!two.length || at9.length < two.length) return say("There is no room for them beside you. Stand somewhere with more floor."); away = two.map((b) => ({ b, x: b.x, z: b.z, head: b.head }));
        two.forEach((b, i) => { put(b, at9[i]); b.head = Math.atan2(m.x - b.x, m.z - b.z); b.want = null; }); data.roomGuests = String(two.length); say("They are here. Go up to one and press Enter to talk."); draw(); return true;
    }
    function home() { for (const { b, x, z, head } of away) { put(b, { x, z }); b.head = head; b.want = null; } away = []; delete data.roomGuests; say(""); draw(); return false; }

    // ---- the panel, under My room's
    const $ = (tag, more = {}, ...kids) => { const e = Object.assign(document.createElement(tag), more); e.append(...kids); return e; }, btn = (t, onclick) => $("button", { type: "button", textContent: t, onclick });
    const pick = $("select", { ariaLabel: "What your house is like inside" }, new Option("no echo", "none"), ...Object.entries(KINDS).map(([k, v]) => new Option(v.label, k))), says = $("p", { className: "note" }), told = $("p", { className: "note", hidden: true }), guests = btn("", () => { ask(); back(); }); told.setAttribute("role", "status"); pick.onchange = () => { room.set({ echo: pick.value }); draw(); };
    const panel = $("div", { hidden: true }, $("p", { className: "note" }, $("b", { textContent: "How it sounds" })), $("label", {}, $("span", { textContent: "it is" }), pick), says, $("div", { className: "row" }, btn("Clap in it", () => clap()), guests), told); const say = (t) => { told.textContent = t || ""; told.hidden = !t; data.echoSays = t || ""; };
    function draw() {
        const k = kind(), on = room.rooms.length > 0; panel.hidden = !on; if (document.activeElement !== pick) pick.value = k; guests.textContent = away.length ? "Send Ada and Bo home" : "Ask Ada and Bo in"; const how = fan && k !== "none" ? roomOf(fan, k) : null; data.roomEcho = how ? how.t60.toFixed(2) : "";
        const t = !on || k === "none" ? "" : (how ? `Where you stand a sound takes ${how.t60 < 0.95 ? how.t60.toFixed(1) + " s" : how.t60.toFixed(1) + " s, which is long,"} to die away.` : "Go into the house to hear it.") + " Holes in the scan count as walls; doorways let sound out." + (mute ? " This computer has no voice of its own, so Ada and Bo sound as they do outside." : ""); if (says.textContent !== t) says.textContent = t;
    }
    draw();
    return {
        panel, door, clap, ask, home, inside, get fan() { return fan; }, get graph() { return graph; }, get guests() { return away.map((a) => a.b); }, get kind() { return kind(); },
        /** For as long as `body` speaks: the echo goes with you both. */ hold(body) { held = body; }, release(body) { if (held === body) held = null; },
        /** Whether this computer had a voice when it was asked for one. */ voice(ok) { if (mute !== !ok) { mute = !ok; draw(); } },
        step(dt) { due -= dt; if (due > 0) return; due = 0.4; if (away.length) { const m = me(); if (taken() || !room.rooms.length || (m && Math.hypot(m.x - away[0].b.x, m.z - away[0].b.z) > AWAY)) home(); } listen(); if (held && graph) tune(held); draw(); },
        leave() { if (graph) { graph.into.disconnect(); graph = null; } noise.place = null; },
    };
}
