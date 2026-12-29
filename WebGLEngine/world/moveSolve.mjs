// WebGLEngine/world/moveSolve.mjs -- 2026-12-27 -- WHAT SOMEBODY DID IN FRONT OF A CAMERA, AS A MOVE ANY AVATAR CAN DO. Keith: "Avatar copies my moves".
//
// The body tracker (face/MediaPipePoseTracker.js) sees 33 points of a body in every picture, in metres about the hips, each picture on its own: they tremble, they lean as the camera does, and nothing in
// them knows of a floor. This makes a move of them, in this order:
//   steady      every point is smoothed over the pictures round it, the ones that were seen well counting for more, and a point that jumps for one picture is left out
//   upright     a camera that looks up or down has everybody leaning. Whoever stands straight stands upright, and the whole move is turned by what that takes
//   the way     where the body is in the room follows from where it is in the picture and how large it is there
//   planted     a foot that is down and still is held where it is, and the body is moved by what that corrects, so that nothing slides
//   in the air  both feet over the floor for a moment is a jump
// Everything is told as directions, and as lengths in legs (hip to ankle), so that it fits a body of any build: world/moveBody.mjs puts it on one.
//   solve       a whole recording, looking forward and back: this is what is kept
//   createLive  one picture after another, as they come: rougher, for it cannot look ahead
//
// The way of going about it, planted feet pulled to their median and let go gently, the floor found from the lower foot, hips turned by hips and shoulders together, is mov2rig's (scripts/solve.py and
// constraints.py, github.com/dextune/mov2rig, MIT, (c) 2026 DEXTUNE), written anew for these points and for a body of any build. WHAT ONE CAMERA CANNOT KNOW: how far off a limb is, and what is hidden
// behind the body; the tracker guesses both. Nothing here imports anything. Gate: tools/ship/townMoves-selfcheck.mjs.
"use strict";

export const RATE = 30, LONGEST = 120;   // pictures a second of a kept move, and the most seconds of one
/** Where each thing is in a pose, a row of SIZE numbers. X and Y of a part are its own left and up. The left is the body's own. x is to the body's left as it faces +z, y up. */
export const AT = Object.freeze({ root: 0, hips: 3, chest: 9, head: 15, arm: [21, 33], foot: [45, 56] }), SIZE = 67;   // an arm: upper, fore, hand, palm. a foot: ball, dir, knee, and out (x z), the way that is outward for it
const WAYS = Object.freeze([3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 48, 51, 59, 62]);   // the directions among them, three numbers each
const HALF = 0.145, ANKLE = 0.115;   // half the way between the hips, and the height of an ankle, in legs, of the body the tracker was made on

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), soft = (k) => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a, or = [0, 1, 0]) => { const l = len(a); return l > 1e-6 ? [a[0] / l, a[1] / l, a[2] / l] : or; }, off = (a, n) => plus(a, n, -dot(a, n));   // off: what of a is square to n
const at = (P, i) => [P[3 * i], P[3 * i + 1], P[3 * i + 2]], middle = (list, q = 0.5) => { const s = [...list].sort((a, b) => a - b); return s.length ? s[clamp(Math.round(q * (s.length - 1)), 0, s.length - 1)] : 0; };
/** a and b, square to each other: y is kept, x gives way. */
const square = (x, y) => { const v = unit(y); return [unit(off(x, v), [1, 0, 0]), v]; };

/** Rows of `wide` numbers, each smoothed over its neighbours (a Gaussian, `sigma` rows). weigh(i, column) says how much a row counts. */
export function smooth(rows, n, wide, sigma, weigh = null) {
    if (!(sigma > 0.2)) return rows; const r = Math.ceil(3 * sigma), k = Array.from({ length: r + 1 }, (_, i) => Math.exp(-0.5 * (i / sigma) ** 2)), out = new Float64Array(rows.length);
    for (let c = 0; c < wide; c++) for (let i = 0; i < n; i++) { let s = 0, w = 0; for (let j = Math.max(0, i - r); j <= Math.min(n - 1, i + r); j++) { const q = k[Math.abs(i - j)] * (weigh ? weigh(j, c) : 1); s += q * rows[j * wide + c]; w += q; } out[i * wide + c] = w > 0 ? s / w : rows[i * wide + c]; } return out;
}
/** Stretches of true, first and last. */
export function spans(on) { const out = []; let from = -1; for (let i = 0; i <= on.length; i++) { if (i < on.length && on[i]) { if (from < 0) from = i; } else if (from >= 0) { out.push([from, i - 1]); from = -1; } } return out; }

