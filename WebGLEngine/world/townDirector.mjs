// WebGLEngine/world/townDirector.mjs -- 2026-12-25 -- WHO DIRECTS TOWN TV: which camera is on, where it stands, what it looks at, and when the next one takes over.
//
// Keith's fourth round: "A town TV channel. The camera picks its own shots, such as Ada and Bo talking, the fly jumping or the lab running, and sends a nonstop show to your TV." Nobody holds this camera. Many
// times a second it is told who and what is in the town (step), and it answers with one place, one point to look at and one lens. No picture, no clock and no Math.random in here.
//
// WHAT IT GOES BY is what people who cut films go by, written as rules:
//   to be seen       a camera stands in nothing, and nothing stands before what it shows (world/townSight.mjs). When something comes between for half a second, another camera takes over.
//   to have time     a shot lasts four and a half seconds at least and thirteen or so at most. Only something that happens now cuts it short: the fly jumps, a horn, the crab runs.
//   no jump cuts     two shots of the same thing one after the other are thirty degrees apart, or one shows half as much again as the other.
//   one side         while two people talk every camera stays on the same side of them, so that the one who looked to the right goes on looking to the right.
//   who speaks       is shown, over the other one's shoulder or alone, and now and then the one who listens. What they talk about is shown while they talk about it.
//   turn by turn     what has not been seen for long is worth more, what was just seen is worth little, and every minute and a half there is a look at the whole town.
// What makes something happen to be shown is ui/townShow.mjs. Gate: tools/ship/townTv-selfcheck.mjs, which watches 24 minutes of it.
"use strict";
import { clear, room, floorAt } from "./townSight.mjs"; import { YARD } from "./labYard.mjs"; import { SCREEN } from "./townScreen.mjs"; import { WATER, DECK } from "./townPond.mjs";

export const WIDE = 16 / 9, SOON = 2.4, LEAST = 4.5, MOST = 13, LOST = 0.5, ROUND = 90;   // seconds: how old a shot must be before something that happens may end it; the shortest and the longest without that; how long its subject may be hidden; and how long without a look at the town
const RAD = Math.PI / 180, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), near = (a) => Math.atan2(Math.sin(a), Math.cos(a)), soft = (k) => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); }, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** How far off a lens of `fov` degrees shows `high` metres from the top of the picture to the bottom; and what it shows from there. */
export const farFor = (high, fov) => high / 2 / Math.tan(fov * RAD / 2), highAt = (far, fov) => 2 * far * Math.tan(fov * RAD / 2);

/** How much each kind is worth, and what makes it more. */
const WORTH = { talk: 6, fly: 1.3, car: 1.1, fish: 0.9, crab: 0.9, lab: 1.1, screen: 1.1, person: 0.75, sky: 0.25, town: 0.5 };
const STATE = { fly: { rest: 0.6, takeoff: 2.6, flight: 2.2, sing: 1.7 }, car: { honk: 2, wait: 1.3 }, fish: { look: 1.7, dart: 2, hide: 0.15 }, crab: { run: 2, dare: 1.6, peep: 1.2, hide: 0 } };
/** What happens, and how much it is worth to be there: 3 breaks into a conversation. */
export const EVENTS = Object.freeze({ jump: 3, meet: 3, honk: 2, dart: 2, run: 2, ball: 1, bolt: 1 });

