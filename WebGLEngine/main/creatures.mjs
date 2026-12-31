// WebGLEngine/main/creatures.mjs -- 2026-12-30 -- OUT OF main.js: births, descriptions, rigs and swimmers.
//
// Moved as it stood, word for word, its comments with it; only the path of an import() is one folder longer. main.js calls each function in the very place where its lines were, once, as it
// starts, and hands over by name what they lean on. What main.js changes later, or has not made yet, stands behind "main", which reads and sets the variable itself.
// Gate: tools/ship/mainParts-selfcheck.mjs. To read main.js as the one text it was: mainText() in tools/ship/mainText.mjs.

export function creatures1({ assetLoader, birthSpawner, installCarrierAssets, particles }) {
installCarrierAssets(assetLoader);

// Round 208 — wire BirthSpawner.onEffect to the particle system. Each
// reveal mode fires named effects at threshold timestamps; this handler
// translates them into particle bursts. Effect → particle mapping is
// designed so the visual matches the cinematic moment (water plume for
// sub breach, dust burst for crater impact, jet flame for air_carrier
// approach, etc).
birthSpawner.onEffect = function (name, rec) {
    if (!particles?.spawn) return;
    const cx = rec.target.x, cy = rec.target.y, cz = rec.target.z;
    const rand = (lo, hi) => lo + Math.random() * (hi - lo);
    switch (name) {
        // ---- universal ----
        case "onImpact": {
            // Brown/grey dust burst, ~30 particles, expanding cloud
            for (let i = 0; i < 30; i++) {
                const a = Math.random() * Math.PI * 2;
                const r = rand(0.3, 2.0);
                particles.spawn({
                    x: cx + Math.cos(a) * r, y: cy + 0.2, z: cz + Math.sin(a) * r,
                    vx: Math.cos(a) * rand(1, 4), vy: rand(0.5, 3), vz: Math.sin(a) * rand(1, 4),
                    ttl: rand(0.8, 1.6), size: rand(0.4, 0.9),
                    r: rand(0.35, 0.55), g: rand(0.30, 0.42), b: rand(0.20, 0.32), a: 0.7,
                    gravity: -2,
                });
            }
            break;
        }
        // ---- crater ----
        case "onSettle": {
            // Small secondary puff after main impact
            for (let i = 0; i < 10; i++) {
                particles.spawn({
                    x: cx + rand(-1, 1), y: cy + rand(0.2, 1.0), z: cz + rand(-1, 1),
                    vy: rand(0.3, 0.8),
                    ttl: 1.2, size: 0.45,
                    r: 0.5, g: 0.45, b: 0.4, a: 0.5,
                    gravity: -0.5,
                });
            }
            break;
        }
        // ---- hellhole ----
        case "onFissure": {
            // Red/orange glow + sparks at the future emergence point
            for (let i = 0; i < 20; i++) {
                particles.spawn({
                    x: cx + rand(-1.5, 1.5), y: cy + rand(0, 0.3), z: cz + rand(-1.5, 1.5),
                    vy: rand(0.5, 2.5),
                    ttl: rand(0.8, 1.6), size: rand(0.3, 0.6),
                    r: rand(0.8, 1.0), g: rand(0.2, 0.5), b: 0.1, a: 0.9,
                    gravity: -0.8,
                });
            }
            break;
        }
        case "onEmerge": {
            // Bigger flame burst as kaiju climbs out
            for (let i = 0; i < 25; i++) {
                particles.spawn({
                    x: cx + rand(-1.8, 1.8), y: cy + rand(0, 1), z: cz + rand(-1.8, 1.8),
                    vy: rand(1.5, 4), vx: rand(-0.8, 0.8), vz: rand(-0.8, 0.8),
                    ttl: rand(0.6, 1.2), size: rand(0.4, 0.8),
                    r: 1.0, g: rand(0.4, 0.7), b: rand(0.1, 0.3), a: 0.95,
                    gravity: 0.5,
                });
            }
            break;
        }
        // ---- cave ----
        case "onFullBody": {
            // Pebble debris at cave mouth (entity's start position)
            const sx = cx - 8;
            for (let i = 0; i < 14; i++) {
                particles.spawn({
                    x: sx + rand(-0.5, 0.5), y: cy + 0.2, z: cz + rand(-1, 1),
                    vx: rand(-1, 1), vy: rand(0.3, 1.5), vz: rand(-1, 1),
                    ttl: 0.9, size: 0.35,
                    r: 0.45, g: 0.40, b: 0.32, a: 0.7,
                    gravity: -2.5,
                });
            }
            break;
        }
        // ---- cannon ----
        case "onLaunch": {
            // Upward blast at launch
            for (let i = 0; i < 24; i++) {
                particles.spawn({
                    x: cx + rand(-1, 1), y: cy + 0.2, z: cz + rand(-1, 1),
                    vy: rand(3, 7),
                    vx: rand(-1.5, 1.5), vz: rand(-1.5, 1.5),
                    ttl: rand(0.6, 1.4), size: rand(0.4, 0.8),
                    r: rand(0.6, 0.9), g: rand(0.3, 0.5), b: 0.15, a: 0.9,
                    gravity: -1,
                });
            }
            break;
        }
        // ---- sub_surface ----
        case "onBubbles": {
            // Rising bubbles from underwater
            for (let i = 0; i < 12; i++) {
                particles.spawn({
                    x: cx + rand(-1, 1), y: cy - 2 + rand(-0.5, 0.5), z: cz + 4 + rand(-1, 1),
                    vy: rand(0.5, 1.2),
                    ttl: rand(1.2, 2.0), size: rand(0.2, 0.4),
                    r: 0.8, g: 0.9, b: 1.0, a: 0.6,
                });
            }
            break;
        }
        case "onBreach": {
            // White water spray plume
            for (let i = 0; i < 30; i++) {
                particles.spawn({
                    x: cx + rand(-2, 2), y: cy + rand(-0.5, 0.5), z: cz + 4 + rand(-2, 2),
                    vy: rand(2, 6), vx: rand(-2, 2), vz: rand(-2, 2),
                    ttl: rand(0.8, 1.5), size: rand(0.3, 0.7),
                    r: 0.85, g: 0.92, b: 1.0, a: 0.85,
                    gravity: -3,
                });
            }
            break;
        }
        case "onSurface": {
            // Cascade of water off sub hull
            for (let i = 0; i < 18; i++) {
                particles.spawn({
                    x: cx + rand(-3, 3), y: cy + rand(1, 3), z: cz + 4 + rand(-2, 2),
                    vx: rand(-1, 1), vy: rand(-1, 0), vz: rand(-1, 1),
                    ttl: 0.7, size: 0.3,
                    r: 0.75, g: 0.85, b: 0.95, a: 0.65,
                    gravity: -4,
                });
            }
            break;
        }
        // Round 209 — hatch opening from conning tower (offset from sub body
        // top — the tower sits at y+8 from the sub's anchor)
        case "onHatchOpen": {
            // Steam + white light burst from the tower top
            const towerX = cx + 1;          // tower sits slightly aft of center
            const towerY = cy + 8;          // tower-top height
            const towerZ = cz + 4;          // sub is at tgt.z + 4
            // Compact upward jet of steam
            for (let i = 0; i < 14; i++) {
                particles.spawn({
                    x: towerX + rand(-0.6, 0.6), y: towerY + rand(0, 0.3), z: towerZ + rand(-0.6, 0.6),
                    vy: rand(2, 4), vx: rand(-0.3, 0.3), vz: rand(-0.3, 0.3),
                    ttl: rand(0.6, 1.0), size: rand(0.3, 0.5),
                    r: 0.95, g: 0.98, b: 1.0, a: 0.85,
                    gravity: -1.5,
                });
            }
            // Brief warm-light flash
            for (let i = 0; i < 6; i++) {
                particles.spawn({
                    x: towerX, y: towerY + rand(0, 0.5), z: towerZ,
                    ttl: 0.3, size: rand(0.6, 0.9),
                    r: 1.0, g: 0.92, b: 0.65, a: 0.9,
                });
            }
            break;
        }
        case "onSubmerge": {
            // Bubbles trail down
            for (let i = 0; i < 16; i++) {
                particles.spawn({
                    x: cx + rand(-2, 2), y: cy + rand(-0.5, 0.5), z: cz + 4 + rand(-2, 2),
                    vy: rand(0.2, 0.8),
                    ttl: rand(0.6, 1.2), size: 0.3,
                    r: 0.7, g: 0.8, b: 0.95, a: 0.5,
                });
            }
            break;
        }
        // ---- boat_dropoff ----
        case "onArrive": {
            // Wake spray at boat front
            for (let i = 0; i < 16; i++) {
                particles.spawn({
                    x: cx + rand(-2, 2), y: cy + rand(0, 1), z: cz + 4 + rand(-1, 1),
                    vx: rand(-1.5, 1.5), vy: rand(0.5, 2), vz: rand(-1, 0),
                    ttl: 0.8, size: 0.35,
                    r: 0.85, g: 0.92, b: 1.0, a: 0.6,
                    gravity: -2,
                });
            }
            break;
        }
        // Round 209 — anchor drop. Concentrated vertical splash slightly
        // aft of boat center (where the anchor would be).
        case "onAnchor": {
            const anchorX = cx;
            const anchorZ = cz + 8;            // behind the boat dwell position
            for (let i = 0; i < 18; i++) {
                particles.spawn({
                    x: anchorX + rand(-0.4, 0.4), y: cy + rand(-0.1, 0.4), z: anchorZ + rand(-0.4, 0.4),
                    vy: rand(2.5, 5.5), vx: rand(-0.8, 0.8), vz: rand(-0.8, 0.8),
                    ttl: rand(0.6, 1.0), size: rand(0.3, 0.55),
                    r: 0.78, g: 0.88, b: 1.0, a: 0.8,
                    gravity: -3,
                });
            }
            // Plus a few "chain" particles cascading
            for (let i = 0; i < 5; i++) {
                particles.spawn({
                    x: anchorX, y: cy + 1.5 + rand(-0.2, 0.2), z: anchorZ,
                    vy: rand(-1.5, -0.5),
                    ttl: 0.4, size: 0.25,
                    r: 0.45, g: 0.45, b: 0.5, a: 0.75,
                    gravity: -4,
                });
            }
            break;
        }
        // Round 209 — gangway/ramp extends. Subtle dust + light haze
        // along the side of the boat at the disembark side.
        case "onRamp": {
            const rampX = cx;
            const rampZ = cz + 4;              // between boat and shore
            for (let i = 0; i < 10; i++) {
                particles.spawn({
                    x: rampX + rand(-0.3, 0.3), y: cy + rand(1, 2.2), z: rampZ + rand(-1.5, 0.5),
                    vy: rand(-0.3, 0.3), vx: rand(-0.2, 0.2), vz: rand(-0.4, 0.4),
                    ttl: 0.7, size: 0.35,
                    r: 0.7, g: 0.65, b: 0.55, a: 0.5,
                });
            }
            break;
        }
        case "onSplash": {
            // Big splash as kaiju hits water
            for (let i = 0; i < 35; i++) {
                particles.spawn({
                    x: cx + rand(-1.5, 1.5), y: cy + rand(-0.2, 0.5), z: cz + 5 + rand(-1.5, 1.5),
                    vx: rand(-3, 3), vy: rand(2, 6), vz: rand(-3, 3),
                    ttl: rand(0.6, 1.4), size: rand(0.3, 0.6),
                    r: 0.85, g: 0.93, b: 1.0, a: 0.9,
                    gravity: -4,
                });
            }
            break;
        }
        case "onWade": {
            // Ripples as kaiju wades
            for (let i = 0; i < 8; i++) {
                particles.spawn({
                    x: cx + rand(-1, 1), y: cy, z: cz + rand(2, 4),
                    vy: rand(0.1, 0.4),
                    ttl: 0.6, size: 0.4,
                    r: 0.78, g: 0.88, b: 1.0, a: 0.45,
                });
            }
            break;
        }
        case "onDepart": {
            // Wake behind departing boat
            for (let i = 0; i < 12; i++) {
                particles.spawn({
                    x: cx + rand(-1.5, 1.5), y: cy + 0.2, z: cz + rand(5, 8),
                    vx: rand(-0.6, 0.6), vy: rand(0.2, 0.6), vz: rand(-0.3, 0.3),
                    ttl: 0.9, size: 0.35,
                    r: 0.82, g: 0.9, b: 0.98, a: 0.5,
                    gravity: -1.5,
                });
            }
            break;
        }
        // ---- air_carrier ----
        case "onCarrierAppear": {
            // Demon-flame propulsion trails at carrier corners
            const ang = (n) => n * Math.PI / 2 + Math.PI / 4;
            for (let corner = 0; corner < 4; corner++) {
                const a = ang(corner);
                const px = cx - 40 + Math.cos(a) * 5;
                const pz = cz + Math.sin(a) * 5;
                for (let i = 0; i < 6; i++) {
                    particles.spawn({
                        x: px + rand(-0.3, 0.3), y: cy + 25 + rand(-0.3, 0.3), z: pz + rand(-0.3, 0.3),
                        vx: rand(-0.3, 0.3), vy: rand(-0.8, -0.2), vz: rand(-0.3, 0.3),
                        ttl: 0.5, size: rand(0.25, 0.5),
                        r: 1.0, g: rand(0.4, 0.7), b: rand(0.1, 0.3), a: 0.85,
                    });
                }
            }
            break;
        }
        case "onApproach":
        case "onCarrierDepart": {
            // Continuous-but-brief flame plumes when carrier is at altitude
            for (let i = 0; i < 14; i++) {
                particles.spawn({
                    x: cx + rand(-5, 5), y: cy + 25 + rand(-1, 1), z: cz + rand(-3, 3),
                    vy: rand(-1.5, -0.5),
                    ttl: rand(0.4, 0.8), size: rand(0.3, 0.5),
                    r: 1.0, g: rand(0.5, 0.8), b: rand(0.2, 0.4), a: 0.7,
                });
            }
            break;
        }
        case "onRelease": {
            // Brief flash where carrier releases kaiju
            for (let i = 0; i < 12; i++) {
                particles.spawn({
                    x: cx + rand(-1, 1), y: cy + 22 + rand(-0.5, 0.5), z: cz + rand(-1, 1),
                    vx: rand(-1, 1), vy: rand(-0.5, 0.5), vz: rand(-1, 1),
                    ttl: 0.4, size: 0.45,
                    r: 1.0, g: 0.95, b: 0.8, a: 0.9,
                });
            }
            break;
        }
        // ---- horn / signal ----
        case "onHorn": {
            // Small puff at carrier origin (subtle signal)
            for (let i = 0; i < 6; i++) {
                particles.spawn({
                    x: cx + rand(-1, 1), y: cy + 5 + rand(-0.5, 0.5), z: cz + 30 + rand(-1, 1),
                    vy: rand(0.5, 1.2),
                    ttl: 1.5, size: 0.4,
                    r: 0.85, g: 0.85, b: 0.88, a: 0.4,
                });
            }
            break;
        }
    }
};
}