// ---- one picture
/** The tracker's own axes to these: x to the right of the picture, which is the left of whoever faces it; y up; z to the camera. swap: the picture is a mirror's. */
const LEFT = [0, 4, 5, 6, 1, 2, 3, 8, 7, 10, 9, ...Array.from({ length: 22 }, (_, i) => 11 + (i ^ 1))];
/** How large a body is in a picture: dots to the metre, from how the points lie in it and how they lie in the room. */
export function scaleIn(w, i, wide, high) {
    let mx = 0, my = 0, ux = 0, uy = 0, a = 0, b = 0; for (let k = 0; k < 33; k++) { mx += w[k][0] / 33; my += w[k][1] / 33; ux += i[k][0] * wide / 33; uy += i[k][1] * high / 33; }
    for (let k = 0; k < 33; k++) { const x = w[k][0] - mx, y = w[k][1] - my; a += x * x + y * y; b += x * (i[k][0] * wide - ux) + y * (i[k][1] * high - uy); } return a > 1e-9 ? Math.max(1, b / a) : 1;
}
const turned = (p, [ca, sa, cb, sb]) => { const y = p[1] * ca - p[2] * sa, z = p[1] * sa + p[2] * ca; return [p[0] * cb - y * sb, p[0] * sb + y * cb, z]; };
/** How far a body leans, to the camera and sideways, and how far its back stoops beyond that, when it stands straight; null when it does not. */
function lean(P, legs) {
    const sh = mid(at(P, 11), at(P, 12)), hip = mid(at(P, 23), at(P, 24)); let a = sub(sh, hip); if (legs) {
        for (const k of [0, 1]) { const h = at(P, 23 + k), n = at(P, 25 + k), f = at(P, 27 + k); if (dot(unit(sub(n, h)), unit(sub(f, n))) < 0.94 || dot(unit(a), unit(sub(h, n))) < 0.84) return null; } a = sub(sh, mid(at(P, 27), at(P, 28))); }
    const b = sub(sh, hip), fore = Math.atan2(a[2], a[1]); return len(a) > 0.1 && a[1] > 0.5 * len(a) ? [fore, Math.atan2(a[0], a[1]), Math.atan2(b[2], b[1]) - fore] : null;
}
const FRESH = () => ({ leg: 0.77, toe: 0.03, heel: 0.03, ankle: 0.09, nod: 0, stoop: 0 });
/** What of a pose can be read from one picture's points: how everything is turned. out: SIZE numbers. seen(k): how well a point is seen, 0 to 1. */
function read(P, seen, own, out, o = 0, legs = true) {
    const put = (k, v) => { out[o + k] = v[0]; out[o + k + 1] = v[1]; out[o + k + 2] = v[2]; }, L = (i) => at(P, i), sh = unit(sub(L(11), L(12)), [1, 0, 0]), hp = unit(sub(L(23), L(24)), [1, 0, 0]), seen9 = unit(sub(mid(L(11), L(12)), mid(L(23), L(24)))), spine = [...seen9], front = cross(sh, seen9); if (own.stoop) { const c = Math.cos(own.stoop), s = Math.sin(own.stoop); for (const i of [0, 1, 2]) spine[i] = seen9[i] * c - front[i] * s; }   // the tracker has a straight back stoop
    let [cx, cy] = square(sh, spine); const up = unit(plus([spine[0] * 0.6, spine[1] * 0.6, spine[2] * 0.6], [0, 1, 0], 0.4 * Math.max(0, spine[1]))), [hx, hy] = legs ? square(plus([0.72 * hp[0], 0.72 * hp[1], 0.72 * hp[2]], sh, 0.28), up) : square(unit([1 + 0.35 * (sh[0] - 1), 0, 0.35 * sh[2]]), [0, 1, 0]);
    { const h = unit(off(hx, cy), cx), c = dot(h, cx); if (legs && c < 0.6) { const side = unit(off(cx, h), cross(cy, h)); cx = plus([0.6 * h[0], 0.6 * h[1], 0.6 * h[2]], side, 0.8); } } const cz = cross(cx, cy);   // a chest turns some fifty degrees on the hips and no more: beyond that the tracker has taken one shoulder for the other
    put(AT.hips, hx); put(AT.hips + 3, hy); put(AT.chest, cx); put(AT.chest + 3, cy);
    // the head: from the ears to the nose. It follows the chest where neither is seen
    { const w = soft((Math.min(seen(0), Math.max(seen(7), seen(8))) - 0.2) / 0.4); let x = unit(sub(L(7), L(8)), cx), f = unit(off(sub(L(0), mid(L(7), L(8))), x), cz); const c = Math.cos(own.nod), s = Math.sin(own.nod), y0 = cross(f, x); f = plus([f[0] * c, f[1] * c, f[2] * c], y0, -s); f = unit(plus([f[0] * w, f[1] * w, f[2] * w], cz, 1 - w), cz); x = unit(plus([x[0] * w, x[1] * w, x[2] * w], cx, 1 - w), cx);
        const a = dot(f, cz); if (a < 0.2) f = unit(plus(unit(off(f, cz), cx).map((v) => 0.98 * v), cz, 0.2), cz); const z = f, xx = unit(off(x, z), cx); put(AT.head, xx); put(AT.head + 3, cross(z, xx)); }
    for (const k of [0, 1]) {
        const s = AT.arm[k], S = L(11 + k), E = L(13 + k), W = L(15 + k), up1 = unit(sub(E, S), [0, -1, 0]), fore = unit(sub(W, E), up1), index = L(19 + k), pinky = L(17 + k), tip = unit(sub(mid(index, pinky), W), fore); put(s, up1); put(s + 3, fore);
        const c = dot(tip, fore), hand = c > 0.45 ? tip : unit(plus(unit(off(tip, fore), up1).map((v) => 0.893 * v), fore, 0.45), fore); put(s + 6, hand); const a = sub(index, pinky), n = k ? cross(a, hand) : cross(hand, a); put(s + 9, unit(n, cz));   // out of the palm
    }
    if (!legs) return; const hz = cross(hx, hy);
    for (const k of [0, 1]) {
        const s = AT.foot[k], H = L(23 + k), K = L(25 + k), A = L(27 + k), heel = L(29 + k), toe = L(31 + k), d = sub(toe, heel), flat = unit([d[0], 0, d[2]], unit([hz[0], 0, hz[2]], [0, 0, 1])), rise = clamp(((toe[1] - own.toe) - (heel[1] - own.heel)) / Math.max(0.12, len(d)), -0.95, 0.95), tip = Math.sign(rise) * Math.max(0, Math.abs(rise) - 0.12) / 0.88, c = Math.sqrt(1 - tip * tip); put(s + 3, [flat[0] * c, tip, flat[2] * c]);
        const line = unit(sub(A, H), [0, -1, 0]), bend = off(sub(K, H), line), ahead = unit(plus([hz[0], 0, hz[2]], flat), hz); put(s + 6, unit(off(plus([bend[0] / own.leg, bend[1] / own.leg, bend[2] / own.leg], ahead, 0.09), line), hz)); const w = k ? -1 : 1, q = Math.hypot(hx[0], hx[2]) || 1; out[o + s + 9] = w * hx[0] / q; out[o + s + 10] = w * hx[2] / q;
    }
}
/** How high the lowest of a foot is, over the sole, in the tracker's metres about the hips. */
const soleOf = (P, k, own) => Math.min(P[3 * (27 + k) + 1] - own.ankle, P[3 * (29 + k) + 1] - own.heel, P[3 * (31 + k) + 1] - own.toe), ballOf = (P, k) => { const a = at(P, 27 + k), t = at(P, 31 + k); return [a[0] + 0.72 * (t[0] - a[0]), 0, a[2] + 0.72 * (t[2] - a[2])]; };
/** Directions of length one, and the two of each part square to each other. */
export function tidy(p, o = 0) {
    for (const k of WAYS) { const l = Math.hypot(p[o + k], p[o + k + 1], p[o + k + 2]); if (l > 1e-6) { p[o + k] /= l; p[o + k + 1] /= l; p[o + k + 2] /= l; } else p[o + k + 1] = 1; }
    for (const k of [AT.hips, AT.chest, AT.head]) { const [x] = square([p[o + k], p[o + k + 1], p[o + k + 2]], [p[o + k + 3], p[o + k + 4], p[o + k + 5]]); p[o + k] = x[0]; p[o + k + 1] = x[1]; p[o + k + 2] = x[2]; }
    for (const f of AT.foot) { const l = Math.hypot(p[o + f + 9], p[o + f + 10]) || 1; p[o + f + 9] /= l; p[o + f + 10] /= l; } return p;
}
/** Standing with the arms down, facing +z. */
export function standing() {
    const p = new Float64Array(SIZE); p[1] = 1; for (const k of [3, 9, 15]) { p[k] = 1; p[k + 4] = 1; }
    for (const k of [0, 1]) { const s = k ? -1 : 1, a = AT.arm[k], f = AT.foot[k]; p.set([0.13 * s, -0.99, 0, 0.09 * s, -0.98, 0.16, 0.05 * s, -0.98, 0.16, -s, 0, 0.1], a); p.set([1.05 * HALF * s, 0, 0.1, 0.13 * s, 0, 0.99, 0.08 * s, 0, 1, s, 0], f); } return tidy(p);
}

