// WebGLEngine/ui/townFilm.mjs -- 2026-12-24 -- FILMING IN AVATAR TOWN, AND THE FILM ON YOUR TV. The camera your avatar holds is world/townCamera.mjs; this is its viewfinder, the film with its sound,
// and what becomes of it: send it to a TV, or save it.
//
// THE PICTURE is the town drawn once more from the lens, in a corner of the same canvas, and taken from there; nothing on the page over the town (names, buttons) is on it. What people say is written
// at its foot. THE SOUND is the town's own weather and horns, your voice if you tick the box, and, where this computer has a voice of its own (/tts/speak), Ada and Bo: a browser's voice cannot be
// recorded by the page that uses it, which is why their words are on the picture as well.
// TO A TV, TWO WAYS, both through ui/tvOut.js and ai-bridge/tvpipeBridge.js (Apple TV and AirPlay, Chromecast and Google Cast; 2026-12-25: ai-bridge/rokuTv.js for a Roku without AirPlay, and several TVs at once): a finished film goes to this engine's own computer
// (ai-bridge/townClips.js), which plays it to the TV; with no ffmpeg there this page plays it to the TV itself. Or live, as you film.
// TOWN TV (2026-12-25) is a fourth camera that nobody holds: it picks its own shots (`channel`, which avatar-town.html makes of ui/townShow.mjs). It can fill the window, and then the picture is the very one that is
// filmed and sent, titles and all, and the town is drawn once for both. Friends' words are never written on it, and the names of the owner's lamps are off the wall while it is drawn.
// WHO: only this computer and its own network may put something on the TV. A friend who came by a tunnel can film and save.
// Gate: tools/ship/townCamera-selfcheck.mjs.
"use strict";
import * as THREE from "../vendor/three/three.module.js";
import { WAYS, WIDE, createFilmCamera, tellWay, wayOf } from "../world/townCamera.mjs";

/** What a recorder is asked for, best first: what TVs and phones play as it is, then what any browser can make. Never plain "video/mp4": a browser may say yes to that and fill it with something no TV plays (render/blobRecorder.js). */
export const KINDS = Object.freeze(["avc1.640028,mp4a.40.2", "avc1.4D4028,mp4a.40.2", "avc1.42E01F,mp4a.40.2"].map((c) => ({ mime: "video/mp4;codecs=" + c, ext: "mp4" })).concat(["video/webm;codecs=vp8,opus", "video/webm;codecs=vp9,opus", "video/webm"].map((mime) => ({ mime, ext: "webm" }))));
export const kindFor = (can) => KINDS.find((k) => can(k.mime)) || null;
export const SIZES = Object.freeze({ 720: { w: 1280, h: 720, bits: 5e6 }, 1080: { w: 1920, h: 1080, bits: 9e6 } }), LONGEST = 600, IDLE = { w: 480, h: 270 };
export const clock = (s) => { const n = Math.max(0, Math.floor(s)); return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0"); };
export const fileName = (d, ext) => { const p = (n) => String(n).padStart(2, "0"); return `avatar-town-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.${ext}`; };
/** The part of a window, or of a canvas, that is 16 to 9, and the lens the whole of it needs so that this part sees what the film sees. */
export function frameIn(w, h, fov) { const wide = w / h > WIDE, ch = wide ? h : w / WIDE, cw = wide ? h * WIDE : w; return { x: (w - cw) / 2, y: (h - ch) / 2, w: cw, h: ch, fov: (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * (h / ch)) * 180) / Math.PI }; }
/** Words in lines of at most `most` letters, three lines at the most. */
export function linesOf(text, most = 46) { const out = [""]; for (const w of String(text).split(/\s+/).filter(Boolean)) { const l = out[out.length - 1]; if (l && l.length + 1 + w.length > most) out.push(w); else out[out.length - 1] = l ? l + " " + w : w; } return out.length > 3 ? [...out.slice(0, 2), out[2].slice(0, most - 1) + "\u2026"] : out[0] ? out : []; }
/** A WebM from a recorder does not say how long it is, so a player shows no length and cannot move about in it. This writes the length into its header. `head` is the first part of the film, which has it. */
export function withLength(head, ms) {
    const b = head, at = (() => { for (let i = 0, n = Math.min(b.length - 12, 8192); i < n; i++) if (b[i] === 0x15 && b[i + 1] === 0x49 && b[i + 2] === 0xa9 && b[i + 3] === 0x66) return i + 4; return -1; })(); if (at < 0 || !(ms > 0)) return b;
    const num = (i) => { const n = Math.clz32(b[i]) - 23; let v = b[i] & (0xff >> n); for (let k = 1; k < n; k++) v = v * 256 + b[i + k]; return [n, v]; }, [n, size] = num(at), from = at + n, to = from + size; if (n > 8 || to > b.length) return b; let scale = 1e6;
    for (let i = from; i < to;) { const l = Math.clz32(b[i]) - 23; let id = 0; for (let k = 0; k < l; k++) id = id * 256 + b[i + k]; const [m, len] = num(i + l), d = i + l + m; if (l > 4 || m > 8 || d + len > to) return b; if (id === 0x2ad7b1) { scale = 0; for (let k = 0; k < len; k++) scale = scale * 256 + b[d + k]; } if (id === 0x4489) { const v = new DataView(b.buffer, b.byteOffset + d, len), was = len === 8 ? v.getFloat64(0) : v.getFloat32(0); if (!(was > 0)) { const o = b.slice(), w = new DataView(o.buffer, d, len); if (len === 8) w.setFloat64(0, (ms * 1e6) / scale); else w.setFloat32(0, (ms * 1e6) / scale); return o; } return b; } i = d + len; }
    const out = new Uint8Array(b.length - n + 8 + 11), v = new DataView(out.buffer); out.set(b.subarray(0, at)); v.setUint32(at, 0x01000000 + Math.floor((size + 11) / 2 ** 32)); v.setUint32(at + 4, (size + 11) >>> 0); out.set(b.subarray(from, to), at + 8); const e = at + 8 + size; out.set([0x44, 0x89, 0x88], e); v.setFloat64(e + 3, (ms * 1e6) / scale); out.set(b.subarray(to), e + 11); return out;
}

