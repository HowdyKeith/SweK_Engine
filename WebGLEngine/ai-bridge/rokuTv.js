"use strict";
// WebGLEngine/ai-bridge/rokuTv.js -- 2026-12-25 -- A ROKU WITHOUT AIRPLAY, AS A TV LIKE THE OTHERS.
//
// tvpipe (ai-bridge/tvpipeBridge.js) reaches what has AirPlay or Google Cast. A Roku without AirPlay has neither: what it offers other programs is its own remote control (ECP, port 8060), which presses
// buttons, opens a channel and hands that channel an address. So a film stays on this computer, and a channel on the Roku is asked to come for it. Keith: "Yes" to saved films on such a Roku.
//
// THE CHANNEL is not ours. People report that Roku's own player has been closed to other programs since 2022, so what plays is Media Assistant, a free channel by another developer
// (github.com/MedievalApple/Media-Assistant, number 782875), which whoever owns the Roku adds once from Roku's channel store. How it is called is from its README; nothing of it is in here. Where it is missing
// the Roku is asked to open its page in the store, and the answer says what to press. The engine's own small channel (roku-channel/, put on by hand in developer mode) serves when it is the only one.
//
// WHAT A ROKU PLAYS is H.264 with AAC in an MP4 and no WebM, which is what most browsers film. So ffmpeg makes the film into one first, and copies its picture and its sound where they fit already.
// WHO MAY COME FOR IT: the address has thirty-two letters that nobody can guess, and only this computer and its own network are answered, never a tunnel. A password on the engine does not stand in the way,
// for a Roku cannot type one; nothing else is open to it. And only addresses of a home network are ever called, on the port of the remote control alone.
//
// WHAT A PAGE SHOWS LIVE goes the same way: the same channel is given the address of a list of short pieces that grows (hlsLive.js), and several Rokus may come for the same ones.
//
// NOT KNOWN: there was no Roku here. All of it is from Roku's own page on its remote control, that README, and a pretended Roku. Gate: tools/ship/rokuTv-selfcheck.mjs.
const http = require("http"), os = require("os"), path = require("path"), fs = require("fs"), { randomBytes } = require("crypto"), { spawn } = require("child_process");
const { viaTunnel } = require("./tunnelVisitor.js"), { createTownClips } = require("./townClips.js"), { createHls } = require("./hlsLive.js");
const ASSISTANT = "782875", ECP = 8060, OUT = "/tv/out/", KEEP = 8;
const SHUT = "this Roku does not let other programs control it. On the Roku: Settings, System, Advanced system settings, Control by mobile apps, and choose Enabled. Then try again";
const LACKS = "this Roku needs a free channel to play films from here: Media Assistant, by another developer. On the Roku, search its channel store for \u201cMedia Assistant\u201d and add it. That is needed only once. Then try again";
const told = (message, code) => Object.assign(new Error(message), code ? { code } : {}), plainIp = (a) => String(a || "").replace(/^::ffff:/, "");

