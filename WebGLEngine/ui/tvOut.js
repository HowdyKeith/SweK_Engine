// WebGLEngine/ui/tvOut.js -- UNNUMBERED (the version is chosen at ship time)
//
// THIS PAGE ON A TV. Keith: "7" (a "To TV" button in the record controls) and "8" (the engine's canvas live, WebCodecs H.264 into tvpipe's stream()). The dock's
// sixth row (ui/svgGaugeSet.js) has three buttons that import this file on their first click:
//   TO TV    pick a TV, then the bridge has tvpipe open THIS PAGE in a browser of its own and mirror it (POST /tv/share). Everything on the page goes.
//   LIVE TV  pick a TV, then THIS PAGE encodes its largest <canvas> itself (WebCodecs, H.264, Annex B) and sends each frame over the /tv/live socket; the
//            bridge hands it to tvpipe, which sends it on without re-encoding. Only the canvas goes, with less delay than TO TV.
//   TV OFF   stop whatever this bridge is sending to a TV (POST /tv/stop).
// An Apple TV that shows a PIN is answered with a prompt here (GET /tv/status lists it, POST /tv/pin answers it). Every failure is a message on the button,
// never a silent no-op. The bridge's side, and what it refuses: ai-bridge/tvpipeBridge.js. Held by tools/ship/tvOut-selfcheck.mjs.
//
// THE WIRE (the bridge's parseLiveFrame reads it): one flags byte (1 = keyframe, 2 = sound), the timestamp in microseconds as a little-endian u64, then the
// access unit, or for sound interleaved s16 little-endian PCM.
//
// SOUND TOO: LIVE TV's picker has "with this tab's sound". SweK pages each make their own AudioContext, so there is no one mixer to tap; the tab's own audio
// is what Chrome can hand over (getDisplayMedia, "share tab audio" -- one browser prompt, this tab offered first). Its track is read as AudioData, mixed to
// two channels at 48 kHz, and sent beside the frames. No sound shared (the box unticked): the canvas goes on alone, and the button says so.
//
// THE TV TALKS BACK: watch() polls /tv/status while something plays and describe() turns it into what TV OFF shows -- who is connected, who dropped out or
// came back, and the TV's own user ending it -- coloured green, amber or red; a stream that ends tells the page why.
import { createSteadyClock } from "./steadyClock.mjs";

/** One live frame as the bridge reads it. Pure. */
export function encodeLiveFrame(keyframe, ptsUs, au, audio = false) {
    const out = new Uint8Array(9 + au.byteLength), dv = new DataView(out.buffer);
    out[0] = (keyframe ? 1 : 0) | (audio ? 2 : 0); dv.setBigUint64(1, BigInt(Math.max(0, Math.round(ptsUs))), true); out.set(au instanceof Uint8Array ? au : new Uint8Array(au), 9);
    return out;
}
/** The size to encode a w x h canvas at: even, and no larger than max (default 1920 x 1080), keeping its shape. Pure. */
export function liveSize(w, h, maxW = 1920, maxH = 1080) {
    const k = Math.min(1, maxW / w, maxH / h), even = (x) => Math.max(2, 2 * Math.floor((x * k) / 2));
    return { width: even(w), height: even(h) };
}
export const AUDIO = Object.freeze({ sampleRate: 48000, channels: 2 });
/** Planar float channels (one Float32Array each, `frames` long) at `fromRate`, as interleaved s16 stereo at AUDIO.sampleRate: mono is doubled, more than two
 *  channels keep the first two, other rates are resampled linearly. Pure. */
