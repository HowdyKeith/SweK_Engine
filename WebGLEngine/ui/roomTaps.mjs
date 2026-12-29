// WebGLEngine/ui/roomTaps.mjs -- 2026-12-28 -- WHAT THE TAPS MEAN when you go round your room with the phone (room-corners.html): the floor, its corners one after another, how high the walls are, then doors, windows and furniture.
//
// The phone says where it is and which way it looks. Only the floor itself needs its eye for surfaces (a hit test); every corner after that is where the middle of the picture meets that floor, so a corner BEHIND A SOFA can be tapped too: aim at where it must be.
// The same with the height: the middle of the picture on the line where a wall meets the ceiling, on the wall that is known by then. A tap shakes the phone: what counts is where it aimed just before (BEFORE).
//   const t = createTaps(); t.aim({ o, d }, hit, at); t.tap(at); t.close(); t.choose("door"); t.undo(); t.step, t.say, t.lines(), t.plan()
// Pure. Gate: tools/ship/roomCorners-selfcheck.mjs.
"use strict";
import { squared, crossed, area, inside } from "../world/roomCorners.mjs";
export const BEFORE = [0.08, 0.35], JOIN = 0.25, FAR = 12;   // seconds before a tap that count; metres from the first corner that close the room; metres off at most
const flat = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), KINDS = { door: "door", window: "window", table: "table", box: "piece of furniture" };

/** Where a look from o along d meets the floor at height y, as [x, z], or null. */
export function onFloor({ o, d }, y) { if (d[1] > -0.03) return null; const t = (y - o[1]) / d[1], p = [o[0] + t * d[0], o[2] + t * d[2]]; return t > 0 && flat(p, [o[0], o[2]]) <= FAR ? p : null; }
/** Which wall a look meets, how far along it and how high above the floor; the first one in its way. */
export function onWall({ o, d }, corners, y) {
    let best = null; for (let i = 0; i < corners.length; i++) { const a = corners[i], b = corners[(i + 1) % corners.length], ex = b[0] - a[0], ez = b[1] - a[1], det = d[0] * ez - d[2] * ex; if (Math.abs(det) < 1e-6) continue; const t = ((a[0] - o[0]) * ez - (a[1] - o[2]) * ex) / det, u = ((a[0] - o[0]) * d[2] - (a[1] - o[2]) * d[0]) / det; if (t > 0.05 && u >= -0.02 && u <= 1.02 && (!best || t < best.t)) best = { t, wall: i, along: Math.max(0, Math.min(1, u)) * Math.hypot(ex, ez), high: o[1] + t * d[1] - y }; } return best;
}

