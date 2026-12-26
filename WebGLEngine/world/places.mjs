// WebGLEngine/world/places.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// *** WHERE THE LAND'S PLACES ARE: A MOUNTAIN RANGE, A DESERT, A LAKE, OPEN GRASSLAND. *** The world is a formula, so its places can be looked up without loading them, the same way render/farGround.mjs draws
// the ground out to the horizon. world/placeNames.mjs names what is found here. Checked by world/placeNames-selfcheck.mjs.
"use strict";
import { farHeightAt, SEA } from "../render/farGround.mjs";
import { biomeAt } from "./worleyBiomes.js";

export const CELL = 240, STEP = 12;                                        // places are looked for in squares this wide, on a lattice this fine
const N = CELL / STEP, RIM = 13, APART = 8;                                // lattice steps: what a square needs around it, and how far apart two places of a kind are
const LOOK = Object.freeze({ lake: { r: 2, least: 0.32 }, plains: { r: 5, least: 0.97 }, other: { r: 5, least: 0.6 } });      // how far around a point its kind is counted, and how much of that it has to be

/** What the ground is at (x, z): "lake" where water stands, else the kind the world gives it. */
function kindAt(world, x, z, h) {
    if (h < SEA) return "lake";
    return world.useWorleyBiomes ? biomeAt(x, z, world.biomeSeed).primary : world._biomeKind(world._biomeAt(x, z));
}

/**
 * The places whose middle lies in square (cx, cz): [{ id, kind, x, z, y, radius }]. A place is where the land around is mostly of one kind, in every direction; no two of a kind are closer than
 * APART steps, whichever squares they are in, and none depends on which square was asked for first.
 */
export function placesIn(world, cx, cz) {
    const W = N + 2 * RIM, x0 = cx * CELL - RIM * STEP, z0 = cz * CELL - RIM * STEP, kind = new Array(W * W), out = [], sum = new Int32Array((W + 1) * (W + 1));
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = x0 + i * STEP, z = z0 + j * STEP; kind[j * W + i] = kindAt(world, x, z, farHeightAt(world, x, z)); }
    for (const k of new Set(kind)) {
        for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) sum[(j + 1) * (W + 1) + i + 1] = sum[j * (W + 1) + i + 1] + sum[(j + 1) * (W + 1) + i] - sum[j * (W + 1) + i] + (kind[j * W + i] === k ? 1 : 0);
        const share = (i, j, r) => (sum[(j + r + 1) * (W + 1) + i + r + 1] - sum[(j - r) * (W + 1) + i + r + 1] - sum[(j + r + 1) * (W + 1) + i - r] + sum[(j - r) * (W + 1) + i - r]) / (2 * r + 1) ** 2;
        const { r, least } = LOOK[k] ?? LOOK.other;
        for (let j = RIM; j < RIM + N; j++) for (let i = RIM; i < RIM + N; i++) {
            const d = share(i, j, r); if (kind[j * W + i] !== k || d < least) continue;
            let best = true;
            for (let b = -APART; b <= APART && best; b++) for (let a = -APART; a <= APART; a++) {
                if ((!a && !b) || kind[(j + b) * W + i + a] !== k) continue;
                const o = share(i + a, j + b, r); if (o > d || (o === d && (b < 0 || (b === 0 && a < 0)))) { best = false; break; }
            }
            if (!best) continue;
            let wide = 1; while (wide < RIM && share(i, j, wide + 1) >= 0.6 * Math.min(1, d)) wide++;      // as far as the land goes on being mostly this
            out.push(place(world, k, x0 + i * STEP, z0 + j * STEP, Math.max(24, Math.round(wide * STEP))));
        }
    }
    return out;
}

function place(world, kind, x, z, radius) {
    let at = { x, z, y: farHeightAt(world, x, z) };
    if (kind === "mountain") for (let up = true; up;) {      // a mountain is where its top is: uphill from the middle, no further than the range goes
        up = false;
        for (const s of [12, 6, 3, 2, 1]) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const p = { x: at.x + a * s, z: at.z + b * s, y: farHeightAt(world, at.x + a * s, at.z + b * s) }; if (p.y > at.y && Math.hypot(p.x - x, p.z - z) <= radius) { at = p; up = true; } }
    }
    return { id: `${kind}${world.useWorleyBiomes ? "@" + world.biomeSeed : ""}:${x},${z}`, kind, ...at, radius };
}

/** The places of a world around a point. Looks at one new square a call at most, the nearest first, and remembers the squares it has seen. */
export class Atlas {
    constructor(world) { this.world = world; this.squares = new Map(); this._rule = ""; }
    /** Only the engine's own land: a flat floor has no places, and a landscape loaded from a height map may have names of its own. */
    get blank() { return !!this.world.flat || !!this.world._heightOverride; }
    near(x, z, reach = 300) {
        const w = this.world, rule = `${w.useWorleyBiomes}/${w.biomeSeed}/${w.chunkHeight}`; if (rule !== this._rule) { this.squares.clear(); this._rule = rule; }
        if (this.blank) return [];
        const c = (v) => Math.floor(v / CELL), todo = [], out = [];
        for (let cz = c(z - reach); cz <= c(z + reach); cz++) for (let cx = c(x - reach); cx <= c(x + reach); cx++) {
            const list = this.squares.get(cx + "," + cz); if (list) out.push(...list); else todo.push([Math.hypot((cx + 0.5) * CELL - x, (cz + 0.5) * CELL - z), cx, cz]);
        }
        if (todo.length) { const [, cx, cz] = todo.sort((p, q) => p[0] - q[0])[0], list = placesIn(w, cx, cz); this.squares.set(cx + "," + cz, list); out.push(...list); if (this.squares.size > 200) this.squares.delete(this.squares.keys().next().value); }
        return out.filter((p) => Math.hypot(p.x - x, p.z - z) < reach + p.radius);
    }
}
