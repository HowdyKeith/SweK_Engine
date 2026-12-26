// WebGLEngine/ui/handGreeting.mjs -- 2026-12-23. What a hand held up to a camera is doing: offering a palm, offering a fist, pushing it forward, waving, or
// going away. No camera, no page and no clock of its own in here: it is given each picture's hands and the time since the last. avatar-touch.html answers them.
//
// A camera sees no depth, so a push is a hand that GROWS: a fifth bigger than it was within the last second. A hand close to the lens is often lost
// altogether, so one that vanishes while it is growing has arrived too.

export const HAND = Object.freeze({ steady: 0.3, still: 0.45, grow: 1.2, growing: 1.1, within: 1, lost: 0.6, wave: 1.8, swing: 0.45, turns: 3, small: 0.05, rest: 1.2 });
const far = (a, b, aspect) => Math.hypot((a.x - b.x) * aspect, a.y - b.y);

/**
 * One tracked hand as this file needs it, from MediaPipe's 21 picture points and MediaPipeHandTracker's own metric for them:
 * { id, shape: "palm" | "fist" | "other", size, x, y }, sizes in picture heights and x as a mirror shows it. null where there is no hand.
 */
export function readHand(landmarks, metric, aspect = 4 / 3) {
    if (!landmarks || landmarks.length < 21 || !metric) return null;
    const [wrist, index, middle, pinky] = [0, 5, 9, 17].map((i) => landmarks[i]), size = Math.max(far(wrist, middle, aspect), 1.3 * far(index, pinky, aspect));   // a fist pushed at the lens hides its own wrist, so its knuckles count as well
    if (!(size > 0)) return null;
    const up = wrist.y - middle.y > 0.3 * size;   // fingers up: a palm lying on a desk or hanging down offers nothing
    return { id: metric.handedness === "Left" ? "left" : "right", shape: metric.fist ? "fist" : metric.openPalm && up ? "palm" : "other", size, x: 1 - middle.x, y: middle.y };
}

/**
 * update(hands, dt) takes this picture's hands (readHand's, nulls allowed) and says what happened, in order:
 *   { type: "offer", kind: "highfive" | "fistbump", hand }   a palm or a fist is held up and kept still
 *   { type: "touch", kind, hand }                            and is pushed forward
 *   { type: "gone",  kind, hand }                            or taken away
 *   { type: "wave",  hand }
 * One hand at a time: whichever offers first is the one that is followed.
 */
