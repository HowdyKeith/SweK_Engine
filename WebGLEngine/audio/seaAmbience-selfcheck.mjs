// WebGLEngine/audio/seaAmbience-selfcheck.mjs -- the sea's sound (audio/seaAmbience.mjs)
//
// The sound bed is adapted from noniv/abyssal-garden's audio.js (MIT). This gate checks four things:
//   1. the credit and the upstream numbers: the module still says where it came from and keeps the graph's
//      numbers (the drone, the notes, the level, the limiter), and it fetches nothing;
//   2. the page side, in node with a fake context and a fake document: nothing is built before start(), a hidden
//      tab suspends it, showing the tab resumes it only if it is on, stop() fades and suspends;
//   3. the sound, rendered OFFLINE in a browser (an OfflineAudioContext, ticked every 0.1 s of render time):
//      it is finite, under full scale, fades in, the same seed renders the same sound (to float noise), moving
//      raises the 600 Hz band (the water rush) and a jump does not, the surface is louder than the deep (the wash), mute silences it;
//   4. the aquarium page: the box is there, unticked, and wired to start and stop.
//
// WHAT IS NOT CLAIMED: that it sounds good, or that the levels suit the sub pages; a person has to listen. The
// rendering is Chromium's; another browser's Web Audio may differ in the last bits.
//
// SABOTAGE LOG (2026-12-05, each mutant in its own worktree against this gate; all 17 turned it red):
//   A01 no jump guard (1 red)        A02 the rush ignores speed (2)    A03 the wash ignores depth (1)
//   A04 mute does nothing (1)        A05 no fade in (1)                A06 no limiter (1)
//   A07 the seed ignored (3)         A08 one drone note changed (1)    A09 a hidden tab ignored (2)
//   A10 a stopped sound resumes (1)  A11 built before start() (1)      A12 stop() never suspends (1)
//   A13 the credit dropped (1)       A14 a fetch added (1)             A15 the level louder (4)
//   A16 tick ignores the position (2) A17 a second context on restart (1)
"use strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as SA from "./seaAmbience.mjs";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL } from "../tools/ship/playwrightResolve.mjs";

const require_ = createRequire(import.meta.url);
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const report = (l) => console.log("  ----  " + l);
const MOD = fs.readFileSync(path.join(ENG, "audio/seaAmbience.mjs"), "utf8");
const UP = fs.readFileSync(path.join(ENG, "vendor/abyssal-garden/source/src/audio.js"), "utf8");

console.log("seaAmbience-selfcheck -- the sea's sound\n");

