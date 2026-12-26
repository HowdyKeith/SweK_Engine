// WebGLEngine/ui/talkAloud.mjs -- 2026-12-23
//
// TALKING WITH THE AI OUT LOUD: hear a sentence, ask, say the answer, listen again. server.html's 🎤 beside the chat and avatar-duet.html's use it.
//
// TWO EARS. A Whisper server on this computer, when one answers (the bridge's /stt or /whisper route), and the sound stays here. Otherwise the browser's own
// recognition, which in Chrome and Edge sends the sound to the browser's maker: pickEar() says which it is, and the page tells the person before it starts.
// IT NEVER LISTENS WHILE IT SPEAKS, or it would answer itself. A silence of eight seconds ends the conversation, so an open microphone is not forgotten.
// ui/sttLayer.js is the older push-to-talk layer; its WAV encoder and transcriber are used here as they are. Gate: tools/ship/talkAloud-selfcheck.mjs.
"use strict";

export const EAR = Object.freeze({ silence: 900, patience: 8000, longest: 30000, onset: 120, over: 3, floor: 0.006 });   // ms; times the room's own noise; the quietest room

/** Hears where a sentence starts and ends. push(level 0..1, ms) -> null, "speech" once, then "end"; or "none" when nobody spoke. */
export function createEndpoint(opts = {}) {
    const o = { ...EAR, ...opts }; let t0 = null, noise = null, above = null, last = null, talking = false, done = false;
    return {
        push(level, ms) {
            if (done) return null; if (t0 === null) t0 = ms;
            const loud = level > Math.max(o.floor, (noise ?? level) * o.over);
            if (!loud && !talking) noise = noise === null ? level : noise + (level - noise) * 0.1;   // the room is learned only while nobody talks
            if (loud) { last = ms; above ??= ms; } else if (!talking) above = null;
            if (!talking && loud && ms - above >= o.onset) { talking = true; return "speech"; }
            if (talking && (ms - last >= o.silence || ms - t0 >= o.longest)) { done = true; return "end"; }
            if (!talking && ms - t0 >= o.patience) { done = true; return "none"; } return null;
        },
    };
}

