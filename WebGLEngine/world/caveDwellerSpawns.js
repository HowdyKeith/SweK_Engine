// FILE: world/caveDwellerSpawns.js
// VERSION: v1 - cave dwellers
//
// caveCarver carves out subsurface voids but nothing ever populates them. This finds valid spawn points INSIDE those
// caves - air pockets that have a solid floor to stand on, headroom to fit, and that sit far enough below the surface to
// be genuinely enclosed (so we don't spawn things in open-air pits or surface dips) - and hands them to a spawn callback.
//
// The finder is pure (a voxelAt(x,y,z) accessor + a region in), so it's unit-testable headless. The orchestrator wires it
// to a live VoxelWorld; the spawn callback itself (which creates the actual creature) is injected by the caller.

import { VOXEL } from "./voxelFormat.js";

// A floor must be walkable solid - not air, water or lava. A cell counts as air if it's empty (0 / undefined).
const SOLID = (c) => c > 0 && c !== VOXEL.WATER && c !== VOXEL.FLOWING_WATER && c !== VOXEL.LAVA;
const AIR = (c) => !c;

// Scan a voxel region and return cave-interior spawn points. voxelAt(x,y,z) returns a VOXEL code.
// A point (x,y,z) qualifies when: the cell + `headroom` cells above are air, the cell directly below is solid (a floor),
// and the cell is at least `minDepth` below this column's surface (the highest solid) - which guarantees terrain overhead,
// i.e. an enclosed cave rather than an open pit. Accepted points are kept `minSpacing` apart, capped at `maxSpawns`.
function findCaveSpawns(voxelAt, region, opts = {}) {
    const g = caveSearch(voxelAt, region, opts);
    for (;;) { const r = g.next(); if (r.done) return r.value; }
}

// The same search, one column of land for each next(); it returns the places when it is done.
function* caveSearch(voxelAt, region, opts = {}) {
    const { x0, x1, z0, z1, yMin = 1, yMax } = region;
    const headroom   = opts.headroom   ?? 2;
    const minDepth   = opts.minDepth   ?? 3;
    const minSpacing = opts.minSpacing ?? 6;
    const maxSpawns  = opts.maxSpawns  ?? 24;
    const solid = opts.isSolid || SOLID;
    const air   = opts.isAir   || AIR;
    const out = [];
    const farEnough = (x, y, z) => out.every((p) => (Math.abs(p.x - x) + Math.abs(p.y - y) + Math.abs(p.z - z)) >= minSpacing);

    for (let x = x0; x <= x1; x++) {
        for (let z = z0; z <= z1; z++) {
            yield;
            let surfaceY = -1;
            for (let y = yMax; y >= yMin; y--) { if (solid(voxelAt(x, y, z))) { surfaceY = y; break; } }
            if (surfaceY < yMin + minDepth) continue;                       // column too shallow to hold a buried cave
            for (let y = yMin; y <= surfaceY - minDepth; y++) {
                if (!solid(voxelAt(x, y - 1, z))) continue;                 // need a solid floor underfoot
                let clear = true;
                for (let h = 0; h < headroom; h++) if (!air(voxelAt(x, y + h, z))) { clear = false; break; }
                if (!clear) continue;                                       // need air for the body to fit
                if (!farEnough(x, y, z)) continue;
                out.push({ x, y, z });
                if (out.length >= maxSpawns) return out;
                break;                                                      // one dweller per column
            }
        }
    }
    return out;
}

// What to search for a wave around (cx,cz) of a live world: { read, region, find }, or null where the world cannot be read.
// Unloaded columns are treated as solid so we never spawn at the ragged edge of loaded terrain.
function searchOf(world, opts) {
    const read = world && (world.voxelAt ? world.voxelAt.bind(world) : (world.getVoxel ? world.getVoxel.bind(world) : null));
    if (!read) return null;
    const cx = Math.round(opts.cx || 0), cz = Math.round(opts.cz || 0);
    const radius = opts.radius ?? 40;
    const yMax = opts.yMax ?? ((world.chunks?.values?.().next?.().value?.height ?? 64) - 1);
    const hasChunk = world.getChunk ? world.getChunk.bind(world) : null;
    return {
        read: hasChunk ? (x, y, z) => (hasChunk(x, z) ? read(x, y, z) : 1) : read,
        region: { x0: cx - radius, x1: cx + radius, z0: cz - radius, z1: cz + radius, yMin: 2, yMax },
        find: { maxSpawns: (opts.budget ?? 3) * 4, minSpacing: opts.minSpacing ?? 8, headroom: opts.headroom ?? 2, minDepth: opts.minDepth ?? 3 },
    };
}