console.log("1. THE CREDIT AND THE UPSTREAM NUMBERS");
{
    ok("!! the module names its source, the licence, the copyright holder and where the licence text is", /noniv\/abyssal-garden/.test(MOD) && /\(MIT, Copyright \(c\) 2026 Maksymilian Dendura\)/.test(MOD) && /vendor\/abyssal-garden\/LICENSE/.test(MOD) && /Copyright \(c\) 2026 Maksymilian Dendura/.test(fs.readFileSync(path.join(ENG, "vendor/abyssal-garden/LICENSE"), "utf8")));
    const upDrone = UP.match(/\[([\d.,\s]+)\]\.forEach/), upNotes = UP.match(/const NOTES = \[([\d,\s]+)\]/), upVol = UP.match(/const VOL = ([\d.]+)/);
    ok("!! the drone, the notes and the level are upstream's", upDrone && upDrone[1].split(",").map(Number).join() === SA.DRONE.join() && upNotes && upNotes[1].split(",").map(Number).join() === SA.NOTES.join() && upVol && Number(upVol[1]) === SA.SEA_VOL, `drone ${SA.DRONE.join(" ")}; notes ${SA.NOTES.join(" ")}; level ${SA.SEA_VOL}`);
    const graphLines = ["{ threshold: -6, knee: 6, ratio: 20, attack: 0.003, release: 0.3 }", "lfo(0.07, 0.11, rum.gain); lfo(0.113, 0.08, rum.gain)", "lfo(0.09, 0.3, wave.gain); lfo(0.151, 0.25, wave.gain)", "pool(4, 0.12), chime = pool(3, 1.2), whale = pool(2, 2, ", "0.25 + 0.55 * s * s", "tW = tt + rr(20, 50)", "tC = t + rr(2.5, 9)", "tB = tt + rr(0.5, 5)", "0.5 * Math.pow(Math.min(v / speedFull, 1), 1.2)"];
    const norm = (s) => s.replace(/Math\./g, "").replace(/"/g, "'");
    ok("!! the limiter, the swells, the voices and the timings are upstream's, line for line", graphLines.every((l) => MOD.includes(l) && norm(UP).includes(norm(l).replace("speedFull", "26"))), graphLines.length + " lines");
    ok("!! the speeds: the garden's 26 m/s is upstream's, the sub pages' is lower", SA.GARDEN_SPEED_FULL === 26 && /min\(v \/ 26, 1\)/.test(UP) && SA.SUB_SPEED_FULL > 0 && SA.SUB_SPEED_FULL < 26);
    ok("!! it fetches nothing and imports nothing: no fetch, no XHR, no import, no URL", !/\bfetch\s*\(|XMLHttpRequest|^\s*import\b|https?:\/\/|new Audio\(/m.test(MOD));
}

console.log("\n2. THE PAGE SIDE (a fake context and a fake document)");
{
    const log = [];
    class FakeCtx { constructor() { log.push("new"); this.state = "running"; this.currentTime = 0; } suspend() { log.push("suspend"); this.state = "suspended"; } resume() { log.push("resume"); this.state = "running"; } close() { log.push("close"); } }
    const listeners = {}; const doc = { hidden: false, addEventListener: (k, f) => { listeners[k] = f; } };
    // the real buildSeaAmbience needs Web Audio's node classes, so give the page side a stand-in for them
    const nodes = ["GainNode", "BiquadFilterNode", "OscillatorNode", "AudioBuffer", "DynamicsCompressorNode", "ConvolverNode", "AudioBufferSourceNode", "StereoPannerNode"];
    const param = () => ({ setValueAtTime() {}, setTargetAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
    class Node { constructor(ac, o = {}) { this.gain = param(); this.frequency = param(); this.pan = param(); this.length = o.length; } connect() {} start() {} getChannelData() { return new Float32Array(this.length); } }
    for (const n of nodes) globalThis[n] = Node;
    FakeCtx.prototype.sampleRate = 8000;
    const realSet = globalThis.setInterval, realTimeout = globalThis.setTimeout; let ticks = null, timeouts = [];
    globalThis.setInterval = (f) => { ticks = f; return 1; }; globalThis.setTimeout = (f) => { timeouts.push(f); return 2; };
    try {
        const s = SA.seaAmbience({ getPos: () => ({ x: 0, y: -10, z: 0 }), doc, Ctx: FakeCtx });
        ok("!! nothing is built before start(): no context, and a hidden tab or a stop does nothing", (listeners.visibilitychange(), s.stop(), log.length === 0 && !s.isOn() && s.graph() === null));
        s.start();
        ok("!! start() builds one context and a graph, and a tick reads the position", log.join() === "new" && s.isOn() && s.graph() !== null && (ticks(), true));
        doc.hidden = true; listeners.visibilitychange();
        doc.hidden = false; listeners.visibilitychange();
        ok("!! a hidden tab suspends it and showing the tab resumes it", log.join() === "new,suspend,resume", log.join());
        s.stop(); timeouts.forEach((f) => f()); timeouts = [];
        doc.hidden = true; listeners.visibilitychange(); doc.hidden = false; listeners.visibilitychange();
        ok("!! stop() suspends after the fade, and showing the tab again does NOT resume a stopped sound", log.join() === "new,suspend,resume,suspend,suspend" && !s.isOn(), log.join());
        s.start();
        ok("!! start() again reuses the context (no second one) and resumes", log.filter((x) => x === "new").length === 1 && log[log.length - 1] === "resume" && s.isOn(), log.join());
        s.dispose();
        ok("!! dispose() closes the context", log[log.length - 1] === "close" && s.graph() === null);
    } finally { globalThis.setInterval = realSet; globalThis.setTimeout = realTimeout; for (const n of nodes) delete globalThis[n]; }
}

console.log("\n3. THE SOUND (rendered offline in a browser)");
const { chromium, from: pwFrom } = resolvePlaywright(require_);
const skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
if (skip) { report("SKIPPED -- " + skip); report("*** THAT IS A SKIP AND NOT A PASS: only a render shows the sound"); }
else {
    const requested = [];
    const server = http.createServer((req, res) => {
        const u = decodeURIComponent(req.url.split("?")[0]); requested.push(u);
        if (u === "/__sa.html") { res.writeHead(200, { "Content-Type": "text/html" }); return res.end("<!doctype html><meta charset=utf-8><body></body>"); }
        if (u === "/audio/seaAmbience.mjs") { res.writeHead(200, { "Content-Type": "text/javascript" }); return res.end(MOD); }
        res.writeHead(404); res.end("not found");
    });
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    const base = "http://127.0.0.1:" + server.address().port;
    const br = await chromium.launch({ executablePath: HEADLESS_SHELL });
    try {
        const pg = await (await br.newContext()).newPage(); const errs = [];
        pg.on("pageerror", (e) => errs.push(String(e.message))); pg.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
        await pg.goto(base + "/__sa.html", { waitUntil: "load" });
        const r = await pg.evaluate(async () => {
            const SA = await import("/audio/seaAmbience.mjs");
            const SR = 22050, SECS = 16;
            const mulberry = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
            // path(k) is the listener's position at tick k (0.1 s apart); muteAt mutes from that time
            async function render(path, { seed = 7, muteAt = null, speedFull = SA.SUB_SPEED_FULL } = {}) {
                const ac = new OfflineAudioContext(2, SR * SECS, SR);
                const g = SA.buildSeaAmbience(ac, { rng: mulberry(seed), speedFull });
                const speeds = [];
                for (let k = 1; k * 0.1 < SECS - 0.05; k++) {
                    const tk = Math.round(k * 0.1 * SR / 128) * 128 / SR;   // suspend() rounds to a render quantum
                    ac.suspend(tk).then(() => { g.tick(path(k)); speeds.push(g.speed()); if (muteAt !== null && Math.abs(tk - muteAt) < 0.06) g.setMuted(true); ac.resume(); });
                }
                const buf = await ac.startRendering();
                return { L: buf.getChannelData(0), R: buf.getChannelData(1), speeds };
            }
            const rms = (b, a, z) => { let q = 0; for (let i = a * SR | 0; i < (z * SR | 0); i++) q += b.L[i] * b.L[i] + b.R[i] * b.R[i]; return Math.sqrt(q / (2 * ((z - a) * SR | 0))); };
            const peak = (b) => { let p = 0, bad = 0; for (const ch of [b.L, b.R]) for (const x of ch) { if (!Number.isFinite(x)) bad++; else if (Math.abs(x) > p) p = Math.abs(x); } return { p, bad }; };
            // the offline render is repeatable to float noise (measured 1.2e-7 between two renders of one seed), not bit for bit
            const diff = (a, b) => { let d = 0; for (let i = 0; i < a.L.length; i++) d = Math.max(d, Math.abs(a.L[i] - b.L[i]), Math.abs(a.R[i] - b.R[i])); return d; };
            // a band-pass in the analysis (RBJ, Q 1.5) at 600 Hz: the rumble is low-passed at 150 Hz and hides the rush in the full-band level
            const band = (b, f0, a, z) => { const w = 2 * Math.PI * f0 / SR, al = Math.sin(w) / 3, c = Math.cos(w), a0 = 1 + al; let x1 = 0, x2 = 0, y1 = 0, y2 = 0, q = 0, n = 0; for (let i = 0; i < (z * SR | 0); i++) { const x = b.L[i], y = (al * x - al * x2 + 2 * c * y1 - (1 - al) * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; if (i >= a * SR) { q += y * y; n++; } } return Math.sqrt(q / n); };
            const deep = (k) => ({ x: 0, y: -20, z: 0 });
            const still = await render(deep), still2 = await render(deep), other = await render(deep, { seed: 8 });
            const move = await render((k) => ({ x: k * 0.1 * SA.SUB_SPEED_FULL, y: -20, z: 0 }));
            const jumps = await render((k) => ({ x: (k % 2) * 1000, y: -20, z: 0 }));
            const top = await render((k) => ({ x: 0, y: -1, z: 0 })), bottom = await render((k) => ({ x: 0, y: -45, z: 0 }));
            const muted = await render(deep, { muteAt: 6 });
            const pk = peak(still), pm = peak(move);
            return {
                peakStill: pk.p, badStill: pk.bad, peakMove: pm.p, badMove: pm.bad,
                fadeIn: rms(still, 0, 0.3), body: rms(still, 4, 16), sameDiff: diff(still, still2), otherDiff: diff(still, other),
                bandStill: band(still, 600, 4, 16), bandMove: band(move, 600, 4, 16), moveSpeeds: move.speeds.slice(5, 12), jumpDiff: diff(jumps, still), jumpSpeeds: jumps.speeds.slice(5, 12),
                top: rms(top, 4, 16), bottom: rms(bottom, 4, 16), mutedBefore: rms(muted, 4, 6), mutedAfter: rms(muted, 8, 16),
            };
        });
        const db = (x) => (20 * Math.log10(x)).toFixed(1) + " dBFS";
        ok("!! every sample is finite and under full scale (the limiter holds), standing and moving", r.badStill === 0 && r.badMove === 0 && r.peakStill < 1 && r.peakMove < 1, `peaks ${db(r.peakStill)}, ${db(r.peakMove)}`);
        ok("!! it is a sound and not a roar: the level from 4 s on is between -45 and -12 dBFS rms", r.body > 10 ** (-45 / 20) && r.body < 10 ** (-12 / 20), db(r.body));
        ok("!! it fades in (upstream's 1 s rise): the first 0.3 s is at least 6 dB under the body", r.fadeIn < r.body / 2, `${db(r.fadeIn)} against ${db(r.body)}`);
        ok("!! the same seed renders the same sound (every sample within 1e-6), and another seed renders another (some sample 0.01 away)", r.sameDiff < 1e-6 && r.otherDiff > 0.01, `${r.sameDiff.toExponential(1)}; ${r.otherDiff.toFixed(3)}`);
        ok("!! moving at the full speed raises the 600 Hz band (the water rush) by at least 2 dB, and the listener's speed is read", r.bandMove > r.bandStill * 10 ** (2 / 20) && r.moveSpeeds.every((v) => Math.abs(v - SA.SUB_SPEED_FULL) < 0.5), `${db(r.bandMove)} against ${db(r.bandStill)}; speeds ${r.moveSpeeds.map((v) => v.toFixed(2)).join(" ")}`);
        ok("!! a jump (1 km a tick) is not speed: it renders as standing still (every sample within 1e-6)", r.jumpDiff < 1e-6 && r.jumpSpeeds.every((v) => v === 0), r.jumpDiff.toExponential(1));
        ok("!! the surface is louder than the deep (the wash) by at least 1 dB", r.top > r.bottom * 10 ** (1 / 20), `${db(r.top)} at 1 m, ${db(r.bottom)} at 45 m`);
        ok("!! mute silences it: from 2 s after the mute the level is at least 40 dB under the body", r.mutedAfter < r.mutedBefore / 100, `${db(r.mutedAfter)} after, ${db(r.mutedBefore)} before`);
        ok("!! the page fetched nothing but itself and the module", requested.every((u) => u === "/__sa.html" || u === "/audio/seaAmbience.mjs" || u === "/favicon.ico"), requested.join(" "));
        ok("!! no page errors", errs.length === 0, errs.join(" | ").slice(0, 200));
    } finally { await br.close(); server.close(); }
}

console.log("\n4. THE AQUARIUM PAGE");
{
    const html = fs.readFileSync(path.join(ENG, "sub-aquarium.html"), "utf8");
    ok("!! the 'sea sound' box is there and unticked (off by default), and its title credits the source", /<input type="checkbox" id="seaSoundBox">\s*sea sound<\/label>/.test(html) && /seaSoundBox"[^>]*>/.test(html) && !/id="seaSoundBox"[^>]*checked/.test(html) && /abyssal-garden \(MIT; audio\/seaAmbience\.mjs\)/.test(html));
    ok("!! ticking it starts the sound and unticking stops it, heard from the 3D camera", html.includes('import { seaAmbience } from "/audio/seaAmbience.mjs";') && html.includes('const seaSound = seaAmbience({ getPos: () => (view3d ? view3d.getCamera() : null) });') && html.includes('$("seaSoundBox").addEventListener("change", (e) => { if (e.target.checked) seaSound.start(); else seaSound.stop(); });'));
    const v = fs.readFileSync(path.join(ENG, "render/subAquarium3d.mjs"), "utf8");
    ok("!! the view gives the camera's position in scene metres", v.includes("getCamera: () => ({ x: camera.position.x, y: camera.position.y, z: camera.position.z }),"));
}

console.log(fails ? `\n${fails} FAILED` : "\nALL GREEN");
console.log("WHAT THIS GATE IS FOR: the sea's sound was taken from another project; this keeps the credit and upstream's numbers, keeps it off until asked and quiet on a hidden tab, and renders it to check it is finite, bounded, repeatable and answers speed, depth and mute.");
console.log("WHAT IS NOT CLAIMED: that it sounds good or suits the sub pages -- a person has to listen -- nor anything about browsers other than Chromium.");
process.exit(fails ? 1 : 0);
