// WebGLEngine/brain/flySuitor.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySuitor-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 34.
//
// A SECOND FLY IN THE RAIN GARDEN, and a first one that follows her by what his own lenses see.
//   * SHE (herParts, createHer): four pieces of dark wood at the garden fly's size and height, walking the wandering path of the chase (brain/flyDayChase.mjs). A path, not a circuit.
//   * HIS EYE FOR HER (createSpotter): the darkest place near level, against what the lenses beside it would lead one to expect there. Ours, a plain rule and not a circuit of the fly.
//   * HE (createSuitor): that bearing goes, unchanged, through the chase's circuit, 275 LC10a cells on to AOTU019, AOTU025 and DNa02 with the connectome's weights. A guest of the garden's loop (brain/flyRainLife.mjs's setGuest).
// Units: cm, ticks of 10 ms, radians counterclockwise from above; x ahead of the fly as it first stands, y to its left. Pure: no node import, no DOM, no Math.random.
"use strict";
import * as C from "./flyDayChase.mjs";
import * as F from "./flyEyeView.mjs";
import * as V from "./flyEngineView.mjs";
import { stream } from "./rl/odorEnv.mjs";

const DEG = Math.PI / 180, { wrap } = C;
/** Section 34.1's fixed choices. */
export const SUIT = Object.freeze({
    from: -15, to: 20, spot: 6, ring: Object.freeze([14, 24]), level: 5, few: 6, line: 0.2, keep: 25, middle: 12, dim: 0.02, add: 0.05,   // degrees: the lenses used, how far up; a place's width; where its surround lies, and how much higher or lower that may be; lenses it needs at least; how much darker she must be; how far he looks from where she was; what her bearing is the middle of; the surround's least light, and what is added to it
    enough: 8, near: 2.5, apart: 1.2, step: 0.03, late: 3, search: 0.5,                 // what he sees of her, in sum, at which he stands, and the distance (cm) at which a told one does; cm between two flies' middles; cm a tick; ticks; the share of his fastest turn with which he looks for her
    begins: 6, leap: 30, far: 5, high: 2, still: 50,                                    // cm; the page's leap: ticks, cm, cm, and ticks he then stands
});
export const ARMS = Object.freeze(["SEES", "TOLD", "BLIND"]);

/** She, as parts of the garden's own list (world/swayTree.mjs's PART words each, in wood): abdomen, thorax and head, at [x, y, z] in the garden and facing th. The garden's wood has no ends: one is seen through from in front and behind, so a fourth piece stands upright in the abdomen. */
export function herParts([x, y, z], th) {
    const f = [Math.cos(th), 0, -Math.sin(th)], out = []; for (const [on, up, half, wide] of [[-0.3, -0.1, 0.33, 0.27], [0.16, 0, 0.2, 0.22], [0.43, 0, 0.1, 0.16]]) out.push(x + on * f[0], y + up, z + on * f[2], half, ...f, wide, 0, 0, 0, 0, 3, 1, 0, 0);
    out.push(x - 0.3 * f[0], y - 0.1, z - 0.3 * f[2], 0.26, 0, 1, 0, 0.26, 0, 0, 0, 0, 3, 1, 0, 0); return Float32Array.from(out);
}
/** She for a person's picture only, where planks would look odd: round parts over the wood, as the garden's fly has them (brain/flyRainLife.mjs's flyBodies). The fly never sees these. */
export function herBodies([x, y, z], th) {
    const c = Math.cos(th), s = Math.sin(th), at = (f, l, u, r, colour, shine) => ({ c: [x + f * c - l * s, y + u, z - f * s - l * c], r, colour, shine }); return [at(-0.3, 0, -0.1, 0.48, [0.3, 0.2, 0.09], 0.25), at(0.16, 0, 0, 0.31, [0.2, 0.13, 0.07], 0.2), at(0.43, 0, 0, 0.2, [0.2, 0.13, 0.07], 0.15), at(0.47, 0.15, 0.04, 0.11, [0.45, 0.04, 0.03], 0.4), at(0.47, -0.15, 0.04, 0.11, [0.45, 0.04, 0.03], 0.4)];
}
/** Her walk: createHer(seed) -> { S: { x, y, th }, step(him) }: she begins SUIT.begins off in any direction, towards the middle give or take 45 degrees, and walks as the chase's passer does; a step that would bring her within SUIT.apart of him ({ x, y }) is not taken. */
export function createHer(seed, q = SUIT, D = C.DAY_CHASE) {
    const r = stream(seed * 7919 + 3), a = 2 * Math.PI * r(), d = (2 * r() - 1) * D.passerSpread, S = { x: q.begins * Math.cos(a), y: q.begins * Math.sin(a), th: a + Math.PI + d };
    return { S, step(him) { S.th += D.meander * (2 * r() - 1); walk(S, D.passerStepCm, him, q); } };
}
/** One step ahead, unless it would bring the two within SUIT.apart, or nearer if they are. */
function walk(S, by, other, q) { const x = S.x + by * Math.cos(S.th), y = S.y + by * Math.sin(S.th); if (other) { const d = Math.hypot(x - other.x, y - other.y); if (d < q.apart && d < Math.hypot(S.x - other.x, S.y - other.y)) return; } S.x = x; S.y = y; }

