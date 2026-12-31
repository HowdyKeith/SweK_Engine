// WebGLEngine/world/townBus.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/townBus-selfcheck.mjs.
//
// THE BUS OF YOUR OWN TOWN (2026-12-31, the owner: "yes, start on sound in my own town.  also items 2 and 4", 4 being "Buses you can ride"), its line: a round through the town that begins near your house, keeps to the streets' rules, never turns on the spot, and has stops on its side of the
// street. The line and the stops are made up, as is the bus: it is no real timetable. How it drives, waits and is got into is world/townLife.mjs's; how it looks ui/townBusScene.mjs's. x east, z south, metres; head 0 is north, turning right is up.
"use strict";
import { laneOf } from "./townRules.mjs"; import { turnTo } from "./townVisit.mjs";
/** half and wide: the bus, half its length and width; door: how far before its middle one gets in; DWELL: how long it stands, s; APART: metres between stops; LONG: how long a round should be. */
export const BUS = Object.freeze({ half: 3.6, wide: 1.1, door: 2.35 }), DWELL = 9, APART = 260, PACE = 6.5, LONG = 2300;
/** The shortest way from node a, reached from `came`, to node b, without ever turning on the spot; `not`: the last step may not come from there. A list of nodes, a not among them, or null. */
export function wayTo(g, net, a, came, b, not = -1) {
    const key = (n, p) => n * 1e6 + p, best = new Map([[key(a, came < 0 ? 999999 : came), 0]]), from = new Map(), heap = [[0, a, came < 0 ? 999999 : came]], up = (i) => { while (i) { const u = (i - 1) >> 1; if (heap[u][0] <= heap[i][0]) break; [heap[u], heap[i]] = [heap[i], heap[u]]; i = u; } };
    while (heap.length) {
        const [d, n, p] = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; for (let k = 0; ;) { let m = k; for (const c of [2 * k + 1, 2 * k + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === k) break; [heap[k], heap[m]] = [heap[m], heap[k]]; k = m; } } if (d > best.get(key(n, p))) continue;
        if (n === b && d > 0 && p !== not) { const out = []; let k = key(n, p); while (from.has(k)) { out.push(Math.floor(k / 1e6)); k = from.get(k); } return out.reverse(); }
        for (const [m, l, r] of net.out[n]) { if (m === p) continue; let e = d + l * (r.width < 6.5 ? 1.6 : 1); if (p !== 999999) { const A = g.nodes[p], B = g.nodes[n], C = g.nodes[m]; if (Math.abs(turnTo(Math.atan2(B[0] - A[0], A[1] - B[1]), Math.atan2(C[0] - B[0], B[1] - C[1]))) > 1.95) e += 500; } const k = key(m, n); if (e < (best.get(k) ?? Infinity)) { best.set(k, e); from.set(k, key(n, p)); up(heap.push([e, m, n]) - 1); } }
    }
    return null;
}
/**
 * The line, or null where the town has no round for it. g, net, knot: world/townLife.mjs's streets for cars, what is allowed there, and where streets meet; home: [x, z]; S: 1 where one drives on the right, -1 on the left.
 * { nodes: points in turn, the last joined to the first, cum: metres to each, length, stops: [{ i, s, x, z: the bus's middle, head, door: [x, z], post: [x, z], name }] }
 */
