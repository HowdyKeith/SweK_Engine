// v1375 — ambient terrain NPCs: downloaded terrainNPC-role models that wander the
// biome terrain. Consumer 4/4 of the "library models as game entities" arc.
//
// Spawns via window.assetRoles.spawn (pick -> load -> entity:spawnMesh), wanders each
// critter toward a roaming target on the heightmap (synced with entity:move), and
// despawns them on stop. Driven by the demo framework's tick(dt) (the "wildlife" mode),
// so it always ticks without touching the core render loop. With no models in the role
// the animals are small ones made of blocks (BLOCK_ANIMALS).

import { buildVoxelMesh } from "../gpu/voxelCreature.js";

const WORLD_SPREAD = 60;      // initial scatter half-extent (xz): near enough to be seen
const ROAM_RADIUS  = 70;      // how far a fresh wander target sits from the current pos

// Body, head, legs and tail as boxes [x, y, z, width, height, length, color], facing +z.
const BLOCK_ANIMALS = {
    sheep: [[0, 2, 0, 4, 4, 6, 7], [1, 4, 6, 2, 2, 2, 0], [0, 0, 0, 1, 2, 1, 0], [3, 0, 0, 1, 2, 1, 0], [0, 0, 5, 1, 2, 1, 0], [3, 0, 5, 1, 2, 1, 0]],
    fox:   [[0, 2, 0, 2, 2, 5, 2], [0, 3, 5, 2, 2, 2, 2], [0, 3, 7, 2, 1, 1, 7], [0, 3, -3, 2, 1, 3, 2], [0, 3, -4, 2, 1, 1, 7], [0, 0, 0, 1, 2, 1, 0], [1, 0, 4, 1, 2, 1, 0], [0, 5, 5, 1, 1, 1, 2]],
    wolf:  [[0, 3, 0, 3, 3, 7, 0], [0, 5, 7, 3, 3, 2, 0], [1, 5, 9, 1, 1, 2, 7], [1, 5, -3, 1, 1, 3, 0], [0, 0, 0, 1, 3, 1, 0], [2, 0, 0, 1, 3, 1, 0], [0, 0, 6, 1, 3, 1, 0], [2, 0, 6, 1, 3, 1, 0], [0, 8, 7, 1, 1, 1, 0], [2, 8, 7, 1, 1, 1, 0]],
};
const BLOCK_SIZE = 0.35;

function blockAnimal(kind) {
    const al = typeof window !== "undefined" ? window.assetLoader : null, name = "animal_" + kind;
    if (!al?.gl || !al.cache || !al._createMesh) return null;
    if (!al.cache.get(name)) {
        const v = [];
        for (const [x, y, z, w, h, l, c] of BLOCK_ANIMALS[kind]) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let k = 0; k < l; k++) v.push([x + i, y + j, z + k, c]);
        const g = buildVoxelMesh(v, { unit: BLOCK_SIZE });
        const mesh = al._createMesh(g.positions.buffer, g.indices.buffer, g.normals.buffer, g.colors.buffer, { name, vertexCount: g.vertexCount, indexCount: g.indices.length, hasNormals: true, hasColors: true });
        if (!mesh) return null;
        al.cache.set(name, mesh); al._ollamaRequested?.add?.(name);
    }
    const tops = BLOCK_ANIMALS[kind].map((b) => b[1] + b[4]);
    return { name, half: Math.max(...tops) * BLOCK_SIZE / 2 };   // a model hangs from its middle, so it stands half its height up
}

export class AmbientNPCs {
    constructor({ router, world } = {}) {
        this.router = router || null;
        this.world  = world  || null;
        this.npcs   = [];
        this.active = false;
    }

    _groundY(x, z) {
        let y = 2;
        try { if (this.world?.groundAt) y = this.world.groundAt(x, z) + 1; } catch {}   // _heightAt answers only at whole positions
        return y;
    }

    start(count = 12) {
        if (this.active) return;
        this.active = true;
        if (typeof window === "undefined" || !window.assetRoles || !window.assetRoles.spawn) return;
        for (let i = 0; i < count; i++) {
            const x = (Math.random() - 0.5) * 2 * WORLD_SPREAD;
            const z = (Math.random() - 0.5) * 2 * WORLD_SPREAD;
            const y = this._groundY(x, z);
            window.assetRoles.spawn("terrainNPC", { x, y, z, kind: "terrain_npc", scale: 1.0 })
                .then((res) => {
                    let lift = 0;
                    if (this.active && (!res || !res.ok || res.id == null)) {
                        const a = blockAnimal(Object.keys(BLOCK_ANIMALS)[i % 3]);
                        if (a) { lift = a.half; res = this.router.exec({ type: "entity:spawnMesh", assetId: a.name, kind: "terrain_npc", x, y: y + lift, z, scaleX: 1, scaleY: 1, scaleZ: 1 }); if (res) res.ok = true; }
                    }
                    if (!res || !res.ok || res.id == null) return;
                    if (!this.active) { try { this.router.exec({ type: "entity:despawn", id: res.id }); } catch {} return; }   // torn down mid-spawn
                    this.npcs.push({
                        id: res.id, x, y, z, lift,
                        tx: x, tz: z, yaw: 0,
                        speed: 1.5 + Math.random() * 2,
                        retargetT: Math.random() * 3,
                    });
                }).catch(() => {});
        }
    }

    tick(dt) {
        if (!this.active || !this.router || !this.npcs.length) return;
        if (!(dt > 0)) dt = 0.016;
        for (const n of this.npcs) {
            n.retargetT -= dt;
            if (n.retargetT <= 0) {
                n.tx = n.x + (Math.random() - 0.5) * 2 * ROAM_RADIUS;
                n.tz = n.z + (Math.random() - 0.5) * 2 * ROAM_RADIUS;
                n.retargetT = 3 + Math.random() * 5;
            }
            const dx = n.tx - n.x, dz = n.tz - n.z;
            const d = Math.hypot(dx, dz) || 1;
            const step = Math.min(d, n.speed * dt);
            n.x += (dx / d) * step;
            n.z += (dz / d) * step;
            n.y = this._groundY(n.x, n.z) + n.lift;
            if (d > 0.001) n.yaw = Math.atan2(dx, dz);
            try { this.router.exec({ type: "entity:move", id: n.id, x: n.x, y: n.y, z: n.z, yaw: n.yaw }); } catch {}
        }
    }

    stop() {
        this.active = false;
        for (const n of this.npcs) { try { this.router.exec({ type: "entity:despawn", id: n.id }); } catch {} }
        this.npcs = [];
    }

    toggle(count) { if (this.active) this.stop(); else this.start(count); }
    count() { return this.npcs.length; }
}
