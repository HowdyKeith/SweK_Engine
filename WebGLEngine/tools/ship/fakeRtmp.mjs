// WebGLEngine/tools/ship/fakeRtmp.mjs -- 2026-12-25 -- A PRETENDED YOUTUBE OR TWITCH FOR GATES: A SERVER THAT TAKES A LIVE PICTURE BY RTMP, AND REMEMBERS ALL OF IT.
//
// No test may put anything on somebody's real channel, and nobody's key is here. So this answers in their place: it shakes hands, gives the picture a place, takes apart what comes and keeps it, each picture and each
// frame of sound with its time. It is written from Adobe's description of the protocol on its own and shares no code with the sender it judges (ai-bridge/webLive.js), so that the two cannot be wrong in the same way.
// It can be as unkind as real ones are: say no, hang up without a word, say nothing at all, read slowly, or go away in the middle. Used by tools/ship/webLive-selfcheck.mjs.
import net from "node:net";
import tls from "node:tls";

// ---- the words of the protocol, written and read
const num = (n) => { const b = Buffer.alloc(9); b.writeDoubleBE(n, 1); return b; }, name = (s) => { const t = Buffer.from(s); return Buffer.concat([Buffer.from([t.length >> 8, t.length & 255]), t]); }, str = (s) => Buffer.concat([Buffer.from([2]), name(s)]), NIL = Buffer.from([5]);
const obj = (o) => Buffer.concat([Buffer.from([3]), ...Object.entries(o).flatMap(([k, v]) => [name(k), typeof v === "number" ? num(v) : str(v)]), Buffer.from([0, 0, 9])]);
/** What is written in it, value by value. */
export function words(b) {
    const v = new DataView(b.buffer, b.byteOffset, b.length), all = []; let at = 0; const text = () => { const n = v.getUint16(at); at += 2 + n; return b.toString("utf8", at - n, at); };
    const value = () => { const kind = b[at++]; if (kind === 0) { at += 8; return v.getFloat64(at - 8); } if (kind === 1) return b[at++] === 1; if (kind === 2) return text(); if (kind === 5) return null; if (kind === 8) at += 4; if (kind === 3 || kind === 8) { const o = {}; for (;;) { const k = text(); if (k === "") { if (b[at++] !== 9) throw new Error("a list without its end"); return o; } o[k] = value(); } } throw new Error("a value of kind " + kind); };
    while (at < b.length) all.push(value()); return all;
}
/** One message with a full head, cut into pieces of `size`. */
function message(line, kind, stream, body, size = 128) { const h = Buffer.alloc(12); h[0] = line; h.writeUIntBE(body.length, 4, 3); h[7] = kind; h.writeUInt32LE(stream, 8); const out = [h]; for (let i = 0; i < body.length || !i; i += size) { if (i) out.push(Buffer.from([0xc0 | line])); out.push(body.subarray(i, i + size)); } return Buffer.concat(out); }

/** The kinds of the pieces a picture is made of (5: one that stands by itself), or null when their lengths do not come out even. */
function pieces(b) { const all = []; let at = 5; while (at + 4 <= b.length) { const n = b.readUInt32BE(at); if (!n || at + 4 + n > b.length) return null; all.push(b[at + 4] & 31); at += 4 + n; } return at === b.length && all.length ? all : null; }
/** Takes a sender's line apart by the book, and writes to `wrong` whatever the book does not allow. each({ line, kind, stream, t, body }). */
function reader(each, wrong) {
    let b = Buffer.alloc(0), size = 128; const lines = new Map();
    function one() {
        if (!b.length) return false; const how = b[0] >> 6, line = b[0] & 63, L = lines.get(line) || {}, long = [11, 7, 3, 0][how]; if (line < 2) { wrong.push("a line with a long number"); return false; } if (how && !lines.has(line)) { wrong.push(`line ${line} goes on before it began`); return false; } if (b.length < 1 + long) return false;
        const N = { ...L }; let stamp = null, at = 1 + long; if (how < 3) { stamp = b.readUIntBE(1, 3); N.late = stamp === 0xffffff; } if (how < 2) { N.long = b.readUIntBE(4, 3); N.kind = b[7]; } if (how === 0) N.stream = b.readUInt32LE(8); if (N.late) { if (b.length < at + 4) return false; const t = b.readUInt32BE(at); at += 4; if (how < 3) stamp = t; else if (L.parts && t !== L.t) wrong.push("the long time of a piece is not that of its message"); }
        if (!L.parts) { if (how === 0) N.t = stamp; else if (how < 3) { N.step = stamp; N.t = L.t + stamp; } else N.t = L.t + (L.step || 0); N.parts = []; N.have = 0; } else if (how < 3) wrong.push("a new head in the middle of a message"); const take = Math.min(size, N.long - N.have); if (b.length < at + take) return false; N.parts = [...N.parts, b.subarray(at, at + take)]; N.have += take; b = b.subarray(at + take); lines.set(line, N);
        if (N.have === N.long) { const body = Buffer.concat(N.parts); N.parts = null; if (N.kind === 1) size = body.readUInt32BE(0); else each({ line, kind: N.kind, stream: N.stream, t: N.t, body }); } return true;
    }
    return (d) => { b = b.length ? Buffer.concat([b, d]) : d; while (one()) { /* the next */ } };
}