export function creatures2({ assetLoader, birthTestBench }) {
window.testBirth      = birthTestBench.testBirth;
window.testBirthAll   = birthTestBench.testBirthAll;
window.testBirthAt    = birthTestBench.testBirthAt;
window.testBirthClear = birthTestBench.testBirthClear;
window.listRevealModes = birthTestBench.listRevealModes;

// Round 180 — wire the canonical per-kind targetSize from the render
// layer's entityVisuals into the loader. This is for the normalize
// step in swapMesh — without it the loader falls back to a small
// internal duplicate of the table. Keeping the two in sync means
// the renderer and loader agree on what "world size" each kind
// should fit to.
import("../render/entityVisuals.js").then(mod => {
    if (mod.targetSizeFor) assetLoader.setTargetSizeFn(mod.targetSizeFor);
});

// Round 180 — restore any meshes the user swapped in previous sessions
// (Trellis output persisted to IndexedDB). Fire-and-forget; the next
// render frame after restore picks them up via the loader's cache.
// We intentionally do this before the asset auto-load loop so the
// restored mesh is the one used the first time an entity of that
// kind is drawn, not the procedural fallback.
assetLoader.restoreSwappedMeshes().then(({ restored, total }) => {
    if (total > 0) {
        console.log(`[main] restored ${restored}/${total} swap mesh(es) from IndexedDB`);
    }
});
// Round 90 — pre-register description prompts for every variant defined
// in gpu/assetVariants.js. So when the asset loader first encounters
// "tree_oak_2" (or any variant) and asks Ollama for an OBJ, the prompt
// is the specific variant description (e.g. "a young oak with full round
// canopy and slim trunk") rather than the generic _defaultDescription
// fallback. This makes each variant visually distinct.
(async () => {
    try {
        const { registerAllDescriptions, addRuntimeVariant } = await import("../gpu/assetVariants.js");
        const n = registerAllDescriptions(assetLoader);
        console.log(`[assetVariants] registered ${n} variant descriptions`);

        // Round 94 — register procedural dome+barrel meshes for OGRE
        // hardpoints (and the main chassis turret). Pre-cached so the
        // first hardpoint spawn renders as a real composite instead of
        // a cube. Bypasses Ollama entirely — these are hand-authored
        // geometry, not asset-pipeline driven.
        try {
            const { registerAllHardpointMeshes } = await import("../gpu/hardpointMeshes.js");
            registerAllHardpointMeshes(assetLoader);
        } catch (e) {
            console.warn("[hardpointMeshes] registration failed:", e);
        }

        // Round 91 — restore persisted runtime variants + failed names
        // from the ai-bridge. After this, VariantExpander's prior
        // additions (and the prior session's failed-OBJ names) are
        // back in play. Best-effort — bridge may not be running.
        try {
            const lr = await fetch("/variants/list", { cache: "no-cache" });
            if (lr.ok) {
                const { variants } = await lr.json();
                let restored = 0;
                for (const v of variants || []) {
                    const full = addRuntimeVariant(v.baseKind, v.suffix, v.description);
                    if (full) {
                        assetLoader.registerDescription(full, v.description);
                        restored++;
                    }
                }
                if (restored > 0) console.log(`[assetVariants] restored ${restored} persisted variants`);
            }
            const fr = await fetch("/variants/failed", { cache: "no-cache" });
            if (fr.ok) {
                const { names } = await fr.json();
                if (Array.isArray(names) && names.length > 0) {
                    assetLoader.seedFailedNames(names);
                    console.log(`[assetVariants] restored ${names.length} failed-OBJ names`);
                }
            }

            // Round 96 — auto-grow sparse variants. Opt-in via Settings
            // toggle "Auto-grow" (default OFF — saved to localStorage as
            // voxelEngine.autoGrowVariants). When ON: scan the catalog,
            // and for any base kind below SPARSE_THRESHOLD entries call
            // variantExpander.expand() to grow it. Runs once at startup,
            // 4 seconds after restore so the bridge has time to settle.
            // Each kind sequenced with a short pause so we don't slam
            // Ollama with 12 simultaneous generation requests.
            try {
                let prefOn = false;
                try { prefOn = (localStorage.getItem("voxelEngine.autoGrowVariants") === "1"); } catch {}
                if (prefOn) {
                    const { variantNames } = await import("../gpu/assetVariants.js");
                    const SPARSE_THRESHOLD = 3;
                    const TARGET = 3;
                    const SCAN_KINDS = [
                        "tree_oak", "tree_pine", "tree_palm",
                        "civ_ring_wall", "civ_plaza", "civ_spire_field", "civ_tower",
                        "kaiju_tech", "kaiju_space", "kaiju_hell", "kaiju_sky", "kaiju_ice",
                    ];
                    setTimeout(async () => {
                        // Late-bound — variantExpander is constructed
                        // farther down the file. Check globally so this
                        // doesn't crash if startup order shifts.
                        const expander = window.variantExpander || globalThis.variantExpander;
                        if (!expander?.expand) {
                            console.warn("[autoGrow] expander not ready; skipping");
                            return;
                        }
                        const sparse = [];
                        for (const k of SCAN_KINDS) {
                            // variantNames returns [base, ...suffixed]
                            const count = (variantNames(k) || []).length;
                            if (count < SPARSE_THRESHOLD) {
                                sparse.push({ kind: k, need: TARGET - count });
                            }
                        }
                        if (sparse.length === 0) {
                            console.log("[autoGrow] all kinds at or above threshold; nothing to do");
                            return;
                        }
                        console.log(`[autoGrow] ${sparse.length} sparse kinds — growing sequentially`);
                        for (const { kind, need } of sparse) {
                            try {
                                const added = await expander.expand(kind, need);
                                console.log(`[autoGrow] ${kind}: +${added}`);
                            } catch (e) {
                                console.warn(`[autoGrow] ${kind} failed:`, e?.message ?? e);
                            }
                            // Brief pause between kinds to keep Ollama load steady
                            await new Promise(r => setTimeout(r, 400));
                        }
                        console.log("[autoGrow] startup scan complete");
                    }, 4000);
                }
            } catch (e) {
                console.warn("[autoGrow] startup scan failed:", e);
            }
        } catch (e) {
            // Bridge unreachable — fine, run with the hand-authored catalog only
        }
    } catch (e) {
        console.warn("[assetVariants] description registration failed:", e);
    }
})();
}

