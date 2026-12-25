// WebGLEngine/brain/flyDaySongShow.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDaySong-selfcheck.mjs (and the page gate, tools/ship/flyDayRun-selfcheck.mjs). Registered
// first: brain/FLY_DAY_DEMO_WIP.md section 22.
//
// STAGE 12b ON THE PAGE: THE EAR'S PANEL AND THE SOUND. A song for brain/flyDayChasePage.chaseActOnPage (songOf): for each chase life, brain/flyDaySong.Ear hears every tick's distance and true
// bearing, its 100 model steps run and its samples are filled, the ear's panel is drawn at the chase's own drawing ticks, and every tick is timed whole (the chase's step, the ear, the model, the samples
// and the drawing: 22.3's D3-SONG) with the song's share apart. At the life's end: its song record, the samples' sha256 (crypto.subtle, over the left channel's float32 bytes and then the right's, as
// tools/flyDaySongRun.mjs takes it), and the samples themselves (not enumerable: kept for the Listen button, never written to a file). The panel (22.2): the two antennae's drives, the JO cells' firing by
// side, a raster of the relay, the GF, AMMC-A1, vPN1, pC1 and DNa02 by side; a GF spike is marked "the ear's Giant Fiber: no takeoff (12b)". playSound plays a life's samples with WebAudio (a browser
// needs a click to start sound). Page code: canvas 2D and WebAudio, no node import; nothing here feeds the chase.
"use strict";
import * as SG from "./flyDaySong.mjs";
import * as C from "./flyDayChase.mjs";

const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
/** The sha256 (hex) of byte arrays taken in order, by crypto.subtle (the page's, and node's own WebCrypto). */
export async function sha256Of(parts) {
    const n = parts.reduce((a, p) => a + p.length, 0), all = new Uint8Array(n);
    let at = 0; for (const p of parts) { all.set(p, at); at += p.length; }
    return hex(await globalThis.crypto.subtle.digest("SHA-256", all));
}
/** The page's song kit: the circuit fetched from the engine's origin, its sha256, and the model (brain/flyDaySong.modelOf). */
export async function songKitOf({ url = "/" + SG.SONG.circuit.file, fetchFn = globalThis.fetch } = {}) {
    const r = await fetchFn(url);
    if (!r.ok) throw new Error(`flyDaySongShow.songKitOf: ${url} answered ${r.status}`);
    const bytes = new Uint8Array(await r.arrayBuffer()), sha256 = await sha256Of([bytes]), circuit = JSON.parse(new TextDecoder().decode(bytes));
    return { model: SG.modelOf(circuit), sha256 };
}

// ---- the panel ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const COL = Object.freeze({ bg: "#05070b", ink: "#cfd8e3", dim: "#7a8797", L: "#ffd166", R: "#8fd0ff", gf: "#ef6f8f", grid: "#1c2633" });
const LANES = Object.freeze(SG.SONG.recorded.flatMap((g) => ["L", "R"].map((s) => Object.freeze({ g, s }))));
const NAMES = Object.freeze({ relay: "relay", gf: "GF", a1: "AMMC-A1", vpn1: "vPN1", pc1: "pC1", dna02: "DNa02" });
/** A panel on a 2D context: push(x) each tick (Ear.tick's result), draw() at the chase's drawing ticks, drawing only what is new since the last draw. */
export function panelOf(ctx, { ticks = C.DAY_CHASE.ticks } = {}) {
    const W = ctx.canvas.width, H = ctx.canvas.height, X0 = 58, x = (t) => X0 + (t + 0.5) * (W - X0 - 4) / ticks;
    const top = { drive: 14, driveH: 34, joText: 58, jo: 82, joH: 14, raster: 110 }, laneH = Math.max(4, Math.floor((H - top.raster - 4) / LANES.length));
    const hist = [];
    let drawn = 0, marked = false;
    function frame() {
        ctx.fillStyle = COL.bg; ctx.fillRect(0, 0, W, H);
        ctx.font = "10px ui-monospace, monospace"; ctx.textBaseline = "middle";
        ctx.fillStyle = COL.dim; ctx.fillText("the antennae's drives:", 4, 7);
        ctx.fillStyle = COL.L; ctx.fillText("left s_L", 150, 7); ctx.fillStyle = COL.R; ctx.fillText("right s_R", 210, 7);
        ctx.fillStyle = COL.dim; ctx.fillText("JO-A and JO-B spikes a tick (left up, right down)", 4, top.joText);   // its own row, below the drives' strip
        ctx.strokeStyle = COL.grid; ctx.beginPath(); ctx.moveTo(X0, top.drive + top.driveH + 0.5); ctx.lineTo(W - 4, top.drive + top.driveH + 0.5); ctx.moveTo(X0, top.jo + 0.5); ctx.lineTo(W - 4, top.jo + 0.5); ctx.stroke();
        LANES.forEach((l, i) => { const y = top.raster + i * laneH; ctx.fillStyle = l.g === "gf" ? COL.gf : COL.dim; ctx.fillText(`${NAMES[l.g]} ${l.s}`, 4, y + laneH / 2); ctx.fillStyle = COL.grid; ctx.fillRect(X0, y + laneH - 1, W - X0 - 4, 1); });
    }
    return {
        push(r) { hist.push(r); },
        draw() {
            if (drawn === 0) frame();
            for (let t = drawn; t < hist.length; t++) {
                const r = hist[t], X = x(t), yD = (s) => top.drive + (1 - s) * top.driveH;
                for (const [s, c] of [["sL", COL.L], ["sR", COL.R]]) { ctx.fillStyle = c; ctx.fillRect(X - 0.5, yD(r[s]) - 0.5, 1.2, 1.2); }
                const h = (n) => Math.min(top.joH, n);
                if (r.joL) { ctx.fillStyle = COL.L; ctx.fillRect(X - 0.5, top.jo - h(r.joL), 1, h(r.joL)); }
                if (r.joR) { ctx.fillStyle = COL.R; ctx.fillRect(X - 0.5, top.jo + 1, 1, h(r.joR)); }
                for (const [g, s] of r.spikes) {
                    if (s === "none") continue;
                    const i = LANES.findIndex((l) => l.g === g && l.s === s), y = top.raster + i * laneH;
                    ctx.fillStyle = g === "gf" ? COL.gf : s === "L" ? COL.L : COL.R; ctx.fillRect(X - 0.5, y + 1, 1, laneH - 3);
                    if (g === "gf" && !marked) {
                        marked = true; ctx.fillStyle = COL.gf; ctx.textAlign = "right"; ctx.fillText(SG.SONG.gfMark, W - 6, top.raster - 7); ctx.textAlign = "left";
                    }
                }
            }
            drawn = hist.length;
        },
        get marked() { return marked; },
    };
}

