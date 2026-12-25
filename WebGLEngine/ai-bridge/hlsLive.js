"use strict";
// WebGLEngine/ai-bridge/hlsLive.js -- 2026-12-25 -- A LIVE PICTURE AS A LIST OF SHORT PIECES, FOR A TV THAT FETCHES WHAT IT SHOWS.
//
// A Roku without AirPlay is never sent a picture. It is given an address and comes for what is there. So what a page shows live is cut into pieces of about two seconds, kept here for a while, beside a list of the
// last eight that grows at one end: HTTP Live Streaming (RFC 8216), which every such player knows. Keith: "Yes and then also the live broadcast rounds".
//
// THE PICTURE IS NOT MADE AGAIN. The page has encoded it already (H.264, as it does for tvpipe); here it is only packed into a transport stream (ISO/IEC 13818-1), at the times the page gave each picture. THE SOUND
// comes as plain samples, and ffmpeg makes AAC of it. Without ffmpeg, and wherever the page sends none, there is silence: a player that was told of a sound track may wait for it.
//
// A PIECE BEGINS WITH A WHOLE PICTURE, and the page is asked for one in good time: as long before as it took to answer the last time. Where none comes the piece is closed all the same, for no piece may be longer than the list says. When the page stops for a while,
// behind another window perhaps, that time is left out, and the TV holds the last picture until there is more.
//
// HOW FAR BEHIND THE TV IS: a piece can be fetched when it is finished, two seconds after it began, and a player starts six seconds from the end, says the list. So six to ten seconds; five to seven for a TV that is there
// from the start. It must not be less: a player looks for new pieces every two seconds, so one that began with four seconds in hand would soon have nothing to show. What a real Roku makes of it is not known here.
// Gate: tools/ship/hlsLive-selfcheck.mjs.
const { spawn } = require("child_process");
const HZ = 90000, LEAD = 1.4, EARLY = 0.7, PACKET = 188, TICK = 1024 / 48000, PID = Object.freeze({ PAT: 0, PMT: 0x1000, PICTURE: 0x100, SOUND: 0x101 });
/** Seconds: a piece, each of the first few, and what no piece may pass, so that it still rounds to the two the list promises. Then how many are listed (what Roku asks for) and kept, and how many seconds there must be before the first answer: a piece
 *  that is being made and the wait until a player looks again. */
const PIECE = 2, FIRST = 1, LONGEST = 2.45, SHOWN = 8, KEPT = 14, READY = LONGEST + PIECE;
/** One frame of silence, as ffmpeg makes it: AAC, 48000 Hz, two channels, with its ADTS head. */
const SILENCE = Buffer.from("fff14c8001bffc211004608c1c", "hex");

