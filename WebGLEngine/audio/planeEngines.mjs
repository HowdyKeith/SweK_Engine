// WebGLEngine/audio/planeEngines.mjs -- 2026-12-27 -- WHAT THE AIRCRAFT SOUND LIKE. Keith: "engines for the planes".
//
// The two with propellers are github.com/Meenic/firing-order's (MIT): a nine-cylinder radial and a fighter's V12, each held at three speeds and written down by tools/ship/engineBake.mjs (vendor/firing-order/planes.*).
// That program has no jet, so THE JET IS MADE HERE: a roar of filtered noise and a whine that rises as it spools up. It is nobody's measurement.
// One hears from the camera: to the side it is on, quieter and duller with distance, and higher as it comes and lower as it goes, by as much as the speed of sound says. How fast a propeller turns is GUESSED from the throttle
// and the airspeed, for the flight model has thrust and no turns a minute. It is heard at once, though a kilometre off it would take three seconds.
// Used by dogfight.html, bomber.html and es-flight6dof.html. Gate: tools/ship/planeEngines-selfcheck.mjs.
"use strict";
import { mixAt } from "../world/townEngine.mjs";

export const SOUND = 343, REACH = 6000, KINDS = Object.freeze({ radial: { idle: 850, top: 2250 }, v12: { idle: 1200, top: 2900 }, jet: { idle: 0.25, top: 1 } });
/** Turns a minute (a jet: how far it is spooled up, 0 to 1) for a throttle of 0 to 1 at an airspeed in metres a second. */
export function speedOf(kind, throttle, v) { const k = KINDS[kind], t = Math.max(0, Math.min(1, throttle || 0)); return kind === "jet" ? k.idle + (k.top - k.idle) * t : Math.max(k.idle, Math.min(k.top, k.idle + (k.top - k.idle) * (0.72 * t + 0.28 * Math.min(1.3, v / 55)))); }
/** By how much a sound is raised: from and to are where it is and where one hears, each { pos, vel }. */
export function doppler(from, ear) { const d = from.pos.map((x, i) => ear.pos[i] - x), n = Math.hypot(...d) || 1, along = (v) => d.reduce((a, x, i) => a + x / n * v[i], 0), s = Math.min(0.6 * SOUND, along(from.vel)), e = Math.max(-0.6 * SOUND, Math.min(0.6 * SOUND, along(ear.vel))); return (SOUND - e) / (SOUND - s); }
export const loudAt = (d) => (d >= REACH ? 0 : (1 - d / REACH) / (1 + (d / 70) ** 1.25));
/** A place as the ear has it: [right, up, behind], of length 1. ear: { pos, ahead, up }, both of length 1 and square to each other. */
export function sideOf(pos, ear) { const d = pos.map((x, i) => x - ear.pos[i]), n = Math.hypot(...d); if (n < 1e-6) return [0, 0, -1]; const [a, u] = [ear.ahead, ear.up], r = [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]], dot = (p) => (p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / n; return [dot(r), dot(u), -dot(a)]; }

