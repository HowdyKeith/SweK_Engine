"use strict";
// WebGLEngine/ai-bridge/webLive.js -- 2026-12-25 -- A LIVE PICTURE FOR EVERYBODY: YOUTUBE, TWITCH, OR ANOTHER SERVICE THAT TAKES THE SAME CALL, WITH THE OWNER'S OWN KEY.
//
// Such a service gives whoever has an account a server's address and a key, and waits for a picture there by RTMP, the protocol of the old Flash player, which all of them still take (Adobe's "Real-Time Messaging
// Protocol", version 1.0; over TLS it is called RTMPS). This speaks it in plain Node, written from that description: nothing to install. Keith, of the ten rounds: "And item 4", a town TV channel that "with your account
// could go to YouTube or Twitch too".
//
// THE PICTURE IS NOT MADE AGAIN: the page has encoded it (H.264), and here it is only packed as an FLV file would hold it, one tag for one picture. THE SOUND comes as plain samples, and ffmpeg makes AAC of it, as for a
// Roku (hlsLive.js); without ffmpeg there is silence, for a service that was told of sound may wait for it.
//
// THE KEY is a password: whoever has it can put anything on the owner's channel. It is kept in one file in the owner's own folder (~/.voxelbridge/weblive.json), which no page is served from, no zip is made of and git
// never sees, readable by the owner only; no route gives it back, and where a service puts it into an answer it is struck out before anybody reads that. People copy the whole line, address and key in one: it is taken
// apart, so that the address, which is shown again, never holds the key. ONLY THE OWNER, on this computer or its own network and on a page of this bridge, may set it or go on air with it (server.js), never somebody who
// came by a tunnel, password or not, and never a page of another website: what is shown is shown to everybody, under the owner's name.
//
// WHERE THE LINE IS TOO SLOW pictures are left out up to the next whole one, and that is said. WHERE IT BREAKS after it has stood it is taken up again for two minutes, with longer and longer pauses. A service that says no
// at the first call is believed at once, and so is one that hangs up within ten seconds of it, which is how some of them say that a key is wrong. A cable that is pulled breaks nothing that a program is told of: a line that
// has taken nothing for twenty seconds counts as broken too.
//
// NOT TRIED WITH YOUTUBE OR TWITCH THEMSELVES: nobody's key was here. What takes the call in the gate is ffmpeg, which is a server for one, and its own ear for what comes. The addresses below are the ones in common use;
// the page lets the owner put in the one their own account names. Gate: tools/ship/webLive-selfcheck.mjs.
const net = require("net"), tls = require("tls"), fs = require("fs"), os = require("os"), path = require("path"), { randomBytes } = require("crypto"), { createSound, unitsOf } = require("./hlsLive.js");

/** The services. `test` is what Twitch wants added to a key so that nobody sees the picture; the others have a setting for that on their own pages. */
const SERVICES = Object.freeze({
    youtube: Object.freeze({ name: "YouTube", server: "rtmps://a.rtmps.youtube.com:443/live2" }),
    twitch: Object.freeze({ name: "Twitch", server: "rtmps://ingest.global-contribute.live-video.net:443/app", test: "?bandwidthtest=true" }),
    other: Object.freeze({ name: "Another service", server: "" }),
});
const isWeb = (t) => /^\s*web:/i.test(String(t || "")), idOf = (t) => { const m = /^\s*web:([a-z]+)(\+test)?\s*$/i.exec(String(t || "")); return m && Object.hasOwn(SERVICES, m[1].toLowerCase()) ? { id: m[1].toLowerCase(), test: !!m[2] } : null; };
const told = (message, code = "web") => Object.assign(new Error(message), { code });
/** A server's address taken apart: { secure, host, port, app, url }, or an Error that says what is wrong with it. Pure. */
function serverOf(text) {
    let u; try { u = new URL(String(text || "").trim()); } catch (e) { throw told("the address does not look like one: it begins with rtmps:// or rtmp://"); } if (!/^rtmps?:$/.test(u.protocol)) throw told("the address begins with rtmps:// or rtmp://"); if (!u.hostname) throw told("the address names no server");
    if (u.username || u.password) throw told("the address holds a password: only the key belongs beside it"); const secure = u.protocol === "rtmps:", port = +u.port || (secure ? 443 : 1935), app = (u.pathname.replace(/^\/+|\/+$/g, "") + u.search); if (!app) throw told("the address ends with a name after the server, such as /live2 or /app"); if (/[\u0000-\u0020\u007f]/.test(app)) throw told("the address holds a blank");
    return { secure, host: u.hostname.replace(/^\[|\]$/g, ""), port, app, url: `${secure ? "rtmps" : "rtmp"}://${u.host}/${app}` };
}
/** What somebody typed or pasted, an address and a key, put in order: { server, key }. YouTube's and Twitch's addresses have one name after the server, so what follows it is the key, or the place where a guide says
 *  that one belongs ("{stream_key}"); any other service's may have several, and only the key itself is taken off its end. Pure. */
