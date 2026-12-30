// WebGLEngine/ui/townVoice.mjs -- 2026-12-30 -- FRIENDS IN AVATAR TOWN TALK TO EACH OTHER, louder the closer they stand.
//
// The sound goes straight from your browser to each friend's (WebRTC), as the big screen's picture does (ui/screenLink.mjs), or in small pieces by way of the engine's computer where a network lets nothing
// straight through. The pages find each other through the step every page of a town sends (ui/townFriends.mjs, ai-bridge/routes/town.js): `voice` in it is { id, mail }. WHOEVER HEARS ASKS: a page that is told
// that somebody's microphone is on writes "want" to them; that page answers with an offer of its sound, and gets an answer back. Two who both talk have two such lines, one each way.
// YOUR MICROPHONE IS OFF UNTIL YOU TURN IT ON, everybody can see whose is on (it stands with their name), and one press ends it, everywhere at once. It goes to those in the same town and nobody else: a
// film, a TV or a broadcast never has a friend's voice on it (they play past the town's own sound, which is what those take). Nothing is kept. As with any direct call the computers see each other's address.
// Gate: tools/ship/townVoice-selfcheck.mjs.
"use strict";
import { STUN, gathered, newId } from "./screenLink.mjs";

export const NEAR = 1.6, HALF = 4, GONE = 38;   // metres: as loud as can be up to here; half as loud this much further; nothing from here on
/** How loud somebody is `d` metres away, 1 to 0. */
export const loudness = (d) => { if (!(d < GONE)) return 0; const k = d <= NEAR ? 1 : 1 / (1 + (d - NEAR) / HALF); return k * Math.min(1, (GONE - d) / 10); };
export const WAIT = 12000, RATE = 16000, PIECE = 3200, BUFFER = 0.3;   // ms for a direct line to stand; the slow way: samples a second, samples in a piece (a fifth of a second), seconds in hand
/** Sound for the slow way: a sample as one byte, as telephones do it (mu-law). */
export function pack(f) { const out = new Uint8Array(f.length); for (let i = 0; i < f.length; i++) { const v = Math.max(-1, Math.min(1, f[i])); out[i] = Math.round(127 * Math.log1p(255 * Math.abs(v)) / Math.log(256)) + (v < 0 ? 128 : 0); } return out; }
export function unpack(b) { const out = new Float32Array(b.length); for (let i = 0; i < b.length; i++) { const v = (Math.pow(256, (b[i] & 127) / 127) - 1) / 255; out[i] = b[i] & 128 ? -v : v; } return out; }
/** From one rate to a lower one, averaging what falls together. */
export function thinner(from, to) { let sum = 0, n = 0, at = 0; const by = from / to; return (f) => { const out = []; for (const v of f) { sum += v; n++; if (++at >= by) { at -= by; out.push(sum / n); sum = n = 0; } } return out; }; }

/**
 * Who hears whom. onHear(n, { stream } | { samples } | null): friend n's sound, a piece of it the slow way, or its end. onMine(): who hears you has changed. send({ id, bytes }), next({ id, after }) -> { bytes, n } | { over } | {}.
 */