export function creatures3({ _rigSwimmers, applyMorphToVBO, assetLoader, blendMorphPositions, camera, chunkStreamer, createMiniTab, DungeonKit, entityMeshRenderer, gridFromAscii, gridFromImage, listMorphTargets, main, makeAliveLayer, makeKitScatter, resetMorphVBO, router, waterField, weightsFromMap, world }) {
window._rigSwimmers = _rigSwimmers;

// v435 — AUTO SPINE RIG + PROCEDURAL SWIM. rig.fish()/rig.eel() generate a
// body, fit a bone chain down its long axis, auto-skin it, and play a
// baked traveling-wave "swim" clip. rig.asset(name) does the same to any
// already-loaded mesh. "swim" is the default (first) clip so it animates
// the instant it spawns.
(async () => {
    try {
        const { buildSpineRigGeometry, makeFishMesh, registerSpineRig, buildHexapodRig, buildMultiLegRig, buildGLBLegRig, buildWheelRig, buildWingRig, buildWalkRig, buildDanceRig } = await import("../gpu/autoSpineRig.js");
        // v488 — register procedural voxel coral as static spawnable kinds
        // (coral_brain, coral_staghorn, coral_table, coral_pillar, coral_fan …).
        try {
            const { registerCoralKinds } = await import("../gpu/coralReef.js");
            registerCoralKinds(assetLoader);
        } catch (e) { console.warn("[coralReef] register failed:", e?.message ?? e); }
        // v547 — bespoke voxel sea creatures + kelp (sea_ray / sea_turtle /
        // sea_octopus / sea_kelp), replacing the ocean demo's reused-kind
        // approximations with real silhouettes (OCEAN_TEARDOWN.md #2/#3).
        try {
            const { registerSeaCreatureKinds } = await import("../gpu/seaCreatures.js");
            registerSeaCreatureKinds(assetLoader);
        } catch (e) { console.warn("[seaCreatures] register failed:", e?.message ?? e); }
        // v490 — heightmap hydraulic erosion (erode + deposit) with a setVoxel
        // bridge. Console API: window.erosionHM.bakeHere({ radius, droplets }).
        try {
            const { HeightmapErosion } = await import("../world/hydraulicErosionHeightmap.js");
            const _ero = new HeightmapErosion(world);
            window.erosionHM = _ero;
            window.erosionHM.bakeHere = (o = {}) => _ero.bake({
                centerX: Math.round(camera.position.x), centerZ: Math.round(camera.position.z), ...o });
            console.log("[erosionHM] ready — window.erosionHM.bakeHere({radius:48,droplets:18000}); reset via world.regenerate()");
        } catch (e) { console.warn("[erosionHM] init failed:", e?.message ?? e); }
        // v490 — flooding (lake fill / volume release / drain) via setVoxel bridge.
        try {
            const { FloodSystem } = await import("../world/floodSystem.js");
            const _fl = new FloodSystem(world);
            const cx = () => Math.round(camera.position.x), cz = () => Math.round(camera.position.z);
            window.flood = _fl;
            window.flood.lakeHere     = (level = Math.round(camera.position.y)) => _fl.lake({ x: cx(), z: cz(), level });
            window.flood.puddleHere   = (volume = 300)  => _fl.release({ x: cx(), z: cz(), volume });
            window.flood.damBreakHere = (volume = 8000) => window.engineBusy
                ? window.engineBusy.runHeavy("Flooding the basin…", () => _fl.release({ x: cx(), z: cz(), volume }), { style: "mix" })
                : _fl.release({ x: cx(), z: cz(), volume });
            window.flood.drainHere    = (radius = 64)   => _fl.drain({ centerX: cx(), centerZ: cz(), radius });
            window.flood.gushHere     = (amount = 8)     => _fl.gush(cx(), Math.round(camera.position.y), cz(), amount);
            window.flood.springHere   = ()              => _fl.addSpring(cx(), Math.round(camera.position.y), cz());
            window.flood.rainHere      = (drops = 30, radius = 60)   => _fl.rainfall(cx(), cz(), { drops, radius });
            window.flood.evaporateHere = (radius = 80, chance = 0.15) => _fl.evaporateShallow(cx(), cz(), { radius, chance });
            window.flood.currentHere   = () => _fl.currentAt(cx(), cz());   // v517 — surface flow vector under the camera
            // v944 — keep active lakes filling into chunks that stream in later. Bounded
            // per tick + run on idle so it never stalls a frame; no-ops when no lakes.
            setInterval(() => {
                if (!window.flood?.lakes?.length) return;
                const run = () => { try { window.flood.reflood({ budget: 25000 }); } catch {} };
                if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 2000 }); else run();
            }, 1500);
            window.flashFlood = (opts = {}) => {
                try { window._sfx?.("break_water", 0.7); } catch {}   // v531 — surge rush
                const r = _fl.surge(cx(), cz(), { volume: opts.volume ?? 5000, radius: opts.radius ?? 3, height: opts.height ?? 16 });
                // a short high-rate flow burst so the slug RUSHES downhill as a surge
                let ticks = 0; const burst = setInterval(() => { try { _fl.updateFlow(0.1, { flowRate: 6, carveChance: 0.15 }); } catch {} if (++ticks > 45) clearInterval(burst); }, 100);
                try { for (let i = 0; i < 4; i++) waterField?.splash?.(cx() + (Math.random() * 6 - 3), cz() + (Math.random() * 6 - 3), 2.5, 3); } catch {}
                window.kpop?.info?.("Flash flood", `surge +${r.placed} @ y${r.baseY}`);
                return r;
            };
            console.log("[flood] ready — .lakeHere / .puddleHere / .damBreakHere / .drainHere / .gushHere / .springHere (rivers) / .rainHere / .evaporateHere + .adoptExisting()");
        } catch (e) { console.warn("[flood] init failed:", e?.message ?? e); }
        // v516 — waterfalls: a read-only visual emitter. Finds water spilling
        // over an edge near the camera and draws the falling sheet + mist + a
        // base ripple. No voxel writes. Console: window.waterfall.here() one-shot,
        // window.waterfall(true) toggles the driver (same as the 💧 Water tab).
        try {
            const { WaterfallSystem } = await import("../world/waterfallSystem.js");
            const _wfall = new WaterfallSystem(world);
            window._waterfallSys = _wfall;
            window.waterfall = (on = true) => { try { (0, main._setWaterfalls)(on); } catch {} return on; };
            window.waterfall.here = (radius = 40) => _wfall.scan(Math.round(camera.position.x), Math.round(camera.position.z), { radius });
            console.log("[waterfall] ready — window.waterfall.here() one-shot · toggle in SETTINGS → 💧 Water → Waterfalls");
        } catch (e) { console.warn("[waterfall] init failed:", e?.message ?? e); }
        // v492 — lava (viscous flow + cool-to-rock + water freeze), ticked by a
        // driver while enabled. Console: window.lava.eruptHere() / .coolAll() / .clearAll()
        try {
            const { LavaSystem } = await import("../world/lavaSystem.js");
            const _lv = new LavaSystem(world);
            window.lava = _lv;
            window.lava.eruptHere = (amount = 5) => _lv.erupt(Math.round(camera.position.x), Math.round(camera.position.y) - 1, Math.round(camera.position.z), amount);
            console.log("[lava] ready — enable in SETTINGS→Lava, or window.lava.eruptHere(); .adoptExisting(); .coolAll(); .clearAll()");
        } catch (e) { console.warn("[lava] init failed:", e?.message ?? e); }
        // v903 — volcano eruptions: seed lava at a volcano crater (BiomePainter
        // records them in world.volcanoes) and let the lava driver flow it down.
        try {
            let _volTimer = null;
            const _eruptVolcano = (v, amount = 7) => {
                if (!v || !window.lava?.erupt) return null;
                const r = window.lava.erupt(v.x, (v.craterY ?? 0) + 1, v.z, amount);
                try { if (!main._lavaTimer) (0, main._setLavaEnabled)(true); } catch {}   // ensure the flow sim is running
                return r;
            };
            window.volcano = {
                list: () => world.volcanoes || [],
                eruptIndex: (i = 0, amount = 7) => _eruptVolcano((world.volcanoes || [])[i], amount),
                eruptRandom: (amount = 7) => { const L = world.volcanoes || []; return L.length ? _eruptVolcano(L[(Math.random() * L.length) | 0], amount) : null; },
                auto: (on = true, everyMs = 14000) => {
                    if (on && !_volTimer) _volTimer = setInterval(() => window.volcano.eruptRandom(6 + ((Math.random() * 4) | 0)), everyMs);
                    else if (!on && _volTimer) { clearInterval(_volTimer); _volTimer = null; }
                    return !!_volTimer;
                },
                get autoOn() { return !!_volTimer; },
            };
            console.log(`[volcano] ready — ${(world.volcanoes || []).length} built; window.volcano.eruptRandom() / .auto(true) / .list(); also SETTINGS→Lava`);
        } catch (e) { console.warn("[volcano] init failed:", e?.message ?? e); }
        // v496 — volcanic lahar (mudflow: flood movement + erosion pickup + lava quench)
        try {
            const { LaharSystem } = await import("../world/laharSystem.js");
            const _lh = new LaharSystem(world);
            window.lahar = _lh;
            window.lahar.triggerHere = (amount = 10, sediment = 3) =>
                _lh.trigger(Math.round(camera.position.x), Math.round(camera.position.y), Math.round(camera.position.z), amount, sediment);
            console.log("[lahar] ready — enable in SETTINGS→Lahar, or window.lahar.triggerHere(); .clearActive()");
        } catch (e) { console.warn("[lahar] init failed:", e?.message ?? e); }
        // v498 — ice & snow (water→ice freezing + snow accumulation + thaw)
        try {
            const { FreezeSystem } = await import("../world/freezeSystem.js");
            const _fz = new FreezeSystem(world);
            window.freeze = _fz;
            const _fcx = () => Math.round(camera.position.x), _fcz = () => Math.round(camera.position.z);
            window.freeze.snowHere = (radius) => _fz.snowfall({ centerX: _fcx(), centerZ: _fcz(), radius });
            window.freeze.iceHere  = (radius) => _fz.freezeWater({ centerX: _fcx(), centerZ: _fcz(), radius });
            window.freeze.thawHere = (radius) => _fz.thaw({ centerX: _fcx(), centerZ: _fcz(), radius });
            window.freeze.icePathHere = (length = 12, width = 5) => _fz.iceStrip({ x: _fcx(), z: _fcz(), yaw: camera.yaw, width, length });
            console.log("[freeze] ready — enable in SETTINGS→Ice & Snow, or window.freeze.snowHere(); .iceHere(); .thawHere()");
        } catch (e) { console.warn("[freeze] init failed:", e?.message ?? e); }
        // v503 — slope failure (avalanche + mudslide via angle of repose)
        try {
            const { MassWasting } = await import("../world/massWasting.js");
            const _mw = new MassWasting(world);
            window.slide = _mw;
            window.slide.triggerHere = (radius) => {
                const r = _mw.destabilize({ centerX: Math.round(camera.position.x), centerZ: Math.round(camera.position.z), radius });
                for (let i = 0; i < 250 && _mw.flow.size; i++) _mw.updateFlow(0.1);   // run the slide to rest
                return r;
            };
            console.log("[slide] ready — enable in SETTINGS→Slope failure, or window.slide.triggerHere()");
        } catch (e) { console.warn("[slide] init failed:", e?.message ?? e); }

        try {
            const { FireSystem } = await import("../world/fireSystem.js");
            const _fire = new FireSystem(world);
            window.fire = _fire;
            window.fire.igniteHere = (radius = 6) => _fire.igniteArea({ centerX: Math.round(camera.position.x), centerZ: Math.round(camera.position.z), radius });
            console.log("[fire] ready — enable in SETTINGS→Wildfire, or window.fire.igniteHere()");
        } catch (e) { console.warn("[fire] init failed:", e?.message ?? e); }

        try {
            const { EarthquakeSystem } = await import("../world/earthquakeSystem.js");
            const _eq = new EarthquakeSystem(world);
            window.quake = {
                fissureHere: (length = 28, depth = 7, lava = false) => _eq.fissure({ x: Math.round(camera.position.x), z: Math.round(camera.position.z), yaw: camera.yaw || 0, length, depth, lava }),
                here: (magnitude = 3, lava = false) => {
                    const qx = Math.round(camera.position.x), qz = Math.round(camera.position.z);
                    const r = _eq.quake({ centerX: qx, centerZ: qz, magnitude, lava });
                    try { (0, main._quakeShake)(0.7 + magnitude * 0.18, 0.25 + magnitude * 0.12); } catch {}
                    try { const mw = window.slide; if (mw?.destabilize) { mw.destabilize({ centerX: qx, centerZ: qz, radius: r.region.radius }); for (let i = 0; i < 150 && mw.flow?.size; i++) mw.updateFlow(0.1); } } catch {}
                    return r;
                },
            };
            console.log("[quake] ready — window.quake.here(mag, lava) / .fissureHere(); or SETTINGS→Earthquake");
        } catch (e) { console.warn("[quake] init failed:", e?.message ?? e); }
        const spawnSwim = (name, scale) => {
            try {
                const [sx, sz] = (window.rig?._spawnXZ?.() ?? [0, 0]); const id = window.anim?.spawn?.(sx, sz, scale ?? 2.0, name, camera.position.y + 1); // v675 - register with _stage so spawn is visible in exclusive-isolation modes (BLANK SANDBOX) try { if (id != null) { window._stage?.add?.(id); window.rig?._trackSpawn?.(id); } } catch {} window.rig?._placePad?.(sx, sz, camera.position.y);
                if (id != null) { try { window.anim?.setClip?.(id, "swim"); } catch {} }
                console.log(`[rig] spawned "${name}" swimming (id ${id}). anim.setClip(${id}, 'idle') to calm it; anim.speed(${id}, 1.5) to speed up.`);
                return id;
            } catch (e) { console.warn("[rig] spawn failed:", e.message); }
        };
        // Register an existing spawned entity as a wandering swimmer.
        const addSwimmer = (id, o = {}) => {
            if (id == null) return null;
            const cx = camera.position.x, cz = camera.position.z;
            const radius = o.radius ?? 35;
            const baseY = o.y ?? (camera.position.y - 4);
            const sw = {
                id,
                x: o.x ?? (cx + (Math.random() * 2 - 1) * radius * 0.6),
                z: o.z ?? (cz + (Math.random() * 2 - 1) * radius * 0.6),
                baseY,
                heading: o.heading ?? Math.random() * Math.PI * 2,
                speed: o.speed ?? (4 + Math.random() * 3),
                turn: 0, turnJitter: o.turnJitter ?? 1.6, maxTurn: o.maxTurn ?? 0.9,
                bobT: 0, bobPhase: Math.random() * Math.PI * 2,
                bobFreq: o.bobFreq ?? 1.4, bobAmp: o.bobAmp ?? 0.6,
                yawOffset: o.yawOffset ?? 0,
                mode: o.mode ?? "swim",          // "swim" (bob, hover) | "walk" (ride terrain)
                clearance: o.clearance ?? 2.5,   // swim: stay this far above ground
                groundOffset: o.groundOffset ?? 0,
                turnSign: Math.random() < 0.5 ? -1 : 1,
                bounds: { minX: cx - radius, maxX: cx + radius, minZ: cz - radius, maxZ: cz + radius },
            };
            _rigSwimmers.push(sw);
            return sw;
        };
        const ensureFishAsset = () => {
            if (assetLoader.cache?.get("rigged_fish")) return;
            const m = makeFishMesh({ length: 6, maxRadius: 0.9 });
            const geom = buildSpineRigGeometry(m.positions, m.indices, m.normals, { joints: 8, amplitude: 0.28, waves: 1.2, period: 1.0 });
            registerSpineRig(assetLoader, "rigged_fish", geom, [0.45, 0.6, 0.82]);
        };
        window.rig = {
            // v679 — unified spawn registry. Every rig.* spawn pushes its
            // entity ID here, regardless of whether it goes into the swimmer
            // tick or stands still. clearAll iterates this list to despawn
            // everything. Fixes the v678 "Clear All did nothing" bug where
            // walk:false / wander:false spawns weren't tracked anywhere.
            _allSpawns: [],
            // v1385 — when a role spawns a library model, auto-rig it by its folder
            // motion (Vehicles->wheels, Birds->wings, Fish/Creatures->tail). Attempted
            // once per model per session. Flip off with rig.autoRigOnSpawn = false, or
            // curate per folder via /assets/motions.
            autoRigOnSpawn: true,
            _spawnRigTried: new Set(),
            _trackSpawn(id) {
                if (id != null && !this._allSpawns.includes(id)) this._allSpawns.push(id);
                return id;
            },
            // v1383/1384 — procedural motion rigs for downloaded models. Re-rig the cached
            // mesh in place (colors preserved) so the clip auto-plays; re-spawn to see it.
            async _rigApply(src, builder, opts = {}) {
                const name = String(src || "").replace(/\.(glb|gltf|vrm|fbx|obj)$/i, "");
                let m = assetLoader.cache?.get(name);
                if (!m) { try { m = await assetLoader.loadAsset(name); } catch {} }
                if (!m || !m._rawPositions) { console.warn(`[rig] "${name}" not loaded — drop it in GPU_Assets first`); return { ok: false, name }; }
                if (m.isRigged) { console.warn(`[rig] "${name}" is already rigged`); return { ok: false, name }; }
                let inds = m._rawIndices;
                if (!inds || inds.length === 0) { const vc = m._rawPositions.length / 3; inds = new Uint32Array(vc); for (let i = 0; i < vc; i++) inds[i] = i; }
                const geom = builder(m._rawPositions, inds, m._rawNormals, opts);
                registerSpineRig(assetLoader, name, geom, m._rawColors || null);
                try { assetLoader.notifyMeshSwap?.(name, m, assetLoader.cache.get(name)); } catch {}
                return { ok: true, name, geom };
            },
            // WHEELS — vehicle. Tune: rig.wheels("truck", { wheelBand:0.3, fwdEdge:0.3, axleEdge:0.25 }).
            async wheels(src, opts = {}) {
                const r = await this._rigApply(src, buildWheelRig, opts);
                if (r.ok) console.log(`[rig.wheels] "${r.name}" — ${r.geom.wheelVerts} wheel verts roll on the ${["X","Y","Z"][r.geom.wheelAxis]} axle. Re-spawn it.`);
                return r.ok ? { ok: true, wheelVerts: r.geom.wheelVerts } : r;
            },
            // WINGS — bird / dragon flap. Tune: rig.wings("dragon", { wingFrac:0.35, flapAmp:0.6 }).
            async wings(src, opts = {}) {
                const r = await this._rigApply(src, buildWingRig, opts);
                if (r.ok) console.log(`[rig.wings] "${r.name}" — ${r.geom.wingVerts} wing verts flap about ${["X","Y","Z"][r.geom.flapAxis]}. Re-spawn it.`);
                return r.ok ? { ok: true, wingVerts: r.geom.wingVerts } : r;
            },
            // TAIL / BODY undulation (dragons, serpents, fish). Axis guard: rig.undulate("eel", { axis:2 }).
            async undulate(src, opts = {}) {
                const spineOpts = Object.assign({ joints: 8, amplitude: 0.28, waves: 1.1, period: 1.2, tailBias: 1.3 }, opts);
                if (opts.axis === 0 || opts.axis === 1 || opts.axis === 2) spineOpts.spineAxis = opts.axis;
                const r = await this._rigApply(src, (p, i, n, o) => buildSpineRigGeometry(p, i, n, o), spineOpts);
                if (r.ok) console.log(`[rig.undulate] "${r.name}" — spine on axis ${["X","Y","Z"][r.geom.spineAxis]} (force with {axis:0|1|2}). Re-spawn it.`);
                return r.ok ? { ok: true, axis: ["X","Y","Z"][r.geom.spineAxis] } : r;
            },
            // v1384 — auto-rig by the model's folder motion (Vehicles->wheels, Birds->wings,
            // Fish/Creatures->tail). Test each, keep the ones that look cool; the rest you
            // just don't include. rig.autoRig("eagle") or rig.autoAll() for every loaded model.
            async autoRig(src) {
                const name = String(src || "").replace(/\.(glb|gltf|vrm|fbx|obj)$/i, "");
                let motion = null, folder = null;
                try { const j = await fetch("/assets/motion?name=" + encodeURIComponent(name)).then(r => r.json()); if (j && j.ok) { motion = j.motion; folder = j.folder; } } catch {}
                if (!motion) { console.log(`[rig.autoRig] no motion mapped for "${name}" (folder ${folder || "?"}) — set one with rig.animate(name, "wheels|wings|tail")`); return { ok: false, folder }; }
                console.log(`[rig.autoRig] "${name}" (${folder}) -> ${motion}`);
                return this.animate(name, motion);
            },
            async autoAll() {
                if (!assetLoader.cache) return 0;
                let n = 0;
                for (const [name, m] of assetLoader.cache) { if (!m || !m._rawPositions || m.isRigged) continue; const r = await this.autoRig(name); if (r && r.ok) n++; }
                console.log(`[rig.autoAll] rigged ${n} model(s) by folder motion`);
                return n;
            },
            // WALK — bare legged model (biped left/right, quadruped diagonal trot). Tune {stride, legBand}.
            async walk(src, opts = {}) {
                const r = await this._rigApply(src, buildWalkRig, opts);
                if (r.ok) console.log(`[rig.walk] "${r.name}" — ${r.geom.legCount} legs (${r.geom.upright ? "biped" : "quadruped"}), ${r.geom.legVerts} leg verts swing about ${["X","Y","Z"][r.geom.swingAxis]}. Re-spawn it.`);
                return r.ok ? { ok: true, legs: r.geom.legCount, upright: r.geom.upright } : r;
            },
            // DANCE — sloppy full-body dance (legs + arms + torso, loose staggered sines). Tune {flail, torso, dancePeriod}.
            async dance(src, opts = {}) {
                const r = await this._rigApply(src, buildDanceRig, opts);
                if (r.ok) console.log(`[rig.dance] "${r.name}" — ${r.geom.legCount} legs + ${r.geom.armCount} arms flailing. Re-spawn it and watch it groove.`);
                return r.ok ? { ok: true, legs: r.geom.legCount, arms: r.geom.armCount } : r;
            },
            // dispatcher: rig.animate("truck","wheels") / ("dragon","wings") / ("eel","tail") / ("hero","walk") / ("hero","dance")
            async animate(src, type, opts = {}) {
                const t = String(type || "").toLowerCase();
                if (t === "wheels" || t === "wheel") return this.wheels(src, opts);
                if (t === "wings"  || t === "wing")  return this.wings(src, opts);
                if (t === "tail"   || t === "undulate" || t === "swim") return this.undulate(src, opts);
                if (t === "walk"   || t === "legs")  return this.walk(src, opts);
                if (t === "dance"  || t === "boogie") return this.dance(src, opts);
                console.warn(`[rig.animate] unknown motion "${type}" (wheels | wings | tail | walk | dance)`); return { ok: false };
            },
            // v679 — context-aware default. In a stage / exclusive isolation
            // (BLANK SANDBOX, rig.demo()), creatures default to standing
            // still so the user can watch the rig animate in place. In a
            // normal terrain world, creatures default to walking/wandering.
            _wantsMotionDefault() {
                return window._demoIsolation !== "exclusive";
            },
            // v670 — spawn point is "in front of the camera" instead of world
            // origin (0, 0). Camera forward: +X = sin(yaw), -Z = -cos(yaw). 8u
            // ahead lands the creature clearly in view at default zoom.
            _spawnXZ(distance) {
                try {
                    const d = distance ?? 8;
                    const fx = Math.sin(camera.yaw);
                    const fz = -Math.cos(camera.yaw);
                    return [camera.position.x + fx * d, camera.position.z + fz * d];
                } catch {
                    return [0, 0];
                }
            },
            // v674 — bright visible "spawn pad" placed at every rig spawn so
            // the user has a visual reference for where things landed. Uses
            // VOXEL_MEMORY (id=30, gold/obelisk material) — the brightest
            // distinct voxel kind. Pad is 5x5 voxels, 1 unit below the
            // creature, persists until world reset.
            _spawnPads: [],
            _placePad(x, z, y) {
                try {
                    // v676 — entity-based pad marker. Was voxel-based (hidden
                    // in exclusive-isolation mode); now uses entity:spawnMesh
                    // with wad_plate so it's visible whether or not isolation
                    // is active. Registered with _stage so isolation shows it.
                    if (!window.router) {
                        console.warn("[rig] no router — can't place spawn pad");
                        return null;
                    }
                    const padY = Math.max(1, Math.round(y) - 1);
                    const id = window.router.exec({
                        type: "entity:spawnMesh",
                        assetId: "wad_plate", kind: "rig_pad",
                        x: x, y: padY, z: z,
                        scaleX: 5, scaleY: 0.25, scaleZ: 5,
                    })?.id;
                    if (id != null) {
                        try { window._stage?.add?.(id); } catch {}
                        this._spawnPads.push({ id, x: x, y: padY, z: z });
                        console.log(`[rig] 🟨 entity pad #${this._spawnPads.length} placed at (${x.toFixed(1)}, ${padY}, ${z.toFixed(1)}) — entity id=${id}. Visible in any isolation mode.`);
                        return { id, x: x, y: padY, z: z };
                    } else {
                        console.warn("[rig] entity:spawnMesh returned no id for spawn pad");
                        return null;
                    }
                } catch (e) {
                    console.warn("[rig] _placePad failed:", e?.message);
                    return null;
                }
            },
            fish(o = {}) {
                const m = makeFishMesh({ length: o.length ?? 6, maxRadius: o.maxRadius ?? 0.9, eel: false });
                const geom = buildSpineRigGeometry(m.positions, m.indices, m.normals,
                    { joints: o.joints ?? 8, amplitude: o.amplitude ?? 0.28, waves: o.waves ?? 1.2, period: o.period ?? 1.0 });
                registerSpineRig(assetLoader, "rigged_fish", geom, o.color ?? [0.45, 0.6, 0.82]);
                const id = spawnSwim("rigged_fish", o.scale ?? 2.0);
                if (o.wander === undefined ? this._wantsMotionDefault() : !!o.wander) addSwimmer(id, o);
                return id;
            },
            eel(o = {}) {
                const m = makeFishMesh({ length: o.length ?? 12, maxRadius: o.maxRadius ?? 0.55, sides: 10, rings: 26, eel: true });
                const geom = buildSpineRigGeometry(m.positions, m.indices, m.normals,
                    { joints: o.joints ?? 14, amplitude: o.amplitude ?? 0.42, waves: o.waves ?? 2.6, period: o.period ?? 1.3, tailBias: 1.0 });
                registerSpineRig(assetLoader, "rigged_eel", geom, o.color ?? [0.35, 0.52, 0.4]);
                const id = spawnSwim("rigged_eel", o.scale ?? 1.6);
                if (o.wander === undefined ? this._wantsMotionDefault() : !!o.wander) addSwimmer(id, o);
                return id;
            },
            asset(srcName, o = {}) {
                const src = assetLoader.cache?.get(srcName);
                if (!src || !src._rawPositions) { console.warn(`[rig] "${srcName}" has no raw mesh to rig`); return; }
                const geom = buildSpineRigGeometry(src._rawPositions, src._rawIndices, src._rawNormals,
                    { joints: o.joints ?? 8, amplitude: o.amplitude ?? 0.3, waves: o.waves ?? 1.4, period: o.period ?? 1.1 });
                const name = `${srcName}_rigged`;
                registerSpineRig(assetLoader, name, geom, o.color);
                console.log(`[rig] rigged "${srcName}" -> "${name}" (${geom.jointCount} joints along ${["X", "Y", "Z"][geom.spineAxis]})`);
                const id = spawnSwim(name, o.scale ?? 2.0);
                if (o.wander === undefined ? this._wantsMotionDefault() : !!o.wander) addSwimmer(id, o);
                return id;
            },
            // Spawn a hexapod that walks the terrain (6 legs, tripod gait).
            hexapod(o = {}) {
                const bodyRadius = o.bodyRadius ?? 0.7, legLength = o.legLength ?? 2.4, scale = o.scale ?? 1.6;
                const geom = buildHexapodRig({ length: o.length ?? 6, bodyRadius, legLength, period: o.period ?? 0.9 });
                registerSpineRig(assetLoader, "rigged_hexapod", geom, o.color ?? [0.5, 0.46, 0.4]);
                const [_sx, _sz] = (window.rig?._spawnXZ?.() ?? [0, 0]);
                const id = window.anim?.spawn?.(_sx, _sz, scale, "rigged_hexapod", camera.position.y + 1);
                // v675 - register with _stage so spawn is visible in exclusive-isolation modes (BLANK SANDBOX)
                try { if (id != null) { window._stage?.add?.(id); window.rig?._trackSpawn?.(id); } } catch {}
                window.rig?._placePad?.(_sx, _sz, camera.position.y);
                if (id != null) {
                    try { window.anim?.setClip?.(id, "walk"); } catch {}
                    if (o.walk === undefined ? this._wantsMotionDefault() : !!o.walk) addSwimmer(id, {
                        ...o, mode: "walk", bobAmp: 0, speed: o.speed ?? 3,
                        groundOffset: o.groundOffset ?? (bodyRadius + legLength) * scale,
                    });
                }
                console.log(`[rig] hexapod walking (id ${id}) — 6 legs, alternating-tripod gait, riding the terrain.`);
                return id;
            },
            creature(o = {}) { return this.hexapod(o); },
            // v665 — multi-leg generalization. Build a rigged creature with
            // N leg pairs along a long spine, three gait variants
            // (metachronal wave / tripod / trot), and animation clips that
            // ride the terrain. Same data-shape as the hexapod, so anim,
            // picker, skinning, and rig-live all consume it transparently.
            multiLeg(o = {}) {
                const legPairs = Math.max(2, Math.min(64, o.legPairs ?? 8));
                const gait     = o.gait ?? "metachronal";
                const scale    = o.scale ?? 1.6;
                const bodyR    = o.bodyRadius ?? 0.4;
                const legLen   = o.legLength  ?? 1.4;
                const geom     = buildMultiLegRig({ legPairs, gait, bodyRadius: bodyR, legLength: legLen, length: o.length, period: o.period, waves: o.waves });
                const name     = `rigged_multileg_${legPairs}_${gait}`;
                registerSpineRig(assetLoader, name, geom, o.color ?? [0.42, 0.36, 0.32]);
                const [_sx, _sz] = (window.rig?._spawnXZ?.() ?? [0, 0]);
                const id = window.anim?.spawn?.(_sx, _sz, scale, name, camera.position.y + 1);
                // v675 - register with _stage so spawn is visible in exclusive-isolation modes (BLANK SANDBOX)
                try { if (id != null) { window._stage?.add?.(id); window.rig?._trackSpawn?.(id); } } catch {}
                window.rig?._placePad?.(_sx, _sz, camera.position.y);
                if (id != null) {
                    try { window.anim?.setClip?.(id, "walk"); } catch {}
                    if (o.walk === undefined ? this._wantsMotionDefault() : !!o.walk) addSwimmer(id, {
                        ...o, mode: "walk", bobAmp: 0, speed: o.speed ?? 3,
                        groundOffset: o.groundOffset ?? (bodyR + legLen) * scale,
                    });
                }
                console.log(`[rig] multi-leg walking (id ${id}) — ${legPairs} leg pairs (${legPairs * 2} legs), ${gait} gait, ${geom.jointCount} joints, ${geom.vertexCount} verts.`);
                return id;
            },
            // Friendly aliases for common multi-leg creatures
            centipede(legPairs = 21, o = {}) {
                return this.multiLeg({ legPairs, gait: "metachronal", waves: 2, bodyRadius: 0.35, legLength: 1.1, color: [0.45, 0.22, 0.18], ...o });
            },
            millipede(legPairs = 42, o = {}) {
                return this.multiLeg({ legPairs, gait: "metachronal", waves: 3, bodyRadius: 0.3, legLength: 0.8, color: [0.32, 0.22, 0.14], ...o });
            },
            spider(legs = 8, o = {}) {
                const legPairs = Math.max(2, Math.floor(legs / 2));
                return this.multiLeg({ legPairs, gait: "tripod", length: 1.6, bodyRadius: 0.55, legLength: 1.8, color: [0.18, 0.15, 0.18], ...o });
            },
            quadruped(o = {}) {
                return this.multiLeg({ legPairs: 2, gait: "trot", length: 2.6, bodyRadius: 0.5, legLength: 1.4, color: [0.55, 0.4, 0.25], ...o });
            },
            // Round 172 / v667 — GLB-leg-cloning. Take an existing rigged GLB
            // (anything loaded as an engine asset, e.g. "RobotExpressive") and
            // clone its leg subtree N times along a procedural spine to build
            // a creature that LOOKS LIKE the source's legs in centipede form.
            // Examples:
            //   rig.fromGLB({ src: "RobotExpressive" })
            //   rig.fromGLB({ src: "RobotExpressive", legPairs: 21, gait: "metachronal" })
            //   rig.fromGLB({ src: "RobotExpressive", legPairs: 4, gait: "tripod", legHipJoint: "Hip_L" })
            //
            // v668 — auto-loads the source asset if it's not in cache
            // (previously required the user to call loadAllAssets() first).
            async fromGLB(o = {}) {
                const src = o.src;
                if (!src) {
                    console.warn("[rig.fromGLB] missing opts.src. Pass an asset name like { src: 'RobotExpressive' }.");
                    return null;
                }
                let srcMesh = assetLoader?.cache?.get(src);
                if (!srcMesh) {
                    console.log(`[rig.fromGLB] "${src}" not in cache — loading…`);
                    try {
                        await assetLoader.loadAsset(src);
                        srcMesh = assetLoader.cache.get(src);
                    } catch (e) {
                        console.warn(`[rig.fromGLB] failed to load "${src}": ${e.message}`);
                        return null;
                    }
                    if (!srcMesh) {
                        console.warn(`[rig.fromGLB] "${src}" still not in cache after loadAsset — bad asset name? Try assetLoader.list() to see available assets.`);
                        return null;
                    }
                }
                if (!srcMesh.skin) {
                    console.warn(`[rig.fromGLB] asset "${src}" has no skin — only rigged GLBs can be cloned. Available joints: ${srcMesh.nodes?.length || 0}.`);
                    return null;
                }
                const legPairs = Math.max(2, Math.min(48, o.legPairs ?? 8));
                const gait     = o.gait ?? "metachronal";
                const scale    = o.scale ?? 1.6;
                const bodyR    = o.bodyRadius ?? 0.4;
                const legLen   = o.legLength  ?? 1.4;
                let geom;
                try {
                    geom = buildGLBLegRig({
                        srcMesh, legPairs, gait, bodyRadius: bodyR, legLength: legLen,
                        length: o.length, period: o.period, waves: o.waves,
                        legHipJoint: o.legHipJoint, legShinJoint: o.legShinJoint,
                    });
                } catch (e) {
                    console.warn(`[rig.fromGLB] failed: ${e.message}`);
                    // v668 — friendly debug aid for the heuristic-failure case
                    if (/no identifiable leg chain/.test(e.message)) {
                        const joints = (srcMesh.skin?.joints || []).map(jIdx => {
                            const n = srcMesh.nodes[jIdx];
                            return { i: jIdx, name: n?.name || `node_${jIdx}`, y: n?.translation?.[1] };
                        });
                        console.warn(`[rig.fromGLB] available joints in "${src}":`, joints);
                        console.warn(`[rig.fromGLB] pass opts.legHipJoint='JointName' to override the heuristic.`);
                    }
                    return null;
                }
                const name = `rigged_glbleg_${src}_${legPairs}_${gait}`;
                // v672 — brighter default color (warm orange) so the clone is
                // visible against the dark evening/night sky. Previously was
                // a muted brown that blended into a black scene.
                registerSpineRig(assetLoader, name, geom, o.color ?? [0.95, 0.55, 0.25]);
                const [_sx, _sz] = (window.rig?._spawnXZ?.() ?? [0, 0]);
                const id = window.anim?.spawn?.(_sx, _sz, scale, name, camera.position.y + 1);
                // v675 - register with _stage so spawn is visible in exclusive-isolation modes (BLANK SANDBOX)
                try { if (id != null) { window._stage?.add?.(id); window.rig?._trackSpawn?.(id); } } catch {}
                window.rig?._placePad?.(_sx, _sz, camera.position.y);
                if (id != null) {
                    try { window.anim?.setClip?.(id, "walk"); } catch {}
                    if (o.walk === undefined ? this._wantsMotionDefault() : !!o.walk) addSwimmer(id, {
                        ...o, mode: "walk", bobAmp: 0, speed: o.speed ?? 3,
                        groundOffset: o.groundOffset ?? (bodyR + legLen) * scale,
                    });
                }
                // v672 — explicit spawn coordinates so user can verify even if
                // the creature ends up off-screen (e.g. after camera moved).
                const cx = camera.position?.x?.toFixed?.(1), cy = camera.position?.y?.toFixed?.(1), cz = camera.position?.z?.toFixed?.(1);
                console.log(`[rig.fromGLB] ✓ spawned id=${id} at (${_sx.toFixed(1)}, ${_sz.toFixed(1)}) from camera (${cx}, ${cy}, ${cz}) — source="${src}", ${legPairs} pairs, ${geom.legBlobVerts}-vert legs ×${geom.legCount}, ${geom.jointCount} joints, ${geom.vertexCount} verts. Color = warm orange.`);
                return id;
            },
            // Spawn a school of fish that swim around the camera.
            school(n = 6, o = {}) {                ensureFishAsset();
                const ids = [];
                for (let i = 0; i < n; i++) {
                    const [_sx, _sz] = (window.rig?._spawnXZ?.() ?? [0, 0]);
                    const id = window.anim?.spawn?.(_sx, _sz, o.scale ?? 1.6, "rigged_fish", camera.position.y + 1);
                    // v675 - register with _stage so spawn is visible in exclusive-isolation modes (BLANK SANDBOX)
                    try { if (id != null) { window._stage?.add?.(id); window.rig?._trackSpawn?.(id); } } catch {}
                    window.rig?._placePad?.(_sx, _sz, camera.position.y);
                    if (id != null) { try { window.anim?.setClip?.(id, "swim"); } catch {} addSwimmer(id, o); ids.push(id); }
                }
                console.log(`[rig] school of ${ids.length} swimming around you. rig.stop() to freeze · rig.swimTune({yawOffset}) if they face wrong.`);
                return ids;
            },
            // Make an already-spawned rigged entity wander.
            swim(id, o = {}) { return addSwimmer(id, o); },
            // Freeze all wandering (entities stay; their swim clip keeps playing).
            // v679 — comprehensive clear using _allSpawns registry. Walks
            // every tracked entity ID and despawns. v678 missed standing-still
            // spawns since they weren't in any swimmer list; now every spawn
            // goes through _trackSpawn so this catches all of them.
            clearAll() {
                let despawned = 0;
                const allIds = new Set(this._allSpawns);
                // Also union the legacy tracking lists in case anything was
                // pushed there directly without going through _trackSpawn.
                for (const s of _rigSwimmers) if (s?.id != null) allIds.add(s.id);
                for (const id of (window._rigShowcase || [])) if (id != null) allIds.add(id);
                for (const id of (window._aiCreatures || [])) if (id != null) allIds.add(id);
                for (const p of (this._spawnPads || [])) if (p?.id != null) allIds.add(p.id);
                for (const id of allIds) {
                    try { router.exec({ type: "entity:despawn", id }); despawned++; } catch {}
                }
                this._allSpawns = [];
                _rigSwimmers.length = 0;
                window._rigShowcase = [];
                window._aiCreatures = [];
                this._spawnPads = [];
                let stageExited = false;
                if (window._stage && window._stage.active()) {
                    window._stage.leave();
                    stageExited = true;
                }
                console.log(`[rig] clearAll — despawned ${despawned} entit${despawned === 1 ? "y" : "ies"}, stage ${stageExited ? "exited" : "was inactive"}. World is clean.`);
            },
            // v677 — Stop now ONLY stops swimmer/walker motion + clears the
            // rig.demo() showcase. Does NOT call _stage.leave() — user
            // observed that drew terrain unexpectedly. Use rig.drawTerrain()
            // (new) or window._stage.leave() explicitly to exit isolation.
            stop() {
                _rigSwimmers.length = 0;
                for (const id of (window._rigShowcase || [])) { try { router.exec({ type: "entity:despawn", id }); } catch {} }
                window._rigShowcase = [];
                console.log("[rig] swimmers/walkers stopped + showcase cleared. Stage and other spawned creatures preserved. Use rig.drawTerrain() to exit the stage and reveal the world.");
            },
            // v677 — exit the stage so the procedural voxel world reappears.
            // Bound to a new "Draw Terrain" button in RIG LAB so users can
            // restore world rendering without losing their spawns.
            drawTerrain() {
                if (window._stage && window._stage.active()) {
                    window._stage.leave();
                    console.log("[rig] stage exited — voxel world restored.");
                } else {
                    console.log("[rig] no active stage — world is already visible.");
                }
            },
            // Live facing/speed tweak for all swimmers (orientation conventions
            // vary; if fish face sideways/backward, nudge yawOffset by ±π/2 or π).
            swimTune(o = {}) {
                if (o.yawOffset != null) main._rigYawOffset = o.yawOffset;
                if (o.speed != null) for (const s of _rigSwimmers) s.speed = o.speed;
                console.log(`[rig] tune — yawOffset=${main._rigYawOffset.toFixed(2)}${o.speed != null ? `, speed=${o.speed}` : ""}`);
            },
            // Generate a rigged fish + eel + kaiju right in front of the camera,
            // animating in place, so you can watch the rigs work up close.
            demo() {
                this.stop();
                for (const id of (window._rigShowcase || [])) { try { router.exec({ type: "entity:despawn", id }); } catch {} }
                const cy = Math.cos(camera.yaw), sy = Math.sin(camera.yaw), cp = Math.cos(camera.pitch);
                const fx = sy * cp, fz = -cy * cp;          // camera forward (XZ)
                const rx = -fz, rz = fx;                    // camera right (XZ)
                const baseY = camera.position.y - 3.5;   // v450 — sit on the stage floor (top ~ camera.y-4.25), not floating above it
                const ids = [];
                // v443 — clean floor stage: hides the kaiju world + gives the
                // creatures a floor to sit on instead of floating in void.
                window._stage.enter({ floor: true });
                const place = (id, side) => {
                    if (id == null) return;
                    const px = camera.position.x + fx * 15 + rx * side;
                    const pz = camera.position.z + fz * 15 + rz * side;
                    try { router.exec({ type: "entity:move", id, x: px, y: baseY, z: pz, yaw: camera.yaw + Math.PI }); } catch {}
                    ids.push(id); window._stage.add(id);
                };
                place(this.fish({ scale: 2.4, color: [0.4, 0.62, 0.85] }), -7);
                place(this.eel({ scale: 1.7, color: [0.4, 0.7, 0.45] }), 0);
                place(this.asset("kaiju_water", { scale: 2.2 }), 7);
                window._rigShowcase = ids;
                console.log("[rig] showcase on a clean floor stage — fish + eel + kaiju, no kaiju world behind them. rig.stop() to restore.");
                return ids;
            },
        };
        console.log("[rig] ready — rig.demo() spawns a fish+eel+kaiju in front of you · rig.fish()/eel()/school(8)/hexapod() · rig.centipede(21)/millipede(42)/spider(8)/quadruped() · rig.multiLeg({legPairs,gait}) · rig.fromGLB({src:'RobotExpressive'}) · rig.asset('name')");
    } catch (e) {
        console.warn("[rig] auto spine rig unavailable:", e.message);
    }
})();

