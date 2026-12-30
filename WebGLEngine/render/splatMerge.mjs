// WebGLEngine/render/splatMerge.mjs -- UNNUMBERED (the version is chosen at ship time) -- several scans that stand in one another, drawn as one
//
// 2026-12-30. Where two scans overlap, their splats have to be drawn back to front together. gpu/SplatScene.js did so by sorting them all on the main thread with Array.sort, every frame, and then starting a new draw wherever the next splat
// was another scan's: for two scans that are really mixed, as many draws as half their splats. Here the scans are put, as they stand, into ONE cloud with one renderer (render/SplatRenderer.js): one draw, and the order comes from a worker as a
// single large scan's does (render/splatOrder.mjs). The cloud is made anew only when a scan comes, goes or is another; when one moves or a rig bends it, only its own part is worked out again.
//   a splat's place   through the scan's matrix        its turn   the scan's turn times its own        its size   times the scan's scale
//   its colour by where you stand (SH1): three numbers a channel are a direction, which turns with the scan
// While something moves the order is made on the main thread, exact in every frame; STILL frames after the last move it goes back to the worker.
//
// Matrices are column-major, a turn and one scale and a place (as SplatLayer makes them). Gate: render/splatMerge-selfcheck.mjs.
"use strict";

export const STILL = 30;

/** The scale of a matrix and its turn as (w, x, y, z), the splats' own way round. */
export function turnOf(m) {
    const s = Math.hypot(m[0], m[1], m[2]) || 1, a = m[0] / s, b = m[5] / s, c = m[10] / s, q = [1 + a + b + c, 1 + a - b - c, 1 - a + b - c, 1 - a - b + c], k = q.indexOf(Math.max(...q)), r = 0.5 / Math.sqrt(q[k]);
    const wx = (m[6] - m[9]) / s, wy = (m[8] - m[2]) / s, wz = (m[1] - m[4]) / s, xy = (m[1] + m[4]) / s, xz = (m[8] + m[2]) / s, yz = (m[6] + m[9]) / s;
    const v = [[q[0], wx, wy, wz], [wx, q[1], xy, xz], [wy, xy, q[2], yz], [wz, xz, yz, q[3]]][k];
    return { scale: s, turn: v.map((x) => x * r) };
}

/** Scan `c` { count, positions, scales, rotations } as it stands under `m`, written into `out` from splat `at` on. */
export function place(c, m, out, at) {
    const { scale, turn: [w, x, y, z] } = turnOf(m), p = c.positions, q = c.rotations, P = out.positions, Q = out.rotations;
    for (let i = 0; i < c.count; i++) { const a = i * 3, b = i * 4, A = (at + i) * 3, B = (at + i) * 4, X = p[a], Y = p[a + 1], Z = p[a + 2], qw = q[b], qx = q[b + 1], qy = q[b + 2], qz = q[b + 3];
        P[A] = m[0] * X + m[4] * Y + m[8] * Z + m[12]; P[A + 1] = m[1] * X + m[5] * Y + m[9] * Z + m[13]; P[A + 2] = m[2] * X + m[6] * Y + m[10] * Z + m[14];
        Q[B] = w * qw - x * qx - y * qy - z * qz; Q[B + 1] = w * qx + x * qw + y * qz - z * qy; Q[B + 2] = w * qy - x * qz + y * qw + z * qx; Q[B + 3] = w * qz + x * qy - y * qx + z * qw; }
    for (let i = 0; i < c.count * 3; i++) out.scales[at * 3 + i] = c.scales[i] * scale;
}

/** Nine numbers a splat, (Y, Z, X) for each channel, turned with the scan. */
export function turnSh1(sh, m, out, at) {
    const s = Math.hypot(m[0], m[1], m[2]) || 1;
    for (let i = 0; i < sh.length; i += 3) { const x = -sh[i + 2], y = -sh[i], z = sh[i + 1], o = at * 9 + i; out[o + 2] = -(m[0] * x + m[4] * y + m[8] * z) / s; out[o] = -(m[1] * x + m[5] * y + m[9] * z) / s; out[o + 1] = (m[2] * x + m[6] * y + m[10] * z) / s; }
}

const differs = (a, b, n = 16) => { for (let i = 0; i < n; i++) if (a[i] !== b[i]) return true; return false; };

export class MergedScans {
    /** make: () => a SplatRenderer, for all of them. */
    constructor(make) { this.renderer = make(); this.parts = []; this.still = 0; this.built = 0; }
    /** list: [{ renderer, matrix }], the scans that are seen. Throws when the card cannot hold them all. */
    draw(list, { view, proj, viewport, tanFov }) {
        const R = this.renderer, parts = this.parts, same = list.length === parts.length && list.every((l, i) => parts[i].from === l.renderer && parts[i].data === l.renderer._splatPos);
        if (!same || list.some((l, i) => l.renderer._sh1 && differs(l.matrix, parts[i].matrix, 11))) this._build(list);
        else { let moved = false;
            list.forEach((l, i) => { const k = parts[i]; if (k.moves === l.renderer.moves && !differs(l.matrix, k.matrix)) return; k.matrix.set(l.matrix); k.moves = l.renderer.moves; place(this._cloud(k.from), k.matrix, this.out, k.at); moved = true; });
            if (moved) { R.splatsMoved(); this.still = 0; } else if (++this.still === STILL) R.splatsStill(); }
        R.viewport[0] = viewport[0]; R.viewport[1] = viewport[1]; if (tanFov) R.tanFov = tanFov;
        R.draw(null, view, proj);
    }
    _cloud(r) { return { count: r.count, positions: r._splatPos, scales: r._splatScale, rotations: r._splatRot }; }
    _build(list) {
        const n = list.reduce((s, l) => s + l.renderer.count, 0), out = this.out = { count: n, positions: new Float32Array(n * 3), scales: new Float32Array(n * 3), rotations: new Float32Array(n * 4), colors: new Uint8Array(n * 4), sh1: list.some((l) => l.renderer._sh1) ? new Float32Array(n * 9) : null }; let at = 0;
        this.parts = []; const parts = list.map(({ renderer: r, matrix }) => { place(this._cloud(r), matrix, out, at); out.colors.set(r._splatCol.subarray(0, r.count * 4), at * 4); if (r._sh1) turnSh1(r._sh1, matrix, out.sh1, at); const k = { from: r, data: r._splatPos, moves: r.moves, matrix: Float32Array.from(matrix), at }; at += r.count; return k; });
        this.renderer.load(out); this.renderer.aabb = null; this.parts = parts; this.still = 0; this.built++;      // no bounds: its scans may move
    }
    dispose() { this.renderer.dispose(); this.parts = []; this.out = null; }
}
