// WebGLEngine/ui/screenLink.mjs -- 2026-12-25 -- HOW THE BIG SCREEN'S PICTURE REACHES YOUR FRIENDS: straight from your browser to theirs (WebRTC), or, where a network lets nothing straight through, as
// single pictures by way of this engine's computer.
//
// The two pages find each other through the step every page of a town sends anyway (ui/townFriends.mjs, ai-bridge/routes/town.js): out() is what this page has to say, in() what it is told. WHOEVER WATCHES
// ASKS: a page that sees something is on writes "want" to the page that shows it, that one answers with an offer, and it with an answer, one letter each way, so nothing has to arrive in order. What does
// not come within WAIT is asked for the slow way. A fly in a game says a few numbers with it, `fly`, for the big fly on the pedestal (2026-12-28, world/townFlyStand.mjs's tellOf). THE TWO COMPUTERS SEE EACH OTHER'S INTERNET ADDRESS, as with any direct video, and to learn their own they ask a public server (STUN, Google's, as this
// engine's other calls do); the panel says so. Every offer carries a sound track, silent or not, so that ticking the microphone changes nothing between them.
// 2026-12-28 -- where a friend may play along (ui/flyQuakeHands.mjs), the same connection carries short words both ways: `place` of what is shown hears them, and the friend's page has `may`, what it was told last, `cup`, how the flies' cup stands (ui/flyCupGuests.mjs), and play(). Gate: tools/ship/screenLink-selfcheck.mjs.
"use strict";
import { toldCup } from "./flyCupGuests.mjs";