// v443 — CLEAN STAGE manager. A true blank sandbox: flips on exclusive
// isolation (which hides the procedural voxel world + pauses the kaiju/civ
// sim and the renderer's background passes), spawns a simple floor entity,
// and tracks the set of entities allowed to render via the isolation
// show-set. Used by the BLANK SANDBOX demo and by rig.demo() so the rig
// appears alone on a floor with nothing behind it. Exit with _stage.leave().
window._stage = {
    _ids: [],
    _floorId: null,
    _floorTopY: null,        // v677 — swimmer helper reads this in isolation mode
    enter(opts = {}) {
        this._clear();
        window._demoIsolation = "exclusive";
        const ids = new Set();
        if (opts.floor !== false) {
            const cp = Math.cos(camera.pitch);
            const fx = Math.sin(camera.yaw) * cp, fz = -Math.cos(camera.yaw) * cp;
            const cx = camera.position.x + fx * 14;
            const cz = camera.position.z + fz * 14;
            const fy = camera.position.y - 5;
            const fid = router.exec({
                type: "entity:spawnMesh", assetId: "wad_plate", kind: "stage_floor",
                x: cx, y: fy, z: cz, scaleX: 70, scaleY: 1.5, scaleZ: 70,
            })?.id;
            // Kept to be cleared away, and not on the list of what to show: there is no plate model, so it would be a small
            // white box in the middle of the grid.
            if (fid != null) this._floorId = fid;
            // v677 — wad_plate has scaleY=1.5; its top is at fy + 0.75. Stash so
            // the rig-swimmer y helper can place creatures on the stage instead
            // of pulling them to terrain y≈0 in the isolated void below.
            this._floorTopY = fy + 0.75;
        }
        window._isolationShowIds = ids;
        this._ids = this._floorId != null ? [this._floorId] : [];
        return ids;
    },
    add(id) {
        if (id != null && window._isolationShowIds) { window._isolationShowIds.add(id); this._ids.push(id); }
    },
    /** The engine's router, for a scene set up on this stage: every mesh it spawns is put on the show-list. An empty stage
     *  draws only what is on it, and the board games never said so: their boards and pieces were there, and hidden. */
    router() {
        return { exec: (c) => { const r = router.exec(c); if (c?.type === "entity:spawnMesh") this.add(r?.id); return r; } };
    },
    active() { return window._demoIsolation === "exclusive"; },
    _clear() {
        for (const id of this._ids) { try { router.exec({ type: "entity:despawn", id }); } catch {} }
        this._ids = []; this._floorId = null;
        window._isolationShowIds = null;
    },
    leave() {
        this._clear();
        if (window._demoIsolation !== "exclusive") return;
        window._demoIsolation = "active";
        // The world is on show again, so its ground follows the camera again: start-up and the demo switcher had stopped it.
        let optedOut = false; try { optedOut = localStorage.getItem("voxelengine.streamer.disabled") === "1"; } catch {}
        if (!optedOut) chunkStreamer.setEnabled(true);
    },
};
window.blank = () => {
    window._stage.enter({ floor: true });
    console.log("[blank] true blank sandbox — empty floor, no terrain, no kaiju, no obelisks. Run rig.demo() to drop the rig in, or window._stage.leave() to exit.");
    return true;
};
console.log("[BLANK] type 'blank()' for a true empty sandbox (floor only, kaiju world hidden + paused)");