// ---- where cameras can stand. Each gives a shot: at(t, A) and look(t, q, A), t being its age, q what it shows as it is now, and A where that was, following it as slowly as `lag` says (0: a camera on its legs)
const turned = (A, h, x, y, z) => [A.x + Math.sin(h) * z + Math.cos(h) * x, A.y + y, A.z + Math.cos(h) * z - Math.sin(h) * x];   // x to its left, y up, z before it
/** Round something: `a` from the way it faces, `spin` radians a second about it, `push` the part of the way it comes nearer in ten seconds. */
const round = (name, { a, up, far, fov, y, spin = 0, push = 0, rise = 0, lag = 1.2, most = MOST, turns = false }) => ({ name, fov, lag, most, turns, high: highAt(far, fov), at: (t, A) => { const h = (turns ? A.head : A.head0) + a + spin * t, d = far * (1 - push * Math.min(1, t / 10)); return [A.x + Math.sin(h) * d, A.y + up + rise * Math.min(1, t / 10), A.z + Math.cos(h) * d]; }, look: (t, q) => [q.x, q.y + y, q.z] });
const PLANS = {
    person: (s, r) => { const S = (r() < 0.5 ? -1 : 1), T = s.tall, walks = s.speed > 0.4; return walks ? [
        () => ({ name: "comes", fov: 32, lag: 0, most: 9, high: 3.4, at: (t, A) => turned(A, A.head0, S * (1.5 + 0.8 * r.half), 1.15, 6.2), look: (t, q) => [q.x, q.y + 0.6 * T, q.z], over: (q, p) => Math.hypot(q.x - p[0], q.z - p[2]) < 2 }),
        () => ({ name: "beside", fov: 34, lag: 0.35, most: 10, turns: true, high: 2.3, at: (t, A) => turned(A, A.head, S * 3.4, 1.25, 0.9 + 0.05 * t), look: (t, q) => [q.x + 0.3 * Math.sin(q.head), q.y + 0.62 * T, q.z + 0.3 * Math.cos(q.head)] }),
        () => ({ name: "behind", fov: 40, lag: 0.5, most: 8, turns: true, high: 2.6, at: (t, A) => turned(A, A.head, S * 0.9, 1.9, -3.6), look: (t, q) => [q.x + 1.5 * Math.sin(q.head), q.y + 0.75 * T, q.z + 1.5 * Math.cos(q.head)] }),
    ] : [
        () => round("figure", { a: S * (0.35 + 0.6 * r()), up: 1.2, far: farFor(2.5, 34), fov: 34, y: 0.56 * T, spin: S * 0.02, push: 0.1 }),
        () => round("portrait", { a: S * (0.2 + 0.5 * r()), up: 0.92 * T, far: farFor(1.05, 26), fov: 26, y: 0.86 * T, push: 0.12 }),
        () => round("far", { a: S * (0.4 + 1.2 * r()), up: 2.4, far: farFor(5.6, 34), fov: 34, y: 0.7 * T, spin: S * 0.02 }),
    ]; },
    fly: (s, r) => { const S = r() < 0.5 ? -1 : 1; return s.to ? [   // it is in the air: from beside the place it makes for
        () => ({ name: "landing", fov: 40, lag: 0, most: 7, high: 2.6, at: (t, A) => { const h = Math.atan2(A.x - s.to.x, A.z - s.to.z) + S * 0.7; return [s.to.x + Math.sin(h) * 3.6, floorAt(s.to.x, s.to.z) + 0.9, s.to.z + Math.cos(h) * 3.6]; }, look: (t, q) => [q.x, q.y + 0.35, q.z] }),
        () => ({ name: "from below", fov: 46, lag: 0, most: 5, high: 3.4, at: (t, A) => turned(A, A.head0 + S * 0.9, 0, 0.5, 4), look: (t, q) => [q.x, q.y + 0.35, q.z] }),
    ] : [
        () => round("low", { a: S * (0.4 + 0.7 * r()), up: 0.38, far: farFor(1.5, 32), fov: 32, y: 0.32, spin: S * 0.07 }),
        () => round("eye to eye", { a: S * (0.1 + 0.3 * r()), up: 0.46, far: farFor(0.8, 28), fov: 28, y: 0.36, push: 0.1 }),
        () => round("from above", { a: S * (0.5 + 1.2 * r()), up: 2.1, far: 2.7, fov: 34, y: 0.3, spin: -S * 0.05 }),
        () => round("far", { a: S * (0.4 + r()), up: 1.5, far: farFor(3.6, 32), fov: 32, y: 0.6, spin: S * 0.03 }),
    ]; },
    car: (s, r) => { const S = r() < 0.6 ? -1 : 1; return s.speed > 1 ? [   // it drives on the right hand side: -x is its kerb
        () => ({ name: "from the kerb", fov: 38, lag: 0, most: 9, high: 6, at: (t, A) => turned(A, A.head0, S < 0 ? -3 : 5.9, S < 0 ? 0.95 : 1.2, 12), look: (t, q) => [q.x, q.y + 0.75, q.z], over: (q, p, t) => t > 3 && Math.hypot(q.x - p[0], q.z - p[2]) > 17 }),
        () => ({ name: "after it", fov: 44, lag: 0.32, most: 11, turns: true, high: 5.4, at: (t, A) => turned(A, A.head, 0.5 * S, 2.35, -6.6), look: (t, q) => [q.x + 3 * Math.sin(q.head), q.y + 0.8, q.z + 3 * Math.cos(q.head)] }),
        () => ({ name: "beside it", fov: 40, lag: 0.25, most: 9, turns: true, high: 3.9, at: (t, A) => turned(A, A.head, 5.2, 1.15, 1.6 - 0.2 * t), look: (t, q) => [q.x + 0.6 * Math.sin(q.head), q.y + 0.75, q.z + 0.6 * Math.cos(q.head)] }),
        () => ({ name: "from a roof", fov: 30, lag: 0, most: 11, high: 7, at: (t, A) => turned(A, A.head0, S * 2.5, 9.2, 15), look: (t, q) => [q.x, q.y + 0.6, q.z] }),
    ] : [
        () => round("nose on", { a: S * (0.4 + 0.4 * r()), up: 0.95, far: farFor(3, 36), fov: 36, y: 0.75, spin: S * 0.03 }),
        () => round("whole", { a: S * (0.9 + 0.5 * r()), up: 1.8, far: farFor(4.6, 36), fov: 36, y: 0.7, spin: S * 0.03 }),
    ]; },
    fish: (s, r) => { const S = r() < 0.5 ? -1 : 1, a = Math.atan2(DECK.x - s.x, DECK.to - s.z) - s.head, up = WATER - s.y; return [   // from over the water it sees into it; the lower, the more sky lies on it
        () => round("over it", { a: a + S * 0.7 * r(), up: up + 2.4, far: 1.25, fov: 34, y: 0, lag: 0.9, spin: S * 0.05 }),
        () => round("close over it", { a: S * 0.8, up: up + 1.5, far: 0.75, fov: 30, y: 0, lag: 0.6 }),
        () => round("the pond", { a: a + S * 0.5, up: up + 4.6, far: 3.2, fov: 40, y: 0, lag: 2.5, spin: S * 0.03 }),
    ]; },
    crab: (s, r) => { const S = r() < 0.5 ? -1 : 1; return [
        () => round("on the sand", { a: S * (0.3 + 0.8 * r()), up: 0.3, far: farFor(0.95, 32), fov: 32, y: 0.14, spin: S * 0.06, lag: 0.7 }),
        () => round("from above", { a: S * (0.4 + r()), up: 1.5, far: 1.5, fov: 34, y: 0.1, lag: 0.7, spin: -S * 0.05 }),
        () => round("the beach", { a: Math.PI - s.head + S * (0.3 + 0.7 * r()), up: 1.3, far: farFor(3.2, 34), fov: 34, y: 0.4, lag: 1.4 }),
    ]; },
    lab: (s, r) => { const S = r() < 0.5 ? -1 : 1, H = s.tall; return [   // its two boards stand at the back, the desk in front
        () => round("the yard", { a: S * 0.35 * r(), up: 2.1, far: farFor(5.4, 36), fov: 36, y: 0.55 * H, spin: S * 0.03, push: 0.12 }),
        () => round("low before it", { a: S * (0.6 + 0.3 * r()), up: 0.75, far: 6.4, fov: 40, y: 0.62 * H, spin: -S * 0.03, rise: 0.8 }),
        () => round("round it", { a: Math.PI + S * (0.2 + 0.3 * r()), up: 2.4, far: 7, fov: 38, y: 0.6 * H, spin: S * 0.05 }),
        () => round("close to it", { a: S * 1.25, up: 0.6 * H, far: 5.1, fov: 30, y: 0.6 * H, spin: S * 0.03 }),
    ]; },
    screen: (s, r) => { const S = r() < 0.5 ? -1 : 1, mid = SCREEN.foot + SCREEN.high / 2; return [
        () => ({ name: "from a seat", fov: 32, lag: 0, most: 14, high: 5.4, at: (t) => [SCREEN.x + S * 1.6, 1.9, SCREEN.z - 9.4 + 0.09 * t], look: () => [SCREEN.x, SCREEN.foot + mid - 1.75, SCREEN.z] }),
        () => ({ name: "from across the street", fov: 26, lag: 0, most: 9, high: 7.8, at: (t) => [SCREEN.x + S * (3.4 - 0.1 * t), 2.3, SCREEN.z - 17], look: () => [SCREEN.x, SCREEN.foot + mid - 1.75, SCREEN.z] }),
        ...(s.full ? [() => ({ name: "the picture on it", full: true, fov: 30, lag: 0, most: 16, least: 7, high: 3.9, at: () => [SCREEN.x, SCREEN.foot + mid, SCREEN.z - 7], look: () => [SCREEN.x, SCREEN.foot + mid, SCREEN.z] })] : []),
    ]; },
    sky: () => [() => ({ name: "the bay", fov: 56, lag: 0, most: 14, high: 60, at: (t) => [0.4, 2.1 + 0.05 * t, 41], look: (t) => [6 - t, 21, 130] }), () => ({ name: "over the roofs", fov: 58, lag: 0, most: 14, high: 60, at: (t) => [0.5, 2.1, 29 - 0.1 * t], look: (t) => [t - 6, 24, -120] })],
};
/** Looks at the whole town: from and to where the camera goes, what it looks at then, and how many seconds it takes. */
export const VIEWS = Object.freeze({
    roofs: { from: [30, 24, 34], to: [9, 25, 45], look: [0, 1, 5], end: [0, 1, 5], fov: 40, secs: 13 }, fountain: { from: [7.4, 1.5, 10.6], to: [10.5, 7.6, 14.5], look: [0, 2, 0], end: [0, 2.4, 0], fov: 42, secs: 11 },
    harbour: { from: [-9, 2.4, 62], to: [7.5, 2.8, 65], look: [1, 2.4, 40], end: [0, 3, 34], fov: 42, secs: 13 }, street: { from: [-20.2, 1.7, 27.4], to: [-20.2, 2, 21.6], look: [-23.4, 1.7, -10], end: [-23.4, 1.7, -10], fov: 38, secs: 10 },
    beach: { from: [25, 1.5, 43.4], to: [17, 1.7, 43], look: [-12, 0.6, 42], end: [-14, 0.6, 42], fov: 40, secs: 11 }, square: { from: [-7.8, 1.6, 9.2], to: [-3.4, 1.8, 11.4], look: [2, 2.2, -2], end: [1, 2.4, -2], fov: 44, secs: 10 },
});
const place = (id) => { const V = VIEWS[id]; return { name: id, id: "town", fov: V.fov, lag: 0, most: V.secs, least: V.secs, high: highAt(len(V.from, V.look), V.fov), at: (t) => mix(V.from, V.to, soft(t / V.secs)), look: (t) => mix(V.look, V.end, soft(t / V.secs)) }; };