function sorted(id, server, key) {
    const w = serverOf(server), base = w.url.slice(0, -w.app.length); let app = w.app, k = key; if (id === "other") { if (k && app.endsWith("/" + k)) app = app.slice(0, -k.length - 1); }
    else if (app.includes("/")) { const i = app.indexOf("/"), rest = app.slice(i + 1); app = app.slice(0, i); if (!/^(%7b|%3c|[{<[$])|stream[_ -]?key/i.test(rest)) { if (k && k !== rest) throw told(`the address ends with /${app}: what follows it there is another key than the one you gave`); k = rest; } }
    return { server: base + app, key: k };
}
/** A key, or an Error. Pure. */
function keyOf(text) { const k = String(text || "").trim(); if (!k) throw told("no key was given"); if (k.length > 500 || /[\u0000-\u0020\u007f]/.test(k)) throw told("that is not a key: it has no blanks in it"); if (/^rtmps?:/i.test(k)) throw told("that is an address; the key is the line below it"); return k; }

// ---- the words of the protocol (AMF0): numbers, yes and no, text, nothing, and lists of names with one of these each
const text2 = (s) => { const b = Buffer.from(String(s)), n = Buffer.alloc(2); n.writeUInt16BE(b.length); return Buffer.concat([n, b]); };
/** Pure. An object with `many: true` is written as the kind of list that says how long it is. */
function amf(...all) {
    const one = (v) => { if (typeof v === "number") { const b = Buffer.alloc(9); b.writeDoubleBE(v, 1); return b; } if (typeof v === "boolean") return Buffer.from([1, v ? 1 : 0]); if (typeof v === "string") return Buffer.concat([Buffer.from([2]), text2(v)]); if (v === null || v === undefined) return Buffer.from([5]);
        const { many, ...o } = v, names = Object.keys(o), n = Buffer.alloc(4); n.writeUInt32BE(names.length); return Buffer.concat([many ? Buffer.concat([Buffer.from([8]), n]) : Buffer.from([3]), ...names.flatMap((k) => [text2(k), one(o[k])]), Buffer.from([0, 0, 9])]); };
    return Buffer.concat(all.map(one));
}
/** What amf() writes, and what a server may write besides, read back as a list. Stops where it does not understand. Pure. */
function unamf(b) {
    let i = 0; const need = (n) => { if (i + n > b.length) throw new Error("cut off"); i += n; return i - n; }, words = () => { const n = b.readUInt16BE(need(2)); return b.toString("utf8", need(n), i); };
    const one = (deep) => { if (deep > 8) throw new Error("too deep"); const kind = b[need(1)]; if (kind === 0) return b.readDoubleBE(need(8)); if (kind === 1) return b[need(1)] !== 0; if (kind === 2) return words(); if (kind === 3 || kind === 8) { if (kind === 8) need(4); const o = {}; for (;;) { const k = words(); if (!k && b[i] === 9) { i++; return o; } Object.defineProperty(o, k, { value: one(deep + 1), enumerable: true, configurable: true }); } }
        if (kind === 5 || kind === 6) return null; if (kind === 10) { const n = b.readUInt32BE(need(4)), l = []; for (let k = 0; k < n && k < 1000; k++) l.push(one(deep + 1)); return l; } if (kind === 11) return b.readDoubleBE(need(10)); if (kind === 12) { const n = b.readUInt32BE(need(4)); return b.toString("utf8", need(n), i); } throw new Error("kind " + kind); };
    const out = []; try { while (i < b.length) out.push(one(0)); } catch (e) { /* the rest is not for us */ } return out;
}

// ---- its messages, cut into chunks
const KIND = Object.freeze({ SIZE: 1, ABORT: 2, GOT: 3, USER: 4, WINDOW: 5, PEER: 6, SOUND: 8, PICTURE: 9, DATA: 18, COMMAND: 20 }), CHUNK = 4096, LATE = 0xffffff;
/** One message as it goes over the line: a full head, and after every `size` bytes a head of one byte that says "more of the same". `line` is which of its lines it goes by, `t` its time in milliseconds. Pure. */
function chunks(line, kind, stream, t, body, size = CHUNK) {
    t = t >>> 0; const late = t >= LATE, h = Buffer.alloc(late ? 16 : 12); h[0] = line; h.writeUIntBE(late ? LATE : t, 1, 3); h.writeUIntBE(body.length, 4, 3); h[7] = kind; h.writeUInt32LE(stream, 8); if (late) h.writeUInt32BE(t, 12); const more = Buffer.alloc(late ? 5 : 1); more[0] = 0xc0 | line; if (late) more.writeUInt32BE(t, 1);
    const out = [h, body.subarray(0, size)]; for (let at = size; at < body.length; at += size) out.push(more, body.subarray(at, at + size)); return Buffer.concat(out);
}
/** Puts together what the server says, chunk by chunk. feed(bytes) calls `each({ kind, stream, t, body })`. */
function createEar(each) {
    let left = Buffer.alloc(0), size = 128; const lines = new Map();
    return { feed(d) {
        left = left.length ? Buffer.concat([left, d]) : d; for (;;) {
            if (!left.length) return; const how = left[0] >> 6; let line = left[0] & 63, at = 1; if (line < 2) { if (left.length < 2 + line) return; at = 2 + line; line = 64 + left[1] + (line === 1 ? 256 * left[2] : 0); } const long = [11, 7, 3, 0][how]; if (left.length < at + long + 4 && left.length < at + long) return;
            const L = lines.get(line) || { t: 0, step: 0, long: 0, kind: 0, stream: 0, late: false, parts: [], have: 0 }; let stamp = null, H = { ...L }; if (how < 3) { stamp = left.readUIntBE(at, 3); H.late = stamp === LATE; if (how < 2) { H.long = left.readUIntBE(at + 3, 3); H.kind = left[at + 6]; } if (how === 0) H.stream = left.readUInt32LE(at + 7); } at += long;
            if (H.late) { if (left.length < at + 4) return; const s = left.readUInt32BE(at); if (stamp !== null) stamp = s; at += 4; } if (H.long > 16e6) throw new Error("a message of " + H.long + " bytes"); const take = Math.min(size, H.long - L.have); if (left.length < at + take) return;
            if (L.have === 0) { if (how === 0) { H.t = stamp; H.step = 0; } else { if (how < 3) H.step = stamp; H.t = (H.t + H.step) >>> 0; } } H.parts = [...L.parts, left.subarray(at, at + take)]; H.have = L.have + take; left = left.subarray(at + take); lines.set(line, H);
            if (H.have >= H.long) { const body = Buffer.concat(H.parts); H.parts = []; H.have = 0; if (H.kind === KIND.SIZE && body.length >= 4) size = Math.max(1, body.readUInt32BE(0) & 0x7fffffff); else if (H.kind === KIND.ABORT && body.length >= 4) lines.delete(body.readUInt32BE(0)); else each({ kind: H.kind, stream: H.stream, t: H.t, body }); }
        }
    } };
}

// ---- pictures and sound as FLV holds them
/** How a High Profile film keeps its colours, which its head says once more (ISO/IEC 14496-15): the first few numbers of the SPS, each as long as it needs to be. Pure. */
function coloursOf(sps) {
    if (![100, 110, 122, 144, 244, 44].includes(sps[1])) return Buffer.alloc(0); const b = []; for (let i = 4; i < sps.length && b.length < 24; i++) if (!(sps[i] === 3 && sps[i - 1] === 0 && sps[i - 2] === 0)) b.push(sps[i]); let at = 0; const bit = () => { const v = ((b[at >> 3] || 0) >> (7 - (at & 7))) & 1; at++; return v; }, next = () => { let n = 0; while (n < 16 && !bit()) n++; let v = 1; for (let k = 0; k < n; k++) v = v * 2 + bit(); return v - 1; };
    next(); const colour = next(); if (colour === 3) bit(); const light = next(), hue = next(); return Buffer.from([0xfc | (colour & 3), 0xf8 | (light & 7), 0xf8 | (hue & 7), 0]);
}
/** What a decoder must know before the first picture, from SPS and PPS (without their start codes). Pure. */
function headOf(sps, pps) { const n = (b) => { const l = Buffer.alloc(2); l.writeUInt16BE(b.length); return Buffer.concat([l, b]); }; return Buffer.concat([Buffer.from([0x17, 0, 0, 0, 0, 1, sps[1], sps[2], sps[3], 0xff, 0xe1]), n(sps), Buffer.from([1]), n(pps), coloursOf(sps)]); }
const bare = (au, u) => { let a = u.at; while (au[a] === 0) a++; let e = u.end; while (e > a && au[e - 1] === 0) e--; return au.subarray(a + 1, e); };
/** A picture taken apart: { whole, sps, pps, body } with `body` ready to send, or null when nothing of it is a picture. Pure. */
function pictureOf(au) { const all = unitsOf(au), of = (k) => { const u = all.find((x) => x.type === k); return u ? bare(au, u) : null; }, whole = all.some((u) => u.type === 5), nal = all.filter((u) => u.type >= 1 && u.type <= 6).map((u) => bare(au, u)); if (!nal.some((b) => (b[0] & 31) < 6)) return null; return { whole, sps: of(7), pps: of(8), body: Buffer.concat([Buffer.from([whole ? 0x17 : 0x27, 1, 0, 0, 0]), ...nal.flatMap((b) => { const l = Buffer.alloc(4); l.writeUInt32BE(b.length); return [l, b]; })]) }; }
/** AAC, 48000 Hz, two channels, said once; then a frame of it without the head that ADTS puts before each. */
const SOUND_HEAD = Buffer.from([0xaf, 0, 0x11, 0x90]), soundOf = (adts) => Buffer.concat([Buffer.from([0xaf, 1]), adts.subarray(adts[1] & 1 ? 7 : 9)]);

/**
 * One call to a server: shakes hands, says what is coming, and waits until it is told to begin. Resolves to { video(ms, body), sound(ms, body), data(...), waiting, bytes, close() }, or an Error with what the server said.
 * where: serverOf()'s. name: the key. facts: { width, height, fps, bitrate }. gone(why) when it ends by itself later. patience: how long it is waited for; stall: how long the line may take nothing.
 */
function call(where, name, facts = {}, { gone = () => {}, ca, patience = 12000, stall = 20000, connect = (w) => (w.secure ? tls.connect({ host: w.host, port: w.port, servername: net.isIP(w.host) ? undefined : w.host, ca }) : net.connect({ host: w.host, port: w.port })) } = {}) {
    return new Promise((ok, no) => {
        const secret = [name, name.split("?")[0]].flatMap((k) => (k ? [k, encodeURIComponent(k)] : [])), hide = (s) => secret.reduce((t, k) => t.split(k).join("(the key)"), String(s || "")), s = connect(where), random = randomBytes(1528), waits = new Map(); let step = 0, buffer = Buffer.alloc(0), stream = 0, ready = false, shut = false, got = 0, acked = 0, window9 = 0, sent = 0, no9 = 1, saidNo = "", moved = Date.now();
        const end = (why, code = "web") => { if (shut) return; shut = true; clearTimeout(timer); clearInterval(watch); s.destroy(); if (ready) gone(hide(why), code); else no(told(hide(why), code)); }, timer = setTimeout(() => end(step ? "the server did not answer" : "the server could not be reached", "web-slow"), patience);
        const watch = setInterval(() => { if (!s.writableLength) moved = Date.now(); else if (ready && Date.now() - moved > stall) end("nothing got through any more", "web-gone"); }, Math.min(1000, stall / 4)); if (watch.unref) watch.unref();
        const put = (b) => { if (shut) return false; sent += b.length; return s.write(b, () => { moved = Date.now(); }); }, say = (line, kind, stream9, t, body) => put(chunks(line, kind, stream9, t, body)), u32 = (n, ...more) => { const b = Buffer.alloc(4 + more.length); b.writeUInt32BE(n >>> 0); more.forEach((x, i) => { b[4 + i] = x; }); return b; };
        const order = (what, ...more) => new Promise((done, fail) => { const n = no9++; waits.set(n, [done, fail]); say(3, KIND.COMMAND, 0, 0, amf(what, n, ...more)); }), tell = (what, on, ...more) => say(on ? 8 : 3, KIND.COMMAND, on ? stream : 0, 0, amf(what, no9++, null, ...more));
        const ear = createEar(({ kind, body }) => {
            if (kind === KIND.WINDOW && body.length >= 4) window9 = body.readUInt32BE(0); else if (kind === KIND.PEER && body.length >= 4) say(2, KIND.WINDOW, 0, 0, u32(body.readUInt32BE(0))); else if (kind === KIND.USER && body.length >= 6 && body.readUInt16BE(0) === 6) say(2, KIND.USER, 0, 0, Buffer.concat([Buffer.from([0, 7]), body.subarray(2, 6)]));
            else if (kind === KIND.COMMAND || kind === 17) { const [what, n, , info] = unamf(kind === 17 ? body.subarray(1) : body), w = waits.get(n), why = info && typeof info === "object" ? [info.code, info.description].filter(Boolean).join(": ") : "";
                if (what === "_result" && w) { waits.delete(n); w[0](info); } else if (what === "_error" && w) { waits.delete(n); w[1](told("the server said no" + (why ? `: ${why}` : ""), "web-no")); }
                else if (what === "onStatus") { if (info && info.code === "NetStream.Publish.Start") { const p = waits.get("publish"); if (p) { waits.delete("publish"); p[0](); } } else if (info && info.level === "error") { saidNo = why || "no reason was given"; end("the server said no: " + saidNo, "web-no"); } } else if (what === "close") end("the server ended it", "web-gone"); }
        });
        s.setNoDelay(true); s.on("error", (e) => end(e.code === "ENOTFOUND" || e.code === "EAI_AGAIN" ? `there is no server called ${where.host}` : e.code === "ECONNREFUSED" ? "the server takes no calls there" : /CERT|SELF_SIGNED|ALTNAME|UNABLE_TO/.test(String(e.code)) ? "the server could not prove who it is: " + e.message : e.message, "web-line")); s.on("close", () => end(ready ? "the connection was closed" : step === 3 ? "the server closed the connection: is the key right?" : "the server closed the connection", ready ? "web-gone" : "web-no"));
        s.on(where.secure ? "secureConnect" : "connect", () => { step = 1; const c1 = Buffer.alloc(8); put(Buffer.concat([Buffer.from([3]), c1, random])); });
        s.on("data", (d) => {
            got += d.length; try { if (step === 3) ear.feed(d); else { buffer = Buffer.concat([buffer, d]); if (step === 1 && buffer.length >= 1537) { if (buffer[0] !== 3) return end("what answers there does not speak RTMP", "web-no"); put(buffer.subarray(1, 1537)); step = 2; } if (step === 2 && buffer.length >= 3073) { step = 3; const rest = buffer.subarray(3073); buffer = Buffer.alloc(0); begin(); if (rest.length) ear.feed(rest); } } } catch (e) { end("what the server says cannot be read: " + e.message, "web-no"); } if (window9 && got - acked >= window9 / 2) { acked = got; say(2, KIND.GOT, 0, 0, u32(got)); }
        });
        async function begin() {
            try {
                say(2, KIND.SIZE, 0, 0, u32(CHUNK)); await order("connect", { app: where.app, type: "nonprivate", flashVer: "FMLE/3.0 (compatible; SweK)", tcUrl: where.url }); tell("releaseStream", false, name); tell("FCPublish", false, name); stream = Number(await order("createStream", null)) || 0; if (!stream) throw told("the server gave no place for the picture", "web-no");
                await new Promise((done, fail) => { waits.set("publish", [done, fail]); tell("publish", true, name, "live"); }); say(5, KIND.DATA, stream, 0, amf("@setDataFrame", "onMetaData", { many: true, duration: 0, width: facts.width || 0, height: facts.height || 0, framerate: facts.fps || 30, videocodecid: 7, videodatarate: Math.round((facts.bitrate || 0) / 1000), audiocodecid: 10, audiodatarate: 160, audiosamplerate: 48000, audiosamplesize: 16, audiochannels: 2, stereo: true, encoder: "SweK" }));
                if (shut) return; ready = true; clearTimeout(timer); ok({ video: (t, body) => say(6, KIND.PICTURE, stream, t, body), sound: (t, body) => say(4, KIND.SOUND, stream, t, body), get waiting() { return s.writableLength; }, get bytes() { return sent; }, get open() { return !shut; }, close() { if (shut) return; tell("FCUnpublish", false, name); tell("deleteStream", false, stream); shut = true; clearInterval(watch); s.end(); const t9 = setTimeout(() => s.destroy(), 1500); if (t9.unref) t9.unref(); } });
            } catch (e) { end(e.message, e.code); }
        }
    });
}

/**
 * All of it. file: where the keys are kept. ffmpeg(): its path, or "". Gives services() (without the keys), keep({ id, key, server }), live(targets, …) with the shape of rokuTv.js's, sessions(), stop(id).
 */
function createWebLive({ file = path.join(os.homedir(), ".voxelbridge", "weblive.json"), ffmpeg = () => "", ca, dial = call, now = () => Date.now(), pauses = [1000, 2000, 4000, 8000, 15000, 30000, 60000], stands = 10000, stall, start, full = 3e6 } = {}) {
    const sessions = []; let count = 0; const read = () => { try { const c = JSON.parse(fs.readFileSync(file, "utf8")); return c && typeof c === "object" ? c : {}; } catch (e) { return {}; } }, of = (id) => { const c = read()[id]; return c && typeof c === "object" ? c : {}; };
    const services = () => Object.entries(SERVICES).map(([id, s]) => ({ id, name: s.name, set: typeof of(id).key === "string" && !!of(id).key, server: of(id).server || s.server, test: !!s.test }));
    /** Keeps a key, an address, or both. An empty key throws away what was kept. */
    function keep({ id, key, server } = {}) {
        if (!Object.hasOwn(SERVICES, String(id))) return { ok: false, error: "that service is not known" }; const all = read(), was = of(id), next = {}; try { if (key === "") { delete all[id]; } else { const at = server === undefined || server === null ? was.server || SERVICES[id].server : String(server).trim() || SERVICES[id].server; if (!at) throw told("this service needs its address too"); const l = sorted(id, at, key === undefined ? undefined : keyOf(key)); if (!l.key && !was.key) throw told("no key was given"); next.key = l.key ? keyOf(l.key) : was.key; next.server = l.server; all[id] = next; } } catch (e) { return { ok: false, error: e.message }; }
        try { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file + ".new", JSON.stringify(all, null, 1) + "\n", { mode: 0o600 }); fs.renameSync(file + ".new", file); } catch (e) { return { ok: false, error: "the key could not be kept: " + (e.code || e.message) }; } return { ok: true, services: services() };
    }
    const on = (s) => s.state === "playing" || s.state === "starting", shown = (s) => ({ id: s.id, kind: "live", to: ["web:" + s.service + (s.test ? "+test" : "")], source: s.source, state: s.state, startedAt: s.startedAt, endedAt: s.endedAt, error: s.error, receivers: { [SERVICES[s.service].name]: { protocol: "rtmp", state: s.state === "playing" ? "connected" : s.state === "starting" ? "connecting" : s.state, error: s.error ? s.error.message : null } }, playerUrl: null, info: null, note: s.note || null, frames: s.frames, audioFrames: s.sounds, backedUp: s.left, events: s.events.slice(-10) });
    const note = (s, e) => s.events.push({ at: new Date(now()).toISOString(), ...e }), over = (s, state, why = "", code = "web") => { if (!on(s)) return; s.state = state; s.endedAt = new Date(now()).toISOString(); if (state === "failed") s.error = { code, message: why }; note(s, { state, error: why || undefined }); clearTimeout(s.timer); if (s.line) s.line.close(); s.line = null; s.done(why); };
    /** Calls, and calls again when the line broke. The times begin anew with every call. */
    async function ring(s) {
        const c = of(s.service); try {
            if (!c.key) throw told("no key is kept for it", "web-key"); const line = await dial(serverOf(c.server || SERVICES[s.service].server), c.key + (s.test ? SERVICES[s.service].test || "" : ""), s.facts, { ca, stall, gone: (why, code) => { if (!on(s) || s.line !== line) return; s.line = null; if (now() - s.since >= stands) { s.been = true; s.tries = 0; } if (!s.been) return over(s, "failed", code === "web-no" ? why : `${SERVICES[s.service].name} took the call and hung up at once (${why}): is the key right?`, "web-no"); again(s, why); } });
            if (!on(s)) return line.close(); s.line = line; s.state = "playing"; s.since = now(); s.t0 = null; s.know = ""; s.whole = 0; s.note = s.quiet || null; note(s, { state: "playing" }); s.ask();
        } catch (e) { if (!on(s)) return; if (!s.been || e.code === "web-key") return over(s, "failed", e.message, e.code); again(s, e.message); }
    }
    function again(s, why) { if (s.tries >= pauses.length) return over(s, "failed", `${why}, and it could not be reached again`, "web-gone"); s.state = "starting"; s.note = `without a line (${why}); trying again`; note(s, { state: "lost", error: why }); s.timer = setTimeout(() => ring(s), pauses[s.tries++]); if (s.timer.unref) s.timer.unref(); }
    /** One picture or one frame of sound for one service, in the order of their times. */
    function give(s, m) {
        const L = s.line; if (!L || s.state !== "playing") return; if (L.waiting > full) { if (!s.skips) { s.skips = true; s.note = "your line is too slow for it: some pictures are left out"; note(s, { state: "slow" }); } if (!m.sound) s.left++; if (m.sound && L.waiting > 2 * full) return; if (!m.sound) return; }
        if (!m.sound) { if (s.t0 === null || s.skips) { if (!m.p.whole) { s.left += s.skips ? 1 : 0; return s.ask(); } if (s.skips) { if (L.waiting > full / 3) { s.left++; return; } s.skips = false; s.eased = now(); } } if (s.t0 === null) { s.t0 = m.t; L.sound(0, SOUND_HEAD); } const t = Math.max(0, Math.round(1000 * (m.t - s.t0))); if (m.p.whole && m.know && m.know.id !== s.know) { s.know = m.know.id; L.video(t, m.know.head); } L.video(t, m.p.body); s.frames++; if (m.p.whole) s.whole = m.t; else if (m.t - s.whole > 2.5) s.ask(); if (s.eased && now() - s.eased > 20000) { s.eased = 0; s.note = s.quiet || null; } }
        else if (s.t0 !== null && m.t >= s.t0) { L.sound(Math.round(1000 * (m.t - s.t0)), m.body); s.sounds++; }
    }
    /** What a page shows live, for one service or several, as rokuTv.js's live() does it for Rokus: { good, failed, go, video, pcm, end, stop }. */
    async function live(tos, { source = "", audio = null, facts = {}, ask: whole = () => {}, gone = () => {} } = {}) {
        const mine = [], failed = []; let asked = 0; const ask = () => { if (now() - asked > 400) { asked = now(); whole(); } }, bin = (audio && ffmpeg()) || "", quiet = audio && !bin ? "without sound: that needs ffmpeg (the install panel's ffmpeg row)" : "";
        for (const to of tos) { const w = idOf(to); if (!w || !of(w.id).key) { failed.push({ to: [to], error: w ? `no key is kept for ${SERVICES[w.id].name}` : "that service is not known", code: "web-key" }); continue; } for (const o of sessions) if (on(o) && o.service === w.id) over(o, "stopped"); const s = { id: `web-${++count}`, service: w.id, test: w.test, source, facts, state: "starting", startedAt: new Date(now()).toISOString(), endedAt: null, error: null, events: [], frames: 0, sounds: 0, left: 0, tries: 0, quiet, note: quiet || null, line: null, t0: null, ask }; s.done = (why) => { if (!mine.some(on)) shut(); gone(shown(s), why); }; mine.push(s); sessions.push(s); if (sessions.length > 40) sessions.shift(); }
        // pictures and sound come by two ways, the sound a little later: they go on in the order of their times, and nothing waits for more than a second
        const queue = [], kept = {}; let t0 = null, seen = -1, heard = -1, ending = false; const sound = mine.length ? createSound({ bin, rate: audio ? audio.sampleRate : 48000, channels: audio ? audio.channels : 2, start, lost: (why) => { for (const s of mine) s.note = s.quiet = "without sound: " + why; }, give: (f) => { heard = f.t; put({ sound: true, t: f.t, body: soundOf(f.data) }); } }) : null;
        const flow = (safe) => { let n = 0; while (n < queue.length && queue[n].t <= safe) { for (const s of mine) give(s, queue[n]); n++; } if (n) queue.splice(0, n); }, put = (m) => { let i = queue.length; while (i > 0 && queue[i - 1].t > m.t) i--; queue.splice(i, 0, m); flow(ending ? Infinity : Math.max(Math.min(seen, heard), seen - 1)); }, shut = () => { if (sound) sound.end(); queue.length = 0; };
        function video(us, au) { if (ending || !sound) return; const p = pictureOf(au); if (!p) return; if (p.sps && p.pps) { const id = p.sps.toString("hex") + p.pps.toString("hex"); if (!kept.know || kept.know.id !== id) kept.know = { id, head: headOf(p.sps, p.pps) }; } if (t0 === null) { if (!p.whole || !kept.know) return ask(); t0 = us; } let t = (us - t0) / 1e6; if (t <= seen) t = seen + 0.001; seen = t; sound.upTo(t); put({ t, p, know: kept.know }); }
        function pcm(us, b) { if (ending || t0 === null || !sound) return; const t = (us - t0) / 1e6; if (t <= seen + 1.5) sound.pcm(t, b); }
        async function end() { if (ending) return; ending = true; await Promise.race([sound ? sound.end() : null, new Promise((r) => { const h = setTimeout(r, 1000); if (h.unref) h.unref(); })]); flow(Infinity); for (const s of mine) over(s, "stopped"); }
        return { good: mine.map(shown), failed, go: () => { for (const s of mine) if (on(s)) ring(s); }, video, pcm, end, stop: async () => { for (const s of mine) over(s, "stopped"); shut(); } };
    }
    return { services, keep, live, sessions: () => sessions.map(shown), stop: async (id) => { const l = sessions.filter((s) => on(s) && (!id || s.id === id)); for (const s of l) over(s, "stopped"); return l.map((s) => s.id); }, isWeb };
}

module.exports = { createWebLive, call, serverOf, sorted, keyOf, idOf, isWeb, amf, unamf, chunks, createEar, headOf, pictureOf, soundOf, SOUND_HEAD, SERVICES, KIND, CHUNK };