// ===================================================================
// v449 — PATH 2: Gemini text → voxel creature → auto-rigged mesh on the
// clean stage. window.creature("armored eel kaiju") or the RIG LAB
// panel. The Node bridge (/ai/creature) returns a validated voxel
// blueprint; we build a culled cube mesh, run it through the SAME spine
// rig the fish/eel/kaiju use, and display it animating on the stage.
// ===================================================================
window._aiCreatures = [];
window.creature = async (prompt, o = {}) => {
    if (!prompt) { console.warn("[creature] describe one, e.g. creature('armored eel kaiju')"); return { ok: false, error: "no_prompt" }; }
    console.log(`[creature] asking Gemini for "${prompt}"…`);
    let resp;
    try {
        const r = await fetch("/ai/creature", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt }) });
        resp = await r.json();
    } catch (e) { console.warn("[creature] bridge unreachable:", e.message); return { ok: false, error: "bridge_unreachable" }; }
    if (!resp?.ok) { console.warn("[creature] generation failed:", resp?.error || "unknown", resp?.raw || ""); return resp; }
    try {
        const { buildVoxelMesh } = await import("../gpu/voxelCreature.js");
        const { buildSpineRigGeometry, registerSpineRig } = await import("../gpu/autoSpineRig.js");
        const mesh = buildVoxelMesh(resp.voxels);
        // v647 — expose raw voxel array for the persistence wrapper + the
        // standalone GLB viewer's queue=creatures mode. Keep on the window
        // so the wrapper around creature() (defined further below) can read
        // it without an explicit return-value change.
        try { window._lastCreatureVoxels = resp.voxels; } catch {}
        const geom = buildSpineRigGeometry(mesh.positions, mesh.indices, mesh.normals,
            { joints: o.joints ?? 6, amplitude: o.amplitude ?? 0.10, waves: o.waves ?? 1.0, period: o.period ?? 1.6 });
        // Per-vertex voxel colors survive rigging (vertex order is preserved);
        // fall back to a solid tint if the rig changed the vertex count.
        const colorArg = (geom.vertexCount === mesh.vertexCount) ? mesh.colors : (o.color ?? [0.6, 0.72, 0.86]);
        const assetName = "ai_creature_" + Date.now().toString(36);
        registerSpineRig(assetLoader, assetName, geom, colorArg);
        window._stage.enter({ floor: true });
        const scale = o.scale ?? 1.4;
        const [_sx, _sz] = (window.rig?._spawnXZ?.() ?? [0, 0]);
        const id = window.anim?.spawn?.(_sx, _sz, scale, assetName, camera.position.y + 1);
        // v675 - register with _stage so spawn is visible in exclusive-isolation modes (BLANK SANDBOX)
        try { if (id != null) { window._stage?.add?.(id); window.rig?._trackSpawn?.(id); } } catch {}
        window.rig?._placePad?.(_sx, _sz, camera.position.y);
        if (id != null) {
            try { window.anim?.setClip?.(id, "swim"); } catch {}
            const cp = Math.cos(camera.pitch), fx = Math.sin(camera.yaw) * cp, fz = -Math.cos(camera.yaw) * cp;
            const px = camera.position.x + fx * 15, pz = camera.position.z + fz * 15, py = camera.position.y - 3.5;   // v450 — rest on the stage floor
            try { router.exec({ type: "entity:move", id, x: px, y: py, z: pz, yaw: camera.yaw + Math.PI }); } catch {}
            window._stage.add(id);
            window._aiCreatures.push(id);
        }
        console.log(`[creature] "${resp.name}" — ${resp.voxels.length} voxels → ${mesh.vertexCount} verts, rigged + on stage (id ${id}). window._stage.leave() to clear.`);
        return { ok: true, id, name: resp.name, voxels: resp.voxels.length, verts: mesh.vertexCount };
    } catch (e) { console.warn("[creature] build/spawn failed:", e.message); return { ok: false, error: e.message }; }
};
console.log("[creature] Gemini voxel-creature generator ready — creature('a stone golem') or open the RIG LAB panel. Needs a Gemini key set on the bridge (aiCommentary.setKey).");
// v1765 - toast a thumbnail when a Gemini voxel creature spawns
(function () {
    const _orig = window.creature;
    if (typeof _orig === "function") {
        window.creature = async function (prompt, o = {}) {
            const r = await _orig.call(this, prompt, o);
            try {
                if (r && r.ok) {
                    const cp = Math.cos(camera.pitch || 0), fx = Math.sin(camera.yaw || 0) * cp, fz = -Math.cos(camera.yaw || 0) * cp;
                    const world = { x: camera.position.x + fx * 15, y: camera.position.y - 3.5, z: camera.position.z + fz * 15 };
                    setTimeout(() => { window._swekSpawnToast(r.name || prompt || "creature", world, "voxel creature", { radius: 6 }); }, 240);
                }
            } catch (e) {}
            return r;
        };
    }
})();

// v642 — Gemini voxel asset PERSISTENCE. User observation: "asset gallery has
// voxel towers and other objects Gemini has been making — they shouldn't be
// casually discarded". window.creature() generates voxels via /ai/creature
// then registers a transient asset name (ai_creature_XXX) that's gone on
// reload. This wrapper also saves {name, prompt, voxels, ts} to localStorage
// under voxelengine.aiCreatures so they survive across sessions.
//
// Storage budget: ~700 voxels × ~50 bytes JSON ≈ 35KB per creature. Cap at
// 30 most recent (~1MB) to stay well under the 5MB localStorage origin limit.
//
// Console API:
//   creatures.list()              — array of saved creatures (name, prompt, ts, voxelCount)
//   creatures.respawn(name)       — re-build mesh + spawn on stage (no Gemini call)
//   creatures.forget(name)        — remove one
//   creatures.clear()             — wipe all
const _CREATURES_KEY = "voxelengine.aiCreatures";
const _CREATURES_CAP = 30;
function _loadSavedCreatures() {
    try {
        const raw = JSON.parse(localStorage.getItem(_CREATURES_KEY) || "[]");
        return Array.isArray(raw) ? raw : [];
    } catch { return []; }
}
function _saveSavedCreatures(list) {
    try { localStorage.setItem(_CREATURES_KEY, JSON.stringify(list.slice(-_CREATURES_CAP))); } catch (e) {
        // Likely quota — drop the oldest half and try again
        try { localStorage.setItem(_CREATURES_KEY, JSON.stringify(list.slice(-Math.floor(_CREATURES_CAP / 2)))); } catch {}
    }
}
const _origCreature = window.creature;
window.creature = async (prompt, o = {}) => {
    const r = await _origCreature(prompt, o);
    // Save successful generations. We need to re-fetch the voxels from the
    // last bridge response. Simplest: read window._lastCreatureVoxels if we
    // captured it. Instead, intercept inside this wrapper by re-fetching is
    // wasteful, so we sniff via window._aiCreatures meta if available — but
    // the cleanest is to extend _origCreature itself. Since we can't (it's
    // already defined), we re-do the bridge call here to capture voxels.
    // To avoid double-bridge-calls: when r.ok we already have r.name +
    // r.voxels (count). Capture voxels by saving them at generation time via
    // a side-channel — stash on the bridge response. The original returns
    // {ok, id, name, voxels (count), verts} — voxel ARRAY is lost.
    // Workaround: save metadata only (name, prompt, ts, voxelCount); when
    // user calls creatures.respawn(name) we re-hit /ai/creature with the
    // SAVED PROMPT. That's a Gemini call but it's deterministic-ish, and
    // it avoids ballooning localStorage with 30 × 35KB voxel arrays.
    if (r?.ok && r.name && prompt) {
        const list = _loadSavedCreatures();
        // v647 — capture the raw voxel array (set by creature() above) so
        // /view.html?queue=creatures can render the actual mesh, not just
        // metadata. Quota fallback: if localStorage rejects the full save,
        // drop voxel arrays from older entries (keep their metadata) and
        // retry. Newest entry always gets its voxels saved.
        let voxArr = null;
        try { voxArr = Array.isArray(window._lastCreatureVoxels) ? window._lastCreatureVoxels : null; } catch {}
        list.push({
            name: r.name, prompt, ts: Date.now(),
            voxels: r.voxels,             // count (legacy)
            verts: r.verts,
            voxelData: voxArr,            // full array — new in v647
        });
        try { _saveSavedCreatures(list); }
        catch (e) {
            // _saveSavedCreatures already has internal quota retry; this is
            // only reached if even the halved save failed. Drop voxelData
            // from everything except the most recent 5 and retry.
            try {
                const trimmed = list.slice(-_CREATURES_CAP).map((c, i, a) =>
                    i < a.length - 5 ? { ...c, voxelData: null } : c
                );
                localStorage.setItem(_CREATURES_KEY, JSON.stringify(trimmed));
            } catch {}
        }
        try { if (typeof window !== "undefined" && window._kpAnnounceAssetLoaded) window._kpAnnounceAssetLoaded(r.name + " (saved)"); } catch {}
        console.log(`[creatures] saved "${r.name}" — total ${Math.min(list.length, _CREATURES_CAP)} remembered${voxArr ? ` (${voxArr.length} voxels)` : ""}`);
    }
    return r;
};
window.creatures = {
    list() {
        return _loadSavedCreatures().slice().reverse();   // newest first
    },
    async respawn(name) {
        const list = _loadSavedCreatures();
        const found = list.find(c => c.name === name);
        if (!found) { console.warn(`[creatures] no saved creature named "${name}". Try creatures.list()`); return { ok: false, error: "not_found" }; }
        console.log(`[creatures] respawning "${name}" via its saved prompt: "${found.prompt}"`);
        return window.creature(found.prompt);
    },
    forget(name) {
        const list = _loadSavedCreatures();
        const idx = list.findIndex(c => c.name === name);
        if (idx < 0) return false;
        list.splice(idx, 1);
        _saveSavedCreatures(list);
        console.log(`[creatures] forgot "${name}" (${list.length} remain)`);
        return true;
    },
    clear() {
        try { localStorage.removeItem(_CREATURES_KEY); } catch {}
        console.log("[creatures] cleared all saved creatures");
    },
};
// Boot-time report so the user sees what's remembered without having to ask.
(() => {
    const saved = _loadSavedCreatures();
    if (saved.length > 0) {
        const names = saved.slice(-5).map(c => c.name).join(", ");
        console.log(`[creatures] ${saved.length} remembered from past sessions — newest: ${names}. Use creatures.list() / creatures.respawn(name).`);
    } else {
        console.log("[creatures] none saved yet — generate one with creature('a stone golem') and it's auto-remembered for next session.");
    }
})();

// v643 — Library generators (lego people, flora, aquaria fish). Each is a
// small templated wrapper around window.creature() with category tags so we
// can grow + reuse a population across sessions. The user asked for:
//   - Lego people we can rig + use in deathmatch (with a death-cam swipe UI
//     to keep/remove — that part is a follow-up; this turn builds the roster).
//   - More variety for trees/bushes/flowers so terrain stops looking like
//     boxes-of-the-same-thing.
//   - Fish for the aquarium that aren't the same 6 procedural shapes.
//
// Console: lego.populate(20)  → 20 random lego folk over ~2 min (6s/each).
//          lego.list()        → all 'lego figure: …' saved entries.
//          lego.generate('astronaut in purple') → one-shot.
// Same shape for flora and aquaria. Library categories are stored as a
// prompt prefix in the existing voxelengine.aiCreatures localStorage — no
// new storage key, no migration needed.
(async () => {
    try {
        const { lego, flora, aquaria } = await import("../ai/libraryGenerators.js");
        window.lego    = lego;
        window.flora   = flora;
        window.aquaria = aquaria;
        const lc = lego.count(), fc = flora.count(), ac = aquaria.count();
        const summary = [
            lc ? `${lc} lego` : null,
            fc ? `${fc} flora` : null,
            ac ? `${ac} aquaria` : null,
        ].filter(Boolean).join(" · ");
        console.log(`[library] generators ready — lego.populate(20) · flora.populate(30) · aquaria.populate(20)${summary ? "  (saved: " + summary + ")" : ""}`);
    } catch (e) { console.warn("[library] init failed:", e?.message); }
    // v643 — demoAssets registry: per-demo preferred library categories. Demos
    // that want to opt in call demoAssets.pull(demoId, "aquaria") to get the
    // saved entries. Foundation this turn; aquarium + treeSpawner wiring
    // next turn (proof-of-concept code in demoAssetRegistry.js comments).
    try {
        const reg = await import("../ai/demoAssetRegistry.js");
        window.demoAssets = {
            preferences: reg.snapshot,
            pull:        reg.pull,
            demosFor:    reg.demosFor,
            getPreferences: reg.getPreferences,
        };
        const demoCount = Object.keys(reg.snapshot()).length;
        console.log(`[demoAssets] registry ready — ${demoCount} demo(s) opted into library categories. demoAssets.preferences() to see.`);
    } catch (e) { console.warn("[demoAssets] init failed:", e?.message); }
    // v645 — Kaggle Lab: direct image→3D test panel. Submits one image to
    // selected templates (Hunyuan3D, Trellis2) as parallel tagged jobs,
    // then a dedicated lab reconciler downloads + registers the meshes
    // when complete. Same surface available on the phone via phone.html.
    try {
        const lab = await import("../ui/kaggleLab.js");
        lab.mountKaggleLab();
        window.kaggleLab = {
            submit: lab.submitToTemplates,
            list:   lab.listTrackedLabJobs,
            forget: lab.forgetTracked,
            onCompleted: lab.onLabCompleted,
            templates: lab.fetchTemplates,
        };
        console.log("[kaggleLab] panel + reconciler ready — 🧪 Kaggle Lab button top-right, or kaggleLab.* in console");
    } catch (e) { console.warn("[kaggleLab] init failed:", e?.message); }
})();

