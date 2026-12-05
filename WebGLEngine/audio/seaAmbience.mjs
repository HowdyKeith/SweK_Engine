// WebGLEngine/audio/seaAmbience.mjs -- the sea's sound, for the sub pages
//
// A procedural underwater sound bed with no sample files: rumble, surface wash, a water rush that follows how
// fast the listener moves, a drone, bubbles, chimes and distant whale calls.
//
// *** ADAPTED FROM noniv/abyssal-garden, source/src/audio.js (MIT, Copyright (c) 2026 Maksymilian Dendura),
// *** vendored byte for byte at vendor/abyssal-garden/source/src/audio.js; the full licence text is
// *** vendor/abyssal-garden/LICENSE. The graph, its numbers and its timing are upstream's. What changed:
//   - the listener is a position handed to tick() (metres, y up, 0 the surface, under water negative)
//     instead of the garden's camera array, so any page can drive it;
//   - the random source is a parameter, so a gate can render the same sound twice;
//   - the speed the rush is full at (upstream 26 m/s, a flying camera) is a parameter: a sub is slower;
//     the rush's filter sweeps over the same band at any speedFull (upstream 220 + 14 v Hz at 26 m/s);
//   - the jump guard (upstream: ignore speeds over 60 m/s) scales with it;
//   - the destination node is a parameter, so a gate can render offline;
//   - the first tick has no previous position, so it hears no speed (upstream started at the camera).
//
// Off until a page turns it on: seaAmbience() builds nothing until start(), which a page calls from a click
// (browsers only let a gesture start audio), and it suspends on a hidden tab.
"use strict";

/** Upstream's master level: about -18.5 LUFS, peaks near -5.5 dBFS. */
export const SEA_VOL = 0.78;
/** Upstream's speed for a full water rush (m/s, a flying camera). */
export const GARDEN_SPEED_FULL = 26;
/** The sub pages' speed for a full rush (m/s): a sub at a fast cruise. */
export const SUB_SPEED_FULL = 8;
/** D major pentatonic, in semitones above A4 (upstream's chimes). */
export const NOTES = Object.freeze([0, 2, 5, 7, 9, 12, 14, 17, 19]);
/** The drone: stacked fifths on D (Hz). */
export const DRONE = Object.freeze([73.42, 110, 164.81, 246.94, 369.99]);

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

/**
 * Build the graph on an AudioContext (or OfflineAudioContext). Returns
 * { out, tick(pos), setMuted(on), isMuted(), speed() }: call tick about ten times a second with the listener's
 * position { x, y, z }. Nothing here touches the page or the network.
 */
