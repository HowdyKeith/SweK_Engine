// WebGLEngine/ui/townBrains.mjs -- 2026-12-24 -- THE BRAINS town-brain.html CAN RUN: for each, what it is, what is really its own, and how it looks while it thinks.
//
// make(rand) -> a guest: { live(folk, dt) -> what it did, or ""; visit() -> sends it to the physics lab's yard, if it would go; tells(name) -> what the bridge is told; words() -> the same for a reader; count: { word: n } for the page's data; draw(g, W, H);
// shape(W) -> the height the drawing wants }. The thinking is world/townFly.mjs's and brain/townDriver.mjs's; nothing here decides anything. Gates: townBrain-selfcheck.mjs, townCar-selfcheck.mjs.
"use strict";
import * as Fly from "../world/townFly.mjs"; import { YARD } from "../world/labYard.mjs";

const GOLD = "#ffd479", BLUE = "#8cc8ff", CORAL = "#ff9d8a", MUTED = "#8fa3bd", INK = "#eaf1fb", getJson = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u + " answered " + r.status); return r.json(); };
const letters = (g, size) => { g.font = size + "px system-ui, sans-serif"; g.textBaseline = "middle"; };

const FLY_WORDS = { rest: "Sitting still.", groom: "Washing its face.", walk: "Having a walk.", feed: "Eating.", freeze: "It has seen something coming, and holds still.", sing: "Singing. It has got used to somebody.", takeoff: "Jumping!", flight: "Flying off." };
const times = (n) => n + (n === 1 ? " time" : " times");
function makeFly(rand) {
    const fly = Fly.newFly({ x: 3 + 2 * rand(), z: 9 + 3 * rand() }), trace = []; return {
        fly, live(folk, dt) { const did = Fly.live(fly, folk, dt, rand); trace.push([fly.eyes.left.v, fly.eyes.right.v]); if (trace.length > 300) trace.shift(); return did; }, tells: (name) => Fly.tells(fly, name), where: () => fly, get state() { return fly.state; }, count: () => ({ jumps: fly.jumps }), visit: () => Fly.visit(fly, YARD, rand),
        words: () => (fly.to && fly.looks ? "Flying over to see what the physics lab is doing." : FLY_WORDS[fly.state] || "") + (fly.jumps ? ` Jumped ${times(fly.jumps)} so far.` : ""), shape: (W) => Math.max(210, 0.58 * W),
        draw(g, W, H) {
            const Y = (v) => H * 0.86 - v * H * 0.36, X = (i) => W - (trace.length - i) * W / 300; letters(g, 14); g.strokeStyle = g.fillStyle = CORAL; g.lineWidth = 1.5; g.setLineDash([7, 5]); g.beginPath(); g.moveTo(0, Y(Fly.JUMPS)); g.lineTo(W, Y(Fly.JUMPS)); g.stroke(); g.fillText("it jumps", 6, Y(Fly.JUMPS) - 11);
            [[GOLD, "left eye"], [BLUE, "right eye"]].forEach(([col, word], e) => { g.strokeStyle = g.fillStyle = col; g.lineWidth = 2; g.setLineDash(e ? [5, 3] : []); g.beginPath(); trace.forEach((v, i) => g[i ? "lineTo" : "moveTo"](X(i), Math.max(3, Math.min(H - 3, Y(v[e]))))); g.stroke(); g.fillText(word, 6 + e * 76, H - 11); }); g.setLineDash([]);
        },
    };
}