// v486 — route AI asset pulls through the SAME rig + spawn pipeline as
// window.creature, but type-agnostic (whale, pagoda, fish, Lego figure…).
// Defined here (not in the window.ai IIFE) so it has engine scope:
// assetLoader, anim, router, camera, _stage. Overrides the earlier ai.asset stub.
async function _aiRigAndRegister(resp, o = {}) {
    const { buildVoxelMesh } = await import("../gpu/voxelCreature.js");
    const { buildSpineRigGeometry, registerSpineRig } = await import("../gpu/autoSpineRig.js");
    const mesh = buildVoxelMesh(resp.voxels);
    const geom = buildSpineRigGeometry(mesh.positions, mesh.indices, mesh.normals,
        { joints: o.joints ?? 6, amplitude: o.amplitude ?? 0.10, waves: o.waves ?? 1.0, period: o.period ?? 1.6 });
    const colorArg = (geom.vertexCount === mesh.vertexCount) ? mesh.colors : (o.color ?? [0.6, 0.72, 0.86]);
    const kind = "ai_asset_" + Date.now().toString(36);
    registerSpineRig(assetLoader, kind, geom, colorArg);
    // v801 — forward the orientation through so spawn rotation can apply it
    return { ok: true, kind, name: resp.name, voxels: resp.voxels.length, verts: mesh.vertexCount, orientation: resp.orientation || null };
}
if (window.ai) {
    // Generate + rig + drop on the clean stage, animating (mirrors window.creature).
    window.ai.asset = async (prompt, o = {}) => {
        if (!prompt) { console.warn("[ai.asset] describe one, e.g. ai.asset('humpback whale')"); return { ok: false, error: "no_prompt" }; }
        const resp = await window.ai.generate(prompt, o).catch(() => null);
        if (!resp?.ok) { console.warn("[ai.asset] failed:", resp?.error || "bridge_unreachable"); return resp || { ok: false, error: "bridge_unreachable" }; }
        try {
            const a = await _aiRigAndRegister(resp, o);
            window._stage?.enter?.({ floor: true });
            const [_sx, _sz] = (window.rig?._spawnXZ?.() ?? [0, 0]);
            const id = window.anim?.spawn?.(_sx, _sz, o.scale ?? 1.4, a.kind, camera.position.y + 1);
            // v675 - register with _stage so spawn is visible in exclusive-isolation modes (BLANK SANDBOX)
            try { if (id != null) { window._stage?.add?.(id); window.rig?._trackSpawn?.(id); } } catch {}
            window.rig?._placePad?.(_sx, _sz, camera.position.y);
            if (id != null) {
                try { window.anim?.setClip?.(id, "swim"); } catch {}
                const cp = Math.cos(camera.pitch), fx = Math.sin(camera.yaw) * cp, fz = -Math.cos(camera.yaw) * cp;
                // v801 — apply asset's auto-detected orientation as a yaw offset so
                // the model faces forward when moving. If no orientation, offset is 0.
                let yawOffset = 0;
                try {
                    if (a.orientation) {
                        const { orientationToYawOffset } = await import("../data/assetOrientation.js");
                        yawOffset = orientationToYawOffset(a.orientation);
                    }
                } catch {}
                try { router.exec({ type: "entity:move", id, x: camera.position.x + fx * 15, y: camera.position.y - 3.5, z: camera.position.z + fz * 15, yaw: camera.yaw + Math.PI + yawOffset }); } catch {}
                window._stage?.add?.(id); window._aiCreatures?.push?.(id);
            }
            console.log(`[ai.asset] "${a.name}" rigged + on stage (kind ${a.kind}, id ${id}). window._stage.leave() to clear.`);
            return { ok: true, id, ...a };
        } catch (e) { console.warn("[ai.asset] build failed:", e.message); return { ok: false, error: e.message }; }
    };
    // Register a kind WITHOUT placing it — returns { kind } so the aquarium (or
    // anything) can ctx.spawnMesh(kind, …) it.
    window.ai.registerAsset = async (prompt, o = {}) => {
        const resp = await window.ai.generate(prompt, o).catch(() => null);
        if (!resp?.ok) return resp || { ok: false, error: "bridge_unreachable" };
        try { return await _aiRigAndRegister(resp, o); }
        catch (e) { return { ok: false, error: e.message }; }
    };
    // Generate a swimmer and let it patrol a circle — call this WHILE the
    // aquarium demo is running and it swims in the tank. opts: { x,y,z, scale,
    // patrolRadius, speed }. Returns { id, stop() }.
    window.ai.summon = async (prompt, o = {}) => {
        const r = await window.ai.registerAsset(prompt, o);
        if (!r?.ok) return r;
        const cx = o.x ?? camera.position.x, cy = o.y ?? (camera.position.y - 2), cz = o.z ?? camera.position.z;
        const [_sx, _sz] = (window.rig?._spawnXZ?.() ?? [0, 0]);
        const id = window.anim?.spawn?.(_sx, _sz, o.scale ?? 1.6, r.kind, camera.position.y + 1);
        // v675 - register with _stage so spawn is visible in exclusive-isolation modes (BLANK SANDBOX)
        try { if (id != null) { window._stage?.add?.(id); window.rig?._trackSpawn?.(id); } } catch {}
        window.rig?._placePad?.(_sx, _sz, camera.position.y);
        if (id == null) return { ok: false, error: "spawn_failed", ...r };
        try { window.anim?.setClip?.(id, "swim"); } catch {}
        // v802 — apply asset's auto-detected orientation as a yaw offset
        // so the patrol-swimmer faces its movement direction.
        let yawOffset = 0;
        try {
            if (r.orientation) {
                const { orientationToYawOffset } = await import("../data/assetOrientation.js");
                yawOffset = orientationToYawOffset(r.orientation);
            }
        } catch {}
        const radius = o.patrolRadius ?? 24, speed = o.speed ?? 0.25;
        let ph = 0, alive = true;
        const step = () => {
            if (!alive) return;
            ph += 0.016 * speed;
            const x = cx + Math.cos(ph) * radius, z = cz + Math.sin(ph) * radius;
            try { router.exec({ type: "entity:move", id, x, y: cy, z, yaw: Math.atan2(Math.cos(ph), -Math.sin(ph)) + yawOffset }); } catch {}
            requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        return { ok: true, id, stop: () => { alive = false; }, ...r };
    };

    // v803 — spawn an asset from the library by ID. Fetches the stored
    // voxel data, runs it through the same rig+spawn pipeline as
    // ai.asset, applies stored orientation. Returns { ok, id, kind, ... }.
    //
    // Usage from console:    await window.assetLibrary.spawn("drunken_elephant_a3f7")
    // Or from panel:          Spawn button in the detail dialog
    // v1371 — library assets by game role (kaiju / dungeon monster / civ defender / terrain NPC).
    // Consumers: window.assetRoles.pick("kaiju") -> { model } then spawn via assetLoader.loadAsset / spawnAssetFromLibrary.
    // v1376 — HEIGHT NORMALISATION. native (live AABB or measured) -> target (per role/
    // asset/asset+role) -> spawn scale. _heightCfg mirrors the bridge store; refreshed at boot.
    let _heightCfg = { roleTargets: {}, assets: {} };
    const _bareName = (n) => String(n || "").replace(/\.(glb|gltf|vrm|fbx|obj)$/i, "");
    const _nativeHeightLive = (name) => {
        try { const m = assetLoader.cache?.get(name); if (m && m.bounds) { const h = m.bounds.maxY - m.bounds.minY; if (h > 0) return h; } } catch {}
        return null;
    };
    const _targetForCfg = (name, role) => {
        const a = _heightCfg.assets && _heightCfg.assets[name];
        if (a) { if (role && a.byRole && a.byRole[role] != null) return a.byRole[role]; if (a.target != null) return a.target; }
        if (role && _heightCfg.roleTargets && _heightCfg.roleTargets[role] != null) return _heightCfg.roleTargets[role];
        return null;
    };
    const scaleForAsset = (name, role, fallbackTarget) => {
        const bare = _bareName(name);
        let native = _nativeHeightLive(bare);
        if (native == null) { const a = _heightCfg.assets && _heightCfg.assets[bare]; if (a && a.native != null) native = a.native; }
        let target = _targetForCfg(bare, role);
        if (target == null && fallbackTarget > 0) target = fallbackTarget;   // v1376 — kaiju passes config.scale as the dynamic target
        if (!(native > 0) || !(target > 0)) return null;
        const sc = target / native;
        return (isFinite(sc) && sc > 0) ? Math.max(0.001, Math.min(1000, sc)) : null;
    };
    const _refreshHeightCfg = async () => { try { const j = await fetch("/assets/heights").then(r => r.json()); if (j && j.config) _heightCfg = j.config; return j; } catch { return null; } };
    // measure every loaded asset's native AABB height and report it for the round-trip seed.
    const reportMeasuredHeights = async () => {
        try {
            const cache = assetLoader.cache; if (!cache) return 0;
            const measured = {};
            for (const [name, m] of cache) { if (m && m.bounds) { const h = m.bounds.maxY - m.bounds.minY; if (h > 0) measured[name] = +h.toFixed(4); } }
            if (!Object.keys(measured).length) return 0;
            await fetch("/assets/heights/measured", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ measured }) });
            return Object.keys(measured).length;
        } catch { return 0; }
    };
    _refreshHeightCfg();
    setTimeout(() => { reportMeasuredHeights(); }, 8000);   // after boot preloads settle
    window.assetHeights = {
        report:  () => reportMeasuredHeights(),
        refresh: () => _refreshHeightCfg(),
        export:  () => fetch("/assets/heights/export").then(r => r.json()).catch(() => ({ ok: false })),
        scaleFor: (name, role, ft) => scaleForAsset(name, role, ft),
    };

    window.assetRoles = {
        list: () => fetch("/assets/roles").then(r => r.json()).catch(() => ({ ok: false })),
        pick: (role) => fetch("/assets/roles/pick?role=" + encodeURIComponent(role || "")).then(r => r.json()).catch(() => ({ ok: false })),
        scaleFor: (name, role, ft) => scaleForAsset(name, role, ft),
        setHeight: async (asset, target, role) => { try { const j = await fetch("/assets/heights", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ asset, target, role: role || null }) }).then(r => r.json()); await _refreshHeightCfg(); return j; } catch (e) { return { ok: false }; } },
        // v1372 — pick a model for `role`, load it, and spawn it as a world entity at (x,y,z). Returns { ok, id, model }.
        spawn: async (role, opts = {}) => {
            try {
                const p = await window.assetRoles.pick(role);
                if (!p || !p.ok || !p.model) return { ok: false, error: (p && p.error) || "no model for role" };
                const name = String(p.model).replace(/\.(glb|gltf|vrm|fbx|obj)$/i, "");   // assetLoader + spawnMesh use the bare name
                try { await assetLoader.loadAsset(name); } catch (e) {}
                // v1385 — auto-rig the freshly-loaded model by its folder motion so it
                // animates the moment it spawns (wheels roll / wings flap / body undulates).
                // Rigs the cached mesh in place once; spawnMesh below then uses the rigged copy.
                try {
                    if (window.rig && window.rig.autoRigOnSpawn !== false && !window.rig._spawnRigTried.has(name)) {
                        window.rig._spawnRigTried.add(name);
                        const cached = assetLoader.cache?.get(name);
                        if (cached && cached._rawPositions && !cached.isRigged) await window.rig.autoRig(name);
                    }
                } catch (e) {}
                if (!window.router) return { ok: false, error: "no router" };
                const norm = scaleForAsset(name, role);   // v1376 — height-normalised scale (target/native) wins over the consumer hint
                const sc = ((norm != null) ? norm : (opts.scale != null ? opts.scale : 1)) * (opts.scaleMul != null ? opts.scaleMul : 1);   // v1399 — scaleMul multiplies the final scale (depth difficulty)
                const res = window.router.exec({ type: "entity:spawnMesh", assetId: name, kind: opts.kind || ("role_" + role),
                    x: opts.x || 0, y: opts.y || 0, z: opts.z || 0, scaleX: sc, scaleY: sc, scaleZ: sc });
                const id = res && res.id;
                return (id != null) ? { ok: true, id, model: p.model, folder: p.folder } : { ok: false, error: "spawn returned no id", model: p.model };
            } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
        },
    };
    // v1388 — modular-model dungeon. window.dungeonKit.build() places KayKit/Kenney
    // GLB floor/wall/door/column pieces from the Dungeon folder on a rooms+corridors
    // grid (placeholders until you drop a kit in). clear() removes them.
    window.dungeonKit = new DungeonKit({ router: window.router, assetLoader, world });

    // v1402 — pull asset KITS from Downloads. importKits() detects .zip kits there,
    // extracts them, and sorts the .glb pieces into the right GPU_Assets folder
    // (Dungeon / city / Characters / Skeletons / Space / Nature / Props) by kit name;
    // importDownloads() does the loose (already-unzipped) model files.
    window.importKits = () => fetch("/assets/ingest/import-zips", { method: "POST" }).then(r => r.json()).then(j => {
        if (!j || !j.ok) { console.warn("[kits] import failed:", j && j.error); return j; }
        const z = j.zips || [];
        console.log(`[kits] processed ${z.length} new zip(s), ${(j.imported || []).length} model(s) sorted` + (j.skipped ? `, ${j.skipped} already done` : "") + ".");
        for (const e of z) console.log(`  ${e.zip} \u2192 ${e.models} model(s) in ${e.target}/`);
        if (j.errors && j.errors.length) console.log("  errors:", j.errors);
        if (z.length) console.log("[kits] now: dungeonKit.build()/walk(), city.build(), or assetRoles.pick(...) to use them.");
        return j;
    }).catch(e => { console.warn("[kits] import error:", e); });
    window.importDownloads = () => fetch("/assets/ingest/import", { method: "POST" }).then(r => r.json()).then(j => { console.log("[kits] loose-file import:", j); return j; }).catch(e => console.warn("[kits]", e));

    // v1403 — scatter GLB props from a GPU_Assets folder onto the world (placeholders
    // until you import the kit). spaceProps() rings the lunar-lander pad with KayKit
    // Space Base Bits; cityHouses() drops KayKit City Builder houses on the terrain.
    window.kitScatter = makeKitScatter({ router, assetLoader, heightAt: (x, z) => { try { return world._heightAt ? world._heightAt(x, z) : 1; } catch { return 1; } } });
    window.spaceProps = (o = {}) => window.kitScatter.scatter({ folder: "Space", cx: Math.round(camera.position.x), cz: Math.round(camera.position.z), count: o.count ?? 20, radius: o.radius ?? 70, minR: o.minR ?? 16, scale: o.scale ?? 1, ...o });
    window.cityHouses = (o = {}) => window.kitScatter.scatter({ folder: "city", cx: Math.round(camera.position.x), cz: Math.round(camera.position.z), count: o.count ?? 28, radius: o.radius ?? 90, minR: o.minR ?? 6, scale: o.scale ?? 1, ...o });
    // v1404 — Characters (KayKit Adventurers) as people / defenders, Nature as trees.
    // These LAYER on (append) so you can mix them; window.kitScatter.clear() removes all.
    window.cityPeople    = (o = {}) => window.kitScatter.scatter({ folder: "Characters", cx: Math.round(camera.position.x), cz: Math.round(camera.position.z), count: o.count ?? 24, radius: o.radius ?? 80, minR: o.minR ?? 4, scale: o.scale ?? 1, append: true, ...o });
    window.spawnDefenders = (o = {}) => window.kitScatter.scatter({ folder: "Characters", cx: Math.round(camera.position.x), cz: Math.round(camera.position.z), count: o.count ?? 14, radius: o.radius ?? 42, minR: o.minR ?? 8, scale: o.scale ?? 1, append: true, ...o });   // ring the area with hero defenders (kaiju demo); OGRE already auto-uses Characters
    window.scatterTrees  = (o = {}) => window.kitScatter.scatter({ folder: "Nature", cx: Math.round(camera.position.x), cz: Math.round(camera.position.z), count: o.count ?? 40, radius: o.radius ?? 120, minR: o.minR ?? 8, scale: o.scale ?? 1, append: true, ...o });

    // v1405 — DUNGEON LAYOUT IMPORTER. Build a dungeon from a map instead of generating one.
    // fromAscii: "#"=wall "."=floor "E"=entrance "T"=treasure. fromImage/pickImage: a top-down
    // map image -> grid by brightness ({cols,rows,threshold,invert}). Drops you straight into
    // first-person on that exact layout.
    window.dungeonLayout = {
        grid: (text) => gridFromAscii(text),
        fromAscii: (text, opts = {}) => { const g = gridFromAscii(text); main.dungeonDemo.loadLayout(g, opts); return g; },
        fromGrid:  (grid, opts = {}) => { main.dungeonDemo.loadLayout(grid, opts); return grid; },
        fromImage: async (src, opts = {}) => { try { const g = await gridFromImage(src, opts); main.dungeonDemo.loadLayout(g, opts); return g; } catch (e) { console.warn("[dungeonLayout] image failed:", e); } },
        pickImage: (opts = {}) => { if (typeof document === "undefined") return; const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.onchange = () => { const fl = inp.files && inp.files[0]; if (fl) window.dungeonLayout.fromImage(fl, opts); }; inp.click(); },
    };
    console.log('[dungeonLayout] ready \u2014 dungeonLayout.fromAscii("#####\\n#E..#\\n#..T#\\n#####") or dungeonLayout.pickImage({ cols:33, rows:33, threshold:0.45 })');

    // v1408 — dungeon combat reactions: events (hit/kill/death/descend) pipe into the
    // demo-chrome ticker + the pip avatar. view = which talking-head to switch to on big
    // moments ("face"|"robot"|"glb"); set reactions:false to silence, speak:false for no TTS.
    window.dungeonAvatar = { reactions: true, view: "face", speak: true };
    console.log('[dungeonAvatar] combat reactions on \u2014 window.dungeonAvatar = { reactions, view, speak }');

    // v1404 — pull an Android phone's camera over the LAN via the bridge (IP Webcam app).
    // phoneCam.url("http://PHONE_IP:8080") once, then phoneCam.show() (MJPEG in an <img>),
    // or use phoneCam.stream / phoneCam.snapshot as a src anywhere (e.g. a screen wall).
    window.phoneCam = {
        stream: "/phonecam/stream", snapshot: "/phonecam/snapshot",
        url: (u) => fetch("/phonecam/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: u }) }).then(r => r.json()).then(j => { console.log("[phonecam] url set:", j.config && j.config.url, "\u2014 phoneCam.show() to view"); return j; }).catch(e => console.warn("[phonecam]", e)),
        status: () => fetch("/phonecam/status").then(r => r.json()).then(j => { console.log("[phonecam]", j); return j; }),
        show: () => {
            if (typeof document === "undefined") return;
            let el = document.getElementById("phonecam-ov");
            if (!el) {
                el = document.createElement("div"); el.id = "phonecam-ov";
                el.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:99999;border:2px solid #9cf;border-radius:8px;overflow:hidden;box-shadow:0 6px 30px rgba(0,0,0,0.6);background:#000;";
                el.innerHTML = '<div style="font:11px monospace;color:#9cf;background:#123;padding:3px 8px;display:flex;justify-content:space-between;cursor:move"><span>\uD83D\uDCF1 phone cam</span><span id="phonecam-x" style="cursor:pointer">\u2715</span></div><img src="/phonecam/stream?t=' + Date.now() + '" style="display:block;width:320px;height:auto" onerror="this.style.opacity=0.3"/>';
                document.body.appendChild(el);
                el.querySelector("#phonecam-x").onclick = () => el.remove();
                const hdr = el.firstChild; let dx = 0, dz = 0, drag = false;
                hdr.onmousedown = (e) => { drag = true; dx = e.clientX - el.offsetLeft; dz = e.clientY - el.offsetTop; el.style.right = "auto"; el.style.bottom = "auto"; };
                window.addEventListener("mousemove", (e) => { if (drag) { el.style.left = (e.clientX - dx) + "px"; el.style.top = (e.clientY - dz) + "px"; } });
                window.addEventListener("mouseup", () => drag = false);
            }
            console.log("[phonecam] showing the stream (set url first: phoneCam.url('http://PHONE_IP:8080'))");
            return el;
        },
        hide: () => { const el = document.getElementById("phonecam-ov"); if (el) el.remove(); },
    };
    console.log("[phonecam] ready \u2014 install 'IP Webcam' on Android, then phoneCam.url('http://PHONE_IP:8080') + phoneCam.show()");

    // v1391 — blendshape (morph-target) inspection + CPU blend. Parsing now lives in
    // the GLB loader; this exposes it. morph.list("head") shows a model's blendshapes
    // (e.g. ARKit eyeBlinkLeft/jawOpen); morph.blend("head", {jawOpen:1}) returns the
    // CPU-blended positions. Driving a spawned entity's vertices from these is next.
    // v1392 — ALIVE LAYER + MOOD BUS. Gives rigged world GLBs the avatar's idle-life
    // channels (breathe/sway/headbob/earwig/tailwag + talk-jaw) by layering an onPose
    // on each rigged asset's SkeletalAnimator (same engine the avatar uses). A shared
    // mood scales it so the world emotes in sync. alive.auto() keeps new spawns covered.
    const _aliveLayer = makeAliveLayer();
    window.alive = {
        _layer: _aliveLayer,
        _bare: (n) => String(n || "").replace(/\.(glb|gltf|vrm|fbx|obj)$/i, ""),
        attach(name) { const a = entityMeshRenderer._animators?.get(this._bare(name)); if (!a) return { ok: false, error: "no animator yet (spawn + render it first, or alive.auto())" }; return { ok: _aliveLayer.attach(a), asset: this._bare(name) }; },
        attachAll() { let n = 0; const m = entityMeshRenderer._animators; if (m) for (const [, a] of m) { if (_aliveLayer.attach(a)) n++; } if (n) console.log(`[alive] attached liveliness to ${n} rigged asset(s)`); return n; },
        detach(name) { const a = entityMeshRenderer._animators?.get(this._bare(name)); return a ? _aliveLayer.detach(a) : false; },
        detachAll() { let n = 0; const m = entityMeshRenderer._animators; if (m) for (const [, a] of m) { if (_aliveLayer.detach(a)) n++; } return n; },
        mood(m) { const r = _aliveLayer.setMood(m); console.log(`[alive] mood: ${r.set || "(custom)"} intensity ${r.intensity}`); return r; },
        talk(v) { return _aliveLayer.setTalk(v); },
        channel(id, o) { return _aliveLayer.setChannel(id, o); },
        auto(on = true) { if (on) { if (!this._t) { this._t = setInterval(() => this.attachAll(), 1500); this.attachAll(); } } else if (this._t) { clearInterval(this._t); this._t = null; } return !!this._t; },
        // v1393 — follow the REAL avatar's expression across windows. Polls the shared
        // /avatar/mood bus (the avatar publishes mood + cheer + talking) and drives the
        // world's mood/jaw so rigged GLBs auto-match what the avatar is expressing.
        followAvatar(on = true) {
            if (on) {
                this.auto(true);
                if (!this._fa) {
                    let last = null;
                    this._fa = setInterval(async () => {
                        try {
                            const j = await fetch("/avatar/mood?peek=1").then(r => r.json());
                            if (!j || !j.ok) return;
                            const talking = !!j.talking, cheer = !!j.cheer;
                            const preset = cheer ? "dancing" : (j.mood === "alarm" ? "excited" : (talking ? "talking" : "calm"));
                            if (preset !== last) { last = preset; _aliveLayer.setMood(preset); }
                            _aliveLayer.setTalk(talking ? 0.6 : 0);
                            // v1395 — blendshape faces follow too: mouth on talk, smile on cheer
                            if (window.morph && window.morph._drivers) for (const [mk, st] of window.morph._drivers) {
                                st.talk = talking ? 0.6 : 0;
                                const smile = (st.names || []).find(n => /smile|happy/i.test(n));
                                st.exprW = (cheer && smile) ? weightsFromMap(assetLoader.cache?.get(mk), { [smile]: 0.6 }) : new Float32Array((st.names || []).length);
                            }
                        } catch (e) {}
                    }, 700);
                    console.log("[alive] following the avatar — the world now matches the avatar's mood/cheer/talk");
                }
            } else if (this._fa) { clearInterval(this._fa); this._fa = null; console.log("[alive] stopped following the avatar"); }
            return !!this._fa;
        },
    };

    window.morph = {
        _bare: (name) => String(name || "").replace(/\.(glb|gltf|vrm|fbx|obj)$/i, ""),
        list(name) {
            const k = this._bare(name); const m = assetLoader.cache?.get(k);
            const r = listMorphTargets(m);
            if (r.ok) console.log(`[morph] "${k}": ${r.count} blendshapes on ${r.vertexCount} verts \u2014 ${r.names.join(", ")}`);
            else console.log(`[morph] "${k}": no blendshapes (load it first, or the model ships none)`);
            return r;
        },
        blend(name, map) {
            const k = this._bare(name); const m = assetLoader.cache?.get(k);
            if (!m || !m.morphTargets) return { ok: false, error: "no morph data (try morph.list first)" };
            const base = m.positions || m._rawPositions;
            if (!base) return { ok: false, error: "no base positions on mesh" };
            const w = weightsFromMap(m, map || {});
            const positions = blendMorphPositions(base, m.morphTargets, w);
            return { ok: true, vertexCount: positions.length / 3, weights: Array.from(w), positions };
        },
        // v1394 — APPLY a static expression: blend by weights + re-upload mesh.vbo so the
        // model visibly deforms. morph.set("head", { jawOpen: 1, mouthSmile: 0.4 }).
        set(name, map) {
            const k = this._bare(name); const m = assetLoader.cache?.get(k);
            if (!m || !m.morphTargets) return { ok: false, error: "no morph data (morph.list first)" };
            const w = weightsFromMap(m, map || {});
            const ok = applyMorphToVBO(assetLoader.gl, m, w);
            return { ok, asset: k };
        },
        reset(name) { const m = assetLoader.cache?.get(this._bare(name)); return m ? resetMorphVBO(assetLoader.gl, m) : false; },
        _drivers: new Map(),
        // v1394 — live facial DRIVE: auto-blink (timer) + jaw from a talk level, re-uploaded
        // each frame. morph.drive("head"); morph.talk("head", 0.6); morph.stop("head").
        drive(name, opts = {}) {
            const k = this._bare(name); const m = assetLoader.cache?.get(k);
            if (!m || !m.morphTargets) return { ok: false, error: "no morph data (morph.list first)" };
            this.stop(k);
            const names = m.morphTargetNames || [];
            const blinkIdx = names.map((n, i) => /blink|eyesclosed|eye.*close/i.test(n) ? i : -1).filter(i => i >= 0);
            const jawIdx   = names.map((n, i) => /jawopen|mouthopen|jaw_open|mouth_open/i.test(n) ? i : -1).filter(i => i >= 0);
            const gl = assetLoader.gl, w = new Float32Array(names.length);
            const st = { talk: 0, blinkOn: opts.blink !== false, t0: performance.now(), raf: 0, every: opts.blinkEvery ?? 4200, dur: 150, names, exprW: new Float32Array(names.length) };
            const tick = () => {
                const now = performance.now(); w.fill(0);
                if (st.blinkOn && blinkIdx.length) { const ph = (now - st.t0) % st.every; if (ph < st.dur) { const b = Math.sin((ph / st.dur) * Math.PI); for (const i of blinkIdx) w[i] = b; } }
                if (st.talk > 0 && jawIdx.length) for (const i of jawIdx) w[i] = st.talk;
                const ew = st.exprW; if (ew) for (let i = 0; i < w.length; i++) if (ew[i]) w[i] = Math.min(1, w[i] + ew[i]);   // v1395 — persistent expression bias
                applyMorphToVBO(gl, m, w);
                st.raf = requestAnimationFrame(tick);
            };
            st.raf = requestAnimationFrame(tick); this._drivers.set(k, st);
            console.log(`[morph] driving "${k}" \u2014 blink ${blinkIdx.length} target(s), jaw ${jawIdx.length} target(s). morph.talk("${k}", 0.6) / morph.stop("${k}")`);
            return { ok: true, blink: blinkIdx.length, jaw: jawIdx.length };
        },
        talk(name, level) { const st = this._drivers.get(this._bare(name)); if (st) st.talk = Math.max(0, Math.min(1, +level || 0)); return st ? st.talk : 0; },
        // v1395 — persistent expression bias merged into the drive loop (smile/frown
        // while still blinking + talking). morph.expr("head", { mouthSmile: 0.6 }).
        expr(name, map) { const k = this._bare(name); const st = this._drivers.get(k); if (!st) return false; st.exprW = weightsFromMap(assetLoader.cache?.get(k), map || {}); return true; },
        stop(name) { const k = this._bare(name); const st = this._drivers.get(k); if (st) { cancelAnimationFrame(st.raf); this._drivers.delete(k); this.reset(k); return true; } return false; },
    };


    window.spawnAssetFromLibrary = async (assetId, opts = {}) => {
        if (!window.assetLibrary?.get) return { ok: false, error: "asset library not ready" };
        const lib = await window.assetLibrary.get(assetId);
        if (lib?.error) return { ok: false, error: lib.error };

        // v804 — splat spawn path. Splat assets come as base64-encoded PLY
        // (or similar) data. Decode → Blob → File-like → splatScene.loadFile
        // which handles parsing + adding as a new layer.
        if (lib.meta?.type === "splat") {
            if (!window.splatScene?.loadFile) return { ok: false, error: "splat scene not ready" };
            if (typeof lib.data !== "string") return { ok: false, error: "splat asset missing base64 data" };
            try {
                const bin = atob(lib.data);
                const bytes = new Uint8Array(bin.length);
                for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
                const ext = lib.meta.dataExt || "ply";
                const fileName = `${lib.meta.name}.${ext}`;
                const file = new File([bytes], fileName);
                // Layer ID picks up the asset name so re-spawning the SAME asset
                // re-uses the same layer instead of stacking new ones.
                const layerId = opts.layerId || `lib_${lib.meta.id}`;
                window.splatScene.setCurrent?.(layerId);
                const info = await window.splatScene.loadFile(file, layerId);
                // Position next to the camera (similar to voxel spawn placement)
                const cp = Math.cos(camera.pitch), fx = Math.sin(camera.yaw) * cp, fz = -Math.cos(camera.yaw) * cp;
                window.splatScene.setPosition?.(camera.position.x + fx * 12, camera.position.y - 2, camera.position.z + fz * 12);
                // v817 — if this splat has a bound rig, attach it via rigSystem.
                // Auto-binds splats to their nearest bone (weight=1).
                // v818 — if a clip is also bound, hand it to setClip after attach.
                if (lib.meta.rigId && window.rigSystem) {
                    try {
                        const rigResp = await window.assetLibrary.get(lib.meta.rigId);
                        if (!rigResp?.error && rigResp.data?.bones) {
                            const layer = window.splatScene.getLayer?.(layerId);
                            if (layer) {
                                window.rigSystem.attach(layerId, layer, rigResp.data, { autoBind: true });
                                console.log(`[library spawn] rig "${lib.meta.rigId}" attached to splat layer "${layerId}"`);
                                if (lib.meta.clipId) {
                                    try {
                                        const clipResp = await window.assetLibrary.get(lib.meta.clipId);
                                        if (!clipResp?.error && clipResp.data?.duration) {
                                            window.rigSystem.setClip(layerId, clipResp.data);
                                            console.log(`[library spawn] clip "${lib.meta.clipId}" attached (${clipResp.data.duration}s, ${clipResp.data.bones?.length} tracks)`);
                                        }
                                    } catch (e) {
                                        console.warn("[library spawn] clip attach failed:", e?.message);
                                    }
                                }
                            }
                        }
                    } catch (e) {
                        console.warn("[library spawn] rig attach failed:", e?.message);
                    }
                }
                console.log(`[library spawn] splat "${lib.meta.name}" loaded as layer ${layerId} (${info?.count || "?"} splats)`);
                return { ok: true, layerId, name: lib.meta.name, count: info?.count, type: "splat" };
            } catch (e) {
                console.warn("[library spawn] splat load failed:", e?.message);
                return { ok: false, error: e?.message };
            }
        }

        // v805 — mesh spawn path. GLB / GLTF / OBJ → assetLoader registration
        // → entity:spawnMesh. Position next to camera, like voxel/splat.
        if (lib.meta?.type === "mesh") {
            if (!window.assetLoader) return { ok: false, error: "asset loader not ready" };
            if (typeof lib.data !== "string") return { ok: false, error: "mesh asset missing data" };
            try {
                const ext = (lib.meta.dataExt || "glb").toLowerCase();
                // Unique kind name per library asset — cache reuse across spawns
                const kindName = `lib_mesh_${lib.meta.id}`;

                // If not yet cached, register the mesh with assetLoader
                if (!window.assetLoader.cache?.get?.(kindName)) {
                    if (ext === "glb" || ext === "gltf") {
                        // Binary GLB — decode base64 to ArrayBuffer
                        const bin = atob(lib.data);
                        const bytes = new Uint8Array(bin.length);
                        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
                        await window.assetLoader._loadGLBFromBytes(kindName, bytes.buffer, {
                            normalize: opts.normalize || { targetSize: 4, anchor: "floor" },
                        });
                    } else if (ext === "obj") {
                        // Text OBJ — decode base64 to text
                        const objText = atob(lib.data);
                        const mesh = window.assetLoader._loadOBJFromText(kindName, objText, opts.objOpts || {});
                        window.assetLoader.cache.set(kindName, mesh);
                    } else {
                        return { ok: false, error: `mesh extension '${ext}' not yet supported (glb, gltf, obj)` };
                    }
                }

                // Position 12 units forward + 1 below camera
                const cp = Math.cos(camera.pitch), fx = Math.sin(camera.yaw) * cp, fz = -Math.cos(camera.yaw) * cp;
                const px = camera.position.x + fx * 12;
                const py = camera.position.y - 1;
                const pz = camera.position.z + fz * 12;
                const scale = opts.scale ?? 1;
                const result = window.router?.exec?.({
                    type: "entity:spawnMesh",
                    assetId: kindName,
                    kind: kindName,
                    x: px, y: py, z: pz,
                    scaleX: scale, scaleY: scale, scaleZ: scale,
                });
                const id = result?.id;
                if (id == null) return { ok: false, error: "entity:spawnMesh returned no id" };
                try { window._stage?.add?.(id); window._aiCreatures?.push?.(id); } catch {}
                console.log(`[library spawn] mesh "${lib.meta.name}" → entity ${id} (kind ${kindName}, ${ext})`);
                return { ok: true, id, kind: kindName, name: lib.meta.name, type: "mesh" };
            } catch (e) {
                console.warn("[library spawn] mesh load failed:", e?.message);
                return { ok: false, error: e?.message };
            }
        }

        if (lib.meta?.type !== "voxel") return { ok: false, error: `spawn-from-library doesn't yet support ${lib.meta?.type} assets (only voxel + splat + mesh)` };
        const voxels = lib.data?.voxels;
        if (!Array.isArray(voxels) || voxels.length === 0) return { ok: false, error: "asset has no voxel data" };
        // Synthesize a resp matching what ai.generate would return
        const resp = {
            ok: true,
            name: lib.meta.name,
            voxels,
            orientation: lib.meta.orientation || null,
        };
        try {
            const a = await _aiRigAndRegister(resp, opts);
            window._stage?.enter?.({ floor: true });
            const [_sx, _sz] = (window.rig?._spawnXZ?.() ?? [0, 0]);
            const id = window.anim?.spawn?.(_sx, _sz, opts.scale ?? 1.4, a.kind, camera.position.y + 1);
            try { if (id != null) { window._stage?.add?.(id); window.rig?._trackSpawn?.(id); } } catch {}
            window.rig?._placePad?.(_sx, _sz, camera.position.y);
            if (id != null) {
                try { window.anim?.setClip?.(id, "swim"); } catch {}
                const cp = Math.cos(camera.pitch), fx = Math.sin(camera.yaw) * cp, fz = -Math.cos(camera.yaw) * cp;
                let yawOffset = 0;
                try {
                    if (a.orientation) {
                        const { orientationToYawOffset } = await import("../data/assetOrientation.js");
                        yawOffset = orientationToYawOffset(a.orientation);
                    }
                } catch {}
                try { router.exec({ type: "entity:move", id, x: camera.position.x + fx * 15, y: camera.position.y - 3.5, z: camera.position.z + fz * 15, yaw: camera.yaw + Math.PI + yawOffset }); } catch {}
                window._stage?.add?.(id); window._aiCreatures?.push?.(id);
            }
            console.log(`[library spawn] "${a.name}" → entity ${id} (kind ${a.kind})`);
            return { ok: true, id, ...a };
        } catch (e) {
            console.warn("[library spawn] build failed:", e?.message);
            return { ok: false, error: e?.message };
        }
    };
    // v1764 — toast a thumbnail when a library/pipeline asset is spawned
    (function () {
        const _origSpawn = window.spawnAssetFromLibrary;
        if (typeof _origSpawn === "function") {
            window.spawnAssetFromLibrary = async function (assetId, opts = {}) {
                const r = await _origSpawn.call(this, assetId, opts);
                try {
                    if (r && !r.error) {
                        const name = (r && (r.name || r.assetName)) || (opts && opts.name) || assetId || "object";
                        const cp = Math.cos(camera.pitch || 0), fx = Math.sin(camera.yaw || 0) * cp, fz = -Math.cos(camera.yaw || 0) * cp;
                        const world = { x: camera.position.x + fx * 12, y: camera.position.y - 2, z: camera.position.z + fz * 12 };
                        setTimeout(() => { window._swekSpawnToast(name, world, "from library", { radius: 7 }); }, 220);
                    }
                } catch (e) {}
                return r;
            };
        }
    })();
    console.log("[ai] asset pipeline ready — ai.asset('humpback whale') · ai.summon('humpback whale',{y:30,patrolRadius:26}) (run during the aquarium demo) · ai.registerAsset('pagoda')");
    // v1765 - toast a thumbnail when an AI mesh asset is placed on stage
    (function () {
        const _orig = window.ai && window.ai.asset;
        if (window.ai && typeof _orig === "function") {
            window.ai.asset = async function (prompt, o = {}) {
                const r = await _orig.call(this, prompt, o);
                try {
                    if (r && r.ok) {
                        const cp = Math.cos(camera.pitch || 0), fx = Math.sin(camera.yaw || 0) * cp, fz = -Math.cos(camera.yaw || 0) * cp;
                        const world = { x: camera.position.x + fx * 15, y: camera.position.y - 3.5, z: camera.position.z + fz * 15 };
                        setTimeout(() => { window._swekSpawnToast(r.name || prompt || "asset", world, "AI mesh", { radius: 7 }); }, 240);
                    }
                } catch (e) {}
                return r;
            };
        }
    })();
}

