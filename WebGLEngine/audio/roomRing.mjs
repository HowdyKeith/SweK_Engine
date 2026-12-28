// WebGLEngine/audio/roomRing.mjs -- 2026-12-28 -- HOW LONG A REAL ROOM RINGS, FROM A FEW CLAPS: Keith: "add clap test". What world/roomEcho.mjs otherwise has to guess, for a scan does not say what a wall is made of.
//
// As a hall is measured (Schroeder's backward sum, as in ISO 3382): what is left of a clap's energy, added up from its end, falls along a straight line in decibels, and the line's slope is the time it takes to fall 60 of them.
// The hands themselves are left out (the first 25 ms), and so is the room's own hum: it is measured in the quiet between the claps and taken off. Three bands, those of world/roomEcho.mjs.
// WHAT IS NOT A CLAP IS REFUSED: it must come at once out of quiet and then only fade. Speech swells again, music never falls. Claps that disagree are outvoted.
//   ringOf(samples, rate)   { claps: [{ at, t60: [low|null, middle, high|null] }], t60: the same of all that agree or null, why: what was wrong, in words }
//   openEar(o)              the microphone, as raw as a browser gives it: { rate, clean: whether it is, all(): what has been heard, stop() }. Kept in this page's memory until stop(), and sent nowhere
// Pure but for openEar. Gate: tools/ship/roomRing-selfcheck.mjs.
"use strict";
const FRAME = 0.005, SKIP = 0.025, BANDS = [[130, 350], [500, 2000], [3500, 8000]], LOUD = 25, RISE = 12, APART = 0.35;   // seconds; seconds; Hz; dB over the quiet; dB in 15 ms; seconds between two claps
const FAINT = "That was too faint beside the other sounds in the room. Clap harder, or make it quieter.";
const dB = (p) => 10 * Math.log10(p + 1e-20), median = (l) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** One pass of a second-order filter (Butterworth), the usual formulas. */
export function pass(x, rate, f, high) {
    const w = 2 * Math.PI * Math.min(f, 0.45 * rate) / rate, c = Math.cos(w), a = Math.sin(w) * Math.SQRT1_2, n = 1 + a, b1 = (high ? -(1 + c) : 1 - c) / n, b0 = Math.abs(b1) / 2, a1 = -2 * c / n, a2 = (1 - a) / n, y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y;
}
/** The mean power of each frame. */
function powers(x, rate) { const n = Math.round(FRAME * rate), out = new Float64Array(Math.floor(x.length / n)); for (let k = 0; k < out.length; k++) { let s = 0; for (let i = k * n; i < (k + 1) * n; i++) s += x[i] * x[i]; out[k] = s / n; } return out; }
/** The quiet: the mean of the stillest fifth. A microphone that has just been opened gives nothing at all for a while, which does not count. */
function quiet(e) { const s = [...e].filter((v) => v > 0).sort((a, b) => a - b), n = Math.max(1, Math.floor(s.length / 5)); return s.slice(0, n).reduce((a, b) => a + b, 0) / n * 1.15; }

/** From frame a up to frame b of a band: seconds to fall 60 dB, or null where too little can be heard of it, or -1 where it does not simply fade. */
function fade(e, a, b, hum, least) {
    const n = b - a; if (n < 12) return null; let end = n; for (let i = 0; i + 6 <= n; i++) { let s = 0; for (let j = 0; j < 6; j++) s += e[a + i + j]; if (s / 6 < 3 * hum) { end = i + 3; break; } }
    const over = dB((e[a] + e[a + 1] + e[a + 2]) / 3) - dB(hum), deep = Math.min(22, over - 8); if (deep < least || end < 8) return null; let t60 = 0.5, line = null;
    for (let pass = 0; pass < 6; pass++) {
        let rest = 0; for (let j = Math.max(0, end - 6); j < end; j++) rest += Math.max(0, e[a + j] - hum); rest = rest / Math.min(6, end) * t60 / (13.8 * FRAME); const S = new Float64Array(end + 1); S[end] = end < n || n * FRAME < t60 ? rest : 0; for (let i = end - 1; i >= 0; i--) S[i] = S[i + 1] + Math.max(0, e[a + i] - hum);   // what was not heard for the hum is what such a fall would still have had
        let k = 0, x = 0, y = 0, xx = 0, xy = 0; for (let i = 0; i < end; i++) { const d = dB(S[i]) - dB(S[0]); if (d > -1) continue; if (d < -1 - deep) break; k++; x += i; y += d; xx += i * i; xy += i * d; } if (k < 4) return end * FRAME < 0.1 ? 0.05 : null;
        const slope = (k * xy - x * y) / (k * xx - x * x); if (!(slope < 0)) return -1; line = { slope, from: (y - slope * x) / k, k }; t60 = Math.min(8, -60 / slope * FRAME);
    }
    const top = Math.min(end, Math.ceil((deep + 1) / -line.slope)), at0 = dB((e[a] + e[a + 1] + e[a + 2] + e[a + 3]) / 4); for (let i = 4; i + 4 <= top; i++) { const now = dB((e[a + i] + e[a + i + 1] + e[a + i + 2] + e[a + i + 3]) / 4); if (now > at0 + line.slope * i + 8) return -1; } return t60;
}

