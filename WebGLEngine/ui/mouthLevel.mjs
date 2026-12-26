// WebGLEngine/ui/mouthLevel.mjs -- 2026-12-23
//
// HOW FAR OPEN THE MOUTH IS, 0 TO 1, WHILE SOMETHING IS SPOKEN. Two voices, and only one can be measured:
//   the browser's own (speechSynthesis)  gives a page NO SOUND to measure, only "the voice has reached letter N". createTextMouth() works the
//                                        mouth out from the letters: open on vowels, shut on m, b and p and between words, and brought back
//                                        into step at each word the voice reports.
//   this box's (/tts/speak, a WAV)       is played through an analyser by playMeasured(), so the level is the real loudness.
// server.html's speakAloud() sends either one as `swek:mouth` { level }; ui/avatarSwitch.js relays it. Gate: tools/ship/avatarVoice-selfcheck.mjs.
"use strict";

const OPEN = { a: 1, o: 0.9, e: 0.7, i: 0.55, y: 0.5, u: 0.5, w: 0.35, l: 0.35, r: 0.35, h: 0.4, m: 0, b: 0, p: 0, f: 0.1, v: 0.1 };
export const openness = (ch) => { const c = String(ch || "").normalize("NFD")[0]; return c === undefined ? 0 : /\p{L}|\p{N}/u.test(c) ? OPEN[c.toLowerCase()] ?? 0.25 : 0; };
export const LETTERS_PER_S = 14;   // at rate 1; only a first guess, because every word the voice reports corrects it

/** level(now) for one utterance. Times are milliseconds on any one clock. boundary() is the utterance's onboundary: a letter's index. */
export function createTextMouth(text, rate = 1) {
    const s = String(text || ""), perMs = (LETTERS_PER_S * rate) / 1000;
    let from = 0, at = null, heard = false;
    const wordEnd = (i) => { const m = /[^\p{L}\p{N}']/u.exec(s.slice(i)); return m ? i + m.index : s.length; };
    return {
        start(now) { from = 0; at = now; heard = false; },
        boundary(index, now) { from = Math.max(0, Math.min(s.length, index | 0)); at = now; heard = true; },
        level(now) {
            if (at === null) return 0;
            let p = from + Math.max(0, now - at) * perMs;
            if (heard) p = Math.min(p, wordEnd(from));   // a voice that reports words is waited for at the end of each one
            if (p >= s.length) return 0;
            const i = Math.floor(p), u = p - i; return openness(s[i]) * (1 - u) + openness(s[i + 1]) * u;
        },
    };
}

/** Loudness of one analyser frame: samples in -1..1. The same floor and gain as avatarstage.html's microphone. */
export function loudness(samples) {
    let sum = 0; for (const v of samples) sum += v * v;
    return Math.max(0, Math.min(1, (Math.sqrt(sum / (samples.length || 1)) - 0.012) * 7));
}

/** Plays a sound file, to the speakers or into `out`, and calls onLevel(0..1) as it sounds. Resolves once it is playing, to { stop() }; onEnd comes once, stopped or finished. */
export async function playMeasured(url, { onLevel = () => {}, onEnd = () => {}, context, out } = {}) {
    const r = await fetch(url); if (!r.ok) throw new Error("no sound at " + url + " (" + r.status + ")");
    const bytes = await r.arrayBuffer(), ac = context || new AudioContext();
    try {
        if (ac.state === "suspended") await ac.resume();
        const src = ac.createBufferSource(), an = ac.createAnalyser(); src.buffer = await ac.decodeAudioData(bytes); an.fftSize = 1024;
        src.connect(an); an.connect(out || ac.destination);
        const buf = new Float32Array(an.fftSize), timer = setInterval(() => { an.getFloatTimeDomainData(buf); onLevel(loudness(buf)); }, 33);
        let over = false; const end = () => { if (over) return; over = true; clearInterval(timer); if (!context) ac.close(); onLevel(0); onEnd(); };
        src.onended = end; src.start();
        return { stop() { try { src.stop(); } catch (e) {} end(); } };
    } catch (e) { if (!context) ac.close(); throw e; }
}