// v449 — RIG LAB panel: one home for the rigging showcase AND the AI
// creature generator. Does both — built-in rigs (fish/eel/hexapod/demo)
// and Gemini-generated voxel creatures, all displayed on the clean stage.
(() => {
    try {
        const panel = document.createElement("div");
        Object.assign(panel.style, {
            position: "fixed", left: "12px", top: "96px", width: "232px", zIndex: "8800",
            background: "rgba(10,14,26,0.94)", border: "1px solid rgba(120,170,255,0.45)",
            borderRadius: "10px", padding: "12px", display: "none",
            font: "12px system-ui, sans-serif", color: "#dfe8ff", boxShadow: "0 6px 22px rgba(0,0,0,0.5)",
        });
        const h = document.createElement("div");
        h.textContent = "🧬 RIG LAB";
        Object.assign(h.style, { fontWeight: "700", letterSpacing: "1px", marginBottom: "8px", color: "#bcd4ff" });
        panel.appendChild(h);

        const row = (els) => { const d = document.createElement("div"); Object.assign(d.style, { display: "flex", gap: "5px", marginBottom: "6px" }); els.forEach(e => d.appendChild(e)); return d; };
        const mkBtn = (label, fn) => {
            const b = document.createElement("button");
            b.textContent = label;
            Object.assign(b.style, { flex: "1", padding: "5px 4px", cursor: "pointer", borderRadius: "5px", border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.08)", color: "#eaf0ff", fontSize: "11px" });
            b.addEventListener("click", (e) => { e.preventDefault(); try { fn(); } catch (err) { setStatus("err: " + err.message); } });
            return b;
        };
        const sub = document.createElement("div");
        sub.textContent = "Built-in rigs";
        Object.assign(sub.style, { fontSize: "10px", opacity: "0.6", margin: "2px 0 4px" });
        panel.appendChild(sub);
        panel.appendChild(row([mkBtn("🎬 Demo", () => window.rig?.demo?.()), mkBtn("🐟 Fish", () => window.rig?.fish?.()), mkBtn("🐍 Eel", () => window.rig?.eel?.())]));
        panel.appendChild(row([mkBtn("🕷 Hexapod", () => window.rig?.hexapod?.()), mkBtn("✋ Stop", () => { window.rig?.stop?.(); setStatus("rigs stopped"); })]));
        // v679 — Draw Terrain exits the stage. Clear All wipes everything via
        // the unified _allSpawns registry (fixes the v678 "Clear All did nothing"
        // bug — that registry didn't exist).
        panel.appendChild(row([mkBtn("🌍 Draw Terrain", () => { window.rig?.drawTerrain?.(); setStatus("stage exited — world drawn"); }), mkBtn("🧹 Clear All", () => { window.rig?.clearAll?.(); setStatus("cleared all rigs"); })]));
        // Multi-leg row. v679 — buttons pass no args so each method uses its
        // typed default for legPairs (was passing `{walk:false}` as 1st arg
        // which became `legPairs={object}` → NaN, breaking the mesh).
        panel.appendChild(row([mkBtn("🐛 Centipede", () => window.rig?.centipede?.()), mkBtn("🪱 Millipede", () => window.rig?.millipede?.()), mkBtn("🕸 Spider", () => window.rig?.spider?.()), mkBtn("🐕 Quadruped", () => window.rig?.quadruped?.())]));

        const div = document.createElement("div");
        Object.assign(div.style, { borderTop: "1px solid rgba(255,255,255,0.12)", margin: "8px 0" });
        panel.appendChild(div);

        const sub2 = document.createElement("div");
        sub2.textContent = "AI voxel creature (Gemini)";
        Object.assign(sub2.style, { fontSize: "10px", opacity: "0.6", marginBottom: "2px" });

        // v4081 — Keith: "the AI Voxel creature (Gemini) needs to have a '(Gemini needs Key)' and the link to
        // the Gemini API key setup in the SETTINGS control panel." doGenerate() already surfaces "no_api_key"
        // AFTER a failed attempt (`r?.error === "no_api_key"`); this shows the SAME fact up front, before the
        // user types a prompt and gets a Gemini round-trip's worth of latency just to learn the key is missing.
        const keyNote = document.createElement("div");
        Object.assign(keyNote.style, { fontSize: "10px", marginBottom: "4px", display: "none" });
        const keyLink = document.createElement("a");
        keyLink.href = "#"; keyLink.textContent = "set it in Settings ▸";
        Object.assign(keyLink.style, { color: "#9bd6ff", textDecoration: "none", marginLeft: "4px", cursor: "pointer" });
        // "discord" is the Connectors category — geminiKey (window.ai.setKey/keyStatus's own control) lives
        // there alongside the other provider keys, not under the "ai" (LLM / AI Models) category one might
        // expect; open() only resolves at category granularity, so this is the closest real deep link.
        keyLink.addEventListener("click", (e) => { e.preventDefault(); try { (window.openSettings || window.openSettingsHub)?.("discord"); } catch {} });
        keyNote.append(document.createTextNode("⚠️ Gemini needs Key"), keyLink);
        async function refreshKeyNote() {
            try {
                const s = await window.ai?.keyStatus?.();
                const has = !!(s && s.gemini && s.gemini.set);
                keyNote.style.display = has ? "none" : "block";
                keyNote.style.color = has ? "" : "#e0a05a";
            } catch { keyNote.style.display = "none"; }   // bridge unreachable — don't claim a key is missing when the real answer is "unknown"
        }
        refreshKeyNote();
        panel.appendChild(sub2);
        panel.appendChild(keyNote);

        const input = document.createElement("input");
        input.type = "text"; input.placeholder = "e.g. armored eel kaiju";
        Object.assign(input.style, { width: "100%", boxSizing: "border-box", padding: "6px 8px", marginBottom: "6px", borderRadius: "5px", border: "1px solid rgba(255,255,255,0.25)", background: "rgba(0,0,0,0.4)", color: "#fff", fontSize: "12px" });
        panel.appendChild(input);

        const gen = mkBtn("🧬 Generate Creature", () => doGenerate());
        Object.assign(gen.style, { background: "linear-gradient(90deg,#3a5bd0,#7a3ad0)", border: "none", fontWeight: "700", padding: "7px" });
        const clr = mkBtn("Clear stage", () => {
            // v678 — comprehensive clear: stops swimmers, despawns all rig
            // entities, exits stage. Previously only despawned _stage ids
            // + cleared the AI creatures list, which is why it appeared to
            // "do nothing" — your spawned creatures stayed alive in the
            // swimmer system.
            try { window.rig?.clearAll?.(); setStatus("cleared everything"); }
            catch (e) { console.warn("[clearStage] failed:", e?.message); }
        });
        panel.appendChild(row([gen]));
        panel.appendChild(row([clr]));

        const statusEl = document.createElement("div");
        Object.assign(statusEl.style, { fontSize: "10px", opacity: "0.8", minHeight: "14px", marginTop: "2px", color: "#9fb6e8" });
        panel.appendChild(statusEl);
        function setStatus(t) { statusEl.textContent = t; }

        async function doGenerate() {
            const prompt = input.value.trim();
            if (!prompt) { setStatus("type a description first"); return; }
            gen.disabled = true; setStatus("🛰 asking Gemini…");
            const r = await window.creature(prompt);
            gen.disabled = false;
            setStatus(r?.ok ? `✓ "${r.name}" — ${r.voxels} voxels` : `✗ ${r?.error || "failed"}${r?.error === "no_api_key" ? " (set key: aiCommentary.setKey)" : ""}`);
        }
        input.addEventListener("keydown", (e) => { if (e.key === "Enter") doGenerate(); });

        document.body.appendChild(panel);
        // v672 — RIG LAB position bumped up ~2 inches (was top: 350)
        // per user request so it sits higher on the right edge.
        const tab = createMiniTab({ edge: "right", label: "RIG LAB", color: "burgundy", onClick: () => {
            const opening = panel.style.display === "none";
            panel.style.display = opening ? "block" : "none";
            if (opening) refreshKeyNote();   // v4081 — the key may have been set in Settings since the last look
        } });
        try {
            tab.style.top = "158px";
            tab.style.bottom = "auto";
            tab.style.right = "0";
        } catch {}
        try {
            panel.style.left = "auto";
            panel.style.right = "60px";
            panel.style.top = "158px";
        } catch {}
        window._rigLabTab = tab;
        void tab;
        console.log("[RIG LAB] panel ready — right-edge 'RIG LAB' tab (burgundy, ~top 158): built-in rigs (centipede / millipede / spider / quadruped / hexapod) + Gemini voxel creatures.");
    } catch (e) { console.warn("[RIG LAB] panel setup failed:", e.message); }
})();
}
