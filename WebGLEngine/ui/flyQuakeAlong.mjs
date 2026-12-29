// WebGLEngine/ui/flyQuakeAlong.mjs -- 2026-12-29 -- RIDING ALONG IN SOMEBODY ELSE'S QUAKE. One computer plays, with the fly and its brain; a headset or a phone has the same game on its own screen, sits where it likes and looks where it likes. Keith: "2 through 6" (4: a friend rides along).
//   HOW: Quake can write down what its server says to its picture and show it later, that is what its demos are. Here it is not written down but passed on at once (ai-bridge/quakeAlong.js), with where the fly is beside it. Whoever rides along thinks nothing and reads nothing back
//   from its graphics card, which is what the ride costs most: so this is also the light way for a headset, and the lamps of the house, which hang on the computer's page, go on.
//   createTap({ stance, call, post }) -> { on, share(yes), take(kind, bytes), watchers, said }     on the computer that plays: every message of the game goes through take()
//   ride({ fly, game, address }): the page that rides along (?-along)
//   pack, createSplitter, bufferOf: the records, pure. Gate: tools/ship/flyQuakeAlong-selfcheck.mjs.
/* global CL, SV, Mod, NET, Host, SCR, Key, S */
"use strict";
export const BEGIN = 1, KEEP = 2, PASS = 3, FEW = 16, EVERY = 40, IDLE = 1000, LATE = 0.35;   // numbers of the fly with each message; ms between two parcels, and while nobody watches; seconds it may lag before it hurries
const BITS = ["dead", "aloft", "walking", "firing", "lame", "going"];
/** A record: its length, its kind, and for a message the fly and the message. s: { t, at, f, u, eye, health, turn, dead, ... } or null. */
export function pack(kind, s = null, bytes = null) {
    if (!bytes) { const b = new Uint8Array(5); new DataView(b.buffer).setUint32(0, 1, true); b[4] = kind; return b; } const b = new Uint8Array(5 + 4 * FEW + bytes.length), d = new DataView(b.buffer); d.setUint32(0, b.length - 4, true); b[4] = kind;
    if (s) [1 + 2 * BITS.reduce((a, k, i) => a + (s[k] ? 1 << i : 0), 0), s.t, ...s.at, ...s.f, ...s.u, ...s.eye, s.health, s.turn].forEach((v, i) => d.setFloat32(5 + 4 * i, v, true)); b.set(bytes, 5 + 4 * FEW); return b;
}
/** Takes the stream in whatever pieces it comes; gives [{ kind, fly, bytes }]. */
export function createSplitter() {
    let rest = new Uint8Array(0); return (piece) => {
        const b = new Uint8Array(rest.length + piece.length); b.set(rest); b.set(piece, rest.length); const d = new DataView(b.buffer), out = []; let at = 0;
        while (at + 5 <= b.length) { const n = d.getUint32(at, true); if (at + 4 + n > b.length) break; const kind = b[at + 4], o = { kind, fly: null, bytes: null }; if (n > 4 * FEW) { const v = Array.from({ length: FEW }, (_, i) => d.getFloat32(at + 5 + 4 * i, true)); if (v[0]) { const bits = (v[0] - 1) / 2; o.fly = { t: v[1], at: v.slice(2, 5), f: v.slice(5, 8), u: v.slice(8, 11), eye: v.slice(11, 14), health: v[14], turn: v[15], ...Object.fromEntries(BITS.map((k, i) => [k, !!(bits >> i & 1)])) }; } o.bytes = b.slice(at + 5 + 4 * FEW, at + 4 + n); } out.push(o); at += 4 + n; } rest = b.slice(at); return out;
    };
}
/** Where the fly is between two messages. */
export function between(a, b, t) { if (!a || !b || b.t <= a.t || Math.hypot(...b.at.map((v, i) => v - a.at[i])) > 200) return b || a; const k = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))), mix = (p, q) => p.map((v, i) => v + (q[i] - v) * k), way = (p, q) => { const v = mix(p, q), l = Math.hypot(...v); return l > 0.2 ? v.map((x) => x / l) : q; }; return { ...b, at: mix(a.at, b.at), eye: mix(a.eye, b.eye), f: way(a.f, b.f), u: way(a.u, b.u) }; }

/** On the computer that plays. What a late rider needs is kept from the first message of a level on, whether or not it is shared; nothing leaves the page before share(true). post(records) -> the relay's answer. */
export function createTap({ stance, call = () => {}, post, now = () => performance.now() }) {
    let kept = [], out = [], size = 0, on = false, busy = false, at = -1e12, watchers = 0, said = "", whole = false, tries = 0;
    const join = (l) => { const b = new Uint8Array(l.reduce((a, r) => a + r.length, 0)); let k = 0; for (const r of l) { b.set(r, k); k += r.length; } return b; };
    async function send() { busy = true; at = now(); const all = whole ? kept.slice() : out; out = []; whole = false; try { const r = await post(join(all)); if (!r || !r.ok) throw new Error((r && r.error) || "it did not answer"); watchers = r.watchers; tries = 0; said = watchers ? `${watchers} ride${watchers > 1 ? "" : "s"} along.` : "Nobody rides along yet."; for (const s of r.say || []) if (s.call) call(s.call.o, s.call.n); } catch (e) { tries++; whole = true; watchers = 0; said = `Riding along does not work just now: ${(e && e.message) || e}.`; } busy = false; }
    return {
        get on() { return on; }, get watchers() { return watchers; }, get said() { return said; }, get size() { return size; },
        share(yes) { if (yes === on) return; on = yes; whole = yes; out = []; watchers = 0; said = yes ? "Nobody rides along yet." : ""; },
        /** first: whether a level begins with it; keep: whether one who comes later needs it too. */
        take(bytes, first, keep) {
            if (bytes.length === 1) return; /* "goodbye", or nothing at all */ if (first) { kept = [pack(BEGIN)]; size = 0; out.push(kept[0]); } if (keep || (on && watchers)) { const r = pack(keep ? KEEP : PASS, stance(), bytes); if (keep) { kept.push(r); size += r.length; } if (on && !whole) out.push(r); } if (!on) out = [];
            if (on && !busy && now() - at >= (tries ? 3000 : watchers ? EVERY : IDLE)) send();
        },
    };
}