export function createGreeting(opts = {}) {
    const o = { ...HAND, ...opts }, tracks = new Map(); let now = 0, offer = null, quiet = 0;
    const last = (t) => t.seen[t.seen.length - 1];
    const waving = (t) => {
        const pts = t.seen.filter((p) => p.shape === "palm" && now - p.t < o.wave); if (pts.length < 6) return false;
        let turns = 0, way = 0, end = pts[0].x; for (const p of pts) { const d = p.x - end; if (way * d >= 0 && way !== 0) { if (way * d > 0) end = p.x; } else if (Math.abs(d) > o.swing * p.size * 0.75) { if (way) turns++; way = Math.sign(d); end = p.x; } }
        return turns >= o.turns;
    };
    return {
        get offer() { return offer && { kind: offer.kind, hand: offer.hand }; },
        update(hands, dt) {
            now += dt; quiet -= dt; const out = [], say = (type, x) => out.push({ type, ...x });
            for (const h of hands || []) { if (!h || h.size < o.small) continue; let t = tracks.get(h.id); if (!t) tracks.set(h.id, t = { seen: [] }); if (t.seen.length && last(t).t === now) continue; t.seen.push({ ...h, t: now }); }
            for (const [id, t] of tracks) { while (t.seen.length && now - t.seen[0].t > 2.5) t.seen.shift(); if (!t.seen.length) tracks.delete(id); }
            for (const [id, t] of tracks) if (quiet <= 0 && last(t).t === now && waving(t)) { offer = null; quiet = o.rest; t.seen.length = 0; tracks.delete(id); say("wave", { hand: id }); return out; }
            if (offer) {
                const t = tracks.get(offer.hand), who = { kind: offer.kind, hand: offer.hand }, mine = (t ? t.seen : []).filter((p) => p.shape === offer.shape && p.t >= offer.from), p = mine[mine.length - 1];
                const base = mine.filter((q) => p.t - q.t <= o.within).reduce((m, q) => Math.min(m, q.size), Infinity), grown = p ? p.size / base : 0;
                if (p && p.t === now && grown >= o.grow) { offer = null; quiet = o.rest; say("touch", who); }
                else if (!p || now - p.t > (grown >= o.growing && !(t && last(t).t > p.t) ? 0.15 : o.lost)) { offer = null; quiet = o.rest / 2; say(p && grown >= o.growing && !(last(t).t > p.t) ? "touch" : "gone", who); }
                return out;
            }
            if (quiet > 0) return out;
            for (const [id, t] of tracks) {
                const p = last(t); if (p.t !== now || p.shape === "other" || p.y > 0.8) continue;
                const run = []; for (let i = t.seen.length - 1; i >= 0 && t.seen[i].shape === p.shape; i--) run.push(t.seen[i]);
                const held = run.filter((q) => now - q.t <= o.steady), xs = held.map((q) => q.x), ys = held.map((q) => q.y);
                if (now - run[run.length - 1].t < o.steady || held.length < 3 || Math.max(...xs) - Math.min(...xs) > o.still * p.size || Math.max(...ys) - Math.min(...ys) > o.still * p.size) continue;
                offer = { kind: p.shape === "palm" ? "highfive" : "fistbump", shape: p.shape, hand: id, from: now }; say("offer", { kind: offer.kind, hand: id }); break;
            }
            return out;
        },
        reset() { tracks.clear(); offer = null; quiet = 0; },
    };
}

/** A drawn hand for the page's demo and for the gate: 21 picture points of a right palm or fist, `size` picture heights from wrist to middle knuckle. */
export function drawnHand(shape, size, x, y, aspect = 4 / 3, id = "right") {
    const root = { 1: [0.38, -0.28], 5: [0.32, -0.95], 9: [0.05, -1], 13: [-0.18, -0.92], 17: [-0.4, -0.78] }, pts = [[0, 0, 0]]; let i = 1;
    for (const [k, [rx, ry]] of Object.entries(root)) for (let j = 0; j < 4; j++, i++) {
        const l = Math.hypot(rx, ry), thumb = k === "1", straight = 0.27 * j; if (shape === "palm") pts[i] = [rx + (thumb ? 0.75 : 0.35) * straight * (rx / l), ry + (thumb ? 0.8 : 1.1) * straight * (ry / l), 0];
        else pts[i] = thumb ? [rx - 0.12 * j, ry - 0.12 * j, -0.2] : [rx * (1 - 0.05 * j), ry + [0, -0.06, 0.22, 0.36][j], [-0, -0.32, -0.34, -0.12][j]];
    }
    const s = id === "left" ? 1 : -1; return pts.map(([a, b, c]) => ({ x: 1 - (x - (s * a * size) / aspect), y: y + (b + 1) * size, z: (c || 0) * size }));   // x, y is where the middle knuckle is, as a mirror shows it
}
/** The demo: a wave, a high five, a fist bump, and one that is taken away. The hands at a time in seconds, or null once it is over. */
export function demoHands(t, aspect = 4 / 3) {
    const push = (a, b) => 1 + 0.5 * Math.max(0, Math.min(1, (t - a) / (b - a))), h = (id, shape, size, x, y) => [{ id, landmarks: drawnHand(shape, size, x, y, aspect, id) }];
    if (t < 2.2) return h("right", "palm", 0.15, 0.68 + 0.09 * Math.sin(t * 9), 0.42); if (t < 5) return [];
    if (t < 7.4) return h("right", "palm", 0.15 * push(6.9, 7.2), 0.64, 0.4); if (t < 10.4) return [];
    if (t < 12.8) return h("left", "fist", 0.14 * push(12.3, 12.6), 0.38, 0.55); if (t < 15.6) return [];
    if (t < 17) return h("left", "palm", 0.15, 0.36, 0.4); return t < 21 ? [] : null;
}
