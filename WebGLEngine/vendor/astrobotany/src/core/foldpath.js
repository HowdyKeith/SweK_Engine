// The way of one vertex when a plant folds: out along a straight line and home again. It is carried by a slice of a four-dimensional ball (mode 2 of
// turn4() in src/motion.js): a point that sits on its pivot in the fourth dimension, l away from the vertex, is seen to push it out to
// sqrt(l^2 + w^2 sin^2) and to let it come home. So the vertex gets a pivot of its own, straight behind the way it has to go.
const { abs, hypot, sqrt } = Math
/** Let vertex i go by D and back. most: how far from the middle a pivot may lie (pivots are packed in the plant's box). Shorter ways than a thousandth of H are left out. */
export function sendOff(m, i, D, H, most) {
  const P = m.posA, a = i * 3, d = hypot(D[0], D[1], D[2]); if (d < H * 1.2e-3) return false; const n = [D[0] / d, D[1] / d, D[2] / d]; let l = d * 0.9
  for (let k = 0; k < 9 && n.some((x, j) => abs(P[a + j] - x * l) > most); k++) l *= 0.6
  const j = i * 7, h = i * 5; for (let k = 0; k < 3; k++) { m.rootA[j + k] = P[a + k] - n[k] * l; m.hypA[h + k] = -n[k] * l } m.rootA[j + 6] = 0; m.hypA[h + 3] = sqrt((l + d) ** 2 - l * l); m.hypA[h + 4] = 2; m.hyped = true; return true
}
/** How far vertex i goes, and which way: what sendOff() was told. */
export function wayOf(m, i) { const h = i * 5, H4 = m.hypA; if (H4[h + 4] !== 2) return [0, 0, 0]; const l = hypot(H4[h], H4[h + 1], H4[h + 2]) || 1e-9, d = sqrt(l * l + H4[h + 3] ** 2) - l; return [-H4[h] / l * d, -H4[h + 1] / l * d, -H4[h + 2] / l * d] }
