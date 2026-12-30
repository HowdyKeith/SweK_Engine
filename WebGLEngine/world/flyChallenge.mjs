// WebGLEngine/world/flyChallenge.mjs -- 2026-12-30 -- A CHALLENGE FOR THE FLY FAMILIES OF THE VOXEL WORLD: how many days and generations does yours hold out? The owner: "Families with a challenge".
//   createChallenge({ kind, family, swarm, solid, random, saved }) -> { kind, days, level, rows, change(), spider, over, thing(), step(dt), helping(), helpIn, save(), end() }
//     kind: "hunger" (little food), "spider" (one that hunts them) or "both". family: world/flyLife.mjs; swarm: world/flySwarm.mjs. thing(): what they see of the spider, for the swarm's things
//     over: null, or { why, days, rows, change } when it is lost. helping(): whether you may put food down now, and takes it: one helping in HELP days, for the challenge would be none if you could always feed them
// WHAT IS DIFFERENT MEANWHILE: nobody flies in from elsewhere (family.closed), so that the family lives by its own children alone; who has been hungry for long is hurt by it; new fruit comes later. LEVEL by level, each LEVEL days, it gets harder, so that each one ends.
// It is lost when no more children can come. What is passed on then counts: who eats less, or is off sooner, has more children. Nothing tells them what to become. With eight flies chance has a large say, and the measured change is told as it is.
// THE SPIDER is a real thing in this world: it walks on the blocks as the flies do (ui/flyClimb.mjs), creeps up and leaps, and each fly sees it come with its own eyes and its own reflex, or does not. Its speed, its patience and what a bite does are rules, not measured from any spider.
// Pure: no page, no clock, no Math.random. Drawn by ui/flyYoungBody.mjs. Gate: tools/ship/flyChallenge-selfcheck.mjs.
"use strict";
import { GENES } from "./flyLife.mjs"; import { HALF, U, tracer } from "./voxelFly.mjs"; import { bend, creep, spin } from "../ui/flyClimb.mjs";
export const KINDS = Object.freeze({ hunger: "Little food", spider: "A spider", both: "Little food and a spider" }), LEVEL = 8, HELP = 3, WAIT = 45, HARDER = 0.15, KEENER = 0.5, STARVES = 9, EVERY = 3;   // days to a level and to a helping; seconds until new fruit falls; how much harder each level is, and how much more often the spider hunts; what long hunger takes, and how often in seconds
export const SPIDER = Object.freeze({ r: 0.8, sees: 26, walk: 60, leap: 300, near: 3.6, bite: 100, rests: 40, fed: 100, meal: 2 });   // blocks; blocks; units a second; units a second; blocks from which it leaps; health; seconds after a leap that missed (a third of it when it was seen before), and after a catch; seconds at its catch
const RAD = Math.PI / 180, WET = new Set([10, 11, 12]), go = (a, v, k) => [a[0] + k * v[0], a[1] + k * v[1], a[2] + k * v[2]], less = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], far = (a, b) => Math.hypot(...less(a, b));
export const means = (list) => (list.length ? Object.fromEntries(Object.keys(GENES).map((k) => [k, list.reduce((a, p) => a + p.genes[k], 0) / list.length])) : null);
/** One that hunts them. flies(): who is there. harder(): from 1 on. */
export function createSpider({ solid, random, flies, harder = () => 1, home, rules = SPIDER }) {
    const R = rules;
    const trace = tracer(solid), at = (p) => solid.at(Math.floor(p[0] / U), Math.floor(p[2] / U), -Math.floor(p[1] / U) - 1), firm = (o, n) => { const id = at(go(o, n, -(HALF + 4))); return id !== 0 && !WET.has(id); };
    const s = { o: [...home], n: [0, 0, 1], f: [1, 0, 0], state: "falls", rest: 12, phase: 0, leaps: 0, catches: 0, escapes: 0, prey: null, t: 0, fall: 0, turn: 0, blocked: 0 };
    const seen = (f) => f.state === "sits" && far(f.o, s.o) < R.sees * U;
    function face(d, by) { const l = cross(s.n, s.f), a = Math.atan2(dot(d, l), dot(d, s.f)), k = Math.max(-by, Math.min(by, a)); s.f = bend(spin(s.f, s.n, k), s.n, s.n); return Math.abs(a - k); }
    function walk(dt, pace = 1) { const step = R.walk * pace * dt, c = creep(trace, () => true, firm, { o: s.o, n: s.n, f: s.f }, step); if (c.how === "lost") { s.state = "falls"; s.fall = 0; return false; } if (c.how === "back" || WET.has(at(c.o))) { s.turn = (random() < 0.5 ? -1 : 1) * (50 + 80 * random()); s.blocked = 1.2; return false; } s.o = c.o; s.n = c.n; s.f = c.f; s.phase += step / 20; return true; }
    function rest(t) { s.rest = t / harder() * (0.8 + 0.4 * random()); s.prey = null; if (s.state !== "falls") s.state = "rests"; }
    s.thing = () => (s.away ? [] : [{ at: go(s.o, s.n, 2), r: R.r * U, bite: R.bite, by: "spider", colour: [0.07, 0.05, 0.05], tame: s.state !== "leaps" }]);
    s.step = (dt) => {
        solid.fresh(); dt = Math.min(0.1, dt); s.rest = Math.max(0, s.rest - dt); if (trace(s.o, s.o).startsolid) { s.o = go(s.o, [0, 0, 1], U / 4); s.state = "falls"; s.fall = 0; return; }
        if (s.state === "falls") { s.fall = Math.min(400, s.fall + 400 * dt); const m = trace(s.o, go(s.o, [0, 0, -1], s.fall * dt)); s.o = m.endpos; if (m.fraction < 1 && m.world) { s.n = m.normal; s.f = bend(s.f, s.n, s.n); if (firm(s.o, s.n)) s.state = "rests"; else { /* it hangs by a corner: off it */ s.o = trace(s.o, go(s.o, s.f, 5)).endpos; s.fall = 0; if (random() < 0.1) s.f = spin(s.f, s.n, 2); } } return; }
        if (s.state === "leaps") { const p = s.prey, m = trace(s.o, go(s.o, s.v, dt)); s.o = m.endpos; s.t -= dt; if (p && p.by === "spider" && p.clock - p.hurtAt < 0.2) { s.catches++; s.state = "eats"; s.rest = R.fed / harder(); s.t = R.meal; return; } if (m.fraction < 1 || s.t <= 0) { s.state = "falls"; s.fall = 0; rest(R.rests); } return; }
        if (!firm(s.o, s.n)) { s.state = "falls"; s.fall = 0; return; } if (s.state === "eats" && (s.t -= dt) > 0) return;
        if (s.turn) { const by = Math.sign(s.turn) * Math.min(Math.abs(s.turn), 200 * dt); s.f = bend(spin(s.f, s.n, by * RAD), s.n, s.n); s.turn = Math.abs(s.turn - by) < 0.01 ? 0 : s.turn - by; return; }
        if (s.blocked > 0) { s.blocked -= dt; walk(dt); return; }
        if (s.rest > 0) { /* it goes a little way off and waits */ s.state = "rests"; if (s.rest % 6 < 1.6) walk(dt, 0.6); return; }
        if (s.prey && !seen(s.prey)) { /* it has been seen */ s.escapes++; return rest(R.rests / 3); } if (!s.prey) { s.prey = flies().filter(seen).sort((a, b) => far(a.o, s.o) - far(b.o, s.o))[0] || null; if (!s.prey) { /* looks for them */ s.state = "walks"; const l = flies().filter((f) => f.state !== "dead"); if (l.length) face(less(l[0].o, s.o), 0.6 * dt); walk(dt); return; } }
        const d = less(s.prey.o, s.o), l = Math.hypot(...d), clear = trace(go(s.o, s.n, 3), s.prey.o).fraction > 0.85; if (l < R.near * U && clear) { s.state = "leaps"; s.leaps++; const v = R.leap; s.v = d.map((x) => v * x / l); s.t = (l + 8) / v; return; }
        s.state = "creeps"; face(d, 4 * dt); walk(dt, l < 8 * U ? 0.55 : 1);
    }; return s;
}
export function createChallenge({ kind, family, swarm, solid, random, saved = null }) {
    const good = saved && saved.v === 1 && KINDS[saved.kind] && [saved.began, saved.row0, saved.helped].every(Number.isFinite) && saved.began <= family.day && saved.start && Object.keys(GENES).every((k) => Number.isFinite(saved.start[k])); if (good) kind = saved.kind; if (!KINDS[kind]) return null;
    const alive = () => family.alive, began = good ? saved.began : family.day, row0 = good ? saved.row0 : Math.max(0, ...alive().map((p) => p.row)), start = good ? saved.start : means(alive()), hungry = kind !== "spider", hunts = kind !== "hunger"; let helped = good ? saved.helped : -99, t = 0, over = null, most = good && Number.isFinite(saved.most) ? saved.most : 0; const since = new Map();
    const days = () => family.day - began, level = () => 1 + Math.floor(days() / LEVEL), harder = () => 1 + HARDER * (level() - 1), rows = () => (most = Math.max(most, ...family.people.map((p) => p.row - row0))); family.closed = true; if (hungry) swarm.wait = WAIT; const o0 = swarm.all[0] ? swarm.all[0].o : [0, 0, 0], a0 = 2 * Math.PI * random(), spider = hunts ? createSpider({ solid, random, harder: () => 1 + KEENER * (level() - 1), flies: () => swarm.all, home: go(go(o0, [Math.cos(a0), Math.sin(a0), 0], 14 * U), [0, 0, 1], 8 * U) }) : null;
    /** How those who live differ from those it began with, in percent. */ const change = (list = alive()) => { const m = means(list); return m && start ? Object.fromEntries(Object.keys(GENES).map((k) => [k, Math.round(100 * (m[k] / start[k] - 1))])) : null; }; let last = change();
    function end() { family.closed = false; swarm.wait = null; for (const f of swarm.all) f.starves = false; if (spider) spider.away = true; }
    return {
        kind, spider, get days() { return days(); }, get level() { return level(); }, get rows() { return rows(); }, get over() { return over; }, change, thing: () => (spider && !over ? spider.thing() : []), end,
        step(dt) {
            if (over) return; rows(); if (alive().length) last = change(); if (hungry) { swarm.wait = WAIT * harder(); if ((t += dt) > EVERY) { t -= EVERY; for (const f of swarm.all) if (f.hunger >= 1 && f.state === "sits" /* in the air it would fall, and that would be what killed it */ && !f.dish) { since.set(f, (since.get(f) || 0) + 1); if ((f.starves = since.get(f) > 2)) f.hurt(STARVES * harder(), "hunger"); } else if (f.hunger < 1) { since.delete(f); f.starves = false; } } } if (spider) spider.step(dt);
            if (!family.hope) { over = { why: alive().length ? "no more children can come" : "nobody is left", days: days(), rows: rows(), change: last }; end(); }
        },
        helping() { if (over || !hungry) return true; if (family.day - helped < HELP) return false; helped = family.day; return true; }, get helpIn() { return over || !hungry ? 0 : Math.max(0, HELP - (family.day - helped)); },
        save: () => (over ? null : { v: 1, kind, began, row0, helped, start, most }),
    };
}