// ---- the transport stream
const CRC = Uint32Array.from({ length: 256 }, (_, i) => { let c = i << 24; for (let k = 0; k < 8; k++) c = c & 0x80000000 ? (c << 1) ^ 0x04c11db7 : c << 1; return c >>> 0; });
/** The check sum of its tables. Pure. */
function crc32(b) { let c = 0xffffffff; for (const x of b) c = ((c << 8) ^ CRC[((c >>> 24) ^ x) & 255]) >>> 0; return c; }
const table = (...b) => { const t = Buffer.from(b), c = Buffer.alloc(4); c.writeUInt32BE(crc32(t)); return Buffer.concat([t, c]); }, high = (pid) => 0xe0 | (pid >> 8), low = (pid) => pid & 255;
const PAT = table(0, 0xb0, 13, 0, 1, 0xc1, 0, 0, 0, 1, high(PID.PMT), low(PID.PMT)), PMT = table(2, 0xb0, 23, 0, 1, 0xc1, 0, 0, high(PID.PICTURE), low(PID.PICTURE), 0xf0, 0, 0x1b, high(PID.PICTURE), low(PID.PICTURE), 0xf0, 0, 0x0f, high(PID.SOUND), low(PID.SOUND), 0xf0, 0);
/** A time as five bytes: 33 bits, so that after a day and two hours it begins again. Pure. */
const stamp = (t) => { const n = Math.round(t * HZ); return Buffer.from([0x21 | ((n / 2 ** 29) & 0x0e), (n / 2 ** 22) & 255, ((n / 2 ** 14) & 0xfe) | 1, (n / 2 ** 7) & 255, ((n * 2) & 0xfe) | 1]); };
/** One picture, or some sound, with its time before it. A picture may be longer than this head can say, and then it says nothing. Pure. */
function pes(id, t, body, open = false) { const h = Buffer.from([0, 0, 1, id, 0, 0, 0x84, 0x80, 5]); if (!open) h.writeUInt16BE(8 + body.length, 4); return Buffer.concat([h, stamp(t), body]); }
/** Makes one piece after another: the counts in the packets run on from piece to piece. Gives `piece(frames, sounds)`, both in the order of their times: [{ t, whole, body }] and [{ t, data }]. */
function createPacker() {
    const count = new Map(), head = (p, pid, first, field) => { const n = count.get(pid) || 0; count.set(pid, (n + 1) & 15); p[0] = 0x47; p[1] = (first ? 0x40 : 0) | (pid >> 8); p[2] = low(pid); p[3] = (field ? 0x30 : 0x10) | n; };
    const tell = (out, pid, t) => { const p = Buffer.alloc(PACKET, 255); head(p, pid, true, 0); p[4] = 0; t.copy(p, 5); out.push(p); };
    /** The first packet may carry the clock and say that a whole picture begins; the last is filled up. */
    function send(out, pid, body, clock = null, whole = false) {
        for (let at = 0; at < body.length;) {
            const first = at === 0, ticks = first && clock !== null, mark = first && whole, left = body.length - at, p = Buffer.alloc(PACKET, 255); let field = ticks ? 8 : mark ? 2 : 0; if (left < 184 - field) field = 184 - left; const take = 184 - field;
            head(p, pid, first, field); if (field) p[4] = field - 1; if (field > 1) p[5] = (mark ? 0x40 : 0) | (ticks ? 0x10 : 0);
            if (ticks) { const c = Math.round(clock * HZ); p[6] = (c / 2 ** 25) & 255; p[7] = (c / 2 ** 17) & 255; p[8] = (c / 2 ** 9) & 255; p[9] = (c / 2) & 255; p[10] = ((c % 2) << 7) | 0x7e; p[11] = 0; }
            body.copy(p, 4 + field, at, at + take); at += take; out.push(p);
        }
    }
    return function piece(frames, sounds) {
        const out = []; tell(out, PID.PAT, PAT); tell(out, PID.PMT, PMT); let i = 0;
        const upTo = (t) => { while (i < sounds.length && sounds[i].t < t) { const a = i; while (i < sounds.length && i - a < 8 && sounds[i].t < t) i++; send(out, PID.SOUND, pes(0xc0, sounds[a].t + LEAD, Buffer.concat(sounds.slice(a, i).map((s) => s.data)))); } };
        for (const f of frames) { upTo(f.t); send(out, PID.PICTURE, pes(0xe0, f.t + LEAD, f.body, true), f.t + LEAD - EARLY, f.whole); } upTo(Infinity); return Buffer.concat(out);
    };
}

// ---- the picture
const START = Buffer.from([0, 0, 1]), MARK = Buffer.from([0, 0, 0, 1, 9, 0xf0]);
/** What one picture is made of: [{ type, at, end }], `at` where its start code begins. Pure. */
function unitsOf(au) { const out = []; for (let i = au.indexOf(START); i >= 0 && i + 3 < au.length; i = au.indexOf(START, i + 3)) { const at = i > 0 && au[i - 1] === 0 ? i - 1 : i; if (out.length) out[out.length - 1].end = at; out.push({ type: au[i + 3] & 31, at, end: au.length }); } return out; }
/** A picture as a transport stream wants it: a mark before it, and before a whole one what a decoder must know of the film (SPS, PPS). `kept` remembers that, should a page tell it only once. */
function dress(au, kept = {}) {
    const all = unitsOf(au), cut = (u) => au.subarray(u.at, u.end), know = all.filter((u) => u.type === 7 || u.type === 8), whole = all.some((u) => u.type === 5); if (know.length) kept.know = Buffer.concat(know.map(cut));
    return { whole, body: Buffer.concat([MARK, ...(whole && !know.length && kept.know ? [kept.know] : []), ...all.filter((u) => u.type !== 9).map(cut)]) };
}

