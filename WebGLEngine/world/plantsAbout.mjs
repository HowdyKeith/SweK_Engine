// WebGLEngine/world/plantsAbout.mjs -- 2026-12-31 -- WHERE ALIEN PLANTS GROW BY THEMSELVES: on the floor of the submarines' tank (render/alienReef.mjs) and in the voxel world (ui/voxelPlants.mjs).
//
// Keith chose "Alien plants in more places" from the rounds for v4956. A place in the world gives a plant, always the same one: nothing is kept, and whoever comes there finds what others found.
// Atlantis was in that round too. SweK's Atlantis is a garden city on dry land and has no seabed, so the reef stands in the tank. The rain garden is as it was: its fly was trained and measured among what stands in it now.
// Pure: no picture, no clock. Gate: tools/ship/plantsElsewhere-selfcheck.mjs.
"use strict";
/** A number from 0 to 1 for a place, and another for each `k`. */
export function chance(i, j, k = 0) { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; h = Math.imul(h, 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; }

export const REEF = Object.freeze({ kinds: Object.freeze(["seafan.7", "anemone.4", "staghorn.3", "softree.2", "sporelamp.5", "glassdome.8", "coilfern.6", "lungtree.9"]), clumps: 12, each: 8, spread: 14, low: 4, high: 8, edge: 14 });   // metres. A sub swims at 40 m at the deepest, over a floor at 50: what grows here ends below 42
/** The reef of a tank: [{ kind, x, y, tall, turn }], x along it and y across. More of it in a larger tank. */
export function reefOf(length, width, seed = 1) {
    const out = [], n = Math.min(40, Math.round(REEF.clumps * length * width / 150000)); for (let c = 0; c < n; c++) {
        const r = (k) => chance(c + 1, seed, k), cx = REEF.edge + REEF.spread + r(1) * (length - 2 * (REEF.edge + REEF.spread)), cy = REEF.edge + REEF.spread + r(2) * (width - 2 * (REEF.edge + REEF.spread)), first = Math.floor(r(3) * REEF.kinds.length);
        for (let i = 0; i < REEF.each; i++) { const a = 2.4 * i + 6 * r(10 + i), d = REEF.spread * Math.sqrt((i + 0.4 * r(20 + i)) / REEF.each); out.push({ kind: (first + (i > 4 ? 1 : 0)) % REEF.kinds.length, x: cx + d * Math.cos(a), y: cy + d * Math.sin(a), tall: REEF.low + (REEF.high - REEF.low) * r(30 + i), turn: 6.28 * r(40 + i) }); }
    } return out;
}

export const WILDS = Object.freeze({ kinds: Object.freeze(["netwood.25", "skybell.3", "heartbulb.1", "parasol.4", "spiretower.2", "sporelamp.5", "gillcap.4", "crownfire.3", "weeper.6", "starbloom.8"]), cell: 13, share: 0.6, low: 6, high: 19, far: 85, most: 70 });   // blocks
/** What grows in cell (i, j) of the voxel world, or null: { kind, x, z, tall, turn }. Neighbours like company: every few cells share a kind. */
export function wildAt(i, j) {
    if (chance(i, j, 1) > WILDS.share) return null; const own = chance(i, j, 5) < 0.35, a = own ? i : Math.floor(i / 3), b = own ? j : Math.floor(j / 3) + 7919;
    return { kind: Math.floor(chance(a, b, 2) * WILDS.kinds.length), x: (i + 0.15 + 0.7 * chance(i, j, 3)) * WILDS.cell, z: (j + 0.15 + 0.7 * chance(i, j, 4)) * WILDS.cell, tall: WILDS.low + (WILDS.high - WILDS.low) * chance(i, j, 6) ** 2, turn: 6.28 * chance(i, j, 7) };
}
/** Everything that grows within sight of a place, the nearest first, WILDS.most of it. */
export function wildsNear(x, z, far = WILDS.far) {
    const c = WILDS.cell, out = []; for (let i = Math.floor((x - far) / c); i <= (x + far) / c; i++) for (let j = Math.floor((z - far) / c); j <= (z + far) / c; j++) { const p = wildAt(i, j); if (!p) continue; const d = Math.hypot(p.x - x, p.z - z); if (d <= far) out.push({ ...p, d, key: i + "," + j }); }
    return out.sort((a, b) => a.d - b.d).slice(0, WILDS.most);
}
