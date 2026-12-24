// WebGLEngine/render/flyPaint.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyAvatar-selfcheck.mjs
//
// THE FLY PAINTER (registered before this was written: docs/fly-avatar.md, Round Q). A pose of render/flyBody.mjs becomes pixels with no GPU and no canvas API:
// every primitive is ray-cast only over its own screen box, with a depth buffer; the flat wings are blended over what lies behind them, back to front.
//
//   paintFly(pose, cam, width, height, { bg, omit, exact, depth, tint, stats })   { width, height, data (RGBA bytes, opaque), mask (1 where a primitive was hit), part, parts, covered, hash, depth (null, or with `depth` the distance to the nearest opaque hit per pixel, Infinity for none), stats (null, or with `stats` { prims, rays, hits }: the primitives painted, the ray-primitive tests made over the screen boxes and the writes that landed) }
//   DEFAULT_CAM, TOP_CAM, SIDE_CAM               the cameras the page offers: { az, el, dist, fov, target }
//   fitCam(pose, cam)                            the camera following the body a little and pulling back as it rises and beats its wings
//   hashBytes(bytes)                             a 32-bit FNV-1a fold as 8 hex digits: the same in node and in a page
//
// CAMERA: it orbits `target` at `dist`, `az` from +x towards +y and `el` above the ground plane (radians); `fov` is the vertical field of view. Up is +z, except
// that at a high `el` the picture's up is the way the camera looks along the ground, so a top view has the head at the top.
// One light, fixed in the world; Lambert plus a rim; the eyes and ocelli carry a highlight. No shadows, no ground: the box behind is the background colour.
// Pure arithmetic over numbers: the same bytes in node and in a page. No I/O, no clock, no random source, no DOM.
"use strict";
import { primitivesOf } from "./flyBody.mjs";

export const DEFAULT_CAM = Object.freeze({ az: 0.75, el: 0.50, dist: 7.6, fov: 0.55, target: Object.freeze([-0.35, 0, -0.10]) });
export const TOP_CAM = Object.freeze({ az: Math.PI, el: 1.50, dist: 7.6, fov: 0.55, target: Object.freeze([-0.35, 0, -0.10]) });
export const SIDE_CAM = Object.freeze({ az: Math.PI / 2, el: 0.12, dist: 7.6, fov: 0.55, target: Object.freeze([-0.35, 0, -0.10]) });
export const BG = Object.freeze([5, 7, 13]);   // the colour of the avatar frame behind the page (#05070d)

export function hashBytes(bytes, h = 0x811c9dc5) {
    for (let i = 0; i < bytes.length; i++) { h ^= bytes[i]; h = Math.imul(h, 0x01000193) >>> 0; }
    return (h >>> 0).toString(16).padStart(8, "0");
}

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const LIGHT = norm([0.45, 0.35, 0.82]);
const AMBIENT = 0.34;

function basis(cam) {
    const el = Math.min(Math.max(cam.el, -1.52), 1.52), ce = Math.cos(el);
    const pos = [cam.target[0] + cam.dist * ce * Math.cos(cam.az), cam.target[1] + cam.dist * ce * Math.sin(cam.az), cam.target[2] + cam.dist * Math.sin(el)];
    const f = norm(sub(cam.target, pos)), r = norm(cross(f, [0, 0, 1])), u = cross(r, f);
    return { pos, f, r, u };
}

// the rays of a picture, cached by camera and size (the same camera is asked for every frame of a turn)
let rayKey = "", rayDirs = null;
function raysOf(cam, w, h) {
    const key = `${cam.az},${cam.el},${cam.dist},${cam.fov},${cam.target.join(",")},${w},${h}`;
    if (key === rayKey) return rayDirs;
    const B = basis(cam), th = Math.tan(cam.fov / 2), asp = w / h, d = new Float64Array(w * h * 3);
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
        const x = ((px + 0.5) / w * 2 - 1) * asp * th, y = (1 - (py + 0.5) / h * 2) * th;
        const v = norm([B.f[0] + x * B.r[0] + y * B.u[0], B.f[1] + x * B.r[1] + y * B.u[1], B.f[2] + x * B.r[2] + y * B.u[2]]);
        const i = (py * w + px) * 3; d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2];
    }
    rayKey = key; rayDirs = d; return d;
}

/** The pixel box of a bounding sphere (centre c, radius R) seen from the camera, widened a little: [x0, y0, x1, y1] clipped to the picture, or the whole picture.
 *  The sphere's centre is `th0` off the optical axis and the sphere fills a cone of half-angle `al`; in the image plane (tangent units) the cone reaches from tan(th0 - al) to tan(th0 + al) along the way out from the middle
 *  and tan(al) / cos(th0) across it, which is more than the centre's own size once the field is wide (the first version took the on-axis size times 1.2 and cut an abdomen at a field of 1.05 rad). */