/** The weights that foretell a place's mean light from its surround's lenses, by a straight line in height (least squares). at, ring: heights in degrees. */
export function lineWeights(at, ring) {
    const n = ring.length, mid = ring.reduce((a, b) => a + b, 0) / n, all = ring.reduce((a, b) => a + (b - mid) ** 2, 0), up = at.reduce((a, b) => a + b, 0) / at.length - mid; return ring.map((h) => 1 / n + (all > 1e-9 ? (up * (h - mid)) / all : 0));
}
/** His eye for her: createSpotter(eye) -> { see(values) -> null or { az (radians, to his left), dark (how much darker the place is), sum (all he sees of her) }, fresh(), lenses }. eye: both eyes' lenses as one (brain/flyBothEyes.mjs's bothEyes). */
export function createSpotter(eye, q = SUIT) {
    const use = []; for (let c = 0; c < eye.n; c++) { const d = eye.dirs.subarray(3 * c, 3 * c + 3), a = F.azelOf(d); if (a.el > q.from && a.el < q.to) use.push({ c, az: -a.az * DEG, el: a.el, d }); }
    const n = use.length, cos = (i, j) => use[i].d[0] * use[j].d[0] + use[i].d[1] * use[j].d[1] + use[i].d[2] * use[j].d[2], deg = (i, j) => Math.acos(Math.min(1, cos(i, j))) / DEG, all = Array.from({ length: n }, (_, i) => i);
    const places = all.map((i) => { const own = all.filter((j) => deg(i, j) < q.spot), ring = all.filter((j) => { const a = deg(i, j); return a >= q.ring[0] && a < q.ring[1] && Math.abs(use[j].el - use[i].el) < q.level; }); return { own, ring, w: ring.length < q.few ? null : lineWeights(own.map((j) => use[j].el), ring.map((j) => use[j].el)), about: all.filter((j) => deg(i, j) < q.middle) }; }), dark = new Float64Array(n); let last = null;
    return {
        lenses: n, fresh() { last = null; },
        see(v) {
            let best = 0, at = -1; for (let i = 0; i < n; i++) { const { own, ring, w } = places[i]; dark[i] = 0; if (!w) continue; let a = 0, s = 0; for (const j of own) a += v[use[j].c]; for (let k = 0; k < ring.length; k++) s += w[k] * v[use[ring[k]].c]; dark[i] = Math.max(0, (s - a / own.length) / (Math.max(s, q.dim) + q.add)); const off = last === null ? 0 : wrap(use[i].az - last) / (q.keep * DEG), g = dark[i] * (0.5 + 0.5 * Math.exp(-off * off / 2)); if (g > best) { best = g; at = i; } }
            if (at < 0 || dark[at] < q.line) { last = null; return null; } let x = 0, y = 0, sum = 0; for (const j of places[at].about) { x += dark[j] * Math.cos(use[j].az); y += dark[j] * Math.sin(use[j].az); sum += dark[j]; } last = Math.atan2(y, x); return { az: last, dark: dark[at], sum };
        },
    };
}

