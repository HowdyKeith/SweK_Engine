// WebGLEngine/rig/limbCut.mjs
//
// A CREATURE WITH LIMBS CUT OFF, AS PIECES: the body, and one for each cut. render/EntityMeshRenderer.js draws the whole skin once for each piece, by matrices made here, and trims away
// what belongs to the others. gpu/SkeletalAnimator.js and rig/RigSystem.js's MeshRigBridge both use it. Gate: tools/ship/limbCut-selfcheck.mjs.
//
// A joint of the piece has its own matrix. A joint of another piece takes one of this piece's, so that the skin across the cut stays where it was on THIS side and is not pulled along: the
// nearest ancestor in the piece, or else the joint the piece was cut at. And it says so in the one number of a joint matrix that is never used, the last of the fourth column: -1 instead
// of 1. Blended by a corner's weights it is above nought where this piece has the more of it, and the shader throws away what is below. The same line on both sides, so nothing is lost
// or drawn twice. Until 2027-01-02 the limb's drawing showed the whole body again at rest, and a strip of skin from there to the limb.
//
// AND CLOSED. Skin has no inside: trimmed, both ends were open tubes. Which pieces a corner belongs to never changes, only where it is, so the line of the cut is found once, in the mesh at rest
// (`rims`): on every edge it crosses, between which two corners and how far along. Each frame those points go where the two corners go (`capsOf`), and each closed rim gets a lid: flesh, and bone in the
// middle of it. The lid is in the plane of its rim as near as the rim has one.

export class LimbCut {
    /** parents: of every bone, -1 for none. joints: the bone of each joint matrix. */
    constructor(parents, joints) { this.parents = parents; this.joints = joints; this.roots = new Set(); this._from = new Map(); this._out = new Map(); this._rims = new Map(); }

    get size() { return this.roots.size; }
    mark(bone) { if (bone > 0 && bone < this.parents.length && !this.roots.has(bone)) { this.roots.add(bone); this._from.clear(); this._rims.clear(); } }
    clear() { this.roots.clear(); this._from.clear(); this._out.clear(); this._rims.clear(); }

    /** The piece a bone is in: the cut nearest above it, or -1 for the body. */
    pieceOf(bone) { for (let b = bone; b >= 0; b = this.parents[b]) if (this.roots.has(b)) return b; return -1; }

    /** For each joint the joint whose matrix it takes in this piece's drawing; null for a piece with no joint of its own. */
    _table(piece) {
        let t = this._from.get(piece); if (t !== undefined) return t;
        const of = this.joints.map((b) => this.pieceOf(b)), at = new Map(this.joints.map((b, j) => [b, j])), first = of.indexOf(piece);
        t = first < 0 ? null : this.joints.map((bone, j) => {
            if (of[j] === piece) return j;
            for (let b = this.parents[bone]; b >= 0; b = this.parents[b]) if (at.has(b) && of[at.get(b)] === piece) return at.get(b);
            return at.get(piece) ?? first;
        });
        this._from.set(piece, t); return t;
    }

    /** One piece's matrices into `out` from the joints' own; `other` is what the joints of the other pieces carry, 1 to have them drawn with it. */
    write(piece, real, out, other = -1) {
        const t = this._table(piece); if (!t) return false;
        for (let j = 0; j < t.length; j++) { const o = j * 16, s = t[j] * 16; for (let k = 0; k < 15; k++) out[o + k] = real[s + k]; out[o + 15] = t[j] === j ? 1 : other; }
        return true;
    }

    /** The matrices of every limb that is off, one array for each; `gone(joint)` leaves out a limb that is gone whole. */
    limbs(real, gone = () => false) {
        const all = [];
        for (const r of this.roots) {
            const t = this._table(r); if (!t || t.every((from, j) => from !== j || gone(j))) continue;
            let out = this._out.get(r); if (!out) { this._out.set(r, out = new Float32Array(real.length)); out.piece = r; }
            this.write(r, real, out); all.push(out);
        }
        return all;
    }

    /** The rims of one piece in `mesh` (its `positions`, `indices`, `jointsData` and `weightsData`), found the first time. */
    rims(piece, mesh) {
        let all = this._rims.get(piece);
        if (!all) this._rims.set(piece, all = rimsOf(mesh, this.joints.map((b) => this.pieceOf(b) === piece)));
        return all;
    }

    /** One piece's lids, where `mats`, its own matrices, put them, as corners of triangles pushed on `out`. None if the piece is drawn untrimmed. */
    caps(mesh, mats, out, look = FLESH) {
        let trimmed = false; for (let i = 15; i < mats.length; i += 16) if (mats[i] < 0) { trimmed = true; break; }
        if (trimmed) capsOf(this.rims(mats.piece ?? -1, mesh), mesh, mats, out, look);
        return out;
    }
}

/** What is under the skin: its color, and that of the bone in the middle. Under the light the colors count as they are, so neither is bright enough to glow. */
export const FLESH = Object.freeze({ flesh: [0.42, 0.045, 0.035], core: [0.62, 0.57, 0.46] }), METAL = Object.freeze({ flesh: [0.1, 0.1, 0.11], core: [0.5, 0.28, 0.1] });
/** The bone's share of the lid, across. */
const CORE = 0.3;
/** A rim whose ends are nearer than this share of its length is a ring with a hole in its skin; one further open is the edge of a sheet, a cape or a fin, which has no inside. */
const GAP = 0.25;
export const CAP_FLOATS = 9;   // place, normal, color