export const WAIT = 12000, GATHER = 2500, LOST = 8000, SHAKY = 5000, STALE = 2500;   // ms: for a direct link to stand; for a page to learn its own addresses; without a picture before it is called lost; of a broken link before it is asked for anew; before what was last said of a fly no longer holds
export const EACH = 2.5e6, ALL = 9e6, LEAST = 3e5;   // bits a second: what one friend gets, what leaves this computer at the most, and never less than
const MAY = new Set(["no", "free", "yours", "taken"]);
export const SLOW = Object.freeze({ wide: 960, quality: 0.62, pause: 180 }), STUN = Object.freeze([{ urls: "stun:stun.l.google.com:19302" }]);
/** How fast each of n friends is sent the picture. */
export const bitsFor = (n) => Math.round(Math.max(LEAST, Math.min(EACH, ALL / Math.max(1, n))));
export const newId = (rand = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n))) => [...rand(12)].map((b) => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
/** Waits until a connection knows its own addresses, or has looked for `most` ms: what it has by then will have to do. */
export const gathered = (pc, most = GATHER) => new Promise((done) => { if (pc.iceGatheringState === "complete") return done(); const t = setTimeout(end, most); function end() { clearTimeout(t); pc.removeEventListener("icegatheringstatechange", see); done(); } function see() { if (pc.iceGatheringState === "complete") end(); } pc.addEventListener("icegatheringstatechange", see); });

/**
 * onTheirs(seen or null): what a friend shows has changed: { id, name, what, way, stream, picture }, way being "" on its way, "direct", "slow" or "lost". onMine(): who sees yours has changed.
 * grab() -> a JPEG of what you show, or null. send({ id, blob }) -> { ok, watching }. next({ id, after }) -> { picture: Blob, n } or { over } or {}. fly() -> what to say of the fly in the game you show, or null.
 */
export function createScreenLink({ Peer = globalThis.RTCPeerConnection, clock = () => performance.now(), pause = (ms) => new Promise((r) => setTimeout(r, ms)), onTheirs = () => {}, onMine = () => {}, grab = async () => null, send = async () => ({}), next = async () => ({}), fly = () => null, wait = WAIT, gather = GATHER, lost = LOST } = {}) {
    let mine = null, shared = false, you = 0, taken = "", post = [], sent = 0, seen = null, refused = "", pumping = false; const peers = new Map(), slow = new Set(), write = (to, id, kind, sdp) => { post.push({ to, id, kind, ...(sdp ? { sdp } : {}) }); }, part = (n, e) => { if (e.show.place) e.show.place.go(n); close(e.pc); }, close = (pc) => { if (pc) { pc.onconnectionstatechange = pc.ontrack = pc.ondatachannel = null; try { pc.close(); } catch (e) {} } };
    // ---- you show something
    /** Shares the way out between those who watch, and says what to give up first when it is not enough: a window its smoothness, a face its sharpness. */
    function shareOut() { const bits = bitsFor(peers.size); for (const { pc } of peers.values()) for (const s of pc.getSenders ? pc.getSenders() : []) if (s.track && s.track.kind === "video") try { const q = s.getParameters(); if (!q.encodings || !q.encodings.length) continue; q.encodings[0].maxBitrate = bits; q.degradationPreference = mine && mine.what === "window" ? "maintain-resolution" : "balanced"; const p = s.setParameters(q); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
    function forget(n) { const e = peers.get(n), was = slow.delete(n); if (e) { peers.delete(n); part(n, e); shareOut(); } if (e || was) onMine(); }
    async function offer(n) {
        const e = peers.get(n); if (e) part(n, e); slow.delete(n); if (!Peer) return; const show = mine, pc = new Peer({ iceServers: STUN }), now = { pc, up: false, show, line: null }; peers.set(n, now);
        pc.onconnectionstatechange = () => { const s = pc.connectionState; if (s === "failed" || s === "closed") return forget(n); const up = s === "connected"; if (up !== now.up) { now.up = up; if (up) shareOut(); onMine(); } };
        try { const from = typeof show.stream === "function" ? show.stream() : show.stream; for (const t of from.getTracks()) pc.addTrack(t, from); if (show.place) { const c = now.line = pc.createDataChannel("hands"), still = () => peers.get(n) === now; c.onopen = () => { if (still()) show.place.come(n); }; c.onmessage = (m) => { if (still()) show.place.hear(n, m.data); }; c.onclose = () => { if (still()) show.place.go(n); }; } await pc.setLocalDescription(await pc.createOffer()); await gathered(pc, gather); } catch (x) { if (peers.get(n) === now) forget(n); return; } if (peers.get(n) === now && mine === show && shared) write(n, show.id, "offer", pc.localDescription.sdp);
    }
    /** Hands in single pictures for as long as anybody gets them the slow way. */
    async function pump() { if (pumping) return; pumping = true; try { while (slow.size) { const id = mine.id, blob = await grab().catch(() => null); if (blob && shared && mine && mine.id === id) { const r = await send({ id, blob }).catch(() => ({})); if (r && r.ok && r.watching === false && ++idle > 40) { slow.clear(); onMine(); } else if (r && r.watching) idle = 0; } await pause(SLOW.pause); } } finally { pumping = false; idle = 0; } } let idle = 0;
    function alone() { for (const n of [...peers.keys()]) { const e = peers.get(n); peers.delete(n); part(n, e); } slow.clear(); post = post.filter((l) => l.kind !== "offer"); }
    // ---- a friend shows something
    function drop(bye) { if (!seen) return; const s = seen; seen = null; close(s.pc); if (bye) write(s.by, s.id, "bye"); onTheirs(null); }
    function ask() { const s = seen; close(s.pc); s.pc = s.line = null; s.may = ""; s.cup = null; s.way = ""; s.at = clock(); s.shaky = 0; if (Peer) write(s.by, s.id, "want"); else crawl(); }
    async function answer(l) {
        const s = seen; if (!s || !Peer || s.way === "slow" || s.way === "lost") return; close(s.pc); const pc = s.pc = new Peer({ iceServers: STUN }), still = () => seen === s && s.pc === pc;
        pc.ontrack = (e) => { if (!still()) return; const from = (e.streams && e.streams[0]) || null; if (from) s.stream = from; else { s.stream = s.stream || new MediaStream(); s.stream.addTrack(e.track); } onTheirs(s); };
        pc.ondatachannel = ({ channel: c }) => { if (!still() || c.label !== "hands") return; s.line = c; c.onmessage = (m) => { if (!still()) return; if (MAY.has(m.data)) { if (s.may !== m.data) { s.may = m.data; onTheirs(s); } } else { const c9 = toldCup(m.data); if (c9) { s.cup = c9; onTheirs(s); } } }; c.onclose = () => { if (still() && s.line === c) { s.line = null; s.may = ""; s.cup = null; onTheirs(s); } }; };
        pc.onconnectionstatechange = () => { if (!still()) return; const c = pc.connectionState; if (c === "connected") { s.way = "direct"; s.shaky = 0; s.stood = true; onTheirs(s); } else if (c === "failed") broken(s); else if (c === "disconnected") s.shaky = clock(); };
        try { await pc.setRemoteDescription({ type: "offer", sdp: l.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc, gather); } catch (x) { if (still()) crawl(); return; } if (still()) write(s.by, s.id, "answer", pc.localDescription.sdp);
    }
    /** A link that stood once is worth asking for again; one that never did is not. */
    function broken(s) { if (seen !== s) return; if (s.stood) { s.stood = false; s.stream = null; ask(); onTheirs(s); } else crawl(); }
    async function crawl() {
        const s = seen; if (!s || s.way === "slow") return; close(s.pc); s.pc = s.line = null; s.may = ""; s.cup = null; s.stream = null; s.way = "slow"; write(s.by, s.id, "slow"); onTheirs(s); let after = 0, last = clock();
        while (seen === s) {
            let g = {}; try { g = (await next({ id: s.id, after })) || {}; } catch (e) { await pause(1000); } if (seen !== s) return;
            if (g.picture) { after = g.n; last = clock(); s.way = "slow"; s.picture = g.picture; onTheirs(s); } else { await pause(g.over ? 400 : 60); if (seen !== s) return; if (clock() - last > lost) { last = clock(); if (s.way !== "lost") { s.way = "lost"; onTheirs(s); } write(s.by, s.id, "slow"); } }
        }
    }
    function read(l) {
        if (!l || typeof l !== "object") return; if (shared && mine && l.id === mine.id) { const n = l.from; if (l.kind === "want") offer(n); else if (l.kind === "slow") { const e = peers.get(n); if (e) { peers.delete(n); part(n, e); shareOut(); } slow.add(n); onMine(); pump(); } else if (l.kind === "bye") forget(n); else if (l.kind === "answer") { const e = peers.get(n); if (e && e.pc.signalingState === "have-local-offer") e.pc.setRemoteDescription({ type: "answer", sdp: l.sdp }).catch(() => forget(n)); } return; }
        if (seen && l.id === seen.id && l.from === seen.by && l.kind === "offer") answer(l);
    }
    return {
        /** What to send from now on, a stream or what gives the one there is now: friends who come later get that. */
        stream(s) { if (mine) mine.stream = s; },
        /** To friend n, over the direct link. */ tell(n, word) { const e = peers.get(n), c = e && e.line; if (c && c.readyState === "open") c.send(word); },
        /** To whoever shows what you watch: false when there is no direct link to say it over. */ play(word) { const c = seen && seen.line; if (!c || c.readyState !== "open") return false; c.send(word); return true; },
        /** What this page shows on its own screen, { what, stream, place }, or null: nothing leaves it until share(true). */
        show(s) { alone(); mine = s ? { ...s, id: "" } : null; shared = false; taken = ""; if (mine) drop(true); onMine(); },
        share(on) { if (!mine || !!on === shared) return; alone(); shared = !!on; taken = ""; if (shared) mine.id = newId(); onMine(); },
        get shared() { return shared; }, get taken() { return taken; }, get theirs() { return seen; }, /** How many are being sent yours. */ get watching() { return [...peers.values()].filter((e) => e.up).length + slow.size; }, peers, slow,
        /** What was last said of the fly in the game a friend shows, or null: also when the town has not answered for a while, or it would go on shooting. */ get fly() { return seen && clock() - seen.told < STALE ? seen.fly : null; },
        /** For whoever would rather not see what a friend shows; watch() looks again. */
        refuse() { if (seen) { refused = seen.id; drop(true); } }, watch() { refused = ""; }, get refused() { return !!refused; },
        out() { const mail = post.slice(0, 8); sent = mail.length; const f = shared && mine ? fly() : null; return { show: shared && mine ? { id: mine.id, what: mine.what, ...(f ? { fly: f } : {}) } : null, mail }; },
        in(a, n, folk) {
            post.splice(0, sent); sent = 0; you = n; if (!a) return; for (const l of Array.isArray(a.mail) ? a.mail : []) read(l); for (const k of [...peers.keys(), ...slow]) if (!folk.has(k)) forget(k);
            const on = a.on, other = on && on.by !== you, was = taken; taken = shared && other ? String(on.name) : ""; if (was !== taken) { if (taken) alone(); onMine(); } if (on && refused && refused !== on.id) refused = ""; if (!on) refused = "";
            const want = other && !mine && on.id !== refused ? on : null; if (seen && (!want || want.id !== seen.id)) drop(false); if (want && !seen) { seen = { id: want.id, by: want.by, what: want.what, name: String(want.name), way: "", pc: null, line: null, may: "", stream: null, picture: null, at: 0, shaky: 0, stood: false }; onTheirs(seen); ask(); } else if (seen && want && seen.name !== want.name) { seen.name = String(want.name); onTheirs(seen); }
            if (seen) { seen.fly = want.fly || null; seen.told = clock(); }
            if (seen && !seen.way && clock() - seen.at > wait) crawl(); else if (seen && seen.shaky && clock() - seen.shaky > SHAKY) broken(seen);
        },
        /** The town is left, or the others are. */
        leave() { alone(); drop(false); post = []; sent = 0; },
    };
}