/** The cameras friends hold: each is drawn in their hands, or standing where they put it. */
export function createFriendCameras(scene, ground) {
    const all = new Map(), face = new THREE.Vector3(); return { all, step(dt, folk) {
        const here = new Map(); for (const p of folk) { const w = wayOf(p.doing); if (w) here.set(p.body, w); }
        for (const [b, c] of all) if (!here.has(b)) { c.step(dt, null); c.idle += dt; if (c.idle > 0.5 || !folk.some((p) => p.body === b)) { c.leave(); all.delete(b); } }   // the arm comes down first
        for (const [b, w] of here) { let c = all.get(b); if (!c) all.set(b, c = createFilmCamera(scene)); c.idle = 0; if (w.at) c.faceOf(b, face); c.step(dt, { way: w.way, body: b, heading: b.head, pitch: 0, zoom: 0.1, look: w.at ? face : null, at: w.at, ground: w.at ? ground(w.at.x, w.at.z) : 0 }); }
    } };
}
/** This computer's own voice (/tts/speak), played where a film can hear it. say() gives { stop }, or null where there is none, and then asks no more for a minute. */
export function createOwnVoice(noise, { play = () => import("./mouthLevel.mjs"), now = Date.now } = {}) {
    let until = 0; return { async say(text, { onLevel, onEnd }) { if (now() < until) return null; try { const j = await post("/tts/speak", { text, wav: true, live: true }); if (!j.ok || !j.wav) throw new Error(j.error || "no voice"); noise.start(); return await (await play()).playMeasured(j.wav, { context: noise.context, out: noise.out, onLevel, onEnd }); } catch (e) { until = now() + 60000; return null; } } };
}

const el = (tag, more = {}, ...kids) => { const { cls, on, ...rest } = more, e = Object.assign(document.createElement(tag), rest); if (cls) e.className = cls; for (const [k, f] of Object.entries(on || {})) e.addEventListener(k, f); e.append(...kids); return e; };
const post = async (url, body) => { const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return r.json(); };
/** Sends a film to this engine's computer, telling how much of it has gone. */
const upload = (blob, onPart) => new Promise((done) => { const x = new XMLHttpRequest(); x.open("POST", "/town/clip"); x.setRequestHeader("Content-Type", blob.type.split(";")[0]); x.upload.onprogress = (e) => e.lengthComputable && onPart(e.loaded / e.total); x.onload = () => { let j = null; try { j = JSON.parse(x.responseText); } catch (e) {} done(j || { ok: false, error: "it answered " + x.status }); }; x.onerror = () => done({ ok: false, error: "it cannot be reached" }); x.send(blob); });

/**
 * panel, button: where it is on the page. me(): your avatar's body; view(): which way you look; talking(): whom you talk with, or null; words(): what is being said, [{ name, text, x, z }]; noise: world/townScene.mjs's
 * sounds; ground(x, z); free(x, z): whether its stand can stand there; back(): gives the keys back to the town.
 * tvButton, channel: Town TV's. channel: { lens, shot (world/townDirector.mjs's answer, or null while there is none), on(), off(), skip(), during(f): f() with the town as that camera is to see it, whole(): the picture to show instead of the town, or null, words(), paint(g, W, H) }.
 */