/** Two who talk. who: the one to show. side: 1 or -1, on which side of them the cameras are. */
function talkPlans(a, b, who, side, r) {
    const L = Math.max(0.8, Math.hypot(b.x - a.x, b.z - a.z)), u = [(b.x - a.x) / L, (b.z - a.z) / L], n = [u[1] * side, -u[0] * side], M = [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2], T = (a.tall + b.tall) / 2, s = who === b.id ? b : a, o = who === b.id ? a : b, w = s === b ? [-u[0], -u[1]] : u, face = (p) => [p.x, p.y + 0.86 * p.tall, p.z];   // w: from who is shown to the other
    const both = (name, wide, fov, up, most, lean) => { const far = wide / 2 / Math.tan(fov * RAD / 2) / WIDE; return { name, both: true, fov, most, lag: 0, high: wide / WIDE, at: (t) => { const q = lean + side * 0.012 * t, c = Math.cos(q), i = Math.sin(q); return [M[0] + far * (n[0] * c + u[0] * i), M[1] + up, M[2] + far * (n[1] * c + u[1] * i)]; }, look: () => [M[0], M[1] + (wide > 5 ? 0.62 : 0.78) * T, M[2]] }; };
    const alone = (name, p, q, far, turn, fov, most) => { const c = Math.cos(turn), i = Math.sin(turn), d = [q[0] * c + n[0] * i, q[1] * c + n[1] * i]; return { name, who: p.id, fov, most, lag: 0, high: highAt(far, fov), at: (t) => [p.x + d[0] * far * (1 - 0.006 * t), p.y + 0.9 * p.tall, p.z + d[1] * far * (1 - 0.006 * t)], look: () => [p.x, p.y + 0.84 * p.tall, p.z] }; }, flip = (d) => [-d[0], -d[1]];
    return {
        two: () => both("two", L + 1.75, 32, 1.45, 11, 0.25 * (r() - 0.5)), wide: () => both("all of it", L + 6.5, 36, 2.1, 9, 0.7 * (r() - 0.5)),
        over: () => ({ name: "over the shoulder", who: s.id, fov: 28, most: 10, lag: 0, high: highAt(L + 0.85, 28), at: () => [o.x + w[0] * 0.85 + n[0] * 0.44, o.y + 0.97 * o.tall, o.z + w[1] * 0.85 + n[1] * 0.44], look: () => { const f = face(s); return [f[0] + n[0] * 0.08, f[1] - 0.05, f[2] + n[1] * 0.08]; } }),
        close: () => alone("alone", s, w, 2.05, 0.42, 23, 9), listener: () => ({ ...alone("listening", o, flip(w), 2.05, 0.46, 24, 4), most: 3.6, least: 2.2 }),
    };
}

