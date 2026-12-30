// =============================================================================
// FILE: /simulation/BotManager.js
// ROUND: 216
// =============================================================================
//
// FP-bots that inhabit WAD-generated levels (round 213). Bots:
//   • spawn at room centers in the active OllamaLevelGenerator layout
//   • have a state machine: idle → patrol → alert → engage → search → dying
//   • request paths from BotPathfinderPool (workers, off main thread)
//   • see the player via line-of-sight + range check (botSight.mjs), and
//     go and look where they saw them last
//   • fire bullets at the player when in engage state
//   • take damage from player shots (registered with fpsShooter as enemies)
//   • talk via KPop /kpop/speak on spawn + on engage + on death
//   • use round-30-style ranged attack particles when firing
//
// Per-bot kind:
//   bot_grunt   — 2 hp, slow (3 u/s), close-range bullet, easy
//   bot_sniper  — 1 hp, slow, long-range high-damage shot, fragile
//   bot_heavy   — 5 hp, slowest, mid-range rapid fire
//
// Pathfinding usage pattern:
//   Each bot has _pathRequestPending + _path + _pathTargetMs. While a
//   path is in flight, the bot continues following the prior path. Path
//   recompute interval is 2-3 seconds, plus on state transitions.
//
// API:
//   const bm = new BotManager({ router, world, ecsWorld, particles,
//                                fpsShooter, pathfinderPool, kpop });
//   await bm.spawnFromLayout(layout, { density: 1 });
//   bm.tick(dt);
//   bm.clear();
//
// Console:
//   window.bots.spawnAtPlayer({ kind: "bot_grunt" })
//   window.bots.clear()
//   window.bots.count()
// =============================================================================

// Round 242 — period damage multipliers. Each kaiju origin has a
// "favored hour" range during which its damage is amplified +25%.
// Implements the "Hell King hits harder at midnight" feel without
// changing fire intervals or attacks themselves. Window is a [start,
// end) range; if start > end, the window wraps midnight.
const PERIOD_DAMAGE_WINDOWS = {
    hell:        { start: 22, end:  4, mult: 1.25, label: "midnight" }, // wraps
    sky:         { start: 10, end: 14, mult: 1.25, label: "midday" },
    space:       { start:  0, end:  5, mult: 1.25, label: "pre-dawn" },
    cave:        { start: 18, end: 22, mult: 1.25, label: "dusk" },
    underground: { start: 22, end:  6, mult: 1.25, label: "deep night" }, // wraps
    water:       { start: 17, end: 22, mult: 1.25, label: "twilight" },
    tech:        { start:  9, end: 17, mult: 1.25, label: "daylight" },
};

function _hourInWindow(h, start, end) {
    if (start <= end) return h >= start && h < end;
    return h >= start || h < end;   // wraps midnight
}

function periodDamageMultiplier(bot) {
    const origin = bot?.spec?.kaijuOrigin;
    if (!origin) return 1.0;
    const w = PERIOD_DAMAGE_WINDOWS[origin];
    if (!w) return 1.0;
    // Read current hour from window.time (exposed by DayNightCycle).
    // Fail-safe to 1.0 if the cycle isn't running.
    const hour = (typeof window !== "undefined" && window.time?.hour)
        ? window.time.hour() : null;
    if (hour == null) return 1.0;
    return _hourInWindow(hour, w.start, w.end) ? w.mult : 1.0;
}

// Round 248 — sprite-derived particle modifiers. The kaijuAttacks.js
// SPRITE enum (CIRCLE=0, SMOKE=1, SPARK=2, DUST=3, EMBER=4, GLYPH=5,
// HALO=6, RUNE=7) was a hint to a sprite atlas the FPS-side particle
// system doesn't have. Instead we honor it by varying size/count/ttl
// so each sprite kind reads as a different attack signature.
//
// Examples after applying:
//   GLYPH lightning → thick low-count beam (chunky bolts)
//   EMBER fireball  → small dense trail (stream of sparks)
//   HALO  plasma    → big puffy slow-fading orb
//   SPARK ice ray   → tiny fast pops (shimmer)
const SPRITE_MODS = {
    0: { sizeBoost: 1.0,  countBoost: 1.0,  ttlBoost: 1.0  },   // CIRCLE — neutral
    1: { sizeBoost: 1.4,  countBoost: 0.8,  ttlBoost: 1.8  },   // SMOKE  — big puffy slow
    2: { sizeBoost: 0.6,  countBoost: 1.6,  ttlBoost: 0.5  },   // SPARK  — small dense fast
    3: { sizeBoost: 0.85, countBoost: 1.3,  ttlBoost: 1.3  },   // DUST   — swirly
    4: { sizeBoost: 0.75, countBoost: 1.4,  ttlBoost: 0.85 },   // EMBER  — dense trail
    5: { sizeBoost: 1.35, countBoost: 0.7,  ttlBoost: 1.0  },   // GLYPH  — chunky distinct
    6: { sizeBoost: 1.55, countBoost: 0.6,  ttlBoost: 1.3  },   // HALO   — big slow rings
    7: { sizeBoost: 1.1,  countBoost: 0.9,  ttlBoost: 1.6  },   // RUNE   — lingering mark
};
const SPRITE_MODS_DEFAULT = SPRITE_MODS[0];

const BOT_KINDS = {
    bot_grunt: {
        hp: 2, speed: 3.0, sightRange: 25, fireRange: 18, fireInterval: 1.2,
        damage: 0.10, color: [1.0, 0.8, 0.3],
        speech: { spawn: "Contact!", engage: "Engaging the operator.", death: "I'm hit!" },
        // Round 272 — per-NPC voice profile. Used when BrowserTTS route
        // is active. {tag} = which base voice ("M1"/"M2"), {pitch} and
        // {rate} multiply against the base (1.0 = unchanged). Tuned per
        // kind to feel like each bot has its own actor.
        voice: { tag: "M2", pitch: 1.0,  rate: 1.1 },
    },
    bot_sniper: {
        hp: 1, speed: 1.5, sightRange: 50, fireRange: 45, fireInterval: 3.5,
        damage: 0.30, color: [0.5, 0.9, 1.0], aim: 1,
        speech: { spawn: "Setting up overwatch.", engage: "Target acquired.", death: "Spotted." },
        voice: { tag: "M2", pitch: 0.95, rate: 0.95 },   // cool/measured
    },
    bot_heavy: {
        hp: 5, speed: 2.0, sightRange: 22, fireRange: 16, fireInterval: 0.5,
        damage: 0.06, color: [1.0, 0.4, 0.2],
        speech: { spawn: "Heavy unit deployed.", engage: "Suppressing!", death: "Armor failed." },
        voice: { tag: "M2", pitch: 0.75, rate: 0.9 },    // gruff/deep
    },
    // Round 226 — mini-boss. Tanky, aggressive, larger silhouette.
    // Auto-spawned by FPSShooter on every Nth level. High HP, wide
    // sight range, heavy hits, slow but relentless. Drops a gravity
    // pickup on death (handled by main.js wiring).
    bot_miniboss: {
        hp: 15, speed: 2.4, sightRange: 40, fireRange: 22, fireInterval: 0.9,
        damage: 0.18, color: [0.9, 0.1, 0.6], scale: 2.6,
        speech: { spawn: "You should not have come this far.", engage: "Burn.", death: "...impossible." },
        voice: { tag: "M2", pitch: 0.65, rate: 0.85 },   // theatrical villain
    },
    // Round 251 — stationary turret. Used by OgreArena to populate
    // defender slots and (more generally) usable as a fixed-position
    // enemy in dungeon rooms. Doesn't move (speed=0), long sight, fast
    // fire, modest damage per shot. Squishy HP so they're not the
    // dominant threat — they're the SUPPORT fire that contributes
    // sustained pressure while you're focused on mobile enemies.
    bot_turret: {
        hp: 6, speed: 0, sightRange: 32, fireRange: 28, fireInterval: 0.6,
        damage: 0.05, color: [0.8, 0.4, 0.2], scale: 1.4,
        speech: { spawn: "Auto-defense online.", engage: "Target locked.", death: "Turret destroyed." },
        voice: { tag: "M2", pitch: 1.4,  rate: 1.15 },   // robotic/buzzy
        // Round 255 — destruction visuals
        destructionFx: true,    // emit smoke when hp < 50%, explosion on death
        smoothYaw: true,        // interpolate yaw rather than snap
    },
    // Round 254 — TANK. Slow ground vehicle for the kaiju sandbox.
    // High HP (takes several stomps), modest fire rate, BIG damage per
    // shot (sandbox uses different damage scale — kaiju HP is "size",
    // 1.0 damage = 0.5 size shrink). Tanks are the bread-and-butter
    // military response; expect 2-6 in the city at a time.
    bot_tank: {
        hp: 12, speed: 3.5, sightRange: 60, fireRange: 35, fireInterval: 2.5,
        damage: 2.0, color: [0.35, 0.45, 0.30], scale: 1.6,
        speech: { spawn: "Tank engaging.", engage: "Fire mission!", death: "Tank disabled." },
        voice: { tag: "M2", pitch: 0.70, rate: 0.95 },   // military radio
        military: true,    // round 254 marker — eaten = growth bonus
    },
    // Round 254 — PLANE. Fast aerial enemy. Flies at altitude above
    // the player (set by _tickBot when bot.spec.flying is true).
    // Lower HP than tanks but faster fire + harder to catch.
    bot_plane: {
        hp: 5, speed: 14, sightRange: 90, fireRange: 45, fireInterval: 1.5,
        damage: 1.2, color: [0.65, 0.65, 0.70], scale: 1.4,
        speech: { spawn: "Air support on station.", engage: "Engaging hostile.", death: "Mayday, mayday!" },
        voice: { tag: "M1", pitch: 1.1, rate: 1.2 },     // crisp radio chatter
        military: true, flying: true, altitudeOffset: 25,
    },
};

// Round 230 — fold in the kaiju-derived bot kinds so dungeons can spawn
// sky / space / cave / underground / water / hell / tech kaiju as
// enemies. Each entry mirrors a KAIJU_KINDS entry's color + scale +
// attack profile, so visual identity (tracer color, mesh size, themed
// speech) comes from the shared kaiju config.
import { stepTerrain, stepTerrainFan, autoGround, SURFACE } from "../physics/character/terrainWalk.mjs";
import { fallStep, voxelSurface } from "../physics/character/fallBody.mjs";
import { standHeightAt, hasVoxels, blockGround, roomAt, waySearch } from "../world/surfaceProbe.mjs";
// Task board #85: capsule-vs-mesh resolution for a world that exposes a triangle-mesh collider (walls, props,
// collider-forge-derived geometry, task #79) instead of only a ground HEIGHT -- the same primitive camera.js's
// own _moveFPCapsule (task #80) already uses for the player. See _botCapsuleBVH()/_stepBotCapsule() below.
import { depenetrateCapsule } from "../physics/character/capsuleCollide.mjs";

/** Eye/centre offset above the feet -- the +1 this file has always added to the terrain height. */
const BOT_EYE = 1;
import { eyeOf, seenPart, inView, hitChance, NEAR, LOOK_MS, LOSE_MS, SEARCH_MS, AROUND_MS } from "./botSight.mjs";
// *** THE BOT'S STEP ALLOWANCE, NAMED ONCE BECAUSE TWO THINGS NOW READ IT. *** It is what stepTerrainFan
// may climb, and from v4542 it is also how far above its feet the stand-height probe may look for the
// surface this bot is on. A probe that invented its own allowance would answer a question the controller is
// not asking, and the two drifting apart is the kind of defect nothing would report.
const BOT_STEP = 1.2;
const BOT_RADIUS = 0.4;                             // how near its middle comes to a tree's trunk: camera/camera.js's BODY_RADIUS
/** task #85 -- matches camera.js's own _capsuleRadius/_capsuleHeight defaults, scaled per bot.spec.scale so a
 *  boss kaiju (scale 2.6) gets a correspondingly larger capsule rather than every kind sharing one size. */