export function createTownFilm({ scene, renderer, panel, button, tvButton = null, channel = null, data, me, view, noise, ground, talking = () => null, words = () => [], free = () => true, back = () => {}, tv = () => import("./tvOut.js") }) {
    const shown = el("canvas", { width: IDLE.w, height: IDLE.h }), g = shown.getContext("2d"), small = el("canvas", { width: 256, height: 144 }), sg = small.getContext("2d"), map = new THREE.CanvasTexture(small); map.colorSpace = THREE.SRGBColorSpace; shown.setAttribute("role", "img"); shown.setAttribute("aria-label", "What your camera sees");
    const cam = createFilmCamera(scene, { map }), eye = new THREE.PerspectiveCamera(46, 1, 0.05, 700), mid = new THREE.Vector3(), other = new THREE.Vector3(); let way = "", zoom = 0.2, pitch = 0, through = false, at = null, due = 9, screenAt = 0, mine = null, mic = null, mix = null, rec = null, parts = [], clip = null, live = null, onTv = null, yours = false, busy = "", since = 0, sum = 0, first = true, asked = false, still = 0;
    const local = /^(localhost|127\.|\[::1\])/.test(location.host), now = () => performance.now(), rolling = () => !!(rec || live), long = () => (sum + (since ? now() - since : 0)) / 1000, aims = () => way === "hand" && !talking(), isTv = () => way === "tv", alone = () => isTv() && through && !clip && !!channel.shot;
    // ---- the panel
    const time = el("span", { cls: "rec", hidden: true }), note = el("p", { cls: "note" }), ways = el("div", { cls: "ways" }), slide = el("input", { type: "range", min: 0, max: 1, step: 0.01, value: zoom, on: { input: () => { zoom = +slide.value; }, pointerup: back } }), size = el("select", { on: { change: back } }, new Option("720p", "720"), new Option("1080p", "1080")), voice = el("input", { type: "checkbox", on: { change: () => useMic(voice.checked) } }), write = el("input", { type: "checkbox", checked: true, on: { change: back } });
    const film = el("button", { type: "button", cls: "go", on: { click: () => { if (rec) stop(); else start(); back(); } } }), lively = el("button", { type: "button", on: { click: () => (live ? endLive() : goLive()) } }), look = el("button", { type: "button", textContent: "Look through it", on: { click: () => peer(!through) } }), skip = el("button", { type: "button", textContent: "Another shot", on: { click: () => { channel.skip(); back(); } } }), whole = el("button", { type: "button", textContent: "Full screen", on: { click: () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else { peer(true); document.documentElement.requestFullscreen().catch(() => tell("This browser would not fill the screen.")); } } } });
    const picture = el("div", { cls: "view" }, shown, time), wide9 = el("label", { cls: "wide" }, "Zoom", slide), taking = el("div", { cls: "taking" }, ways, wide9, el("div", { cls: "row" }, film, look), el("div", { cls: "row" }, skip, whole), el("div", { cls: "row air" }, lively), el("details", {}, el("summary", { textContent: "Sound and size" }), el("label", {}, voice, "my voice, from the microphone"), el("label", {}, write, "what people say, in writing"), el("label", {}, "size", size)));
    const player = el("video", { controls: true, playsInline: true }), send = el("button", { type: "button", cls: "go", textContent: "Send to a TV", on: { click: () => toTv() } }), save = el("button", { type: "button", textContent: "Save", on: { click: () => keep() } }), again = el("button", { type: "button", textContent: "Film another", on: { click: () => another() } }), done = el("div", { cls: "done", hidden: true }, player, el("div", { cls: "row" }, send), el("div", { cls: "row" }, save, again));
    const link = el("a", { target: "_blank", rel: "noopener", hidden: true, textContent: "Open the player" }), off = el("button", { type: "button", hidden: true, textContent: "Stop it on the TV", on: { click: () => endTv() } }); ways.setAttribute("role", "group"); ways.setAttribute("aria-label", "Where the camera is"); note.setAttribute("role", "status"); player.setAttribute("aria-label", "Your film");
    for (const [k, name] of [...Object.entries(WAYS), ...(channel ? [["tv", "Town TV"]] : [])]) ways.append(el("button", { type: "button", textContent: name, value: k, on: { click: () => { use(k); back(); } } })); panel.replaceChildren(picture, done, note, el("div", { cls: "row" }, link, off), taking);
    const bars = el("div", { id: "bars", hidden: true }); panel.after(bars); const tell = (t) => { note.textContent = t || ""; };
    function paint() {
        for (const b of ways.children) b.setAttribute("aria-pressed", String(b.value === way)); const T = isTv(); button.setAttribute("aria-pressed", String(!!way && !T)); button.textContent = way && !T ? "Put the camera away" : "Camera"; if (tvButton) { tvButton.setAttribute("aria-pressed", String(T)); tvButton.textContent = T ? "Switch Town TV off" : "Town TV"; } shown.setAttribute("aria-label", T ? "Town TV" : "What your camera sees"); wide9.hidden = T; skip.hidden = whole.hidden = !T; whole.textContent = document.fullscreenElement ? "Leave full screen" : "Full screen"; film.textContent = rec ? "\u25a0 Stop" : "\u25cf Film"; film.disabled = !!busy && !rec; lively.textContent = live ? "Stop showing it live" : "Show it live on a TV"; look.setAttribute("aria-pressed", String(through)); look.textContent = through ? "Look at the town" : T ? "Fill the window" : "Look through it";
        lively.hidden = send.hidden = !yours; lively.disabled = send.disabled = !!busy; size.disabled = rolling(); time.hidden = !rolling(); picture.hidden = !!clip; taking.hidden = !!clip; done.hidden = !clip; panel.hidden = !way && !clip && !onTv; off.hidden = !onTv; cam.light(rolling()); panel.classList.toggle("through", through && !clip); bars.hidden = !(through && way); bars.classList.toggle("tv", T); data.watch = T && through && !clip ? "tv" : ""; data.camera = way; data.film = rec ? "filming" : clip ? "done" : ""; data.tv = live ? "live" : onTv ? onTv.state : "";
    }
    // ---- holding it
    function use(k) { if (!Object.hasOwn(WAYS, k) && !(k === "tv" && channel)) return; if (clip) another(); const was = way; if (was === "tv" && k !== "tv") { peer(false); channel.off(); } if (k === "stand") { const m = me(); let d = 0.4; while (d < 1.1 && free(m.x + Math.sin(m.head) * (d + 0.1), m.z + Math.cos(m.head) * (d + 0.1))) d += 0.1; at = { x: m.x + Math.sin(m.head) * d, z: m.z + Math.cos(m.head) * d }; } if (k === "hand" && way !== "hand") pitch = 0; way = k; if (!asked) { asked = true; ask(); } if (k === "tv") { bars.removeAttribute("style"); if (was !== "tv") { tell("Town TV finds its own shots, and goes on until you switch it off."); channel.on().catch((e) => { if (isTv()) away(); panel.hidden = false; tell("Town TV could not be started: " + ((e && e.message) || e) + "."); }); } } else if (first) { first = false; tell(matchMedia("(pointer:coarse)").matches ? "Drag on the town to aim it." : "Drag to aim it. Q and E turn it, the wheel zooms."); } else if (was === "tv") tell(""); seat(); paint(); }
    function away() { if (rec) stop(); if (live) endLive(); peer(false); if (isTv()) channel.off(); way = ""; paint(); }
    function peer(on) { through = !!on && !!way; still = 0; seat(); paint(); if (on) back(); else if (document.fullscreenElement && isTv()) document.exitFullscreen().catch(() => {}); }
    /** Town TV fills the window with its own picture; for the other cameras the town itself is drawn as their lens sees it. */
    function seat() { const big9 = isTv() && through && !clip; if (big9 !== (shown.parentNode === bars)) { if (big9) bars.append(shown, time); else picture.append(shown, time); } little(); }
    document.addEventListener("fullscreenchange", () => paint()); if (tvButton) tvButton.onclick = () => { if (isTv()) away(); else { use("tv"); peer(true); } back(); };
    button.onclick = () => { if (way && !isTv()) away(); else if (clip) { panel.hidden = !panel.hidden; return; } else use("hand"); back(); };
    /** Whether this page may put a film on the TV: the bridge decides, by where the page is opened. */
    async function ask() { try { const r = await fetch("/town/clip"); yours = r.ok && (await r.json()).yours === true; } catch (e) { yours = false; } paint(); }
    // ---- your own voice
    async function useMic(on) {
        if (!on) { if (mine) for (const t of mine.getTracks()) t.stop(); if (mic) mic.disconnect(); mine = mic = null; return; }
        try { if (!navigator.mediaDevices) throw new Error("a page may only listen on this computer itself or over https"); noise.start(); mine = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); if (!voice.checked) return useMic(false); mic = noise.context.createMediaStreamSource(mine); if (mix) mic.connect(mix.into); } catch (e) { voice.checked = false; mine = mic = null; tell("Your microphone could not be used: " + ((e && e.message) || e) + "."); }
    }
    /** The town's sound as a stream of its own, for a film or for a TV. */
    function sound() { if (!mix) { noise.start(); mix = noise.tap(); if (mix && mic) mic.connect(mix.into); } return mix ? mix.stream.getAudioTracks().map((t) => t.clone()) : []; }
    function hush() { if (rolling() || !mix) return; if (mic) try { mic.disconnect(mix.into); } catch (e) {} mix.leave(); mix = null; }
    /** A canvas that is given another size is emptied. The picture stays on it, so that a film does not begin black. */
    const sized = (s) => { if (shown.width === s.w) return s; const was = el("canvas", { width: shown.width, height: shown.height }); was.getContext("2d").drawImage(shown, 0, 0); shown.width = s.w; shown.height = s.h; g.drawImage(was, 0, 0, s.w, s.h); return s; }, big = () => sized(SIZES[size.value]), little = () => { if (!rolling()) sized(isTv() && through && !clip ? SIZES[innerWidth * devicePixelRatio > 1500 ? 1080 : 720] : IDLE); };
    // ---- the film
    function start() {
        const can = window.MediaRecorder && shown.captureStream, kind = can && kindFor((m) => MediaRecorder.isTypeSupported(m)); if (!kind) return tell("This browser cannot make a film."); if (!way) use("hand"); tell(""); const s = big(), stream = shown.captureStream(30); for (const t of sound()) stream.addTrack(t);
        let r; try { r = new MediaRecorder(stream, { mimeType: kind.mime, videoBitsPerSecond: s.bits, audioBitsPerSecond: 128000 }); } catch (e) { little(); hush(); return tell("The film could not be started: " + ((e && e.message) || e)); }
        rec = r; parts = []; sum = 0; since = now(); r.ondataavailable = (e) => { if (e.data && e.data.size) parts.push(e.data); }; r.onerror = (e) => stop("It stopped by itself: " + ((e.error && e.error.message) || "no reason was given") + ". "); r.onstop = () => { if (rec === r) { r.took = long(); rec = null; since = sum = 0; } for (const t of stream.getTracks()) t.stop(); finish(kind, r.took || long(), r.why || ""); }; r.start(1000); paint();
    }
    function stop(why = "") { const r = rec; if (!r) return; r.took = long(); r.why = why; rec = null; since = 0; sum = 0; if (r.state !== "inactive") r.stop(); busy = "film"; paint(); }
    async function finish(kind, took, why) {
        busy = ""; const got = parts; parts = []; little(); hush(); if (!got.length) { tell("Nothing was filmed."); return paint(); }
        const type = kind.mime.split(";")[0], open = (() => { let n = 0, size = 0; while (n < got.length && size < 16384) size += got[n++].size; return n; })(), head = kind.ext === "webm" ? [withLength(new Uint8Array(await new Blob(got.slice(0, open)).arrayBuffer()), took * 1000)] : got.slice(0, open); clip = { blob: new Blob([...head, ...got.slice(open)], { type }), ext: kind.ext, seconds: took, name: fileName(new Date(), kind.ext), safe: false }; clip.url = player.src = URL.createObjectURL(clip.blob); peer(false); tell(`${why}Your film: ${clock(took)}, ${Math.max(0.1, clip.blob.size / 1e6).toFixed(1)} MB.${yours ? "" : " Only the computer that runs this engine, and its own network, can send it to a TV."}`); data.filmed = String(clip.blob.size); paint();
    }
    function keep() { if (!clip) return; el("a", { href: clip.url, download: clip.name }).click(); clip.safe = true; tell(`Saved as ${clip.name}.` + (clip.ext === "webm" ? " It is a WebM film: browsers and VLC play it, some phones do not." : "")); }
    function another() { if (clip) { player.pause(); player.removeAttribute("src"); player.load(); URL.revokeObjectURL(clip.url); clip = null; } tell(""); if (!way) way = "hand"; paint(); }
    addEventListener("beforeunload", (e) => { if (rec || (clip && !clip.safe)) e.preventDefault(); });
    // ---- the TV
    const trying = async (what, f) => { if (busy) return; busy = what; paint(); try { await f(); } catch (e) { tell(String((e && e.message) || e)); } busy = ""; paint(); };
    let named = (to) => String(to); const which = async (t, by) => { tell("Looking for TVs on this network\u2026"); const to = await t.pickTv(by, { several: true, roku: true }); if (t.nameOf) named = t.nameOf; if (!to) tell(""); return to; }, called = (to) => named(to), open = (s) => { link.hidden = !(local && s && s.playerUrl); if (!link.hidden) link.href = s.playerUrl; };
    const isOn = (s) => s && (s.state === "playing" || s.state === "starting"), whyOf = (s) => (s.error && s.error.message) || "no reason was given", both = (l) => named(l.flatMap((s) => s.to));
    /** Follows what is on the TV, or on each of several, until it is over. `failed` are those that would not take it. A Roku opens its channel first, and says so until it plays. */
    function follow(t, sessions, to, how, failed = []) {
        const all = sessions.filter(Boolean), ids = all.map((s) => s.id), gone = new Set(), no = failed.map((f) => ` ${called(f.to)} did not take it: ${f.error || "no reason was given"}.`).join(""), here = how ? " This page is playing it, so leave it open." : "", rest = (Array.isArray(to) ? to : [to]).filter((x) => !failed.some((f) => [].concat(f.to).includes(x))), on9 = rest.length === 1 ? rest[0] : rest;
        const saying = (l) => (l.some((s) => s.state === "starting" && s.id.startsWith("roku-")) ? `${both(l.filter((s) => s.state === "starting"))} is getting your film\u2026` : `Your film is playing on ${l === all ? called(on9) : both(l)}.`) + here;
        open(all[0]); onTv = { ids, state: "playing", to: on9, how }; let last = saying(all) + no; tell(last); if (clip) clip.safe = true; paint(); if (!ids.length) return;
        const mineNow = onTv, halt = t.watch((d, st) => {
            if (onTv !== mineNow) return halt(); const l = (st.sessions || []).filter((x) => ids.includes(x.id)), going = l.filter(isOn), bad = l.filter((x) => x.state === "failed" && !gone.has(x.id)); for (const b of bad) gone.add(b.id); const stopped = bad.map((s) => `${both([s])} stopped: ${whyOf(s)}.`).join(" ");
            if (going.length) { const now = (stopped ? stopped + " " : "") + saying(going.length === all.length ? all.map((s) => going.find((x) => x.id === s.id)) : going); if (stopped || (now !== last && !no)) tell((last = now)); return; }
            halt(); onTv = null; link.hidden = true; tell(stopped || `The film on ${called(on9)} is over.`); paint();
        }, { intervalMs: 1500 });
    }
    const toTv = () => trying("tv", async () => {
        if (!clip) return; const t = await tv(), to = await which(t, send); if (!to) return; const film9 = clip; tell("Getting the film ready\u2026"); const up = await upload(film9.blob, (p) => tell(`Getting the film ready: ${Math.round(100 * p)}%`)); if (!up.ok) throw new Error("The film could not be handed over: " + (up.error || "no reason was given") + ".");
        tell(`Asking ${called(to)}\u2026`); const pins = t.watchPins(); let r; try { r = await post("/tv/play", { to, url: up.url }); } finally { pins(); } if (r.ok) return follow(t, r.sessions || [r.session], to, "", r.failed); if (r.code !== "ffmpeg-missing") throw new Error(`${called(to)} did not take it: ${r.error || "no reason was given"}.`); await playHere(t, film9, to);
    });
    /** With no ffmpeg on the engine's computer this page plays the film and sends what it shows, as it goes. */
    async function playHere(t, film9, to) {
        const v = el("video", { src: film9.url, playsInline: true }); await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error("This page could not play the film.")); }); const c = el("canvas", { width: v.videoWidth & ~1, height: v.videoHeight & ~1 }), q = c.getContext("2d"); noise.start(); const ac = noise.context, d = ac && ac.createMediaStreamDestination(); if (ac) ac.createMediaElementSource(v).connect(d);
        q.drawImage(v, 0, 0, c.width, c.height); const l = await t.startLive(to, { canvas: c, fps: 30, audio: !!d, audioStream: d && d.stream }), timer = setInterval(() => { q.drawImage(v, 0, 0, c.width, c.height); if (l.stats().ended) end(); }, 33), end = () => { clearInterval(timer); v.pause(); l.stop(); }; await v.play(); follow(t, l.stats().sessions, to, "here", l.stats().refused); const mine = onTv; mine.end = end; v.onended = () => setTimeout(async () => { mine.end = null; await l.end(); end(); }, 1200);   // a Roku is behind and shows the rest
    }
    async function endTv() { const o = onTv; if (!o) return; onTv = null; link.hidden = true; tell("Stopped."); paint(); if (o.end) o.end(); else for (const id of o.ids) await post("/tv/stop", { id }).catch(() => {}); }
    /** What is said while it is live: which TVs show it, which are still opening their channel, which have stopped, and which would not take it. */
    function onAir(t, l) {
        const st = l.stats(), gone = new Map(), no = st.refused.map((f) => ` ${called(f.to)} did not take it: ${f.error || "no reason was given"}.`).join("") + (st.audioWhy ? ` Without sound: ${st.audioWhy}.` : ""), roku = (s) => s.id.startsWith("roku-"); let last = "";
        const say = (all) => { const on = all.filter((s) => s.state === "playing"), soon = all.filter((s) => s.state === "starting"), note = all.find((s) => isOn(s) && s.note), text = [on.length && `${isTv() ? "Town TV" : "What your camera sees"} is live on ${both(on)}.`, on.some(roku) && "A Roku shows it some seconds later.", soon.length && `${both(soon)} ${soon.length > 1 ? "are opening their channels" : "is opening its channel"}\u2026`, note && `On ${both([note])} it is ${note.note}.`, ...gone.values()].filter(Boolean).join(" ") + no; if (text !== last) tell((last = text)); };
        say(st.sessions); const halt = t.watch((d, now9) => { if (live !== l) return halt(); const all = st.sessions.map((s) => (now9.sessions || []).find((x) => x.id === s.id)).filter(Boolean); for (const s of all) if (!isOn(s) && !gone.has(s.id)) gone.set(s.id, `${both([s])} has stopped${s.state === "failed" ? ": " + whyOf(s) : ""}.`); if (all.some(isOn)) say(all); }, { intervalMs: 1500 });
    }
    const goLive = () => trying("live", async () => {
        const t = await tv(), to = await which(t, lively); if (!to) return; if (!way) use("hand"); tell(`Asking ${called(to)}\u2026`); big(); live = { stats: () => ({}) }; let l; try { const track = sound(); l = await t.startLive(to, { canvas: shown, fps: 30, bitrate: SIZES[size.value].bits, title: "Avatar Town, live", audio: track.length > 0, audioStream: track.length ? new MediaStream(track) : null }); } catch (e) { live = null; little(); hush(); throw new Error(`${called(to)} did not take it: ${(e && e.message) || e}.`); }
        live = l; open(l.stats().sessions.find((s) => s.playerUrl)); onAir(t, l);
    });
    function endLive(why) { if (!live) return; const l = live; live = null; if (l.stop) l.stop(); link.hidden = true; little(); hush(); tell(why ? `It is no longer live: ${why}.` : "It is no longer live."); paint(); }
    // ---- every frame
    const words9 = () => { if (isTv()) return channel.words(); let best = null, far = 16; for (const w of words()) { const d = w.x === undefined ? 0 : Math.hypot(w.x - cam.lens.position.x, w.z - cam.lens.position.z); if (w.text && w.text !== "\u2026" && d < far) { far = d; best = w; } } return best; };
    function take(sx, sy, sw, sh, from = renderer.domElement) {
        const W = shown.width, H = shown.height; g.drawImage(from, sx, sy, sw, sh, 0, 0, W, H); if (isTv()) channel.paint(g, W, H); const w = write.checked ? words9() : null; if (w) { const px = Math.round(H * 0.043), lines = linesOf(`${w.name}: ${w.text}`), pad = 0.55 * px; g.font = `600 ${px}px system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; const wide = Math.max(...lines.map((l) => g.measureText(l).width)) + 2 * pad, high = lines.length * 1.28 * px + pad, top = H * 0.94 - high; g.fillStyle = "rgba(8,14,24,.66)"; g.beginPath(); g.roundRect((W - wide) / 2, top, wide, high, 0.35 * px); g.fill(); g.fillStyle = "#fff"; lines.forEach((l, i) => g.fillText(l, W / 2, top + pad / 2 + (i + 0.5) * 1.28 * px)); } data.caption = w ? w.text : "";
        if (now() - screenAt > 110) { screenAt = now(); sg.drawImage(shown, 0, 0, 256, 144); map.needsUpdate = true; }
    }
    paint(); return {
        cam, eye, panel, use, away, start, stop, peer, get way() { return way; }, get aims() { return aims(); }, get through() { return through && !!way && !isTv(); }, get rolling() { return rolling(); }, get clip() { return clip; }, get zoom() { return zoom; }, get tilt() { return Math.max(0.1, Math.min(1.1, 0.2 - pitch)); }, get stand() { return at; }, picture: shown,
        get tv() { return isTv(); }, /** Town TV fills the window: the town need not be drawn for the page as well. */ get alone() { return alone(); }, get live() { return !!live; },
        /** What friends are told: which camera is in your hands, or that Town TV is on the air and they may be on it. */
        doing: () => (isTv() ? (rolling() ? "tv" : "") : tellWay(way, at)),
        /** A pointer has moved, or a finger was put on the picture: the buttons come back. */ stir() { still = 0; },
        /** A drag while it is in your hand aims it, the finer the closer the lens. Gives how far the view turns, or null when the drag is not for the camera. */
        drag(dx, dy) { if (!aims()) return null; const f = Math.min(1, cam.lens.fov / 46); pitch = Math.max(-1.2, Math.min(1.2, pitch - 0.004 * f * dy)); return 0.006 * f * dx; },
        /** How fast Q and E turn it. */
        get pace() { return way === "hand" ? 0.9 * Math.min(1, cam.lens.fov / 46) : 1.2; },
        wheel(d) { if (!way || isTv()) return false; zoom = Math.max(0, Math.min(1, zoom - d * 0.0012)); slide.value = zoom; return true; },
        /** Which way "up" is when you walk: through a camera on its stand it is away from the lens. */
        get yaw() { return through && way === "stand" ? cam.heading - Math.PI : null; },
        step(dt) {
            still += dt; document.body.classList.toggle("quiet", alone() && still > 3 && !panel.querySelector(":focus-visible") && !panel.matches(":hover")); const m = me(), T = talking(); let look9 = null; if (way === "stand") { cam.faceOf(m, mid); if (T) mid.lerp((cam.faceOf(T, other), other), 0.5); mid.y -= Math.min(0.55, 0.13 * Math.hypot(mid.x - at.x, mid.z - at.z)); look9 = mid; } else if (way === "hand" && T) { cam.faceOf(T, mid); look9 = mid; } if (look9 && T && way === "hand") pitch = 0;
            cam.step(dt, way && !isTv() ? { way, body: m, heading: view() + Math.PI, pitch, zoom, look: look9, at, ground: at ? ground(at.x, at.z) : 0 } : { way: "", body: m }); if (!rolling()) return; const s = long(), t = rec ? "\u25cf " + clock(s) : "live"; if (time.textContent !== t) time.textContent = t; if (rec && rec.state === "paused") { rec.resume(); since = now(); } if (rec && s >= LONGEST) stop("Ten minutes is the longest film. "); if (live && live.stats().ended) endLive(live.stats().endedWhy || live.stats().error || "the TV ended it");
        },
        /** The town has stopped: you are behind another tab, or have gone through a door. The film waits. */
        wait() { if (rec && rec.state === "recording") { rec.pause(); sum += now() - since; since = 0; } },
        /** Before the town is drawn. Through the camera there is one picture; otherwise what the lens sees is drawn first and taken, with the shadows of the frame before. */
        before(dt, w, h) {
            if (!way || clip) return; due += dt || 1; const gl = renderer.domElement, tv9 = isTv(); if (tv9 && !channel.shot) return; if (tv9) { const pic = channel.whole(); if (pic || through) { if (due < 1 / 31) return; due = 0; if (pic) { const [pw, ph] = [pic.videoWidth || pic.width, pic.videoHeight || pic.height], cut = Math.min(pw / WIDE, ph); return take((pw - cut * WIDE) / 2, (ph - cut) / 2, cut * WIDE, cut, pic); }
                if (gl.width !== shown.width || gl.height !== shown.height) { renderer.setPixelRatio(1); renderer.setSize(shown.width, shown.height, false); } channel.during(() => renderer.render(scene, channel.lens)); return take(0, 0, gl.width, gl.height); } }   // alone: drawn once, for the window, the film and the TV
            if (through) { const f = frameIn(w, h, cam.lens.fov); eye.fov = f.fov; eye.aspect = w / h; eye.updateProjectionMatrix(); eye.position.copy(cam.lens.position); eye.quaternion.copy(cam.lens.quaternion); eye.updateMatrixWorld(true); cam.seen(false); Object.assign(bars.style, { left: f.x + "px", top: f.y + "px", width: f.w + "px", height: f.h + "px" }); return; }
            if (due < (rolling() ? 1 / 31 : 1 / 15)) return; due = 0; const p = renderer.getPixelRatio(), k = Math.min(1, gl.width / shown.width, gl.height / shown.height), vw = Math.floor(shown.width * k), vh = Math.floor(shown.height * k), was = renderer.shadowMap.autoUpdate; cam.seen(false); renderer.shadowMap.autoUpdate = false; renderer.setScissorTest(true); renderer.setViewport(0, 0, vw / p, vh / p); renderer.setScissor(0, 0, vw / p, vh / p); if (tv9) channel.during(() => renderer.render(scene, channel.lens)); else renderer.render(scene, cam.lens);
            renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h); renderer.shadowMap.autoUpdate = was; cam.seen(true); take(0, gl.height - vh, vw, vh);
        },
        after() { if (!way || clip || !through || isTv() || due < (rolling() ? 1 / 31 : 1 / 15)) return; due = 0; const gl = renderer.domElement, f = frameIn(gl.width, gl.height, 46); take(f.x, f.y, f.w, f.h); },
    };
}