/** The messages that wait to be shown, and when each may be: as many as smooth out the network, and no more. */
export function bufferOf(late = LATE, each = 1 / 60) { const q = []; return { q, put: (m) => q.push(m), /** t: how far the picture is; m0: the time of the last message shown. */ next(ready, t, m0) { if (!q.length) return null; if (ready && t <= m0) { const last = q.at(-1).fly, behind = last && q[0].fly ? last.t - q[0].fly.t : q.length * each; if (behind < late) return null; } return q.shift(); } }; }

/** The page that rides along. game: ui/flyQuake.js's rideGame(). */
export async function ride({ game, from = "/quake/along/" }) {
    const { createQuakeRide } = await import("./flyQuakeRide.mjs"), buffer = bufferOf(); let on = false, a = null, b = null, told = "Waiting for somebody to play\u2026", over = false, heard = 0;
    const hull = () => CL.state.worldmodel.hulls[0], inside = (p) => SV.HullPointContents(hull(), hull().firstclipnode, p), shows = () => on && CL.cls.signon === 4 && !!CL.state.worldmodel && !!b, now9 = () => between(a, b, CL.state.time);
    /** The fly as the ride knows it, but it is somebody else's. */
    const fly = { rides: false, driving: true, chased: null, goal: null, came: 0, stance9: () => (shows() ? now9() : null), placed: () => (shows() ? now9().at : null), health9: () => (b ? b.health : 0), get aloft() { return !!b && b.aloft; }, get firing() { return !!b && b.firing; }, get walking() { return !!b && b.walking; }, get lame() { return !!b && b.lame; }, get left() { return b ? b.turn : 0; },
        call(o, n) { fetch(from + "say", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ call: { o, n } }) }).catch(() => {}); return true; } };
    const mine = { ...game, /* there is no server here: the level itself is asked, its doors are not */ reach(p, q) { const t = { fraction: 1, allsolid: true, startsolid: false, endpos: [...q], plane: { normal: [0, 0, 0], dist: 0 } }; SV.RecursiveHullCheck(hull(), hull().firstclipnode, 0, 1, p, q, t); return { fraction: t.fraction, endpos: [...t.endpos], normal: [...t.plane.normal], startsolid: t.startsolid === true && t.allsolid === true }; },
        dryTo(p, q) { const wet = (x) => { const c = inside(x); return c <= Mod.contents.water && c >= Mod.contents.lava; }, was = wet(p), N = 24; for (let k = 1; k <= N; k++) if (wet(p.map((v, i) => v + (q[i] - v) * k / N)) !== was) return (k - 1) / N; return 1; } };
    const get = CL.GetMessage; CL.GetMessage = function () {
        if (!on) return get.apply(this, arguments); const m = buffer.next(CL.cls.signon === 4, CL.state.time, CL.state.mtime[0]); if (!m) return 0; NET.message.cursize = m.bytes.length; new Uint8Array(NET.message.data, 0, m.bytes.length).set(m.bytes); if (m.fly) { a = b; b = m.fly; fly.goal = b.going || null; } return 1;
    };
    const begin = () => { CL.Disconnect(); Host.startdemos = false; CL.cls.demonum = -1; buffer.q.length = 0; a = b = null; on = CL.cls.demoplayback = true; CL.cls.forcetrack = -1; CL.cls.state = CL.active.connected; CL.cls.signon = 0; Key.dest.value = Key.dest.game; /* a click there looks round, it does not catch the mouse */ game.gl.canvas.onclick = null; };
    const R9 = createQuakeRide({ fly, game: mine }); (async () => {
        while (!over) { try { const r = await fetch(from + "watch", { cache: "no-store" }); if (!r.ok) throw new Error((await r.json()).error); const read = r.body.getReader(), split = createSplitter(); told = "Waiting for somebody to play\u2026"; for (;;) { const { value, done } = await read.read(); if (done) break; heard = performance.now(); for (const m of split(value)) if (m.kind === BEGIN) { begin(); told = ""; } else if (on && m.bytes) buffer.put(m); } told = "The game is gone. Looking for it\u2026"; } catch (e) { told = `The game cannot be reached: ${(e && e.message) || e}.`; } await new Promise((d) => setTimeout(d, 1000)); }
    })();
    return { ride: R9, fly, buffer, get shows() { return shows(); }, get told() { return told || (b && performance.now() - heard > 4000 ? "The game stands still, or is gone. Is its page still open on the computer?" : shows() ? "" : "The level is coming\u2026"); }, end() { over = true; } };
}