// Call spawnFn(x,y,z) for each place, up to `budget`. spawnFn returns false to reject a point (e.g. spawn failed). `came` gets what it returned otherwise.
function putIn(points, spawnFn, budget, came) {
    let spawned = 0;
    for (const p of points) {
        if (spawned >= budget) break;
        try { const d = spawnFn(p.x, p.y, p.z); if (d !== false) { spawned++; came?.(d); } } catch (e) {}
    }
    return { found: points.length, spawned, points };
}

// The whole wave at once. Returns { found, spawned, points }.
function spawnCaveDwellers(world, spawnFn, opts = {}) {
    const q = searchOf(world, opts);
    if (!q || typeof spawnFn !== "function") return { found: 0, spawned: 0, points: [] };
    return putIn(findCaveSpawns(q.read, q.region, q.find), spawnFn, opts.budget ?? 3);
}

// Sends a wave every intervalMs around a moving center. tick() is timestamp-based so it's independent of frame dt
// units. enabled defaults on; pass enabled:false to keep it dormant.
// The search looks at columnsPerTick columns of land in each tick and the dwellers come when it is done: all 6561 columns
// in one frame held it up by some 50 ms (docs/cave-search-hitch.md). tick() returns the wave's result in the tick that ends it, else null.
// opts.max is how many of its dwellers may live at once (none given: no limit). It needs opts.whereIs(d) -> { x, z }, or null for one that is gone,
// and opts.leave(d), where d is what spawnFn returned. When it is full, one farther than opts.farOff from the center leaves for each that comes, the
// farthest first; with none that far, no wave is sent. Those near the center always stay, and creatures that others put in are not counted.
class CaveDwellerSpawner {
    constructor(world, spawnFn, opts = {}) {
        this.world = world; this.spawnFn = spawnFn;
        this.intervalMs = opts.intervalMs ?? 18000;
        this.opts = opts; this.enabled = opts.enabled ?? true;
        this.columnsPerTick = opts.columnsPerTick ?? 64;
        this._cx = 0; this._cz = 0; this._last = 0; this._search = null;
        this.waves = 0; this.totalSpawned = 0;
        this._living = [];
    }
    // The living ones it put in, the farthest from the center first: [{ d, off }]. The dead and the removed are forgotten here.
    _byDistance() {
        const out = [];
        for (const d of this._living) { const at = this.opts.whereIs(d); if (at) out.push({ d, off: Math.hypot(at.x - this._cx, at.z - this._cz) }); }
        this._living = out.map((q) => q.d);
        return out.sort((a, b) => b.off - a.off);
    }
    // How many may come now: up to the limit, the far ones not counted, for they make room.
    _room() {
        if (this.opts.max == null) return Infinity;
        const farOff = this.opts.farOff ?? 80;
        return Math.max(0, this.opts.max - this._byDistance().filter((q) => q.off <= farOff).length);
    }
    setCenter(x, z) { this._cx = Math.round(x || 0); this._cz = Math.round(z || 0); }
    tick(nowMs) {
        if (!this.enabled) { this._search = null; return null; }
        if (!this._last) { this._last = nowMs; return null; }              // first call seeds the clock
        if (!this._search) {
            if (nowMs - this._last < this.intervalMs) return null;
            this._last = nowMs;
            if (!this._room()) return null;                                  // full, and all of them near: nothing to search for
            this.waves++;
            const q = searchOf(this.world, Object.assign({ cx: this._cx, cz: this._cz }, this.opts));
            if (!q || typeof this.spawnFn !== "function") return { found: 0, spawned: 0, points: [] };
            this._search = Object.assign(q, { steps: caveSearch(q.read, q.region, q.find) });
        }
        const s = this._search; let r = null;
        for (let i = 0; i < this.columnsPerTick; i++) { r = s.steps.next(); if (r.done) break; }
        if (!r || !r.done) return null;
        this._search = null;
        // the ground may have been dug or filled while the search went on: a place is asked again, on its own column, before it is used
        const still = r.value.filter((p) => findCaveSpawns(s.read, { ...s.region, x0: p.x, x1: p.x, z0: p.z, z1: p.z, yMin: p.y }, s.find)[0]?.y === p.y);
        const limited = this.opts.max != null;
        const res = putIn(still, this.spawnFn, Math.min(this.opts.budget ?? 3, this._room()), limited ? (d) => this._living.push(d) : null);
        this.totalSpawned += res.spawned;
        if (limited) for (const { d } of this._byDistance().slice(0, Math.max(0, this._living.length - this.opts.max))) {
            try { this.opts.leave(d); } catch (e) {}
        }
        return res;
    }
}

export { findCaveSpawns, caveSearch, spawnCaveDwellers, CaveDwellerSpawner };