// ---- a whole recording
/**
 * frames: [{ t, w, i }]: seconds, the 33 points in metres ([x, y, z, how well seen], as the tracker gives them) and the same in the picture (0 to 1), or w null where nobody was found. wide, high: the
 * picture in dots. swap: it is a mirror's. Gives { rate, n, legs, data }, data n rows of SIZE; throws, in words for whoever filmed, when there is nothing to make a move of.
 */
export function solve(frames, { wide = 640, high = 480, swap = false, rate = RATE } = {}) {
    let seen = frames.filter((f) => f && f.w && f.i && f.w.length >= 33 && Number.isFinite(f.t)); if (seen.length < 8) throw new Error("nobody could be seen in it"); if (seen[seen.length - 1].t - seen[0].t > LONGEST) seen = seen.filter((f) => f.t - seen[0].t <= LONGEST);
    const t0 = seen[0].t, n = Math.floor((seen[seen.length - 1].t - t0) * rate) + 1; if (n < 0.4 * rate) throw new Error("it is too short: half a second at least"); if (seen.length < 0.3 * frames.length) throw new Error("the person is out of the picture for most of it");
    // a point that is off for one picture and back in the next: where it was between the two, and not to be relied on
    seen = seen.map((f, k) => { const a = seen[k - 1], b = seen[k + 1]; if (!a || !b || b.t - a.t > 0.2) return f; let w = f.w; for (let m = 0; m < 33; m++) if (len(sub(f.w[m], a.w[m])) > 0.2 && len(sub(f.w[m], b.w[m])) > 0.2 && len(sub(a.w[m], b.w[m])) < 0.12) { if (w === f.w) w = [...w]; w[m] = [...mid(a.w[m], b.w[m]), 0]; } return w === f.w ? f : { ...f, w }; });
    // even steps of time; the tracker's axes to ours
    const P = new Float64Array(99 * n), V = new Float64Array(33 * n), G = new Float64Array(n).fill(1), S = new Float64Array(n), C = new Float64Array(2 * n), flip = swap ? -1 : 1;
    for (let f = 0, j = 0; f < n; f++) {
        const t = t0 + f / rate; while (j < seen.length - 2 && seen[j + 1].t <= t) j++; const a = seen[j], b = seen[Math.min(j + 1, seen.length - 1)], k = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 0, gap = b.t - a.t > 0.25 ? 0.15 : 1, mix = (p, q) => p + (q - p) * k, one = (q) => (q.scale ||= scaleIn(q.w, q.i, wide, high));
        for (let m = 0; m < 33; m++) { const g = swap ? LEFT[m] : m; P[99 * f + 3 * m] = flip * mix(a.w[g][0], b.w[g][0]); P[99 * f + 3 * m + 1] = -mix(a.w[g][1], b.w[g][1]); P[99 * f + 3 * m + 2] = -mix(a.w[g][2], b.w[g][2]); V[33 * f + m] = clamp(Math.min(a.w[g][3] ?? 1, b.w[g][3] ?? 1), 0, 1); }
        G[f] = gap; S[f] = mix(one(a), one(b)); for (const c of [0, 1]) C[2 * f + c] = (c ? -1 : flip) * (mix((a.i[23][c] + a.i[24][c]) / 2, (b.i[23][c] + b.i[24][c]) / 2) - 0.5) * (c ? high : wide);
    }
    const weigh = (j, c) => 0.02 + G[j] * V[33 * j + Math.floor(c / 3)] ** 2, near = smooth(P, n, 99, 0.032 * rate, weigh), far = smooth(P, n, 99, 0.06 * rate, weigh); for (let i = 2; i < near.length; i += 3) near[i] = far[i]; P.set(near);   // how far off a thing is trembles most
    const row = (f) => P.subarray(99 * f, 99 * f + 99), all = Array.from({ length: n }, (_, f) => f);
    const legs = [25, 26, 27, 28].every((m) => middle(all.map((f) => V[33 * f + m])) > 0.45), own = FRESH();
    // upright
    const leans = all.map((f) => lean(row(f), legs)).filter(Boolean); let tilt = [1, 0, 1, 0], deg = [0, 0]; if (legs && leans.length >= Math.max(6, 0.08 * n)) own.stoop = clamp(middle(leans.map((l) => l[2])), -0.35, 0.35); if (leans.length >= Math.max(6, 0.08 * n)) { const a = clamp(middle(leans.map((l) => l[0])), -0.45, 0.45), b = clamp(middle(leans.map((l) => l[1])), -0.2, 0.2); tilt = [Math.cos(-a), Math.sin(-a), Math.cos(b), Math.sin(b)]; deg = [a, b].map((v) => Math.round(v * 573) / 10); }
    for (let i = 0; i < P.length; i += 3) P.set(turned([P[i], P[i + 1], P[i + 2]], tilt), i);
    if (legs) { own.leg = middle(all.flatMap((f) => [0, 1].map((k) => { const p = row(f), h = at(p, 23 + k), m = at(p, 25 + k); return len(sub(h, m)) + len(sub(m, at(p, 27 + k))); }))); const low = all.map((f) => { const p = row(f), k = p[3 * 31 + 1] < p[3 * 32 + 1] ? 0 : 1; return [p[3 * (27 + k) + 1] - p[3 * (31 + k) + 1], p[3 * (29 + k) + 1] - p[3 * (31 + k) + 1]]; }); own.ankle = own.toe + clamp(middle(low.map((l) => l[0]), 0.4), 0.02, 0.12); own.heel = own.toe + clamp(middle(low.map((l) => l[1]), 0.4), -0.04, 0.06); }
    own.leg = clamp(own.leg, 0.4, 1.3);
    { const nods = all.map((f) => { const p = row(f), y = unit(sub(mid(at(p, 11), at(p, 12)), mid(at(p, 23), at(p, 24)))); return Math.asin(clamp(dot(unit(sub(at(p, 0), mid(at(p, 7), at(p, 8)))), y), -1, 1)); }); own.nod = clamp(middle(nods), -0.6, 0.6); }
    const data = new Float64Array(SIZE * n), g = SIZE; for (const f of all) read(row(f), (m) => V[33 * f + m], own, data, g * f, legs);
    // hips, chest and head turn slowly, palms more slowly still: they are made of points that lie close together
    const calm = (from, wide9, s) => { const part = new Float64Array(wide9 * n); for (const f of all) for (let c = 0; c < wide9; c++) part[wide9 * f + c] = data[g * f + from + c]; const o = smooth(part, n, wide9, s * rate); for (const f of all) for (let c = 0; c < wide9; c++) data[g * f + from + c] = o[wide9 * f + c]; };
    calm(AT.hips, 6, 0.07); calm(AT.chest, 6, 0.05); calm(AT.head, 6, 0.06); for (const a of AT.arm) { calm(a, 6, 0.02); calm(a + 6, 3, 0.05); calm(a + 9, 3, 0.09); } for (const f of AT.foot) { calm(f + 3, 3, 0.07); calm(f + 6, 3, 0.08); calm(f + 9, 2, 0.12); }
    if (!legs) { const still = standing(); for (const f of all) { data.set(still.subarray(0, 3), g * f); data.set(still.subarray(AT.foot[0]), g * f + AT.foot[0]); tidy(data, g * f); } return { rate, n, legs, data, tilt: deg, planted: [[], []] }; }

    // the way through the room: a thing twice as far off is half as large
    const ss = smooth(S, n, 1, 0.3 * rate), quiet = smooth(S, n, 1, 0.7 * rate), focal = 0.8 * Math.max(wide, high), way = new Float64Array(3 * n), pic = new Float64Array(2 * n); for (const f of all) { way.set(turned([C[2 * f] / ss[f], C[2 * f + 1] / ss[f], -focal / ss[f]], tilt), 3 * f); pic.set([C[2 * f] / quiet[f], C[2 * f + 1] / quiet[f]], 2 * f); }
    { const a = smooth(way, n, 3, 0.06 * rate), z = smooth(way, n, 3, 0.25 * rate); for (let i = 0; i < 3 * n; i++) way[i] = i % 3 === 2 ? z[i] : a[i]; }
    // the floor, the feet over it, and whether both are off it
    const soles = [0, 1].map((k) => all.map((f) => soleOf(row(f), k, own))), lowest = smooth(Float64Array.from(all, (f) => Math.min(soles[0][f], soles[1][f])), n, 1, 0.04 * rate), over = all.map((f) => pic[2 * f + 1] + lowest[f]), w2 = Math.round(1.1 * rate), floor = smooth(Float64Array.from(all, (f) => middle(over.slice(Math.max(0, f - w2), f + w2 + 1), 0.3)), n, 1, 0.3 * rate), high9 = all.map((f) => over[f] - floor[f]), air = new Float64Array(n);
    for (const [a, b] of spans(high9.map((h) => h > 0.045))) if (b - a + 1 >= 0.1 * rate && b - a + 1 <= rate && Math.max(...high9.slice(a, b + 1)) > 0.075 && a > 0 && b < n - 1) for (let f = a; f <= b; f++) air[f] = high9[f] - 0.045 * (1 - Math.sin(Math.PI * (f - a + 1) / (b - a + 2)));
    const flight = smooth(air, n, 1, 0.03 * rate), Q = new Float64Array(3 * n), F = [0, 1].map(() => new Float64Array(3 * n));
    for (const f of all) { Q.set([way[3 * f], -lowest[f] + flight[f], way[3 * f + 2]], 3 * f); for (const k of [0, 1]) { const b = ballOf(row(f), k), toe = row(f)[3 * (31 + k) + 1] - own.toe - lowest[f]; F[k].set([Q[3 * f] + b[0], Math.max(0, toe - 0.02) + flight[f], Q[3 * f + 2] + b[2]], 3 * f); } }
    // planted: down, and still. It must be stiller to be thought so than to go on being thought so
    const planted = [0, 1].map((k) => {
        const v = all.map((f) => { const a = Math.max(0, f - 1), b = Math.min(n - 1, f + 1), s = rate / Math.max(1, b - a), p = (q) => { const r = ballOf(row(q), k); return [pic[2 * q] + r[0], pic[2 * q + 1] + row(q)[3 * (31 + k) + 1], r[2]]; }, d = sub(p(b), p(a)); return Math.hypot(d[0], d[1], 0.35 * d[2]) * s; }), on = []; let was = false;
        for (const f of all) { const up = soles[k][f] - lowest[f] + flight[f]; was = up < (was ? 0.06 : 0.04) && v[f] < (was ? 0.5 : 0.28); on.push(was); } const got = spans(on).filter(([a, b]) => b - a + 1 >= 0.12 * rate), out = []; for (const s of got) { const l = out[out.length - 1]; if (l && s[0] - l[1] <= 0.1 * rate && Math.hypot(F[k][3 * s[0]] - F[k][3 * l[1]], F[k][3 * s[0] + 2] - F[k][3 * l[1] + 2]) < 0.05) l[1] = s[1]; else out.push([...s]); } return out;
    });
    const spot = planted.map((list, k) => list.map(([a, b]) => { const cut = Math.floor((b - a) * 0.12), of = (c) => middle(all.slice(a + cut, b + 1 - cut).map((f) => F[k][3 * f + c])); return [of(0), of(2)]; }));
    for (const [i, [a, b]] of planted[1].entries()) for (const [j, [c, d]] of planted[0].entries()) if (Math.min(b, d) > Math.max(a, c)) { const p = spot[0][j], q = spot[1][i], dx = p[0] - q[0], dz = p[1] - q[1], l = Math.hypot(dx, dz), want = 0.15; if (l < want) { const f = Math.max(a, c), ox = data[g * f + AT.hips], oz = data[g * f + AT.hips + 2], m = l > 0.05 ? [dx / l, dz / l] : [ox, oz], e = want - l; if (c > a) { p[0] += e * m[0]; p[1] += e * m[1]; } else { q[0] -= e * m[0]; q[1] -= e * m[1]; } } }   // two feet are not in one place: the one that comes later goes beside the other
    // what each foot is moved by: all of it while it is planted, and from one to the next while it swings
    const shift = [0, 1].map((k) => { const e = new Float64Array(2 * n), L = planted[k], ends = L.map(([a, b], i) => [a, b, spot[k][i][0] - F[k][3 * a], spot[k][i][1] - F[k][3 * a + 2], spot[k][i][0] - F[k][3 * b], spot[k][i][1] - F[k][3 * b + 2]]); for (const f of all) { const i = L.findIndex(([, b]) => f <= b), q = i < 0 ? null : ends[i], p = i < 0 ? ends[ends.length - 1] : ends[i - 1]; if (q && f >= q[0]) e.set([spot[k][i][0] - F[k][3 * f], spot[k][i][1] - F[k][3 * f + 2]], 2 * f); else if (p && q) { const u = soft((f - p[1]) / (q[0] - p[1])); e.set([p[4] + (q[2] - p[4]) * u, p[5] + (q[3] - p[5]) * u], 2 * f); } else if (q) e.set([q[2], q[3]], 2 * f); else if (p) e.set([p[4], p[5]], 2 * f); } return e; });
    const down = [0, 1].map((k) => { const o = new Float64Array(n); for (const [a, b] of planted[k]) o.fill(1, a, b + 1); return smooth(o, n, 1, 0.09 * rate); }), pull = new Float64Array(2 * n); for (const f of all) { const a = down[0][f] + 1e-3, b = down[1][f] + 1e-3; for (const c of [0, 1]) pull[2 * f + c] = (a * shift[0][2 * f + c] + b * shift[1][2 * f + c]) / (a + b); } const drawn = smooth(pull, n, 2, 0.12 * rate);
    const L = own.leg, x0 = Q[0] + drawn[0], z0 = Q[2] + drawn[1], high1 = new Float64Array(n);
    for (const [k, list] of planted.entries()) for (const [a, b] of list) {   // a planted foot does not turn either, unless whoever stands on it spins
        const s = AT.foot[k], yaw = all.slice(a, b + 1).map((f) => Math.atan2(data[g * f + s + 3], data[g * f + s + 5])), m0 = yaw[yaw.length >> 1], rel = yaw.map((y) => Math.atan2(Math.sin(y - m0), Math.cos(y - m0))), spin = middle(rel, 0.95) - middle(rel, 0.05) > 0.6, y1 = m0 + middle(rel), mx = middle(all.slice(a, b + 1).map((f) => data[g * f + s + 9])), mz = middle(all.slice(a, b + 1).map((f) => data[g * f + s + 10])), ease = 0.12 * rate;
        for (let f = Math.max(0, Math.round(a - ease)); f <= Math.min(n - 1, b + ease); f++) { const w = f < a ? soft(1 - (a - f) / ease) : f > b ? soft(1 - (f - b) / ease) : 1, o = g * f + s; data[o + 9] += w * (mx - data[o + 9]); data[o + 10] += w * (mz - data[o + 10]); if (!spin) { const h = Math.hypot(data[o + 3], data[o + 5]), dx = data[o + 3] + w * (Math.sin(y1) * h - data[o + 3]), dz = data[o + 5] + w * (Math.cos(y1) * h - data[o + 5]); data[o + 3] = dx; data[o + 5] = dz; } }
    }
    for (const f of all) {
        const o = g * f; data[o] = (Q[3 * f] + drawn[2 * f] - x0) / L; data[o + 2] = (Q[3 * f + 2] + drawn[2 * f + 1] - z0) / L; let y = (Q[3 * f + 1] - own.ankle) / L;
        for (const k of [0, 1]) { const s = o + AT.foot[k]; data[s] = (F[k][3 * f] + shift[k][2 * f] - x0) / L; data[s + 1] = F[k][3 * f + 1] / L; data[s + 2] = (F[k][3 * f + 2] + shift[k][2 * f + 1] - z0) / L; }
        tidy(data, o); for (const k of [0, 1]) y = Math.min(y, highest(data, o, k)); high1[f] = y;
    }
    const s1 = smooth(high1, n, 1, 0.035 * rate); for (const f of all) data[g * f + 1] = Math.min(s1[f], high1[f] + 0.02); return { rate, n, legs, data, tilt: deg, planted };
}
/** How high the hips can be over a foot that is where it is, with the leg straight. */
function highest(p, o, k) { const s = o + AT.foot[k], w = k ? -1 : 1, x = p[o] + w * HALF * p[o + 3] - (p[s] - 0.17 * p[s + 3]), z = p[o + 2] + w * HALF * p[o + 5] - (p[s + 2] - 0.17 * p[s + 5]), up = p[s + 1] - 0.17 * p[s + 4]; return up + Math.sqrt(Math.max(0.09, 0.993 ** 2 - x * x - z * z)); }