/** floor: how high it is, when that is known from the room before: then it begins with the corners. */
export function createTaps({ floor: from = null } = {}) {
    let step = from === null ? "floor" : "corners", floor = from ?? 0, corners = [], tapped = [], height = 0, openings = [], things = [], kind = "", part = [], cursor = null, trail = [], why = "";
    const at = (p, y = 0) => [p[0], floor + y, p[1]], spot = (i, u) => { const a = corners[i], b = corners[(i + 1) % corners.length], l = flat(a, b); return [a[0] + (b[0] - a[0]) * u / l, a[1] + (b[1] - a[1]) * u / l]; };
    /** The front edge of a thing: its two taps, and what is across it. */
    const front = () => { const [a, b] = part, l = Math.max(0.05, flat(a, b)); return { a, b, l, x: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; }, back = (p) => { const f = front(), z = [-f.x[1], f.x[0]], d = (p[0] - f.a[0]) * z[0] + (p[1] - f.a[1]) * z[1]; return [z[0] * d, z[1] * d, d]; };
    function where(ray, hit) {
        if (step === "floor") return hit && hit.up > 0.9 ? { y: hit.p[1], p: [hit.p[0], hit.p[2]] } : null;
        if (step === "corners") { const p = onFloor(ray, floor); return p && { p, far: flat(p, [ray.o[0], ray.o[2]]) }; }
        if (step === "height") { const w = onWall(ray, corners, floor); return w && w.high > 1.2 && w.high < 12 ? w : null; }
        if (kind === "door" || kind === "window") { const w = onWall(ray, corners, floor); return w && w.high > -0.5 && w.high < height + 0.5 && (!part.length || part[0].wall === w.wall) ? { ...w, high: Math.max(0, Math.min(height, w.high)) } : null; }
        if (kind) { if (part.length < 3) { const p = onFloor(ray, floor); return p && { p }; } const f = front(), w = onWall(ray, [f.a, f.b, [f.b[0] + 1e-9, f.b[1]]], floor); return w && w.wall === 0 && w.high > 0.05 ? { high: Math.min(height, w.high) } : null; } return null;
    }
    const joins = (c) => step === "corners" && corners.length >= 3 && c && flat(c.p, corners[0]) < JOIN;
    /** The middle of where it aimed just before `now`, not the last of it. */
    function steady(now) {
        const t = trail.filter((q) => now - q.at >= BEFORE[0] && now - q.at <= BEFORE[1]).map((q) => q.c); if (t.length < 3) return cursor; const mid = (f) => { const v = t.map(f).sort((a, b) => a - b); return v[v.length >> 1]; }, last = t.at(-1), same = last.wall === undefined || t.every((c) => c.wall === last.wall); if (!same) return cursor;
        const o = { ...last }; if (o.p) o.p = [mid((c) => c.p[0]), mid((c) => c.p[1])]; for (const k of ["y", "along", "high"]) if (o[k] !== undefined) o[k] = mid((c) => c[k]); return o;
    }
    const fresh = () => { trail = []; cursor = null; };
    function close() {
        why = ""; if (step !== "corners" || corners.length < 3) { why = "A room has three corners or more."; return false; } if (crossed(corners)) { why = "Two walls cross. Take the last corner back."; return false; } if (Math.abs(area(corners)) < 0.5) { why = "That is too small for a room."; return false; }
        tapped = corners; corners = squared(corners); step = "height"; fresh(); return true;
    }
    return {
        get step() { return step; }, get kind() { return kind; }, get count() { return corners.length; }, get why() { return why; }, get cursor() { return cursor; }, get floor() { return floor; }, close,
        /** ray: { o, d }; hit: { p, up } where the phone itself sees a surface, or null; at: seconds. */
        aim(ray, hit, now) { cursor = ray ? where(ray, hit) : null; if (cursor) { trail.push({ at: now, c: cursor }); while (trail.length && now - trail[0].at > 0.6) trail.shift(); } else trail = []; return cursor; },
        tap(now) {
            why = ""; const c = cursor && steady(now); if (!c) { why = step === "floor" ? "Aim at bare floor, and move the phone a little from side to side." : step === "corners" ? "Aim down at the floor." : "Aim at the wall."; return false; }
            if (step === "floor") { floor = c.y; step = "corners"; fresh(); return true; }
            if (step === "corners") { if (joins(c)) return close(); if (corners.some((p) => flat(p, c.p) < 0.08)) { why = "There is a corner already."; return false; } if (corners.length >= 60) { why = "That is enough corners."; return false; } corners.push(c.p); fresh(); return true; }
            if (step === "height") { height = c.high; step = "things"; fresh(); return true; }
            if (!kind) { why = "Choose what it is first."; return false; }
            if (kind === "door" || kind === "window") {
                part.push(c); if (part.length === 2) { const [a, b] = part; part = []; const o = { wall: a.wall, kind, from: Math.min(a.along, b.along), to: Math.max(a.along, b.along), low: Math.min(a.high, b.high), high: Math.max(a.high, b.high) }; if (o.to - o.from < 0.15 || o.high - o.low < 0.15) { why = "Tap two corners across from each other, such as the bottom left and the top right."; fresh(); return false; } if (kind === "door" && o.low < 0.3) o.low = 0; openings.push(o); kind = ""; }
            } else if (part.length < 3) { if (part.length === 1 && flat(part[0], c.p) < 0.05) { why = "That is the same place."; return false; } part.push(c.p); if (part.length === 3 && Math.abs(back(c.p)[2]) < 0.05) { part.pop(); why = "Tap how deep it is: away from its front edge."; return false; } }
            else { const f = front(), q = back(part[2]), m = [(f.a[0] + f.b[0] + q[0]) / 2, (f.a[1] + f.b[1] + q[1]) / 2]; things.push({ kind, x: m[0], z: m[1], wide: f.l, deep: Math.abs(q[2]), turn: Math.atan2(f.x[1], f.x[0]), high: c.high }); part = []; kind = ""; }
            fresh(); return true;
        },
        /** No ceiling in sight: so high. */
        high(v = 2.4) { if (step === "height") { height = v; step = "things"; fresh(); } },
        choose(k) { why = ""; if (step === "things" && KINDS[k]) { kind = kind === k ? "" : k; part = []; fresh(); } },
        undo() {
            why = ""; fresh(); if (part.length) part.pop(); else if (kind) kind = ""; else if (step === "things") { if (things.length || openings.length) { if (things.length) things.pop(); else openings.pop(); } else step = "height"; } else if (step === "height") { corners = tapped; step = "corners"; } else if (step === "corners") { if (corners.length) corners.pop(); else if (from === null) step = "floor"; }
        },
        get say() {
            if (step === "floor") return "Move the phone slowly from side to side, aiming at bare floor. When the ring lies on it, tap.";
            if (step === "corners") return !corners.length ? from !== null ? "Walk into the next room. Then its corners, one after another; the first one: aim at it on the floor, and tap." : "Put the ring in a corner of the room, on the floor, and tap. A corner behind furniture: aim at where it must be." : joins(cursor) ? "Tap to close the room." : cursor && cursor.far > 4 ? "Go nearer to it: from here it would be some way off." : corners.length < 3 ? `Corner ${corners.length + 1}: follow the wall to the next one.` : `Corner ${corners.length + 1}, or go back to the first one and tap it.`;
            if (step === "height") return "Aim at the line where a wall meets the ceiling, and tap."; if (!kind) return "The room is there. Add doors, windows and furniture, or finish.";
            if (kind === "door" || kind === "window") return part.length ? `Now the opposite corner of the ${kind}: the top, on the other side.` : `Tap one bottom corner of the ${kind}.`;
            return ["Tap one end of its front edge, down on the floor.", "Tap the other end of its front edge.", "Tap how deep it is: the floor at its back, or at the wall behind it.", "Aim at the top of its front, and tap."][part.length];
        },
        /** How long the wall in hand is, in metres, or 0. */
        get long() { return step === "corners" && corners.length && cursor ? flat(corners.at(-1), cursor.p) : 0; },
        /** What there is to draw, in the phone's own metres: [from, to, colour name]. */
        lines() {
            const out = [], ring = (p, y, r, k) => { for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, b = a + Math.PI / 8; out.push([[p[0] + r * Math.cos(a), y, p[1] + r * Math.sin(a)], [p[0] + r * Math.cos(b), y, p[1] + r * Math.sin(b)], k]); } }, n = corners.length, h = step === "things" ? height : step === "height" && cursor ? cursor.high : 0;
            if (step === "floor") { if (cursor) ring(cursor.p, cursor.y, 0.1, "aim"); return out; }
            for (let i = 0; i < n; i++) { ring(corners[i], floor, 0.05, "corner"); if (i + 1 < n || step !== "corners") out.push([at(corners[i]), at(corners[(i + 1) % n]), "wall"]); if (h) out.push([at(corners[i]), at(corners[i], h), "wall"], [at(corners[i], h), at(corners[(i + 1) % n], h), "wall"]); }
            if (step === "corners" && cursor) { ring(joins(cursor) ? corners[0] : cursor.p, floor, joins(cursor) ? 0.16 : 0.09, "aim"); if (n) out.push([at(corners[n - 1]), at(joins(cursor) ? corners[0] : cursor.p), "aim"]); }
            const pane = (w, u0, u1, y0, y1, k) => { const a = spot(w, u0), b = spot(w, u1); out.push([at(a, y0), at(b, y0), k], [at(b, y0), at(b, y1), k], [at(b, y1), at(a, y1), k], [at(a, y1), at(a, y0), k]); }; for (const o of openings) pane(o.wall, o.from, o.to, o.low, o.high, o.kind);
            const crate = (p, k, hi) => { for (let i = 0; i < 4; i++) { out.push([at(p[i]), at(p[(i + 1) % 4]), k]); if (hi) out.push([at(p[i], hi), at(p[(i + 1) % 4], hi), k], [at(p[i]), at(p[i], hi), k]); } }; for (const t of things) { const C = Math.cos(t.turn), S = Math.sin(t.turn); crate([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [t.x + (x * t.wide * C - z * t.deep * S) / 2, t.z + (x * t.wide * S + z * t.deep * C) / 2]), "thing", t.high); }
            if (step === "things" && kind && (kind === "door" || kind === "window")) { if (cursor) { const p = spot(cursor.wall, cursor.along), c = 0.06; out.push([at(p, cursor.high - c), at(p, cursor.high + c), "aim"], [at(spot(cursor.wall, cursor.along - c), cursor.high), at(spot(cursor.wall, cursor.along + c), cursor.high), "aim"]); if (part.length) pane(cursor.wall, part[0].along, cursor.along, part[0].high, cursor.high, "aim"); } }
            else if (step === "things" && kind) { const p = cursor && cursor.p; if (p) ring(p, floor, 0.07, "aim"); if (part.length === 1) { ring(part[0], floor, 0.04, "thing"); if (p) out.push([at(part[0]), at(p), "aim"]); } else if (part.length >= 2) { const q = part[2] || p; if (q) { const b = back(q), [a, c] = part; crate([a, c, [c[0] + b[0], c[1] + b[1]], [a[0] + b[0], a[1] + b[1]]], "aim", part.length === 3 && cursor ? cursor.high : 0); } } }
            if (step === "height" && cursor) { const p = spot(cursor.wall, cursor.along); out.push([at(p), at(p, cursor.high), "aim"]); } return out;
        },
        /** Null until the walls have a height. */
        plan() { return step === "things" ? { corners: corners.map((c) => [...c]), height, openings: openings.map((o) => ({ ...o })), things: things.map((t) => ({ ...t })) } : null; }, within: (x, z) => inside(corners, x, z),
    };
}