export function toStereoS16(planes, frames, fromRate) {
    const L = planes[0], R = planes[1] || planes[0], ratio = fromRate / AUDIO.sampleRate, n = Math.max(0, Math.floor(frames / ratio)), out = new Int16Array(n * 2);
    const at = (ch, x) => { const i = Math.floor(x), f = x - i, a = ch[Math.min(i, frames - 1)], b = ch[Math.min(i + 1, frames - 1)]; return a + (b - a) * f; };
    const s16 = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
    for (let k = 0; k < n; k++) { const x = k * ratio; out[k * 2] = s16(at(L, x)); out[k * 2 + 1] = s16(at(R, x)); }
    return out;
}
/** What the dock's TV OFF shows, from GET /tv/status: { state: "off" | "on" | "trouble", caption, title, color }. Pure. */
export function describe(status, now = Date.now()) {
    const live = ((status && status.sessions) || []).filter((x) => x.state === "playing" || x.state === "starting");
    if (!live.length) {
        const last = ((status && status.sessions) || []).slice(-1)[0], ev = last && (last.events || []).slice(-1)[0];
        return { state: "off", caption: "TV OFF", color: null, title: "Nothing is on a TV" + (last && ev ? ` -- the last ${last.kind} to ${last.to.map((t) => NAMES.get(t) || t).join(", ")} ${last.state}${last.error ? ": " + last.error.message : ""}` : "") };
    }
    const BAD = ["lost", "failed", "gave-up"], recs = live.flatMap((x) => Object.entries(x.receivers || {}).map(([name, r]) => ({ name, ...r, kind: x.kind })));
    const bad = recs.find((r) => BAD.includes(r.state)), on = recs.filter((r) => r.state === "connected" || r.state === "reconnected");
    const ago = (t) => { const s2 = Math.max(0, Math.round((now - Date.parse(t)) / 1000)); return s2 < 60 ? `${s2}s ago` : `${Math.round(s2 / 60)}m ago`; };
    const lines = live.map((x) => `${x.kind === "live" ? "LIVE canvas" : x.kind === "share" ? "this page" : x.kind} -> ${x.to.map((t) => NAMES.get(t) || t).join(", ")}: ` + (Object.entries(x.receivers || {}).map(([n, r]) => `${n} ${r.state}${r.protocol ? " (" + r.protocol + ")" : ""}${r.error ? " -- " + r.error : ""}`).join("; ") || "connecting"));
    const evs = live.flatMap((x) => (x.events || []).filter((e) => e.receiver)).sort((a, b) => Date.parse(a.at) - Date.parse(b.at)).slice(-4).map((e) => `${e.receiver} ${e.state} ${ago(e.at)}`);
    const short = (n) => String(n).toUpperCase().slice(0, 8);
    if (bad) return { state: "trouble", caption: `${bad.state === "lost" ? "LOST" : "FAILED"}: ${short(bad.name)}`, color: "#ff6b6b", title: [...lines, ...(evs.length ? ["", ...evs] : []), "", "Click to stop"].join("\n") };
    return { state: "on", caption: on.length ? `ON: ${short(on[0].name)}${on.length > 1 ? " +" + (on.length - 1) : ""}` : "CONNECTING", color: on.length ? "#5fd886" : "#ffa84c", title: [...lines, ...(evs.length ? ["", ...evs] : []), "", "Click to stop"].join("\n") };
}
/** Poll /tv/status while something plays (and once more after it stops), handing describe() to `onChange`. Returns a stop function. */
export function watch(onChange, { intervalMs = 3000, fetchStatus = () => json("/tv/status") } = {}) {
    let on = true, quiet = 0, timer = 0;
    const tick = async () => { if (!on) return; let st = null; try { st = await fetchStatus(); } catch { /* the bridge will say */ }
        if (st) { const d = describe(st); onChange(d, st); quiet = d.state === "off" ? quiet + 1 : 0; }
        if (on && quiet < 2) timer = setTimeout(tick, intervalMs); else on = false; };
    tick();
    return () => { on = false; clearTimeout(timer); };
}

/** The H.264 profiles to ask the encoder for, in order: high, main, baseline. */
export const CODECS = Object.freeze(["avc1.640028", "avc1.4D4028", "avc1.42E01F"]);
/** The canvas a page means: the largest one on it. */
export function pickCanvas(doc = document) {
    let best = null, area = 0;
    for (const c of doc.querySelectorAll("canvas")) { const a = (c.width || 0) * (c.height || 0); if (a > area) { area = a; best = c; } }
    return best;
}

