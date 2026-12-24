// WebGLEngine/world/townCrab.mjs -- 2026-12-24 -- THE CRAB ON AVATAR TOWN'S BEACH, WITHOUT A PICTURE: what its eyes see, the sixteen cells that say where danger comes from, and what it does then.
//
// Keith: "Can a crab brain also join avatar town?" It runs on whichever computer has town-brain.html open. Nobody has mapped a crab's brain, so there is no wiring to copy, as there was for the
// fly, the car and the fish. What there is, is a published MODEL of one part of it: brain/crabMlg1.mjs, the sixteen giant cells (MLG1) of the shore crab Neohelice that look all the way round it,
// each at its own piece of the horizon, and fire when something dark grows there (Luan and others, 2022). The first cell to raise an alarm says where the danger is, and the crab goes the other way.
//
// This file draws that model a picture to look at, thirty times a second: the whole horizon as the crab would have it from 0.3 m up, in greys. *** The picture is mine and simple: ***
// people, guests, houses, trees and the pier are plain dark shapes against sky, sand and sea; no waves, no shadows, no colours. The model is given what DARKENS and not what brightens
// (polarity "off"), because everything that moves here is darker than what is behind it, and so somebody walking away does not alarm it (the finding of Round 49, brain/STEALTH_SERIES_SUMMARY.md).
//
// *** WHAT ELSE IS MINE: everything but the alarm and its direction. *** It looks only while it stands still, as the model was made to
// (looking while it walks at 0.55 m/s gave a false alarm in 19 walks of 40, with nobody about), so it goes a step or two at a time and stops to look; running for a hole on the safe side, sideways; waiting
// there, peeping out, feeding, sidling about; and holding up its claws when there is nowhere to go. The real one is 3.5 cm across. Pure. Gate: tools/ship/townCrab-selfcheck.mjs.
"use strict";
import { createNetwork } from "../brain/crabMlg1.mjs";
import { pieces, heightAt } from "./avatarTown.mjs"; import { beachAt, keepOnSand, HOLES, SHORE_LINE, POSTS, EDGE, WADE } from "./townBeach.mjs"; import { PIER, onPier } from "./townPlaces.mjs"; import { kindOf, sizeOf } from "./townGuests.mjs";

export const VIEW = Object.freeze({ W: 180, H: 44, low: -20, high: 68, up: 0.3 }), CELLS = 16, FPS = 30;   // the strip its eyes see: 2 degrees a dot, from 20 degrees below the horizon to 68 above
export const GREY = Object.freeze({ sky: 215, sand: 172, sea: 130, house: 120, tree: 98, wood: 90, moving: 38 });
const D = 180 / Math.PI, turnTo = (v) => Math.atan2(Math.sin(v), Math.cos(v)), TALL = { a: 7.6, b: 13, c: 14, d: 8, g: 4.4, t: 4.6, T: 5.6 };   // metres, measured on the models
const STILL = Object.freeze([...pieces().filter((p) => TALL[p.tile]).map((p) => ({ x: p.x, z: p.z, wide: "tT".includes(p.tile) ? 2.8 : 4, y0: 0, y1: TALL[p.tile], grey: "tT".includes(p.tile) ? GREY.tree : GREY.house })),
    ...Array.from({ length: Math.floor((PIER.to - EDGE) / 2) }, (_, i) => ({ x: 0, z: EDGE + 1 + 2 * i, wide: 1.8, y0: 0.3, y1: 0.4, grey: GREY.wood })), ...POSTS.map((p) => ({ x: p.x, z: p.z, wide: 0.12, y0: -2, y1: 0.4, grey: GREY.wood }))]);