const CAR_WORDS = { drive: "Driving round the town.", slow: "Slowing down: somebody is near the road.", wait: "Waiting for somebody to get out of the way.", honk: "Sounding its horn.", round: "Going round somebody who will not move." }, SENSES = ["always on", "speed", "off its line", "crooked", "aim 10 m on", "bend in 7 m", "bend in 15 m", "bend in 25 m", "off the road"];
async function makeCar(rand) {
    const [Driver, { box3d }, { worldFromModule }, Topo, W8] = await Promise.all([import("../brain/townDriver.mjs"), import("../physics/box3d/box3dLoader.js"), import("../render/slugTicker.mjs"), import("../brain/epgTopology.mjs"), getJson("/brain/townDriverWeights.json")]), ready = await box3d.init(); if (!ready.ready) throw new Error("its physics did not start: " + ready.reason);
    const weights = Float32Array.from(W8.weights), car = Driver.createTownCar({ world: worldFromModule(box3d._mod, [0, -9.81, 0]), weights, rand }), count = { rounds: 0, waits: 0, honks: 0 }; let was = "", home = null, last = 0;
    // each unit stands where its neuron ends in the strip of brain called the bridge: the left half's eight places on the left, the right half's on the right
    const place = Topo.NEURON_INSTANCES.map((n) => { const [, side, k] = /_([LR])(\d)$/.exec(n); return { side, k: +k }; }), spots = place.map((p, i) => { const mates = place.map((q, j) => [q, j]).filter(([q]) => q.side === p.side && q.k === p.k), m = mates.findIndex(([, j]) => j === i), a = (p.k - 0.5 + ((m + 0.5) / mates.length - 0.5) * 0.8) / 8 * Math.PI; return p.side === "L" ? -a : a; });
    const strong = weights.slice(Driver.SYNAPSES, Driver.SYNAPSES + Topo.EDGES.length); return {
        car, live(all, dt) { const folk = all.filter((p) => !p.thing), did = car.step(dt, folk), p = car.pose, on = car.lap; if (home === null) home = on; last = on; if (did === "honked") count.honks++; if (car.state === "wait" && was !== "wait" && was !== "honk") count.waits++; was = car.state; count.rounds = Math.floor(Math.max(0, last - home)); void p; return did; },
        tells: (name) => car.tells(name), where: () => { const t = car.tells(""); return { x: t.x, z: t.z, head: t.head }; }, get state() { return car.state; }, count: () => ({ ...count }), line: () => Driver.townRoute(),
        words: () => (CAR_WORDS[car.state] || "") + (count.rounds ? ` Been round ${times(count.rounds)}.` : "") + (count.waits ? ` Stopped for somebody ${times(count.waits)}.` : ""), shape: (W) => (W < 430 ? W + 250 : 0.62 * W),
        draw(g, W, H) {
            const m = car.mind(); if (!m) return; const narrow = W < 430, R = narrow ? W * 0.36 : Math.min(H * 0.37, W * 0.23), cx = narrow ? W / 2 : W * 0.53, cy = narrow ? R + 24 : H * 0.5, at = (i, r = R) => [cx + r * Math.sin(spots[i]), cy - r * Math.cos(spots[i])], small = Math.max(12, Math.min(14, W / 42));
            Topo.EDGES.forEach(([to, from], e) => { const v = m.units[from] * strong[e]; if (Math.abs(v) < 0.02) return; const [a, b] = at(from), [c, d] = at(to); g.globalAlpha = Math.min(0.85, Math.abs(v) * 1.6); g.strokeStyle = v > 0 ? GOLD : BLUE; g.lineWidth = 1.2; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(cx, cy, c, d); g.stroke(); }); g.globalAlpha = 1;
            for (let i = 0; i < spots.length; i++) { const [x, y] = at(i), v = Math.min(1, m.units[i]); g.fillStyle = "#24364f"; g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill(); g.globalAlpha = v; g.fillStyle = GOLD; g.beginPath(); g.arc(x, y, 3 + 3.5 * v, 0, 7); g.fill(); g.globalAlpha = 1; } letters(g, small);
            const row = narrow ? 24 : (H - 14) / SENSES.length, x0 = narrow ? 14 : 8, y0 = narrow ? 2 * R + 50 : 7, wide = narrow ? W * 0.5 : W * 0.27, bar = narrow ? 104 : Math.max(84, small * 6.6); SENSES.forEach((word, i) => { const y = y0 + row * (i + 0.5), v = Math.max(-1, Math.min(1, m.sees[i])), mid = x0 + bar + (wide - bar) / 2, half = (wide - bar) / 2; g.fillStyle = MUTED; g.fillText(word, x0, y); g.fillStyle = "#24364f"; g.fillRect(mid - half, y - 4, 2 * half, 8); g.fillStyle = v < 0 ? BLUE : GOLD; g.fillRect(mid, y - 4, v * half, 8); });
            const wx = narrow ? W * 0.79 : W * 0.88, wy = narrow ? y0 + 62 : H * 0.27, r = narrow ? 34 : Math.min(W * 0.085, 40), held = /wait|honk|slow|round/.test(car.state); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(wx, wy, r, 0, 7); g.stroke(); g.lineWidth = 3; g.save(); g.translate(wx, wy); g.rotate(-1.9 * m.steer); for (const a of [0, 2.1, -2.1]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(r * Math.sin(a), -r * Math.cos(a)); g.stroke(); } g.restore();
            const py = wy + r + 30, pw = 2 * r; g.fillStyle = MUTED; g.textAlign = "center"; g.fillText(m.pedal < 0 ? "brake" : "go", wx, py); g.fillStyle = "#24364f"; g.fillRect(wx - r, py + 13, pw, 9); g.fillStyle = m.pedal < 0 ? CORAL : "#8fe0a8"; g.fillRect(wx - r, py + 13, pw * Math.min(1, Math.abs(m.pedal)), 9); if (held) { g.fillStyle = CORAL; g.fillText("a rule holds", wx, py + 44); g.fillText("the pedal", wx, py + 44 + small + 4); } g.textAlign = "left";
        },
    };
}

export const BRAINS = Object.freeze({
    fly: Object.freeze({ label: "A fly", name: "Fly", make: async (rand) => makeFly(rand), alt: "How strongly each Giant Fiber is driven", caption: "Its two Giant Fibers, the neurons that make a fly jump, one for each eye. When either passes the dashed line, it jumps. Something that grows slowly it gets used to.",
        truth: "How strongly each neuron is driven comes from a published measurement in real flies (Ache and others, 2019). Getting used to things, the height of the dashed line, and all it does between frights are rules written for this town." }),
    car: Object.freeze({ label: "A car", name: "Car", make: makeCar, alt: "What the car senses, its 46 units, and what they do with the wheel and the pedal", caption: "What it senses, on the left; its 46 units, in the ring; and the wheel and pedal they work. Gold pushes, blue holds back.",
        truth: "The units are wired like the 46 compass neurons of a real fruit fly, with the same 842 connections. How strong each connection is, it learned by practising on other streets; no fly ever drove a car. Stopping for people, the horn and going round somebody are rules written for this town, and they win over the brain." }),
});
export const whoIn = (search) => { const w = new URLSearchParams(search).get("who") || ""; return Object.hasOwn(BRAINS, w) ? w : ""; };
