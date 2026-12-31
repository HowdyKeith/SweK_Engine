// Three shapes the exotic matters share, kept apart so a plant that takes one up does not have to fetch all the specimens.
import { add, GOLDEN, mul, TAU } from './element-kit.js'
/** The planes of a box, half as wide, high and deep as given. */
export const BOX = (a, b = a, c = a) => [[1, 0, 0, a, 's'], [-1, 0, 0, a, 's'], [0, 1, 0, b, 's'], [0, -1, 0, b, 's'], [0, 0, 1, c, 's'], [0, 0, -1, c, 's']]
/** The planes of a broken chip. */
export const CHIP = r => Array.from({ length: 10 }, (_, j) => { const y = 1 - 2 * (j + 0.5) / 10, a = j * GOLDEN + r.range(0, 1), q = Math.sqrt(1 - y * y); return [Math.cos(a) * q, y, Math.sin(a) * q, r.range(0.68, 1), 's'] })
/** A closed line wound p times round and q times through a ring of radius R and thickness r, in the frame F. */
export const torusKnot = (p, q, n, R, r, at, F) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, w = R + r * Math.cos(q * a); return add(at, add(add(mul(F.x, Math.cos(p * a) * w), mul(F.z, Math.sin(p * a) * w)), mul(F.y, r * Math.sin(q * a)))) })