const json = async (url, body) => { const r = await fetch(url, body === undefined ? { cache: "no-store" } : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return r.json(); };

/** While a session starts, answer an Apple TV's PIN with a prompt. Returns a stop function. */
export function watchPins(ask = (name) => window.prompt(`Enter the PIN shown on ${name}`)) {
    const seen = new Set(); let on = true;
    (async () => { while (on) { try { const s = await json("/tv/status"); for (const p of s.pins || []) if (!seen.has(p.id)) { seen.add(p.id); const pin = ask(p.name); if (pin) await json("/tv/pin", { id: p.id, pin: String(pin).trim() }); } } catch { /* the bridge will say */ } await new Promise((r) => setTimeout(r, 1000)); } })();
    return () => { on = false; };
}

const NAMES = new Map([["browser", "the player page of this engine's computer"], ["web:youtube", "YouTube"], ["web:twitch", "Twitch"], ["web:twitch+test", "Twitch, as a test that nobody sees"], ["web:other", "your other service"]]);   // 2026-12-25 -- the last four: ai-bridge/webLive.js
/** What a TV is called, for whoever reads it: a Roku without AirPlay is picked by its address on the network ("roku:192.168.1.20"). Several are named together. */
export const nameOf = (to) => { const l = (Array.isArray(to) ? to : [to]).map((t) => NAMES.get(t) || String(t)); return l.length < 2 ? l[0] || "" : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]; };
/** A small list of the TVs that can be reached, under `anchor`; resolves to the one picked, or null. With `several` more than one can be ticked, and then a list comes back. With `roku` those without AirPlay are
 *  offered too (ai-bridge/rokuTv.js): they take a film or the live picture, never a whole page. */