export function ringOf(x, rate) {
    const none = (why, claps = []) => ({ claps, t60: null, why }); if (!(x.length > 0.4 * rate)) return none("I have not heard anything yet."); const all = powers(pass(x, rate, 400, true), rate), hum = quiet(all); let top = 0; for (const v of all) top = Math.max(top, v); if (!(hum > 0) || dB(top) - dB(hum) < LOUD) return none(hum > 0 && dB(top) - dB(hum) > LOUD / 2 ? FAINT : "I have not heard a clap yet.");
    const at = []; for (let k = 6; k < all.length; k++) { const d = dB(all[k]); if (d < dB(hum) + LOUD || d < dB(top) - 20 || (at.length && (k - at[at.length - 1]) * FRAME < APART)) continue; let before = 0; for (let j = 3; j <= 6; j++) before = Math.max(before, all[k - j]); if (d - dB(before) < RISE) continue; let best = k; for (let j = 1; j < 4 && k + j < all.length; j++) if (all[k + j] > all[best]) best = k + j; at.push(best); }
    if (!at.length) return none("What I heard was not a clap: it did not come out of quiet."); const bands = BANDS.map(([lo, hi]) => { const e = powers(pass(pass(pass(pass(x, rate, lo, true), rate, lo, true), rate, hi, false), rate, hi, false), rate); return { e, hum: quiet(e) }; });
    const claps = []; let faint = 0, odd = 0; at.forEach((k, i) => { const from = k + Math.round(SKIP / FRAME), to = i + 1 < at.length ? at[i + 1] - 4 : all.length; if (to - from < 0.3 / FRAME && i + 1 === at.length) return; const t = bands.map((b, j) => fade(b.e, from, Math.min(to, from + Math.round(4 / FRAME)), b.hum, j === 1 ? 9 : 14)); if (t[1] === null) faint++; else if (t[1] < 0) odd++; else claps.push({ at: k * FRAME, t60: t.map((v) => (v > 0 ? v : null)) }); });   // the last one may still be ringing
    if (!claps.length) return none(odd > faint ? "What I heard did not fade as a clap does." : faint ? FAINT : "I have not heard a clap yet."); const mid = median(claps.map((c) => c.t60[1])), same = claps.filter((c) => Math.abs(c.t60[1] / mid - 1) < 0.25);
    if (claps.length > 1 && same.length < 2) return none("The claps did not agree. Keep still, and let each one die away before the next.", claps); const t60 = [0, 1, 2].map((b) => { const l = same.map((c) => c.t60[b]).filter((v) => v !== null); return l.length ? median(l) : null; });
    if (t60[1] < 0.1) return none("The echo was cut off at once. Your computer may be cleaning the microphone's sound: switch its noise removal off.", claps); return { claps, same: same.length, t60, why: "" };
}

const LISTENER = "registerProcessor('swek-ear', class extends AudioWorkletProcessor { constructor() { super(); this.b = new Float32Array(2048); this.n = 0; } process(i) { const x = i[0] && i[0][0]; if (x) for (const v of x) { this.b[this.n++] = v; if (this.n === 2048) { this.port.postMessage(this.b.slice()); this.n = 0; } } return true; } });";
export async function openEar({ media = globalThis.navigator?.mediaDevices, Ctx = globalThis.AudioContext, most = 40 } = {}) {
    if (!media || !media.getUserMedia) throw new Error(globalThis.isSecureContext === false ? "a browser gives its microphone only to https pages and to this computer itself" : "this browser gives no microphone");
    let stream; try { stream = await media.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { throw new Error(e && e.name === "NotAllowedError" ? "it was not allowed" : e && e.name === "NotFoundError" ? "there is none" : (e && e.message) || "it did not open"); }
    const ac = new Ctx(), parts = []; let n = 0; const stop = () => { for (const t of stream.getTracks()) t.stop(); if (ac.state !== "closed") ac.close().catch(() => {}); };
    try { const url = URL.createObjectURL(new Blob([LISTENER], { type: "text/javascript" })); try { await ac.audioWorklet.addModule(url); } finally { URL.revokeObjectURL(url); } const node = new AudioWorkletNode(ac, "swek-ear", { numberOfOutputs: 0 }); node.port.onmessage = (e) => { if (n < most * ac.sampleRate) { parts.push(e.data); n += e.data.length; } }; ac.createMediaStreamSource(stream).connect(node); if (ac.state === "suspended") await ac.resume(); } catch (e) { stop(); throw e; }
    const s = stream.getAudioTracks()[0]?.getSettings?.() || {}; return { rate: ac.sampleRate, clean: !s.noiseSuppression && !s.echoCancellation, get seconds() { return n / ac.sampleRate; }, all() { const out = new Float32Array(n); let i = 0; for (const p of parts) { out.set(p, i); i += p.length; } return out; }, stop };
}