function boxOf(B, c, R, w, h, th) {
    const v = sub(c, B.pos), z = dot(v, B.f), dist = Math.hypot(v[0], v[1], v[2]);
    if (z <= R * 1.05 || dist <= R * 1.05) return [0, 0, w - 1, h - 1];
    const ct = z / dist, th0 = Math.acos(Math.min(1, ct)), al = Math.asin(R / dist);
    if (th0 + al >= 1.5) return [0, 0, w - 1, h - 1];
    const k = (h / 2) / th, sx = w / 2 + dot(v, B.r) / z * k, sy = h / 2 - dot(v, B.u) / z * k;
    const out = Math.tan(th0 + al) - Math.tan(th0), inn = Math.tan(th0) - Math.tan(th0 - al), rho = k * Math.max(out, inn, Math.tan(al) / ct) * 1.1 + 2;
    return [Math.max(0, Math.floor(sx - rho)), Math.max(0, Math.floor(sy - rho)), Math.min(w - 1, Math.ceil(sx + rho)), Math.min(h - 1, Math.ceil(sy + rho))];
}

function lit(color, n, viewDir, shine, rd) {
    const nl = Math.max(0, dot(n, LIGHT)), rim = Math.pow(1 - Math.abs(dot(n, viewDir)), 2) * 0.16;
    let k = AMBIENT + (1 - AMBIENT) * nl + rim, spec = 0;
    if (shine) { const rf = sub(rd, [n[0] * 2 * dot(rd, n), n[1] * 2 * dot(rd, n), n[2] * 2 * dot(rd, n)]); spec = Math.pow(Math.max(0, dot(rf, LIGHT)), 24) * 0.55; }
    return [color[0] * k + spec, color[1] * k + spec, color[2] * k + spec];
}

/** A camera that follows the body a little and pulls back when it rises or beats its wings, so a takeoff and a flight stay in the picture: the target moves with the body (the height by 0.55), the distance grows with the height and the stroke. */
export function fitCam(pose, cam = DEFAULT_CAM) {
    const z = Math.max(0, pose.bodyZ), st = Math.max(0, pose.wingStroke);
    return { az: cam.az, el: cam.el, fov: cam.fov, target: [cam.target[0] + pose.bodyX, cam.target[1] + pose.bodyY, cam.target[2] + 0.55 * pose.bodyZ], dist: cam.dist * (1 + 0.12 * z + 0.10 * st) };
}

let zbuf = new Float64Array(0), cbuf = new Float64Array(0);