// ---- the sound
/** It must begin at once: by itself ffmpeg looks at a whole second first. ("-fflags nobuffer" is quicker still, but it throws away what it looked at: the first 21 ms, and all the rest came too early by as much.) */
const args = (rate, channels) => ["-hide_banner", "-loglevel", "error", "-probesize", "32", "-analyzeduration", "0", "-f", "s16le", "-ar", String(rate), "-ac", String(channels), "-i", "pipe:0", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2", "-flush_packets", "1", "-f", "adts", "pipe:1"];
/** Samples in, AAC frames out: `give({ t, data })` for each, and `more()` after a handful. The time of a frame is its number, so the samples must never have a hole: what is missing is filled with silence, and what
 *  comes twice is left out. `bin` is ffmpeg, or "" for silence alone. ffmpeg's first frame is one it makes up to begin with: it lies before the first sample. */
function createSound({ bin = "", rate = 48000, channels = 2, give, more = () => {}, lost = () => {}, start = spawn, patience = 3000 }) {
    const size = 2 * channels, near = 0.06 * rate, HEAR = 0.5, when = (n) => (n - 1) * TICK; let p = null, left = Buffer.alloc(0), fed = 0, made = 0, late = [], fresh = true, heard = 0, done = null; const put = (data) => give({ t: when(made++), data });
    const hush = (t) => { while (when(made) < t) put(SILENCE); }, nothing = (n) => { for (; n > 0 && p; n -= rate) { const k = Math.min(n, rate); p.stdin.write(Buffer.alloc(k * size)); fed += k; } };
    const gone = (why) => { if (!p) return; p = null; if (done) done(); else lost(why); more(); };
    if (bin) {
        const stopper = new AbortController(); let me = null; try { me = p = start(bin, args(rate, channels), { stdio: ["pipe", "pipe", "ignore"], windowsHide: true, signal: stopper.signal, killSignal: "SIGKILL" }); } catch (e) { lost(e.message); }
        if (me) {
            me.stopper = stopper; me.stdin.on("error", () => {}); me.on("error", (e) => gone(e.code === "ENOENT" ? "ffmpeg is not there" : e.message)); me.on("close", () => gone("ffmpeg has stopped"));
            me.stdout.on("data", (d) => { if (p !== me) return; left = left.length ? Buffer.concat([left, d]) : d; while (left.length > 6) { const n = ((left[3] & 3) << 11) | (left[4] << 3) | (left[5] >> 5); if (left[0] !== 255 || (left[1] & 0xf0) !== 0xf0 || n < 8) { left = left.subarray(1); continue; } if (left.length < n) break; put(Buffer.from(left.subarray(0, n))); left = left.subarray(n); } more(); });
        }
    }
    return {
        get real() { return !!p; },
        /** Samples of which the first sounded at `t`. The page may be a little late in saying so, and is never early. So they are put one after another as they come; only when all that came in half a second lie too late is there
         *  a hole, and it is filled. */
        pcm(t, b) {
            if (!p || done) return; let n = Math.floor(b.length / size); const off = Math.round(t * rate) - fed; heard = t + n / rate; late.push({ t, off }); while (late.length > 1 && late[1].t <= t - HEAR) late.shift(); const least = Math.min(...late.map((l) => l.off));
            if (off < (fresh ? 0 : -near)) { const k = Math.min(n, -off); b = b.subarray(k * size); n -= k; late = []; } else if (fresh || (least > near && t - late[0].t >= HEAR)) { nothing(fresh ? off : least); late = []; }
            if (n > 0) { fresh = false; p.stdin.write(b.subarray(0, n * size)); fed += n; } if (p.stdin.writableLength > 4e6) { p.stopper.abort(); gone("ffmpeg does not keep up"); }
        },
        /** The picture has come as far as `t`: where the page sends no sound there is silence. */
        upTo(t) { if (!p) return hush(t); if (t - heard > 0.9) { nothing(Math.round((t - 0.1) * rate) - fed); fresh = true; late = []; } },
        /** No more is coming. Resolves when the last frame is out. */
        end() { const me = p; if (!me) return Promise.resolve(); return new Promise((ok) => { const timer = setTimeout(() => me.stopper.abort(), patience); done = () => { clearTimeout(timer); ok(); }; me.stdin.end(); }); },
    };
}

// ---- the pieces and their list
/** One live picture for as many players as come. `ask()` is called when the page should send a whole picture. `bin` is ffmpeg, or "". `video(us, au)` and `pcm(us, samples)` take what the page sends, with its own times in
 *  microseconds. `serve(req, res, name)` answers live.m3u8 and the pieces. `end()` closes the list, so that a player shows the rest and stops; `stop()` throws all of it away. */
function createHls({ rate = 48000, channels = 2, bin = "", ask = () => {}, lost = () => {}, start, hold = 10000, linger = 1000 } = {}) {
    const pack = createPacker(), kept = {}, list = [], closed = [], sounds = [], asking = new Set(), timers = new Set(); let t0 = null, cut = 0, last = 0, gap = 1 / 30, cur = null, made = 0, frames = 0, loud = 0, asked = null, slow = 0.1, to = 0, ending = false, over = false, away = false;
    const soon = (f, ms) => { const t = setTimeout(() => { timers.delete(t); f(); }, ms); timers.add(t); if (t.unref) t.unref(); return t; }, sound = createSound({ bin, rate, channels, start, lost, give: (s) => { sounds.push(s); to = s.t + TICK; }, more: () => settle() });
    /** Finishes the pieces whose sound has come. `now` is one that has waited long enough. */
    function settle(now = null) {
        while (closed.length) { const c = closed[0]; if (!sound.real) sound.upTo(c.end); if (to < c.end && c !== now && !over) return; closed.shift(); let k = 0; while (k < sounds.length && sounds[k].t < c.end - 1e-9) k++; list.push({ n: c.n, seconds: c.end - c.t, bytes: pack(c.frames, sounds.splice(0, k)) }); if (list.length > KEPT) list.shift(); wake(); }
    }
    const close = (end) => { const c = cur; cur = null; c.end = end; closed.push(c); soon(() => settle(c), linger); }, ready = () => over || list.reduce((a, p) => a + p.seconds, 0) >= READY, wake = () => { if (ready()) for (const f of [...asking]) f(); };
    /** The list. Pure but for what it reads. */
    function text() { const l = list.slice(-SHOWN); return ["#EXTM3U", "#EXT-X-VERSION:3", `#EXT-X-TARGETDURATION:${PIECE}`, `#EXT-X-MEDIA-SEQUENCE:${l.length ? l[0].n : 0}`, ...(over ? [] : [`#EXT-X-START:TIME-OFFSET=-${3 * PIECE}.0`]), ...l.flatMap((p) => [`#EXTINF:${p.seconds.toFixed(3)},`, `${p.n}.ts`]), ...(over ? ["#EXT-X-ENDLIST"] : []), ""].join("\n"); }
    function video(us, au) {
        if (ending) return; const d = dress(au, kept); if (t0 === null) { if (!d.whole) return ask(); t0 = us; } let t = (us - t0) / 1e6 - cut;
        if (cur && t - cur.t > LONGEST) { cut += t - cur.t - LONGEST; t = cur.t + LONGEST; } if (frames && t <= last) t = last + 0.001; if (frames) gap = Math.min(1, t - last);
        if (d.whole && asked !== null) { slow = 0.5 * slow + 0.5 * Math.min(1.5, t - asked); asked = null; } const want = () => (made > 3 ? PIECE : FIRST); if (cur && ((d.whole && t - cur.t > 0.6 * want()) || t - cur.t + gap > LONGEST)) close(t); if (!cur) cur = { n: made++, t, frames: [] };
        cur.frames.push({ t, whole: d.whole, body: d.body }); last = t; frames++; if (t - cur.t + Math.max(gap, slow) > want() - 0.05 && (asked === null || t - asked > Math.max(0.35, 2 * slow))) { asked = t; ask(); } sound.upTo(t); settle();
    }
    /** Sound that goes on while the picture stands still for long is left out with that time. */
    function pcm(us, b) { if (ending || t0 === null) return; const t = (us - t0) / 1e6 - cut; if (t > last + 1.5) return; loud++; sound.pcm(t, b); }
    async function end() { if (ending) return; ending = true; if (cur) close(last + gap); await Promise.race([sound.end(), new Promise((ok) => soon(ok, linger))]); while (closed.length) settle(closed[0]); over = true; wake(); }
    function stop() { ending = over = away = true; for (const t of timers) clearTimeout(t); timers.clear(); sound.end(); closed.length = list.length = sounds.length = 0; cur = null; wake(); }
    const no = (res) => { res.writeHead(404, { "Content-Type": "text/plain" }); res.end("not here"); }, send = (req, res, type, b, more = {}) => { res.writeHead(200, { "Content-Type": type, "Content-Length": b.length, ...more }); res.end(req.method === "HEAD" ? undefined : b); };
    function serve(req, res, name) {
        const m = /^(\d{1,9})\.ts$/.exec(name), p = m && list.find((x) => x.n === +m[1]); if (m) return p ? send(req, res, "video/mp2t", p.bytes) : no(res); if (name !== "live.m3u8") return no(res);
        const tell = () => { asking.delete(tell); clearTimeout(timer); timers.delete(timer); if (away || !list.length) no(res); else send(req, res, "application/vnd.apple.mpegurl", Buffer.from(text()), { "Cache-Control": "no-store" }); }; let timer = null; if (ready()) return tell(); asking.add(tell); timer = soon(tell, hold); res.on("close", () => { asking.delete(tell); clearTimeout(timer); timers.delete(timer); });   // it comes before there is enough to show: it waits a little
    }
    return { video, pcm, end, stop, serve, text, get sounding() { return sound.real; }, get frames() { return frames; }, get audio() { return loud; }, get over() { return over; }, get pieces() { return list.map((p) => ({ n: p.n, seconds: p.seconds, size: p.bytes.length })); } };
}

module.exports = { createHls, createPacker, createSound, unitsOf, dress, crc32, stamp, SILENCE, PID, PIECE, LONGEST, SHOWN };