export function createVoiceLink({ Peer = globalThis.RTCPeerConnection, clock = () => performance.now(), pause = (ms) => new Promise((r) => setTimeout(r, ms)), onHear = () => {}, onMine = () => {}, onSlow = () => {}, send = async () => ({}), next = async () => ({}), wait = WAIT, gather } = {}) {
    let id = "", stream = null, post = [], sent = 0; const to = new Map(), slow = new Set(), from = new Map(), deaf = new Set(), write = (n, i, kind, sdp) => { post.push({ to: n, id: i, kind, ...(sdp ? { sdp } : {}) }); }, close = (pc) => { if (pc) { pc.onconnectionstatechange = pc.ontrack = null; try { pc.close(); } catch (e) {} } };
    function forget(n) { const e = to.get(n); to.delete(n); if (e) close(e.pc); const was = slow.delete(n); if (was) onSlow(slow.size > 0); if (e || was) onMine(); }
    async function offer(n) {
        forget(n); if (!Peer) return; const pc = new Peer({ iceServers: STUN }), e = { pc, up: false }, mine = id; to.set(n, e); const still = () => to.get(n) === e && id === mine;
        pc.onconnectionstatechange = () => { const s = pc.connectionState; if (!still()) return; if (s === "failed" || s === "closed") return forget(n); e.up = s === "connected"; onMine(); };
        try { for (const t of stream.getAudioTracks()) pc.addTrack(t, stream); await pc.setLocalDescription(await pc.createOffer()); await gathered(pc, gather); } catch (x) { if (still()) forget(n); return; } if (still()) write(n, id, "offer", pc.localDescription.sdp);
    }
    // ---- a friend's
    function ask(s) { close(s.pc); s.pc = null; s.way = ""; s.at = clock(); s.bad = 0; if (Peer) write(s.n, s.id, "want"); else crawl(s); }
    function drop(n, bye) { const s = from.get(n); if (!s) return; from.delete(n); close(s.pc); if (bye) write(n, s.id, "bye"); onHear(n, null); }
    async function answer(s, l) {
        if (!Peer || s.way === "slow") return; close(s.pc); const pc = s.pc = new Peer({ iceServers: STUN }), still = () => from.get(s.n) === s && s.pc === pc; pc.ontrack = (e) => { if (still()) onHear(s.n, { stream: (e.streams && e.streams[0]) || new MediaStream([e.track]) }); };
        pc.onconnectionstatechange = () => { if (!still()) return; const c = pc.connectionState; if (c === "connected") { s.way = "direct"; s.bad = 0; s.stood = true; } else if (c === "failed") { if (s.stood) { s.stood = false; ask(s); } else crawl(s); } else if (c === "disconnected") s.bad = clock(); };
        try { await pc.setRemoteDescription({ type: "offer", sdp: l.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc, gather); } catch (x) { if (still()) crawl(s); return; } if (still()) write(s.n, s.id, "answer", pc.localDescription.sdp);
    }
    async function crawl(s) {
        if (from.get(s.n) !== s || s.way === "slow") return; close(s.pc); s.pc = null; s.way = "slow"; onHear(s.n, null); write(s.n, s.id, "slow"); let after = 0, last = clock(); while (from.get(s.n) === s) { let g = {}; try { g = (await next({ id: s.id, after })) || {}; } catch (e) { await pause(1000); } if (from.get(s.n) !== s) return; if (g.bytes && g.bytes.length) { after = g.n; last = clock(); onHear(s.n, { samples: unpack(g.bytes) }); } else { await pause(g.over ? 400 : 30); if (from.get(s.n) === s && clock() - last > 6000) { last = clock(); write(s.n, s.id, "slow"); } } }
    }
    function read(l) {
        if (!l || typeof l !== "object") return; const n = l.from; if (id && l.id === id) { if (l.kind === "want") offer(n); else if (l.kind === "slow") { const e = to.get(n); to.delete(n); if (e) close(e.pc); slow.add(n); onSlow(true); onMine(); } else if (l.kind === "bye") forget(n); else if (l.kind === "answer") { const e = to.get(n); if (e && e.pc.signalingState === "have-local-offer") e.pc.setRemoteDescription({ type: "answer", sdp: l.sdp }).catch(() => forget(n)); } return; }
        const s = from.get(n); if (s && l.id === s.id && l.kind === "offer") answer(s, l);
    }
    return {
        /** Your sound from now on, or null: then every line is closed. */
        speak(s) { for (const n of new Set([...to.keys(), ...slow])) forget(n); post = post.filter((l) => l.kind !== "offer"); stream = s; id = s ? newId() : ""; onMine(); },
        get id() { return id; }, get on() { return !!id; }, get heardBy() { return [...to.values()].filter((e) => e.up).length + slow.size; }, from, deaf,
        /** Somebody you would rather not hear, or would again. */ mute(n, on) { if (on) { deaf.add(n); drop(n, true); } else deaf.delete(n); },
        hand: (bytes) => (id && slow.size ? send({ id, bytes }) : null),
        out() { const mail = post.slice(0, 16); sent = mail.length; return { id, mail }; },
        in(a, you, folk) {
            post.splice(0, sent); sent = 0; if (!a) return; for (const l of Array.isArray(a.mail) ? a.mail : []) read(l); for (const n of new Set([...to.keys(), ...slow])) if (!folk.has(n)) forget(n); for (const n of deaf) if (!folk.has(n)) deaf.delete(n);
            for (const [n, s] of [...from]) { const p = folk.get(n); if (!p || p.voice !== s.id) drop(n, false); } for (const [n, p] of folk) if (p.voice && !from.has(n) && !deaf.has(n)) { const s = { n, id: p.voice, way: "", pc: null, at: 0, bad: 0, stood: false }; from.set(n, s); ask(s); }
            for (const s of from.values()) if (!s.way && clock() - s.at > wait) crawl(s); else if (s.bad && clock() - s.bad > 5000) { s.bad = 0; ask(s); }
        },
        leave() { this.speak(null); for (const n of [...from.keys()]) drop(n, false); post = []; sent = 0; },
    };
}

/**
 * The whole of it, for the page. noise: the town's sound, for its context. room() -> { door, room, key }, the town you are in, or null. told(text): a word to the person. changed(): the button should be painted again.
 */
export function createTownVoice({ noise, room, told = () => {}, changed = () => {}, media = navigator.mediaDevices, post = (...a) => fetch(...a), Peer = globalThis.RTCPeerConnection, data = {}, wait }) {
    const heard = new Map(); let mic = null, tap = null, asking = false, held = false, all = null;
    const bus = () => { noise.start(); const ac = noise.context; if (ac && ac.state === "suspended") ac.resume(); if (!all && ac) { all = ac.createGain(); all.connect(ac.destination); } return all; };   // straight to the ears: not noise.out, which a film or a TV takes
    function spot(n) { let h = heard.get(n); if (h) return h; const to = bus(); if (!to) return null; const ac = noise.context, pan = ac.createPanner(), loud = ac.createGain(); pan.panningModel = "HRTF"; pan.rolloffFactor = 0; loud.gain.value = 0; pan.connect(loud).connect(to); h = { pan, loud, from: null, el: null, at: 0, d: 0 }; heard.set(n, h); return h; }
    const quiet = (h) => { if (h.from) h.from.disconnect(); if (h.el) { h.el.srcObject = null; h.el = null; } h.from = null; };
    function onHear(n, s) {
        const h = heard.get(n); if (!s) { if (h) { quiet(h); h.loud.disconnect(); heard.delete(n); } data.voices = String(heard.size); return changed(); } const q = spot(n); if (!q) return; data.voices = String(heard.size); const ac = noise.context;
        if (s.stream) { quiet(q); q.el = new Audio(); q.el.muted = true; q.el.srcObject = s.stream; const p = q.el.play(); if (p) p.catch(() => {}); /* Chrome gives a far sound to a page only once an element has it */ q.from = ac.createMediaStreamSource(s.stream); q.from.connect(q.pan); return changed(); }
        const b = ac.createBuffer(1, s.samples.length, RATE), src = ac.createBufferSource(); b.getChannelData(0).set(s.samples); src.buffer = b; src.connect(q.pan); if (q.at < ac.currentTime + 0.02 || q.at > ac.currentTime + 1.5) q.at = ac.currentTime + BUFFER; src.start(q.at); q.at += b.duration;
    }
    const call = (path, more) => { const r = room(); return r ? post(r.door + path, { method: "POST", ...more(r) }) : null; };
    const link = createVoiceLink({ Peer, wait, onHear, onMine: changed, onSlow: feed, send: async ({ id, bytes }) => { const a = call("/town/voice", (r) => ({ headers: { "Content-Type": "application/octet-stream", "X-Town-Room": r.room, "X-Town-Key": r.key, "X-Town-Voice": id }, body: bytes })); return a ? (await a).json() : {}; },
        next: async ({ id, after }) => { const q = call("/town/voice/next", (r) => ({ headers: { "Content-Type": "application/json" }, body: JSON.stringify({ room: r.room, key: r.key, id, after }) })); if (!q) throw new Error("no town"); const a = await q; if (a.status === 410) return { over: true }; if (!a.ok) throw new Error("it answered " + a.status); if (!/octet-stream/.test(a.headers.get("Content-Type") || "")) return {}; return { bytes: new Uint8Array(await a.arrayBuffer()), n: +a.headers.get("X-Town-N") }; } });
    /** Somebody hears you the slow way: your sound in pieces. */
    function feed(on) { if (tap) { tap.disconnect(); tap.src.disconnect(); tap = null; } if (!on || !mic) return; const ac = noise.context, src = ac.createMediaStreamSource(mic), p = ac.createScriptProcessor(4096, 1, 1), less = thinner(ac.sampleRate, RATE), have = []; p.src = src; p.onaudioprocess = (e) => { have.push(...less(e.inputBuffer.getChannelData(0))); while (have.length >= PIECE) { const s = link.hand(pack(have.splice(0, PIECE))); if (s && s.catch) s.catch(() => {}); } }; src.connect(p); p.connect(ac.destination); tap = p; }
    async function on(want) {
        if (!want) { feed(false); link.speak(null); if (mic) for (const t of mic.getTracks()) t.stop(); mic = null; asking = false; data.voice = "off"; return changed(); } if (mic || asking) return; asking = true; changed();
        try { if (!media || !media.getUserMedia) throw new Error("a browser gives the microphone only to a page on this computer itself or over https"); bus(); const s = await media.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); if (!asking) { for (const t of s.getTracks()) t.stop(); return; } mic = s; for (const t of s.getAudioTracks()) { t.enabled = !held; t.onended = () => { if (mic === s) { on(false); told("Your microphone has gone, so friends no longer hear you."); } }; } link.speak(s); data.voice = "on"; }
        catch (e) { told("Your microphone could not be used: " + (e && e.name === "NotAllowedError" ? "this page may not use it" : (e && e.message) || e) + "."); data.voice = "off"; } finally { asking = false; changed(); }
    }
    return {
        link, on, get mine() { return !!mic; }, get asking() { return asking; }, heard,
        /** While you talk to Ada or Bo your friends do not hear it. */ hold(h) { held = !!h; if (mic) for (const t of mic.getAudioTracks()) t.enabled = !held; data.voiceHeld = String(held); },
        /** Where your ears are, { x, y, z, head } with head the way you look, and where everybody is: at(n) -> { x, y, z } or null. */
        step(me, at) {
            const ac = noise.context; if (!ac || !heard.size) return; const L = ac.listener, t = ac.currentTime, fx = Math.sin(me.head), fz = Math.cos(me.head); if (L.positionX) { for (const [k, v] of [["positionX", me.x], ["positionY", me.y], ["positionZ", me.z], ["forwardX", fx], ["forwardY", 0], ["forwardZ", fz], ["upX", 0], ["upY", 1], ["upZ", 0]]) L[k].setTargetAtTime(v, t, 0.05); } else { L.setPosition(me.x, me.y, me.z); L.setOrientation(fx, 0, fz, 0, 1, 0); }
            for (const [n, h] of heard) { const p = at(n); h.d = p ? Math.hypot(p.x - me.x, p.y - me.y, p.z - me.z) : Infinity; h.loud.gain.setTargetAtTime(loudness(h.d), t, 0.08); if (p) { if (h.pan.positionX) { h.pan.positionX.setTargetAtTime(p.x, t, 0.05); h.pan.positionY.setTargetAtTime(p.y, t, 0.05); h.pan.positionZ.setTargetAtTime(p.z, t, 0.05); } else h.pan.setPosition(p.x, p.y, p.z); } }
        },
        leave() { on(false); link.leave(); },
    };
}
