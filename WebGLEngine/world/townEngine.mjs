// WebGLEngine/world/townEngine.mjs -- 2026-12-27 -- HOW AVATAR TOWN'S CAR SOUNDS: until now it had a horn and no engine.
//
// Keith: "we could use github for sounds: meenic / firing-order". That program works an engine out from its cylinders, valves and pipes; tools/ship/engineBake.mjs held its small diesel at five speeds and wrote
// down what is heard outside (vendor/firing-order, MIT). Here the two pieces nearest to the engine's speed are played together, each as fast as it takes to come out at that speed.
// THE GEARBOX IS PRETENDED: the car's brain knows how fast it goes and nothing of gears, so its turns a minute are worked out from its speed as if it had four. Gate: tools/ship/townEngine-selfcheck.mjs.
"use strict";

export const IDLE = 900, GEARS = Object.freeze([0, 760, 430, 290, 215]), UP = 3000, DOWN = 1350, FAR = 45;   // turns a minute for each metre a second, by gear; where it changes up and down; metres, beyond which it is not heard
/** One step of the engine: s is { gear, rpm, v }, v how fast the car goes, in metres a second. */
export function turn(s, v, dt) {
    let gear = Math.max(1, s.gear || 1); if (v * GEARS[gear] > UP && gear < 4) gear++; else if (v * GEARS[gear] < DOWN && gear > 1) gear--;
    const want = Math.max(IDLE, v * GEARS[gear]), k = 1 - Math.exp(-dt / 0.16); return { gear, v, rpm: s.rpm ? s.rpm + (want - s.rpm) * k : want, pull: Math.max(0, Math.min(1, dt > 0 && s.v !== undefined ? (s.pull || 0) + ((v - s.v) / dt / 3 - (s.pull || 0)) * Math.min(1, 4 * dt) : 0)) };
}
/** How loud each of the pieces is at that speed; their squares add up to 1. */
export function mixAt(rpm, speeds) { const g = speeds.map(() => 0); if (rpm <= speeds[0]) { g[0] = 1; return g; } for (let i = 1; i < speeds.length; i++) if (rpm <= speeds[i]) { const u = (rpm - speeds[i - 1]) / (speeds[i] - speeds[i - 1]); g[i - 1] = Math.cos(u * Math.PI / 2); g[i] = Math.sin(u * Math.PI / 2); return g; } g[g.length - 1] = 1; return g; }
/** By how much it is quieter so many metres off. */
export const heardAt = (d) => (d >= FAR ? 0 : (1 - (d / FAR) ** 2) / (1 + (d / 5) ** 2));

/** noise: the town's sounds (world/townScene.mjs). Nothing is fetched before a car is near and the page may make a sound. */
export function createEngines({ noise, get = fetch, base = "/vendor/firing-order/", into = () => noise.out, tone = () => 1 }) {   // 2026-12-31: into(body): what its sound is played into, so that it comes from where it is; tone(body): how much higher or deeper it runs
    let made = null, asked = false; const cars = new Map();
    async function fetchIt(ac) { const [j, b] = await Promise.all(["car.json", "car.bin"].map((n) => get(base + n))); if (!j.ok || !b.ok) throw new Error("no engine"); const info = await j.json(), all = new Int16Array(await b.arrayBuffer()); made = { speeds: info.loops.map((l) => l.rpm), pieces: info.loops.map((l) => { const a = ac.createBuffer(1, l.n, info.rate), d = a.getChannelData(0); for (let i = 0; i < l.n; i++) d[i] = all[l.at + i] / 32768; return a; }) }; }
    const hush = (c) => { if (!c.out) return; for (const p of c.parts) p.s.stop(); c.out.disconnect(); c.out = c.parts = null; };
    function voice(c, ac, b) { c.out = ac.createGain(); c.out.gain.value = 0; c.out.connect(into(b)); c.tone = tone(b); c.parts = made.pieces.map((buffer) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buffer; s.loop = true; g.gain.value = 0; s.connect(g).connect(c.out); s.start(0, Math.random() * buffer.duration); return { s, g }; }); }
    return {
        cars, get ready() { return !!made; },
        /** bodies: the cars there are, { x, z }; ear: where one hears from; on: whether the town may sound. */
        step(dt, bodies, ear, on = true) {
            for (const b of cars.keys()) if (!bodies.includes(b)) { hush(cars.get(b)); cars.delete(b); } if (!(dt > 0)) return; const ac = noise.context;
            for (const b of bodies) {
                let c = cars.get(b); if (!c) cars.set(b, c = { x: b.x, z: b.z, v: 0, state: {} }); const v = Math.min(25, Math.hypot(b.x - c.x, b.z - c.z) / dt); c.x = b.x; c.z = b.z; c.v += (v - c.v) * (1 - Math.exp(-dt / 0.15)); c.state = turn(c.state, c.v, dt); c.loud = on ? heardAt(Math.hypot(b.x - ear.x, b.z - ear.z)) * (0.55 + 0.45 * Math.min(1, c.v / 6 + c.state.pull)) : 0;
                if (!ac || ac.state !== "running" || !c.loud) { hush(c); continue; } if (!made) { if (!asked) { asked = true; fetchIt(ac).catch(() => {}); } continue; }   // it goes on without a sound where there is none to be had
                if (!c.out) voice(c, ac, b); const t = ac.currentTime, g = mixAt(c.state.rpm, made.speeds); c.out.gain.setTargetAtTime(0.5 * c.loud, t, 0.08); c.parts.forEach((p, i) => { p.s.playbackRate.setTargetAtTime(c.tone * c.state.rpm / made.speeds[i], t, 0.03); p.g.gain.setTargetAtTime(g[i], t, 0.04); });
            }
        },
        leave() { for (const c of cars.values()) hush(c); cars.clear(); },
    };
}