const BOT_CAPSULE_RADIUS = 0.4;
const BOT_CAPSULE_HEIGHT = 1.8;
const BOT_GRAVITY = 18;

import { buildVoxelMesh, CREATURE_PALETTE } from "../gpu/voxelCreature.js";
import { KAIJU_BOT_KINDS, KAIJU_BOT_KIND_NAMES, isKaijuBotKind } from "./KaijuBotKinds.js";
// Round 234 — king-tier kaiju bots (boss roster). 7 kings with promoted
// attacks + multi-attack rotation. Merged into BOT_KINDS so spawn() and
// _ensureInstalled treat them like any other kind.
import { KING_KAIJU_BOT_KINDS, KING_KAIJU_BOT_KIND_NAMES, pickRandomKingKind, isKingBotKind } from "./KingKaijuBotKinds.js";
// Round 233 — per-attack-family visualization (beam vs projectile vs
// aoe). Each kaiju kind's signature attack now has a distinct visual
// signature instead of the generic tracer line. Imports keep this
// concern in BotManager rather than spreading through FPSShooter.
import { KAIJU_ATTACKS, KIND_TO_ATTACK, KIND_TO_RIG } from "../world/kaijuAttacks.js";
// Task #38/#39 — Trellis-generated kaiju GLBs land with no skin/joints/
// weights (gpu/GLBParser.js finds none to parse). ForceSkin is this
// tree's existing tool for force-binding a static mesh to an authored
// rig template (rig/forceSkin.js); _autoAttachRig below reaches for it
// when the kaiju's mesh turns out to be unrigged, using the SAME
// window.kaijuRigs template attachEntityRig will retarget onto next —
// see the comment block at that call site for why that pairing matters.
import { installForceSkinGlobal } from "../rig/forceSkin.js";
for (const [name, spec] of Object.entries(KAIJU_BOT_KINDS)) {
    BOT_KINDS[name] = spec;
}
for (const [name, spec] of Object.entries(KING_KAIJU_BOT_KINDS)) {
    BOT_KINDS[name] = spec;
}

const STATE_IDLE     = "idle";
const STATE_PATROL   = "patrol";
const STATE_ALERT    = "alert";
const STATE_ENGAGE   = "engage";
const STATE_SEARCH   = "search";
const STATE_DYING    = "dying";

const PATH_REPLAN_MS  = 2500;
const ALERT_DURATION_MS = 1500;
const REPATH_ON_ENGAGE_MS = 1500;

// Procedural bot mesh — humanoid silhouette, 3 boxes (body + head + legs).
// Bodies made of blocks: boxes [x, y, z, width, height, length, color], facing +z; color 1 is the kind's own.
const BLOCK_BODIES = {
    soldier:    [[0, 0, 1, 1, 4, 2, 0], [3, 0, 1, 1, 4, 2, 0], [0, 4, 0, 4, 5, 3, 1], [-1, 5, 0, 1, 4, 2, 1], [4, 5, 0, 1, 4, 2, 1], [1, 9, 0, 2, 3, 3, 7], [4, 5, 2, 1, 1, 5, 0]],
    bot_turret: [[0, 0, 0, 6, 2, 6, 0], [2, 2, 2, 2, 3, 2, 0], [1, 5, 0, 4, 3, 5, 1], [2, 6, 5, 1, 1, 5, 0], [3, 6, 5, 1, 1, 5, 0]],
    bot_tank:   [[0, 0, 0, 2, 2, 10, 0], [6, 0, 0, 2, 2, 10, 0], [1, 2, 0, 6, 2, 10, 1], [2, 4, 2, 4, 2, 5, 1], [3, 4, 7, 2, 1, 7, 0]],
    bot_plane:  [[4, 0, 0, 2, 2, 12, 1], [0, 1, 5, 10, 1, 3, 1], [2, 1, 0, 6, 1, 2, 1], [4, 2, 0, 2, 2, 2, 1], [4, 2, 7, 2, 1, 2, 5]],
};

const BOT_OBJ = `# bot
v -0.4 0 -0.3
v  0.4 0 -0.3
v  0.4 0  0.3
v -0.4 0  0.3
v -0.4 1 -0.3
v  0.4 1 -0.3
v  0.4 1  0.3
v -0.4 1  0.3
v -0.6 1 -0.5
v  0.6 1 -0.5
v  0.6 1  0.5
v -0.6 1  0.5
v -0.6 2.4 -0.5
v  0.6 2.4 -0.5
v  0.6 2.4  0.5
v -0.6 2.4  0.5
v -0.3 2.4 -0.3
v  0.3 2.4 -0.3
v  0.3 2.4  0.3
v -0.3 2.4  0.3
v -0.3 3.0 -0.3
v  0.3 3.0 -0.3
v  0.3 3.0  0.3
v -0.3 3.0  0.3
f 2 3 4 1
f 8 7 6 5
f 5 6 2 1
f 6 7 3 2
f 7 8 4 3
f 8 5 1 4
f 10 11 12 9
f 16 15 14 13
f 13 14 10 9
f 14 15 11 10
f 15 16 12 11
f 16 13 9 12
f 18 19 20 17
f 24 23 22 21
f 21 22 18 17
f 22 23 19 18
f 23 24 20 19
f 24 21 17 20
`;

export class BotManager {
    constructor({
        router, world, ecsWorld, particles,
        fpsShooter = null, pathfinderPool = null,
        kpop = null, assetLoader = null,
    }) {
        this.router = router;
        this.world = world;
        this.ecsWorld = ecsWorld;
        this.particles = particles;
        this.fpsShooter = fpsShooter;
        this.pathfinderPool = pathfinderPool;
        this.kpop = kpop;
        this.assetLoader = assetLoader;

        this.bots = new Map();          // entityId → bot record
        this._nextBotId = 1;
        this._installedMesh = false;
        this._counters = { spawned: 0, killed: 0, paths: 0, pathsFailed: 0, shots: 0, hits: 0 };
    }

    async _ensureInstalled() {
        if (this._installedMesh) return;
        if (!this.assetLoader?.installOBJText) return;
        await this.assetLoader.installOBJText("bot_grunt",  BOT_OBJ);
        await this.assetLoader.installOBJText("bot_sniper", BOT_OBJ);
        await this.assetLoader.installOBJText("bot_heavy",  BOT_OBJ);
        // Round 226 — mini-boss reuses the bot OBJ; the spec carries
        // a scale field that's applied at spawn time, so it appears
        // as a much larger silhouette without a separate model.
        await this.assetLoader.installOBJText("bot_miniboss", BOT_OBJ);
        // Round 230 — kaiju-derived bot kinds. All seven origins
        // (sky/space/cave/underground/water/hell/tech) share the
        // same OBJ; per-kind color tints tracer particles, per-kind
        // scale enlarges the silhouette. Installing them up front
        // keeps the first spawn fast (no async at gameplay time).
        for (const name of KAIJU_BOT_KIND_NAMES) {
            await this.assetLoader.installOBJText(name, BOT_OBJ);
        }
        // Round 234 — king-tier kaiju bosses
        for (const name of KING_KAIJU_BOT_KIND_NAMES) {
            await this.assetLoader.installOBJText(name, BOT_OBJ);
        }
        this._installedMesh = true;
    }