export function planBus({ g, net, knot, places, home = [0, 0], S = 1, reach = 430 }) {
    const good = g.nodes.map((q, i) => i).filter((i) => g.part[i] === g.main && knot[i] < 0 && net.out[i].length), by = (x, z) => { let b = -1, d = Infinity; for (const i of good) { const e = Math.hypot(g.nodes[i][0] - x, g.nodes[i][1] - z); if (e < d) { d = e; b = i; } } return b; }; if (good.length < 12) return null; const start = by(...home); let best = null;
    for (const far of [reach * 0.65, reach * 0.4, reach]) for (const turn of [0.5, 1.2, 1.9, 0]) for (const first of net.out[start].map((e) => e[0])) {
        const marks = [0, 1, 2].map((k) => by(home[0] + far * Math.sin(turn + k * 2.094), home[1] - far * Math.cos(turn + k * 2.094))).filter((m, i, l) => m !== start && m !== first && l.indexOf(m) === i); if (marks.length < 2) continue;
        const nodes = [start, first]; let ok = true; for (const m of [...marks, start]) { const w = wayTo(g, net, nodes[nodes.length - 1], nodes[nodes.length - 2], m, m === start ? first : -1); if (!w) { ok = false; break; } nodes.push(...w); } if (!ok) continue; nodes.pop();
        const cum = [0], n = nodes.length; for (let i = 1; i <= n; i++) { const a = g.nodes[nodes[i - 1]], b = g.nodes[nodes[i % n]]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } const length = cum.pop(); if (length < 500 || length > 6000) continue;
        const stops = stopsOn({ g, nodes, cum, length, knot, places, S }); if (stops.length < 2) continue; if (!best || Math.abs(length - LONG) < Math.abs(best.length - LONG)) best = { nodes, cum, length, stops }; if (Math.abs(length - LONG) < 700) return best;
    }
    return best;
}
/** Where it stops: on a straight, away from where streets meet, with room beside the street for a sign and those who wait. */
function stopsOn({ g, nodes, cum, length, knot, places, S }) {
    const n = nodes.length, out = [], gap = (a, b) => { const d = Math.abs(a - b) % length; return Math.min(d, length - d); }, meets = nodes.map((k, i) => (knot[k] >= 0 ? cum[i] : -1)).filter((s) => s >= 0);
    for (let i = 0; i < n; i++) {
        const a = g.nodes[nodes[(i + n - 1) % n]], p = g.nodes[nodes[i]], b = g.nodes[nodes[(i + 1) % n]], h = Math.atan2(b[0] - p[0], p[1] - b[1]); if (Math.abs(turnTo(Math.atan2(p[0] - a[0], a[1] - p[1]), h)) > 0.12 || meets.some((s) => gap(s, cum[i]) < 22) || out.some((q) => gap(q.s, cum[i]) < APART)) continue;
        const road = (g.join[nodes[i]].find((e) => e[0] === nodes[(i + 1) % n]) || [])[2]; if (!road) continue; const s = Math.sin(h), k = Math.cos(h), off = S * laneOf(road), x = p[0] + off * k, z = p[1] + off * s, side = (on, by) => [x + on * s + S * by * k, z - on * k + S * by * s], door = side(BUS.door, BUS.wide + 0.75), curb = S * (road.width / 2 + 1.1) - off, post = side(BUS.door + 1.6, Math.abs(curb)); if (road.width >= 14 || places.hit(...door, 0.6) || places.hit(...post, 0.7) || out.some((q) => Math.hypot(q.x - x, q.z - z) < 40)) continue;
        out.push({ i, s: cum[i], x, z, head: h, door, post, name: road.name || "" });
    }
    return out;
}
/** Seconds until a bus at `s` metres of the line stands at stop k, about: its driving and the stops on the way. */
export function comesIn(line, s, k, open = 0) { const at = ((s % line.length) + line.length) % line.length, d = (((line.stops[k].s - at) % line.length) + line.length) % line.length, between = line.stops.filter((q) => { const e = (((q.s - at) % line.length) + line.length) % line.length; return e > 1 && e < d - 1; }).length; return d / PACE + between * DWELL + open; }
/** Where something in the bus is in the town: `on` metres before its middle, `by` metres to the side its door is on. */
export const spotIn = (c, on, by, S = 1) => { const s = Math.sin(c.head), k = Math.cos(c.head); return [c.x + on * s + S * by * k, c.z - on * k + S * by * s]; };
export const SEAT = Object.freeze([0.62, 0.6]), AISLE = Object.freeze([1.55, -0.1]), FLOOR = 0.42;   // where you sit by a window, and where you stand in a headset; the floor above the wheels' ground
/**
 * YOU AND THE BUS, on the page as in a headset: step up to its open door and you are in; ask to get off and it is at the next stop. life() is world/townLife.mjs's or null; b is you, { x, z, head }, whom it moves; spot: SEAT or AISLE.
 * step(dt) returns "on" or "off" the moment you get in or out. words: what there is to say, or "".
 */
export function createRide({ life, b, bell = () => {} }) {
    let on = null, want = false, asked = false, just = null, by = 0, k = -1, words = "", spot = SEAT;
    const S = () => (life().left ? -1 : 1), sit = () => { [b.x, b.z] = spotIn(on, ...spot, S()); }, name = (q) => q.name || "The next stop";
    function off() { const l = life(), c = on, q = l && l.line && c.here >= 0 && l.line.stops[c.here]; if (q) [b.x, b.z] = [q.door[0] + 0.3 * S() * Math.cos(q.head), q.door[1] + 0.3 * S() * Math.sin(q.head)]; else [b.x, b.z] = spotIn(c, BUS.door, BUS.wide + 1.1, S()); b.head = c.head + S() * Math.PI / 2; c.you = false; just = c; on = null; asked = false; words = ""; return "off"; }
    return {
        get on() { return on; }, get asked() { return asked; }, get want() { return want; }, get words() { return words; }, get stop() { return k; }, set spot(v) { spot = v; if (on) sit(); },
        sit, /** You want the bus: the stop nearest to you, or null where none is to be had. */
        call() { const l = life(); if (!l || !l.line) return null; k = l.stopBy(b.x, b.z); want = true; just = null; return l.line.stops[k]; },
        /** You want to get off. */ ask() { if (on && !asked) { asked = true; bell(); } }, /** You are somewhere else altogether. */ leave() { if (on) on.you = false; on = null; want = asked = false; words = ""; just = null; k = -1; },
        step(dt, you) {
            const l = life(); if (!l || !l.line) { if (on) { on = null; asked = false; words = ""; return "off"; } words = ""; return null; }
            if (on) { if (!l.buses.includes(on)) return off(); sit(); if (asked && on.open > 0.5 && on.doors > 0.9) return off(); const q = l.line.stops[on.open > 0 ? on.here : on.stop.k]; words = on.open > 0 ? `${name(q)}. Doors open.` : asked ? `You get off at the next stop: ${name(q)}.` : `Next stop: ${name(q)}`; return null; }
            if (just && (!(just.open > 0) || !l.buses.includes(just))) just = null; const c = l.buses.find((c) => { if (c === just || !(c.open > 1) || c.doors < 0.7) return false; const [x, z] = spotIn(c, BUS.door, BUS.wide + 0.4, S()); return Math.hypot(b.x - x, b.z - z) < (want ? 5 : 1.05); }); if (c) { on = c; c.you = true; want = asked = false; by = 0; sit(); return "on"; }
            k = l.stopBy(b.x, b.z); const q = l.line.stops[k]; if (Math.hypot(q.door[0] - b.x, q.door[1] - b.z) > 6) { by = 0; want = false; words = ""; return null; } if (by === 0) by = dt; else if ((by += dt) >= 1.5) { by = -1.5; l.bring(k, you || b); } /* again every three seconds: while each bus is in sight none can be brought */ const t = l.comes(k); words = t <= 0 ? `The bus is here.${want ? "" : " Step up to its open door."}` : t < 12 ? "The bus is coming." : t < 600 ? `${q.name ? q.name + ": the" : "The"} bus comes in about ${Math.ceil(t / 10) * 10} seconds.` : "The bus is on its way."; return null;
        },
    };
}