// ---- as it happens
/** Smooths a number that comes bit by bit: hard while it is still, hardly while it moves fast (the 1-euro filter, G. Casiez and others, CHI 2012). */
function euro(slow, quick) { let x = null, v = 0; return (now, dt) => { if (x === null) { x = now; return x; } const a = (hz) => 1 - Math.exp(-2 * Math.PI * hz * dt); v += a(1.2) * ((now - x) / dt - v); x += a(slow + quick * Math.abs(v)) * (now - x); return x; }; }
/** Copies as it happens. feed() is given one picture's points as the tracker has them and gives a pose, or null when nobody is seen. */
export function createLive({ swap = false } = {}) {
    const flip = swap ? -1 : 1, own = FRESH(), P = new Float64Array(99), seen = new Float64Array(33), one = Array.from({ length: 99 }, (_, i) => (i % 3 === 2 ? euro(1.1, 1.6) : euro(1.7, 3))), scale = euro(0.5, 0.002), cx = euro(1.5, 3), leans = [], nods = [], floors = [], still = standing();
    let last = null, tilt = [1, 0, 1, 0], pitch = 0, roll = 0, count = 0, legs = null, hold = [null, null], was = [null, null], ease = [[0, 0], [0, 0]], root = [0, 0], from = null, legsFor = 0; const out = new Float64Array(SIZE);
    return {
        get legs() { return !!legs; }, get tilt() { return [pitch, roll].map((v) => v * 180 / Math.PI); }, get down() { return hold.map(Boolean); },
        feed({ t, w, i }, wide, high) {
            if (!w || w.length < 33) return null; const dt = last === null ? 1 / 30 : clamp(t - last, 0.004, 0.2); if (last !== null && t <= last) return out; last = t; count++; const raw = [];
            for (let m = 0; m < 33; m++) { const q = w[swap ? LEFT[m] : m]; raw.push([flip * q[0], -q[1], -q[2]]); seen[m] += (count < 2 ? 1 : 1 - Math.exp(-8 * dt)) * (clamp(q[3] ?? 1, 0, 1) - seen[m]); }
            for (let m = 0; m < 33; m++) { const q = turned(raw[m], tilt); for (const c of [0, 1, 2]) P[3 * m + c] = one[3 * m + c](q[c], dt); }
            const has = Math.min(seen[25], seen[26], seen[27], seen[28]) > (legs ? 0.3 : 0.55); legsFor = has === !!legs ? 0 : legsFor + dt; if (legs === null || legsFor > 0.6) { legs = has; legsFor = 0; hold = [null, null]; was = [null, null]; ease = [[0, 0], [0, 0]]; }
            { const l = count > 5 && lean(P, legs); if (l) { leans.push([l[0] + pitch, l[1] + roll, l[2]]); if (leans.length > 240) leans.shift(); if (leans.length > 12) { const k = leans.length < 40 ? 0.15 : 0.02; pitch += k * (clamp(middle(leans.map((q) => q[0])), -0.45, 0.45) - pitch); roll += k * (clamp(middle(leans.map((q) => q[1])), -0.2, 0.2) - roll); if (legs) own.stoop += k * (clamp(middle(leans.map((q) => q[2])), -0.35, 0.35) - own.stoop); tilt = [Math.cos(-pitch), Math.sin(-pitch), Math.cos(roll), Math.sin(roll)]; } } }
            { const y = unit(sub(mid(at(P, 11), at(P, 12)), mid(at(P, 23), at(P, 24)))); nods.push(Math.asin(clamp(dot(unit(sub(at(P, 0), mid(at(P, 7), at(P, 8)))), y), -1, 1))); if (nods.length > 240) nods.shift(); if (nods.length > 10) own.nod += 0.05 * (clamp(middle(nods), -0.6, 0.6) - own.nod); }
            if (legs) { const len9 = [0, 1].map((k) => len(sub(at(P, 23 + k), at(P, 25 + k))) + len(sub(at(P, 25 + k), at(P, 27 + k)))); own.leg += 0.03 * ((len9[0] + len9[1]) / 2 - own.leg); }
            read(P, (m) => seen[m], own, out, 0, legs); if (!legs) { out.set(still.subarray(0, 3)); out.set(still.subarray(AT.foot[0]), AT.foot[0]); from = null; root = [0, 0]; return tidy(out); }
            const s = scale(scaleIn(w, i, wide, high), dt), px = cx(flip * ((i[23][0] + i[24][0]) / 2 - 0.5) * wide / s, dt), L = own.leg, soles = [soleOf(P, 0, own), soleOf(P, 1, own)], lowest = Math.min(...soles), pz = -0.8 * Math.max(wide, high) / s; if (!from) from = [px, pz];
            // in the air: the lower foot over where the lower foot has been for the last two seconds
            const over = -((i[23][1] + i[24][1]) / 2 - 0.5) * high / s + lowest; floors.push(over); if (floors.length > 60) floors.shift(); const up = floors.length > 15 ? over - middle(floors, 0.35) : 0, air = up > 0.08 && up < 0.8 ? up : 0, x = px - from[0], z = pz - from[1], S = [0, 1].map((k) => { const b = ballOf(P, k); return [x + b[0], z + b[2]]; });
            for (const k of [0, 1]) { const v = was[k] ? Math.hypot(S[k][0] - was[k][0], 0.4 * (S[k][1] - was[k][1])) / dt : 9, on = !air && soles[k] - lowest < (hold[k] ? 0.075 : 0.045) && v < (hold[k] ? 0.75 : 0.35), now = [S[k][0] + ease[k][0], S[k][1] + ease[k][1]]; was[k] = S[k]; if (on && !hold[k]) hold[k] = now; else if (hold[k] && (!on || Math.hypot(now[0] - hold[k][0], now[1] - hold[k][1]) > 0.3)) { ease[k] = [hold[k][0] - S[k][0], hold[k][1] - S[k][1]]; hold[k] = null; } if (hold[k]) ease[k] = [hold[k][0] - S[k][0], hold[k][1] - S[k][1]]; else { const e = Math.exp(-5 * dt); ease[k] = [root[0] + (ease[k][0] - root[0]) * e, root[1] + (ease[k][1] - root[1]) * e]; } }
            const n = hold.filter(Boolean).length, want = n ? [0, 1].map((c) => ((hold[0] ? ease[0][c] : 0) + (hold[1] ? ease[1][c] : 0)) / n) : root, r = 1 - Math.exp(-7 * dt); root = [root[0] + r * (want[0] - root[0]), root[1] + r * (want[1] - root[1])];
            out[0] = (x + root[0]) / L; out[1] = (-lowest + air - own.ankle) / L; out[2] = (z + root[1]) / L; for (const k of [0, 1]) { const o = AT.foot[k]; out[o] = (S[k][0] + ease[k][0]) / L; out[o + 1] = hold[k] ? 0 : (Math.max(0, P[3 * (31 + k) + 1] - own.toe - lowest - 0.02) + air) / L; out[o + 2] = (S[k][1] + ease[k][1]) / L; }
            tidy(out); for (const k of [0, 1]) out[1] = Math.min(out[1], highest(out, 0, k)); return out;
        },
    };
}

