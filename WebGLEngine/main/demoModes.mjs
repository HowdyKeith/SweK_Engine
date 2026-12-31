// WebGLEngine/main/demoModes.mjs -- 2026-12-30 -- OUT OF main.js: the list of demos in the engine page's own menu.
//
// Moved as it stood, word for word, its comments with it; only the path of an import() is one folder longer. main.js calls each function in the very place where its lines were, once, as it
// starts, and hands over by name what they lean on. What main.js changes later, or has not made yet, stands behind "main", which reads and sets the variable itself.
// Gate: tools/ship/mainParts-selfcheck.mjs. To read main.js as the one text it was: mainText() in tools/ship/mainText.mjs.

export const demoModes = ({ ambientNPCs, aquariumDemo, assetLoader, asteroidsDemo, boidsDemo, buildControllerLabWorld, buildSplatWalkWorld, camera, canvas, captureLevel, carryOnPlatform, CentipedeArcade, centipedeManager, cloudToParsedSplats, CONTROLLER_LAB_SPAWN, controllerLabVoxelColumns, cruiseDemo, dungeonDemo, FERRY, ferryTransformAt, FlowDemo, gl, lifeDemo, lorenzDemo, lunarDemo, main, mazeDemo, missileCommandDemo, MolDemo, MtoDemo, NrcDemo, ogreScenario, onDeck, openSeaDemo, OvmDemo, P3dDemo, persistence, PLATFORM_CARRY_RESPAWN_Y, PLATFORM_CARRY_SPAWN, platformCarryVoxelColumns, platformWorldAt, renderer, router, ShowcaseDemo, slabCloud, SnakeDemo, SPLAT_WALK_SPAWN, SPLAT_WALL_LOOK, splatScene, toaster, TronDemo, TURNTABLE, turntableTransformAt, VOXEL, voxelFly, voxelPlants, voxelizeSplats, weatherSystem, WndDemo, world }) => [
    {
        id: "kaiju",
        label: "KAIJU + TERRAIN",
        padControls: [
            { id: "sky", label: "Sky", icon: "\ud83c\udf29\ufe0f" },
            { id: "space", label: "Space", icon: "\ud83d\ude80" },
            { id: "hell", label: "Hell", icon: "\ud83d\udd25" },
            { id: "tech", label: "Tech", icon: "\u2699\ufe0f" },
        ],
        padAction(id) { try { if (["sky", "space", "hell", "tech", "ice"].includes(id) && window.summon) window.summon(id); } catch (e) {} },
        setPos: 1,          // curated viewing order (sort key; gaps allowed)
        minimap: true,   // v460 — uses the radar/minimap
        terrain: true,   // v452 keep terrain
        hint: "voxel engine default",
        // v337 — kaiju demo IS the background activity. AI/civ/spawn
        // stay on regardless of isolation default.
        isolation: "active",
        kaijuSim: true,   // v444 — selecting this demo turns the kaiju sim ON
        controls: [
            "WASD — move camera horizontally",
            "Space / C — rise / drop",
            "Mouse — look around (click canvas first)",
            "Shift — boost",
            "` (backtick) — debug console",
            "? — this help overlay",
        ],
        // Round 43h - force terrain reset on every demo start, not just
        // OGRE. Belt+suspenders alongside demoManager.cycle/setById; this
        // ensures the reset fires regardless of how the demo got picked.
        start() {
            world.regenerate();
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
            // v466 — the 5-second opening delay lives HERE, in the kaiju demo
            // only (it used to wrongly run at engine boot). Let the terrain
            // finish drawing first, THEN bring the kaiju AI / civ / spawning to
            // life. Configurable via voxelengine.kaijuAutoDelay ('off' or ms).
            window._kaijuSimEnabled = false;
            clearTimeout(window._kaijuStartTimer);
            let delayMs = 5000;
            try {
                const raw = localStorage.getItem("voxelengine.kaijuAutoDelay");
                if (raw === "off" || raw === "0") delayMs = -1;
                else if (raw != null && !isNaN(+raw)) delayMs = +raw;
            } catch {}
            if (delayMs < 0) { window.kaijuSim?.start?.(); return; }
            console.log(`[kaiju] terrain drawing — AI/civ/spawning starts in ${(delayMs / 1000).toFixed(0)}s`);
            window._kaijuStartTimer = setTimeout(() => {
                if (main.demoManager.current?.id === "kaiju") {
                    window.kaijuSim?.start?.();
                    console.log("[kaiju] world is live");
                }
            }, delayMs);
        },
        stop()  { clearTimeout(window._kaijuStartTimer); /* leave kaiju running */ },
        tick()  { /* kaiju tick is in main loop */ },
    },
    {
        // The land by itself: the hills to the horizon, the place names, the trees if they are switched on. Until this
        // entry they were only to be seen behind some game or tool.
        id: "world",
        label: "WORLD",
        setPos: 0,
        displayOrder: 3,
        terrain: true,
        isolation: "quiet",       // no kaiju, no cities
        view: { ground: 16, pitch: -0.12 },
        onFoot: true,
        hint: "just the land: fly or walk around",
        padControls: [ { id: "walk", label: "Walk / fly" }, { id: "trees", label: "Trees" } ],
        padAction(id) {
            if (id === "walk") camera.toggleMode();
            else if (id === "trees") window.landTrees.set(!window.landTrees.isOn());
        },
        controls: [
            "WASD \u2014 move \u00b7 mouse \u2014 look around (click the picture first)",
            "Space / Shift \u2014 up / down while flying",
            "F \u2014 walk on the ground, and F again to fly",
            "Trees and distant hills: Settings \u2192 World",
        ],
        start() { camera.setWorld(world); },
        stop() { if (camera.mode === "fp") camera.setMode("observer"); },
        tick() {},
    },
    {
        id: "real_terrain",
        padControls: [
            { id: "houses", label: "Houses" },
            { id: "people", label: "People" },
            { id: "trees", label: "Trees" },
            { id: "defenders", label: "Defenders" },
        ],
        padAction(id) { try { if (id === "houses") window.cityHouses && window.cityHouses(); else if (id === "people") window.cityPeople && window.cityPeople(); else if (id === "trees") window.scatterTrees && window.scatterTrees(); else if (id === "defenders") window.spawnDefenders && window.spawnDefenders(); } catch (e) {} },
        label: "REAL TERRAIN",
        setPos: 2,
        minimap: true,   // uses the radar/minimap
        terrain: true,   // shows the Terrain Settings tab
        hint: "your neighborhood as voxels",
        isolation: "active",
        controls: [
            "Loads real elevation + streets for your location (asks once)",
            "Terrain Settings tab (bottom): raised-roads / 3D-buildings toggles",
            "Terrain Settings: 'Spawn kaiju on the house' button",
            "Restore procedural terrain from the same tab",
            "WASD / Space / C / Mouse — fly around",
            'After the terrain loads: window.cityHouses() drops houses \u2014 import <a href="https://kaylousberg.itch.io/kaykit-city-builder-bits" target="_blank" rel="noopener" onclick="event.stopPropagation()" style="color:#9cf">KayKit City Builder Bits</a> first',
        ],
        start() {
            world.regenerate();
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
            // Auto-load: a shared/preview location if present, else geolocation.
            try { window.realTerrain?.autoStart?.(); } catch {}
        },
        stop()  { try { world._heightOverride = null; } catch {} },   // don't leak the override into other demos
        tick()  {},
    },
    {
        id: "ogre",
        padControls: [
            { id: "defenders", label: "Defenders" },
            { id: "trees", label: "Trees" },
        ],
        padAction(id) { try { if (id === "defenders") window.spawnDefenders && window.spawnDefenders(); else if (id === "trees") window.scatterTrees && window.scatterTrees(); } catch (e) {} },
        label: "OGRE SCENARIO",
        minimap: true,   // v460 — uses the radar/minimap
        terrain: true,   // v452 keep terrain
        hint: "siege defense — try menus",
        // v337 — OGRE has its own wave/kaiju system; background activity
        // is part of the demo
        isolation: "active",
        controls: [
            "Buy panel (right) — select turret type, click slot to place",
            "F — enter / exit POV cycling",
            "N / B — next / previous POV target",
            "V — toggle freelook in POV",
            "C — toggle player-control in POV",
            "Click canvas while POV-controlling — fire",
            "Console: ogre.sub() / ogre.carrier() / ogre.moon() / ogre.mars()",
        ],
        // OGRE has its own regenerate inside ogreScenario.start()
        start() { ogreScenario.start(); },
        stop()  { ogreScenario.stop(); },
        tick()  { /* ogre tick already in main loop */ },
    },
    {
        // Position 4 in the curated demo order (kaiju=1, real_terrain=2, ogre=3).
        // Renders architecture.svg as a full-screen reference overlay. Clicks pass
        // through (pointer-events:none) so cycling to the next demo is never blocked.
        id: "architecture",
        label: "ARCHITECTURE \u2014 system diagram",
        setPos: 4,
        hint: "Full-screen view of the whole multi-runtime system: VBA simulation \u2192 WebGL engine \u2192 Node bridge \u2192 PowerShell/Python listener \u2192 Home Assistant, plus external services. Static reference view; clicks pass through so you can still cycle demos.",
        // v1127 — flip card. Front = architecture.svg. Rotate it (the ⟲ button) and
        // the back reveals the LIVE engine render behind (the back face is transparent),
        // or tap "Gemini voxel" to grab a generated voxel object onto the back. Rotate
        // back to the diagram. Container stays pointer-events:none so demo cycling works;
        // only the two buttons capture clicks.
        start() {
            try {
                let o = document.getElementById("archDemoOverlay");
                if (!o) {
                    o = document.createElement("div");
                    o.id = "archDemoOverlay";
                    o.style.cssText = "position:fixed;inset:0;z-index:8000;pointer-events:none;display:flex;align-items:center;justify-content:center;perspective:1600px;padding:2.4vmin;";

                    const card = document.createElement("div");
                    card.id = "archFlipCard";
                    card.style.cssText = "position:relative;width:96%;height:96%;transform-style:preserve-3d;transition:transform .85s cubic-bezier(.4,.1,.2,1);transform:rotateY(0deg);";

                    const front = document.createElement("div");
                    front.style.cssText = "position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;align-items:center;justify-content:center;background:rgba(3,6,12,0.92);border-radius:10px;";
                    const img = document.createElement("img");
                    img.src = "architecture.svg";
                    img.alt = "SweK Engine architecture";
                    img.style.cssText = "max-width:97%;max-height:97%;object-fit:contain;border:1px solid #1b2c46;border-radius:10px;box-shadow:0 18px 60px rgba(0,0,0,.6);";
                    front.appendChild(img);

                    const back = document.createElement("div");
                    back.style.cssText = "position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateY(180deg);display:flex;align-items:center;justify-content:center;background:transparent;border-radius:10px;";
                    const cap = document.createElement("div");
                    cap.id = "archBackCap";
                    cap.style.cssText = "position:absolute;top:10px;left:50%;transform:translateX(-50%);font:12px ui-monospace,monospace;color:#8fb4e0;background:rgba(3,6,12,.55);padding:4px 12px;border-radius:20px;pointer-events:none;";
                    cap.textContent = "live engine render \u2014 the diagram\u2019s flip side";
                    const gimg = document.createElement("img");
                    gimg.id = "archGeminiImg";
                    gimg.style.cssText = "display:none;max-width:70%;max-height:80%;object-fit:contain;border:1px solid #2a3f63;border-radius:12px;box-shadow:0 18px 60px rgba(0,0,0,.7);background:rgba(3,6,12,.4);";
                    back.append(cap, gimg);

                    card.append(front, back);
                    o.appendChild(card);

                    // flip button (captures clicks; rest of overlay passes through)
                    const flipBtn = document.createElement("button");
                    flipBtn.textContent = "\u27F2 rotate";
                    flipBtn.style.cssText = "position:fixed;right:18px;bottom:18px;z-index:8001;pointer-events:auto;padding:8px 16px;background:rgba(20,30,46,.92);color:#cfe;border:1px solid #3a5070;border-radius:8px;cursor:pointer;font:12px ui-monospace,monospace;box-shadow:0 6px 20px rgba(0,0,0,.5);";
                    const gemBtn = document.createElement("button");
                    gemBtn.textContent = "\u2728 Gemini voxel";
                    gemBtn.style.cssText = "position:fixed;right:120px;bottom:18px;z-index:8001;pointer-events:auto;padding:8px 16px;background:rgba(30,20,46,.92);color:#e6cfff;border:1px solid #5a3f7a;border-radius:8px;cursor:pointer;font:12px ui-monospace,monospace;box-shadow:0 6px 20px rgba(0,0,0,.5);";
                    o._flipped = false;
                    flipBtn.addEventListener("click", () => { o._flipped = !o._flipped; card.style.transform = o._flipped ? "rotateY(180deg)" : "rotateY(0deg)"; });
                    gemBtn.addEventListener("click", async () => {
                        if (!o._flipped) { o._flipped = true; card.style.transform = "rotateY(180deg)"; }
                        cap.textContent = "grabbing a voxel object from Gemini\u2026"; gemBtn.disabled = true;
                        try {
                            const r = await fetch("/ai/image", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: "a single charming voxel-art object, isometric, crisp cubes, vivid palette, centered on a plain dark background, game asset render" }) }).then(x => x.json());
                            if (r && r.ok && r.image) { gimg.src = "data:" + (r.mime || "image/png") + ";base64," + r.image; gimg.style.display = "block"; cap.textContent = r.caption ? ("Gemini voxel \u2014 " + r.caption.slice(0, 60)) : "Gemini-grabbed voxel object"; }
                            else { cap.textContent = "\u2717 " + ((r && r.error) || "image grab failed (set a Gemini key)"); }
                        } catch (e) { cap.textContent = "\u2717 " + e.message; }
                        gemBtn.disabled = false;
                    });
                    o.appendChild(flipBtn); o.appendChild(gemBtn);
                    document.body.appendChild(o);
                }
                o.style.display = "flex";
            } catch (e) {}
        },
        stop() { try { const o = document.getElementById("archDemoOverlay"); if (o) { o.style.display = "none"; const c = document.getElementById("archFlipCard"); if (c) c.style.transform = "rotateY(0deg)"; o._flipped = false; } } catch (e) {} },
        tick() {},
    },
    {
        id: "boids",
        padControls: [
            { id: "scatter", label: "Scatter" },
            { id: "gather", label: "Gather" },
            { id: "more", label: "More" },
            { id: "reset", label: "Reset" },
        ],
        padAction(id) { try { if (id === "scatter") boidsDemo.scatter(); else if (id === "gather") boidsDemo.gather(); else if (id === "more") boidsDemo.addBoids(20); else if (id === "reset") boidsDemo.reset(); } catch (e) {} },
        label: "BOIDS FLOCKING",
        hint: "Reynolds rules: alignment/cohesion/separation",
        controls: [
            "WASD + mouse — fly around to observe the flock",
            "(no game input — pure simulation)",
            "Flock cruises 25-55u above origin. Try (0, 40, 0).",
        ],
        start() {
            world.regenerate();
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
            boidsDemo.start();
        },
        stop()  { boidsDemo.stop(); },
        tick(dt) { boidsDemo.tick(dt); },
    },
    {
        id: "maze",
        terrain: true,            // it is built from blocks, and without this they are hidden
        isolation: "quiet",
        padControls: [ { id: "new", label: "New Maze" } ],
        padAction(id) { try { if (id === "new") mazeDemo.regen(); } catch (e) {} },
        label: "MAZE \u2014 mouse & cheese",
        hint: "a mouse auto-solves a small maze to the cheese \u00b7 V toggles top-down / over-shoulder",
        controls: [
            "Auto-solving \u2014 just watch the mouse run the maze.",
            "V (or the on-screen button) \u2014 switch top-down chase / over-the-shoulder.",
            "A fresh maze spawns each time the cheese is reached.",
        ],
        start() {
            world.regenerate();
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
            mazeDemo.start();
        },
        stop()  { mazeDemo.stop(); },
        tick(dt) { mazeDemo.tick(dt); },
    },
    {
        id: "dungeon",
        terrain: true,            // it is built from blocks, and without this they are hidden
        isolation: "quiet",
        label: "DUNGEON \u2014 explorer & treasure",
        padControls: [
            { id: "walk", label: "Enter", icon: "\ud83d\udeb6" },
            { id: "attack", label: "Attack", icon: "\u2694\ufe0f" },
            { id: "throw", label: "Throw", icon: "\ud83e\ude93" },
            { id: "swap", label: "Swap", icon: "\ud83d\udd01" },
            { id: "arrow", label: "Arrow", icon: "\ud83c\udff9" },
            { id: "grenade", label: "Grenade", icon: "\ud83d\udca3" },
            { id: "block", label: "Block", icon: "\ud83d\udee1\ufe0f" },
            { id: "auto", label: "Auto", icon: "\ud83e\udd16" },
            { id: "exit", label: "Exit", icon: "\ud83d\udeaa" },
        ],
        padAction(id) { try { if (id === "walk") { window.dungeon && window.dungeon.walk(); } else if (id === "attack") { window.dungeon && window.dungeon.attack ? window.dungeon.attack() : (window.fpsShooter && window.fpsShooter.fire && window.fpsShooter.fire()); } else if (id === "throw") { window.dungeon && window.dungeon.throw && window.dungeon.throw(); } else if (id === "swap") { window.dungeon && window.dungeon.swap && window.dungeon.swap(); } else if (id === "arrow") { window.dungeon && window.dungeon.arrow && window.dungeon.arrow(); } else if (id === "grenade") { window.dungeon && window.dungeon.grenade && window.dungeon.grenade(); } else if (id === "block") { window.dungeon && window.dungeon.block && window.dungeon.block(); } else if (id === "auto") { window.dungeon && window.dungeon.auto && window.dungeon.auto(); } else if (id === "exit") { window.fps && window.fps.stop && window.fps.stop(); window.dungeon && window.dungeon.stop && window.dungeon.stop(); } } catch (e) {} },
        hint: "rooms + corridors carved from stone; a torch-lit explorer auto-walks to the treasure \u00b7 V toggles top-down / over-shoulder",
        controls: [
            "Auto-exploring \u2014 watch the explorer find the treasure.",
            "V (or the on-screen button) \u2014 switch top-down chase / over-the-shoulder.",
            "A fresh dungeon spawns each time the treasure is reached.",
            '\ud83d\udce6 Get a free CC0 kit: <a href="https://kaylousberg.itch.io/kaykit-dungeon-remastered" target="_blank" rel="noopener" onclick="event.stopPropagation()" style="color:#9cf">KayKit Dungeon Remastered</a> \u00b7 <a href="https://kenney.nl/assets/modular-dungeon-kit" target="_blank" rel="noopener" onclick="event.stopPropagation()" style="color:#9cf">Kenney Modular Dungeon</a> (pre-made sections) \u2014 unzip the .glb files into GPU_Assets, then rebuild.',
        ],
        start() {
            world.regenerate();
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
            dungeonDemo.start();
        },
        stop()  { dungeonDemo.stop(); },
        tick(dt) { dungeonDemo.tick(dt); },
    },
    {
        id: "dungeonwalk",
        terrain: true,            // it is built from blocks, and without this they are hidden
        isolation: "quiet",
        label: "DUNGEON \u2014 walk it yourself (first-person)",
        padControls: [
            { id: "walk", label: "Enter", icon: "\ud83d\udeb6" },
            { id: "attack", label: "Attack", icon: "\u2694\ufe0f" },
            { id: "throw", label: "Throw", icon: "\ud83e\ude93" },
            { id: "swap", label: "Swap", icon: "\ud83d\udd01" },
            { id: "arrow", label: "Arrow", icon: "\ud83c\udff9" },
            { id: "grenade", label: "Grenade", icon: "\ud83d\udca3" },
            { id: "block", label: "Block", icon: "\ud83d\udee1\ufe0f" },
            { id: "auto", label: "Auto", icon: "\ud83e\udd16" },
            { id: "exit", label: "Exit", icon: "\ud83d\udeaa" },
        ],
        padAction(id) { try { if (id === "walk") { window.dungeon && window.dungeon.walk(); } else if (id === "attack") { window.dungeon && window.dungeon.attack ? window.dungeon.attack() : (window.fpsShooter && window.fpsShooter.fire && window.fpsShooter.fire()); } else if (id === "throw") { window.dungeon && window.dungeon.throw && window.dungeon.throw(); } else if (id === "swap") { window.dungeon && window.dungeon.swap && window.dungeon.swap(); } else if (id === "arrow") { window.dungeon && window.dungeon.arrow && window.dungeon.arrow(); } else if (id === "grenade") { window.dungeon && window.dungeon.grenade && window.dungeon.grenade(); } else if (id === "block") { window.dungeon && window.dungeon.block && window.dungeon.block(); } else if (id === "auto") { window.dungeon && window.dungeon.auto && window.dungeon.auto(); } else if (id === "exit") { window.fps && window.fps.stop && window.fps.stop(); window.dungeon && window.dungeon.stop && window.dungeon.stop(); } } catch (e) {} },
        hint: "the same procedural dungeon, but YOU walk the corridors in first-person with voxel collision; monsters lurk in the rooms",
        autoplay: false,   // v1396 — needs your input; don't auto-cycle into FPS during the reel
        controls: [
            "WASD + mouse \u2014 walk the corridors; the stone walls block you.",
            "Grab the gold; reach the treasure to DESCEND; monsters HUNT you (chase + attack), HP 100.",
            "fps.stop() (or Esc) to exit first-person.",
            '\ud83d\udce6 Get a free CC0 kit: <a href="https://kaylousberg.itch.io/kaykit-dungeon-remastered" target="_blank" rel="noopener" onclick="event.stopPropagation()" style="color:#9cf">KayKit Dungeon Remastered</a> \u00b7 <a href="https://kenney.nl/assets/modular-dungeon-kit" target="_blank" rel="noopener" onclick="event.stopPropagation()" style="color:#9cf">Kenney Modular Dungeon</a> (pre-made sections) \u2014 unzip the .glb files into GPU_Assets, then rebuild.',
        ],
        start() {
            world.regenerate();
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
            dungeonDemo.walk();
        },
        stop()  { try { window.fps?.stop?.(); } catch {} dungeonDemo.stop(); },
        tick(dt) { dungeonDemo.tick(dt); },
    },
    {
        id: "wildlife",
        terrain: true,            // the critters wander the land, so the land is on show
        isolation: "quiet",
        view: { ground: 14, z: 40, pitch: -0.3 },
        label: "WILDLIFE \u2014 ambient critters",
        hint: "downloaded terrainNPC models wander the biome terrain \u00b7 populate the terrainNPC role in asset ingest",
        controls: [
            "Critters roam the landscape on their own.",
            "Populated from your terrainNPC asset role (Creatures / Characters).",
            "Empty role -> sheep, foxes and wolves made of blocks; drop models, scan & sort, then replay.",
        ],
        start() {
            world.regenerate();
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
            ambientNPCs.start(12);
        },
        stop()  { ambientNPCs.stop(); },
        tick(dt) { ambientNPCs.tick(dt); },
    },
    {
        id: "living_fly",
        terrain: true,            // it lives on the land
        isolation: "quiet",
        view: { ground: 12, z: 30, pitch: -0.25 },
        padControls: [ { id: "along", label: "Come along" }, { id: "back", label: "Stay here" } ],
        padAction(id) { try { voxelFly.it?.on && voxelFly.it.come(id === "along"); } catch (e) {} },
        label: "A FLY LIVES HERE \u2014 eyes, wings and a jump",
        hint: "flies with a fly's reflex and 750 lenses an eye sit on walls, meet at food, sleep at night and watch you",
        controls: [
            "WASD + mouse \u2014 fly around; run at it and it is off, from any side",
            "The panel shows what one of them sees; \u201cNext fly\u201d goes to another, \u201cCome along\u201d takes you with it",
            "Put food down and they gather. At night they sleep",
            "The fly's eyes can go to a Roku or Chromecast from the panel",
            "In a headset: ride behind it, or look out through its eyes",
        ],
        start() { ambientNPCs.start(6); if (weatherSystem.timeOfDay < 0.2 || weatherSystem.timeOfDay > 0.7) window.dayNight.setTime(0.3); /* they sleep at night: it begins by day */ voxelFly.start(4); },
        stop()  { voxelFly.stop(); ambientNPCs.stop(); },
        tick(dt) { ambientNPCs.tick(dt); },
    },
    {
        id: "alien_plants",
        terrain: true,            // they stand on the land
        isolation: "quiet",
        view: { ground: 9, z: 30, pitch: -0.2 },
        label: "ALIEN PLANTS GROW HERE \u2014 every one from a seed",
        hint: "spires, bells and glowing trees stand on the land and sway; the same ones are there when you come back",
        controls: [
            "WASD + mouse \u2014 fly among them: more come up wherever you go",
            "At night they glow: window.dayNight.setTime(0.9), and (0.35) for morning",
            "window.voxelPlants.start() has them in any world, .stop() takes them away",
        ],
        start() { if (weatherSystem.timeOfDay < 0.3 || weatherSystem.timeOfDay > 0.65) window.dayNight.setTime(0.4); ambientNPCs.start(6); voxelPlants.start(); },
        stop()  { voxelPlants.stop(); ambientNPCs.stop(); },
        tick(dt) { ambientNPCs.tick(dt); },
    },
    {
        id: "aquarium",
        padControls: [ { id: "swim", label: "Dive in" } ],
        padAction(id) { try { if (id === "swim" && window.aquarium && window.aquarium.swim) window.aquarium.swim(); } catch (e) {} },
        label: "AQUARIUM \u2014 sea floor & swimmers",
        hint: "glass tank over a marching-cubes-smoothed sea floor that builds tile by tile \u00b7 seaCreature models swim (marauder \u2192 crab) \u00b7 window.aquarium.buildSpeed(ms)",
        controls: [
            "Watch the smoothed sea floor form one tile at a time.",
            "window.aquarium.buildSpeed(ms) \u2014 raise (e.g. 400) to slow the floor build.",
            "Populated from the seaCreature asset role; assign the marauder to seaCreature for a tank crab.",
        ],
        start() {
            world.regenerate();
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
            aquariumDemo.start();
        },
        stop()  { aquariumDemo.stop(); },
        tick(dt) { aquariumDemo.tick(dt); },
    },
    {
        id: "opensea",
        padControls: [ { id: "swim", label: "Dive in" } ],
        padAction(id) { try { if (id === "swim" && window.openSea && window.openSea.swim) window.openSea.swim(); } catch (e) {} },
        label: "OPEN SEA \u2014 reef without walls",
        hint: "the AquaticLife layer over open deep water (no tank) \u2014 kelp, coral, rays, turtles, octopus, jellyfish, shrimp + sea-monkey schools, sharks, and library sea models",
        controls: [
            "A large submerged reef \u2014 the same life layer the aquarium uses, no glass.",
            "Sea-monkey + shrimp colonies school; sharks patrol.",
            "Populated from the seaCreature role + the bespoke sea kinds.",
        ],
        start() {
            world.regenerate();
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
            openSeaDemo.start();
        },
        stop()  { openSeaDemo.stop(); },
        tick(dt) { openSeaDemo.tick(dt); },
    },
    {
        id: "life",
        padControls: [
            { id: "step", label: "Step" },
            { id: "random", label: "Randomize" },
            { id: "clear", label: "Clear" },
            { id: "pause", label: "Pause / Run" },
        ],
        padAction(id) { try { if (id === "step") lifeDemo.stepOnce(); else if (id === "random") lifeDemo.reseed(); else if (id === "clear") lifeDemo.clearGrid(); else if (id === "pause") lifeDemo.togglePause(); } catch (e) {} },
        label: "CONWAY'S LIFE 3D",
        hint: "cellular automaton on voxel slab",
        terrain: true,            // the cells are blocks, and without this they are hidden
        isolation: "quiet",
        view: { y: 74, z: 46, pitch: -0.8 },
        controls: [
            "WASD + mouse — fly around to observe generations",
            "Grid is 64×64 at Y=30 above origin",
            "Live cells: cyan MEMORY voxels  /  Dead: AIR",
            "Updates every 0.33s (3 Hz)",
        ],
        start() {
            // The slab: an empty room with its floor right under the cells. The hills in this spot are up to 42 high, and
            // over them the board lay buried.
            world.flatten({ floorY: lifeDemo.baseY - 1 });
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
            lifeDemo.start();
        },
        stop()  { lifeDemo.stop(); },
        tick(dt) { lifeDemo.tick(dt); },
    },
    {
        id: "lander",
        label: "LUNAR LANDER",
        padControls: [
            { id: "props", label: "Props", icon: "\ud83d\udce6" },
            { id: "walk", label: "Walk", icon: "\ud83d\udeb6" },
        ],
        padAction(id) { try { if (id === "props") { window.spaceProps && window.spaceProps(); } else if (id === "walk") { window.fps && window.fps.start && window.fps.start({ spawnBots: false }); } } catch (e) {} },
        terrain: true,   // v452 keep terrain
        hint: "W=thrust  A/D=lateral  R=reset",
        controls: [
            "W — main thrust (downward)",
            "A / D — lateral thrust left/right",
            "R — reset position",
            "Safe land: |vy| < 2.0  |horizontal| < 1.5",
            "Fuel limited — manage your burns",
            "HUD shows alt, vy, vh, fuel, status",
            'Space base props ring the pad \u2014 import the kit: <a href="https://kaylousberg.itch.io/kaykit-space-base-bits" target="_blank" rel="noopener" onclick="event.stopPropagation()" style="color:#9cf">KayKit Space Base Bits</a>, then window.spaceProps()',
        ],
        // Lander has its own regenerate inside lunarDemo.start()
        start() { lunarDemo.start(); try { window.spaceProps?.(); } catch {} },   // v1403 — ring the pad with Space Base props (placeholders until imported)
        stop()  { lunarDemo.stop(); },
        tick(dt) { lunarDemo.tick(dt); },
    },
    {
        // Round 210 — overhead-chase cruise. Vehicle moves forward
        // through procedurally generated terrain; camera follows
        // overhead so terrain rolls past underneath. Entities scatter
        // ahead so they pass by.
        id: "cruise",
        padControls: [
            { id: "car", label: "Car" },
            { id: "horse", label: "Horse" },
            { id: "demon", label: "Demon" },
        ],
        padAction(id) { try { if (["car", "horse", "demon"].includes(id) && window.cruise && window.cruise[id]) window.cruise[id](); } catch (e) {} },
        label: "CRUISE (overhead chase)",
        minimap: true,   // v460 — uses the radar/minimap
        terrain: true,   // v452 keep terrain
        hint: "W/S throttle · A/D steer · vehicle: moon_car / horse / demon",
        controls: [
            "W / S — throttle up / down",
            "A / D — steer (yaw)",
            "console: cruise.car() | cruise.horse() | cruise.demon()",
            "Camera locks overhead behind the vehicle",
            "Scenery + fauna scatter ahead, despawn behind",
            "Pick vehicle via console; demo defaults to moon_car",
        ],
        start() { cruiseDemo.start({ vehicle: "moon_car", env: "moon" }); },
        stop()  { cruiseDemo.stop(); },
        tick(dt) { cruiseDemo.tick(dt); },
    },
    {
        // Round 211 — 3D Asteroids. Free-flying ship, OBJ-blob asteroids
        // in 3 break stages, optional Trellis enrichment of asteroid
        // meshes for portfolio screenshots.
        id: "asteroids",
        padControls: [ { id: "restart", label: "Restart" } ],
        padAction(id) { try { if (id === "restart" && window.asteroids && window.asteroids.start) window.asteroids.start(); } catch (e) {} },
        label: "ASTEROIDS 3D",
        hint: "WASD thrust · mouse aim · space/click fire · Q/E roll",
        controls: [
            "WASD — translate ship in local plane",
            "Mouse — aim (pointer-lock on click)",
            "Space or left-click — fire bullet",
            "Q / E — roll",
            "Large breaks into 2 medium; medium breaks into 3 small; small → dust",
            "console: asteroids.start({ trellis: true }) for AI-enriched meshes",
        ],
        start() { asteroidsDemo.start(); },
        stop()  { asteroidsDemo.stop(); },
        tick(dt) { asteroidsDemo.tick(dt); },
    },
    {
        // Round 212 — 3D Missile Command. Defender role: row of cities,
        // incoming arcs from sky, click to launch counter-missiles that
        // detonate in a radius and intercept incoming.
        id: "missile_command",
        padControls: [ { id: "restart", label: "Restart" } ],
        padAction(id) { try { if (id === "restart" && window.missileCommand && window.missileCommand.start) window.missileCommand.start(); } catch (e) {} },
        label: "MISSILE COMMAND 3D",
        hint: "click to launch · space also fires · R restart",
        controls: [
            "Move mouse to aim (reticle shows target)",
            "Left-click or Space — launch counter-missile",
            "Counter detonates at aim point with blast radius",
            "Cities destroyed when incoming missile lands on them",
            "Waves escalate every ~20s (more incoming, faster cadence)",
            "R — restart after game over",
        ],
        start() { missileCommandDemo.start(); },
        stop()  { missileCommandDemo.stop(); },
        tick(dt) { missileCommandDemo.tick(dt); },
    },
    {
        id: "lorenz",
        padControls: [ { id: "reset", label: "Reset" } ],
        padAction(id) { try { if (id === "reset") lorenzDemo.reset(); } catch (e) {} },
        label: "LORENZ ATTRACTOR",
        hint: "chaotic dynamical system",
        view: { x: 0, y: 68, z: 95, pitch: 0 },   // the whole butterfly
        controls: [
            "WASD + mouse — fly around the attractor",
            "60 tracers integrate dx=σ(y-x), dy=x(ρ-z)-y, dz=xy-βz",
            "σ=10, ρ=28, β=8/3 → butterfly emerges in ~5-10s",
            "Each tracer has unique color; trails accumulate the shape",
        ],
        start() {
            world.regenerate();
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
            lorenzDemo.start();
        },
        stop()  { lorenzDemo.stop(); },
        tick(dt) { lorenzDemo.tick(dt); },
    },
    {
        // Round 58 - centipede confined to an arena perimeter (R=28).
        // Four corner pillars give the player a clear visual boundary.
        // The chain steers back when it nears the radius (soft wall, not
        // a hard collision).
        id: "centipede",
        padControls: [ { id: "spawn", label: "Spawn" } ],
        padAction(id) { try { if (id === "spawn" && window.centipede && window.centipede.spawn) window.centipede.spawn(); } catch (e) {} },
        label: "CENTIPEDE CHAIN",
        hint: "12-segment chain inside a 56u arena perimeter",
        terrain: true,            // the arena is made of blocks, and an empty stage hides them
        isolation: "quiet",
        controls: [
            "Chain wanders inside the marked arena (radius 28u from origin)",
            "Console: centipede.spawn(8)   — add another chain",
            "         centipede.bisect(id) — split at midpoint",
            "         centipede.list()    — show active chains",
            "Each segment resamples surface Y so chains hug hills",
        ],
        start() {
            // v610 — walled-off arcade arena on a flat world, so no hills
            // come through it. Build a clean flat floor + perimeter walls
            // inside the arena; the CentipedeManager's surfaceY scan will land on
            // our floor (y=1) and segments stay at floor height instead of
            // climbing whatever terrain a previous demo left behind.
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
            centipedeManager.clear();

            const ARENA_R = 28;
            const FLOOR_Y = 1;
            const WALL_H  = 4;
            const FLOOR_TYPE = 2;       // stone-ish floor
            world.flatten({ floorY: FLOOR_Y });
            const WALL_TYPE  = 30;      // MEMORY cyan-glow — visible boundary

            // 1. flat floor across the rectangle
            for (let x = -ARENA_R - 1; x <= ARENA_R + 1; x++) {
                for (let z = -ARENA_R - 1; z <= ARENA_R + 1; z++) {
                    try { world.setVoxel(x, FLOOR_Y, z, FLOOR_TYPE); } catch {}
                }
            }
            // 2. perimeter walls (4 voxels tall, full rectangle)
            for (let i = -ARENA_R; i <= ARENA_R; i++) {
                for (let dy = 1; dy <= WALL_H; dy++) {
                    try { world.setVoxel( ARENA_R, FLOOR_Y + dy, i, WALL_TYPE); } catch {}
                    try { world.setVoxel(-ARENA_R, FLOOR_Y + dy, i, WALL_TYPE); } catch {}
                    try { world.setVoxel(i, FLOOR_Y + dy,  ARENA_R, WALL_TYPE); } catch {}
                    try { world.setVoxel(i, FLOOR_Y + dy, -ARENA_R, WALL_TYPE); } catch {}
                }
            }
            // 3. spawn the 12-segment chain at arena origin
            centipedeManager.spawn({
                segmentCount: 12, x: 0, z: 0,
                wanderRadius: ARENA_R,
            });

            // 4. v611 — install arcade gameplay: turret near south wall,
            //    mouse hover crosshair, click fires single bullet, hits
            //    split chains via centipedeManager.hit().
            try {
                if (this._arcade) this._arcade.uninstall();
                this._arcade = new CentipedeArcade({ world, camera, canvas, centipedeManager });
                this._arcade.install();
            } catch (e) { console.warn("[centipede arcade] install failed:", e?.message); }

            // 5. arcade camera: top-down-ish view from above, slight tilt
            //    forward so segments read as 3D rather than flat sprites.
            //    Looking from a bit south of center down at the floor.
            try {
                if (camera.position) {
                    camera.position.x = 0;
                    camera.position.y = 38;
                    camera.position.z = 10;
                }
                if (camera.lookAt) camera.lookAt(0, 2, -2);
            } catch (e) {}
        },
        stop()  {
            centipedeManager.clear();
            if (this._arcade) { try { this._arcade.uninstall(); } catch {} this._arcade = null; }
        },
        tick()  { /* centipede tick is in main loop, runs always */ },
    },
    {
        // Round 58 - a "drop a GLB and watch it animate" demo. Reads
        // localStorage to remember the last asset the user bound; falls
        // back to test_rig (the procedural rigged mesh) if nothing's set.
        // No actual world setup beyond placing one rigged entity at the
        // origin and letting its animation play.
        id: "rigtest",
        padControls: [
            { id: "walk", label: "Walk" },
            { id: "wander", label: "Wander" },
        ],
        padAction(id) { try { if (["walk", "wander"].includes(id) && window.rig && window.rig[id]) window.rig[id](); } catch (e) {} },
        label: "RIG TEST (skeletal)",
        hint: "spawn a rigged mesh — drop GLB in GPU_Assets, then bind",
        controls: [
            "Default: spawns the procedural test_rig at origin (6 clips)",
            "To use your own GLB: drop the file into GPU_Assets/, refresh",
            "Then in console:",
            "   anim.spawn(0, 0, 1.5, 'YourAssetName')",
            "   anim.list()                — list rigged entities",
            "   anim.clips(<id>)           — list clips on the entity",
            "   anim.setClip(<id>, 'walk') — switch clip (fuzzy match)",
            "   anim.speed(<id>, 0.3)      — slow motion",
            "Robot test path: drop RobotExpressive.glb,",
            "   anim.spawn(0, 0, 1.5, 'RobotExpressive')",
        ],
        start() {
            // v452 — clean room: no terrain regenerated, sit on a floor, and
            // clear any previous rig so repeated runs don't stack robots.
            for (const id of (window._rigTestIds || [])) { try { router.exec({ type: "entity:despawn", id }); } catch {} }
            window._rigTestIds = [];
            try { window._stage.enter({ floor: true }); } catch {}
            // Spawn the procedural rig and seat it on the stage floor in front
            // of the camera (anim.spawn alone leaves it at the world origin).
            try {
                if (window.anim?.spawn) {
                    const id = window.anim.spawn(0, 0, 2.5);
                    if (id != null) {
                        const cp = Math.cos(camera.pitch), fx = Math.sin(camera.yaw) * cp, fz = -Math.cos(camera.yaw) * cp;
                        const px = camera.position.x + fx * 14, pz = camera.position.z + fz * 14, py = camera.position.y - 3.5;
                        try { router.exec({ type: "entity:move", id, x: px, y: py, z: pz, yaw: camera.yaw + Math.PI }); } catch {}
                        try { window._stage.add(id); } catch {}
                        window._rigTestIds.push(id);
                    }
                    console.log("[RIG TEST] spawned test_rig in a clean room. anim.spawn('YourAsset') for custom; re-running replaces it.");
                }
            } catch (e) {
                console.warn("[RIG TEST] spawn failed:", e.message);
            }
        },
        stop()  {
            for (const id of (window._rigTestIds || [])) { try { router.exec({ type: "entity:despawn", id }); } catch {} }
            window._rigTestIds = [];
            try { window._stage?.leave?.(); } catch {}
        },
        tick()  { /* nothing extra */ },
    },

    // Round 64 — Showcase the full multi-primitive concat work by
    // spawning RobotExpressive (or any rigged GLB the user has dropped
    // in) at a visible spot, scaled up, with a known animation clip.
    // Validates the entire skeletal pipeline end-to-end with a real
    // external asset, and gives the user a click-button to trigger it
    // instead of typing console commands.
    {
        id: "robot",
        label: "ROBOT (animated GLB)",
        hint: "spawn RobotExpressive.glb walking at origin (Round 64 showcase)",
        view: { pitch: 0 },
        controls: [
            "Spawns RobotExpressive at origin, scale 6, walking clip",
            "Drop RobotExpressive.glb into GPU_Assets/ first if missing",
            "Use V (free-look) + WASD to fly the camera around it",
            "",
            "Try other clips in the console (use the id this demo logs):",
            "   anim.setClip(<id>, 'dance', 0.3)",
            "   anim.setClip(<id>, 'running', 0.3)",
            "   anim.setClip(<id>, 'jump', 0.3)",
            "   anim.setClip(<id>, 'thumbsup', 0.3)",
            "   anim.setClip(<id>, 'death', 0.5)   // plays once, clamps",
            "",
            "All 14 clips: Dance, Death, Idle, Jump, No, Punch,",
            "  Running, Sitting, Standing, ThumbsUp, Walking,",
            "  WalkJump, Wave, Yes",
        ],
        start() {
            // v452 — clean room: no terrain, seat on a floor, clear previous.
            for (const id of (window._robotIds || [])) { try { router.exec({ type: "entity:despawn", id }); } catch {} }
            window._robotIds = [];
            try { window._stage.enter({ floor: true }); } catch {}
            try {
                if (!window.anim?.spawn) {
                    console.warn("[ROBOT] window.anim not ready yet");
                    return;
                }
                // Check the asset is loaded. If not, log a clear message
                // instead of silently failing.
                const mesh = assetLoader?.cache?.get?.("RobotExpressive");
                if (mesh === undefined) {
                    // The first time it has to be fetched. Come back when it is here, unless another demo was picked.
                    Promise.resolve(assetLoader?.loadAsset?.("RobotExpressive")).catch(() => null).then((m) => {
                        if (main.demoManager.current !== this) return;
                        if (assetLoader?.cache?.get?.("RobotExpressive")) this.start();
                        else toaster?.show?.({ title: "No robot", msg: "RobotExpressive.glb did not load. It belongs in GPU_Assets/." });
                    });
                    return;
                }
                if (mesh === null) {
                    console.warn("[ROBOT] RobotExpressive failed to load. Drop RobotExpressive.glb into GPU_Assets/ and refresh.");
                    return;
                }
                const id = window.anim.spawn(0, 6, 6, "RobotExpressive");
                if (id == null) {
                    console.warn("[ROBOT] spawn returned null");
                    return;
                }
                // Seat it on the stage floor in front of the camera.
                const cp = Math.cos(camera.pitch), fx = Math.sin(camera.yaw) * cp, fz = -Math.cos(camera.yaw) * cp;
                const px = camera.position.x + fx * 42, pz = camera.position.z + fz * 42, py = camera.position.y - 13;   // it is 27 tall
                try { router.exec({ type: "entity:move", id, x: px, y: py, z: pz, yaw: camera.yaw + Math.PI }); } catch {}
                try { window._stage.add(id); } catch {}
                window._robotIds.push(id);
                try { window.anim.setClip?.(id, "walking", 0.0); } catch {}
                console.log(`[ROBOT] spawned RobotExpressive id=${id} in a clean room, walking. anim.setClip(${id}, 'dance'). Re-running replaces it.`);
            } catch (e) {
                console.warn("[ROBOT] spawn failed:", e.message);
            }
        },
        stop()  {
            for (const id of (window._robotIds || [])) { try { router.exec({ type: "entity:despawn", id }); } catch {} }
            window._robotIds = [];
            try { window._stage?.leave?.(); } catch {}
        },
        tick()  { /* nothing extra */ },
    },
    {
        // v459 — DEALER CHOICE. A launcher demo: picks a random eligible demo
        // and hands off to it. "Eligible" = autoplay !== false (interaction-only
        // demos like FPS / VOICE LAB / BUILD VIEWER opt out). This is also the
        // primitive the auto-start rotation will reuse.
        id: "dealer_choice",
        handsOver: true,            // another demo is running a moment later
        autoplay: false,            // never picks itself
        label: "Dealer's Choice (random demo)",
        hint: "rolls the dice on a random demo",
        terrain: true,              // irrelevant — it redirects on the next tick
        start() {
            const pool = main.DEMO_MODES.filter((d) => d.id !== "dealer_choice" && d.autoplay !== false
                && (!window.demoRotation || window.demoRotation.isEnabled(d.id)));   // v514 — respect rotation checklist
            if (!pool.length) { console.warn("[Dealer's Choice] no eligible demos"); return; }
            const pick = pool[Math.floor(Math.random() * pool.length)];
            console.log(`[Dealer's Choice] 🎲 ${pool.length} in the deck → ${pick.label}`);
            window.audioManager?.announce?.("Dealer's choice");
            // Defer the hand-off one tick so we're not re-entering setById from
            // inside the setById that started us.
            setTimeout(() => { try { main.demoManager.setById(pick.id); } catch (e) { console.warn("[Dealer's Choice]", e.message); } }, 0);
        },
        stop()  {},
        tick()  {},
    },
    {
        // v456 — BUILD VIEWER. Drops a Minecraft schematic into a clean,
        // FLAT empty room (not the isolation "clean" mode — that hides all
        // voxels, including the build itself, so the room is a real flat
        // floor) and frames it so you can walk/fly around the model.
        id: "build_viewer",
        autoplay: false,   // v459 — needs interaction; excluded from random/auto-play
        label: "BUILD VIEWER (Minecraft / LEGO)",
        hint: "load a Minecraft .schem/.litematic or LEGO .ldr in an empty room",
        terrain: true,            // keep voxels rendered (the build IS voxels)
        isolation: "quiet",       // sim off, but world visible
        controls: [
            "Opens a file picker — choose a .schem / .schematic / .litematic",
            "The build drops onto a flat floor; camera frames it",
            "V = free-look, WASD to fly around · F = walk on the floor",
            "Re-pick anytime with console: schematic.pick()",
        ],
        start() {
            const FLOOR_Y = 8;
            try { world.flatten({ floorY: FLOOR_Y }); } catch (e) { console.warn("[BUILD VIEWER] flatten failed:", e.message); }
            try { renderer.meshes.clear(); } catch {}
            try { window._safeMoveCamera?.(camera, 0, FLOOR_Y + 8, 24, { warnOnAdjust: false }); } catch {}
            camera.yaw = Math.PI; camera.pitch = -0.22;   // look toward origin
            const inp = document.createElement("input");
            inp.type = "file";
            inp.accept = ".schem,.schematic,.litematic,.ldr,.mpd";
            inp.addEventListener("change", async () => {
                const f = inp.files && inp.files[0];
                if (!f) return;
                console.log(`[BUILD VIEWER] loading ${f.name} (${(f.size / 1024).toFixed(0)} KB)…`);
                const r = await window.schematic.load(await f.arrayBuffer(), { center: { x: 0, z: 0 }, floorY: FLOOR_Y + 1, noTeleport: true });
                if (r && r.dims) {
                    const d = r.dims, dist = Math.max(d.width, d.length) * 0.9 + 14;
                    try { window._safeMoveCamera?.(camera, 0, FLOOR_Y + d.height * 0.7 + 5, dist, { warnOnAdjust: false, maxLift: d.height + 8 }); } catch {}
                    camera.yaw = Math.PI; camera.pitch = -0.2;
                }
            });
            inp.click();
            console.log("[BUILD VIEWER] empty room ready — pick a Minecraft .schem/.litematic or LEGO .ldr/.mpd to drop in. (re-pick: schematic.pick())");
        },
        stop()  { /* leave the build in the flat room; pick KAIJU + TERRAIN to restore terrain */ },
        tick()  { /* nothing extra */ },
    },
    {
        // first-class builtin demo. Wraps fpsShooter.start() with the
        // standard demo lifecycle so it appears in the dropdown. The
        // wadLevel default is overridable from console:
        //   window._fpsDemoPrompt = "an icy temple"
        // before picking the demo, or override permanently by editing
        // FPS_DEMO_PROMPT below. fpsShooter, ollamaLevelGen, and
        // botManager are bound by closure — they're declared further
        // down in main.js but JavaScript resolves the lookup at call
        // time (start() runs long after both consts are initialized).
        id: "fps",
        padControls: [
            { id: "attack", label: "Attack" },
            { id: "restart", label: "Restart" },
        ],
        padAction(id) { try { if (id === "attack") { window.fpsShooter && window.fpsShooter.fire && window.fpsShooter.fire(); } else if (id === "restart") { window.fps && window.fps.start && window.fps.start({}); } } catch (e) {} },
        autoplay: false,   // v459 — needs interaction; excluded from random/auto-play
        label: "FPS — AI-GENERATED DUNGEON SHOOTER",
        minimap: true,   // v460 — uses the radar/minimap
        terrain: true,   // v452 keep terrain
        hint: "Ollama plans rooms · bots spawn · AI plays until you take over",
        controls: [
            "DEMO STARTS IN AUTOPLAY — the AI plays until you press a key or click",
            "WASD — move (FP camera ground-locked + collision)",
            "Mouse — aim (click canvas to engage pointer-lock)",
            "V — toggle first/third person",
            "Click or Space — fire (HIT_RANGE=50, HIT_RADIUS=2.5)",
            "R — reload (1.5s, magazine of 30)",
            "Walk into health/ammo pickups to collect",
            "Kill all enemies → exit portal opens → walk through it → next dungeon",
            "console: fps.autoplay() / fps.stopAutoplay() / fps.toggleAutoplay()",
            "console: window._fpsDemoPrompt = \"...\" to set the prompt before picking",
            "console: window._fpsDemoAutoplay = false to disable autoplay-on-start",
            "ESC — exit FPS mode (returns to observer camera)",
        ],
        async start() {
            world.regenerate();
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
            const prompt = window._fpsDemoPrompt
                        || "a small stone dungeon with two side rooms and a central pillar";
            // Round 222 — reset progression on a fresh demo run
            main.fpsShooter.levelNumber = 1;
            main.fpsShooter.totalKills = 0;
            main.fpsShooter.totalShots = 0;
            try {
                await main.fpsShooter.start({
                    wadLevel: prompt,
                    spawnBots: true,
                    botDensity: 0.7,
                });
                // Round 221 — auto-engage autopilot on demo start unless
                // explicitly disabled. Brief delay so the dungeon lore
                // overlay (round 220) has time to fade in first.
                if (window._fpsDemoAutoplay !== false) {
                    setTimeout(() => main.fpsAutopilot.engage(), 1200);
                }
            } catch (e) {
                console.warn("[fps demo] start failed:", e?.message ?? e);
            }
        },
        stop() {
            // Round 221 — ensure autopilot is fully off if the user
            // switches demos while it's still engaged
            main.fpsAutopilot.disengage();
            main.fpsShooter.stop();
        },
        tick() { /* fpsShooter.tick and fpsAutopilot.tick are in the main render loop */ },
    },
    {
        // v1146 — surfaces the already-built Round 31 first-person CONTROL (energy
        // bar gating carve/fire/sprint, recharge + lockout) as a one-click entry into
        // YOUR CURRENT WORLD — no dungeon gen, no forced bots. window.fps.start() with
        // no wadLevel already does this; this just makes it discoverable + documented.
        id: "fp_control",
        autoplay: false,
        label: "First-person CONTROL — your world (Round 31)",
        minimap: true,
        terrain: true,
        hint: "Walk your live world in first-person: carve/build, sprint, fire — one energy bar gates it all and recharges",
        controls: [
            "WASD — walk (ground-locked + collision) · Mouse — aim (click canvas to lock pointer)",
            "Left / Right click — carve / place voxels (costs energy, only on a hit)",
            "Q — fire current weapon · 1–8 — select weapon",
            "Shift — sprint (drains the bar) · C — hold for energy shield",
            "E — ally with a nearby civ · G — bounty shop when near an ally",
            "V — toggle first/third person",
            "The energy bar recharges when you're not spending; fully spent = brief lockout",
            "ESC — exit back to the camera",
        ],
        async start() {
            // No world regen, no dungeon — drop straight into the live world.
            try { await main.fpsShooter.start({ spawnBots: false }); }
            catch (e) { console.warn("[fp control] start failed:", e?.message ?? e); }
        },
        stop() { try { main.fpsShooter.stop(); } catch {} },
        tick() { /* fpsShooter.tick runs in the main render loop */ },
    },
    {
        // Task board #13's live demo. Everything else that walks in first person in this array (fps,
        // fp_control) does it on the SAME global voxel world through fpsShooter -- none of them exercise
        // physics/character/capsuleCollide.mjs (task #80) or terrainWalk.mjs (task #13 Stage A) at all,
        // because voxel worlds never take those code paths (camera.js's own _capsuleWorldBVH()/
        // _terrainGroundOracle() both return null whenever world.voxelAt exists). This demo hands the
        // camera a world with NO voxelAt and a colliderBVH instead, so walking it actually runs the new
        // code -- see world/controllerLabWorld.mjs's own header for why the visible voxels and the
        // invisible collider are two separate things built from the same numbers.
        //
        // Task board #85 -- two patrol bots now spawn into the SAME colliderBVH the player walks, via
        // simulation/BotManager.js's own new _botCapsuleBVH()/_stepBotCapsule() dispatch (mirroring
        // camera.js's _capsuleWorldBVH(), task #80). Every other bot in this engine still walks the global
        // world/world.js voxel world via _heightAt, completely unaffected -- botManager.world is swapped to
        // this demo's own collider only for its own duration and restored in stop().
        id: "controller_lab",
        autoplay: false,
        label: "CONTROLLER LAB — non-voxel terrain + capsule collision",
        terrain: true,       // keep the voxel visuals rendered
        isolation: "quiet",  // a controlled space, no ambient sim competing for attention
        hint: "task #13's ground-oracle + capsule-collision work, live: a ramp you can climb, one you can't, a wall corner, and a block that needs a jump",
        controls: [
            "WASD — walk (capsule-vs-mesh collision, a non-voxel world) · Mouse — look (click canvas to lock pointer)",
            "Space — jump · Shift — sprint",
            "V — toggle first/third person",
            "Walk up the gentle ramp ahead; the steep one beside it refuses you -- same rule, same GROUND_SUPPORT_NORMAL_Y",
            "The L-shaped wall to your left blocks you and lets you slide around the corner",
            "The low block needs a jump -- walking into it alone does not get you on top",
            "Two patrol bots (task #85) navigate the SAME L-corner wall -- watch them route around it, not walk through it",
            "HUD along the top shows the live view mode + movement state (idle/walk/run/jump/fall)",
            "ESC — exit back to the camera",
        ],
        start() {
            world.regenerate();
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
            world.flatten({ floorY: 0 });
            for (const [x, y, z] of controllerLabVoxelColumns()) world.setVoxel(x, y, z, VOXEL.STONE);

            const { colliderBVH } = buildControllerLabWorld();
            camera.setWorld({ colliderBVH });
            camera.setMode("fp");
            camera.viewMode = "first";
            camera.position.x = CONTROLLER_LAB_SPAWN.x;
            camera.position.z = CONTROLLER_LAB_SPAWN.z;
            camera.position.y = CONTROLLER_LAB_SPAWN.y + camera._eyeHeight;
            camera.yaw = CONTROLLER_LAB_SPAWN.yaw;
            camera.pitch = 0;
            camera._fpOnGround = true;
            camera._fpVelY = 0;

            // Task #85 -- spawned near the L-corner's own inside pocket so their default random patrol
            // (patrolTargetX/Z, +-8 units from spawn) has a real chance of needing to route around it.
            window._controllerLabPrevBotWorld = main.botManager.world;
            main.botManager.world = { colliderBVH };
            window._controllerLabBotIds = [
                main.botManager.spawn({ x: -14, z: -14, kind: "bot_grunt" })?.entityId,
                main.botManager.spawn({ x: -12, z: -16, kind: "bot_grunt" })?.entityId,
            ].filter((id) => id != null);

            const hud = document.createElement("div");
            hud.id = "controllerLabHud";
            hud.style.cssText = "position:fixed; top:70px; left:50%; transform:translateX(-50%); z-index:500; " +
                "background:rgba(10,14,20,0.85); border:1px solid #345; border-radius:8px; padding:8px 18px; " +
                "font-family:ui-monospace,monospace; font-size:12px; color:#cde; text-align:center; pointer-events:none;";
            document.body.appendChild(hud);
            window._controllerLabHud = hud;

            // No fpsShooter here (it is voxel-coupled -- carve/place, weapons, dungeon spawning, none of
            // which this demo wants), so ESC-exits-fp is this demo's own responsibility, scoped to itself
            // and removed in stop() rather than left as a dangling global listener.
            const escHandler = (e) => {
                if (e.key === "Escape" && camera.mode === "fp") {
                    camera.setMode("observer");
                    camera.setWorld(world);
                }
            };
            window.addEventListener("keydown", escHandler);
            window._controllerLabEscHandler = escHandler;
        },
        stop() {
            try { if (window._controllerLabEscHandler) window.removeEventListener("keydown", window._controllerLabEscHandler); } catch {}
            window._controllerLabEscHandler = null;
            try { window._controllerLabHud?.remove(); } catch {}
            window._controllerLabHud = null;
            // Task #85 -- explicit despawn (belt+suspenders: main.js's own _hardResetEntities already clears
            // window.bots on every demo switch) and restore botManager.world so every other bot goes back to
            // navigating the real, persistent voxel world via _heightAt, exactly as before this round.
            for (const id of (window._controllerLabBotIds || [])) {
                try { if (main.botManager.bots.has(id)) main.botManager._onBotKilled(id); } catch {}
            }
            window._controllerLabBotIds = null;
            main.botManager.world = window._controllerLabPrevBotWorld ?? world;
            window._controllerLabPrevBotWorld = null;
            camera.setMode("observer");
            camera.setWorld(world);
        },
        tick() {
            const hud = window._controllerLabHud;
            if (!hud || camera.mode !== "fp") return;
            const state = camera.movementAnimState();
            const view = camera.viewMode === "third" ? "Third-person" : "First-person";
            hud.textContent = `${view} · ${state.toUpperCase()} · ${camera._fpOnGround ? "grounded" : "airborne"}`;
        },
    },
    {
        // Task board #83. The SAME cloud buildSplatWalkWorld() rasterises into this demo's own collider (task
        // #80's capsule-vs-BVH, via camera.js's task #13 Stage B path) is ALSO what gets rendered here, through
        // render/SplatRenderer.js's real Gaussian-splat pipeline (gpu/SplatScene.js's splatScene singleton,
        // already drawn every frame regardless of which demo is active) via this module's own
        // cloudToParsedSplats() bridge -- not a voxel stand-in built from the same numbers (CONTROLLER LAB's
        // approach, task #82), the literal same point cloud, walkable and visible because it is one dataset.
        //
        // No `terrain: true` here (unlike controller_lab) -- there is no voxel visual to keep, and omitting it
        // already gives a clean, empty stage (main.js's own _applyIsolation: no terrain -> "clean" -- hides the
        // voxel world/water/grass/kaiju/civ meshes, same effect controller_lab gets from `isolation: "quiet"`,
        // for free) so the splat shell is the only geometry in view.
        id: "splat_walk",
        autoplay: false,
        label: "SPLAT WALK — walking a live Gaussian-splat scene with capsule collision",
        hint: "task #83: a hollow sphere of Gaussian splats, walked with the same capsule collision as CONTROLLER LAB -- the collider comes from rasterising the SAME cloud that gets rendered",
        controls: [
            "WASD — walk (capsule-vs-mesh collision against a splat-derived surface) · Mouse — look (click canvas to lock pointer)",
            "Space — jump · Shift — sprint",
            "V — toggle first/third person",
            "You spawn falling a few units above the floor -- gravity settles you onto the real (slightly bumpy) rasterised surface",
            "Walk toward the wall: the curved shell behaves like any other wall until the local slope gets too steep to stand on, then you slide back down",
            "HUD along the top shows the live view mode + movement state (idle/walk/run/jump/fall)",
            "ESC — exit back to the camera",
        ],
        start() {
            const { colliderBVH, cloud } = buildSplatWalkWorld();
            splatScene.loadParsed(cloudToParsedSplats(cloud, SPLAT_WALL_LOOK), "splatWalk", "splatWalkDemo");

            camera.setWorld({ colliderBVH });
            camera.setMode("fp");
            camera.viewMode = "first";
            camera.position.x = SPLAT_WALK_SPAWN.x;
            camera.position.z = SPLAT_WALK_SPAWN.z;
            // this module's own SPAWN.y is the camera's EYE height directly (not a feet height + eyeHeight the
            // way CONTROLLER_LAB_SPAWN is) -- matching exactly what tools/ship/splatWalkWorld-selfcheck.mjs's
            // own freshCamera() already drives and verifies falls + settles correctly, rather than introducing
            // an untested offset by analogy to a different demo's convention.
            camera.position.y = SPLAT_WALK_SPAWN.y;
            camera.yaw = SPLAT_WALK_SPAWN.yaw;
            camera.pitch = 0;
            camera._fpOnGround = false;   // spawns mid-air on purpose -- see world/splatWalkWorld.mjs's own header
            camera._fpVelY = 0;

            const hud = document.createElement("div");
            hud.id = "splatWalkHud";
            hud.style.cssText = "position:fixed; top:70px; left:50%; transform:translateX(-50%); z-index:500; " +
                "background:rgba(10,14,20,0.85); border:1px solid #345; border-radius:8px; padding:8px 18px; " +
                "font-family:ui-monospace,monospace; font-size:12px; color:#cde; text-align:center; pointer-events:none;";
            document.body.appendChild(hud);
            window._splatWalkHud = hud;

            // Same reasoning as controller_lab: no fpsShooter here, so ESC-exits-fp is this demo's own
            // responsibility, scoped to itself and removed in stop() rather than left as a dangling listener.
            const escHandler = (e) => {
                if (e.key === "Escape" && camera.mode === "fp") {
                    camera.setMode("observer");
                    camera.setWorld(world);
                }
            };
            window.addEventListener("keydown", escHandler);
            window._splatWalkEscHandler = escHandler;
        },
        stop() {
            try { if (window._splatWalkEscHandler) window.removeEventListener("keydown", window._splatWalkEscHandler); } catch {}
            window._splatWalkEscHandler = null;
            try { window._splatWalkHud?.remove(); } catch {}
            window._splatWalkHud = null;
            try { splatScene.removeLayer("splatWalkDemo"); } catch {}
            camera.setMode("observer");
            camera.setWorld(world);
        },
        tick() {
            const hud = window._splatWalkHud;
            if (!hud || camera.mode !== "fp") return;
            const state = camera.movementAnimState();
            const view = camera.viewMode === "third" ? "Third-person" : "First-person";
            hud.textContent = `${view} · ${state.toUpperCase()} · ${camera._fpOnGround ? "grounded" : "airborne"}`;
        },
    },
    {
        // The splat-collision round. splat_walk walks a splat cloud as a MESH (capsule against a BVH); this walks one
        // as VOXELS -- world/splatVoxelWorld.mjs turns the cloud into a `voxelAt` world, so camera.js takes its voxel
        // branch, the one playerBody-selfcheck section 7 holds never-inside. The cloud is captureLevel()'s: splats on
        // every face of a small level (floor, block, stairs, pillar, wall, table) a camera could see, with a 1.5-unit
        // patch of floor the capture MISSED. tools/ship/splatVoxelWorld-selfcheck.mjs measures this exact build: the
        // hole is 7 columns, every one listed, and fillHoles closes them at the floor's height -- the HUD says so.
        id: "splat_voxel_walk",
        autoplay: false,
        label: "SPLAT VOXEL WALK — a Gaussian-splat level walked as a voxel world, its capture holes counted",
        hint: "the splat-collision round: the same cloud is rendered as splats and turned into voxels the walker stands in; the HUD lists the holes the capture left",
        controls: [
            "WASD — walk (the voxel walker: step-up 1.2, never inside a voxel) · Mouse — look (click canvas to lock pointer)",
            "Space — jump · Shift — sprint · V — toggle first/third person",
            "The stairs, the block and the table top are all standable at the heights the level was built with",
            "Near the far corner the capture missed a patch of floor: its columns are listed in the HUD and filled at the floor's height",
            "ESC — exit back to the camera",
        ],
        start() {
            const cloud = captureLevel({ holes: [[20.5, 3.5, 1.5, 1]] });
            const vworld = voxelizeSplats(cloud, { fillHoles: true });
            splatScene.loadParsed(cloudToParsedSplats(cloud, SPLAT_WALL_LOOK), "splatVoxelWalk", "splatVoxelWalkDemo");
            window._splatVoxelWorld = vworld;
            camera.setWorld(vworld);
            camera.setMode("fp");
            camera.viewMode = "first";
            camera.position.x = 2.5; camera.position.z = 2.5;
            camera.position.y = 1 + 3 + camera._eyeHeight;   // three voxels above the floor, falling onto it
            camera.yaw = Math.PI / 4; camera.pitch = 0;
            camera._fpOnGround = false; camera._fpVelY = 0;

            const hud = document.createElement("div");
            hud.id = "splatVoxelWalkHud";
            hud.style.cssText = "position:fixed; top:70px; left:50%; transform:translateX(-50%); z-index:500; " +
                "background:rgba(10,14,20,0.85); border:1px solid #345; border-radius:8px; padding:8px 18px; " +
                "font-family:ui-monospace,monospace; font-size:12px; color:#cde; text-align:center; pointer-events:none;";
            document.body.appendChild(hud);
            window._splatVoxelWalkHud = hud;
            const escHandler = (e) => {
                if (e.key === "Escape" && camera.mode === "fp") { camera.setMode("observer"); camera.setWorld(world); }
            };
            window.addEventListener("keydown", escHandler);
            window._splatVoxelWalkEscHandler = escHandler;
        },
        stop() {
            try { if (window._splatVoxelWalkEscHandler) window.removeEventListener("keydown", window._splatVoxelWalkEscHandler); } catch {}
            window._splatVoxelWalkEscHandler = null;
            try { window._splatVoxelWalkHud?.remove(); } catch {}
            window._splatVoxelWalkHud = null;
            window._splatVoxelWorld = null;
            try { splatScene.removeLayer("splatVoxelWalkDemo"); } catch {}
            camera.setMode("observer");
            camera.setWorld(world);
        },
        tick() {
            const hud = window._splatVoxelWalkHud, vw = window._splatVoxelWorld;
            if (!hud || !vw || camera.mode !== "fp") return;
            const view = camera.viewMode === "third" ? "Third-person" : "First-person";
            hud.textContent = `${view} · ${camera.movementAnimState().toUpperCase()} · ${camera._fpOnGround ? "grounded" : "airborne"} · ` +
                `${vw.stats.used} splats -> ${vw.stats.solidCells} voxels · ${vw.holes.length} hole columns listed, ${vw.stats.filled} filled`;
        },
    },
    {
        // Task board #84. physics/character/capsuleCollide.mjs's carryOnPlatform() (task #80) has been gated
        // and correct since it shipped, and called from nowhere -- this demo is the live caller. A ferry
        // TRANSLATES across a gap, a turntable ROTATES in place; carryOnPlatform's own distinguishing feature
        // over "just add the platform's position delta" is the rotation half, which a translate-only demo
        // would never actually exercise. camera.js and capsuleCollide.mjs are both UNMODIFIED by this demo
        // (see capsuleCollide.mjs's own two-line qConj/qRotate export, the only change either file needed) --
        // the carry itself runs entirely in this tick(), the same "thin main.js wiring over a gated world
        // module" shape as controller_lab and splat_walk.
        id: "platform_carry",
        autoplay: false,
        label: "PLATFORM CARRY — moving/rotating platform, real carryOnPlatform()",
        hint: "task #84: cross a gap on a ferry, then stand on a spinning turntable -- both driven by capsuleCollide.mjs's own carryOnPlatform(), not a hand-waved position copy",
        controls: [
            "WASD — walk (capsule-vs-mesh collision) · Mouse — look (click canvas to lock pointer)",
            "Space — jump · Shift — sprint · V — toggle first/third person",
            "Walk onto the ferry while it is docked, then STAND STILL -- it carries you across the gap",
            "Past the gap, a rotating turntable sweeps you around it if you stand off-centre and hold still",
            "Falling into the gap resets you back to the start pad",
            "HUD along the top shows the live view mode + movement state (idle/walk/run/jump/fall)",
            "ESC — exit back to the camera",
        ],
        start() {
            // world.js's own flatten(): floorY >= 0 blanket-fills ONE layer across every chunk, including
            // under the gap -- exactly the solid-looking-but-not-standable-on floor this demo must not have,
            // since camera.setWorld({colliderBVH}) makes the voxel terrain physically irrelevant regardless of
            // what is drawn there. floorY: -1 skips that fill and leaves a clean, fully empty world instead.
            world.flatten({ floorY: -1 });
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
            for (const [x, y, z] of platformCarryVoxelColumns()) world.setVoxel(x, y, z, VOXEL.STONE);

            const w = platformWorldAt(0);
            camera.setWorld({ colliderBVH: w.colliderBVH });
            camera.setMode("fp");
            camera.viewMode = "first";
            camera.position.x = PLATFORM_CARRY_SPAWN.x;
            camera.position.z = PLATFORM_CARRY_SPAWN.z;
            camera.position.y = PLATFORM_CARRY_SPAWN.y + camera._eyeHeight;   // SPAWN.y is the start pad's own flat surface (feet), unlike splat_walk's eye-height convention -- the pad's exact height is known, not something to fall and settle onto.
            camera.yaw = PLATFORM_CARRY_SPAWN.yaw;
            camera.pitch = 0;
            camera._fpOnGround = true;
            camera._fpVelY = 0;

            // The ferry and turntable move and rotate, so (unlike the static pads' voxel stand-in) their
            // visual is a splatWalkWorld.mjs-style splat deck: loaded once, repositioned every tick() via the
            // renderer's own per-layer setPosition/setRotation rather than rebuilt -- see world/
            // platformCarryWorld.mjs's own header for why the collider (no per-instance transform) and the
            // visual (one) use two different techniques for the same moving geometry.
            splatScene.loadParsed(cloudToParsedSplats(slabCloud({ halfExtents: FERRY.halfExtents, n: 400 }), { colorLow: [130, 190, 235], colorHigh: [130, 190, 235] }), "platformCarryFerry", "platformCarryFerry");
            splatScene.loadParsed(cloudToParsedSplats(slabCloud({ halfExtents: TURNTABLE.halfExtents, n: 600 }), { colorLow: [235, 165, 110], colorHigh: [235, 165, 110] }), "platformCarryTurntable", "platformCarryTurntable");
            splatScene.setPosition(w.ferryXform.p[0], w.ferryXform.p[1], w.ferryXform.p[2], "platformCarryFerry");
            splatScene.setPosition(w.turntableXform.p[0], w.turntableXform.p[1], w.turntableXform.p[2], "platformCarryTurntable");

            window._platformCarryState = { time: 0, ferryXform: w.ferryXform, turntableXform: w.turntableXform };

            const hud = document.createElement("div");
            hud.id = "platformCarryHud";
            hud.style.cssText = "position:fixed; top:70px; left:50%; transform:translateX(-50%); z-index:500; " +
                "background:rgba(10,14,20,0.85); border:1px solid #345; border-radius:8px; padding:8px 18px; " +
                "font-family:ui-monospace,monospace; font-size:12px; color:#cde; text-align:center; pointer-events:none;";
            document.body.appendChild(hud);
            window._platformCarryHud = hud;

            const escHandler = (e) => {
                if (e.key === "Escape" && camera.mode === "fp") {
                    camera.setMode("observer");
                    camera.setWorld(world);
                }
            };
            window.addEventListener("keydown", escHandler);
            window._platformCarryEscHandler = escHandler;
        },
        stop() {
            try { if (window._platformCarryEscHandler) window.removeEventListener("keydown", window._platformCarryEscHandler); } catch {}
            window._platformCarryEscHandler = null;
            try { window._platformCarryHud?.remove(); } catch {}
            window._platformCarryHud = null;
            try { splatScene.removeLayer("platformCarryFerry"); } catch {}
            try { splatScene.removeLayer("platformCarryTurntable"); } catch {}
            window._platformCarryState = null;
            camera.setMode("observer");
            camera.setWorld(world);
        },
        tick(dt) {
            const st = window._platformCarryState;
            if (!st) return;

            // The carry itself: while grounded, is the rider's own FEET within either platform's own PREVIOUS
            // (last-resolved-against) footprint? If so, shift them by that platform's frame-to-frame delta
            // BEFORE this frame's own gravity/input pass (already run earlier in the frame by camera.update())
            // gets a chance to integrate on top of it next frame -- the same order tools/ship/
            // platformCarryWorld-selfcheck.mjs's own stepWorld() helper already verified end to end.
            if (camera._fpOnGround) {
                const feet = [camera.position.x, camera.position.y - camera._eyeHeight, camera.position.z];
                let xform = null;
                if (onDeck(feet, st.ferryXform, FERRY.halfExtents)) xform = st.ferryXform;
                else if (onDeck(feet, st.turntableXform, TURNTABLE.halfExtents)) xform = st.turntableXform;
                if (xform) {
                    const nextXform = xform === st.ferryXform ? ferryTransformAt(st.time + dt) : turntableTransformAt(st.time + dt);
                    const carried = carryOnPlatform(feet, xform, nextXform);
                    camera.position.x = carried[0];
                    camera.position.y = carried[1] + camera._eyeHeight;
                    camera.position.z = carried[2];
                }
            }

            st.time += dt;
            const w = platformWorldAt(st.time);
            camera.setWorld({ colliderBVH: w.colliderBVH });
            st.ferryXform = w.ferryXform;
            st.turntableXform = w.turntableXform;
            try {
                splatScene.setPosition(w.ferryXform.p[0], w.ferryXform.p[1], w.ferryXform.p[2], "platformCarryFerry");
                splatScene.setRotation(w.ferryXform.q[3], w.ferryXform.q[0], w.ferryXform.q[1], w.ferryXform.q[2], "platformCarryFerry");
                splatScene.setPosition(w.turntableXform.p[0], w.turntableXform.p[1], w.turntableXform.p[2], "platformCarryTurntable");
                splatScene.setRotation(w.turntableXform.q[3], w.turntableXform.q[0], w.turntableXform.q[1], w.turntableXform.q[2], "platformCarryTurntable");
            } catch {}

            // Fell into the gap -- back to the start pad, same "don't strand the player" safety controller_lab
            // and splat_walk don't need (neither has a bottomless gap) but this demo's whole premise does.
            if (camera.position.y - camera._eyeHeight < PLATFORM_CARRY_RESPAWN_Y) {
                camera.position.x = PLATFORM_CARRY_SPAWN.x;
                camera.position.y = PLATFORM_CARRY_SPAWN.y + camera._eyeHeight;
                camera.position.z = PLATFORM_CARRY_SPAWN.z;
                camera._fpVelY = 0;
                camera._fpOnGround = true;
            }

            const hud = window._platformCarryHud;
            if (hud && camera.mode === "fp") {
                const state = camera.movementAnimState();
                const view = camera.viewMode === "third" ? "Third-person" : "First-person";
                hud.textContent = `${view} · ${state.toUpperCase()} · ${camera._fpOnGround ? "grounded" : "airborne"}`;
            }
        },
    },
    {
        // Round 220 — Voice Commander promoted to builtin. Demonstrates
        // the v218 voice-control work: Web Speech Recognition routed to
        // engine commands (BANG = fire, "spawn bot" = bots.spawnAtPlayer,
        // "next level" = skip exit, "place stone at X Y Z" = setVoxel,
        // "level <desc>" = ollamaLevel.generate). Builds a centered
        // panel showing recognized phrases live.
        id: "voice_lab",
        autoplay: false,   // v459 — needs interaction; excluded from random/auto-play
        label: "VOICE LAB — VOICE → ENGINE COMMANDS",
        terrain: true,   // v452 keep terrain
        hint: "Web Speech Recognition + Web Audio VAD wired to FPS / bots / world",
        // v337 — voice demo welcomes background activity ("cool to see
        // world activity behind the demo I'm running to capture voice")
        isolation: "active",
        controls: [
            "Click 'Start Mic' in the panel to enable",
            "Say 'bang' / 'shoot' / 'fire' / 'pew' → fps.fire()",
            "Say 'spawn bot' / 'spawn a sniper' / 'spawn a heavy'",
            "Say 'clear all enemies'",
            "Say 'place stone at X Y Z' / 'place lava at X Y Z'",
            "Say 'regenerate world'",
            "Say 'level <description>' → generates a new WAD",
            "Say 'next level' → force FPS exit transition (round 220)",
            "Say 'what biome am I in' → speaks current biome",
            "Test without mic: window.voice.test('bang')",
        ],
        start() {
            main.voiceCommander.start();
            // Build a centered status panel (just an overlay; voice
            // input still flows through window.voice.* console API)
            const panel = document.createElement("div");
            panel.id = "voice-lab-panel";
            Object.assign(panel.style, {
                position: "fixed", left: "50%", top: "50%",
                transform: "translate(-50%, -50%)",
                background: "rgba(8,12,24,0.94)",
                border: "1px solid #4a4",
                borderRadius: "8px",
                padding: "20px 28px",
                color: "#cfd",
                fontFamily: "monospace", fontSize: "12px",
                minWidth: "440px",
                zIndex: "8800",
                boxShadow: "0 0 24px rgba(80,255,160,0.20)",
            });
            panel.innerHTML =
                `<div style="color:#4f8; font-size:13px; letter-spacing:1.5px; padding-bottom:8px; border-bottom:1px solid #233; margin-bottom:12px;">🎤 VOICE LAB</div>` +
                `<div style="color:#aab; margin-bottom:10px;">Say a command. Mic indicator is bottom-left.</div>` +
                `<div id="voice-lab-recognized" style="background:#06060c; padding:8px 12px; border-radius:4px; min-height:60px; color:#cfd; margin-bottom:10px;">— waiting —</div>` +
                `<div style="color:#889; font-size:10px;">Try: BANG · SPAWN A SNIPER · NEXT LEVEL · PLACE LAVA AT 5 6 5</div>`;
            document.body.appendChild(panel);
            // Poll voice stats every 200ms for the recognized display
            this._poll = setInterval(() => {
                const s = main.voiceCommander.getStats();
                const el = document.getElementById("voice-lab-recognized");
                if (el) {
                    el.innerHTML =
                        `<div style="color:#fc4;">"${s.lastTranscript || "—"}"</div>` +
                        `<div style="color:#9cf; font-size:10px; margin-top:4px;">last command: <b>${s.lastCommand || "(none)"}</b> · commands run: ${s.commandsRun} · errors: ${s.errors}</div>`;
                }
            }, 200);
            this._panel = panel;
        },
        stop() {
            if (this._poll) { clearInterval(this._poll); this._poll = null; }
            if (this._panel?.parentNode) this._panel.parentNode.removeChild(this._panel);
            this._panel = null;
            main.voiceCommander.stop();
        },
        tick() { /* VoiceCommander handles its own RAF loop */ },
    },
    // v654 — Engine Saga (Star Wars-style opening crawl listing every
    // feature of the engine set). Six chapters; localStorage tracks
    // which one was shown last so each replay opens a different one.
    // User can also pick a chapter directly. Crawl runs ~45-90 seconds
    // depending on chapter length, then auto-advances to the next.
    {
        id: "engine_saga",
        label: "⭐ ENGINE: A SAGA (auto-rotating feature crawl)",
        hint: "every feature of the engine set, presented as a Star Wars opening crawl",
        isolation: "exclusive",
        displayOrder: 1,   // v717 — sorts to position 2 in the demo list
        controls: [
            "Each replay opens the next chapter (rotation persisted in localStorage)",
            "Click any chapter button in the top-left panel to jump directly to it",
            "↻ Restart this chapter — replay the current crawl from the start",
            "After the last line clears the top, the next chapter starts automatically",
        ],
        async start() {
            const mod = await import("../demos/engine_saga/engineSagaDemo.js");
            this._saga = new mod.EngineSagaDemo({ gl, canvas, world, camera });
            this._renderHook = () => this._saga.render();
            main._engineSagaRenderHook = this._renderHook;
        },
        stop() {
            main._engineSagaRenderHook = null;
            try { this._saga?.dispose(); } catch {}
            this._saga = null;
        },
        tick() { /* render handled via _engineSagaRenderHook */ },
    },
    // v653 — Resume FX (portfolio meta-demo). "VBA Developer's resume
    // rendered in the OpenGL engine they built in VBA." Self-contained
    // WebGL2 demo: a textured paper plane with six shader effects (spin,
    // scroll, burn, wave, hologram, tumble). File picker for swapping in
    // a target-employer-specific resume image at runtime.
    {
        id: "resume_fx",
        label: "📄 RESUME FX (portfolio piece)",
        hint: "rendered paper · spin · burn · scroll · wave · hologram · tumble",
        isolation: "exclusive",
        displayOrder: 0,   // v717 — sorts to position 1 in the demo list
        controls: [
            "Effect buttons (top-left panel) — switch between Spin / Scroll / Burn / Wave / Hologram / Tumble / Plain",
            "Load image (top-left panel) — drop in your target-employer resume PNG/JPG",
            "Burn auto-restarts every ~5.5s; other effects loop forever",
        ],
        async start() {
            const mod = await import("../demos/resume_fx/resumeFxDemo.js");
            this._fx = new mod.ResumeFxDemo({ gl, world, camera, canvas });
            this._renderHook = () => this._fx.render();
            main._resumeFxRenderHook = this._renderHook;
        },
        stop() {
            main._resumeFxRenderHook = null;
            try { this._fx?.dispose(); } catch {}
            this._fx = null;
        },
        tick() { /* render handled via _resumeFxRenderHook */ },
    },
    // v343 — Neural Radiance Cache demo. A 3→8→8→3 MLP runs per-fragment
    // on a 16³ grid of cubes, with weights stored in a 131-float data
    // texture. The user can randomize the seed or run live SGD training
    // against a sin·cos·sin target and watch the grid morph as the
    // network converges.
    {
        id: "nrc",
        view: { pitch: 0 },       // it puts its object straight ahead of the camera, as if the camera looked level
        label: "NEURAL RADIANCE CACHE",
        hint: "MLP-per-fragment · GPU-resident weights · live SGD training",
        isolation: "exclusive",   // hide background voxel world for a cleaner demo
        controls: [
            "🎲 Randomize — reseed the MLP weights, watch the field change",
            "🏋 Train on sin·cos·sin — run SGD against a procedural target",
            "WASD + mouse — fly around the grid",
            "Network: 3 (xyz) → 8 → 8 → 3 (rgb), 131 total weights, lives in a R32F texture",
        ],
        start() {
            this._nrc = new NrcDemo({ gl, world, camera });
            // Register a hook so main.js renders it each frame; cleared in stop()
            this._renderHook = () => this._nrc.render();
            main._nrcRenderHook = this._renderHook;
        },
        stop() {
            main._nrcRenderHook = null;
            try { this._nrc?.dispose(); } catch {}
            this._nrc = null;
        },
        tick() { /* render handled via _nrcRenderHook */ },
    },
    // v344 — Flow Matching sampler. 24³ voxel grid, Gaussian noise (x₀)
    // → procedural target (x₁) via Euler or Midpoint integration over the
    // OT path. Per-instance RGBA color buffer streams new state every step.
    // Export to .vx RLE binary at any point.
    {
        id: "flow",
        view: { pitch: 0 },       // it puts its object straight ahead of the camera, as if the camera looked level
        label: "FLOW MATCHING SAMPLER",
        hint: "Euler/Midpoint integration · 24³ voxels · noise → target",
        isolation: "exclusive",
        controls: [
            "Target select — sphere, torus, spiral, random sparse",
            "Integrator — Euler (1st order) vs Midpoint (2nd order)",
            "Steps slider — 8 to 32 integration steps",
            "▶ Play — auto-advance one step every 80ms",
            "⏭ Step — advance one step manually",
            "↺ Reset — re-sample x₀ from N(0, I), regenerate target",
            "💾 .vx — download current state as RLE binary",
        ],
        start() {
            this._flow = new FlowDemo({ gl, world, camera });
            this._renderHook = () => this._flow.render();
            main._flowRenderHook = this._renderHook;
        },
        stop() {
            main._flowRenderHook = null;
            try { this._flow?.dispose(); } catch {}
            this._flow = null;
        },
        tick() { /* render handled via _flowRenderHook */ },
    },
    // v345 — TRELLIS-2 O-Voxel Interceptor (.ovm format). 22-byte
    // sparse-voxel records: int16 coords + float32 shape offsets +
    // uint8 PBR material. Dual-grid instanced rendering with per-voxel
    // surface displacement breaks the rigid Minecraft-grid look.
    // Generators + binary round-trip + file import/export.
    // v346 adds: AO bitmask (8 corners × 4 bits packed in uint32) and
    // PCF shadow mapping (1024² depth FBO + 3×3 PCF in fragment shader).
    {
        id: "ovm",
        view: { pitch: 0 },       // it puts its object straight ahead of the camera, as if the camera looked level
        label: "O-VOXEL · AO · PCF SHADOWS (.ovm)",
        hint: "TRELLIS-2 sparse voxel format · dual-grid · AO bitmask · PCF shadows",
        isolation: "exclusive",
        controls: [
            "Generator select — sphere, torus, rounded box, terrain patch",
            "Smoothness — controls dual-grid offset magnitude",
            "AO toggle — vertex-attribute ambient occlusion (8 corners × 4 bits)",
            "Shadows toggle — 1024² depth FBO with 3×3 PCF",
            "🔄 Regenerate — apply current settings",
            "💾 Export .ovm — download as 22B/node sparse binary",
            "📂 Import .ovm — load any .ovm file (real or synthetic)",
        ],
        start() {
            this._ovm = new OvmDemo({ gl, world, camera });
            this._renderHook = () => this._ovm.render();
            main._ovmRenderHook = this._renderHook;
        },
        stop() {
            main._ovmRenderHook = null;
            try { this._ovm?.dispose(); } catch {}
            this._ovm = null;
        },
        tick() { /* render handled via _ovmRenderHook */ },
    },
    // v347 — P3D! Pixal3D low-VRAM mesh viewer. Output format from the
    // pipeline described in lastai_finally.txt: pixel-aligned 3D
    // reconstruction with cpu_offload_with_hook + float16 + marching cubes
    // on CPU. Format is 12-byte header + float32 verts + uint16 indices.
    {
        id: "p3d",
        view: { pitch: 0 },       // it puts its object straight ahead of the camera, as if the camera looked level
        label: "PIXAL3D MESH (.p3d)",
        hint: "Low-VRAM mesh format · float32 verts + uint16 indices · 12B header",
        isolation: "exclusive",
        controls: [
            "Mesh select — icosphere, UV sphere, torus, twisted ribbon",
            "Auto-rotate — slow Y-axis spin to view silhouette",
            "Wireframe overlay — see triangle topology",
            "🔄 Regenerate — rebuild current mesh",
            "💾 Export .p3d — download as binary",
            "📂 Import .p3d — load any .p3d file (incl. Pixal3D pipeline output)",
            "📍 Place in world — add as world entity via window.p3d.add",
        ],
        start() {
            this._p3d = new P3dDemo({ gl, world, camera });
            this._renderHook = () => this._p3d.render();
            main._p3dRenderHook = this._renderHook;
        },
        stop() {
            main._p3dRenderHook = null;
            try { this._p3d?.dispose(); } catch {}
            this._p3d = null;
        },
        tick() { /* render handled via _p3dRenderHook */ },
    },
    // v350 — MOL! molecular structures. Atoms as instanced icospheres
    // with CPK or pLDDT confidence coloring. Supports import of synthetic
    // generators, .mol binary files, and real .pdb text files.
    {
        id: "mol",
        view: { pitch: 0 },       // it puts its object straight ahead of the camera, as if the camera looked level
        label: "MOLECULAR FIELD (.mol / .pdb)",
        hint: "Atoms as instanced icospheres · CPK / pLDDT coloring · 24 B/atom",
        isolation: "exclusive",
        controls: [
            "Structure — alpha helix, water cluster, DNA duplex",
            "Color mode — CPK (element) or pLDDT (AlphaFold confidence)",
            "Atom size — VDW radius multiplier",
            "Auto-rotate",
            "🔄 Regenerate / 💾 Export .mol / 📂 Import .mol or .pdb",
            "📍 Place in world (via window.mol.add)",
        ],
        start() {
            this._mol = new MolDemo({ gl, camera });
            this._renderHook = () => this._mol.render();
            main._molDemoRenderHook = this._renderHook;
        },
        stop() {
            main._molDemoRenderHook = null;
            try { this._mol?.dispose(); } catch {}
            this._mol = null;
        },
        tick() { /* render handled via _molDemoRenderHook */ },
    },
    // v351 — MTO! medical tomography. Volume samples as instanced cubes
    // shaded by precomputed smooth gradient normals (CT/MRI surface look).
    {
        id: "mto",
        view: { pitch: 0 },       // it puts its object straight ahead of the camera, as if the camera looked level
        label: "MEDICAL TOMOGRAPHY (.mto)",
        hint: "Volume samples · smooth gradient normals · 22 B/sample · CT/MRI surface look",
        isolation: "exclusive",
        controls: [
            "Structure — anatomical shell, long-bone section, torso slab",
            "Color mode — tissue class palette OR greyscale intensity",
            "Auto-rotate",
            "🔄 Regenerate / 💾 Export .mto / 📂 Import .mto",
            "📍 Place in world (via window.mto.add)",
        ],
        start() {
            this._mto = new MtoDemo({ gl, camera });
            this._renderHook = () => this._mto.render();
            main._mtoDemoRenderHook = this._renderHook;
        },
        stop() {
            main._mtoDemoRenderHook = null;
            try { this._mto?.dispose(); } catch {}
            this._mto = null;
        },
        tick() { /* render handled via _mtoDemoRenderHook */ },
    },
    // v353 — WND! fluid/wind field. Volume raymarching through a 3D
    // RGBA32F texture — the only format using this rendering technique.
    {
        id: "wnd",
        view: { pitch: 0 },       // it puts its object straight ahead of the camera, as if the camera looked level
        label: "FLUID FIELD (.wnd)",
        hint: "3D RGBA32F texture · volume raymarching · NetCDF4 / ERA5 pipeline",
        isolation: "exclusive",
        controls: [
            "Field — tornado vortex, jet stream, multi-octave turbulence",
            "Display — magnitude heatmap or vector RGB",
            "Steps — raymarch sample count (16-128)",
            "Density — alpha multiplier for accumulation",
            "Auto-rotate · 🔄 Regen · 💾 Export · 📂 Import",
            "📍 Place in world (via window.wnd.add)",
        ],
        start() {
            this._wnd = new WndDemo({ gl, camera });
            this._renderHook = () => this._wnd.render();
            main._wndDemoRenderHook = this._renderHook;
        },
        stop() {
            main._wndDemoRenderHook = null;
            try { this._wnd?.dispose(); } catch {}
            this._wnd = null;
        },
        tick() { /* render handled via _wndDemoRenderHook */ },
    },
    // v356 — Format showcase. Drops one entity of each of the 5
    // synthesizable formats (P3D, OVM, MOL, MTO, WND) in a pentagon
    // around origin, orbits the camera, and shows live cull+LoD stats
    // for each format. Capstone for the format track (v341-v355).
    {
        id: "showcase",
        label: "FORMAT SHOWCASE — all 5 in one scene",
        hint: "Orbit camera + live cull + LoD stats across P3D/OVM/MOL/MTO/WND",
        isolation: "exclusive",
        controls: [
            "Auto-orbit — slow camera rotation around origin",
            "Orbit speed slider — negative reverses direction",
            "LoD toggle — compare with v355 LoD on vs off",
            "↺ Reset view — return orbit yaw to 0",
            "Live stats: drawn/culled/total + LoD histogram per format",
        ],
        start() {
            this._showcase = new ShowcaseDemo({ gl, camera });
            this._renderHook = () => this._showcase.render();
            main._showcaseDemoRenderHook = this._renderHook;
        },
        stop() {
            main._showcaseDemoRenderHook = null;
            try { this._showcase?.dispose(); } catch {}
            this._showcase = null;
        },
        tick() { /* render handled via _showcaseDemoRenderHook */ },
    },
    // v360 — Snake with "centipede" extension. Classic Snake +
    // multi-hit mushroom obstacles. HTML canvas overlay.
    // v544 — first STANDALONE HTML demo. Runs in its own page (its own WebGL
    // context), so it can't mount into the engine's shared canvas like a normal
    // demo — it opens in a new tab. `external:true` routes it past the in-engine
    // loader (see demoManager.setById); autoplay:false keeps it out of rotation.
    {
        id: "battleship",
        label: "BATTLESHIP 3D  ↗ (new tab)",
        hint: "OPENS A NEW TAB — the 3D naval battleship game lives at battleship3d.html. Drag your fleet onto the grid in YOUR FLEET panel, then click enemy waters to fire.",
        external: true,
        url: "battleship3d.html",
        autoplay: false,
        start() { try { window.open(this.url, "_blank"); } catch {} },
        stop() {},
        tick() {},
    },
    {
        id: "slots",
        label: "SLOTS  \u2197 (new tab)",
        hint: "OPENS A NEW TAB \u2014 a canvas slot machine at slotmachine.html. Three reels, staggered ease-to-stop, payouts + jackpot flair. SPIN or hit Space.",
        external: true,
        url: "slotmachine.html",
        autoplay: false,
        start() { try { window.open(this.url, "_blank"); } catch {} },
        stop() {},
        tick() {},
    },
    {
        id: "pachinko",
        label: "PACHINKO  \u2197 (new tab)",
        hint: "OPENS A NEW TAB \u2014 a canvas pachinko board at pachinko.html. Click up top to drop a ball; it bounces the peg field into a payout slot (edges pay 10x).",
        external: true,
        url: "pachinko.html",
        autoplay: false,
        start() { try { window.open(this.url, "_blank"); } catch {} },
        stop() {},
        tick() {},
    },
    {
        id: "pipboy_models",
        label: "PIP-BOY MODELS  \u2197 (new tab)",
        hint: "OPENS A NEW TAB \u2014 a Three.js viewer for Pip-Boy props at pipboy-models.html. Drop the Sketchfab .glb files into GPU_Assets/pipboy/; pick a model, spin to face the screen forward, copy the placement.",
        external: true,
        url: "pipboy-models.html",
        autoplay: false,
        start() { try { window.open(this.url, "_blank"); } catch {} },
        stop() {},
        tick() {},
    },
    {
        id: "credits",
        label: "END CREDITS  \u2197 (new tab)",
        hint: "OPENS A NEW TAB \u2014 movie-style scrolling end credits at credits.html, crediting the open-source authors + data sources the engine is built on. Space pauses, R restarts.",
        external: true,
        url: "credits.html",
        autoplay: false,
        start() { try { window.open(this.url, "_blank"); } catch {} },
        stop() {},
        tick() {},
    },
    {
        id: "snake",
        label: "SNAKE — centipede extension",
        hint: "classic snake · 4-hit mushroom obstacles spawn every 7 apples",
        isolation: "exclusive",
        controls: [
            "Arrow keys — turn the snake",
            "Apples (red) — eat to grow + 1 point",
            "Mushrooms (orange) — 4 hits to destroy (+5), 1 hit on alive = death",
            "Space — restart after death",
        ],
        start() {
            this._snake = new SnakeDemo({ camera });
            this._renderHook = () => this._snake.render();
            main._snakeDemoRenderHook = this._renderHook;
        },
        stop() {
            main._snakeDemoRenderHook = null;
            try { this._snake?.dispose(); } catch {}
            this._snake = null;
        },
        tick() {},
    },
    // v360 — Tron light cycles. Player vs lookahead-AI; trail collision.
    {
        id: "tron",
        label: "TRON — light cycles",
        hint: "2-cycle Tron · player vs AI · trail-based collision · WASD/arrows",
        isolation: "exclusive",
        controls: [
            "Arrow keys / WASD — turn (180° reverses blocked)",
            "Avoid both trails + walls",
            "Space — start next round after a crash",
            "AI uses lookahead heuristic: prefers straight runway, picks the bigger open side when blocked",
        ],
        start() {
            this._tron = new TronDemo({ camera });
            this._renderHook = () => this._tron.render();
            main._tronDemoRenderHook = this._renderHook;
        },
        stop() {
            main._tronDemoRenderHook = null;
            try { this._tron?.dispose(); } catch {}
            this._tron = null;
        },
        tick() {},
    },
];
