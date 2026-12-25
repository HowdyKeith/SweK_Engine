// WebGLEngine/vpx/sounds.mjs -- 2026-12-24 -- THE PINBALL TABLE'S SEVEN SOUNDS, MADE FROM SUMS: no recording is in them, so there is nobody to ask.
// sounds() -> [{ name, file, rate, samples }], 16 bits, one channel. The noise is dealt by a small counter, so the same sounds come out every time.
// The fly's buzz is at 220 beats a second, which is about what a fruit fly's wings do; the rest is by ear.
"use strict";

export const RATE = 22050;
export function sounds() {
    let seed = 7; const noise = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x3fffffff - 1; }, make = (name, secs, f) => { const n = Math.round(secs * RATE), s = new Int16Array(n); for (let i = 0; i < n; i++) { const t = i / RATE, end = Math.min(1, (secs - t) / 0.01); s[i] = Math.round(32000 * Math.max(-1, Math.min(1, f(t, i) * end))); } return { name, file: name + ".wav", rate: RATE, samples: s }; };
    const tone = (f, t) => Math.sin(2 * Math.PI * f * t), dies = (t, by) => Math.exp(-t / by), thud = (t, f, by) => tone(f * (1 + 0.6 * dies(t, 0.01)), t) * dies(t, by); let low = 0;
    const soft = (k) => (low += k * (noise() - low));   // noise with its hiss taken off: the smaller k, the duller
    return [
        make("flip", 0.09, (t) => 0.7 * thud(t, 95, 0.02) + 0.5 * noise() * dies(t, 0.003)),
        make("plunger", 0.35, (t) => 0.5 * thud(t, 130, 0.03) + 0.25 * tone(930, t) * dies(t, 0.07) + 0.15 * tone(1510, t) * dies(t, 0.05) + 0.3 * noise() * dies(t, 0.004)),
        make("knock", 0.16, (t) => 0.7 * thud(t, 210, 0.025) + 0.35 * tone(540, t) * dies(t, 0.012) + 0.2 * noise() * dies(t, 0.002)),
        make("splash", 0.5, (t) => 1.5 * soft(0.5 * dies(t, 0.12) + 0.06) * Math.min(1, t / 0.012) * dies(t, 0.13) + [0.08, 0.15, 0.21, 0.3].reduce((v, at, i) => v + (t > at ? 0.16 * tone((620 + 190 * i) * (1 + 3 * (t - at)), t - at) * dies(t - at, 0.025) : 0), 0)),
        make("drain", 0.7, (t) => 0.35 * Math.sin(2 * Math.PI * (430 * t - 260 * t * t)) * dies(t, 0.4) + 0.12 * Math.sin(4 * Math.PI * (430 * t - 260 * t * t)) * dies(t, 0.3)),
        make("catch", 0.55, (t) => { const i = Math.min(3, Math.floor(t / 0.09)), f = [523.25, 659.25, 783.99, 1046.5][i], u = t - 0.09 * i; return (0.3 * tone(f, u) + 0.1 * tone(3 * f, u)) * dies(u, i === 3 ? 0.12 : 0.06); }),
        make("buzz", 0.55, (t) => { const p = (220 * t + 0.6 * Math.sin(2 * Math.PI * 7 * t)) % 1; return 0.35 * (2 * p - 1) * (0.7 + 0.3 * tone(31, t)) * Math.min(1, t / 0.03) * dies(t, 0.35); }),
    ];
}
