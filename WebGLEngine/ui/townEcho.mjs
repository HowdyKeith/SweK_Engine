// WebGLEngine/ui/townEcho.mjs -- 2026-12-28 -- YOUR SCANNED ROOM HEARD: voices and claps in it have its echo (world/roomEcho.mjs says how that is found), and Ada and Bo can be asked in to talk there.
//
// A voice has the echo when whoever speaks and you are both in the house. A BROWSER'S OWN VOICE CANNOT BE GIVEN ONE: a page never gets hold of its sound. So in your room Ada and Bo speak with this computer's voice
// (/tts/speak, what the town's films use); where it has none they speak as ever, and the panel says so. Gate: tools/ship/roomEcho-selfcheck.mjs.
// THE CLAP TEST (2026-12-28, Keith: "add clap test"): you clap three times in the real room and audio/roomRing.mjs finds how long it rings; the echo is then set to that. The microphone is open only while the button says so, a
// recording can be given instead, and what is heard is looked at in this page and thrown away. The town is silent meanwhile, or it would hear itself. Gate: tools/ship/roomRing-selfcheck.mjs.
"use strict";
import { openEar, ringOf } from "../audio/roomRing.mjs";
import { KINDS, MINE, fanOf, impulse, kindOf, roomOf, takesOf, within } from "../world/roomEcho.mjs";
import { toHouse } from "../world/roomSolid.mjs";
import { mapOf } from "../world/roomSurface.mjs";

const CLAPS = 3, WAIT = 25;   // how many are asked for; seconds the microphone is open at most
const CELL = 0.1, EAR = 1.6, FADE = 0.12, AWAY = 14;   // metres of a cell, of an ear's height; seconds; metres after which guests go home