export function buildSeaAmbience(ac, { dest = ac.destination, rng = Math.random, speedFull = GARDEN_SPEED_FULL, level = SEA_VOL } = {}) {
    const sr = ac.sampleRate, rnd = rng, rr = (a, b) => a + (b - a) * rnd();
    const jump = speedFull * (60 / GARDEN_SPEED_FULL);
    // node of class C with options o, connected to every node / param in `to`; sources start at once
    const N = (C, o, ...to) => { const n = new C(ac, o); for (const d of to) n.connect(d); if (n.start) n.start(); return n; };
    const G = (gain, ...to) => N(GainNode, { gain }, ...to);
    const BQ = (type, frequency, Q, ...to) => N(BiquadFilterNode, { type, frequency, Q }, ...to);
    const lfo = (frequency, depth, to) => N(OscillatorNode, { frequency }, G(depth, to));
    const noise = (secs, f) => { const n = sr * secs | 0, b = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: sr }); f(b.getChannelData(0), n); f(b.getChannelData(1), n); return b; };
    // seamless brown noise loop (the end cross-fades into the start)
    const nb = noise(11, (d, n) => { for (let i = 0, b = 0; i < n + 4096; i++) { b = (b + 0.02 * (rnd() * 2 - 1)) / 1.02; if (i < n) d[i] = b * 3.5; else { const k = (i - n) / 4096; d[i - n] = d[i - n] * k + b * 3.5 * (1 - k); } } });
    // reverb impulse: 5 s of noise that fades out and gets darker
    const ir = noise(5, (d, n) => { for (let i = 0, b = 0; i < n; i++) { const t = i / sr; b += (rnd() * 2 - 1 - b) * (0.04 + 0.5 * Math.exp(-t * 2)); d[i] = b * (1 - Math.exp(-t * 30)) * Math.exp(-t * 1.5) * (1 - i / n); } });

    const lim = N(DynamicsCompressorNode, { threshold: -6, knee: 6, ratio: 20, attack: 0.003, release: 0.3 }, dest);
    const out = G(0, lim), wet = N(ConvolverNode, { buffer: ir }, out);
    const src = (playbackRate, ...to) => N(AudioBufferSourceNode, { buffer: nb, loop: true, playbackRate }, ...to);
    // rumble
    const rum = G(0.34, out); src(1, BQ("lowpass", 150, 0.7, rum)); lfo(0.07, 0.11, rum.gain); lfo(0.113, 0.08, rum.gain);
    // surface wash + water rush: the same noise played at another speed, so the loops never line up
    const wash = G(0.25, out), wave = G(1, wash), rush = G(0, out), rushF = BQ("bandpass", 300, 0.9, rush);
    src(0.63, BQ("bandpass", 420, 0.5, wave), rushF); lfo(0.09, 0.3, wave.gain); lfo(0.151, 0.25, wave.gain);
    // drone: each note a pair of slightly detuned sines that slowly beat
    const pad = G(1, out, G(1.5, wet));
    DRONE.forEach((f, i) => { const g = G(0.022 - i * 0.003, pad); N(OscillatorNode, { frequency: f }, g); N(OscillatorNode, { frequency: f + rr(0.03, 0.11) }, g); });
    // pooled voices: oscillator -> envelope -> pan -> dry + reverb
    const pool = (n, send, type) => Array.from({ length: n }, () => { const p = N(StereoPannerNode, {}, out, G(send, wet)), g = G(0, p); return { p, g, o: N(OscillatorNode, { type }, g) }; });
    const bub = pool(4, 0.12), chime = pool(3, 1.2), whale = pool(2, 2, "triangle");
    // one note: pitch glides f0 -> f1 over dur, level rises to vol in att then dies away
    const play = (vs, t, f0, f1, dur, vol, att) => {
        const v = vs.shift(), f = v.o.frequency, g = v.g.gain; vs.push(v);
        v.p.pan.setValueAtTime(rr(-0.7, 0.7), t);
        f.setValueAtTime(f0, t); f.exponentialRampToValueAtTime(f1, t + dur);
        g.setValueAtTime(0, t); g.linearRampToValueAtTime(vol, t + att); g.setTargetAtTime(0, t + att, (dur - att) / 5);
    };
    let lt = ac.currentTime, tB = lt + 1.5, tC = lt + 5, tW = lt + 12, last = null, muted = false, lastV = 0;
    out.gain.setTargetAtTime(level, lt, 1);
    const tick = (pos) => {
        const now = ac.currentTime, t = now + 0.05, dt = now - lt;
        if (dt <= 0 || !pos) return;
        let v = last ? Math.hypot(pos.x - last.x, pos.y - last.y, pos.z - last.z) / dt : 0;
        if (!(v <= jump)) v = 0;   // a jump to another viewpoint (or a NaN) is not speed
        lt = now; last = { x: pos.x, y: pos.y, z: pos.z }; lastV = v;
        rush.gain.setTargetAtTime(0.5 * Math.pow(Math.min(v / speedFull, 1), 1.2), t, 0.3); rushF.frequency.setTargetAtTime(220 + v * 14 * (GARDEN_SPEED_FULL / speedFull), t, 0.3);
        const s = clamp(1 + pos.y / 30, 0, 1); wash.gain.setTargetAtTime(0.25 + 0.55 * s * s, t, 0.5);
        if (t > tB) { // a burst of 1-6 bubbles: short rising blips, smaller bubbles higher and shorter
            let tt = t;
            for (let n = 1 + rnd() * rnd() * 6 | 0; n--;) { const f = rr(380, 1300); play(bub, tt, f, f * rr(1.4, 2.2), 0.05 + 40 / f, rr(0.03, 0.08), 0.006); tt += rr(0.07, 0.2); }
            tB = tt + rr(0.5, 5);
        }
        if (t > tC) { const f = 440 * Math.pow(2, NOTES[rnd() * 9 | 0] / 12); play(chime, t, f, f, 5, rr(0.02, 0.04), 0.03); tC = t + rr(2.5, 9); }
        if (t > tW) { // a phrase of 2-3 slow glides
            let tt = t;
            for (let n = 2 + rnd() * 2 | 0; n--;) { const f = rr(170, 380), d = rr(1.6, 3.2); play(whale, tt, f, f * rr(0.6, 1.7), d, 0.08, d * 0.4); tt += d * 0.8; }
            tW = tt + rr(20, 50);
        }
    };
    const setMuted = (on) => { muted = !!on; out.gain.setTargetAtTime(muted ? 0 : level, ac.currentTime, 0.08); };
    return { out, tick, setMuted, isMuted: () => muted, speed: () => lastV };
}

/**
 * The page side: { start(), stop(), isOn() }. start() (from a click) builds the graph once and resumes it;
 * stop() fades it out and suspends. A hidden tab suspends it and showing the tab again resumes it if it is on.
 * getPos() gives the listener { x, y, z } (metres, y up, 0 the surface) or null.
 */
export function seaAmbience({ getPos, speedFull = SUB_SPEED_FULL, intervalMs = 100, doc = globalThis.document, Ctx = globalThis.AudioContext } = {}) {
    let ac = null, snd = null, timer = null, on = false;
    const resume = () => { if (ac && on && ac.state === "suspended" && !(doc && doc.hidden)) ac.resume(); };
    if (doc) doc.addEventListener("visibilitychange", () => { if (!ac) return; if (doc.hidden) ac.suspend(); else resume(); });
    return {
        start() {
            on = true;
            if (!ac) { ac = new Ctx({ latencyHint: "playback" }); snd = buildSeaAmbience(ac, { speedFull }); timer = setInterval(() => snd.tick(getPos()), intervalMs); }
            else snd.setMuted(false);
            resume();
        },
        stop() { on = false; if (snd) snd.setMuted(true); if (ac) setTimeout(() => { if (!on && ac.state === "running") ac.suspend(); }, 400); },
        isOn: () => on,
        /** For a gate: the graph, once built. */
        graph: () => snd,
        dispose() { on = false; if (timer) clearInterval(timer); if (ac) ac.close(); ac = snd = timer = null; },
    };
}