// ---- what is done with a move
/** The pose at `t` seconds, between the two rows round it. */
export function poseAt(move, t, out = new Float64Array(SIZE)) { const f = clamp(t * move.rate, 0, move.n - 1), a = Math.min(move.n - 1, Math.floor(f)), b = Math.min(move.n - 1, a + 1), k = f - a, d = move.data; for (let c = 0; c < SIZE; c++) out[c] = d[a * SIZE + c] + (d[b * SIZE + c] - d[a * SIZE + c]) * k; return tidy(out); }
export const lasts = (move) => (move.n - 1) / move.rate;
/** a turning into b: 0 is a, 1 is b. */
export function mixPose(a, b, k, out = new Float64Array(SIZE)) { for (let c = 0; c < SIZE; c++) out[c] = a[c] + (b[c] - a[c]) * k; return tidy(out); }
/** The same with left and right changed over. */
export function mirrored(p, out = new Float64Array(SIZE)) {
    const m = (to, from) => { out[to] = -p[from]; out[to + 1] = p[from + 1]; out[to + 2] = p[from + 2]; }; m(0, 0); for (const k of [3, 9, 15]) { out[k] = p[k]; out[k + 1] = -p[k + 1]; out[k + 2] = -p[k + 2]; m(k + 3, k + 3); }
    for (const [a, b] of [[0, 1], [1, 0]]) { for (let c = 0; c < 12; c += 3) m(AT.arm[a] + c, AT.arm[b] + c); for (let c = 0; c < 9; c += 3) m(AT.foot[a] + c, AT.foot[b] + c); out[AT.foot[a] + 9] = -p[AT.foot[b] + 9]; out[AT.foot[a] + 10] = p[AT.foot[b] + 10]; } return out;
}
/** Which way the hips face, 0 for +z, toward +x. */
export const facing = (p) => Math.atan2(p[4] * p[8] - p[5] * p[7], p[3] * p[7] - p[4] * p[6]);