/**
 * step(dt, now) -> { at, look, fov, cut, shot, id, title, full }. now: { subjects: [{ id, kind, x, y, z, tall, head, speed, state, to }], talk: null or { a, b, speaks, about, back }, happened: [{ kind, id }] }.
 *   kind is a key of PLANS; y is where it stands; `to` is where a fly is flying. talk: the ids of two people, of the one who speaks now or "", of what is spoken about or "", what lies behind them, and `act` while they do something together.
 *   title: { id, kind } in the step in which something new begins, else null. full: the picture on the big screen itself.
 */
export function createDirector({ rand, sees = clear, stands = room } = {}) {
    let clock = 0, shot = null, last = null, looked = null, going = [0, 0, 0], lens = 40, hidden = 0, visit = null, side = 1, talkId = "", cuts = 0, spoke = "", spokeAt = 0, townAt = -ROUND, called = null, by = new Map(), titled = ""; const seen = new Map(), plans = [], was = new Map(), r = () => rand(), A = { x: 0, y: 0, z: 0, head: 0, head0: 0 }, F = { ...A };   // A: what the camera on the air goes by. F: the same for one that is only being thought of
    const pick = (l) => l[Math.min(l.length - 1, Math.floor(rand() * l.length))], mid = (s) => [s.x, s.y + (s.kind === "lab" ? 0.55 : s.kind === "person" ? 0.75 : 0.5) * s.tall, s.z], shy = (s) => (s.kind === "lab" ? 3 : s.kind === "car" ? 1.6 : s.kind === "screen" ? 1 : 0.5), skip = (s) => (s.kind === "lab" ? "board desk" : s.kind === "screen" ? "screen" : "");
    const start = (s, to) => { to.x = s ? s.x : 0; to.y = s ? s.y : 0; to.z = s ? s.z : 0; to.head = to.head0 = s ? s.head : 0; };
    /** Whether a shot can be made: from its first place, its middle and its last a camera has room, sees what it is to show, and has nobody in its face. */
    function fine(p, now) {
        const s = by.get(p.id), T = Math.min(p.most, 9); start(s, F); for (const t of s && p.lag && s.speed > 0.4 ? [0] : [0, T / 2, T]) {
            const at = p.at(t, F); if (!at.every(Number.isFinite) || !stands(at)) return false; if (p.full || p.id === "town" || p.id === "sky") continue; const marks = p.both ? now.pair.map(mid) : p.who ? [mid(by.get(p.who))] : [mid(s)]; if (!marks.every((m) => sees(at, m, s && !p.both && !p.who ? shy(s) : 0.4, s ? skip(s) : ""))) return false;
            for (const o of by.values()) if (o.kind !== "lab" && o.kind !== "screen" && Math.hypot(o.x - at[0], o.z - at[2]) < (p.who || p.both ? 0.62 : 0.9) + (o.kind === "car" ? 1.2 : 0) && at[1] < o.y + o.tall + 0.4) return false;
        }
        if (last && last.id === p.id && last.shown === shows(p) && !p.full && !last.full) { const a = p.at(0, F), m = p.look(0, s || {}, F), v = [a[0] - m[0], a[1] - m[1], a[2] - m[2]], w = last.from, c = (v[0] * w[0] + v[1] * w[1] + v[2] * w[2]) / (Math.hypot(...v) * Math.hypot(...w) || 1); if (c > Math.cos(30 * RAD) && Math.max(p.high / last.high, last.high / p.high) < 1.5) return false; } return true;
    }
    const shows = (p) => p.who || (p.both ? "both" : p.id);
    /** A shot of s, or null when there is none to be had. Those used last come last. */
    function shotOf(s, now) { const all = PLANS[s.kind](s, r), tries = []; for (let k = 0; k < 3; k++) tries.push(...(k ? PLANS[s.kind](s, r) : all).map((f) => ({ ...f(), id: s.id }))); const old = (p) => plans.lastIndexOf(s.kind + "/" + p.name), order = tries.map((p) => [old(p) + 3 * rand(), p]).sort((a, b) => a[0] - b[0]); for (const [, p] of order) if (fine(p, now)) return p; return null; }
    /** One of the conversation. */
    function shotOfTalk(now, want) {
        const [a, b] = now.pair, who = now.talk.speaks || spoke || a.id; for (const kind of [want, "over", "close", "two", "wide"]) { if (!kind) continue; for (let k = 0; k < 3; k++) { const p = { ...talkPlans(a, b, who, side, r)[kind](), id: "talk" }; by.set("talk", { id: "talk", kind: "talk", x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2, head: 0, tall: 1.7, speed: 0 }); if (fine(p, now)) return p; } } return null;
    }
    function worth(s) { const gone = clock - (seen.get(s.id) ?? -60), k = (WORTH[s.kind] ?? 0.5) * ((STATE[s.kind] || {})[s.state] ?? 1) * (s.worth ?? 1); return k * clamp((gone - 8) / 40, 0.02, 2.5) * (s.kind === "person" && s.speed > 0.4 ? 1.5 : 1); }
    /** The next thing to show, and the shot of it. */
    function next(now) {
        const back = visit && visit.aside; if (back) visit = null; if (called) { const s = by.get(called.id); called = null; if (s) { const p = shotOf(s, now); if (p) { visit = { id: s.id, left: 1 }; return p; } } }
        if (now.pair) {
            const n = cuts++, fresh = now.talk.speaks && now.talk.speaks !== spoke; const about = n > 0 && !back && now.talk.about && by.get(now.talk.about); if (about && about.id !== (last && last.id) && clock - (seen.get(about.id) ?? -99) > 14) { const p = shotOf(about, now); if (p) { visit = { aside: true, id: about.id }; return { ...p, most: Math.min(p.most, 5.5), least: 3.4 }; } }
            const kind = now.talk.act ? pick(["two", "wide"]) : n === 0 ? "two" : last && last.who === now.talk.speaks && !fresh ? pick(["listener", "two", "listener"]) : n % 5 === 4 ? pick(["two", "wide"]) : pick(["over", "over", "close"]), p = shotOfTalk(now, kind); if (p) return p;
        }
        if (visit && visit.left > 0) { const s = by.get(visit.id); visit.left--; if (s && worthHaving(s)) { const p = shotOf(s, now); if (p) return p; } } visit = null;
        if (clock - townAt > ROUND) return town();
        const all = [...by.values()].filter((s) => PLANS[s.kind] && worthHaving(s) && s.id !== (last && last.id)).map((s) => [worth(s) * (0.55 + 0.9 * rand()), s]).sort((a, b) => b[0] - a[0]); for (const [v, s] of all.slice(0, 6)) { if (v <= 0) break; const p = shotOf(s, now); if (p) { visit = { id: s.id, left: s.kind === "person" || s.kind === "sky" ? 0 : 1 + (rand() < 0.45 ? 1 : 0) }; return p; } } return town();
    }
    const worthHaving = (s) => ((STATE[s.kind] || {})[s.state] ?? 1) > 0;
    function town() { const free = Object.keys(VIEWS).filter((id) => !plans.slice(-14).includes("town/" + id)), p = place(free.length ? pick(free) : pick(Object.keys(VIEWS))); townAt = clock; return p; }
    return {
        get shot() { return shot ? shot.name : ""; }, get why() { return shot ? shot.why : ""; }, get age() { return shot ? shot.t : 0; }, get side() { return side; }, /** The next step begins another shot, as when somebody presses "Another shot". */ skip() { if (shot) shot.t = 1e9; },
        step(dt, given) {
            clock += dt; const now = { ...given, pair: null }; by = new Map(now.subjects.map((s) => [s.id, s])); if (now.talk && by.has(now.talk.a) && by.has(now.talk.b)) now.pair = [by.get(now.talk.a), by.get(now.talk.b)];
            if (now.pair) { const id = now.talk.a + now.talk.b + (now.talk.n || ""); if (id !== talkId) { talkId = id; cuts = 0; spoke = ""; const [a, b] = now.pair, back = now.talk.back; side = back ? ((b.z - a.z) * (back.x - (a.x + b.x) / 2) - (b.x - a.x) * (back.z - (a.z + b.z) / 2) > 0 ? -1 : 1) : 1; if (!["two", "wide"].some((k) => fine({ ...talkPlans(a, b, a.id, side, () => 0.5)[k](), id: "talk" }, now)) && ["two", "wide"].some((k) => fine({ ...talkPlans(a, b, a.id, -side, () => 0.5)[k](), id: "talk" }, now))) side = -side; } if (now.talk.speaks && now.talk.speaks !== spoke) { spokeAt = clock; } } else talkId = "";
            for (const e of now.happened || []) { const v = EVENTS[e.kind] || 0; if (!v || !by.has(e.id)) continue; if (shot && shot.id === e.id) { shot.most = Math.max(shot.most, shot.t + 3.5); continue; } if (now.pair && v < 3) continue; if (!called || v > called.v) called = { id: e.id, v, until: clock + 1.6 }; } if (called && clock > called.until) called = null;
            // ---- what ends a shot
            let why = ""; if (!shot) why = "begin"; else {
                shot.t += dt; const s = by.get(shot.id), q = s || {}, at = shot.t < 1e8 ? place9(dt, s) : null, talks = !!now.pair, inTalk = shot.id === "talk", old = shot.t >= SOON;
                if (shot.t > 1e8) why = "asked"; else if (shot.t > shot.most) why = "time"; else if (shot.id !== "town" && shot.id !== "talk" && !s) why = "gone"; else if (inTalk && !talks) why = shot.t > 1.4 ? "they are done" : ""; else if (!stands(at, 0.12)) why = "no room"; else if (s && shot.over && shot.over(s, at, shot.t)) why = "past"; else if (called && old) why = "it happens"; else if (inTalk && now.talk.act && !shot.both && shot.t > 1.2) why = "they do something"; else if (talks && !inTalk && !(visit && visit.aside) && shot.t >= Math.min(3, shot.least || LEAST)) why = "they talk"; else if (s && !worthHaving(s) && old) why = "away"; else if (shot.stood && s && s.speed > 0.7 && old) { why = "sets off"; called = called || { id: s.id, v: 1, until: clock + 1.6 }; }   // framed for somebody who stands; now they walk, perhaps into the lens
                else if (talks && inTalk && now.talk.speaks && shot.who && shot.who !== now.talk.speaks && !shot.least && clock - spokeAt > 0.25 && old) why = "the other speaks"; else if (talks && inTalk && now.talk.about && clock - spokeAt > 0.8 && old && by.get(now.talk.about) && clock - (seen.get(now.talk.about) ?? -99) > 14) why = "what they mean"; else if (visit && visit.aside && shot.t > (shot.least || 3.4) && (!now.talk || !now.talk.about)) why = "back to them";
                if (!why && !shot.full && shot.id !== "town" && shot.id !== "sky") { const marks = shot.both ? (now.pair || []).map(mid) : shot.who ? [by.get(shot.who)].filter(Boolean).map(mid) : [mid(q)]; hidden = marks.every((m) => sees(at, m, s && !shot.both && !shot.who ? shy(q) : 0.4, s ? skip(q) : "")) ? 0 : hidden + dt; if (hidden > LOST && shot.t > 1) why = "hidden"; for (const o of by.values()) if (o.id !== shot.id && o.id !== shot.who && o.kind !== "lab" && o.kind !== "screen" && o.kind !== "talk" && (!inTalk || o.kind === "car") && Math.hypot(o.x - at[0], o.z - at[2]) < 0.55 + (o.kind === "car" ? 1.2 : 0) && at[1] < o.y + o.tall + 0.2 && shot.t > 1.2) why = "in its face"; }
            }
            let title = null; if (why) {
                if (shot) { const at = shot.now || shot.at(0, A), m = looked; last = { id: shot.id, shown: shows(shot), who: shot.who, full: !!shot.full, high: shot.high, from: [at[0] - m[0], at[1] - m[1], at[2] - m[2]] }; seen.set(shot.id, clock); if (shot.who) seen.set(shot.who, clock); }
                const p = next(now), s = by.get(p.id); shot = { ...p, t: 0, why, now: null, stood: !!s && s.kind === "person" && s.speed <= 0.4 && p.id !== "talk" }; start(s, A); hidden = 0; if (now.talk && now.talk.speaks) spoke = now.talk.speaks; if (shot.most > 6 && !shot.least) shot.most = Math.max(LEAST + 0.5, shot.most * (0.62 + 0.38 * rand())); const kind = shot.id === "talk" ? "talk" : s ? s.kind : "town"; plans.push(kind + "/" + shot.name); if (plans.length > 40) plans.shift(); shot.now = shot.at(0, A); looked = shot.look(0, s || {}, A); going = s && was.has(s.id) ? was.get(s.id).v.slice() : [0, 0, 0]; lens = shot.fov;
                const key = shot.id === "town" ? "town/" + shot.name : shot.id === "talk" ? "talk" + talkId : shot.id; if (key !== titled && !(visit && visit.aside)) { titled = key; title = { id: shot.id, kind, view: shot.name }; }
            }
            // ---- whoever works the camera keeps it on what is shown, a little late when that does something sudden
            const s = by.get(shot.id), aim = shot.look(shot.t, s || {}, A), v = [0, 0, 0]; if (s) { const w = was.get(s.id); if (w && dt > 0 && w.t === clock - dt) { for (let i = 0; i < 3; i++) v[i] = clamp((([s.x, s.y, s.z][i]) - w.p[i]) / dt, -9, 9); } }
            if (!why && dt > 0) { const w = 6.5; for (let i = 0; i < 3; i++) { going[i] += (w * w * (aim[i] - looked[i]) + 2 * w * (v[i] - going[i])) * Math.min(dt, 0.05); looked[i] += going[i] * dt; } }
            const want = shot.id !== "town" && s && s.kind === "fly" && s.to ? Math.max(shot.fov, 44) : shot.fov; lens += (want - lens) * (why ? 1 : 1 - Math.exp(-2.5 * dt)); for (const q of by.values()) was.set(q.id, { p: [q.x, q.y, q.z], t: clock, v: was.has(q.id) && dt > 0 ? [q.x, q.y, q.z].map((x, i) => clamp((x - was.get(q.id).p[i]) / dt, -9, 9)) : [0, 0, 0] }); seen.set(shot.id, clock); if (shot.who) seen.set(shot.who, clock);
            return { at: shot.now, look: looked.slice(), fov: lens, cut: !!why, why, shot: shot.name, id: shot.id, who: shot.who || "", both: !!shot.both, full: !!shot.full, title, t: shot.t, high: shot.high };
        },
    };
    /** Where the camera is now: what it stands by is followed as quickly as the shot says, and a camera on its legs not at all. */
    function place9(dt, s) { if (s && shot.lag) { const k = 1 - Math.exp(-dt / shot.lag); A.x += (s.x - A.x) * k; A.y += (s.y - A.y) * k; A.z += (s.z - A.z) * k; A.head += near(s.head - A.head) * (1 - Math.exp(-dt / (shot.lag * 1.6))); } return (shot.now = shot.at(shot.t, A)); }
}
