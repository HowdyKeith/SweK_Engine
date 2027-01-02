// WebGLEngine/rig/limbCut.mjs
//
// A CREATURE WITH LIMBS CUT OFF, AS PIECES: the body, and one for each cut. render/EntityMeshRenderer.js draws the whole skin once for each piece, by matrices made here, and trims away
// what belongs to the others. gpu/SkeletalAnimator.js and rig/RigSystem.js's MeshRigBridge both use it. Gate: tools/ship/limbCut-selfcheck.mjs.
//
// A joint of the piece has its own matrix. A joint of another piece takes one of this piece's, so that the skin across the cut stays where it was on THIS side and is not pulled along: the
// nearest ancestor in the piece, or else the joint the piece was cut at. And it says so in the one number of a joint matrix that is never used, the last of the fourth column: -1 instead
// of 1. Blended by a corner's weights it is above nought where this piece has the more of it, and the shader throws away what is below. The same line on both sides, so nothing is lost
// or drawn twice. Until 2027-01-02 the limb's drawing showed the whole body again at rest, and a strip of skin from there to the limb.

export class LimbCut {
    /** parents: of every bone, -1 for none. joints: the bone of each joint matrix. */
    constructor(parents, joints) { this.parents = parents; this.joints = joints; this.roots = new Set(); this._from = new Map(); this._out = new Map(); }

    get size() { return this.roots.size; }
    mark(bone) { if (bone > 0 && bone < this.parents.length && !this.roots.has(bone)) { this.roots.add(bone); this._from.clear(); } }
    clear() { this.roots.clear(); this._from.clear(); this._out.clear(); }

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
            let out = this._out.get(r); if (!out) this._out.set(r, out = new Float32Array(real.length));
            this.write(r, real, out); all.push(out);
        }
        return all;
    }
}