/** A loaded mesh keeps its corners by one name, a built one (gpu/autoSpineRig.js) by another. */
const placesOf = (mesh) => mesh.positions || mesh._rawPositions;

/** Where the skin passes from the piece (`mine`, by joint) to another: closed lines of points, each a corner of the piece, one outside it, and how far between them. */
export function rimsOf(mesh, mine) {
    const P = placesOf(mesh), I = mesh.indices || mesh._rawIndices, Jt = mesh.jointsData, W = mesh.weightsData; if (!P || !I || !Jt || !W) return [];
    const n = P.length / 3, side = new Float32Array(n); let big = 0;
    for (let v = 0; v < n; v++) for (let k = 0; k < 4; k++) side[v] += mine[Jt[v * 4 + k]] ? W[v * 4 + k] : -W[v * 4 + k];
    for (const x of P) big = Math.max(big, Math.abs(x));
    // Corners that lie on one another, as at the seam of a texture, are one place.
    const fine = 1e5 / (big || 1), points = new Map(), at = (a, b) => {
        const t = side[a] / (side[a] - side[b]), p = [0, 1, 2].map((k) => P[a * 3 + k] + (P[b * 3 + k] - P[a * 3 + k]) * t), key = p.map((x) => Math.round(x * fine)).join();
        if (!points.has(key)) points.set(key, { a, b, t, p, to: [] }); return points.get(key);
    };
    for (let i = 0; i + 2 < I.length; i += 3) {
        const c = [I[i], I[i + 1], I[i + 2]], inside = c.filter((v) => side[v] >= 0), out = c.filter((v) => side[v] < 0); if (!inside.length || !out.length) continue;
        const u = at(inside[0], out[0]), v = at(inside[inside.length - 1], out[out.length - 1]); if (u !== v) { u.to.push(v); v.to.push(u); }
    }
    const all = [], walk = (from) => { const line = [from]; for (let q = from, next; (next = q.to.pop()); q = next) { next.to.splice(next.to.indexOf(q), 1); if (next === from) return { line, closed: true }; line.push(next); } return { line, closed: false }; };
    const far = (p, q) => Math.hypot(p.p[0] - q.p[0], p.p[1] - q.p[1], p.p[2] - q.p[2]);
    for (const ends of [true, false]) for (const p of points.values()) while (ends ? p.to.length % 2 : p.to.length) {      // the open lines from their ends first
        const { line, closed } = walk(p); let long = 0; for (let i = 1; i < line.length; i++) long += far(line[i - 1], line[i]);
        if (line.length > 2 && (closed || far(line[0], line[line.length - 1]) < GAP * long)) all.push(line);
    }
    return all;
}

/** The lids of `rims`, posed by `mats`: triangles onto `out`, CAP_FLOATS a corner. */
export function capsOf(rims, mesh, mats, out, { flesh, core } = FLESH) {
    const P = placesOf(mesh), Jt = mesh.jointsData, W = mesh.weightsData;
    const put = (v, by, q) => { for (let k = 0; k < 4; k++) { const w = W[v * 4 + k] * by, o = Jt[v * 4 + k] * 16; if (w) for (let c = 0; c < 3; c++) q[c] += w * (mats[o + c] * P[v * 3] + mats[o + 4 + c] * P[v * 3 + 1] + mats[o + 8 + c] * P[v * 3 + 2] + mats[o + 12 + c]); } };
    for (const line of rims) {
        const at = line.map(({ a, b, t }) => { const q = [0, 0, 0]; put(a, 1 - t, q); put(b, t, q); return q; }), mid = [0, 0, 0], up = [0, 0, 0]; let all = 0;
        at.forEach((p, i) => { const q = at[(i + 1) % at.length], l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); all += l; for (let k = 0; k < 3; k++) { mid[k] += l * (p[k] + q[k]) / 2; const u = (k + 1) % 3, v = (k + 2) % 3; up[k] += p[u] * q[v] - p[v] * q[u]; } });
        if (!(all > 0)) continue;
        for (let k = 0; k < 3; k++) mid[k] /= all;
        const size = Math.hypot(...up) || 1; for (let k = 0; k < 3; k++) up[k] /= size;
        // the lid looks away from the piece: to where the skin that is cut off begins
        const { a, b } = line[0], p = [0, 0, 0], q = [0, 0, 0]; put(a, 1, p); put(b, 1, q); if (up[0] * (q[0] - p[0]) + up[1] * (q[1] - p[1]) + up[2] * (q[2] - p[2]) < 0) for (let k = 0; k < 3; k++) up[k] = -up[k];
        const inner = at.map((p) => p.map((x, k) => mid[k] + (x - mid[k]) * CORE)), corner = (p, c) => out.push(p[0], p[1], p[2], up[0], up[1], up[2], c[0], c[1], c[2]);
        at.forEach((p, i) => { const j = (i + 1) % at.length; corner(mid, core); corner(inner[i], core); corner(inner[j], core); corner(inner[i], flesh); corner(p, flesh); corner(at[j], flesh); corner(inner[i], flesh); corner(at[j], flesh); corner(inner[j], flesh); });
    }
}