/**
 * Listens on this computer. answer(key, n): what the n-th call hears, "yes", "no" (an error with the key in it, as real ones write it), "deny" (no to the first word already), "hang" (it is taken and dropped at once), "mute" (never
 * an answer) or { yes: true, hang: ms }. secure: { key, cert } for RTMPS. Gives { port, calls, close() }; a call has { app, url, key, facts, head, soundHead, pictures: [{ t, whole, body }],
 * sounds: [{ t, body }], said: [the orders], wrong: [what the book does not allow], pong, acks, server (the name asked for by TLS), open, sock }.
 */
export async function rtmpServer({ answer = () => "yes", secure = null, ping = true, window = 200000 } = {}) {
    const calls = [], socks = new Set(), take = (sock) => {
        const c = { app: "", url: "", key: "", facts: null, head: null, soundHead: null, pictures: [], sounds: [], said: [], wrong: [], pong: false, acks: 0, server: sock.servername || "", open: true, bytes: 0, sock }, n = calls.push(c), say = (line, kind, stream, body) => { if (!sock.destroyed) sock.write(message(line, kind, stream, body, cut)); if (kind === 1) cut = body.readUInt32BE(0); }, u32 = (x) => { const b = Buffer.alloc(4); b.writeUInt32BE(x); return b; }; let how = "yes", step = 0, cut = 128, start = Buffer.alloc(0); const mine = Buffer.alloc(1536, 7); mine.fill(0, 0, 8);
        const status = (level, code, description) => say(5, 20, 1, Buffer.concat([str("onStatus"), num(0), NIL, obj({ level, code, description })])), read = reader((m) => {
            if (m.kind === 3) { c.acks++; return; } if (m.kind === 4) { if (m.body.readUInt16BE(0) === 7) c.pong = m.body.readUInt32BE(2) === 4242; return; } if (m.kind === 9) { const [a, b9] = m.body; if ((a & 15) !== 7) c.wrong.push("a picture that is not H.264"); else if (b9 === 0) c.head = m.body; else { c.pictures.push({ t: m.t, whole: a >> 4 === 1, body: m.body }); const kinds = pieces(m.body); if (!kinds) c.wrong.push("the pieces of a picture are not as long as is said"); else if (kinds.includes(5) !== (a >> 4 === 1)) c.wrong.push("a picture that is not called what it is"); } return; } if (m.kind === 8) { if (m.body[0] !== 0xaf) c.wrong.push("a sound that is not AAC"); else if (m.body[1] === 0) c.soundHead = m.body; else { c.sounds.push({ t: m.t, body: m.body }); if (m.body[2] === 0xff && (m.body[3] & 0xf0) === 0xf0) c.wrong.push("a frame of sound with the head that a file puts before it"); } return; }
            if (m.kind === 18) { const w = words(m.body); if (w[1] === "onMetaData") c.facts = w[2]; return; } if (m.kind !== 20) return; const [what, id, , a, b9] = words(m.body); c.said.push(what); how = answer(c.key, n) || "yes";
            if (what === "connect") { const o = words(m.body)[2]; c.app = o.app; c.url = o.tcUrl; if (how === "mute") return; if (how === "deny") return say(3, 20, 0, Buffer.concat([str("_error"), num(id), NIL, obj({ level: "error", code: "NetConnection.Connect.InvalidApp", description: "there is no " + o.app })])); say(2, 5, 0, u32(window)); say(2, 6, 0, Buffer.concat([u32(window), Buffer.from([2])])); if (ping) say(2, 4, 0, Buffer.concat([Buffer.from([0, 6]), u32(4242)])); say(3, 20, 0, Buffer.concat([str("_result"), num(id), obj({ fmsVer: "FMS/3,5,7,7009", capabilities: 31 }), obj({ level: "status", code: "NetConnection.Connect.Success", description: "Connection succeeded. ".repeat(12) })])); say(2, 1, 0, u32(4096)); }   // the long answer goes in several pieces
            if (what === "createStream") say(3, 20, 0, Buffer.concat([str("_result"), num(id), NIL, num(1)])); if (what === "publish") { c.key = a; c.kind = b9; how = answer(a, n) || "yes"; if (how === "hang") return sock.destroy(); if (how === "no") return status("error", "NetStream.Publish.BadName", `the key ${a} is not known here`); status("status", "NetStream.Publish.Start", "it begins"); if (how && how.hang) setTimeout(() => sock.destroy(), how.hang); }
        }, c.wrong);
        sock.on("data", (d) => { c.bytes += d.length; if (step < 2) { start = Buffer.concat([start, d]); if (step === 0 && start.length >= 1537) { if (start[0] !== 3) c.wrong.push("version " + start[0]); sock.write(Buffer.concat([Buffer.from([3]), mine, start.subarray(1, 1537)])); start = start.subarray(1537); step = 1; } if (step === 1 && start.length >= 1536) { if (!start.subarray(0, 1536).equals(mine)) c.wrong.push("it did not give back what it was given"); d = start.subarray(1536); start = null; step = 2; } else return; } try { read(d); } catch (e) { c.wrong.push(e.message); } });
        socks.add(sock); sock.on("close", () => { c.open = false; socks.delete(sock); }); sock.on("error", () => {});
    }, srv = secure ? tls.createServer(secure, take) : net.createServer(take); srv.on("tlsClientError", () => {});
    await new Promise((r) => srv.listen(0, "127.0.0.1", r)); return { port: srv.address().port, calls, close() { for (const s of socks) s.destroy(); srv.close(); } };
}