/** A long answer in pieces of at most `max` characters, cut at sentences, else at words: browsers stop a long utterance half way. */
export function pieces(text, max = 200) {
    const out = []; let line = ""; const words = String(text ?? "").replace(/\s+/g, " ").trim().split(" ").flatMap((w) => w.match(new RegExp(`.{1,${max}}`, "gsu")) || []);
    for (const w of words) { if (line && (line.length + 1 + w.length > max || (/[.!?…]["')\]]?$/.test(line) && line.length > max * 0.4))) { out.push(line); line = ""; } line = line ? line + " " + w : w; }
    if (line) out.push(line); return out;
}

const WHY = { "not-allowed": "the microphone is blocked for this page", "service-not-allowed": "this browser's speech recognition is turned off", NotAllowedError: "the microphone is blocked for this page", NotFoundError: "no microphone was found", "audio-capture": "no microphone was found", network: "the browser's speech recognition could not be reached", "language-not-supported": "the browser's speech recognition does not know this language" };
const reason = (e) => WHY[(e && (e.error || e.name)) || ""] || String((e && (e.message || e.error)) || e);

/** Which ear there is: { kind: "local" | "browser", route? } or { kind: "none", why }. */
export async function pickEar({ win = globalThis, fetch: f = win.fetch.bind(win) } = {}) {
    if (win.isSecureContext === false) return { kind: "none", why: "a browser only gives the microphone to a secure page: open this one at localhost, or over https" };
    if (win.navigator?.mediaDevices?.getUserMedia && win.MediaRecorder) for (const [ask, route] of [["/stt/detect", "/stt/transcribe"], ["/whisper/status", "/whisper/transcribe?fmt=wav"]]) {
        try { const r = await f(ask, { cache: "no-store" }); const j = r.ok ? await r.json() : null; if (j && j.reachable === true) return { kind: "local", route }; } catch { /* no bridge, or none of that kind */ }
    }
    return win.SpeechRecognition || win.webkitSpeechRecognition ? { kind: "browser" } : { kind: "none", why: "no Whisper server is running on this computer, and this browser has no speech recognition of its own" };
}

/** Hears one sentence. { ok: true, text } ("" when nobody spoke) or { ok: false, error }. abort ends it at once with ""; onText(what was heard so far). */
export async function hear(ear, { signal, onText = () => {}, win = globalThis, endpoint = createEndpoint() } = {}) {
    if (ear.kind === "browser") return new Promise((done) => {
        const R = win.SpeechRecognition || win.webkitSpeechRecognition, r = new R(); let text = "", over = false, limit = 0; r.interimResults = true; r.continuous = false; r.lang = win.navigator?.language || "en-US";
        const end = (v) => { if (over) return; over = true; clearTimeout(limit); signal?.removeEventListener("abort", stop); done(v); }, stop = () => { end({ ok: true, text: "" }); try { r.abort(); } catch { /* not started */ } };
        r.onresult = (e) => { text = Array.from(e.results, (x) => x[0].transcript).join("").trim(); onText(text); };
        r.onerror = (e) => { if (e.error === "no-speech" || e.error === "aborted") end({ ok: true, text: "" }); else end({ ok: false, error: reason(e) }); }; r.onend = () => end({ ok: true, text });
        if (signal?.aborted) return stop(); signal?.addEventListener("abort", stop); limit = setTimeout(() => { try { r.stop(); } catch { /* ended */ } setTimeout(() => end({ ok: true, text }), 1500); }, EAR.longest); try { r.start(); } catch (e) { end({ ok: false, error: reason(e) }); }
    });
    let stream = null, ac = null, timer = 0;
    try {
        stream = await win.navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); if (signal?.aborted) return { ok: true, text: "" };
        ac = new (win.AudioContext || win.webkitAudioContext)(); await ac.resume(); const an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an);
        const buf = new Float32Array(an.fftSize), chunks = [], rec = new win.MediaRecorder(stream), stopped = new Promise((r) => { rec.onstop = r; }); rec.ondataavailable = (e) => { if (e.data?.size) chunks.push(e.data); }; rec.start();
        const how = await new Promise((r) => { signal?.addEventListener("abort", () => r("abort")); timer = setInterval(() => { an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; const h = endpoint.push(Math.sqrt(s / buf.length), win.performance.now()); if (h === "end" || h === "none") r(h); else if (h === "speech") onText("…"); }, 30); });
        rec.stop(); await stopped; stream.getTracks().forEach((t) => t.stop()); stream = null; if (how !== "end") return { ok: true, text: "" };
        if (!win.stt) (await import("./sttLayer.js")).installStt();
        const wav = await win.stt.toWav(new win.Blob(chunks, { type: rec.mimeType || "audio/webm" })), res = await win.fetch(ear.route, { method: "POST", headers: { "Content-Type": "audio/wav" }, body: wav, signal }); if (!res.ok) return { ok: false, error: "the bridge answered HTTP " + res.status }; const j = await res.json();
        // Whisper writes [BLANK_AUDIO], (music) and the like for sound that is not speech
        return j && j.ok ? { ok: true, text: String(j.text || "").replace(/\[[^\]]*\]|\([^)]*\)|\*[^*]*\*/g, " ").replace(/\s+/g, " ").trim() } : { ok: false, error: (j && j.error) || "nothing came back" };
    } catch (e) { return signal?.aborted ? { ok: true, text: "" } : { ok: false, error: reason(e) }; }
    finally { clearInterval(timer); stream?.getTracks().forEach((t) => t.stop()); if (ac) ac.close().catch(() => {}); }
}

/**
 * One conversation. hear(signal, onText) -> as hear() above; ask(text, history) -> { ok, text } or { ok: false, error }; say(piece) -> { done: Promise, stop() }.
 * on(state, detail): "listening", "heard" (text), "thinking", "reply" (text), "speaking", "off" (why, or null). press() is the button: it starts, it cuts an
 * answer short to listen again, and otherwise it ends. stop() ends it.
 */
export function createTalk({ hear: ear, ask, say, on = () => {}, emit = () => {}, remember = 8 }) {
    let run = null, state = "off"; const history = [];
    const go = (s, d = null) => { state = s; on(s, d); };
    async function loop(me) {
        let why = null;
        while (run === me) {
            go("listening"); emit("swek:ai", { activity: "listening", feeling: null }); const h = await ear(me.ctl.signal, (t) => { if (run === me) on("hearing", t); });
            if (run !== me) return; if (!h.ok) { why = h.error; break; } if (!h.text) break;
            on("heard", h.text); go("thinking"); const r = await ask(h.text, history.slice(-remember)); if (run !== me) return; if (!r || !r.ok) { why = (r && r.error) || "no reply"; break; }
            history.push({ you: h.text, ai: r.text }); on("reply", r.text); go("speaking"); me.cut = false;
            for (const p of pieces(r.text)) { if (run !== me || me.cut) break; me.now = say(p); await Promise.race([me.now.done, new Promise((x) => { me.skip = x; })]); } me.now = null; if (run !== me) return;
        }
        if (run === me) { run = null; emit("swek:ai", { activity: "idle", feeling: null }); go("off", why); }
    }
    return {
        get state() { return state; }, history,
        press() { if (!run) { run = { ctl: new AbortController(), now: null, skip: () => {}, cut: false }; loop(run); } else if (state === "speaking") { run.cut = true; run.now?.stop(); run.skip(); } else this.stop(); },
        stop() { const me = run; if (!me) return; run = null; me.ctl.abort(); me.now?.stop(); me.skip(); emit("swek:ai", { activity: "idle", feeling: null }); go("off"); },
    };
}
/** What was said before, for a provider that is asked one question at a time. */
export const withHistory = (text, history) => (history.length ? "You are talking out loud with one person. So far:\n" + history.map((h) => `Person: ${h.you}\nYou: ${h.ai}`).join("\n") + `\n\nPerson: ${text}\n\nAnswer the last line, in a few short sentences that sound right spoken.` : text + "\n\n(This was said out loud and your answer will be spoken: a few short sentences.)");