/**
 * He, a guest of the garden: createSuitor({ eye, home, seed, arm, her, show, leaps }) -> { S, her, step }. home: the pose he first has (brain/flyEngineView.mjs's makePose). arm: SEES (by his lenses), TOLD (her true bearing) or BLIND (walks straight on). her: false for nobody else there. show(parts): where her
 * parts go in every tick, before it is drawn (null with nobody). leaps: he leaps away when his Giant Fiber fires (the page's); else it is only counted. S: k, x, y, th, up, e (her true bearing, radians to his left, or null), r (cm), seen (what he sees of her now, or null), stands, alarms (ticks in which it fired), leap.
 */
export function createSuitor({ eye, home, seed, arm = "SEES", her = true, show = null, leaps = false, q = SUIT }) {
    if (!ARMS.includes(arm)) throw new Error(`createSuitor: ${arm} -- ${ARMS.join(", ")}`); if (!Number.isInteger(seed)) throw new Error(`createSuitor: seed ${seed} -- a whole number`); if (arm === "TOLD" && !her) throw new Error("createSuitor: TOLD, and nobody there");
    const spot = arm === "SEES" ? createSpotter(eye, q) : null, W = C.wiringOf("fly:medial"), she = her ? createHer(seed, q) : null, S = { k: 0, x: 0, y: 0, th: 0, up: 0, e: null, r: null, seen: null, stands: false, alarms: 0, leap: 0 }, past = []; let way = 0;
    // what the eye saw is a tick old when it is handed over, so one tick less is waited for it
    const wait = arm === "SEES" ? q.late - 1 : q.late, at = (o, up) => [home.eye[0] + o.x, home.eye[1] + up, home.eye[2] - o.y];
    return {
        S, her: she && she.S, bodies: () => (she ? herBodies(at(she.S, 0), she.S.th) : []),
        step({ values = null, alarm = null }) {
            if (she) { const dx = she.S.x - S.x, dy = she.S.y - S.y; S.r = Math.hypot(dx, dy); S.e = wrap(Math.atan2(dy, dx) - S.th); } if (alarm) S.alarms++;
            S.seen = spot ? (values ? spot.see(values) : null) : arm === "TOLD" ? { az: S.e, dark: 1, sum: S.r < q.near ? q.enough : 0 } : null; past.push(S.seen); const p = past.length > wait ? past.shift() : null; let turned = 0;
            if (leaps && alarm && !S.leap) { S.leap = q.leap + q.still; way = S.th + (alarm === "right" ? 90 : alarm === "left" ? -90 : 180) * DEG; if (spot) spot.fresh(); }
            if (S.leap) { S.leap--; const i = q.leap + q.still - S.leap; if (i <= q.leap) { S.x += (q.far / q.leap) * Math.cos(way); S.y += (q.far / q.leap) * Math.sin(way); S.up = q.high * Math.sin((Math.PI * i) / q.leap); } else S.up = 0; S.stands = true; if (!S.leap) past.length = 0; }
            else { turned = C.DAY_CHASE.turnPerTick * (p ? Math.tanh(C.DAY_CHASE.gain * W.S(p.az)) : arm === "BLIND" ? 0 : q.search); S.th += turned; S.stands = !!p && p.sum >= q.enough; if (!S.stands) walk(S, q.step, she && she.S, q); }
            if (she) she.step(S); S.k++; if (show) show(she ? herParts(at(she.S, 0), she.S.th) : null);
            return { P: V.makePose({ eye: at(S, S.up), forward: [Math.cos(S.th), 0, -Math.sin(S.th)] }), turned };
        },
    };
}
/** What he is doing, in plain words. */
export const saysHe = (S) => (S.leap > SUIT.still ? "leaping away" : S.leap ? "standing still after its fright" : S.seen ? (S.stands ? "standing close to the other fly" : "following the other fly") : "looking for the other fly");