export async function pickTv(anchor, { audioOption = false, several = false, roku = false, others = false } = {}) {
    const d = await json("/tv/devices" + (others ? "?others=1" : ""));   // 2026-12-29 -- a live picture may also go to the TVs of another SweK in the house (ai-bridge/tvPeers.js)
      // both ways of looking (ai-bridge/tvs.js); tvpipe not installed, and no Roku either, comes back as { ok: false, error } naming how to install it
    if (!d.ok) throw new Error(d.error || "tvpipe could not look for TVs");
    const video = (d.devices || []).filter((x) => x.video), only = video.filter((x) => String(x.to || "").startsWith("roku:")), tvs = roku ? video : video.filter((x) => !only.includes(x)), list = [...tvs, ...(d.note ? [] : [{ name: "browser", protocols: ["browser"], model: "a player page on this computer" }])];
    for (const x of tvs) NAMES.set(x.to || x.name, x.name);
    return new Promise((resolve) => {
        const box = document.createElement("div"), r = anchor.getBoundingClientRect(); let shut = false;
        Object.assign(box.style, { position: "fixed", left: Math.max(8, Math.min(window.innerWidth - 248, r.left)) + "px", top: Math.min(window.innerHeight - 40, r.bottom + 6) + "px", width: "240px", maxHeight: "calc(100vh - 16px)", overflowY: "auto", boxSizing: "border-box", zIndex: 99999,
            background: "rgba(10,14,22,0.96)", border: "1px solid #2a3a52", borderRadius: "8px", padding: "6px", font: "12px system-ui, sans-serif", color: "#e8eefc" });
        let cb = null, many = null;   // `many`: those ticked, once more than one is wanted
        const close = (v) => { shut = true; box.remove(); removeEventListener("keydown", esc); resolve(v == null ? null : audioOption ? { to: v, audio: !!(cb && cb.checked) } : v); }, esc = (e) => { if (e.key === "Escape") close(null); }, say = (text) => { const p = document.createElement("div"); p.textContent = text; p.style.cssText = "padding:4px 6px;color:#8c98ad"; box.appendChild(p); return p; }, press = (text, how, f) => { const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.style.cssText = how; b.onclick = f; return b; };
        const ROW = "display:block;width:100%;text-align:left;padding:6px;margin:2px 0;background:#141c28;color:inherit;border:1px solid #24304a;border-radius:6px;cursor:pointer", place = () => { const r2 = box.getBoundingClientRect(); if (r2.bottom > window.innerHeight - 8) box.style.top = Math.max(8, window.innerHeight - 8 - r2.height) + "px"; };   // 2026-12-24 -- the whole list is on the screen when the button is low on it
        const head = say(tvs.length ? "Send to which TV?" : list.length ? "No TVs found -- only this computer's player page:" : "No TVs found."), rows = [];
        for (const dev of list) {
            const v = dev.to || dev.name, how = dev.to ? "Roku" + (dev.airplay ? "; faster with AirPlay switched on" : "") : dev.protocols.join(", ") + (dev.pin && !dev.paired ? ", asks for a PIN" : ""), text = dev.name + (how ? `  (${how})` : "");
            const b = press(text, ROW, () => { if (!many) return close(v); if (many.has(v)) many.delete(v); else many.add(v); mark(); }); rows.push([b, v, text]); box.appendChild(b);
        }
        const all = press("", ROW + ";background:#1d3a5c;text-align:center;font-weight:600", () => { const l = [...many]; close(l.length === 1 ? l[0] : l); });
        const mark = () => { for (const [b, v, text] of rows) { b.setAttribute("aria-pressed", String(many.has(v))); b.textContent = (many.has(v) ? "\u2611 " : "\u2610 ") + text; } all.textContent = many.size > 1 ? `Send to these ${many.size}` : many.size ? "Send to this one" : "Tick the TVs you want"; all.disabled = !many.size; };
        if (several && tvs.length > 1) { const more = press("More than one TV\u2026", "display:block;margin-top:4px;padding:4px 6px;background:none;color:#9cc4ff;border:none;cursor:pointer", () => { many = new Set(); head.textContent = "Send to which TVs?"; more.replaceWith(all); mark(); place(); rows[0][0].focus(); }); box.appendChild(more); }
        if (only.length && !roku) say(`${only.map((x) => x.name).join(", ")}: a Roku without AirPlay cannot show a whole page.`); if (d.note) say(`Other TVs were not looked for: ${d.note}`);
        for (const p of d.peers || []) peerRow(p);
        /** Another SweK: ask for its TVs, wait for the word given there, and then look again. */
        function peerRow(p) {
            if (p.state === "allowed") { const words = [p.same ? `${p.same === 1 ? "One TV" : p.same + " TVs"} of ${p.name} ${p.same === 1 ? "is" : "are"} in your list already.` : "", p.wantsCode ? `${p.wantsCode.join(", ")} on ${p.name}: wants its code first, typed on that computer.` : "", p.note ? `${p.name}: ${p.note}` : ""].filter(Boolean).join(" "); say(words || (tvs.some((x) => x.peer === p.name) ? "" : `${p.name} has found no TVs.`)).hidden = !words && tvs.some((x) => x.peer === p.name); return; }
            const line = say(""), wait = async (code) => { line.textContent = `Asked. On ${p.name}, open SweK and press Allow. The number is ${code}.`; place(); for (let i = 0; i < 60 && !shut; i++) { await new Promise((ok) => setTimeout(ok, 2000)); if (shut) return; const a = await json("/tv/peer/stands?id=" + p.id).catch(() => ({})); if (a.state === "allowed") { shut = true; box.remove(); removeEventListener("keydown", esc); resolve(pickTv(anchor, { audioOption, several, roku, others })); return; } if (a.state === "no" || a.state === "new") { line.textContent = a.state === "no" ? `${p.name} said no.` : `Nobody answered on ${p.name}.`; return; } } };
            if (p.state === "asked") { wait(p.code); return; } const b = press(`Ask ${p.name} for its TVs\u2026`, ROW, async () => { b.disabled = true; const a = await json("/tv/peer/request", { id: p.id }).catch((e) => ({ ok: false, error: String(e.message || e) })); b.remove(); if (a.state === "allowed") { shut = true; box.remove(); removeEventListener("keydown", esc); resolve(pickTv(anchor, { audioOption, several, roku, others })); } else if (a.ok) wait(a.code); else line.textContent = a.state === "no" ? `${p.name} said no.` : `${p.name}: ${a.error}`; place(); }); line.replaceWith(line, b);
        }
        if (others) json("/tv/peer/status").then((s) => { for (const m of s.may || []) { if (shut) return; const line = say(`${m.name} may use the TVs of this computer${m.on ? " and does now" : ""}. `), b = press("Take back", "padding:2px 8px;background:none;color:#9cc4ff;border:1px solid #24304a;border-radius:6px;cursor:pointer", async () => { b.disabled = true; const a = await json("/tv/peer/forget", { key: m.key }).catch(() => ({})); line.textContent = a.ok ? `${m.name} may not use them any more.` : `That did not work.`; }); line.appendChild(b); place(); } }).catch(() => {});
        if (audioOption) { const lab = document.createElement("label"); lab.style.cssText = "display:flex;gap:6px;align-items:center;padding:4px 6px;color:#c8d2e2;cursor:pointer"; cb = document.createElement("input"); cb.type = "checkbox"; lab.appendChild(cb); lab.appendChild(document.createTextNode("with this tab's sound (the browser asks once)")); box.appendChild(lab); }
        box.appendChild(press("Cancel", "margin-top:4px;padding:4px 8px;background:none;color:#8c98ad;border:none;cursor:pointer", () => close(null)));
        document.body.appendChild(box); addEventListener("keydown", esc); place(); const b1 = box.querySelector("button"); if (b1) b1.focus();   // ...and the keys go to it
    });
}

