// physics/xpbd/selfCollide.js
//
// Self-collision is the one XPBD extension that is not a fixed constraint: the colliding pairs are discovered fresh
// every frame from wherever the cloth happens to be. The reference doc found them with an atomicExchange linked list
// -- whose traversal order, and therefore whose pair order, depends on GPU thread scheduling. That order then feeds
// graph coloring, and two different orderings of the same pair set can produce two different colorings and two
// different solves. So the determinism hinge is: discover the pairs, then SORT them, before anything downstream ever
// sees them. A sorted pair list is a pure function of the positions, independent of how the buckets were walked.
//
// findCollisionPairs buckets particles into a spatial hash, gathers every pair closer than `thresh` that is not a
// bonded neighbour (adj), dedupes as i<j, and returns them sorted. Pure arithmetic (floor, compare) -- deterministic.

const cellOf = (v, cellSize) => Math.floor(v / cellSize);

// visitOrder lets the gate deliberately walk the particles in a scrambled order; the SORTED output must not change.
// v3607 -- A CENSUS COUNTER, AND IT IS HERE BECAUSE TWO ROUNDS FOUND THE SAME DEFECT BY ACCIDENT. v3604 found
// that the 5x5 hanging fixture never folds; v3606 found that clothLoop-selfcheck's spine check drives a radius
// at which this function returns an EMPTY LIST every frame, so a whole PASS was being entered and never
// exercised. Both were noticed sideways. STATS makes the question askable directly: how many times did the
// pass run, and did it ever produce a contact? Two increments, no allocation, no branch on the hot path.
// NOTHING IS WRITTEN FROM HERE. This file must stay importable in a browser, so it does not touch node:fs and
// does not register an exit hook; the census SPAWNS each gate with --import tools/ship/collideCensusHook.mjs,
// which shares this module instance (ESM modules are singletons per resolved path) and does the dumping. The
// shipped path is unchanged and proven so by hash against readings taken from the pristine v3606 extract.
export const STATS = { calls: 0, empty: 0, pairs: 0, maxPairs: 0 };
export function resetStats() { STATS.calls = 0; STATS.empty = 0; STATS.pairs = 0; STATS.maxPairs = 0; }

// SPEED, NOT A CHANGE OF RESULT (2027-01-01): the cells are numbers in a table of chains, and not words in a Map. A chain can hold more than one cell, so a particle is asked for its own; a pair is met from its lower particle only.
// tools/ship/sameSolvers-selfcheck.mjs holds it to the Map's way. A cell that is not a number (a cell size of 0) is the same cell as another such, as its word was.
const sameCell = (p, q) => p === q || (p !== p && q !== q);
const chainOf = (cx, cy, cz, mask) => (Math.imul(cx | 0, 73856093) ^ Math.imul(cy | 0, 19349663) ^ Math.imul(cz | 0, 83492791)) & mask;

export function findCollisionPairs(pos, N, cellSize, thresh, adj, visitOrder) {
    let size = 16; while (size < 2 * N) size *= 2;
    const mask = size - 1, head = new Int32Array(size).fill(-1), next = new Int32Array(N).fill(-2), cell = new Float64Array(3 * N);   // next: -1 the chain's end, -2 a particle nobody visits
    const count = visitOrder ? visitOrder.length : N;
    for (let q = 0; q < count; q++) {
        const a = visitOrder ? visitOrder[q] : q; if (next[a] !== -2) continue;
        for (let d = 0; d < 3; d++) cell[3 * a + d] = cellOf(pos[3 * a + d], cellSize);
        const k = chainOf(cell[3 * a], cell[3 * a + 1], cell[3 * a + 2], mask); next[a] = head[k]; head[k] = a;
    }
    const t2 = thresh * thresh, found = [];
    for (let a = 0; a < N; a++) {
        if (next[a] === -2) continue;
        const x = pos[3 * a], y = pos[3 * a + 1], z = pos[3 * a + 2];
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
            const cx = cell[3 * a] + dx, cy = cell[3 * a + 1] + dy, cz = cell[3 * a + 2] + dz;
            for (let j = head[chainOf(cx, cy, cz, mask)]; j >= 0; j = next[j]) {
                if (j <= a || !sameCell(cell[3 * j], cx) || !sameCell(cell[3 * j + 1], cy) || !sameCell(cell[3 * j + 2], cz)) continue;
                const ex = x - pos[3 * j], ey = y - pos[3 * j + 1], ez = z - pos[3 * j + 2];
                if (ex * ex + ey * ey + ez * ez < t2 && !adj.has(a + "_" + j)) found.push(a * N + j);
            }
        }
    }
    // SORT -> the result is a pure function of positions, not of bucket-walk order. (Removing this sort is the sabotage.)
    found.sort((p, q) => p - q);
    const out = []; for (let q = 0; q < found.length; q++) if (q === 0 || found[q] !== found[q - 1]) out.push([Math.floor(found[q] / N), found[q] % N]);   // (a cell size of 0 meets a pair in many cells at once)
    STATS.calls++; if (out.length === 0) STATS.empty++; STATS.pairs += out.length;
    if (out.length > STATS.maxPairs) STATS.maxPairs = out.length;
    return out;
}