    /** A body for spawn(), which cannot wait and must not write files: only a level installs the bodies above, so a bot
     *  that a demo or the console set down before any level had been played was there, walked and shot, and could not be
     *  seen. A model of that name, loaded or on the engine's list, is left to come. */
    _blockBody(kind, spec) {
        const al = this.assetLoader;
        if (!al?.gl || !al.cache || !al._createMesh || al.cache.get(kind) || al._knownAssets?.has(kind)) return;
        const v = [], shape = BLOCK_BODIES[kind] || BLOCK_BODIES.soldier;
        for (const [x, y, z, w, h, l, c] of shape) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let k = 0; k < l; k++) v.push([x + i, y + j, z + k, c]);
        const g = buildVoxelMesh(v, { unit: 0.25 }), own = CREATURE_PALETTE[1], tint = spec?.color || own;
        let low = Infinity;
        for (let i = 1; i < g.positions.length; i += 3) low = Math.min(low, g.positions[i]);
        for (let i = 1; i < g.positions.length; i += 3) g.positions[i] -= low;      // it stands on its feet, as the installed body does
        for (let i = 0; i < g.colors.length; i += 3) if (Math.abs(g.colors[i] - own[0]) + Math.abs(g.colors[i + 1] - own[1]) + Math.abs(g.colors[i + 2] - own[2]) < 1e-3) g.colors.set(tint, i);
        const mesh = al._createMesh(g.positions.buffer, g.indices.buffer, g.normals.buffer, g.colors.buffer, { name: kind, vertexCount: g.vertexCount, indexCount: g.indices.length, hasNormals: true, hasColors: true });
        if (mesh) { al.cache.set(kind, mesh); al._ollamaRequested?.add?.(kind); }
    }

    // Spawn bots in each room of a WAD layout. density: 0..1 (per room)
    async spawnFromLayout(layout, opts = {}) {
        await this._ensureInstalled();
        const density = opts.density ?? 1.0;
        const fallbackKinds = opts.kinds || ["bot_grunt", "bot_sniper", "bot_heavy"];
        if (!layout?.rooms?.length) return { spawned: 0 };
        let count = 0;

        // Round 230 — Ollama may emit per-spawn kind hints via the
        // layout's spawns[] array. Honor those first (one bot per
        // hint), then fall through to the density-based randomized
        // fill so the rooms still feel populated. Hints with
        // "kaiju_X" map to "bot_kaiju_X" (BOT_KINDS has them merged).
        const consumedHints = new Set();
        if (Array.isArray(layout.spawns) && layout.spawns.length > 0) {
            for (let i = 0; i < layout.spawns.length; i++) {
                const hint = layout.spawns[i];
                const rawKind = (hint?.kind || "grunt").trim().toLowerCase();
                let botKind = "bot_grunt";
                if (rawKind.startsWith("kaiju_")) {
                    const candidate = `bot_${rawKind}`;
                    if (BOT_KINDS[candidate]) botKind = candidate;
                } else if (rawKind === "sniper")    botKind = "bot_sniper";
                else if (rawKind === "heavy")       botKind = "bot_heavy";
                else if (rawKind === "miniboss")    botKind = "bot_miniboss";
                else if (BOT_KINDS[`bot_${rawKind}`]) botKind = `bot_${rawKind}`;
                const x = hint.x ?? 0;
                const z = hint.z ?? 0;
                this.spawn({ x, z, kind: botKind });
                consumedHints.add(i);
                count++;
            }
        }

        // Density fill — only if the hint-driven spawn count is sparse
        // (gives Ollama-driven dungeons consistent crowding regardless
        // of how many hints the model emitted).
        for (const room of layout.rooms) {
            const area = room.w * room.d;
            const targetN = Math.max(0, Math.round(area / 70 * density));
            const inRoomHints = (layout.spawns || []).filter(h =>
                h.x >= room.x && h.x < room.x + room.w &&
                h.z >= room.z && h.z < room.z + room.d).length;
            const remaining = Math.max(0, targetN - inRoomHints);
            for (let i = 0; i < remaining; i++) {
                const margin = 1.5;
                const x = room.x + margin + Math.random() * (room.w - margin*2);
                const z = room.z + margin + Math.random() * (room.d - margin*2);
                const kind = fallbackKinds[Math.floor(Math.random() * fallbackKinds.length)];
                this.spawn({ x, z, kind });
                count++;
            }
        }
        if (this.kpop?.info && count > 0) {
            this.kpop.info("Hostiles deployed", `${count} bots across ${layout.rooms.length} rooms`).catch(()=>{});
        }
        return { spawned: count };
    }

    // Round 226 — spawn a single mini-boss in the exit room of the
    // current WAD layout. Falls back to the last room if no exit is
    // defined.
    // Round 234 — by default the boss is now a RANDOM KING-TIER
    // KAIJU. Each fight has a distinct identity (Hell King's
    // fire+curse rotation, Sky King's typhoon, Tide King's deluge).
    // Callers can override by passing opts.kind explicitly.
    async spawnMiniboss(layout, opts = {}) {
        await this._ensureInstalled();
        if (!layout?.rooms?.length) return null;
        const exitRoomId = layout.exit?.roomId;
        const room = (exitRoomId ? layout.rooms.find(r => r.id === exitRoomId) : null)
                  || layout.rooms[layout.rooms.length - 1];
        if (!room) return null;
        const cx = room.x + room.w / 2;
        const cz = room.z + room.d / 2;
        const kind = opts.kind || pickRandomKingKind();
        const bot = this.spawn({ x: cx, z: cz, kind });
        if (this.kpop?.info && bot) {
            const label = BOT_KINDS[kind]?.kingLabel || "MINI-BOSS";
            this.kpop.info(`⚠ ${label} awaits`, `In ${room.id || "exit room"}`).catch(()=>{});
        }
        return bot;
    }

    // Round 226 — list current bot kinds for HUD use (e.g. to show
    // a boss-HP bar). Returns Map<entityId, {kind, hp, maxHp}>.
    listBots() {
        const out = new Map();
        for (const [id, b] of this.bots) {
            out.set(id, { kind: b.kind, hp: b.hp, maxHp: b.maxHp, x: b.x, z: b.z });
        }
        return out;
    }

    spawn({ x, z, y: spawnY = null, kind = "bot_grunt", assetId = null, scale = null } = {}) {
        const spec = BOT_KINDS[kind] || BOT_KINDS.bot_grunt;
        // task #85 -- a world with a triangle-mesh collider (world.colliderBVH) has no _heightAt at all, so
        // the old (this.world?._heightAt?.(x, z) ?? 5) fallback silently spawned every bot at a hardcoded
        // y=5+1 there regardless of the real geometry underneath. A straight raycast down from well above any
        // plausible level finds the real surface instead, the same "explicit y wins, else find the ground"
        // priority as before -- just a second way of finding it.
        let y;
        if (spawnY != null) y = spawnY;
        else if (this.world?.colliderBVH) {
            const hit = this.world.colliderBVH.raycastFirst(x, 500, z, 0, -1, 0, 1000);
            y = (hit ? hit.point[1] : 0) + 1;
        } else {
            // 2026-12-30 -- main.js's _heightAt answers at whole blocks alone, so a bot put down at 12.5 was at no height at all (NaN): not drawn and seeing through hills until its first step, and a turret takes none.
            let h = this.world?._heightAt?.(x, z); if (hasVoxels(this.world)) h = standHeightAt(this.world, Math.floor(x), Math.floor(z)); if (!Number.isFinite(h)) h = this.world?._heightAt?.(Math.floor(x), Math.floor(z));
            y = (Number.isFinite(h) ? h : 5) + BOT_EYE;
        }
        // Round 226 — bot kinds may carry an explicit scale (boss = 2.6)
        // v1376 — optional explicit scale (height-normalised library bodies) wins.
        const useScale = (scale != null && scale > 0) ? scale : (spec.scale ?? 1);
        // v1374 — optional library-model body: keeps the logical kind (spec/hp/
        // behaviour) but renders a downloaded model when one is supplied + loaded.
        let useId = kind;
        try { this._blockBody(kind, spec); } catch (e) { console.warn("[BotManager] no block body for", kind, e?.message); }
        if (assetId && this.assetLoader?.cache?.get(assetId)) useId = assetId;
        const r = this.router.exec({
            type: "entity:spawnMesh",
            assetId: useId,
            kind,
            x, y, z, scale: useScale, yaw: 0,
        });
        if (!r?.ok || r.id == null) return null;

        const bot = {
            entityId: r.id,
            kind, spec,
            state: STATE_IDLE,
            hp: spec.hp, maxHp: spec.hp, scale: assetId ? spec.scale ?? 1 : useScale,
            x, y, z,
            yaw: 0,
            vy: 0, onGround: false,   // task #85 -- only read/written on the capsule path; unused (harmless) otherwise
            path: null,
            pathIdx: 0,
            pathRequestId: 0,
            pathRequestPending: false,
            lastPathTime: 0,
            patrolTargetX: x + (Math.random()-0.5)*16,
            patrolTargetZ: z + (Math.random()-0.5)*16,
            lastFireMs: 0,
            stateChangedMs: performance.now(),
        };
        this.bots.set(r.id, bot);
        this._counters.spawned++;

        // Register with FPS shooter so the player can shoot back
        if (this.fpsShooter?.registerEnemy) {
            // Round 234 — kings use their kingLabel ("HELL KING",
            // "TIDE KING", etc.) as the display name so the boss bar
            // shows it correctly. Other bots use the cleaned-up kind.
            const displayName = spec.kingLabel || kind.replace("bot_", "").toUpperCase();
            this.fpsShooter.registerEnemy(r.id, {
                hp: spec.hp,
                kind,
                name: displayName,
                onDeath: (entityId) => this._onBotKilled(entityId),
            });
        }
        // Spawn announcement (per-kind speech)
        if (this.kpop?.speak && spec.speech?.spawn && Math.random() < 0.3) {
            // Round 270 — pass per-NPC portrait so the OLLAMA panel
            // can label this line with the bot's kind + accent color
            // instead of "OLLAMA" generic.
            // Round 272 — pass voice profile (pitch/rate modifiers) so
            // the BrowserTTS route can render this bot with a distinct
            // sound vs other kinds. Falls back to plain M2 if no voice
            // profile or if BrowserTTS isn't in use.
            this.kpop.speak({
                Voice: spec.voice?.tag ?? "M2",
                Text: spec.speech.spawn,
                Portrait: { name: kind.replace(/^bot_/, ""), color: spec.color },
                VoiceProfile: spec.voice ?? null,
            }).catch(()=>{});
        }
        // v834 — auto-attach rig template to this bot if its kaiju origin
        // has a mapping in KIND_TO_RIG AND a corresponding rig template
        // is registered on window.kaijuRigs AND the bot's mesh is rigged.
        // Best-effort — failures are silent (no rig means attack origins
        // fall back to bot center as before).
        this._autoAttachRig(bot);
        return bot;
    }

    /**
     * v834 — best-effort auto-attach. Looks up KIND_TO_RIG[bot.spec.kaijuOrigin],
     * resolves the template from window.kaijuRigs, then calls
     * window.rigSystem.attachEntityRig if the kaiju's mesh is rigged.
     *
     * Task #38/#39 — a Trellis-generated GLB (ai/ComfyUIClient.js's image-
     * to-3D pipeline, landed via assetLoader.swapMesh) has geometry but no
     * skin/joints/weights/animations, so mesh.isRigged comes out false and
     * this used to just bail ("unrigged mesh — auto-attach skipped"). Now,
     * when the mesh is unrigged but we already resolved a matching rig
     * template above, we force-bind the mesh to THAT SAME template via
     * ForceSkin (rig/forceSkin.js) before falling through to
     * attachEntityRig. This is deliberately NOT autoSpineRig.js's fitted-
     * spine/dance approach: the kaiju already has a canonical, named-bone
     * pose (KIND_TO_RIG → window.kaijuRigs) that attack-origin lookups
     * elsewhere key off bone names like "mouth"/"claw_L"/"foot_L" — an
     * auto-fitted spine has no relationship to those names. ForceSkin's
     * MeshRigBinding(mesh, rig).autoBind() K=4-nearest-bone bind sets
     * mesh.skin.joints[i] = i = rig.bones[i], so the mesh's new joint
     * indices line up 1:1 with the exact rig object we then hand to
     * attachEntityRig — no separate name-matching step needed.
     */
    _autoAttachRig(bot) {
        try {
            const origin = bot.spec?.kaijuOrigin;
            if (!origin) return;          // not a kaiju
            const rigName = KIND_TO_RIG[origin];
            if (!rigName) return;
            const rig = window.kaijuRigs?.[rigName];
            if (!rig) return;             // template not loaded yet
            if (!window.rigSystem || !window.entityMeshRenderer) return;
            // Find the asset entry to get the mesh. The mesh's assetId is
            // typically the bot's kind (or some mapping). Best-effort lookup:
            // try kind directly, then assetId from the bot's spec.
            const assetId = bot.spec?.kind || bot.kind;
            const assetEntry = window.entityMeshRenderer.assetVAOs?.get(assetId);
            let mesh = assetEntry?.mesh || window.entityMeshRenderer.loader?.cache?.get(assetId);
            if (!mesh) return;            // asset not loaded yet
            if (!mesh.isRigged) {
                const forceSkin = window.forceSkin || installForceSkinGlobal();
                const fsRes = forceSkin.apply(assetId, rig, { renderer: window.entityMeshRenderer, mesh });
                if (!fsRes?.ok) return;    // force-skin failed — leave attack origins at bot center, as before
                this._counters.rigForceSkinned = (this._counters.rigForceSkinned || 0) + 1;
            }
            if (!mesh.isRigged) return;   // belt-and-suspenders — should be unreachable after a successful apply()
            const r = window.rigSystem.attachEntityRig(bot.id, rig, null, { mesh });
            if (r?.ok) {
                this._counters.rigAutoAttached = (this._counters.rigAutoAttached || 0) + 1;
            }
        } catch (e) {
            // Silent failure — auto-attach is opportunistic
        }
    }

    spawnAtPlayer(opts = {}) {
        const cam = this.fpsShooter?.camera || null;
        if (!cam?.position) return null;
        const ang = Math.random() * Math.PI * 2;
        const r = 6 + Math.random() * 4;
        return this.spawn({
            x: cam.position.x + Math.cos(ang) * r,
            z: cam.position.z + Math.sin(ang) * r,
            kind: opts.kind ?? "bot_grunt",
        });
    }

    _onBotKilled(entityId) {
        const bot = this.bots.get(entityId);
        if (!bot) return;
        this._counters.killed++;
        if (this.kpop?.speak && bot.spec.speech?.death && Math.random() < 0.4) {
            this.kpop.speak({
                Voice: bot.spec.voice?.tag ?? "M2",
                Text: bot.spec.speech.death,
                Portrait: { name: bot.kind.replace(/^bot_/, ""), color: bot.spec.color },
                VoiceProfile: bot.spec.voice ?? null,
            }).catch(()=>{});
        }
        // Round 255 — destruction FX: burst of fire + smoke particles
        // at the death position. Turrets and other dramatic-destruction
        // bots opt in via spec.destructionFx.
        if (bot.spec?.destructionFx && this.particles?.spawn) {
            // Fire core
            for (let i = 0; i < 20; i++) {
                this.particles.spawn({
                    x: bot.x + (Math.random() - 0.5) * 0.5,
                    y: bot.y + 1 + Math.random() * 1,
                    z: bot.z + (Math.random() - 0.5) * 0.5,
                    vx: (Math.random() - 0.5) * 8,
                    vy: 2 + Math.random() * 5,
                    vz: (Math.random() - 0.5) * 8,
                    ttl: 0.7, size: 0.32,
                    r: 1.0, g: 0.65, b: 0.20, a: 0.95,
                    gravity: 6,
                });
            }
            // Dark smoke trail (slower, longer-lived)
            for (let i = 0; i < 12; i++) {
                this.particles.spawn({
                    x: bot.x + (Math.random() - 0.5) * 0.8,
                    y: bot.y + 0.8,
                    z: bot.z + (Math.random() - 0.5) * 0.8,
                    vx: (Math.random() - 0.5) * 2,
                    vy: 1 + Math.random() * 2,
                    vz: (Math.random() - 0.5) * 2,
                    ttl: 1.6, size: 0.50,
                    r: 0.20, g: 0.18, b: 0.16, a: 0.70,
                });
            }
            if (this.fpsShooter?.audio?.playProcedural) {
                try { this.fpsShooter.audio.playProcedural("fps_kill", 0.7); } catch {}
            }
        }
        // Despawn entity (FPSShooter normally does this, but if we own the
        // onDeath we have to do it ourselves)
        try { this.router?.exec({ type: "entity:despawn", id: entityId }); } catch {}
        this.bots.delete(entityId);
    }

    // Round 252 — external boost hook. Called by FPSShooter when a boss
    // is enraged (low HP triggers +30% fire rate). The fireMul applies
    // multiplicatively to the bot's fire interval; <1 = faster.
    _boost(entityId, { fireMul = 1.0 } = {}) {
        const bot = this.bots.get(entityId);
        if (!bot) return false;
        bot.fireMul = (bot.fireMul ?? 1.0) * fireMul;
        // Visual cue: shift color slightly redder so the boss reads as
        // "angrier". Won't bake unless renderer reads bot.color per-frame.
        if (bot.spec?.color) {
            bot.color = [
                Math.min(1, (bot.color?.[0] ?? bot.spec.color[0]) + 0.15),
                Math.max(0, (bot.color?.[1] ?? bot.spec.color[1]) - 0.10),
                Math.max(0, (bot.color?.[2] ?? bot.spec.color[2]) - 0.10),
            ];
        }
        return true;
    }

    tick(dt) {
        if (this.bots.size === 0) return;
        const playerPos = this._playerPos();
        const nowMs = performance.now();
        // how fast the player runs, over the last fifth of a second or so; a jump to another place is no run
        const was = this._playerWas, v = this._playerV || (this._playerV = { x: 0, z: 0 }), k = Math.min(1, dt * 8);
        if (was && dt > 0) { const vx = (playerPos.x - was.x) / dt, vz = (playerPos.z - was.z) / dt, on = Math.hypot(vx, vz) < 40; v.x += ((on ? vx : 0) - v.x) * k; v.z += ((on ? vz : 0) - v.z) * k; }
        this._playerWas = { x: playerPos.x, z: playerPos.z }; playerPos.vx = v.x; playerPos.vz = v.z;
        for (const bot of this.bots.values()) {
            this._tickBot(bot, dt, playerPos, nowMs);
        }
    }

    _tickBot(bot, dt, playerPos, nowMs) {
        if (bot.state === STATE_DYING) return;
        // Round 231 — invulnerable bots (boss during phase 2) stop
        // moving and stop firing. They effectively hold their position
        // until the phase clears.
        if (bot.invulnerable) return;

        // Round 255 — capture pre-tick yaw for smooth interpolation.
        // Must happen BEFORE state handling (which may snap bot.yaw to
        // the target). _displayYaw lags behind bot.yaw smoothly.
        if (bot.spec.smoothYaw && bot._displayYaw == null) {
            bot._displayYaw = bot.yaw;
        }

        // Update sense: can we see the player?
        const dx = playerPos.x - bot.x;
        const dz = playerPos.z - bot.z;
        const distSq = dx*dx + dz*dz;
        const dist = Math.sqrt(distSq);
        const seesPlayer = this._look(bot, playerPos, dx, dz, dist, nowMs);

        // State machine
        switch (bot.state) {
            case STATE_IDLE:
                if (seesPlayer) this._transition(bot, STATE_ALERT);
                else if (nowMs - bot.stateChangedMs > 1500) this._transition(bot, STATE_PATROL);
                break;
            case STATE_PATROL:
                if (seesPlayer) this._transition(bot, STATE_ALERT);
                else this._tickPatrol(bot, dt, nowMs);
                break;
            case STATE_ALERT:
                bot.yaw = Math.atan2(bot.last.x - bot.x, bot.last.z - bot.z);
                if (nowMs - bot.stateChangedMs > ALERT_DURATION_MS) {
                    this._transition(bot, seesPlayer ? STATE_ENGAGE : STATE_SEARCH);
                }
                break;
            case STATE_ENGAGE:
                if (seesPlayer) this._tickEngage(bot, dt, playerPos, dist, nowMs);
                else if (nowMs - bot.seenMs > LOSE_MS) this._transition(bot, STATE_SEARCH);
                break;
            case STATE_SEARCH:
                if (seesPlayer) this._transition(bot, STATE_ENGAGE);
                else this._tickSearch(bot, dt, nowMs);
                break;
        }

        // Always update entity transform
        // Round 254 — flying bots (planes) hover at altitude above the
        // player. Set bot.y to playerPos.y + altitudeOffset so the bot
        // is always "in the air" relative to the kaiju.
        if (bot.spec.flying && playerPos.valid) {
            const targetY = playerPos.y + (bot.spec.altitudeOffset ?? 20);
            // Glide toward target altitude instead of snapping; gives a
            // nicer climb/descend feel.
            bot.y = bot.y + (targetY - bot.y) * Math.min(1, dt * 2);
        }
        // Round 255 — smooth yaw interpolation for bots that opt in.
        // The pre-tick capture happens at the top of _tickBot so the
        // display yaw can lag behind the true (snapped) bot.yaw.
        if (bot.spec.smoothYaw && bot._displayYaw != null) {
            // Shortest-angle interpolation. Wrap delta to [-π, π].
            let d = bot.yaw - bot._displayYaw;
            while (d > Math.PI) d -= 2 * Math.PI;
            while (d < -Math.PI) d += 2 * Math.PI;
            bot._displayYaw += d * Math.min(1, dt * 5);   // ~5 rad/sec rate
        }
        // Round 255 — turret destruction smoke. Below 50% HP the turret
        // smokes continuously. Read hp from fpsShooter._enemies which is
        // the authoritative HP store.
        if (bot.spec.destructionFx && this.fpsShooter?._enemies && this.particles?.spawn) {
            const info = this.fpsShooter._enemies.get(bot.entityId);
            if (info && info.maxHp > 0 && info.hp > 0 && info.hp < info.maxHp * 0.5) {
                // Throttle smoke to ~10 puffs/sec so we don't flood
                if (!bot._lastSmokeMs || nowMs - bot._lastSmokeMs > 100) {
                    bot._lastSmokeMs = nowMs;
                    this.particles.spawn({
                        x: bot.x + (Math.random() - 0.5) * 0.4,
                        y: bot.y + 1.2,
                        z: bot.z + (Math.random() - 0.5) * 0.4,
                        vx: (Math.random() - 0.5) * 0.5,
                        vy: 1.5 + Math.random() * 1.0,
                        vz: (Math.random() - 0.5) * 0.5,
                        ttl: 1.0, size: 0.45,
                        r: 0.35, g: 0.30, b: 0.28, a: 0.55,
                    });
                }
            }
        }
        this._updateEntityTransform(bot);
    }

    /**
     * 2026-12-30 -- DOES THIS BOT SEE THE PLAYER? In range, in front of it unless they are near or it is after them already, and with nothing in between. It looks eight times a second, not every frame, and each bot at moments of its own.
     * What it saw stands in bot.sees (the part that shows, relative to the player's eyes) and bot.last (where they were).
     */
    _look(bot, player, dx, dz, dist, nowMs) {
        if (!player.valid || dist > bot.spec.sightRange) return !!(bot.sees = null);
        if (!(nowMs < bot.lookMs)) {
            bot.lookMs = nowMs + LOOK_MS * (0.8 + 0.4 * Math.random());
            const spec = bot.spec, after = bot.state === STATE_ALERT || bot.state === STATE_ENGAGE, scale = bot.scale ?? spec.scale ?? 1;
            const part = after || spec.flying || !spec.speed || dist < NEAR || inView(bot.yaw, dx, dz)
                ? seenPart(this.world, spec.flying ? { x: bot.x, y: bot.y, z: bot.z } : eyeOf(this.world, bot.x, bot.y - BOT_EYE, bot.z, scale), player, player.h) : null;
            bot.sees = part && { down: player.y - part.y };
            if (part) { bot.seenMs = nowMs; bot.last = { x: player.x, y: player.y, z: player.z }; }
        }
        return !!bot.sees;
    }

    /** It has lost sight of the player: go to where they were, look round there, and give up. */
    _tickSearch(bot, dt, nowMs) {
        const to = bot.last, dist = to ? Math.hypot(to.x - bot.x, to.z - bot.z) : 0, there = !to || dist < 2 || !bot.spec.speed || nowMs - bot.stateChangedMs > SEARCH_MS;
        if (!there && !bot.aroundMs) {
            if (this.pathfinderPool && !bot.pathRequestPending && nowMs - bot.lastPathTime > PATH_REPLAN_MS) this._requestPath(bot, to.x, to.z);
            this._followPathOrSteer(bot, to.x, to.z, dt, this._waterSpeedMul(bot)); return;
        }
        if (!bot.aroundMs) { bot.aroundMs = nowMs; bot.aroundYaw = bot.yaw; }
        const t = (nowMs - bot.aroundMs) / AROUND_MS; bot.yaw = bot.aroundYaw + 2.4 * Math.sin(t * 2 * Math.PI);
        if (t >= 1) { bot.patrolTargetX = bot.x + (Math.random() - 0.5) * 16; bot.patrolTargetZ = bot.z + (Math.random() - 0.5) * 16; bot.last = null; this._transition(bot, STATE_PATROL); }
    }

    /** Somebody shot this bot (simulation/FPSShooter.js): it knows from where, and turns to look. */
    hurt(entityId) {
        const bot = this.bots.get(entityId), p = bot && this._playerPos(); if (!p?.valid || bot.state === STATE_ENGAGE || bot.state === STATE_DYING) return;
        bot.last = { x: p.x, y: p.y, z: p.z }; bot.yaw = Math.atan2(p.x - bot.x, p.z - bot.z); bot.lookMs = 0; bot.aroundMs = 0;
        if (bot.state !== STATE_ALERT) this._transition(bot, STATE_SEARCH);
    }

    _transition(bot, newState) {
        if (bot.state === newState) return;
        if (newState === STATE_SEARCH || bot.state === STATE_SEARCH) { bot.path = null; bot.way = null; bot.aroundMs = 0; bot.lastPathTime = 0; }
        bot.state = newState;
        bot.stateChangedMs = performance.now();
        if (newState === STATE_ENGAGE && this.kpop?.speak && bot.spec.speech?.engage && Math.random() < 0.3) {
            this.kpop.speak({
                Voice: bot.spec.voice?.tag ?? "M2",
                Text: bot.spec.speech.engage,
                Portrait: { name: bot.kind.replace(/^bot_/, ""), color: bot.spec.color },
                VoiceProfile: bot.spec.voice ?? null,
            }).catch(()=>{});
        }
    }

    _tickPatrol(bot, dt, nowMs) {
        // Refresh patrol target periodically
        const dx = bot.patrolTargetX - bot.x;
        const dz = bot.patrolTargetZ - bot.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 2) {
            // Round 269 — at night, civilian/wandering bots roam much
            // further. The world feels asleep all day if patrol radius
            // stays at ±8u. Reading the day/night cycle through
            // window._dayNight if available; falls back to daytime
            // radius when no cycle is wired.
            const period = (typeof window !== "undefined" && window._dayNight?.getPeriod)
                ? window._dayNight.getPeriod() : "day";
            const radius = (period === "night") ? 60 : 16;
            bot.patrolTargetX = bot.x + (Math.random() - 0.5) * radius;
            bot.patrolTargetZ = bot.z + (Math.random() - 0.5) * radius;
            return;
        }
        // Maybe request a path
        if (this.pathfinderPool && !bot.pathRequestPending &&
            (nowMs - bot.lastPathTime) > PATH_REPLAN_MS) {
            this._requestPath(bot, bot.patrolTargetX, bot.patrolTargetZ);
        }
        // Move along current path if any; else direct steer
        // Round 243 — water-aware speed: water kaiju move faster in
        // deep water, non-water kaiju get heavily slowed
        this._followPathOrSteer(bot, bot.patrolTargetX, bot.patrolTargetZ, dt, this._waterSpeedMul(bot));
    }

    _tickEngage(bot, dt, playerPos, dist, nowMs) {
        bot.yaw = Math.atan2(playerPos.x - bot.x, playerPos.z - bot.z);
        // Close to fireRange if too far, hold position otherwise
        const fireRange = bot.spec.fireRange;
        if (dist > fireRange) {
            // Move toward player; request path if stale
            if (this.pathfinderPool && !bot.pathRequestPending &&
                (nowMs - bot.lastPathTime) > REPATH_ON_ENGAGE_MS) {
                this._requestPath(bot, playerPos.x, playerPos.z);
            }
            this._followPathOrSteer(bot, playerPos.x, playerPos.z, dt, this._waterSpeedMul(bot));
        }
        // Fire if cooldown elapsed
        // Round 252 — fireMul lets external systems (FPSShooter enrage)
        // scale the bot's fire rate. Default 1.0; set <1 to fire faster.
        const fireMul = bot.fireMul ?? 1.0;
        const interval = bot.spec.fireInterval * 1000 * fireMul;
        if (nowMs - bot.lastFireMs >= interval && dist <= fireRange) {
            this._botFire(bot, playerPos);
            bot.lastFireMs = nowMs;
        }
    }

    _botFire(bot, player) {
        this._counters.shots++;
        // 2026-12-30 -- at the part of the player that shows, and now and then beside it (botSight.mjs says how often)
        const ax = player.x - bot.x, az = player.z - bot.z, far = Math.hypot(ax, az) || 1, across = Math.abs((player.vx || 0) * az - (player.vz || 0) * ax) / far;
        const hit = Math.random() < hitChance({ aim: bot.spec.aim, dist: far, range: bot.spec.fireRange, across, h: player.h }), playerPos = { x: player.x, y: player.y - (bot.sees?.down || 0), z: player.z };
        if (hit) this._counters.hits++;
        else { const by = (Math.random() < 0.5 ? -1 : 1) * (0.9 + 0.9 * Math.random()); playerPos.x += az / far * by + ax / far * 3; playerPos.z += -ax / far * by + az / far * 3; playerPos.y += Math.random() * 0.8; }
        // Round 233 — kaiju bots fire with their signature attack
        // visualization. Non-kaiju bots (grunt/sniper/heavy/miniboss)
        // keep the original tracer-line look.
        const kaijuOrigin = bot.spec.kaijuOrigin;
        if (kaijuOrigin && this.particles?.spawn) {
            // Round 234 — kings rotate through multiple attacks
            let attackName;
            if (bot.spec.attackRotation?.length > 1) {
                const idx = (bot.attackRotIdx ?? 0) % bot.spec.attackRotation.length;
                attackName = bot.spec.attackRotation[idx];
                bot.attackRotIdx = idx + 1;
            } else {
                attackName = KIND_TO_ATTACK[kaijuOrigin];
            }
            const attack = attackName ? KAIJU_ATTACKS[attackName] : null;
            if (attack) {
                this._fireKaijuAttack(bot, playerPos, attack, attackName);
                if (hit && this.fpsShooter?.takeDamage) {
                    // Round 242 — favored-hour damage boost (+25%)
                    const dmg = bot.spec.damage * periodDamageMultiplier(bot);
                    this.fpsShooter.takeDamage(dmg, bot.entityId);
                }
                return;
            }
        }
        // Default tracer line for non-kaiju bots
        const [r, g, b] = bot.spec.color;
        if (this.particles?.spawn) {
            const dx = playerPos.x - bot.x;
            const dy = playerPos.y - bot.y - 1.5;   // it leaves 1.5 up, and goes to where it aims
            const dz = playerPos.z - bot.z;
            const dist = Math.hypot(dx, dy, dz) || 1;
            const steps = Math.min(20, Math.floor(dist));
            for (let i = 0; i < steps; i++) {
                const t = i / steps;
                this.particles.spawn({
                    x: bot.x + dx * t,
                    y: bot.y + 1.5 + dy * t,
                    z: bot.z + dz * t,
                    ttl: 0.15, size: 0.18,
                    r, g, b, a: 0.9,
                });
            }
        }
        if (hit && this.fpsShooter?.takeDamage) {
            this.fpsShooter.takeDamage(bot.spec.damage, bot.entityId);
        }
    }

    // Round 233 — visualize a kaiju attack based on its family. Damage
    // is applied at fire time (same as other bots) so the visual is
    // decoupled from hit timing — the player can't tell whether the
    // damage arrived with the visual or just before it, and the gain
    // in clarity ("you got hit by a fireball, not lightning") is real.
    //
    // Families:
    //   beam       — dense line of particles bot→player; lightning is
    //                special-cased to drop from above the player
    //   projectile — single fast-moving head + sparse trail along arc
    //   aoe        — expanding ring of particles at the player's feet
    _fireKaijuAttack(bot, playerPos, attack, attackName) {
        // Round 274 — mega-attack variants for absorb-tier kaiju. At
        // tier 7+ the absorbed energy converts into a damage + range
        // multiplier on the kaiju's outgoing attacks. Tier 7 = 1.5×,
        // tier 8 = 2×, tier 9 = 3× damage. (Tier 10 is termination —
        // attack never fires because the kaiju is gone.)
        const km = this.kaijuManager;
        let kSelf = null;
        if (km?.kaiju && bot.spec?.kaijuOrigin) {
            for (const k of km.kaiju.values()) {
                if (k.kind !== bot.spec.kaijuOrigin) continue;
                const dx = k.position.x - bot.x;
                const dz = k.position.z - bot.z;
                if (dx*dx + dz*dz > 0.6 * 0.6) continue;
                kSelf = k; break;
            }
        }
        const megaMul = (kSelf && kSelf.absorbTier >= 7)
            ? (kSelf.absorbTier === 7 ? 1.5 : kSelf.absorbTier === 8 ? 2.0 : 3.0)
            : 1.0;
        if (megaMul > 1) {
            // Clone the attack with bumped damage + range. Doesn't
            // mutate the shared KAIJU_ATTACKS registry.
            attack = { ...attack,
                damage: attack.damage * megaMul,
                range:  attack.range  * Math.min(1.6, 1 + (megaMul - 1) * 0.3),
            };
        }
        const [ar, ag, ab] = attack.color || bot.spec.color;
        const family = attack.family;
        let sx = bot.x, sy = bot.y + 1.5, sz = bot.z;
        // v829/v831 — resolve attack.originBone via rigSystem if the kaiju has
        // a rig bridge attached. Particles + projectiles spawn from the
        // anatomically-correct bone (mouth, eye, claw) instead of bot center.
        // v831 — cached boneIdx lookup avoids re-scanning rig.bones on every
        // attack fire (~25 attacks × N kaiju × per-frame searches add up).
        if (attack.originBone && window.rigSystem) {
            const ownerId = bot.id;
            // Cache key: "ownerId|boneName". Cache stored on the BotManager
            // so it's per-instance + GC'd with the manager.
            this._boneIdxCache = this._boneIdxCache || new Map();
            // v833 — per-bridge gen counter. If the bridge for this owner
            // is replaced, its _gen changes and the cache entry invalidates
            // only for THIS owner's cached lookups (not all owners' caches).
            const bridge = window.rigSystem._entityBridges?.get(ownerId);
            const gen = bridge?._gen ?? window.rigSystem._bridgeGen ?? 0;
            const cacheKey = ownerId + "|" + attack.originBone;
            let cached = this._boneIdxCache.get(cacheKey);
            if (!cached || cached.gen !== gen) {
                const idx = window.rigSystem.boneIdxByName(ownerId, attack.originBone);
                cached = { idx, gen };
                this._boneIdxCache.set(cacheKey, cached);
            }
            if (cached.idx >= 0) {
                const bonePos = window.rigSystem.getBoneWorldPos(ownerId, cached.idx);
                if (bonePos) { sx = bonePos[0]; sy = bonePos[1]; sz = bonePos[2]; }
            }
        }
        const tx = playerPos.x, ty = playerPos.y, tz = playerPos.z;
        // Round 248 — sprite-derived visual modifiers. Each kaiju attack
        // carries a SPRITE id (CIRCLE/SMOKE/SPARK/DUST/EMBER/GLYPH/HALO/RUNE)
        // that the v1 particle system ignored. We honor it here by scaling
        // particle size/count/ttl, giving each attack a distinct readable
        // signature — without needing a real texture atlas.
        const mod = SPRITE_MODS[attack.sprite | 0] || SPRITE_MODS_DEFAULT;

        // Round 234 — name-specific king visualizations. These are
        // cosmetic overrides on top of the family branches; for the
        // king-tier attacks the signature visuals matter more than
        // the generic family shape.
        if (attackName === "deluge") {
            // Heavy vertical rain — sustained downpour over a wide
            // area around the player. ~40 blue droplets falling from
            // y+12 downward, scattered within a 5u radius.
            for (let i = 0; i < 40; i++) {
                const a = Math.random() * Math.PI * 2;
                const r = Math.random() * 5;
                this.particles.spawn({
                    x: tx + Math.cos(a) * r,
                    y: ty + 8 + Math.random() * 6,
                    z: tz + Math.sin(a) * r,
                    vy: -14 - Math.random() * 6,
                    ttl: 0.7, size: 0.18,
                    r: ar, g: ag, b: ab, a: 0.85,
                });
            }
            // Splash ring at ground level
            for (let i = 0; i < 12; i++) {
                const a = (i / 12) * Math.PI * 2;
                this.particles.spawn({
                    x: tx + Math.cos(a) * 0.6,
                    y: ty + 0.1,
                    z: tz + Math.sin(a) * 0.6,
                    vx: Math.cos(a) * 2, vy: 1, vz: Math.sin(a) * 2,
                    ttl: 0.5, size: 0.22,
                    r: 0.6, g: 0.8, b: 1.0, a: 0.7,
                    gravity: -1.5,
                });
            }
            return;
        }
        if (attackName === "typhoon") {
            // Rotating debris vortex around the player. 24 particles
            // arranged around a ring with TANGENTIAL velocity, plus a
            // central updraft.
            for (let i = 0; i < 24; i++) {
                const a = (i / 24) * Math.PI * 2;
                const r = 1.5 + Math.random() * 1.5;
                const px = tx + Math.cos(a) * r;
                const pz = tz + Math.sin(a) * r;
                // Tangential velocity (perpendicular to radius)
                const tangentX = -Math.sin(a) * 6;
                const tangentZ = Math.cos(a) * 6;
                this.particles.spawn({
                    x: px, y: ty + Math.random() * 2.5, z: pz,
                    vx: tangentX, vy: 1.5 + Math.random(), vz: tangentZ,
                    ttl: 0.8, size: 0.28,
                    r: ar, g: ag, b: ab, a: 0.85,
                    gravity: -0.8,
                });
            }
            return;
        }
        if (attackName === "plague") {
            // Lingering green particle cloud at the player's position.
            // Slow-moving, longer TTL — reads as a sustained sickly
            // miasma rather than a single hit.
            for (let i = 0; i < 28; i++) {
                this.particles.spawn({
                    x: tx + (Math.random() - 0.5) * 3,
                    y: ty + Math.random() * 2.5,
                    z: tz + (Math.random() - 0.5) * 3,
                    vx: (Math.random() - 0.5) * 1.2,
                    vy: 0.4 + Math.random() * 0.6,
                    vz: (Math.random() - 0.5) * 1.2,
                    ttl: 1.5 + Math.random(),
                    size: 0.40 + Math.random() * 0.20,
                    r: ar, g: ag, b: ab, a: 0.55,
                    gravity: -0.3,
                });
            }
            return;
        }
        if (attackName === "flamethrower") {
            // Cone of fire from bot toward player. Multiple particles
            // spread within ~20° cone, fast-moving, short-lived.
            const dx = tx - sx, dy = ty - sy, dz = tz - sz;
            const dist = Math.hypot(dx, dy, dz) || 1;
            const dirX = dx / dist, dirY = dy / dist, dirZ = dz / dist;
            // Perpendicular vectors for cone spread
            const upX = 0, upY = 1, upZ = 0;
            // right = dir × up (cross product)
            const rightX = dirY * upZ - dirZ * upY;
            const rightY = dirZ * upX - dirX * upZ;
            const rightZ = dirX * upY - dirY * upX;
            for (let i = 0; i < 24; i++) {
                const spread = 0.25;
                const sx1 = (Math.random() - 0.5) * spread;
                const sy1 = (Math.random() - 0.5) * spread;
                const speed = 18 + Math.random() * 6;
                this.particles.spawn({
                    x: sx, y: sy, z: sz,
                    vx: (dirX + rightX * sx1) * speed,
                    vy: (dirY + sy1) * speed,
                    vz: (dirZ + rightZ * sx1) * speed,
                    ttl: 0.35 + Math.random() * 0.15,
                    size: 0.32 + Math.random() * 0.16,
                    // Hot-to-cool fade: yellow/orange near origin
                    r: 1.0, g: 0.55 + Math.random() * 0.25, b: 0.15,
                    a: 0.95,
                    gravity: -1,
                });
            }
            return;
        }

        if (family === "beam") {
            if (attackName === "lightning") {
                // Vertical lightning column striking down on the player
                const top = ty + 14;
                const steps = 18;
                for (let i = 0; i < steps; i++) {
                    const t = i / steps;
                    // Add small horizontal jitter so the bolt feels electric
                    const jx = (Math.random() - 0.5) * 0.4;
                    const jz = (Math.random() - 0.5) * 0.4;
                    this.particles.spawn({
                        x: tx + jx, y: top - t * (top - ty + 0.5), z: tz + jz,
                        ttl: 0.22 + Math.random() * 0.08,
                        size: 0.32 + Math.random() * 0.12,
                        r: ar, g: ag, b: ab, a: 0.95,
                    });
                }
                // Bright flash at the impact point
                for (let i = 0; i < 8; i++) {
                    const a = (i / 8) * Math.PI * 2;
                    this.particles.spawn({
                        x: tx + Math.cos(a) * 0.4,
                        y: ty + 0.2,
                        z: tz + Math.sin(a) * 0.4,
                        vx: Math.cos(a) * 3, vy: 0.5, vz: Math.sin(a) * 3,
                        ttl: 0.3, size: 0.30,
                        r: 1, g: 1, b: 0.7, a: 0.8,
                    });
                }
                return;
            }
            // Generic beam — denser/brighter than tracer, from bot to player
            const dx = tx - sx, dy = ty - sy, dz = tz - sz;
            const dist = Math.hypot(dx, dy, dz) || 1;
            const steps = Math.max(20, Math.min(45, Math.floor(dist * 1.8 * mod.countBoost)));
            for (let i = 0; i < steps; i++) {
                const t = i / steps;
                this.particles.spawn({
                    x: sx + dx * t, y: sy + dy * t, z: sz + dz * t,
                    ttl: 0.30 * mod.ttlBoost, size: 0.28 * mod.sizeBoost,
                    r: ar, g: ag, b: ab, a: 0.95,
                });
            }
            // Muzzle flash at the bot end
            for (let i = 0; i < 6; i++) {
                this.particles.spawn({
                    x: sx + (Math.random()-0.5)*0.4,
                    y: sy + (Math.random()-0.5)*0.4,
                    z: sz + (Math.random()-0.5)*0.4,
                    ttl: 0.18, size: 0.36,
                    r: 1, g: 1, b: 1, a: 0.7,
                });
            }
            return;
        }

        if (family === "projectile") {
            // Fast-moving "head" particle with velocity toward player +
            // trail of slower particles spread along the path. The head
            // uses ttl/velocity so it actually travels; the trail uses
            // pre-positioned particles with brief lives to suggest motion.
            const dx = tx - sx, dy = ty - sy, dz = tz - sz;
            const dist = Math.hypot(dx, dy, dz) || 1;
            const speed = 32;             // m/s — fast enough to read as projectile
            const ttl = dist / speed;
            // Head
            this.particles.spawn({
                x: sx, y: sy, z: sz,
                vx: dx / ttl, vy: dy / ttl + 1.5, vz: dz / ttl,
                ttl: ttl + 0.05,
                size: 0.55 * mod.sizeBoost,
                r: ar, g: ag, b: ab, a: 1.0,
                gravity: -3,            // small arc downward
            });
            // Sparse trail — 8 particles distributed along the path,
            // each with a short TTL so they fade quickly
            const trailCount = Math.max(4, Math.round(8 * mod.countBoost));
            for (let i = 0; i < trailCount; i++) {
                const t = i / trailCount;
                this.particles.spawn({
                    x: sx + dx * t * 0.3,
                    y: sy + dy * t * 0.3,
                    z: sz + dz * t * 0.3,
                    vx: dx / ttl * (1 - t * 0.5),
                    vy: dy / ttl * (1 - t * 0.5) + 0.8,
                    vz: dz / ttl * (1 - t * 0.5),
                    ttl: (0.20 + Math.random() * 0.15) * mod.ttlBoost,
                    size: (0.28 + Math.random() * 0.08) * mod.sizeBoost,
                    r: ar * 0.9, g: ag * 0.5, b: ab * 0.3, a: 0.75,
                    gravity: -1,
                });
            }
            return;
        }

        if (family === "aoe") {
            // Expanding ring of particles centered on the player.
            // Suggests an area effect rather than a focused hit.
            const ringCount = Math.max(8, Math.round(16 * mod.countBoost));
            for (let i = 0; i < ringCount; i++) {
                const a = (i / ringCount) * Math.PI * 2;
                this.particles.spawn({
                    x: tx + Math.cos(a) * 0.3,
                    y: ty + 0.1,
                    z: tz + Math.sin(a) * 0.3,
                    vx: Math.cos(a) * 4.5,
                    vy: 0.8,
                    vz: Math.sin(a) * 4.5,
                    ttl: 0.55 * mod.ttlBoost, size: 0.34 * mod.sizeBoost,
                    r: ar, g: ag, b: ab, a: 0.9,
                    gravity: -0.5,
                });
            }
            // Central pulse
            const pulseCount = Math.max(4, Math.round(8 * mod.countBoost));
            for (let i = 0; i < pulseCount; i++) {
                this.particles.spawn({
                    x: tx + (Math.random()-0.5)*0.6,
                    y: ty + Math.random() * 1.5,
                    z: tz + (Math.random()-0.5)*0.6,
                    vy: 2 + Math.random() * 2,
                    ttl: 0.45 * mod.ttlBoost, size: 0.40 * mod.sizeBoost,
                    r: ar, g: ag, b: ab, a: 0.85,
                    gravity: -1.5,
                });
            }
            return;
        }

        // Unknown family — fall back to the tracer line
        const [r, g, b] = bot.spec.color;
        const dx = tx - sx, dy = ty - sy, dz = tz - sz;
        const dist = Math.hypot(dx, dy, dz) || 1;
        const steps = Math.min(20, Math.floor(dist));
        for (let i = 0; i < steps; i++) {
            const t = i / steps;
            this.particles.spawn({
                x: sx + dx * t, y: sy + dy * t, z: sz + dz * t,
                ttl: 0.15, size: 0.18,
                r, g, b, a: 0.9,
            });
        }
    }

    // Round 243 — water-aware bot speed. Returns a multiplier to apply
    // to base speed based on (a) the depth of water in the bot's current
    // room and (b) whether the bot is a water-origin kaiju.
    //   • water kaiju in deep water (≥3) → 1.30  (at home, hunts faster)
    //   • non-water kaiju in deep water  → 0.40  (badly slowed)
    //   • anyone in shallow/dry           → 1.00  (default)
    // Wading depth (3-4) and swimming depth (5+) both count as "deep"
    // for this purpose — the AI doesn't know the difference, and the
    // gameplay effect is the same: don't go in there unless you're built
    // for it.
    _waterSpeedMul(bot) {
        const depth = this._botRoomWaterDepth(bot);
        if (depth < 3) return 1.0;
        const origin = bot?.spec?.kaijuOrigin;
        if (origin === "water") return 1.30;
        return 0.40;
    }

    _botRoomWaterDepth(bot) {
        const layout = this.fpsShooter?.ollamaLevelGen?._lastLevel
            || this._ollamaLevelGen?._lastLevel
            || null;
        if (!layout?.rooms?.length) return 0;
        const bx = bot.x, bz = bot.z;
        for (const r of layout.rooms) {
            if (bx >= r.x && bx < r.x + r.w && bz >= r.z && bz < r.z + r.d) {
                return r.water | 0;
            }
        }
        return 0;
    }

    _followPathOrSteer(bot, gx, gz, dt, speedMul) {
        const speed = bot.spec.speed * speedMul;
        const path = bot.path;
        let tx, tz;
        if (path && bot.pathIdx < path.length) {
            // Follow current waypoint
            const wp = path[bot.pathIdx];
            tx = wp.x; tz = wp.z;
            const wdx = tx - bot.x, wdz = tz - bot.z;
            if (Math.hypot(wdx, wdz) < 1.5) {
                bot.pathIdx++;
                if (bot.pathIdx >= path.length) {
                    bot.path = null;
                    bot.pathIdx = 0;
                }
            }
        } else {
            tx = gx; tz = gz;
        }
        if (this._search) this._searchOn();
        // 2026-12-30 -- its own way about whatever barred it (_wayRound), as long as it is still for this goal
        const way = bot.way; if (way) { if (Math.hypot(tx - way.gx, tz - way.gz) > 4 || way.i >= way.to.length) bot.way = null; else { const p = way.to[way.i]; if (Math.hypot(p.x - bot.x, p.z - bot.z) < 0.25) way.i++; const q = way.to[Math.min(way.i, way.to.length - 1)]; tx = q.x; tz = q.z; } }
        const dx = tx - bot.x, dz = tz - bot.z;
        const dist = Math.hypot(dx, dz);
        // Task board #85 -- a world with a triangle-mesh collider (world.colliderBVH: controllerLabWorld.mjs,
        // splatWalkWorld.mjs, platformCarryWorld.mjs, mesh/colliderFromGLB.mjs) takes priority over the
        // height-only oracle below, mirroring camera.js's own three-tier dispatch (task #13 Stage B beats
        // Stage A). Every existing world this file has ever run bots in (WAD dungeons, the kaiju sandbox, OGRE)
        // exposes _heightAt, not colliderBVH, so _botCapsuleBVH() returns null there and every line below this
        // check runs exactly as it always has.
        const capsuleBVH = this._botCapsuleBVH();
        if (capsuleBVH) {
            if (dist > 0.01) {
                this._stepBotCapsule(bot, dx / dist, dz / dist, Math.min(dist, speed * dt), dt, capsuleBVH);
                bot.yaw = Math.atan2(dx, dz);
            } else {
                this._stepBotCapsule(bot, 0, 0, 0, dt, capsuleBVH);
            }
            return;
        }
        if (dist > 0.01) {
            // *** v4545 -- GROUND-FOLLOWING INSTEAD OF A HORIZONTAL MOVE FOLLOWED BY A HARD Y SNAP. ***
            //
            // What this replaced moved the bot at `speed` HORIZONTALLY and then wrote
            // bot.y = _heightAt(x, z) + 1, which has two consequences nobody chose. A slope was climbed at
            // full horizontal speed, so the distance actually travelled along the ground ran to
            // speed * sec(theta) -- 1.414x at 45 degrees, more than double at 63 -- and NO SLOPE WAS EVER
            // TOO STEEP, because a vertical cliff and a flat floor are the same one-line snap.
            //
            // physics/character/terrainWalk.mjs holds the surface speed at `speed` instead and refuses
            // ground steeper than the limit, sliding along the contour rather than sticking to it. THE
            // SLIDE IS THE PART THAT MATTERS HERE and it is this tree's own ruling: v4187's dungeonWalls
            // round faced the same trade and Keith's call was that refusing a move must not mean standing
            // at the wall waiting to be killed -- put a hand on it and walk.
            //
            // The old snap is kept as the fallback for a world that exposes no _heightAt, because a bot
            // that stops moving is worse than a bot that climbs a cliff.
            const ground = this._groundOracle();
            let handled = false;
            if (ground) {
                // *** stepTerrainFan, NOT stepTerrain, AND THE DIFFERENCE IS A BOT THAT MOVES. *** The
                // paragraph above states this tree's ruling that "refusing a move must not mean standing at
                // the wall waiting to be killed", and the line below then treated `blocked` as HANDLED --
                // parking the bot at its own unchanged position and skipping every fallback. Measured by
                // spawning a real bot in a real boot of index.html: it walked 6.28 units, reached
                // (5.957, 1.986), and stood there for the remaining 429 frames WITH 21 OF ITS 24 COMPASS
                // DIRECTIONS OPEN. The refusal was correct -- the cell it wanted is a two-unit drop reading
                // 65.9 degrees against this limit of 55 -- so the fix is not in the physics; it is that
                // nothing asked a second question. stepTerrainFan tries the wish, then fans around it.
                // *** WHICH BODY IS ASKING, WHICH THE ORACLE HAD NO WAY TO KNOW. *** standHeightAt
                // returns ONE height for a column, and more than half of this world's columns hold more
                // than one standable surface -- 51.3% of 1,681, up to 47 voxels apart. Without this the
                // probe answered whichever surface the terrain model named, which is the upper one, so a
                // bot in a tunnel or under a cave roof was told the ground was above its head. The oracle
                // stays cached per world (rebuilding it per frame is the expensive part); this field is
                // the one thing that changes per body, and it is the SAME quantity handed to pos[1] below.
                this._groundY = bot.y - BOT_EYE;
                this._throughTrunks = !!bot.spec?.flying || BOT_CAPSULE_HEIGHT * (bot.spec?.scale ?? 1) > 3;      // planes, and the giants among them, go through trees, as a driven kaiju does
                this._throughTrunks ||= this._atTrunk(bot.x, bot.z);                        // and a trunk it was put into does not hold a bot
                // 2026-12-30 -- on blocks a bot climbs a block at a time, as a player does (blockGround), and looks for a way round what bars it (_wayRound); a world without blocks walks as it did
                const blocks = ground.blocks; if (blocks && !bot.spec?.flying && !roomAt(this.world, bot.x, bot.z, this._groundY)) { const up = standHeightAt(this.world, Math.floor(bot.x), Math.floor(bot.z)); if (up !== null) this._groundY = up; }      // put into rock: out on top
                const feet = this._groundY; if (blocks) this._groundY = standHeightAt(this.world, Math.floor(bot.x), Math.floor(bot.z), { y: feet, stepUp: 1 }) ?? feet;      // it steps from the block it stands on
                const r = blocks && !bot.spec?.flying && feet - this._groundY > BOT_STEP ? { airborne: true } : stepTerrainFan({      // over an edge it falls, whatever stands in front of it
                    pos: [bot.x, feet, bot.z], ground, wish: this._roundTrunks(bot, dx / dist, dz / dist),
                    dt, speed, maxSlopeDeg: this.botMaxSlopeDeg ?? 55,
                    stepHeight: BOT_STEP + (blocks ? 1 : 0), snapDown: BOT_STEP, convention: SURFACE,      // on blocks the ground itself refuses a wall; between two smoothed heights up to a block more can lie
                });
                if (r.fanned) this._detours = (this._detours || 0) + 1;
                if (blocks && !bot.spec?.flying && (r.blocked || r.fanned)) this._wayRound(bot, gx, gz);
                if (r.grounded || r.blocked) {
                    bot.x = r.pos[0]; bot.z = r.pos[2]; bot.y = r.pos[1] + BOT_EYE;
                    bot.vy = 0;                       // standing on something: the fall is over
                    handled = true;
                } else if (r.airborne) {
                    // *** AIRBORNE IS A STATE THIS FILE USED TO DROP ON THE FLOOR. *** A body more than
                    // snapDown above the ground matches neither `grounded` nor `blocked`, so it fell to the
                    // branch below and was written to `world._heightAt(x, z) + BOT_EYE`: the terrain MODEL,
                    // in ONE frame, with no fall and no voxel check. Measured over 441 columns of this
                    // world, that write disagrees with where a falling body actually lands in 167 of them
                    // (37.9%), by up to 44 voxels, and lands INSIDE SOLID ROCK in 39 (8.8%) -- the defect
                    // v4542 repaired, on the branch v4542 did not touch. It falls now.
                    //
                    // *** THE HORIZONTAL STEP IS TAKEN HERE AND NOT READ OFF terrainWalk, AND THE FIRST
                    // DRAFT OF THIS BRANCH GROUNDED EVERY PLANE IN THE GAME. *** stepTerrainFan reports
                    // movedH = 0 on an airborne step -- it is a GROUND controller and an airborne body is
                    // not its business -- so taking r.pos moved the body nowhere, and setting handled=true
                    // skipped the fallback below, which advanced x and z at full speed and was the only
                    // reason a flying bot moved at all. Measured against HEAD on a bot_plane steering at a
                    // player 40 away: 14.0000 units/s before, 0.0000 after. Horizontal motion while
                    // airborne belongs to the CONTROLLER, which is this file; fallBody's own header
                    // disclaims air control and is right to.
                    const wasX = bot.x, wasZ = bot.z;
                    bot.x += (dx / dist) * speed * dt;
                    bot.z += (dz / dist) * speed * dt;
                    if (this._atTrunk(bot.x, bot.z) || (ground.blocks && !bot.spec?.flying && !roomAt(this.world, bot.x, bot.z, bot.y - BOT_EYE))) { bot.x = wasX; bot.z = wasZ; }        // a fall takes nobody through a tree, or into rock
                    // *** AND A FLYING BOT'S HEIGHT ALREADY HAS AN OWNER. *** _tickBot glides bot.y toward
                    // playerPos.y + altitudeOffset after this returns, so applying gravity here would be a
                    // second author for one number -- which is the shape of defect this session has spent
                    // four rounds removing. A plane is airborne by design, not by accident.
                    if (!bot.spec?.flying) {
                        const f = fallStep({ pos: [bot.x, bot.y - BOT_EYE, bot.z], vy: bot.vy ?? 0,
                                             surfaceUnder: this._fallSurface(), dt });
                        bot.y = f.pos[1] + BOT_EYE;
                        bot.vy = f.vy;
                    }
                    handled = true;
                }
            }
            if (!handled) {
                bot.x += (dx / dist) * speed * dt;
                bot.z += (dz / dist) * speed * dt;
                try { bot.y = (this.world?._heightAt?.(bot.x, bot.z) ?? bot.y) + BOT_EYE; } catch {}
            }
            bot.yaw = Math.atan2(dx, dz);
        } else {
            // *** STANDING STILL USED TO WRITE THE TERRAIN MODEL EVERY FRAME, WHICH UNDID v4540 ONE FILE
            // OVER. *** v4540 gave stepTerrain's zero-wish branch the walking path's own allowances so a
            // body standing under a bridge would stop being lifted onto the roof -- and this line then
            // ignored its answer and wrote the model's anyway. A standing body is asked the same question
            // as a moving one now, and falls if the answer is that it is not on anything.
            if (!bot.spec?.flying) {
                const surf = this._fallSurface();
                const f = fallStep({ pos: [bot.x, bot.y - BOT_EYE, bot.z], vy: bot.vy ?? 0, surfaceUnder: surf, dt });
                bot.y = f.pos[1] + BOT_EYE;
                bot.vy = f.landed ? 0 : f.vy;
            }
        }
    }

    // Task board #85 -- the world's full triangle-mesh collider, when it has one. Direct property read, the
    // same shape as camera.js's own _capsuleWorldBVH() (task #80): no caching needed, nothing to build.
    _botCapsuleBVH() {
        const w = this.world;
        return (w && w.colliderBVH) ? w.colliderBVH : null;
    }

    /**
     * Task board #85 -- capsule-vs-mesh resolution for one bot, mirroring camera.js's own _moveFPCapsule: while
     * airborne, gravity integrates into bot.vy; depenetrateCapsule (physics/character/capsuleCollide.mjs, task
     * #80) resolves the capsule against the world's mesh collider -- walls, ceilings, props, arbitrary
     * geometry, not just a ground height -- and bot.onGround persists the same way camera.js's _fpOnGround
     * does. Called for both an actively-steering bot (wishX/wishZ, moveLen > 0) and one standing still
     * (moveLen = 0) so a bot that stops moving still settles under gravity instead of freezing mid-air, the
     * same "still sit on the surface" guarantee the height-oracle path already gives.
     */
    _stepBotCapsule(bot, wishX, wishZ, moveLen, dt, bvh) {
        const scale = bot.spec?.scale ?? 1;
        const radius = BOT_CAPSULE_RADIUS * scale, height = BOT_CAPSULE_HEIGHT * scale;
        // A flying bot's height is owned by _tickBot's altitude glide, the same rule the height-oracle path
        // below applies by skipping fallStep for bot.spec.flying: no gravity here, or a plane that is
        // never grounded accumulates vy without bound and is dragged into the floor. It still depenetrates.
        bot.vy = (bot.onGround || bot.spec?.flying) ? 0 : (bot.vy ?? 0) - BOT_GRAVITY * dt;
        const feet = [bot.x + wishX * moveLen, bot.y - BOT_EYE + bot.vy * dt, bot.z + wishZ * moveLen];
        const r = depenetrateCapsule(feet, radius, height, bvh);
        bot.x = r.pos[0]; bot.z = r.pos[2]; bot.y = r.pos[1] + BOT_EYE;
        bot.onGround = r.grounded;
        if (r.grounded) bot.vy = 0;
    }

    /**
     * The ground oracle terrainWalk needs, built ONCE per world rather than per bot per frame.
     *
     * functionGround samples _heightAt five times for one probe and stepTerrain probes once per substep, so
     * rebuilding the closure every frame would be the expensive part of an otherwise cheap change. Cached
     * against the world object identity, so a world swap rebuilds it and nothing else does.
     */
    /**
     * The surface oracle physics/character/fallBody.mjs needs: the highest surface AT OR BELOW a body.
     *
     * *** stepUp IS ZERO AND fallBody's HEADER SAYS WHY. *** The walking allowance lets the probe name a
     * surface ABOVE the body, and a falling body clamped to one of those is lifted rather than landed --
     * v4540's defect in the branch v4540 did not touch. voxelSurface passes 0 and this file does not get a
     * say in it. A world with no voxel grid falls back to the terrain model, which is all it has.
     */
    _fallSurface() {
        const w = this.world;
        if (this._fallFor !== w) {
            this._fallFor = w;
            this._fallSurf = hasVoxels(w)
                ? voxelSurface(standHeightAt, w)
                // *** AND THIS ARM TOOK (x, z) AND THREW THE BODY AWAY, WHICH IS SABOTAGE A SHIPPING IN
                // THE SIBLING ADAPTER. *** fallBody's contract is "the highest surface AT OR BELOW y", and
                // a height function that answers 20 for a body at 6 had it clamped UP to 20 with
                // landed:true, in one frame, and pinned there. The voxel arm passes stepUp 0 to get this
                // right; the model has no such knob, so the comparison is made here.
                : ((x, z, y) => {
                    try {
                        const h = w?._heightAt?.(x, z);
                        return Number.isFinite(h) && h <= y ? h : null;
                    } catch { return null; }
                });
        }
        return this._fallSurf;
    }

    _groundOracle() {
        const w = this.world;
        if (!w || typeof w._heightAt !== "function") return null;
        if (this._groundFor !== w) {
            this._groundFor = w;
            // *** autoGround ASKS THE WORLD WHETHER IT ANSWERS OFF-LATTICE RATHER THAN ASSUMING IT DOES. ***
            // v4545 used functionGround here, which probes at x +/- eps -- and main.js's world._heightAt
            // answers ONLY at integer coordinates, returning nothing in between. Every bot in the real
            // engine was blocked at 0.0000 movement, and no gate saw it because every fixture's fake world
            // answered at any float. Found by booting index.html headlessly and spawning a real bot.
            // *** THE SAME BLINDNESS, ONE FILE OVER: the controller reads the terrain MODEL, and the model
            // reports a stand height inside solid rock in 6 to 9% of this world's columns -- by up to 17
            // voxels. standHeightAt trusts it and verifies it against the voxels, scanning only where it
            // fails. A world with no voxel grid gets exactly the old function, so every fixture in every
            // gate that supplies a bare _heightAt is unaffected.
            // v4542 -- the probe is told the body's feet and the walker's own step allowance, so it
            // answers the surface THIS body is on rather than the topmost in the column. `_groundY` is set
            // immediately before each stepTerrainFan call; when it is null -- no body has asked yet -- the
            // probe falls through to exactly the pre-v4542 answer.
            const surf = hasVoxels(w)
                ? ((x, z) => standHeightAt(w, x, z, { y: this._groundY, stepUp: BOT_STEP }))
                : ((x, z) => w._heightAt(x, z));
            const blocks = hasVoxels(w), ground = blocks ? blockGround(w, () => this._groundY, { stepUp: BOT_STEP }) : autoGround(surf);
            this._ground = Object.assign((x, z) => (this._atTrunk(x, z) ? null : ground(x, z)), { offLattice: !!ground.offLattice, blocks });
        }
        return this._ground;
    }

    /**
     * Would the bot that is asking stand in a tree's trunk at (x, z)? Its column, or null. The land's trees are no blocks (render/landTrees.mjs), so the probe above does not know them: world.trunkAt does, while there are any. To the
     * walking rule a trunk is the end of the ground.
     */
    _atTrunk(x, z) {
        const w = this.world; if (!w?.trunkAt || this._throughTrunks || !Number.isFinite(this._groundY)) return null; const y = Math.floor(this._groundY + 0.1);
        for (let cz = Math.floor(z - BOT_RADIUS); cz <= Math.floor(z + BOT_RADIUS); cz++) for (let cx = Math.floor(x - BOT_RADIUS); cx <= Math.floor(x + BOT_RADIUS); cx++) for (let h = 0; h < 3; h++) if (w.trunkAt(cx, y + h, cz)) return [cx, cz];      // the third for whoever comes up a slope to it
        return null;
    }

    /**
     * 2026-12-30 -- SOMETHING BARS THE STRAIGHT WAY: look for one round it (world/surfaceProbe.mjs, waySearch), over the same steps the bot takes. One search at a time, a slice of it a frame (_searchOn), so nobody sees a hitch;
     * a bot asks at most once a second, and whoever waits goes along the obstacle meanwhile.
     */
    _wayRound(bot, gx, gz) {
        const now = performance.now(); if (this._search || now < (bot.nextWay || 0)) return;
        const p = bot.path && bot.pathIdx < bot.path.length ? bot.path[bot.pathIdx] : { x: gx, z: gz }, free = this.world?.trunkAt ? (x, z, y) => { this._groundY = y; return !this._atTrunk(x, z); } : null;
        bot.nextWay = now + 1000; this._ways = (this._ways || 0) + 1; this._search = { bot, p, world: this.world, through: !!this._throughTrunks, last: now, it: waySearch(this.world, { x: bot.x, y: this._groundY, z: bot.z }, p, { stepUp: BOT_STEP, free }) };
    }

    _searchOn() {
        const s = this._search, now = performance.now(); if (now - s.last < 12) return; s.last = now; if (s.world !== this.world || (s.bot.entityId !== undefined && this.bots.size && !this.bots.has(s.bot.entityId))) { this._search = null; return; }
        const feet = this._groundY, through = this._throughTrunks; this._throughTrunks = s.through; const r = s.it.next(); this._groundY = feet; this._throughTrunks = through; if (!r.done) return;
        this._search = null; s.bot.way = r.value && r.value.length ? { to: r.value, i: 0, gx: s.p.x, gz: s.p.z } : null;
    }

    /** The way (ux, uz) a bot wants to go, or where a trunk is half a block ahead the way round that, on the side nearer to it. The walking rule's own fan of headings is made for walls: at something this narrow a third of the bots stayed (2026-12-27). */
    _roundTrunks(bot, ux, uz) {
        const at = this._atTrunk(bot.x + ux * 0.5, bot.z + uz * 0.5); if (!at) return [ux, uz];
        const nx = bot.x - at[0] - 0.5, nz = bot.z - at[1] - 0.5, side = ux * -nz + uz * nx < 0 ? -1 : 1, x = -nz * side + 0.2 * nx, z = nx * side + 0.2 * nz, l = Math.hypot(x, z); return l > 0 ? [x / l, z / l] : [ux, uz];
    }

    _requestPath(bot, gx, gz) {
        if (!this.pathfinderPool) return;
        // Round 276 — gate A* pathing to contexts that actually need it.
        // The bot patrol AI fires _requestPath every few seconds even
        // for off-OGRE demos (cube_d3d11, parallax_studio, etc.) which
        // burns the pathfinder workers + the worker-pool counters for
        // no visual benefit. Gate the call: only plan when an OGRE
        // scenario is live OR when the kaiju sandbox is up — those are
        // the modes where bots actually navigate complex environments.
        const ogreActive    = (window.ogreScenario?.active === true);
        const sandboxActive = (window.kaijuCity?.isActive?.() === true);
        const fpsActive     = (this.fpsShooter?.active === true);
        if (!ogreActive && !sandboxActive && !fpsActive) return;     // skip — direct steering only
        bot.pathRequestPending = true;
        const reqId = ++bot.pathRequestId;
        const t0 = performance.now();
        // the level this bot is on, so the snapshot is its surfaces and not the hillside overhead
        this.pathfinderPool.plan(bot.x, bot.z, gx, gz, { y: bot.y - BOT_EYE, stepUp: BOT_STEP }).then((res) => {
            // Stale check
            if (reqId !== bot.pathRequestId || !this.bots.has(bot.entityId)) return;
            bot.pathRequestPending = false;
            bot.lastPathTime = performance.now();
            if (res.found && Array.isArray(res.path)) {
                bot.path = res.path;
                bot.pathIdx = 0;
                this._counters.paths++;
            } else {
                this._counters.pathsFailed++;
                // Fall back to direct steering by leaving path null
            }
        }).catch(() => {
            bot.pathRequestPending = false;
        });
    }

    _playerPos() {
        const cam = this.fpsShooter?.camera;
        if (!cam?.position) return { x: 0, y: 0, z: 0, valid: false };
        return {
            x: cam.position.x,
            y: cam.position.y,
            z: cam.position.z,
            h: cam._eyeHeight > 0 ? cam._eyeHeight : 1.7,
            valid: this.fpsShooter.active === true,
        };
    }

    _updateEntityTransform(bot) {
        if (!this.ecsWorld?.getComponent) return;
        try {
            const pos = this.ecsWorld.getComponent(bot.entityId, "Position");
            if (pos) {
                pos.x = bot.x; pos.y = bot.y; pos.z = bot.z;
                // Round 255 — use interpolated _displayYaw if the bot
                // opted into smoothYaw, else snap to true yaw.
                pos.yaw = bot._displayYaw ?? bot.yaw;
            }
        } catch {}
    }

    clear() {
        for (const [id, _] of [...this.bots]) {
            try { this.router?.exec({ type: "entity:despawn", id }); } catch {}
            this.fpsShooter?.unregisterEnemy?.(id);
        }
        this.bots.clear();
    }

    // Round 273 — single-bot despawn for demos that own a fixed set of
    // bots and want to clean up just those on exit.
    despawn(id) {
        if (!this.bots.has(id)) return false;
        try { this.router?.exec({ type: "entity:despawn", id }); } catch {}
        this.fpsShooter?.unregisterEnemy?.(id);
        this.bots.delete(id);
        return true;
    }

    // Round 273 — read the spec for a given bot kind. Demos use this
    // to look up voice profiles and speech lines without having to
    // spawn the bot first.
    specFor(kind) {
        return BOT_KINDS[kind] || null;
    }

    count() { return this.bots.size; }
    getStats() { return { ...this._counters, alive: this.bots.size }; }
}