/** Mirror this page to `to` (tvpipe's own browser renders it). */
export async function sharePage(to, url = location.href) {
    const stop = watchPins();
    try { const r = await json("/tv/share", { to, url }); if (!r.ok) throw new Error(r.error || "the TV did not start"); return r.session; } finally { stop(); }
}

/** Stop everything this bridge sends to a TV, and any live stream from this page. */
export async function stopTv() { if (_live) { _live.stop(); _live = null; } const r = await json("/tv/stop", {}); return r.stopped || []; }

let _live = null;
/** The time of each piece of a sound track, in microseconds on the page's own clock, from what the browser stamped on it. A busy page reads its sound late and many pieces at once; what was read soonest after it had sounded
 *  tells how the two clocks lie, and the rest follow from their stamps. `at(stamp, long, now)`: its stamp, how long it lasts, and the moment it was read. The times never go back, though a stamp may by a little. */
export function soundClock() { let ahead = Infinity, last = -Infinity; return (stamp, long, now) => { const own = Number.isFinite(stamp); if (own) ahead = Math.min(ahead, now - long - stamp); return (last = Math.max(last + 1, Math.round(own ? stamp + ahead : now - long))); }; }
/** Stream `canvas` live to `to`, a TV or a list of them. Resolves to a controller { stop(), end(), stats() } once one has taken it; `stats()` has their `sessions`, those that would not take it (`refused`) and those that have
 *  stopped since (`left`). `end()` is for something that is over by itself: a Roku, which is some seconds behind, still shows the rest of it. `title` is what a Roku calls it. */