/** make(): an AudioContext, asked for when the sound is first turned on, which has to be from a click. */
export function createPlaneEngines({ make = () => new AudioContext(), get = fetch, base = "/vendor/firing-order/" } = {}) {
    let ac = null, out = null, pieces = null, hiss = null, on = false, why = "", ear = null; const planes = new Map();
    async function load() {
        const [j, b] = await Promise.all(["planes.json", "planes.bin"].map((n) => get(base + n))); if (!j.ok || !b.ok) throw new Error("the engines could not be read"); const info = await j.json(), all = new Int16Array(await b.arrayBuffer()); pieces = {};
        for (const l of info.loops) { const a = ac.createBuffer(1, l.n, info.rate), d = a.getChannelData(0); for (let i = 0; i < l.n; i++) d[i] = all[l.at + i] / 32768; (pieces[l.engine] ||= []).push({ rpm: l.rpm, buffer: a }); }
        hiss = ac.createBuffer(1, 2 * ac.sampleRate, ac.sampleRate); const d = hiss.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = s / 0x3fffffff - 1; }
    }
    const loop = (buffer, to, at = Math.random() * buffer.duration) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buffer; s.loop = true; g.gain.value = 0; s.connect(g).connect(to); s.start(0, at); return { s, g }; };
    const filter = (type, hz, q = 0.7) => { const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q; return f; };
    function voice(p) {
        const o = { all: ac.createGain(), air: filter("lowpass", 9000), side: ac.createPanner(), stop: [] }; o.all.gain.value = 0; o.side.panningModel = "HRTF"; o.side.rolloffFactor = 0; o.all.connect(o.air).connect(o.side).connect(out);
        if (p.kind === "jet") { const low = filter("lowpass", 500), high = filter("bandpass", 2600, 0.5), whine = ac.createOscillator(), w = ac.createGain(); low.connect(o.all); high.connect(o.all); o.roar = loop(hiss, low); o.rush = loop(hiss, high); whine.type = "triangle"; w.gain.value = 0; whine.connect(w).connect(o.all); whine.start(); Object.assign(o, { low, whine, w, stop: [o.roar.s, o.rush.s, whine] }); }
        else { o.engines = p.rates.map(() => pieces[p.kind].map((q) => loop(q.buffer, o.all))); o.stop = o.engines.flat().map((q) => q.s); } return o;
    }
    const hush = (p) => { if (!p.voice) return; for (const s of p.voice.stop) s.stop(); p.voice.side.disconnect(); p.voice = null; };
    return {
        get on() { return on; }, get why() { return why; }, get ready() { return !!pieces; }, get context() { return ac; }, get out() { return out; }, planes,
        async turn(want) { on = want; why = ""; if (!on) { for (const p of planes.values()) hush(p); planes.clear(); if (ac) await ac.suspend(); return; } try { if (!ac) { ac = make(); out = ac.createGain(); out.gain.value = 0.55; out.connect(ac.destination); } await ac.resume(); if (!pieces) await load(); } catch (e) { why = String((e && e.message) || e); on = false; } },
        /** list: { id, kind, pos, vel, throttle, engines: one true or false for each it has, flying }; from: { pos, ahead, up } of the camera; dt in the flight's seconds; still: the flight is paused. */
        step(dt, list, from, still = false) {
            if (!on || !pieces) return; const seen = new Set(), t = ac.currentTime; const jump = ear ? Math.hypot(...from.pos.map((x, i) => x - ear.pos[i])) : 1e9;
            if (!ear || jump > 400) ear = { pos: from.pos.slice(), vel: [0, 0, 0] }; else if (dt > 0) { const k = 1 - Math.exp(-dt / 0.12); ear = { pos: from.pos.slice(), vel: ear.vel.map((v, i) => v + ((from.pos[i] - ear.pos[i]) / dt - v) * k) }; } Object.assign(ear, { ahead: from.ahead, up: from.up });
            for (const c of list) {
                seen.add(c.id); let p = planes.get(c.id); const runs = c.engines || [true]; if (p && (p.kind !== c.kind || p.rates.length !== runs.length)) { hush(p); planes.delete(c.id); p = null; } if (!p) planes.set(c.id, p = { kind: c.kind, rates: runs.map((_, i) => 1 + 0.011 * (i - (runs.length - 1) / 2) + 0.004 * ((planes.size * 7) % 5 - 2)), rpm: 0, voice: null });   // no two run at quite the same speed: that is the throb of a bomber
                const d = Math.hypot(...c.pos.map((x, i) => x - from.pos[i])), want = speedOf(c.kind, c.throttle, Math.hypot(...c.vel)); p.rpm = p.rpm ? p.rpm + (want - p.rpm) * (1 - Math.exp(-dt / (c.kind === "jet" ? 0.9 : 0.35))) : want; p.loud = c.flying && !still ? loudAt(d) : 0; p.shift = doppler(c, ear);
                if (!p.loud && (!p.voice || !c.flying || still || d >= REACH)) { hush(p); continue; } if (!p.voice) p.voice = voice(p); const o = p.voice, [x, y, z] = sideOf(c.pos, ear), set = (a, v, s = 0.05) => a.setTargetAtTime(v, t, s);
                set(o.side.positionX, x); set(o.side.positionY, y); set(o.side.positionZ, z); set(o.air.frequency, Math.max(500, 12000 / (1 + d / 220)));
                if (p.kind === "jet") { const u = p.rpm; set(o.all.gain, p.loud); set(o.low.frequency, 260 + 700 * u); set(o.roar.g.gain, 0.5 + 0.9 * u); set(o.rush.g.gain, 0.1 + 0.3 * u); set(o.whine.frequency, (900 + 2600 * u) * p.shift); set(o.w.gain, 0.018); set(o.roar.s.playbackRate, p.shift); set(o.rush.s.playbackRate, p.shift); }
                else { const speeds = pieces[p.kind].map((q) => q.rpm), g = mixAt(p.rpm, speeds), share = 1 / Math.sqrt(p.rates.length); set(o.all.gain, p.loud * (0.6 + 0.4 * Math.max(0, Math.min(1, c.throttle || 0)))); o.engines.forEach((e, i) => e.forEach((q, k) => { set(q.s.playbackRate, p.rpm / speeds[k] * p.rates[i] * p.shift, 0.03); set(q.g.gain, runs[i] ? 1.6 * share * g[k] : 0, runs[i] ? 0.05 : 0.4); })); }
            }
            for (const [id, p] of planes) if (!seen.has(id)) { hush(p); planes.delete(id); }
        },
    };
}
/** What a three.js camera hears from. */
export function earOf(camera) { const m = camera.matrixWorld.elements; return { pos: [m[12], m[13], m[14]], ahead: [-m[8], -m[9], -m[10]], up: [m[4], m[5], m[6]] }; }