/** The whole horizon as it is from c = { x, z, head }: W x H greys, column 0 straight ahead and on round by its left. movers: { x, z, y, half, wide, person }. */
export function look(c, movers, out = new Float32Array(VIEW.W * VIEW.H)) {
    const { W, H, low, high } = VIEW, eye = beachAt(c.x, c.z) + VIEW.up, pe = (high - low) / H, pa = 360 / W, rise = (y, d) => Math.atan2(y - eye, d) * D, row = (e) => (high - e) / pe;
    for (let y = 0; y < H; y++) out.fill(GREY.sky, y * W, (y + 1) * W);
    const paint = (s) => {
        const dx = s.x - c.x, dz = s.z - c.z, d = Math.max(0.3, Math.hypot(dx, dz)), az = ((Math.atan2(dx, dz) - c.head) * D + 720) % 360, half = Math.atan(s.wide / d) * D, top = rise(s.y1, d), bot = rise(s.y0, d), from = Math.max(0, Math.floor(row(top) - 1)), to = Math.min(H - 1, Math.ceil(row(bot) + 1)); for (let i = Math.floor((az - half) / pa) - 1; i <= Math.ceil((az + half) / pa) + 1; i++) {
            const a = Math.abs((i + 0.5) * pa - az), x = ((i % W) + W) % W; for (let y = from; y <= to; y++) { const e = high - (y + 0.5) * pe, w = s.person && e > bot + 0.84 * (top - bot) ? 0.42 * half : half, k = Math.min(1, Math.max(0, (w - a) / pa + 0.5)) * Math.min(1, Math.max(0, (top - e) / pe + 0.5)) * Math.min(1, Math.max(0, (e - bot) / pe + 0.5)); if (k > 0) out[y * W + x] += k * (s.grey - out[y * W + x]); }
        }
    }, all = [...STILL, ...movers.map((m) => ({ x: m.x, z: m.z, wide: m.wide, y0: m.y, y1: m.y + 2 * m.half, person: m.person, grey: GREY.moving }))].map((s) => [s, (s.x - c.x) ** 2 + (s.z - c.z) ** 2]).sort((a, b) => b[1] - a[1]);
    for (const [s] of all) if (s.z < EDGE) paint(s);   // the town, up behind the bank
    for (let x = 0; x < W; x++) {   // the ground, in front of the town and behind whatever is on the beach: the bank to the north, the sea to the south
        const a = c.head + (x + 0.5) * pa / D, n = Math.cos(a), edge = n < -0.02 ? rise(0.4, (c.z - EDGE) / -n) : 0, water = n > 0.02 ? rise(-1.15, Math.max(0.3, (45.4 - c.z) / n)) : -90; for (let y = 0; y < H; y++) { const e = high - (y + 0.5) * pe, k = Math.min(1, Math.max(0, (Math.max(0, edge) - e) / pe + 0.5)); if (k > 0) { const i = y * W + x; out[i] += k * ((e > water && n > 0.02 ? GREY.sea : GREY.sand) - out[i]); } }
    }
    for (const [s] of all) if (s.z >= EDGE) paint(s); return out;
}
/** What moves, as its eyes take it: how high each stands, and how big. */
export const movers = (folk) => folk.filter((p) => !p.thing).map((p) => { const kind = kindOf(p), s = sizeOf(p); return { x: p.x, z: p.z, y: kind || (p.z > WADE && !onPier(p.x, p.z, 0)) ? p.y || 0 : heightAt(p.x, p.z), half: s.half, wide: s.wide, person: !kind }; });
/** Its eyes and the sixteen cells behind them. see() is one thirtieth of a second. */
export function createEyes(params = { polarity: "off" }) {
    const net = createNetwork({ W: VIEW.W, H: VIEW.H, params }), data = new Float32Array(VIEW.W * VIEW.H), frame = { w: VIEW.W, h: VIEW.H, data }; return { data, net, see(c, list) { look(c, list, data); return net.step(frame); }, rest() { net.reset(); } };
}