// ---- on file
const FINE = 4000;
const to64 = (bytes) => { let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
/** A move as text: a small JSON with the numbers in it as 16-bit ones. */
export function writeMove(move, name = "move") { const q = new Uint8Array(2 * move.n * SIZE), v = new DataView(q.buffer); for (let i = 0; i < move.n * SIZE; i++) v.setInt16(2 * i, clamp(Math.round(move.data[i] * FINE), -32767, 32767), true); return JSON.stringify({ swek: "move", v: 1, name: String(name).slice(0, 60), rate: move.rate, n: move.n, wide: SIZE, legs: !!move.legs, data: to64(q) }); }
/** And back. Throws, in words, on anything else. */
export function readMove(text) {
    let j = null; try { j = JSON.parse(text); } catch (e) {} if (!j || j.swek !== "move" || typeof j.data !== "string") throw new Error("that is not a move of SweK's"); if (j.v !== 1 || j.wide !== SIZE) throw new Error("that move is of another version of SweK");
    const n = j.n | 0, rate = +j.rate; if (!(n >= 2 && n <= LONGEST * 60 + 2 && rate >= 5 && rate <= 60)) throw new Error("that move is broken"); let s = ""; try { s = atob(j.data); } catch (e) { throw new Error("that move is broken"); } if (s.length !== 2 * n * SIZE) throw new Error("that move is broken: some of it is missing");
    const b = Uint8Array.from(s, (c) => c.charCodeAt(0)), v = new DataView(b.buffer), data = new Float64Array(n * SIZE); for (let i = 0; i < data.length; i++) data[i] = v.getInt16(2 * i, true) / FINE; for (let f = 0; f < n; f++) tidy(data, f * SIZE); return { name: String(j.name || "move").slice(0, 60), rate, n, legs: !!j.legs, data };
}

// ---- in letters, for friends: how somebody stands this moment, five times a second
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", TOLD = Object.freeze([3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 48, 51, 59, 62]);
export const POSE = /^[A-Za-z0-9_-]{50}$/;
const two = (v) => { const q = clamp(Math.round((v + 4) * 511.5), 0, 4095); return ABC[q >> 6] + ABC[q & 63]; }, un = (s, i) => (ABC.indexOf(s[i]) * 64 + ABC.indexOf(s[i + 1])) / 511.5 - 4;
/** 50 letters: the height of the hips, both feet from under them, and eighteen directions (the sphere folded out to a square, as in world/townHands.mjs). */
export function tellPose(p) {
    let s = two(p[1]); for (const f of AT.foot) s += two(p[f] - p[0]) + two(p[f + 1]) + two(p[f + 2] - p[2]);
    for (const k of TOLD) { const l = Math.abs(p[k]) + Math.abs(p[k + 1]) + Math.abs(p[k + 2]) || 1; let u = p[k] / l, w = p[k + 1] / l; if (p[k + 2] < 0) { const a = (1 - Math.abs(w)) * (u < 0 ? -1 : 1), b = (1 - Math.abs(u)) * (w < 0 ? -1 : 1); u = a; w = b; } s += ABC[Math.round((u + 1) * 31.5)] + ABC[Math.round((w + 1) * 31.5)]; } return s;
}
/** And back, with the hips over 0 0; null for anything else. */
export function hearPose(s) {
    if (!POSE.test(String(s || ""))) return null; const p = new Float64Array(SIZE); p[1] = un(s, 0); AT.foot.forEach((f, k) => { for (const c of [0, 1, 2]) p[f + c] = un(s, 2 + 6 * k + 2 * c); });
    TOLD.forEach((k, i) => { let u = ABC.indexOf(s[14 + 2 * i]) / 31.5 - 1, w = ABC.indexOf(s[15 + 2 * i]) / 31.5 - 1; const z = 1 - Math.abs(u) - Math.abs(w); if (z < 0) { const a = (1 - Math.abs(w)) * (u < 0 ? -1 : 1), b = (1 - Math.abs(u)) * (w < 0 ? -1 : 1); u = a; w = b; } p[k] = u; p[k + 1] = w; p[k + 2] = z; }); AT.foot.forEach((f, k) => { p[f + 9] = (k ? -1 : 1) * p[3]; p[f + 10] = (k ? -1 : 1) * p[5]; }); return tidy(p);
}