export async function startLive(to, { canvas = pickCanvas(), fps = 30, bitrate = 6e6, socketUrl = null, audio = false, audioStream = null, title = "" } = {}) {
    if (!canvas) throw new Error("this page has no <canvas> to send");
    if (typeof VideoEncoder === "undefined") throw new Error("this browser has no WebCodecs encoder (it needs a secure page: localhost or https)");
    if (_live) _live.stop();
    const { width, height } = liveSize(canvas.width, canvas.height);
    // 2026-12-25 -- YouTube and Twitch ask for as many bits in a quiet second as in a busy one, so for them that is asked of the encoder first; a TV does not mind
    let config = null; const modes = [].concat(to).some((t) => /^web:/i.test(String(t))) ? [{ bitrateMode: "constant" }, {}] : [{}];
    for (const codec of CODECS) for (const mode of modes) { const c = { codec, width, height, bitrate, framerate: fps, latencyMode: "realtime", avc: { format: "annexb" }, ...mode }; try { if (!config && (await VideoEncoder.isConfigSupported(c)).supported) config = c; } catch { /* next */ } }
    if (!config) throw new Error("this browser cannot encode H.264");
    // SOUND: asked for FIRST, while the click that started this still counts as a user gesture (the browser requires one for getDisplayMedia)
    let audioTrack = null, audioWhy = null;
    if (audio) {
        try {
            const ms = audioStream || await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true, preferCurrentTab: true, selfBrowserSurface: "include", systemAudio: "exclude" });
            for (const t of ms.getVideoTracks()) t.stop();   // only the sound is wanted; the picture comes from the canvas
            audioTrack = ms.getAudioTracks()[0] || null;
            if (!audioTrack) audioWhy = "no sound was shared (tick 'share tab audio' in the browser's prompt)";
            else if (typeof MediaStreamTrackProcessor === "undefined") { audioTrack.stop(); audioTrack = null; audioWhy = "this browser cannot read a sound track (no MediaStreamTrackProcessor)"; }
        } catch (e) { audioWhy = "the sound was not shared: " + (e.message || e); }
    }
    const ws = new WebSocket(socketUrl || `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/tv/live`); ws.binaryType = "arraybuffer";
    const stopPins = watchPins();
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error("the bridge's /tv/live socket did not open")); });
    const started = new Promise((res, rej) => { ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.type === "started") res(m); else if (m.type === "error") rej(new Error(m.error)); }; ws.onclose = () => rej(new Error("the bridge closed the stream")); });
    ws.send(JSON.stringify({ type: "start", to, width, height, fps, bitrate, ...(title ? { title } : {}), ...(audioTrack ? { audio: AUDIO } : {}) }));
    let begun; try { begun = await started; } catch (e) { if (audioTrack) audioTrack.stop(); try { ws.close(); } catch { /* closed */ } throw e; } finally { stopPins(); }
    const session = begun.session;
    // the frame is drawn into an even-sized canvas of the encoder's size, so any page canvas works
    const scratch = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(width, height) : Object.assign(document.createElement("canvas"), { width, height }), g = scratch.getContext("2d");
    const st = { audio: !!audioTrack, audioWhy, audioSent: 0, endedWhy: null, frames: 0, sent: 0, keys: 0, skipped: 0, bytes: 0, ended: false, error: null, codec: config.codec, width, height, session, sessions: begun.sessions || [session], refused: begun.failed || [], left: [] };
    let wantKey = true;
    const enc = new VideoEncoder({ output: (chunk) => { const au = new Uint8Array(chunk.byteLength); chunk.copyTo(au); if (ws.readyState === 1) { ws.send(encodeLiveFrame(chunk.type === "key", chunk.timestamp, au)); st.sent++; if (chunk.type === "key") st.keys++; st.bytes += au.byteLength; } }, error: (e) => { st.error = String(e.message || e); stop(); } });
    enc.configure(config);
    ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.type === "keyframe") wantKey = true; else if (m.type === "left") st.left.push({ to: m.to, why: m.why }); else if (m.type === "ended" || m.type === "error") { st.error = m.error || null; st.endedWhy = m.why || m.error || null; stop(); } };
    const t0 = performance.now();   // one clock for the frames and the sound
    // the sound: AudioData from the track, mixed to AUDIO (48 kHz stereo s16) and sent with flag 2, with the time of its first sample on the same clock as the frames. Two seconds of it may wait to be read (pieces of 10 ms):
    // by itself the browser keeps ten of them, and a page that drew three pictures a second lost two thirds of its sound. Nothing is left out here: a busy browser stamps its
    // sound a little unevenly, and whoever plays it (ai-bridge/hlsLive.js, tvpipe) puts it in order.
    let audioReader = null;
    if (audioTrack) {
        audioReader = new MediaStreamTrackProcessor({ track: audioTrack, maxBufferSize: 200 }).readable.getReader(); const clock = soundClock();
        (async () => { while (!st.ended) { const { value: ad, done } = await audioReader.read(); if (done || !ad) break;
            try { const n = ad.numberOfFrames, planes = []; for (let c = 0; c < Math.min(2, ad.numberOfChannels); c++) { const p = new Float32Array(n); ad.copyTo(p, { planeIndex: c, format: "f32-planar" }); planes.push(p); }
                const pcm = toStereoS16(planes, n, ad.sampleRate), at = clock(ad.timestamp, (1e6 * n) / ad.sampleRate, (performance.now() - t0) * 1000); if (ws.readyState === 1 && pcm.length && at >= 0) { ws.send(encodeLiveFrame(false, at, new Uint8Array(pcm.buffer), true)); st.audioSent++; } } finally { ad.close(); } } })().catch(() => {});
    }
    ws.onclose = () => stop();
    const tick = () => {
        if (st.ended) return;
        if (enc.encodeQueueSize > 2) { st.skipped++; return; }   // realtime: drop a frame rather than fall behind
        g.drawImage(canvas, 0, 0, width, height);
        const frame = new VideoFrame(scratch, { timestamp: Math.round((performance.now() - t0) * 1000) });
        enc.encode(frame, { keyFrame: wantKey || st.frames % (fps * 2) === 0 }); frame.close(); wantKey = false; st.frames++;
    };
    // 2026-12-25 -- by a clock that goes on while the page is behind another (ui/steadyClock.mjs): a browser slows a hidden page's own timers to one a second, and the TV had one picture a second
    const beat = createSteadyClock(); let off = null, next = performance.now(); (function go() { if (st.ended) return; tick(); const now = performance.now(); next = Math.max(next + 1000 / fps, now); off = beat.after(next - now, go); })();
    const still = () => { if (off) off(); beat.stop(); };
    function stop() { if (st.ended) return; st.ended = true; still(); try { if (audioReader) audioReader.cancel(); if (audioTrack) audioTrack.stop(); } catch { /* gone */ } try { enc.close(); } catch { /* closed */ } try { ws.close(); } catch { /* closed */ } if (_live === ctl) _live = null; }
    async function end() { if (st.ended) return; still(); try { await enc.flush(); if (ws.readyState === 1) ws.send(JSON.stringify({ type: "end" })); } catch { /* the encoder or the bridge has gone */ } stop(); }
    const ctl = { stop, end, stats: () => ({ ...st }) };
    _live = ctl; window.__tvLive = ctl;
    return ctl;
}