/** room: ui/townRoom.mjs's. noise: world/townScene.mjs's sounds. folk(): Ada and Bo. blocked(x, z). yaw(): the way one looks. busy(): why nobody can be asked in now, or ""; loud(): why it is not quiet enough to listen, or "". */
export function createTownEcho({ room, noise, data = {}, me = () => null, folk = () => [], blocked = () => false, yaw = () => 0, busy = () => "", loud = () => "", taken = () => false, back = () => {}, hear = openEar }) {
    const maps = new WeakMap(); let making = false, fan = null, was = "", due = 0, graph = null, held = null, away = [], mute = false, tuned = "", fans = 0, ear9 = null, asking = 0, by = hear;
    const takes = () => room.place.heard?.takes || null, kind = () => kindOf(room.place.echo, takes()), at = (p) => { const f = room.frame(), [x, z] = toHouse(p.x, p.z, f); return [x, EAR, z]; }, inside = (p) => { if (!p || p.aboard || !room.rooms.length || !room.group.visible) return false; const [x, , z] = at(p); return !!within(room.rooms, x, z); };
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
        const g = graph, k = kind(), s = at(source), ok = k !== "none" && fan && inside(source), key = ok ? [fan.id, k, k === MINE ? takes() : "", Math.round(2 * s[0]), Math.round(2 * s[2])].join() : ""; if (key === tuned) return ok; tuned = key; const t = g.ac.currentTime, old = g.wet; g.wet = null;
        if (old) { old.gain.gain.setTargetAtTime(0, t, FADE / 3); setTimeout(() => { try { g.into.disconnect(old.conv); } catch (e) {} old.conv.disconnect(); old.gain.disconnect(); }, 1000 * FADE + 200); }
        if (!ok) { g.dry.gain.setTargetAtTime(1, t, FADE / 3); return false; } const how = roomOf(fan, k, takes()), ir = impulse(fan, how, { rate: g.ac.sampleRate, ear: fan.ear, source: s, yaw: yaw(), rand: Math.random }), buf = g.ac.createBuffer(2, ir.left.length, g.ac.sampleRate); buf.copyToChannel(ir.left, 0); buf.copyToChannel(ir.right, 1);
        const conv = g.ac.createConvolver(), gain = g.ac.createGain(), all = 1 / Math.sqrt(1 + ir.energy); conv.normalize = false; conv.buffer = buf; gain.gain.setValueAtTime(old ? 0 : all, t); gain.gain.setTargetAtTime(all, t, FADE / 3); g.dry.gain.setTargetAtTime(all, t, old ? FADE / 3 : 0.001); g.into.connect(conv).connect(gain).connect(noise.out); g.wet = { conv, gain }; data.echoOf = how.t60.toFixed(2); return true;
    }
    /** What a sound made by `body` should be played into, or null where it has no echo. */
    function door(body) { if (kind() === "none" || !inside(me()) || !inside(body) || !listen() || !wires()) return null; return tune(body) ? graph.into : null; }
    noise.place = () => door(me());   // a clap of your own hands
    function clap() { noise.start(); if (noise.context && noise.context.state === "suspended") noise.context.resume(); const m = me(); if (!m) return; const p = { x: m.x + 0.9 * Math.sin(m.head), z: m.z + 0.9 * Math.cos(m.head) }; const to = door(inside(p) ? p : m); noise.clap(to || undefined); data.echoClap = to ? "echo" : "plain"; }

    // ---- the real room, clapped in
    /** What was heard, made the house's own. Measured for the room you stand in here, or the one that is picked. */
    async function match(got) {
        for (let i = 0; i < 40 && room.rooms.length && !mapped(); i++) { await make(); if (!mapped()) await new Promise((f) => setTimeout(f, 250)); } if (!room.rooms.length || !mapped()) return false; const m = me(), r = room.picked !== undefined && room.rooms[room.picked] || room.rooms[0], here = fanOf(whole(), inside(m) ? at(m) : [r.at.x, EAR, r.at.z]); if (!here) return false;
        room.set({ echo: MINE, heard: { takes: takesOf(here, got.t60), t60: got.t60[1] } }); data.echoHeard = got.t60[1].toFixed(2); draw(); say(`Your room rings for ${got.t60[1].toFixed(got.t60[1] < 1 ? 2 : 1)} s, and the echo is set to that. \u201cClap in it\u201d lets you compare.`); return true;
    }
    const hush = (on) => { for (const o of [noise.out, noise.shown]) if (o) o.gain.setTargetAtTime(on ? 0 : 1, o.context.currentTime, 0.02); };
    function deaf() { asking++; if (ear9) { ear9.stop(); ear9 = null; hush(false); delete data.echoEar; } draw(); }
    async function clapTest() {
        if (ear9 || data.echoEar) { deaf(); return say(""); } const no = loud(); if (no) return say(no); const mine = ++asking; data.echoEar = "asking"; draw(); let ear; try { ear = await by(); } catch (e) { if (mine === asking) { delete data.echoEar; draw(); say("Your microphone cannot be used: " + String((e && e.message) || e).replace(/\.$/, "") + "."); } return; } if (mine !== asking) return ear.stop();
        ear9 = ear; data.echoEar = "on"; hush(true); draw(); const said = (n) => `Listening. In your real room, a step or two from the microphone, clap ${CLAPS} times, hard, and let each one die away.${n ? ` Heard: ${n}.` : ""}`; say(said(0)); let got = null, was = 0; while (mine === asking) {
            await new Promise((r) => setTimeout(r, 400)); if (mine !== asking) return; got = ringOf(ear.all(), ear.rate); if (got.claps.length !== was) say(said(was = got.claps.length)); if ((got.t60 && got.same >= CLAPS) || ear.seconds > WAIT || loud()) break; }
        if (mine !== asking) return; const clean = ear.clean; deaf(); if (got.t60) { if (await match(got)) { if (!clean) say(told.textContent + " This browser cleans what the microphone hears, so it may really be longer."); } else say("The room could not be measured here. Try again in a moment."); } else say(got.why);
    }
    async function fromFile(f) { deaf(); if (f.size > 200e6) return say("That recording is too large."); say("Listening to the recording\u2026"); let ac = null; try { ac = new AudioContext(); const b = await ac.decodeAudioData(await f.arrayBuffer()), got = ringOf(b.getChannelData(0).subarray(0, 60 * b.sampleRate), b.sampleRate); if (got.t60) await match(got); else say(got.why); } catch (e) { say("This browser cannot hear that file."); } finally { if (ac) ac.close().catch(() => {}); } }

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
    const pick = $("select", { ariaLabel: "What your house is like inside" }, new Option("no echo", "none"), ...Object.entries(KINDS).map(([k, v]) => new Option(v.label, k))), says = $("p", { className: "note" }), told = $("p", { className: "note", hidden: true }), guests = btn("", () => { ask(); back(); }), test = btn("", () => clapTest()), file = $("input", { type: "file", accept: "audio/*,video/*", ariaLabel: "A recording of claps in your real room" }); file.onchange = () => { const f = file.files[0]; file.value = ""; if (f) fromFile(f); }; told.setAttribute("role", "status"); pick.onchange = () => { room.set({ echo: pick.value }); draw(); };
    const panel = $("div", { hidden: true }, $("p", { className: "note" }, $("b", { textContent: "How it sounds" })), $("label", {}, $("span", { textContent: "it is" }), pick), says, $("div", { className: "row" }, btn("Clap in it", () => clap()), guests), $("div", { className: "row" }, test), $("label", {}, $("span", { textContent: "or a recording of claps" }), file), told); const say = (t) => { told.textContent = t || ""; told.hidden = !t; data.echoSays = t || ""; };
    function draw() {
        const k = kind(), on = room.rooms.length > 0, h = room.place.heard, own = pick.querySelector(`[value=${MINE}]`), words = h ? `as you clapped it: ${h.t60.toFixed(h.t60 < 1 ? 2 : 1)} s` : ""; panel.hidden = !on; if (!takes()) own?.remove(); else if (!own) pick.add(new Option(words, MINE)); else if (own.textContent !== words) own.textContent = words;
        test.textContent = data.echoEar ? "Stop listening" : "Match my real room: clap test"; test.setAttribute("aria-pressed", String(!!data.echoEar)); if (document.activeElement !== pick) pick.value = k; guests.textContent = away.length ? "Send Ada and Bo home" : "Ask Ada and Bo in"; const how = fan && k !== "none" ? roomOf(fan, k, takes()) : null; data.roomEcho = how ? how.t60.toFixed(2) : "";
        const t = !on || k === "none" ? "" : (how ? `Where you stand a sound takes ${how.t60 < 0.95 ? how.t60.toFixed(1) + " s" : how.t60.toFixed(1) + " s, which is long,"} to die away.` : "Go into the house to hear it.") + " Holes in the scan count as walls; doorways let sound out." + (mute ? " This computer has no voice of its own, so Ada and Bo sound as they do outside." : ""); if (says.textContent !== t) says.textContent = t;
    }
    draw();
    return {
        panel, door, clap, ask, home, inside, clapTest, fromFile, deaf, /** For the gate: what stands in for the microphone. */ use(o) { by = o.hear || by; }, get fan() { return fan; }, get graph() { return graph; }, get guests() { return away.map((a) => a.b); }, get kind() { return kind(); },
        /** For as long as `body` speaks: the echo goes with you both. */ hold(body) { held = body; }, release(body) { if (held === body) held = null; },
        /** Whether this computer had a voice when it was asked for one. */ voice(ok) { if (mute !== !ok) { mute = !ok; draw(); } },
        step(dt) { if (data.echoEar && panel.offsetParent === null) { deaf(); say(""); } due -= dt; if (due > 0) return; due = 0.4; if (away.length) { const m = me(); if (taken() || !room.rooms.length || (m && Math.hypot(m.x - away[0].b.x, m.z - away[0].b.z) > AWAY)) home(); } listen(); if (held && graph) tune(held); draw(); },
        leave() { deaf(); if (graph) { graph.into.disconnect(); graph = null; } noise.place = null; },
    };
}