/** Paint a pose. `cam` defaults to DEFAULT_CAM. The picture is opaque; `mask` marks the pixels a primitive covers (a wing counts). `omit` is a list of part-name prefixes left out (a way to see the picture without the wings); `exact` tests every primitive against every pixel with no bounding boxes (slow: the oracle the gate compares the boxed picture with, which must be the same bytes); `depth` also returns the distance to the nearest opaque hit at each pixel (a wing does not write it); `part` is, per pixel, 0 for the background or 1 + the index in `parts` of the part that is nearest there (a wing, which is drawn over what is behind it, counts as the wing). */
export function paintFly(pose, cam = DEFAULT_CAM, width = 160, height = 160, { bg = BG, omit = null, exact = false, depth = false, tint = null, stats = false } = {}) {
    const w = width | 0, h = height | 0, B = basis(cam), th = Math.tan(cam.fov / 2), dirs = raysOf(cam, w, h), n = w * h;
    const base = omit ? primitivesOf(pose).filter((q) => !omit.some((o) => q.part.startsWith(o))) : primitivesOf(pose);
    // ROUND R (docs/fly-avatar-r.md, RB1): `tint` is { "<part name>": [r, g, b, amount] }, the part's own colour moved `amount` (0 to 1) of the way to (r, g, b) before it is lit. With no tint the bytes are the old bytes.
    const prims = tint ? base.map((q) => { const t = Object.hasOwn(tint, q.part) ? tint[q.part] : null; return t ? { ...q, color: [q.color[0] + (t[0] - q.color[0]) * t[3], q.color[1] + (t[1] - q.color[1]) * t[3], q.color[2] + (t[2] - q.color[2]) * t[3]] } : q; }) : base;
    let nRays = 0, nHits = 0;   // ROUND R (RD1): the work done, which does not depend on the host the way a clock does
    if (zbuf.length < n) { zbuf = new Float64Array(n); cbuf = new Float64Array(n * 3); }
    const zb = zbuf, rgb = cbuf, mask = new Uint8Array(n), part = new Uint8Array(n), parts = [];
    const pid = (name) => { const g = name.split(":")[0]; let k = parts.indexOf(g); if (k < 0) { k = parts.length; parts.push(g); } return k + 1; };
    zb.fill(Infinity, 0, n);
    for (let i = 0; i < n; i++) { rgb[i * 3] = bg[0] / 255; rgb[i * 3 + 1] = bg[1] / 255; rgb[i * 3 + 2] = bg[2] / 255; }
    const O = B.pos, ox = O[0], oy = O[1], oz = O[2], plates = [], boxFor = exact ? () => [0, 0, w - 1, h - 1] : (c, R) => boxOf(B, c, R, w, h, th);
    for (const q of prims) {
        if (q.kind === "plate") { plates.push(q); continue; }
        const pq = pid(q.part);
        if (q.kind === "ell") {
            const a = q.a, a0 = a[0], a1 = a[1], a2 = a[2], i0 = 1 / dot(a0, a0), i1 = 1 / dot(a1, a1), i2 = 1 / dot(a2, a2);
            const ocx = ox - q.c[0], ocy = oy - q.c[1], ocz = oz - q.c[2];
            const al0 = (ocx * a0[0] + ocy * a0[1] + ocz * a0[2]) * i0, al1 = (ocx * a1[0] + ocy * a1[1] + ocz * a1[2]) * i1, al2 = (ocx * a2[0] + ocy * a2[1] + ocz * a2[2]) * i2;
            const C = al0 * al0 + al1 * al1 + al2 * al2 - 1, R = Math.sqrt(Math.max(1 / i0, 1 / i1, 1 / i2));
            const [x0, y0, x1, y1] = boxFor(q.c, R); nRays += (x1 - x0 + 1) * (y1 - y0 + 1);
            for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
                const idx = py * w + px, di = idx * 3, dx = dirs[di], dy = dirs[di + 1], dz = dirs[di + 2];
                const b0 = (dx * a0[0] + dy * a0[1] + dz * a0[2]) * i0, b1 = (dx * a1[0] + dy * a1[1] + dz * a1[2]) * i1, b2 = (dx * a2[0] + dy * a2[1] + dz * a2[2]) * i2;
                const A = b0 * b0 + b1 * b1 + b2 * b2, Bq = al0 * b0 + al1 * b1 + al2 * b2, disc = Bq * Bq - A * C;
                if (disc < 0) continue;
                const t = (-Bq - Math.sqrt(disc)) / A;
                if (!(t > 0) || t >= zb[idx]) continue;
                const q0 = al0 + t * b0, q1 = al1 + t * b1, q2 = al2 + t * b2;
                const nn = norm([q0 * a0[0] * i0 + q1 * a1[0] * i1 + q2 * a2[0] * i2, q0 * a0[1] * i0 + q1 * a1[1] * i1 + q2 * a2[1] * i2, q0 * a0[2] * i0 + q1 * a1[2] * i1 + q2 * a2[2] * i2]);
                const d = [dx, dy, dz], c = lit(q.color, nn, [-dx, -dy, -dz], q.shine, d);
                zb[idx] = t; rgb[di] = c[0]; rgb[di + 1] = c[1]; rgb[di + 2] = c[2]; mask[idx] = 1; part[idx] = pq; nHits++;
            }
        } else {   // capsule
            const p0 = q.p0, p1 = q.p1, bax = p1[0] - p0[0], bay = p1[1] - p0[1], baz = p1[2] - p0[2], baba = bax * bax + bay * bay + baz * baz, r = q.r, rr = r * r;
            const oax = ox - p0[0], oay = oy - p0[1], oaz = oz - p0[2], baoa = bax * oax + bay * oay + baz * oaz, oaoa = oax * oax + oay * oay + oaz * oaz;
            const o1x = ox - p1[0], o1y = oy - p1[1], o1z = oz - p1[2], o1o1 = o1x * o1x + o1y * o1y + o1z * o1z, C = baba * oaoa - baoa * baoa - rr * baba;
            const mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2], R = Math.sqrt(baba) / 2 + r;
            const [x0, y0, x1, y1] = boxFor(mid, R); nRays += (x1 - x0 + 1) * (y1 - y0 + 1);
            for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
                const idx = py * w + px, di = idx * 3, dx = dirs[di], dy = dirs[di + 1], dz = dirs[di + 2];
                const bard = bax * dx + bay * dy + baz * dz, rdoa = dx * oax + dy * oay + dz * oaz;
                const a = baba - bard * bard, b = baba * rdoa - baoa * bard;
                let t = -1;
                if (a > 1e-12) {
                    const hh = b * b - a * C;
                    if (hh >= 0) {
                        const tt = (-b - Math.sqrt(hh)) / a, y = baoa + tt * bard;
                        if (y > 0 && y < baba) t = tt;
                        else {
                            const bb = y <= 0 ? rdoa : dx * o1x + dy * o1y + dz * o1z, cc = (y <= 0 ? oaoa : o1o1) - rr, h2 = bb * bb - cc;
                            if (h2 > 0) t = -bb - Math.sqrt(h2);
                        }
                    }
                } else {   // the ray runs along the axis: the nearer cap
                    for (const e of [p0, p1]) { const ex = ox - e[0], ey = oy - e[1], ez = oz - e[2], bb = dx * ex + dy * ey + dz * ez, cc = ex * ex + ey * ey + ez * ez - rr, h2 = bb * bb - cc; if (h2 > 0) { const tt = -bb - Math.sqrt(h2); if (t < 0 || tt < t) t = tt; } }
                }
                if (!(t > 0) || t >= zb[idx]) continue;
                const px3 = ox + dx * t, py3 = oy + dy * t, pz3 = oz + dz * t, s = Math.min(1, Math.max(0, ((px3 - p0[0]) * bax + (py3 - p0[1]) * bay + (pz3 - p0[2]) * baz) / baba));
                const nn = norm([px3 - (p0[0] + bax * s), py3 - (p0[1] + bay * s), pz3 - (p0[2] + baz * s)]);
                const col = lit(q.color, nn, [-dx, -dy, -dz], 0, [dx, dy, dz]);
                zb[idx] = t; rgb[di] = col[0]; rgb[di + 1] = col[1]; rgb[di + 2] = col[2]; mask[idx] = 1; part[idx] = pq; nHits++;
            }
        }
    }
    // the wings, far to near, over what is behind them
    plates.sort((p, q) => { const a = Math.hypot(p.c[0] - ox, p.c[1] - oy, p.c[2] - oz), b = Math.hypot(q.c[0] - ox, q.c[1] - oy, q.c[2] - oz); return b - a; });
    for (const q of plates) {
        const pq = pid(q.part);
        const Lu = Math.hypot(q.u[0], q.u[1], q.u[2]), Lv = Math.hypot(q.v[0], q.v[1], q.v[2]), un = [q.u[0] / Lu, q.u[1] / Lu, q.u[2] / Lu], vn = [q.v[0] / Lv, q.v[1] / Lv, q.v[2] / Lv];
        const [x0, y0, x1, y1] = boxFor(q.c, Math.max(Lu, Lv)); nRays += (x1 - x0 + 1) * (y1 - y0 + 1);
        const on = (q.c[0] - ox) * q.n[0] + (q.c[1] - oy) * q.n[1] + (q.c[2] - oz) * q.n[2];
        const k = 0.78 + 0.22 * Math.abs(dot(q.n, LIGHT)), a = q.alpha, ia = 1 - a, cr = q.color[0] * k * a, cg = q.color[1] * k * a, cb = q.color[2] * k * a;
        for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
            const idx = py * w + px, di = idx * 3, dx = dirs[di], dy = dirs[di + 1], dz = dirs[di + 2], dn = dx * q.n[0] + dy * q.n[1] + dz * q.n[2];
            if (Math.abs(dn) < 1e-9) continue;
            const t = on / dn;
            if (!(t > 0) || t >= zb[idx]) continue;
            const rx = ox + dx * t - q.c[0], ry = oy + dy * t - q.c[1], rz = oz + dz * t - q.c[2], uu = (rx * un[0] + ry * un[1] + rz * un[2]) / Lu, vv = (rx * vn[0] + ry * vn[1] + rz * vn[2]) / Lv;
            if (uu * uu + vv * vv > 1) continue;
            rgb[di] = rgb[di] * ia + cr; rgb[di + 1] = rgb[di + 1] * ia + cg; rgb[di + 2] = rgb[di + 2] * ia + cb; mask[idx] = 1; part[idx] = pq; nHits++;
        }
    }
    const data = new Uint8ClampedArray(n * 4); let covered = 0;
    for (let i = 0; i < n; i++) {
        data[i * 4] = Math.round(Math.min(1, Math.max(0, rgb[i * 3])) * 255); data[i * 4 + 1] = Math.round(Math.min(1, Math.max(0, rgb[i * 3 + 1])) * 255);
        data[i * 4 + 2] = Math.round(Math.min(1, Math.max(0, rgb[i * 3 + 2])) * 255); data[i * 4 + 3] = 255; covered += mask[i];
    }
    return { width: w, height: h, data, mask, part, parts, covered, hash: hashBytes(data), depth: depth ? Float64Array.from(zb.subarray(0, n)) : null, stats: stats ? { prims: prims.length, rays: nRays, hits: nHits } : null };
}