/** An address on a home network, and nothing else. Pure. */
function isHome(ip) { const p = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(String(ip || "")); if (!p || p.slice(1).some((n) => +n > 255)) return false; const a = +p[1], b = +p[2]; return a === 10 || (a === 192 && b === 168) || (a === 172 && b > 15 && b < 32) || (a === 169 && b === 254); }
const un = (s) => String(s || "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&apos;/g, "'").replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(Math.min(+n, 0x10ffff))).replace(/&amp;/g, "&").trim();
const tag = (xml, name) => { const m = new RegExp(`<${name}>([^<]*)<`).exec(xml); return m ? un(m[1]) : ""; }, attr = (s, name) => { const m = new RegExp(`\\b${name}="([^"]*)"`).exec(s); return m ? un(m[1]) : ""; };
/** What a Roku says of itself (/query/device-info), or null when that is no Roku. Pure. */
function aboutOf(ip, xml) { if (!/<device-info|roku/i.test(xml)) return null; return { ip, name: tag(xml, "friendly-device-name") || tag(xml, "user-device-name") || "(roku)", model: tag(xml, "model-name"), airplay: tag(xml, "supports-airplay") === "true", asleep: /^(DisplayOff|Ready|Suspend|Headless)$/i.test(tag(xml, "power-mode")) }; }
/** The channels on it (/query/apps): [{ id, name }]. Pure. */
const appsOf = (xml) => [...String(xml).matchAll(/<app\s([^>]*)>([^<]*)<\/app>/g)].map((m) => ({ id: attr(m[1], "id"), name: un(m[2]) }));
/** Which of them can play a film from here. Pure. */
const channelOf = (apps) => apps.find((a) => a.id === ASSISTANT) || apps.find((a) => /media assistant/i.test(a.name)) || apps.find((a) => a.id === "dev" && /voxelcaster/i.test(a.name)) || null;
/** What its player is doing (/query/media-player). Pure. */
function playerOf(xml) { const p = /<player([^>]*)>/.exec(xml); if (!p) return null; const g = /<plugin([^>]*)>/.exec(xml), ms = (s) => { const n = parseInt(s, 10); return Number.isFinite(n) ? n / 1000 : null; }; return { state: attr(p[1], "state").toLowerCase(), error: attr(p[1], "error") === "true", channel: g ? attr(g[1], "id") : "", at: ms(tag(xml, "position")), of: ms(tag(xml, "duration")) }; }
/** The words that open `channel` with an address. Pure. */
function callOf(channel, address, format, title) { const e = encodeURIComponent; return channel.id === "dev" && /voxelcaster/i.test(channel.name) ? `/launch/dev?contentId=${e(address)}&mediaType=${e(format)}` : `/launch/${channel.id}?u=${e(address)}&t=v&videoFormat=${e(format)}&videoName=${e(title)}`; }
/** What kind of film an address names. Pure. */
const formatOf = (url) => { const p = String(url).split(/[?#]/)[0].toLowerCase(); return /\.m3u8$/.test(p) ? "hls" : /\.mpd$/.test(p) ? "dash" : /\.mkv$/.test(p) ? "mkv" : "mp4"; };

// ---- a film a Roku can play
/** What ffmpeg says is in a file. Pure. */
function inside(text) { const v = /: Video: (\w+)([^\n]*)/.exec(text), a = /: Audio: (\w+)/.exec(text), s = v && / (\d{2,5})x(\d{2,5})/.exec(v[2]), p = v && /\b(yuvj?4\d\dp\w*|nv12|gbrp\w*)/.exec(v[2]), t = /Duration: (\d+):(\d+):([\d.]+)/.exec(text); return { seconds: t ? t[1] * 3600 + t[2] * 60 + +t[3] : 0, video: v ? v[1] : "", pix: p ? p[1] : "", w: s ? +s[1] : 0, h: s ? +s[2] : 0, audio: a ? a[1] : "" }; }
const fits = (has) => has.video === "h264" && /^yuvj?420p$/.test(has.pix) && has.w <= 1920 && has.h <= 1088;
/** The programs in ffmpeg that make H.264, the best first: the computer's own where the usual one is not built in. */
const MAKERS = Object.freeze(["libx264", "h264_videotoolbox", "h264_mf", "libopenh264"]);
/** What ffmpeg is told, to make `from` into the MP4 `to`. Pure. */
function makeArgs(from, to, has, maker) {
    const by = "min(1,min(1920/iw,1080/ih))", picture = fits(has) ? ["-c:v", "copy"] : ["-c:v", maker, ...(maker === "libx264" ? ["-preset", "veryfast", "-crf", "20", "-profile:v", "high", "-level", "4.1"] : ["-b:v", "8M"]), "-pix_fmt", "yuv420p", "-vf", `scale='trunc(iw*${by}/2)*2':'trunc(ih*${by}/2)*2'`, "-r", "30", "-g", "60"];
    return ["-hide_banner", "-nostdin", "-y", "-i", from, "-map", "0:v:0", "-map", "0:a:0?", ...picture, ...(has.audio === "aac" ? ["-c:a", "copy"] : ["-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2"]), "-movflags", "+faststart", "-f", "mp4", to];
}
const run = (bin, args, ms) => new Promise((ok, no) => { let text = "", p; try { p = spawn(bin, args, { stdio: ["ignore", "pipe", "pipe"], windowsHide: true, timeout: ms, killSignal: "SIGKILL" }); } catch (e) { return no(e); } const more = (d) => { text += d; if (text.length > 200000) text = text.slice(-100000); }; p.stdout.on("data", more); p.stderr.on("data", more); p.on("error", no); p.on("close", (code) => ok({ code, text })); });   // "close" comes when it has ended, by itself or by the limit
const _ffmpeg = () => process.env.FFMPEG || require("./go2rtcBridge.js").resolveFfmpegBin();
/** Makes `from` into an MP4 that a Roku plays, at `to`. */
async function toMp4(from, to, { ffmpeg = _ffmpeg } = {}) {
    const none = () => told("this needs ffmpeg (the install panel's ffmpeg row)", "ffmpeg-missing"), bin = ffmpeg(); if (!bin) throw none();
    const go = (args, ms) => run(bin, args, ms).catch((e) => { throw e.code === "ENOENT" ? none() : e; }), has = inside((await go(["-hide_banner", "-nostdin", "-i", from], 20000)).text); if (!has.video) throw told("there is no picture in that film");
    let maker = ""; if (!fits(has)) { const all = (await go(["-hide_banner", "-encoders"], 20000)).text; maker = MAKERS.find((m) => new RegExp(`\\s${m}\\s`).test(all)); if (!maker) throw told("the ffmpeg on this computer cannot make H.264, and a Roku plays nothing else"); }
    const r = await go(makeArgs(from, to, has, maker), 20 * 60000); if (r.code !== 0) throw told("the film could not be made ready for a Roku: " + (r.text.trim().split("\n").pop() || "ffmpeg gave no reason").slice(0, 300));
    return has;
}

/** The Rokus of this home. `dial` is where a Roku is called; `door` the engine's own port, or 0 when it speaks https with a certificate of its own, which no Roku accepts: then a small plain one is opened. */
function createRokuTv({ door = () => 8787, clips = null, off = false, bun = false, cache = "", dial = (ip) => ({ host: ip, port: ECP }), nets = _nets, make = toMp4, dir = path.join(os.tmpdir(), "swek-tv-films"), every = 2000, patience = 25000, hear = 4000, ffmpeg = _ffmpeg, hls = createHls, now = Date.now } = {}) {
    const known = new Map(), sessions = [], given = new Map(), store = createTownClips({ dir, now, keep: 3 }); let count = 0, looking = null, small = null;
    /** One word to a Roku. Resolves to { status, body, here }: `here` is this computer's address as that Roku sees it. */
    const ask = (ip, method, words, ms = hear) => new Promise((ok, no) => {
        if (!isHome(ip)) return no(told("that is not an address on a home network")); const r = http.request({ ...dial(ip), path: words, method, timeout: ms, headers: method === "POST" ? { "Content-Length": 0 } : {} }, (s) => { const here = plainIp(s.socket.localAddress); let body = ""; s.setEncoding("utf8"); s.on("data", (c) => { if (body.length < 500000) body += c; }); s.on("end", () => ok({ status: s.statusCode, body, here })); s.on("error", no); });
        r.on("timeout", () => r.destroy(told("the Roku did not answer"))); r.on("error", (e) => no(e.code === "ECONNREFUSED" || e.code === "EHOSTUNREACH" || e.code === "EHOSTDOWN" ? told("there is no Roku at " + ip + " any more") : e)); r.end();
    });
    const fine = (r) => r.status >= 200 && r.status < 300, shut = (r) => r.status === 401 || r.status === 403;

    // ---- which there are
    const probe = (ip) => ask(ip, "GET", "/query/device-info", Math.min(1000, hear)).then((r) => (fine(r) ? aboutOf(ip, r.body) : null), () => null);
    /** Asks the whole network aloud (SSDP), out of every way there is: a computer with several often calls into the wrong one. */
    const aloud = (ways, hit) => (bun ? Promise.resolve() : new Promise((ok) => {
        let s; try { s = require("dgram").createSocket({ type: "udp4", reuseAddr: true }); } catch (e) { return ok(); } const seen = new Set(), jobs = []; s.on("error", () => {}); s.on("message", (m, r) => { const at = /LOCATION:[^\r\n]*?\/\/([\d.]+)/i.exec(m.toString()), ip = at ? at[1] : r.address; if (seen.has(ip)) return; seen.add(ip); jobs.push(hit(ip)); });
        s.bind(0, () => { for (const f of [() => s.setBroadcast(true), () => s.setMulticastTTL(4), () => s.addMembership("239.255.255.250")]) try { f(); } catch (e) {} const b = Buffer.from("M-SEARCH * HTTP/1.1\r\nHOST: 239.255.255.250:1900\r\nMAN: \"ssdp:discover\"\r\nMX: 2\r\nST: roku:ecp\r\n\r\n"), call = () => { for (const w of ways.length ? ways : [{ address: "0.0.0.0" }]) { try { s.setMulticastInterface(w.address); } catch (e) {} try { s.send(b, 0, b.length, 1900, "239.255.255.250"); } catch (e) {} } }; call(); setTimeout(call, 600); setTimeout(call, 1500); setTimeout(() => { try { s.close(); } catch (e) {} Promise.all(jobs).then(() => ok()); }, 3000); });
    }));
    const partsOf = (ways) => [...new Set(ways.map((w) => (/^(\d+\.\d+\.\d+)\.\d+$/.exec(w.address) || [])[1]).filter(Boolean))].slice(0, 4);
    /** Knocks at each address of this computer's own networks: that finds a Roku where calling aloud does not get through. */
    async function knock(ways, hit) { const all = partsOf(ways).flatMap((p) => Array.from({ length: 254 }, (_, i) => `${p}.${i + 1}`)).filter(isHome); let i = 0; await Promise.all(Array.from({ length: 96 }, async () => { while (i < all.length) { const d = await probe(all[i++]); if (d) hit(d); } })); }
    /** Every Roku that can be found: those of last time, those that answer a call, and those behind a door that was knocked at. `within` milliseconds, or as long as it takes. */
    async function find({ scan = true, within = 0 } = {}) {
        const t0 = now(), ways = nets(), found = new Map(), put = (d, via) => { const old = found.get(d.ip) || {}; found.set(d.ip, { via, ...old, ...d }); known.set(d.ip, { ...known.get(d.ip), ...d }); };
        const all = Promise.all([...[...known.keys()].map(async (ip) => { const d = await probe(ip); if (d) put(d, "before"); }), aloud(ways, async (ip) => { if (isHome(ip)) put((await probe(ip)) || { ip, name: "(roku)", model: "" }, "ssdp"); }), scan ? knock(ways, (d) => put(d, "scan")) : null, ...primed().map(async (d) => put((await probe(d.ip)) || d, d.via))]);
        await (within ? Promise.race([all, new Promise((ok) => setTimeout(ok, within))]) : all); return { devices: [...found.values()], subnets: partsOf(ways), elapsedMs: now() - t0 };
    }
    /** Under Bun nothing can be called aloud, so what Node found before it is used (ai-bridge/bun-prime.js), while it is fresh. */
    function primed() { if (!bun || !cache) return []; try { const c = JSON.parse(fs.readFileSync(cache, "utf8")); return Array.isArray(c.roku) && now() - (c.ts || 0) < 18e5 ? c.roku.filter((d) => d && isHome(d.ip)).map((d) => ({ ip: d.ip, name: d.name || "(roku)", model: d.model || "", via: d.via || "ssdp" })) : []; } catch (e) { return []; } }
    const called = (d) => (d && d.name && d.name !== "(roku)" ? d.name : "Roku" + (d ? " " + d.ip : ""));
    /** The Rokus for the list of TVs, in the shape of tvpipe's. One look at a time, however many ask. */
    function devices({ within = 3500 } = {}) { if (off) return Promise.resolve([]); if (!looking) looking = find({ within }).then((r) => r.devices, () => []).finally(() => { looking = null; }); return looking.then((l) => l.map((d) => ({ name: called(d), model: d.model || null, addresses: [d.ip], protocols: ["roku"], video: true, paired: null, pin: null, to: "roku:" + d.ip, airplay: !!d.airplay }))); }

    // ---- what is given to it
    /** Answers a Roku that comes for what it was given: true when the request was for here. It stands before the engine's password, which a Roku cannot type. */
    function serve(req, res) {
        const p = String(req.url || "").split("?")[0]; if (!p.startsWith(OUT)) return false; const name = p.slice(OUT.length), g = given.get(name.split("/")[0]), from = plainIp(req.socket.remoteAddress);
        if (!g || viaTunnel(req) || (req.method !== "GET" && req.method !== "HEAD") || !(isHome(from) || /^(127\.|::1$)/.test(from))) { res.writeHead(404, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "no such film" })); return true; }
        if (req.method === "GET") g.came = (g.came || 0) + 1; g.give(req, res, name); return true;
    }
    /** The last few things given are kept, and what is live as long as it is. */
    function keep(name, g) { given.set(name, g); const l = [...given].filter(([, x]) => !x.live); while (l.length > KEEP) given.delete(l.shift()[0]); }
    /** Where a Roku finds this computer: the engine's own door, or a plain one opened for it. */
    async function front(here) {
        const p = door(); if (p) return `http://${here}:${p}`; if (!small) small = new Promise((ok, no) => { const s = http.createServer((q, r) => { if (!serve(q, r)) { r.writeHead(404); r.end(); } }); s.on("error", no); s.listen(0, () => { s.unref(); ok(s.address().port); }); }); return `http://${here}:${await small}`;
    }
    /** A film as a Roku can play it: { address, format, title, seen }. What is not on this computer is handed on as it is, under an address that also means something on the Roku. */
    async function ready(url, here) {
        let u; try { u = new URL(String(url || "")); } catch (e) { throw told("that is not an address"); } if (u.protocol !== "http:" && u.protocol !== "https:") throw told("a Roku plays from http addresses (MP4 or HLS), not " + u.protocol.slice(0, -1));
        const local = /^(localhost|127\.[\d.]+|\[::1\])$/.test(u.hostname), m = /^\/town\/clip\/([0-9a-f]{32}\.(?:webm|mp4))$/.exec(u.pathname), film = m && clips && clips.films.find((f) => `${f.id}.${f.ext}` === m[1]);
        if (film) {
            let made, has = null; try { made = await store.add("mp4", async (to) => { has = await make(film.file, to); }); } catch (e) { if (e.code !== "ffmpeg-missing" || film.ext !== "mp4") throw e; made = null; }   // with no ffmpeg an MP4 goes as it is: it may well be one that a Roku plays
            const name = made ? `${made.id}.mp4` : `${film.id}.mp4`, g = { came: 0, give: (q, r, n) => (made ? store : clips).serve(q, r, n) }; keep(name, g); return { address: `${await front(here)}${OUT}${name}`, format: "mp4", title: "Avatar Town", seconds: (has && has.seconds) || 0, came: () => g.came };
        }
        if (/\.webm$/i.test(u.pathname)) throw told("a Roku does not play WebM films"); if (local) { u.hostname = here; if (u.protocol === "https:") throw told("a Roku does not accept this computer's own certificate: give an http address"); } let title = u.pathname.split("/").pop() || "SweK"; try { title = decodeURIComponent(title); } catch (e) {} return { address: u.href, format: formatOf(u.href), title: title.slice(0, 80), seconds: 0, came: null };
    }
    /** The channel that can play, and this computer's address as the Roku sees it. */
    async function channel(ip) {
        const r = await ask(ip, "GET", "/query/apps"); if (shut(r)) throw told(SHUT, "roku-shut"); if (!fine(r)) throw told(`the Roku answered ${r.status} when it was asked for its channels`);
        const c = channelOf(appsOf(r.body)); if (c) return { ...c, here: r.here }; await ask(ip, "POST", "/install/" + ASSISTANT).catch(() => {}); throw told(LACKS, "roku-channel");
    }
    async function launch(ip, c, address, format, title) { const r = await ask(ip, "POST", callOf(c, address, format, title), 2 * hear); if (shut(r)) throw told(SHUT, "roku-shut"); if (!fine(r)) throw told(`the Roku would not open ${c.name} (it answered ${r.status})`); }
    const awake = async (ip) => { const d = await probe(ip); if (d) known.set(ip, { ...known.get(ip), ...d }); if (d && d.asleep) await ask(ip, "POST", "/keypress/PowerOn").catch(() => {}); return known.get(ip) || { ip }; };
    /** Hands any address to the Roku at `ip` (POST /roku/cast). */
    async function cast(ip, url, format = "auto") { await awake(ip); const c = await channel(ip), f = await ready(url, c.here), kind = format && format !== "auto" ? format : f.format; await launch(ip, c, f.address, kind, f.title); return { ok: true, format: kind, channel: c.name }; }

    // ---- what is on
    const on = (s) => s.state === "starting" || s.state === "playing", note = (s, state, error) => { s.events.push({ at: new Date(now()).toISOString(), receiver: s.name, state, protocol: "roku", error: error || null }); if (s.events.length > 20) s.events.shift(); };
    /** It is over: `state` is ended, stopped or failed. */
    function over(s, state, why) { if (!on(s)) return; s.state = state; s.endedAt = new Date(now()).toISOString(); clearTimeout(s.timer); if (state === "failed") s.error = { code: "roku", message: why }; note(s, state === "stopped" ? "stopped" : state, state === "failed" ? why : null); if (s.done) s.done(why || ""); }
    const shown = (s) => ({ id: s.id, kind: s.kind, to: [s.name], source: s.source, state: s.state, startedAt: s.startedAt, endedAt: s.endedAt || null, error: s.error || null, receivers: { [s.name]: { protocol: "roku", state: s.state === "playing" ? "connected" : s.state === "starting" ? "connecting" : s.state, error: s.error ? s.error.message : null } }, playerUrl: null, info: s.at === undefined ? null : { at: s.at, of: s.of }, note: s.note || null, frames: s.count ? s.count.frames : 0, audioFrames: s.count ? s.count.audio : 0, backedUp: 0, events: s.events.slice(-10) });
    /** Looks what the Roku is doing, again and again, until it is over. A Roku that will not say is taken at its word: it was handed the film. */
    async function look(s) {
        if (!on(s)) return; if (s.until && now() > s.until) { over(s, "ended"); return void home(s); } const r = await ask(s.ip, "GET", "/query/media-player").catch(() => null); if (!on(s)) return; const p = r && fine(r) ? playerOf(r.body) : null, ours = p && (!p.channel || p.channel === s.channel.id), gone = now() - s.since, came = s.came ? s.came() : 1, begun = () => { if (!s.seen) { s.seen = true; s.state = "playing"; note(s, "connected"); } }; let loading = false;
        if (!r) { if (++s.lost > 4) return over(s, "failed", "the Roku no longer answers"); } else { s.lost = 0;
            if (!p) { if (came) begun(); if (s.seen && s.seconds && gone > (s.seconds + 20) * 1000) return over(s, "ended"); }   /* it does not tell what it plays: it came for the film, and the film is so long, and there is no more to know */
            else if (ours && p.error && came) return over(s, "failed", "the Roku could not play it");
            else if (ours && /^(play|buffer|pause|open|startup)$/.test(p.state)) { s.quiet = 0; if (p.state === "play") begun(); else loading = p.state !== "pause"; s.at = p.at; s.of = p.of; }
            else if (s.seen && ++s.quiet > 1) return over(s, "ended"); }
        if (r && !s.seen && gone > patience * (loading ? 3 : 1)) { if (came && s.seconds && s.seconds * 1000 < patience) return over(s, "ended"); /* so short that it was over between two looks */ return over(s, "failed", came ? `the Roku opened ${s.channel.name}, but it does not play` : `the Roku opened its channel but never came for the ${s.kind === "live" ? "picture" : "film"}. Most often this computer's firewall is in the way: let this engine's port in from your own network`); }
        s.timer = setTimeout(() => look(s), every); if (s.timer.unref) s.timer.unref();
    }
    const list9 = (ip) => sessions.filter((s) => s.ip === ip && on(s));
    /** Puts something on one Roku. `how(channel)` resolves to { address, format, title, came }. */
    async function put(ip, kind, source, how) {
        if (off) throw told("Rokus are switched off here (SWEK_ROKU=off)"); if (!isHome(ip)) throw told("that is not an address on a home network"); const d = await awake(ip), c = await channel(ip), f = await how(c); for (const o of list9(ip)) over(o, "stopped");   /* a TV shows one thing: what comes now takes its place */
        const s = { id: "roku-" + ++count, kind, ip, name: called(d), source, state: "starting", startedAt: new Date(now()).toISOString(), since: now(), channel: c, came: f.came, seconds: f.seconds || 0, lost: 0, quiet: 0, events: [] }; sessions.push(s); while (sessions.length > KEEP) { const i = sessions.findIndex((x) => !on(x)); if (i < 0) break; sessions.splice(i, 1); }
        s.film = f; return f.wait ? s : opened(s);
    }
    /** Opens the channel with what it is to show, and follows it from then on. */
    async function opened(s) { try { await launch(s.ip, s.channel, s.film.address, s.film.format, s.film.title); } catch (e) { over(s, "failed", e.message); throw e; } if (!on(s)) return s; s.since = now(); s.timer = setTimeout(() => look(s), every); if (s.timer.unref) s.timer.unref(); return s; }
    const ipOf = (to) => { const m = /^roku:\s*([\d.]+)$/i.exec(String(to || "").trim()); if (!m || !isHome(m[1])) throw told("a Roku is named by its address on this network: roku:192.168.1.20"); return m[1]; };
    /** Plays a film (an address) on the Roku `to`. Resolves to { ok, session } or { ok: false, error, code }. */
    async function play(to, url) { try { return { ok: true, session: shown(await put(ipOf(to), "play", String(url), (c) => ready(url, c.here))) }; } catch (e) { return { ok: false, error: e.message, code: e.code || "roku" }; } }
    /** Home is pressed on the remote, but only while it is our channel that is open. */
    async function home(s) { const a = await ask(s.ip, "GET", "/query/active-app").catch(() => null); if (a && fine(a) && /<app[\s>]/.test(a.body) && !appsOf(a.body).some((x) => x.id === s.channel.id)) return; const h = await ask(s.ip, "POST", "/keypress/Home").catch((e) => ({ status: 0, body: e.message })); if (!fine(h)) s.error = { code: "roku-shut", message: "the Roku would not close it: press Home on its remote" }; }
    /** Stops one session, or all. */
    async function stop(id) {
        const list = sessions.filter((s) => on(s) && (!id || s.id === id)); for (const s of list) over(s, "stopped"); await Promise.all(list.map(home)); return list.map((s) => s.id);
    }
    /** What a page shows live, on one Roku or on several, each by an address of its own. Resolves to { good, failed, go, video, pcm, end, stop }: the sessions, and those that would not take it; `go()` opens the channels,
     *  once the page knows and has begun. `ask()` is called when it should send a whole picture, `gone(session, why)` when one of them is over. `end()` lets them show the rest, `stop()` does not. */
    async function live(tos, { source = "", audio = null, title = "SweK, live", ask: whole = () => {}, gone = () => {} } = {}) {
        const mine = [], failed = [], bin = (audio && ffmpeg()) || "", can = !!bin && (await run(bin, ["-hide_banner", "-version"], 8000).then((r) => r.code === 0, () => false)), hush = (why) => { for (const s of mine) s.note = "without sound: " + why; };
        const stream = hls({ rate: audio ? audio.sampleRate : 48000, channels: audio ? audio.channels : 2, bin: can ? bin : "", ask: whole, lost: hush }), done = () => { if (!mine.some(on)) stream.stop(); };
        await Promise.all(tos.map(async (to) => {
            const id = randomBytes(16).toString("hex"), g = { came: 0, live: true, give: (q, r, n) => stream.serve(q, r, n.slice(id.length + 1)) };
            try { const s = await put(ipOf(to), "live", source, async (c) => ({ wait: true, address: `${await front(c.here)}${OUT}${id}/live.m3u8`, format: "hls", title, came: () => g.came })); keep(id, g); s.count = stream; s.done = (why) => { given.delete(id); done(); gone(shown(s), why); }; mine.push(s); } catch (e) { failed.push({ to: [to], error: e.message, code: e.code || "roku" }); }
        })); if (audio && !can) hush("that needs ffmpeg (the install panel's ffmpeg row)"); if (!mine.length) stream.stop();
        return { good: mine.map(shown), failed, go: () => { for (const s of mine) if (on(s)) opened(s).catch(() => {}); }, video: stream.video, pcm: stream.pcm, stop: async () => { await Promise.all(mine.filter(on).map((s) => stop(s.id))); stream.stop(); }, end: () => { for (const s of mine) s.until = now() + 15 * every; return stream.end(); } };
    }
    return { find, devices, serve, cast, play, live, stop, ipOf, sessions: () => sessions.map(shown), off };
}
function _nets() { const out = []; try { for (const l of Object.values(os.networkInterfaces())) for (const a of l || []) if (a.family === "IPv4" && !a.internal && a.address) out.push({ address: a.address }); } catch (e) {} return out; }

module.exports = { createRokuTv, toMp4, makeArgs, inside, fits, isHome, aboutOf, appsOf, channelOf, playerOf, callOf, formatOf, MAKERS, ASSISTANT, OUT, SHUT, LACKS };