export const FIRES = 0.7;   // how hard a cell has to be driven to fire: the paper's
export const looks = (c) => c.state === "feed" || (c.state === "peep" && c.held > 0.5);   // it looks only while it stands still
export const SPEED = Object.freeze({ walk: 0.55, run: 3.4 }), DOWN = 0.55, PEEP = 0.2;   // metres a second; how deep its hole is, and how deep it sits in it to look out
export const newCrab = (at = {}) => ({ x: HOLES[1].x + 1.5, z: HOLES[1].z, head: Math.PI, deep: 0, v: 0, state: "feed", held: 0, left: 3, to: null, hole: null, from: null, runs: 0, peeps: 0, dares: 0, owed: 0, was: new Map(), cells: { M: new Array(CELLS).fill(0.5), spike: new Array(CELLS).fill(0) }, won: null, eyes: createEyes(), ...at });
/** Where a new one is found: beside one of the two holes nearest the pier. */
export function somewhere(rand) { const h = HOLES[rand() < 0.5 ? 1 : 2]; return { ...keepOnSand(h.x + (rand() < 0.5 ? -1 : 1) * (1 + 1.5 * rand()), h.z + rand() - 0.5), head: turnTo(2 * Math.PI * rand()) }; }
/** Where to run from danger at `bearing` (radians on the map): a hole on the safe side if there is one near enough, or a way along the sand. */
export function refuge(c, bearing) {
    const away = bearing + Math.PI, off = (x, z) => Math.abs(turnTo(Math.atan2(x - c.x, z - c.z) - away)), holes = HOLES.map((h, i) => ({ ...h, i, d: Math.hypot(h.x - c.x, h.z - c.z), a: off(h.x, h.z) })).filter((h) => h.d < 1.2 || (h.d < 15 && h.a < 1.75)).sort((a, b) => a.d / 12 + (a.d < 1.2 ? 0 : a.a) - b.d / 12 - (b.d < 1.2 ? 0 : b.a));
    if (holes.length) return { x: holes[0].x, z: holes[0].z, hole: holes[0].i }; const ways = [-1, 1].map((s) => ({ s, a: Math.abs(turnTo((s < 0 ? -Math.PI / 2 : Math.PI / 2) - away)), room: s < 0 ? c.x - SHORE_LINE.x0 : SHORE_LINE.x1 - c.x })).filter((w) => w.room > 1.5 && w.a < 1.9).sort((a, b) => a.a - b.a)[0];
    return ways ? { ...keepOnSand(c.x + ways.s * Math.min(5, ways.room), c.z), hole: null } : null;
}
/** One stretch of its life. folk: { n, x, z, y, doing }. Answers "ran", "hid", "peeped" or "dared" when it does. */
export function live(c, folk, dt, rand = Math.random) {
    const list = movers(folk).map((m, i) => ({ ...m, n: folk.filter((p) => !p.thing)[i].n })); c.owed += Math.min(0.5, dt); const n = Math.floor(c.owed * FPS + 1e-6); let did = ""; c.owed -= n / FPS;
    for (let i = 1; i <= n; i++) { const k = i / n, now = list.map((m) => { const w = c.was.get(m.n); return w ? { ...m, x: w.x + (m.x - w.x) * k, z: w.z + (m.z - w.z) * k, y: w.y + (m.y - w.y) * k } : m; }); did = moment(c, now, 1 / FPS, rand) || did; }
    if (n) c.was = new Map(list.map((m) => [m.n, m])); return did;
}
const settle = (c) => { c.eyes.rest(); c.cells = { M: new Array(CELLS).fill(0.5), spike: new Array(CELLS).fill(0) }; };
function moment(c, list, dt, rand) {
    const be = (s, left) => { c.state = s; c.held = 0; c.left = left; if (s === "feed" || s === "peep") settle(c); }; let did = ""; c.held += dt; c.left -= dt; let go = 0;
    if (looks(c)) {
        const r = c.eyes.see(c, list); c.cells = { M: r.M, spike: r.spike }; if (r.lsl !== null) {
            c.won = r.lsl; c.from = turnTo(c.head + r.lsl * 2 * Math.PI / CELLS); if (c.state === "peep") { be("hide", 4 + 3 * rand()); did = "hid"; }
            else { const to = refuge(c, c.from); c.runs++; did = "ran"; if (to) { c.to = to; be("run", 6); } else { c.dares++; did = "dared"; be("dare", 2.6); c.want = c.from; } }
        } else if (c.left < 0) { if (c.state === "peep") { c.won = null; be("feed", 3 + 3 * rand()); } else { const h = HOLES.reduce((a, b) => (Math.hypot(b.x - c.x, b.z - c.z) < Math.hypot(a.x - c.x, a.z - c.z) ? b : a)), far = Math.hypot(h.x - c.x, h.z - c.z), s = far > 4 ? Math.sign(h.x - c.x) : rand() < 0.5 ? -1 : 1, d = 0.3 + 0.45 * rand(); c.to = { ...keepOnSand(c.x + s * d, c.z + (rand() - 0.5) * 0.7), hole: null }; c.won = null; be("walk", 2.5); } }
    } else if (c.state === "walk" || c.state === "run") {
        const dx = c.to.x - c.x, dz = c.to.z - c.z, d = Math.hypot(dx, dz), way = Math.atan2(dx, dz), fast = SPEED[c.state]; go = d; if (d < 0.08 || c.left < 0) { if (c.to.hole !== null && d < 0.3) { c.hole = c.to.hole; be("hide", 5 + 3 * rand()); did = "hid"; } else be("feed", c.state === "run" ? 2 + 2 * rand() : 2.5 + 4 * rand()); }
        else { c.v += (Math.min(fast, 0.2 + 6 * d) - c.v) * (1 - Math.exp(-(c.state === "run" ? 14 : 6) * dt)); const s = Math.min(d, c.v * dt), at = keepOnSand(c.x + dx / d * s, c.z + dz / d * s); c.x = at.x; c.z = at.z; const l = way - Math.PI / 2, r = way + Math.PI / 2; c.want = Math.abs(turnTo(l - c.head)) < Math.abs(turnTo(r - c.head)) ? l : r; }   // *** sideways: whichever flank is nearer the way it goes, leads ***
    } else if (c.state === "hide" && c.left < 0) { c.peeps++; did = "peeped"; be("peep", 2.8); } else if (c.state === "dare" && c.left < 0) be("feed", 2);
    if (!go) c.v = 0; if (c.want !== undefined && c.state !== "feed" && c.state !== "peep") { const e = turnTo(c.want - c.head), most = (c.state === "walk" ? 2.5 : 9) * dt; c.head = turnTo(c.head + Math.max(-most, Math.min(most, e))); }
    const want = c.state === "hide" ? DOWN : c.state === "peep" ? PEEP : 0; c.deep += Math.max(-0.9 * dt, Math.min(2.2 * dt, want - c.deep)); return did;
}
/** What the bridge is told about it. */
export const tells = (c, name) => ({ name, x: c.x, z: c.z, y: beachAt(c.x, c.z) - c.deep, head: c.head, doing: "crab/" + c.state });