// ---- the song for the chase act ---------------------------------------------------------------------------------------------------------------------------------------------------------------
/** A song for chaseActOnPage: life(seed) gives the hook for one chase life (hear(k) after each tick's step, drawn(drew, t0) after its drawing, done() at its end). The LIF seed is the chase life's
 *  (brain/flyDaySong.lifSeedOf). canvas: the ear's panel (none: nothing drawn). */
export function songOf({ model, canvas = null, lifSeedOf = SG.lifSeedOf, now = () => performance.now() }) {
    if (!model || !model.net) throw new Error("flyDaySongShow.songOf: a model (brain/flyDaySong.modelOf)");
    return Object.freeze({ model, canvas, life(seed) {
        const lifSeed = lifSeedOf(seed), ear = new SG.Ear(model, { seed: lifSeed, ticks: C.DAY_CHASE.ticks, samples: true, joTicks: true });
        const panel = canvas ? panelOf(canvas.getContext("2d")) : null, whole = [], song = [];
        let share = 0;
        return {
            lifSeed, ear, panel,
            hear(k) { const t1 = now(), x = ear.tick(k.r, k.e); if (panel) panel.push(x); share = now() - t1; },
            drawn(drew, t0) { if (drew && panel) { const t2 = now(); panel.draw(); share += now() - t2; } song.push(share); whole.push(now() - t0); },
            async done() {
                const bytes = ear.audioBytes(), out = { lifSeed, song: { ...ear.record(), ms: { whole, song } }, samples: await sha256Of(bytes) };
                Object.defineProperty(out, "audio", { value: { L: ear.audio.L.subarray(0, ear.t * SG.TIMING.samplesPerTick), R: ear.audio.R.subarray(0, ear.t * SG.TIMING.samplesPerTick) }, enumerable: false });
                return out;
            },
        };
    } });
}
/** A few words on a life's song, for the page's text. */
export function songWords(rec) {
    if (!rec || !rec.song) return "";
    const s = rec.song, n = (g, side) => s.spikes[g][side].length, jo = s.jo;
    return `the ear (stage 12b): the relay ${n("relay", "L")} left and ${n("relay", "R")} right spikes; the ear's Giant Fiber ${n("gf", "L")} left and ${n("gf", "R")} right (no takeoff: drawn, not wired)`
        + `; AMMC-A1 ${n("a1", "L") + n("a1", "R")}, vPN1 ${n("vpn1", "L") + n("vpn1", "R")}, pC1 ${n("pc1", "L") + n("pc1", "R") + n("pc1", "none")}, DNa02 ${n("dna02", "L") + n("dna02", "R")}`
        + `; JO-A and JO-B spikes left ${jo.L.joA + jo.L.joB}, right ${jo.R.joA + jo.R.joB}; the samples' sha256 ${rec.samples.slice(0, 12)}...`;
}

// ---- the sound -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Plays a life's samples (rec.audio: { L, R } float32 at 44.1 kHz) with WebAudio; returns the source (stop() ends it). */
export function playSound(audio, { AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext } = {}) {
    if (!audio || !audio.L || !audio.L.length) throw new Error("flyDaySongShow.playSound: no samples (play a chase with the song first)");
    if (!AudioContextClass) throw new Error("flyDaySongShow.playSound: this browser has no WebAudio");
    const ctx = new AudioContextClass({ sampleRate: SG.SONG.audioHz }), buf = ctx.createBuffer(2, audio.L.length, SG.SONG.audioHz);
    buf.copyToChannel(audio.L, 0); buf.copyToChannel(audio.R, 1);
    const src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination); src.onended = () => { ctx.close(); }; src.start();
    return src;
}
