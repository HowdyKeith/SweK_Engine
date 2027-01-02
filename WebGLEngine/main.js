// FILE: main.js
// VERSION: v200 - 506pm baseline + v2.4-v2.12 features integrated
//
// Preserves the v103 wiring (camera/world/renderer/highlight/hud, NetClient,
// CommandRouter, WSBridge, raycast input, window.VOXEL debug API).
// Adds the AI / civilization / GPU heatmap / sim-system / entity-render
// layers on top. Keys added: H heatmap toggle, R sim toggle, E entity-mode
// cycle (solid -> wire -> off).

// v335 — global version constant. Bump on every round so the user can
// confirm which zip is running by reading the STATUS panel or
// `engineVersion()` in the debug console. Single source of truth.
// The notes of the versions before this one are in docs/version-notes-engine.md (moved there whole on 2026-12-30).
const ENGINE_VERSION = "v4956";   // v4956 -- *** ONE CHECK HAD BEEN WRITTEN OVER, FIRST. *** A new check of the garden's fly was given the name of an older one, tools/ship/flyMany-selfcheck.mjs, and took its place on 2026-12-31, and nothing noticed but the date of its report. The old one is back and passes 52 of 52; the new one is tools/ship/flyRoamMany-selfcheck.mjs. *** UPSCALING (claude/affectionate-heisenberg-xi0li2). *** FSR 1 is in the main engine, off until it is chosen: the scene is drawn at two thirds, enlarged and sharpened. FSR 2 is begun: a camera that shifts by parts of a pixel, motion read from depth, a history, things that move by themselves taken back with their box, and wires held still; it is a choice and not the default. In a headset the effects after the scene can run, and nothing of one eye's picture comes from the other's; no headset has been tried. On denoise.html the history that follows the light is on by default for cards like the GTX 1080, where it costs 1.07 times against the 1.10 allowed. *** AVATAR TOWN AND MY TOWN (claude/focused-allen-haxlqm, claude/busy-wozniak-3g5zgb). *** Your own town from the map: people, traffic, lights, a bus to ride, sound, and in through your front door to your scanned rooms, with your real lamps. In Avatar Town an alien garden to plant and breed, which seeds itself by the clock; robots that are the fire brigade and go by the GPU brain's map; a notice board. Each of your computers has one house, on one lawn: two chats had built them, and the panel beside them still says who is behind. The voxel fly has 29 places to look at where three chats had nine, twelve and eight, and sees who comes along a wall; straight from above it still misses too often (8 of 12 passers against 3 allowed). *** THE LIFELIKE FLY. *** On the GTX 1080 its first picture stands after 1.43 s where it took 2.08, a flying one takes 10.1 ms a picture, and it moves lighter in its panel (two of six forecasts of that round missed). *** THE RAIN GARDEN. *** Its fly sits at the limb's end and gets away from below in time in 30 of 40 flights. More than one looming cell was no better, and an eye that gets used to light helped by two flights where three were asked for, so neither is on the page; that eye did end all three false startles. *** THE FLY'S DAY (claude/inspiring-mayer-9mdcut). *** The male sings back to her by his own wiring, on the page. His clock reaches his output and days never run before have the clock's shape; that the DN1p cells carve that day is not borne out, and that they hold his night quiet is (on five days of six). *** THE ESCAPE AND THE EYE'S CELLS (claude/ccr-ca830954-770ho4 and others). *** One circuit trained at every speed copes with slow and fast strikes alike, and does not hold up against a pounce; trained with hands that creep and pounce it learns to be wary, loses 20 of 241,772 strikes in the scene it learned in where it lost 31,817 of 201,514, and is jumpier for it. catch-the-fly has three new flies, the sixth of them this one. One rule, to jump when it looks this big, still does as well. The rounds on LPLC2 and T5 end with one inhibitory input, Li17, that could tell a disc that appears from one that grows, by its wiring alone. *** CHECKS. *** Thirty-six slow ones ask for what they wait for and do not pause, and about 28 more now run at every release. *** UNCHECKED, SAID PLAINLY. *** FSR in a picture a person judged; any headset; the joined town with friends in it. The tree stands at 3596 gates.
// v1986 — deterministic repro: parse ?seed/?cam/?preset NOW and apply the seed BEFORE any generator reads
// worldSeed (applySeedEarly writes the same localStorage key synchronously). Camera is applied later, after
// the camera object + spawn logic exist. window.repro exposes link()/params for capturing the current spot.
const _reproParams = (typeof window !== "undefined") ? reproParams.parseReproParams() : { seed: null, cam: null, preset: null };
if (typeof window !== "undefined") {
    try { if (_reproParams.seed != null) localStorage.setItem("voxelengine.worldSeed_v1", String(_reproParams.seed | 0)); } catch {}
    reproParams.applySeedEarly(_reproParams);
    window.repro = {
        params: () => _reproParams,
        link: () => reproParams.buildReproLink(window.camera),
        presets: () => reproParams.listPresets(),
        copy: () => { const u = reproParams.buildReproLink(window.camera); try { navigator.clipboard.writeText(u); } catch {} console.log("[repro] " + u); return u; },
    };
}
if (typeof window !== "undefined") {
    window.ENGINE_VERSION = ENGINE_VERSION;
    try { document.title = "SweK Engine " + ENGINE_VERSION; } catch {}   // never stale — tracks the build
    window.engineVersion = () => ENGINE_VERSION;
    // v1507 — follow the server across updates. If the bridge comes back on a HIGHER version (an
    // update applied while this page was open — including a silent poller/fleet apply), reload onto
    // it. Only-on-higher avoids a false reload during the brief restart-down window. Combined with
    // the launcher skipping a duplicate tab on update, an open page becomes the one current page.
    try {
        const _loadedV = parseInt(((ENGINE_VERSION.match(/v?(\d+)/) || [])[1]) || "0", 10);
        if (_loadedV) setInterval(() => {
            fetch("/package/info", { cache: "no-store" }).then(r => r.json()).then(info => {
                const m = String((info && info.version) || "").match(/v?(\d+)/);
                const v = m ? parseInt(m[1], 10) : 0;
                if (v && v > _loadedV) { try { console.log("[swek] server is now v" + v + " (was v" + _loadedV + ") — reloading onto the new build"); } catch {} location.reload(); }
            }).catch(() => {});
        }, 20000);
    } catch {}
    // v969 — benign-noise classifier. These are "an OPTIONAL service isn't
    // running" or "benign skip" messages — expected, not failures. Debug views,
    // the console mirror, and the perf monitor use this to avoid raising an
    // alarm (red) for them. Extend window._benignPatterns to add more.
    window._benignPatterns = [
        /OllamaDiffuser|ollamadiffuser|:9000\/api\/(tags|health)/i,   // diffuser not running (optional)
        /\/ha\/states|502 \(Bad Gateway\)|Bad Gateway/i,              // Home Assistant not reachable (optional)
        /:8765\/assets|assets\/events|AssetLibraryPanel.*(event stream|SSE)/i, // asset server down (optional)
        /ERR_CONNECTION_REFUSED|net::ERR_/i,                          // optional local service offline
        /no default export, skipped/i,                               // benign demo-loader skip
        /intro\.mp4.*404|404 \(Not Found\).*(intro|ogre_boat_carrier)/i, // missing optional media
        /AudioContext was not allowed to start/i,                    // benign until a user gesture
        /message channel closed before a response/i,                 // benign extension noise
        // v1611 — more known-benign noise so the avatar stays calm for "an optional thing isn't here" cases:
        /showcase\.json|404 \(Not Found\).*showcase/i,               // no showcase allowlist in this tree (dev)
        /Permissions policy violation|unload is not allowed/i,       // benign jQuery unload-handler warning
        /willReadFrequently/i,                                       // Canvas2D perf HINT, not an error
        /KPop LISTENER\] loaded undefined clips/i,                   // cosmetic listener log
        /comfyui\/system_stats|ComfyUI.*not reachable/i,             // ComfyUI not running (optional)
        /:1984\/api\/frame\.jpeg|go2rtc/i,                           // camera proxy off (optional)
    ];
    window._benignError = (text) => { try { return window._benignPatterns.some(re => re.test(String(text || ""))); } catch { return false; } };
    // v856 — detect version bump on load and fire engine:roundShipped
    // once. The v849 Twitch broadcast hook + v855 audio cue (feed
    // fanfare) listen for this. Suppresses repeat fires by storing
    // the last-seen version in localStorage. First load on a fresh
    // browser doesn't fire (no baseline to compare against).
    try {
        const KEY = "voxelEngine.lastShippedVersion";
        const last = localStorage.getItem(KEY);
        if (last && last !== ENGINE_VERSION) {
            // Defer dispatch until after the page is fully loaded so
            // listeners (window.twitch.announce, audio cues) are wired.
            setTimeout(() => {
                try {
                    window.dispatchEvent(new CustomEvent("engine:roundShipped", {
                        detail: { round: ENGINE_VERSION, prev: last },
                    }));
                } catch {}
            }, 2500);
        }
        localStorage.setItem(KEY, ENGINE_VERSION);
    } catch {}
}

// ---- Their original imports (unchanged) ------------------------------
import { startup1, startup2, startup3, startup4 } from "./main/startup.mjs";
import { worldTools1, worldTools2, worldTools3, worldTools4 } from "./main/worldTools.mjs";
import { picture1, picture2 } from "./main/picture.mjs";
import { weather1, weather2 } from "./main/weather.mjs";
import { peers1, peers2 } from "./main/peers.mjs";
import { creatures1, creatures2, creatures3 } from "./main/creatures.mjs";
import { assets1, assets2 } from "./main/assets.mjs";
import { demoModes } from "./main/demoModes.mjs";
import { kaiju1, kaiju2, kaiju3 } from "./main/kaiju.mjs";
import { agents } from "./main/agents.mjs";
import { playing1, playing2, playing3, playing4, playing5 } from "./main/playing.mjs";
import { settings1, settings2, settings3 } from "./main/settings.mjs";
// 2026-12-30 -- what the files in main/ read and set of this one: each name is the variable itself, now, and not what it held when they were called.
const main = {
    get _csPlayerHasKit() { return _csPlayerHasKit; }, set _csPlayerHasKit(v) { _csPlayerHasKit = v; },
    get _currentVizTimer() { return _currentVizTimer; }, set _currentVizTimer(v) { _currentVizTimer = v; },
    get _engineSagaRenderHook() { return _engineSagaRenderHook; }, set _engineSagaRenderHook(v) { _engineSagaRenderHook = v; },
    get _fdCamPitch() { return _fdCamPitch; }, set _fdCamPitch(v) { _fdCamPitch = v; },
    get _fdCamX() { return _fdCamX; }, set _fdCamX(v) { _fdCamX = v; },
    get _fdCamY() { return _fdCamY; }, set _fdCamY(v) { _fdCamY = v; },
    get _fdCamYaw() { return _fdCamYaw; }, set _fdCamYaw(v) { _fdCamYaw = v; },
    get _fdCamZ() { return _fdCamZ; }, set _fdCamZ(v) { _fdCamZ = v; },
    get _floodTimer() { return _floodTimer; }, set _floodTimer(v) { _floodTimer = v; },
    get _flowRenderHook() { return _flowRenderHook; }, set _flowRenderHook(v) { _flowRenderHook = v; },
    get _kaijuGoreOn() { return _kaijuGoreOn; }, set _kaijuGoreOn(v) { _kaijuGoreOn = v; },
    get _lavaTimer() { return _lavaTimer; }, set _lavaTimer(v) { _lavaTimer = v; },
    get _molDemoRenderHook() { return _molDemoRenderHook; }, set _molDemoRenderHook(v) { _molDemoRenderHook = v; },
    get _mtoDemoRenderHook() { return _mtoDemoRenderHook; }, set _mtoDemoRenderHook(v) { _mtoDemoRenderHook = v; },
    get _nrcRenderHook() { return _nrcRenderHook; }, set _nrcRenderHook(v) { _nrcRenderHook = v; },
    get _ovmRenderHook() { return _ovmRenderHook; }, set _ovmRenderHook(v) { _ovmRenderHook = v; },
    get _p3dRenderHook() { return _p3dRenderHook; }, set _p3dRenderHook(v) { _p3dRenderHook = v; },
    get _quakeShake() { return _quakeShake; },
    get _rainHydroTimer() { return _rainHydroTimer; }, set _rainHydroTimer(v) { _rainHydroTimer = v; },
    get _resumeFxRenderHook() { return _resumeFxRenderHook; }, set _resumeFxRenderHook(v) { _resumeFxRenderHook = v; },
    get _rigYawOffset() { return _rigYawOffset; }, set _rigYawOffset(v) { _rigYawOffset = v; },
    get _riverTimer() { return _riverTimer; }, set _riverTimer(v) { _riverTimer = v; },
    get _setLavaEnabled() { return _setLavaEnabled; },
    get _setWaterfalls() { return _setWaterfalls; },
    get _showcaseDemoRenderHook() { return _showcaseDemoRenderHook; }, set _showcaseDemoRenderHook(v) { _showcaseDemoRenderHook = v; },
    get _snakeDemoRenderHook() { return _snakeDemoRenderHook; }, set _snakeDemoRenderHook(v) { _snakeDemoRenderHook = v; },
    get _tronDemoRenderHook() { return _tronDemoRenderHook; }, set _tronDemoRenderHook(v) { _tronDemoRenderHook = v; },
    get _waterfallTimer() { return _waterfallTimer; }, set _waterfallTimer(v) { _waterfallTimer = v; },
    get _watershedTimer() { return _watershedTimer; }, set _watershedTimer(v) { _watershedTimer = v; },
    get _wndDemoRenderHook() { return _wndDemoRenderHook; }, set _wndDemoRenderHook(v) { _wndDemoRenderHook = v; },
    get _WORLD_SEED() { return _WORLD_SEED; },
    get aiManager() { return aiManager; },
    get bloomPass() { return bloomPass; }, set bloomPass(v) { bloomPass = v; },
    get botManager() { return botManager; },
    get csBotManager() { return csBotManager; },
    get csRoundManager() { return csRoundManager; },
    get DEMO_MODES() { return DEMO_MODES; },
    get demoManager() { return demoManager; },
    get dungeonDemo() { return dungeonDemo; },
    get dynamicGridRadius() { return dynamicGridRadius; }, set dynamicGridRadius(v) { dynamicGridRadius = v; },
    get ejectSequence() { return ejectSequence; },
    get eroDrops() { return eroDrops; }, set eroDrops(v) { eroDrops = v; },
    get eroRadius() { return eroRadius; }, set eroRadius(v) { eroRadius = v; },
    get flLevel() { return flLevel; }, set flLevel(v) { flLevel = v; },
    get flMode() { return flMode; }, set flMode(v) { flMode = v; },
    get floodFlowRate() { return floodFlowRate; }, set floodFlowRate(v) { floodFlowRate = v; },
    get flRadius() { return flRadius; }, set flRadius(v) { flRadius = v; },
    get flVolume() { return flVolume; }, set flVolume(v) { flVolume = v; },
    get fpsAutopilot() { return fpsAutopilot; },
    get fpsShooter() { return fpsShooter; },
    get fsr1Pass() { return fsr1Pass; }, set fsr1Pass(v) { fsr1Pass = v; },
    get fsr2Pass() { return fsr2Pass; }, set fsr2Pass(v) { fsr2Pass = v; },
    get fxaaPass() { return fxaaPass; }, set fxaaPass(v) { fxaaPass = v; },
    get hitReactionSystem() { return hitReactionSystem; },
    get kaijuManager() { return kaijuManager; },
    get kaijuMode() { return kaijuMode; },
    get kaijuSandbox() { return kaijuSandbox; },
    get lavaDmgAmt() { return lavaDmgAmt; }, set lavaDmgAmt(v) { lavaDmgAmt = v; },
    get lavaDmgOn() { return lavaDmgOn; }, set lavaDmgOn(v) { lavaDmgOn = v; },
    get meshPP() { return meshPP; },
    get missileSystem() { return missileSystem; },
    get ogreScenario() { return ogreScenario; },
    get phosphorPass() { return phosphorPass; }, set phosphorPass(v) { phosphorPass = v; },
    get projectileManager() { return projectileManager; },
    get rainDrops() { return rainDrops; }, set rainDrops(v) { rainDrops = v; },
    get remotePlayers() { return remotePlayers; },
    get riverCarve() { return riverCarve; }, set riverCarve(v) { riverCarve = v; },
    get router() { return router; },
    get smaaPass() { return smaaPass; }, set smaaPass(v) { smaaPass = v; },
    get tintFX() { return tintFX; },
    get tvOverlay() { return tvOverlay; }, set tvOverlay(v) { tvOverlay = v; },
    get tvWall() { return tvWall; }, set tvWall(v) { tvWall = v; },
    get visionModes() { return visionModes; },
    get voiceCommander() { return voiceCommander; },
    get voxelDebris() { return voxelDebris; },
    get waterfallR() { return waterfallR; }, set waterfallR(v) { waterfallR = v; },
    get waterRenderer() { return waterRenderer; },
    get weaponSystem() { return weaponSystem; },
    get weather() { return weather; },
    get weatherSystem() { return weatherSystem; },
};
import { Camera }         from "./camera/camera.js";
import { VOXEL }          from "./world/voxelFormat.js";
import { buildControllerLabWorld, controllerLabVoxelColumns, SPAWN as CONTROLLER_LAB_SPAWN } from "./world/controllerLabWorld.mjs";   // task board #13's live demo
import { buildSplatWalkWorld, cloudToParsedSplats, SPLAT_WALL_LOOK, SPAWN as SPLAT_WALK_SPAWN } from "./world/splatWalkWorld.mjs";   // task board #83's live demo
import { voxelizeSplats, captureLevel } from "./world/splatVoxelWorld.mjs";   // the splat-collision round's live demo (splat_voxel_walk)
import { platformWorldAt, ferryTransformAt, turntableTransformAt, onDeck, platformCarryVoxelColumns,
         FERRY, TURNTABLE, SPAWN as PLATFORM_CARRY_SPAWN, RESPAWN_Y as PLATFORM_CARRY_RESPAWN_Y } from "./world/platformCarryWorld.mjs";   // task board #84's live demo
import { carryOnPlatform } from "./physics/character/capsuleCollide.mjs";
import { slabCloud } from "./physics/splat/splatMesh.mjs";
import * as reproParams  from "./engine/reproParams.js";   // v1986 — ?seed/?cam/?preset deterministic repro
import { makeGamepadInput } from "./input/gamepadInput.js";   // v1409 — XInput / gamepad
import { VoxelWorld, WATER_LEVEL } from "./world/world.js";
import { ChunkStreamer }  from "./world/ChunkStreamer.js";    // round 332
// PATCH-B2c -- legal attack sets for the GPU brain snapshot (single
// source of truth shared with KaijuManager's suggestion validation)
import { availableAttacksFor } from "./world/kaijuAttacks.js";   // KAIJU_ATTACKS already imported below (round 50 line)
// PATCH-B2e -- civ retaliation bolts (defense mechanism for the civ-defense policy)
import { civRetaliation } from "./simulation/civRetaliation.js";
import { JobWatermark }   from "./ui/jobWatermark.js";        // round 335
import { VisibilityManager } from "./engine/VisibilityManager.js"; // round 337
import { FrameDirty } from "./engine/frameDirty.js";   // v4174 -- dirty-flag rendering
import { XRSessionManager, describeSupport } from "./engine/xrSession.mjs";   // v4179 -- WebXR
import { postPlanFor } from "./engine/xrPost.mjs";                            // v4212 -- the post chain, per eye
import { XRInputTracker, BUTTON } from "./engine/xrInput.mjs";                // v4212 -- controllers
import { Locomotion } from "./engine/xrLocomotion.mjs";                       // v4219 -- the sticks move you
import { DeviceGravity } from "./input/deviceGravity.mjs";                   // v4230 -- the phone's tilt, as a direction
import * as haptics from "./ui/hapticsPlay.js";                               // v4213 -- something to answer a press with
import * as hapticEffects from "./ui/haptics.mjs";                            // v4213 -- the vocabulary itself, for .names()
import { Timeline, clip as tlClip, validateClips } from "./fx/timeline.mjs";  // v4215 -- sequence effects over time
import { report as frameDirtyReport, census as frameDirtyCensus } from "./engine/frameDirtyCensus.mjs";   // v4183
import { domAnimationProbe, domAnimationStatus } from "./ui/domAnimate.js";   // v4191 -- the DOM is a source too
import { InstallPanel }   from "./ui/installPanel.js";        // round 338
import { installAdsb }    from "./ui/adsbLayer.js";           // v1113 — live ADS-B aircraft overlay
import "./ui/boxDoor.js";                                     // 2026-12-27 -- globalThis.boxDoor: another SweK box is asked through this page's own bridge
import { installPeerRadar } from "./ui/peerRadar.js";          // v1510 — network/presence radar (SweK peers + entities)
import { mountDockedGauges } from "./ui/dockedGauges.js";      // v1612 — top-center SVG gauge dock (under the compass)
import { mountPeerCameo }   from "./ui/peerCameo.js";          // v1613 — visiting-avatar cameo for peer announcements (low disk, etc.)
import cloudPeer            from "./ui/cloudPeer.js";          // v1617 — WebRTC P2P to remote boxes/users via the cloud rendezvous (signaling only)
import { installPlaneMesh } from "./ui/planeMeshLayer.js";    // v1447 — 3D aircraft meshes (procedural + user .glb)
import { installOrbitPass } from "./ui/orbitPassLayer.js";     // v4134 — satellites for the arrival to pass through
import { installArrivalLayers } from "./ui/arrivalLayers.js";  // v4134 — satellites -> aircraft, keyed on camera altitude
import { installWled }    from "./ui/wledLayer.js";           // v1115 — WLED reactive lighting
import "./ui/ogreCommandPanel.js";                            // v1486 — OGRE fused sensor-view command panel (window.ogreCommandPanel)
import { installPresenceWire } from "./ui/presenceWire.js";   // v1301 — HA presence -> engine reactions
import { installStt }     from "./ui/sttLayer.js";            // v1118 — local Whisper voice loop
import { installWake }    from "./ui/wakeWord.js";            // v1120 — hands-free wake word
import "./ui/minitabLayout.js";                               // v1325 — edge-anchored minitab stacking + move mode
import "./ui/updateChecker.js";                               // v923 — weekly tool/model update check (self-inits window.updates)
import "./ui/avatarPublish.js";                               // v927 — publish current avatar to the bridge (phone mini-avatar mirrors it)
import "./ui/openUrlListener.js";                             // v933 — let the phone push a URL to this engine page (overlay/tab/download)
import "./ui/tvOverlay.js";                                   // v937 — push notifications to a TvOverlay Android-TV app (engine→bridge→REST; no VBA)
import avatarRegistry from "./ui/avatarRegistry.js";          // v1016 clean-house: per-avatar rename + missing-file memory
import selfieGallery from "./ui/selfieGallery.js";            // v1018 — duo/solo selfie gallery
import "./ui/tasker.js";                                      // v939 — trigger Tasker on the phone/Android VM (engine→bridge→Tasker HTTP/Join/MQTT/AutoRemote)
import "./ui/taskerInbound.js";                                 // v941 — engine reacts to inbound phone/Tasker events (AutoNotification/AutoVoice) via poll + rule map
import "./ui/engineBusy.js";                                   // v946 — CSS-animated "interlude" overlay to cover unavoidable engine stalls (survives main-thread block)
import "./ui/genScheduler.js";                                 // v948 — engine drains the bridge-held generation queue (one voxel gen at a time → auto-ingests to the asset library)
import "./ui/spawnRelay.js";                                   // v949 — engine drains the spawn relay: a standalone library page can push an asset id → engine spawns it via window.spawnAssetFromLibrary
import { parseSplatFile } from "./engine/splatParser.js";     // round 341
import { SplatRenderer }  from "./engine/SplatRenderer.js";   // round 341
import { writePly, writeSplat, fromShaderConvention } from "./engine/plyWriter.mjs";   // v4195 -- the export half
import { fetchWithProgress } from "./net/fetchProgress.js";        // v4199 -- the loaders reported nothing
import { disintegrate } from "./ui/domDisintegrate.js";            // v4199 -- a DOM element into particles
import { liquefyElement } from "./ui/domLiquefy.js";                 // v4202 -- a DOM element you can smudge
import { REACHED_SOURCES, LICENCE_TEXTS, describeSource, severityOf, SEVERITY_NAMES,
         codropsDrift } from "./world/reachedLicences.mjs";   // v4203 -- what was read and not taken
import { makeTransitionPass } from "./render/transitionPass.js";      // v4204 -- GL Transition spec v1
import { validateTransition, parseTransition } from "./render/transitionSpec.mjs";
import { launchAngles, maxRange, maxRangeDrag, reachable, solveElevation, flyShell,
         leadMoving, GRAVITY } from "./physics/ballistics.mjs";   // v4205 -- shells that fall
import { handWeights, blindWeights, untunedWeights, chooseShot } from "./brain/navalPolicy.mjs";
import { duel, series } from "./brain/navalDuel.mjs";                 // v4206 -- brain vs brain
import { validateWgsl, parseWgsl, DEFAULT_LIMITS, LIMITS_PROVENANCE,
         LIMITS as WGSL_LIMITS } from "./render/wgslSpec.mjs";      // v4207 -- check WGSL before you compile it
import { launch as launchShell, burst as burstShell, stepStars, PATTERN_NAMES,
         PATTERNS, centroid, spreadRadius } from "./world/fireworkShell.mjs";  // v4209 -- shells, not particles
import { solve, sensitivity } from "./math/inverseSolve.mjs";      // v4201 -- invert any pure function
import { NrcDemo }        from "./demos/nrc/nrcDemo.js";      // round 343
import { FlowDemo }       from "./demos/flowMatching/flowDemo.js"; // round 344
import { OvmDemo }        from "./demos/ovm/ovmDemo.js";      // round 345
import { P3dDemo }        from "./demos/p3d/p3dDemo.js";      // round 347
import { KAIJU_ATTACKS, KIND_TO_ATTACK }  from "./world/kaijuAttacks.js";   // round 50 - console testing; v534 — weather strike
import { CaveDwellerSpawner } from "./world/caveDwellerSpawns.js";   // cave dwellers — populate carved cave voids
import { box3d } from "./physics/box3d/box3dLoader.js";              // v2259 — rigid-body destruction (WASM, opt-in)
import { createSceneFromLoader } from "./physics/kaijuBox3dScene.js";// v2259 — box3d city scene for the kaiju
import { packBodies, applyBodies, lockstepStatus } from "./physics/box3dNet.js"; // v2260 — fleet-share the destruction
// v882 — expose so external systems (cape-shield damage scaling) can look up per-attack damage values
if (typeof window !== "undefined") { window.KAIJU_ATTACKS = KAIJU_ATTACKS; window.KIND_TO_ATTACK = KIND_TO_ATTACK; }
import { AudioManager }   from "./engine/AudioManager.js";
import { installFavicon } from "./engine/favicon.js";       // round 43
import { DebugConsole }   from "./ui/debugConsole.js";
import { PlayerCombat }   from "./simulation/PlayerCombat.js";
import { CentipedeArcade } from "./simulation/CentipedeArcade.js";   // v611 — arcade gameplay layer for the centipede demo
import { MechCockpit }    from "./ui/MechCockpit.js";
import { EjectSequence }  from "./simulation/EjectSequence.js";
import { WeaponSystem }   from "./simulation/WeaponSystem.js";
import { getSystemPerf }  from "./ui/SystemPerfMonitor.js";  // round 263
import { installGlobalClamp } from "./simulation/cameraClamp.js"; // round 266
import { installGlobalSafeMove, safeMoveCamera, findSafePosition } from "./simulation/cameraSafety.js"; // round 379
import { MissileSystem }  from "./simulation/MissileSystem.js";
import { EnergyShield }   from "./simulation/EnergyShield.js";
import { BountyShop }     from "./ui/BountyShop.js";
import { WorldPersistence } from "./world/WorldPersistence.js";
import { BiomeMap } from "./world/biomeMap.js";
import { BiomePainter } from "./world/biomePainter.js";
import { GridFloor } from "./world/gridFloor.js";   // v965 — bare grid-plane blank world
import { BiomeAmbience } from "./world/biomeAmbience.js";   // round 214
import { BiomeTour } from "./world/biomeTour.js";   // round 29 (v766)
import { BiomeDecorPool } from "./world/biomeDecorPool.js"; // round 214
import { CaveCarver } from "./world/caveCarver.js";
import { getWorldSeed, ensureSeeded } from "./engine/worldSeed.js";   // round 359
import { RuinPlacer } from "./world/ruinPlacer.js";
import { VoxelRenderer, voxelColor }  from "./render/voxelrenderer.js";
import { acquireGL, probeGpuString, showGLUnavailable } from "./render/glBootstrap.js";   // v2777 - defensive GL + leak-free GPU probe
import { Vegetation }     from "./render/vegetation.js";       // v418 — instanced grass
import { MossPatches }    from "./render/mossPatches.js";      // v4076 — instanced moss, on stone/dirt tops
import { RootArchLandmark } from "./render/rootArchLandmark.js"; // v4077 — one procedural root/arch, placed once
import { WadBillboardRenderer } from "./render/wadBillboardRenderer.js"; // v419 — Doom sprites
import { AquariumTankRenderer } from "./render/aquariumTank.js";        // v421 — glass + caustics
import { GPUParticles }    from "./render/GPUParticles.js";   // v401
import { VoxelHighlight } from "./render/voxelhighlight.js";
import { HUD }            from "./ui/hud.js";
import { raycastVoxel }   from "./world/raycast.js";

import { NetClient }     from "./net/netClient.js";
import { CommandRouter } from "./core/commandRouter.js";
import { WSBridge }      from "./bridge/wsBridge.js";

import { VoxelDebrisSystem } from "./world/voxelDebrisSystem.js";
import { TintFX } from "./simulation/tintFX.js";
import { FloatingDebris } from "./world/floatingDebris.js";
import { VortexSystem } from "./world/vortexSystem.js";
import { initRemoteControl } from "./ui/remoteControl.js";
import { initPhoneConnectQR } from "./ui/phoneConnectQR.js";
import { DebrisRenderer }    from "./render/debrisRenderer.js";
import { ScreenWallRenderer } from "./render/screenWallRenderer.js";
import { CivilizationMarkerRenderer } from "./render/civilizationMarkerRenderer.js";
import { KaijuMarkerRenderer }        from "./render/kaijuMarkerRenderer.js";
import { expandStructures }  from "./world/structureBuilder.js";

import { CameraPanel } from "./ui/cameraPanel.js";
import "./ui/assetsFolder.js";   // v1491 — global local-assets-folder picker + first-run prompt
import "./ui/netDiag.js";        // v1495 — SweK<->SweK network diagnostic + first-run firewall prompt
import "./ui/engineUpdate.js";   // v1498 — engine self-update prompt + apply + restart
import "./ui/confirmToast.js";   // v1499 — reusable in-engine yes/no toast (auto-confirm)
import { DemoMenu }    from "./ui/demoMenu.js";
import { CivilizationPanel } from "./ui/civilizationPanel.js";
import { FirstRunModal } from "./ui/firstRunModal.js";
import { AssetMenu } from "./ui/assetMenu.js";
import { TreeSpawner } from "./world/treeSpawner.js";
import { ProjectileManager } from "./simulation/ProjectileManager.js";
import { SkyRenderer } from "./render/skyRenderer.js";
import { gameRainbow, RAIN_OF } from "./render/rainbowScene.js";
import { gameWet } from "./render/wetGround.mjs";
import { ParticleSystem } from "./render/particleSystem.js";
import { LavaEmberEmitter, ImpactBurstEmitter, MemoryShimmerEmitter } from "./render/particleEmitters.js";
import { SpriteAtlas } from "./render/spriteAtlas.js";
import { BloomPass } from "./render/bloomPass.js";
import { PhosphorPass } from "./render/phosphorPass.js";
import { FxaaPass } from "./render/fxaaPass.js";
import { Fsr1Pass } from "./render/fsr1Pass.js";
import { Fsr2Pass } from "./render/fsr2Pass.js";
import { bonesIn, seeMore, seeScene } from "./render/fsr2Movers.js";
import { SmaaPass } from "./render/smaaPass.js";   // 2026-11-22: SMAA 1x, the anti-aliasing slot's other occupant
import { makeSwiftShaderPass, swiftShaderNames, KNOBS as SWIFT_KNOBS, DEFAULT_KNOBS as SWIFT_DEFAULTS } from "./render/swiftShaderPass.js";   // v4169
import { RunnerPanel } from "./ui/runnerPanel.js";   // v4169
import * as SWIFT_CPU from "./render/swiftShaderModel.mjs";   // v4169 -- the CPU reference, as the no-GPU fallback
import { makeGrassMaterial, GRASS_UNIFORM_DEFAULTS, SLOPE_CULL, SLOPE_SHOULDER } from "./render/grassField.js";   // v4172
import * as GRASS_CPU from "./render/grassModel.mjs";   // v4172
import * as SECP from "./physics/crypto/secp256k1.mjs";   // v4172
import * as BTCADDR from "./physics/crypto/bitcoinAddress.mjs";   // v4172
import { ShadowPass } from "./render/shadowPass.js";   // round 43k
import { TurretRenderer } from "./render/turretRenderer.js";   // round 43r
import { GraphicsSettings } from "./ui/graphicsSettings.js";   // round 43l
import { SettingsHub, buildSettingsSchema, describeSettingsSchema, applySettingsValue } from "./ui/settingsHub.js";
import { mountUpscalerSwitch, canvasScaleFor, renderScaleFor } from "./ui/upscalerSwitch.mjs";   // the render pages' shared upscaler switch, here a render scale  // v433 + v850
import { mountLocalMlxPanel } from "./ui/localMlxPanel.js";  // v4036 -- pulled out of this file's own schema so server.html can host the same control
import { CloudLayer } from "./render/cloudLayer.js";  // v438
import { UnderwaterCaustics } from "./render/underwaterCaustics.js";  // v453
import { parseSchematic, loadSchematicIntoWorld } from "./world/schematicLoader.js";  // v456
import { writeSchem, MC_NAME_FOR } from "./world/schematicWriter.js";  // v4259 -- the other half: voxels OUT as a .schem
import { VideoFrameSource, framePlan, agreement, driftProfile, calibrateFps, decodeFrameIndex, digest } from "./render/videoFrames.mjs";  // v4260 -- a video file as a REPRODUCIBLE input
import { census as effectCensus, PASSES as EFFECT_PASSES } from "./render/effectLegibility.mjs";  // v4261 -- what each pass destroys
import { parseLego } from "./world/legoLoader.js";  // v457 — LDraw LEGO
import { ModLoader } from "./world/modLoader.js";
import { PlayerEnergy } from "./simulation/PlayerEnergy.js";
import { PlayerEnergyHUD } from "./ui/playerEnergyHUD.js";
import { WeatherSystem } from "./simulation/WeatherSystem.js";
import { AtmosphereSystem } from "./atmosphere/AtmosphereSystem.js";
import { CloudVolume } from "./render/CloudVolume.js";   // v1278 — volumetric cloud layer
import { KaijuPanel }        from "./ui/kaijuPanel.js";
import { Toaster }           from "./ui/toaster.js";
import { ToastTestMenu }     from "./ui/toastTestMenu.js";  // round 48
import { AIBrainPanel }      from "./ui/aiBrainPanel.js";   // round 51
import { EyeToggle }         from "./ui/eyeToggle.js";      // round 57
import { TamagotchiView }    from "./ui/TamagotchiView.js";
// PerfHUD (v413) is imported dynamically below so a stale/missing file
// can never block engine boot — it's a non-essential overlay.
import { ListenerMenu }      from "./ui/listenerMenu.js";   // round 43o
import { AssetGallery }      from "./ui/assetGallery.js";   // round 43s
import { PSConsole }         from "./ui/psConsole.js";       // round 118
import { KaijuStaminaHud }   from "./ui/kaijuStaminaHud.js";  // round 124
import { RemotePlayers }     from "./multiplayer/remotePlayers.js";  // round 129
import * as spectatorCast    from "./ui/spectatorCast.js";  // round 182
import { NarrativeBox }      from "./ui/narrativeBox.js";   // round 42
import { SunFlare }          from "./ui/SunFlare.js";
import { OgreScenario }      from "./simulation/OgreScenario.js";
import { SnowOgrePlow, SNOW_OGRE_LOADOUT } from "./simulation/SnowOgre.js";
import { TestMePanel }       from "./ui/testMePanel.js";
import { lightningStrike, pickStrike } from "./simulation/Thunderstorm.js";
import { OgreHUD }            from "./ui/OgreHUD.js";
import { OgreBuyPanel }       from "./ui/OgreBuyPanel.js";
import { OgreLauncher }       from "./ui/OgreLauncher.js";
import { Dock }        from "./ui/dockSystem.js";
import { applyDemoMenus, setDemoMenuRefs } from "./ui/demoMenus.js";  // v598 — per-demo contextual rail
import { mountHaInfoPanel } from "./ui/haInfoPanel.js";               // v600 — persistent HA info panel
import { mountShieldDebugPanel } from "./ui/shieldDebugPanel.js";     // v679 — remote-debug for Nvidia Shield
import { mountRokuRemotePanel }  from "./ui/rokuRemotePanel.js";       // v742 — Roku ECP remote panel
import { mountGithubPanel }      from "./ui/githubPanel.js";          // v1128 — GitHub manager minitab
import { mountBooklorePanel }    from "./ui/booklorePanel.js";        // v1135 — BookLore library minitab
import { mountComicPanel }       from "./ui/comicPanel.js";            // v1138 — built-in .cbz/.cbr comic viewer
import { mountPrintingPressPanel } from "./ui/printingPressPanel.js";   // v1136 — Printing Press agent-CLI catalog
import { mountAgentCookiePanel } from "./ui/agentCookiePanel.js";       // v1136 — AgentCookie (macOS) cookie sync
// v696 — kaggleInfoPanel removed (merged into Kaggle Lab). Import dropped;
// stub file kept at ui/kaggleInfoPanel.js so any old import paths fail
// gracefully with a deprecation message.
import { mountAssetSpawnPanel } from "./ui/assetSpawnPanel.js";       // v614 — Asset spawn panel (sandbox click-to-place)
import { CarrySpawn } from "./simulation/carrySpawn.js";              // v4082 — spawn-and-drag placement with cursor sway
import { ndcToWorldRay } from "./simulation/pickerCore.js";           // v4082 — the SAME cursor-ray function SandboxMode's click-to-place already uses
import { mountTerrainBrushPanel } from "./ui/terrainBrushPanel.js";   // v1353 — terrain sculpt brush (sandbox)
import { mountSandboxScenePanel } from "./ui/sandboxScenePanel.js";   // v1355 — sandbox scene save/load/share
import { installRecorder } from "./ui/canvasRecorder.js";   // v2270 — swekRecord.start(s): capture a presentation clip
installRecorder();
import { installBallConsoleHook } from "./ui/ballConsoleHook.js";   // v1357 — feeds Ball consoleError trigger
import { PickerInput } from "./simulation/PickerInput.js";            // v615 — generalized picker (mouse + phone)
import { GlobalPicker } from "./simulation/GlobalPicker.js";          // v616 — picker overlay for any demo (toggleable)
import { setAssetLoader as setPickerAssetLoader, setEntityMeshRenderer as setPickerEntityMeshRenderer, beginFrame as pickerBeginFrame } from "./simulation/pickerCore.js";   // v618 + v619 + v621
// Round 39 — alternate demo modes for the canvas mode-switcher button
import { BoidsDemo }       from "./simulation/BoidsDemo.js";
import { LifeDemo }        from "./simulation/LifeDemo.js";
import { LunarLanderDemo } from "./simulation/LunarLanderDemo.js";   // round 41
import { CruiseDemo }      from "./simulation/CruiseDemo.js";        // round 210
import { AsteroidsDemo }   from "./simulation/AsteroidsDemo.js";     // round 211
import { MazeDemo }       from "./simulation/MazeDemo.js";          // v1360 — maze + mouse-to-cheese
import { DungeonDemo }    from "./simulation/DungeonDemo.js";       // v1369 — procedural voxel dungeon + explorer
import { AmbientNPCs }    from "./simulation/AmbientNPCs.js";       // v1375 — ambient terrain critters from the library
import { MissileCommandDemo } from "./simulation/MissileCommandDemo.js";  // round 212
import { MarchingCubesDemo }  from "./simulation/MarchingCubesDemo.js";   // round 322
import { AquariumDemo }      from "./simulation/AquariumDemo.js";       // v1378 — tank + MC sea floor + sea creatures
import { OpenSeaDemo }       from "./simulation/OpenSeaDemo.js";        // v1380 — open-water reuse of AquaticLife
import { DungeonKit }       from "./simulation/DungeonKit.js";        // v1388 — modular-model dungeon (KayKit/Kenney)
import { onDrawnGround } from "./render/groundCover.mjs";   // what stands on the ground is drawn only where the ground is
import { FarGround, HAZE } from "./render/farGround.mjs";   // the ground past the loaded chunks, out to the horizon
import { LandTrees } from "./render/landTrees.mjs";   // trees on it, near and far
import { Atlas } from "./world/places.mjs";   // mountains, deserts, lakes and cities have names
import { PlaceNames, PlaceGuide } from "./world/placeNames.mjs";
import { PlaceTitle } from "./ui/placeTitle.mjs";
import { makeKitScatter }   from "./simulation/KitScatter.js";       // v1403 — folder-driven prop scatter
import { gridFromAscii, gridFromImage } from "./simulation/DungeonLayout.js";   // v1405 — import map layouts
import { blendMorphPositions, listMorphTargets, weightsFromMap, applyMorphToVBO, resetMorphVBO } from "./gpu/morphTargets.js";   // v1391/1394 — blendshapes
import { makeAliveLayer }   from "./simulation/AliveLayer.js";        // v1392 — alive layer + mood bus for rigged entities
import { CSMapGenerator }     from "./simulation/CSMapGenerator.js";     // round 323
import { CSRoundManager }     from "./simulation/CSRoundManager.js";     // round 324
import { CSGameHUD }          from "./ui/CSGameHUD.js";                  // round 324
import { CSBotManager }       from "./simulation/CSBotManager.js";       // round 326
import { MeshPostProcessor }  from "./simulation/MeshPostProcessor.js";  // round 331
import { OllamaLevelGenerator } from "./world/OllamaLevelGenerator.js";   // round 213
import { FPSShooter }      from "./simulation/FPSShooter.js";    // round 215
import { BotManager }      from "./simulation/BotManager.js";    // round 216
import { BotPathfinderPool } from "./simulation/BotPathfinderPool.js"; // round 216
import { WadMap }          from "./world/WadMap.js";              // round 217
import { VoiceCommander } from "./simulation/VoiceCommander.js";  // round 218
import { DungeonLore }    from "./simulation/DungeonLore.js";     // round 220
import { FPSAutopilot }   from "./simulation/FPSAutopilot.js";    // round 221
import { WadVisualPolish } from "./simulation/WadVisualPolish.js"; // round 222
import { GravityWarp }    from "./simulation/GravityWarp.js";     // round 225
import { BossPhaseManager } from "./simulation/BossPhaseManager.js"; // round 231
import { VisionModes }     from "./simulation/VisionModes.js";       // round 235
import { SpaceSuit }       from "./simulation/SpaceSuit.js";         // round 236
import { KaijuMode }       from "./simulation/KaijuMode.js";         // round 237
import { KaijuSandbox }    from "./simulation/KaijuSandbox.js";      // round 253
import { CityGen }         from "./world/CityGen.js";                // round 253
import { PipAvatar }       from "./simulation/PipAvatar.js";         // round 257
import { DayNightCycle }   from "./simulation/DayNightCycle.js";     // round 238
import { PictureTint }     from "./simulation/pictureTint.mjs";
import { Weather }         from "./simulation/Weather.js";           // round 245
import { SwimMode }        from "./simulation/SwimMode.js";          // round 241
import { TorchLighter }   from "./simulation/TorchLighter.js";    // round 227
import { WorkerPoolMonitor as PerfDashboard }  from "./engine/WorkerPoolMonitor.js";       // round 228 (renamed in v383)
import { LorenzDemo }      from "./simulation/LorenzDemo.js";        // round 41
import { CentipedeManager } from "./simulation/CentipedeManager.js"; // round 50
// v769 — status effect framework. Acid DoTs, slow, disabled. Applied by
// CentipedeManager + KaijuManager when attack registry has statusEffect.
import * as statusEffectsModule from "./simulation/statusEffects.js";
// v770 — status effect HUD. Floating icons over affected units.
import * as statusEffectsHud from "./simulation/statusEffectsHud.js";
// v777 — toast system. Transient on-screen messages for events like
// kaiju_drive auto-exit on death.
import * as toastModule from "./ui/toast.js";
// v785 — TripoSplat / 3DGS rendering. SplatScene owns SplatRenderer
// + holds the currently loaded splat cloud. window.splatScene.{load,clear}
// is exposed for console/script use; canvas drag-drop is opt-in.
import { SplatScene } from "./gpu/SplatScene.js";
// v796 — continuous beam ribbon. Renders a sustained quad strip between
// the player kaiju and its current target while LMB is held (active
// beam state tracked on kaijuManager._activeBeams).
import { BeamRibbonRenderer, BEAM_COLORS } from "./render/BeamRibbonRenderer.js";
// v798 — Google Sheets client. Exposes window.sheets for read/write/append
// to bridge-configured spreadsheets. No-op if bridge isn't running.
import { installSheetsGlobal } from "./data/sheetsClient.js";
// v799 — Universal Asset Library. Cross-client shared catalog hosted on
// the bridge. Adds window.assetLibrary + window.assetLibraryPanel.
import { installAssetLibraryGlobal } from "./data/assetLibraryClient.js";
import { installAssetLibraryPanelGlobal } from "./ui/assetLibraryPanel.js";
import { installRigSystemGlobal, installDebugDrawGlobal, installWorldLabelsGlobal, MeshRigBinding, MeshRigBridge, TrackAnimator } from "./rig/RigSystem.js";   // v817 — rig integration; v825 — debug-draw; v826 — labels + mesh-rig + track-anim; v827 — bridge
import { installCameraCinematicGlobal } from "./rig/cameraCinematic.js";   // v828 — TrackAnimator → camera POC
import { installEntityHudGlobal }       from "./rig/entityHud.js";          // v828 — WorldLabels → HUD POC
import { installJointEmitterGlobal }    from "./rig/jointEmitter.js";       // v828 — bone-anchored particles
import { installForceSkinGlobal }       from "./rig/forceSkin.js";          // v828 — skin static meshes
import { KAIJU_BIPED_RIG, scaleRig, installKaijuBipedTemplate } from "./rig/templates/kaijuBiped.js";  // v830
import { KAIJU_QUADRUPED_RIG } from "./rig/templates/kaijuQuadruped.js";    // v833
import { KAIJU_WINGED_RIG }    from "./rig/templates/kaijuWinged.js";       // v833
import { KAIJU_SERPENT_RIG }   from "./rig/templates/kaijuSerpent.js";      // v833

// ---- New imports for v2.4-v2.12 features -----------------------------
import { VoxelMemoryField }    from "./world/VoxelMemoryField.js";
import { VoxelMemoryGPU }      from "./gpu/VoxelMemoryGPU.js";
import { MemoryHeatmapOverlay }from "./gpu/MemoryHeatmapOverlay.js";

import { VoxelSignalBus }      from "./ai/VoxelSignalBus.js";
import { AIManager }           from "./ai/AIManager.js";
import { SimpleVoxelAgent }    from "./ai/SimpleVoxelAgent.js";
import { CivilizationAwarenessAgent } from "./ai/CivilizationAwarenessAgent.js";
import { NarrativeEngine }     from "./ai/NarrativeEngine.js";
import { DocumentaryDirector } from "./ai/DocumentaryDirector.js";
import { OllamaClient }        from "./ai/OllamaClient.js";
import { OllamaDiffuserClient } from "./ai/OllamaDiffuserClient.js";
import { ComfyUIClient } from "./ai/ComfyUIClient.js";
import { AssetAcquisitionService } from "./ai/AssetAcquisitionService.js";
import { materialSets } from "./ai/MaterialSetRegistry.js";
import { parallaxPreview } from "./ui/parallaxPreview.js";
import { rosterRunner }   from "./ai/RosterRunner.js";
import { rosterHud }      from "./ui/rosterHud.js";
import { failedOBJStore } from "./ai/FailedOBJStore.js";
import { OllamaClient as _OllamaClientForHook } from "./ai/OllamaClient.js";

// Round 176 — wire OllamaClient's parse-fail hook to FailedOBJStore.
// Now every time the engine's gpuAssetLoader (or the bench, or the
// roster) gets a C3D output that doesn't parse, the raw Python lands
// in failedOBJStore for later parser-improvement work. Users can
// download the accumulated set as JSONL from the bench/roster UIs.
_OllamaClientForHook.onParseFail(item => failedOBJStore.capture(item));
window.failedOBJStore = failedOBJStore;
import { DemoGenerator }       from "./ai/DemoGenerator.js";
import { VariantExpander }     from "./ai/VariantExpander.js";
import { HeartbeatAvatar }     from "./ui/HeartbeatAvatar.js";
import { KPopClient }          from "./ai/kpopClient.js";        // Round 97
import { PalChat }             from "./ai/PalChat.js";           // Round 100
import { PalChatAvatar }       from "./ui/PalChatAvatar.js";     // Round 100
import { OgreCrewPanel }       from "./ui/OgreCrewPanel.js";     // Round 104
import { CrewCallout }         from "./ui/CrewCallout.js";       // Round 106

import { CivilizationManager }   from "./simulation/CivilizationManager.js";
import { CivilizationLoop }      from "./simulation/CivilizationLoop.js";
import { CivilizationEventBus }  from "./simulation/CivilizationEventBus.js";
import { KaijuManager }          from "./simulation/KaijuManager.js";
import { EventScriptBinder }     from "./scripting/EventScriptBinder.js";

import { RuleEngine }        from "./meta/RuleEngine.js";
import { UniverseOptimizer } from "./meta/UniverseOptimizer.js";

import { World as ECSWorld }  from "./core/ecs/World.js";
import { EntityRenderBridge } from "./bridge/ecs_render_bridge.js";
import { EntityCubeRenderer } from "./render/EntityCubeRenderer.js";
import { EntityDebugRenderer }from "./render/entityDebugRenderer.js";
import { EntityMeshRenderer } from "./render/EntityMeshRenderer.js";
import { GPUAssetLoader }     from "./gpu/gpuAssetLoader.js";
import { WaterRenderer }      from "./render/WaterRenderer.js";
import { WaterField }         from "./render/WaterField.js";
import { SceneLoader }        from "./bridge/SceneLoader.js";

import { TVWall }             from "./tv/TVWall.js";
import { TVOverlay }          from "./tv/TVOverlay.js";
import { TVScreenAgent }      from "./ai/TVScreenAgent.js";
import { EditorController }   from "./editor/EditorController.js";
import { Position, Render, Tag } from "./core/ecs/components.js";

// ----------------------------------------------------------------------
// Round 43 — generate + inject favicon (LCARS isometric voxel)
installFavicon();

const canvas = document.getElementById("glCanvas");
// v2777 - guarded: a null gl (GPU off / lost / context limit) no longer cascades into uncaught errors, and a
// lost context is caught + logged instead of silently breaking every downstream GPU subsystem.
const _glCtx = acquireGL(canvas, {
    onLost: () => console.error("[gl] WebGL2 context LOST -- GPU reset or context limit hit; reload to recover."),
    onRestored: () => console.warn("[gl] WebGL2 context restored."),
});
const gl = _glCtx.gl;   // real context, or a no-op stub when WebGL2 is unavailable (see glBootstrap)
const glOk = _glCtx.ok;
// v2778 - graceful fallback: paint the reason on the canvas instead of leaving a black screen
if (!glOk) showGLUnavailable(canvas, "WebGL2 unavailable\nHardware acceleration may be off, or the GPU process was lost.\nOpen chrome://gpu, enable graphics acceleration, then reload.");

// v2783 - experimental voxel ray-march pass behind ?raymarch=1. Instantiated + exposed for testing only; it does
// NOT alter the raster render path yet (live-loop compositing is the next step, to be validated on the rig).
if (glOk && typeof location !== "undefined" && new URLSearchParams(location.search).get("raymarch") === "1") {
    import("./render/voxelRaymarchPass.js")
        .then(m => { window.__raymarchPass = new m.VoxelRaymarchPass(gl); console.log("[raymarch] pass ready (experimental) - window.__raymarchPass; live-loop compositing pending"); })
        .catch(e => console.warn("[raymarch] pass init failed:", e));
}

// Round 263 — system perf monitor. Singleton; instantiated here so it
// captures frame samples from the very first loop iteration. attachGL
// enables GPU draw-time queries when the EXT_disjoint_timer_query_webgl2
// extension is available (most modern Chromium GPUs; Safari typically
// not). Exposed via window.systemPerf for HUD/PIP consumers.
const systemPerf = getSystemPerf();
systemPerf.attachGL(gl);
window.systemPerf = systemPerf;

// v873 — install cape-shield manager. After this, window.capeShield is
// the console API (.spawnNear, .spawn(x,y,z), .list, .destroy, .destroyAll)
// and the main render loop calls .update() + .drawOverlays(viewProj, gl)
// each frame at the rigSystem/worldLabels overlay sites.
if (glOk) import("./gpu/CapeShieldManager.js")
    .then(m => m.installCapeShieldManager(gl))
    .catch(e => console.error("[CapeShield] install failed:", e));

// v876 — install magic carpet (singleton). magicCarpet.mount() makes
// it follow window.camera. Same overlay-render pattern as cape-shield.
if (glOk) import("./gpu/MagicCarpetMain.js")
    .then(m => m.installMagicCarpet(gl))
    .catch(e => console.error("[MagicCarpet] install failed:", e));

// v401 — GPU-side particle system. Transform feedback drives the
// integrator; 100k+ particles live entirely on the GPU. Kaiju AI,
// civilization destruction, megastructure completion cinematics, and
// debris-from-impact effects all spawn through here. Falls back to
// disabled (no-op) on WebGL1 contexts; the existing CPU debris path
// remains the universal fallback.
const gpuParticles = new GPUParticles(gl, {
    maxParticles:      100000,
    maxSpawnsPerFlush: 4096,
    gravity:            9.8,
    drag:               0.4,
    color:              [1.0, 0.7, 0.3],
});
window.gpuParticles = gpuParticles;
if (gpuParticles.isSupported()) {
    console.log("[v401] GPUParticles ready — capacity " + gpuParticles.capacity);
}

// Forward-declared so resize() (which runs before TV wall is built) can
// safely no-op against them. Assigned lower down.
let tvWall = null;
let tvOverlay = null;
let bloomPass = null;
let phosphorPass = null;   // v1074 — GL CRT/phosphor post pass (opt-in)
let fxaaPass = null;       // screen-space anti-aliasing pass (opt-in, ui/graphicsSettings.js "fxaa")
let fsr1Pass = null;       // FSR 1 (the upscaler switch's "fsr1"): the scene at 2/3, taken to the canvas's size after the anti-aliasing
let fsr2Pass = null;       // FSR 2 ("fsr2"): the same, from a jittered camera and a history, in the anti-aliasing's place
let smaaPass = null;       // SMAA 1x (opt-in, ui/graphicsSettings.js "smaa"); takes the slot instead of FXAA when on

// Round 30 wow-pass — transient bloom flash for kaiju attack impacts. Bumps
// bloomPass.intensity above its current baseline and eases it back over ~380ms.
// Strongest overlapping pulse wins; the baseline is re-captured on each fresh
// pulse so a user's bloom-slider change isn't clobbered.
let _bloomPulseTimer = null, _bloomPulseEnd = 0, _bloomBase = 0, _bloomPulseAmt = 0;
function _wowBloomPulse(amount) {
    if (!bloomPass) return;
    const fresh = !_bloomPulseTimer;
    if (fresh) _bloomBase = bloomPass.intensity;
    _bloomPulseAmt = fresh ? amount : Math.max(_bloomPulseAmt, amount);
    _bloomPulseEnd = performance.now() + 380;
    bloomPass.intensity = _bloomBase + _bloomPulseAmt;
    if (!fresh) return;
    _bloomPulseTimer = setInterval(() => {
        const left = _bloomPulseEnd - performance.now();
        if (left <= 0) { bloomPass.intensity = _bloomBase; _bloomPulseAmt = 0; clearInterval(_bloomPulseTimer); _bloomPulseTimer = null; return; }
        bloomPass.intensity = _bloomBase + _bloomPulseAmt * (left / 380);
    }, 16);
}

// The shared upscaler switch (ui/upscalerSwitch.mjs): native; bilinear, a render scale of 2/3 on the canvas's backing store, which
// the browser stretches to its CSS size (everything sized from canvas.width follows); and fsr1, the canvas at full size and the scene's buffers at 2/3 of it, with
// render/fsr1Pass.js between them; fsr2 the same with render/fsr2Pass.js. Decided here once a frame (_upPass): a TV wall draws straight to the canvas and a headset to its own layer, so both stay native.
let _renderScale = 1, _upMode = "native", _upPass = null;
function resize() {
    // High-DPI rendering: framebuffer is sized at device pixel ratio so
    // crisp on retina/4K. Capped at 2x because the cost is quadratic and
    // 4x retina screens (3840 × 2160 logical → 7680 × 4320 framebuffer)
    // can drop FPS hard on low-end GPUs. CSS sizing is unchanged so the
    // canvas still fills the same screen area.
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * _renderScale;
    const cssW = canvas.clientWidth;
    const cssH = canvas.clientHeight;
    const pxW = Math.max(1, Math.floor(cssW * dpr)), pxH = Math.max(1, Math.floor(cssH * dpr));
    if (canvas.width !== pxW) canvas.width = pxW;      // the loop calls this every frame, and writing the same size is a change to the page
    if (canvas.height !== pxH) canvas.height = pxH;

    if (tvWall) tvWall.onResize();
    if (tvOverlay) tvOverlay.resize(canvas.width, canvas.height, dpr);
    // Round 24 — bloom FBOs follow canvas size. resize() fires before
    // bloomPass exists on first call, so guard against the null forward
    // declaration.
    const up = _upMode === "fsr1" ? fsr1Pass : _upMode === "fsr2" ? fsr2Pass : null; _upPass = up && up.ok && !tvWall?.isActive() && !xr.session ? up : null;
    const k = _upPass ? renderScaleFor(_upMode) : 1, scW = Math.max(1, Math.floor(pxW * k)), scH = Math.max(1, Math.floor(pxH * k));
    gl.swekSceneSize = _upPass ? [scW, scH] : null;
    for (const p of [fsr1Pass, fsr2Pass]) if (p === _upPass) p?.resize(scW, scH, pxW, pxH); else if (p?.inputFBO) p.release();
    if (bloomPass) { const lay = xr.session?.renderState?.baseLayer; bloomPass.resize(lay?.framebufferWidth || scW, lay?.framebufferHeight || scH); }   // in a headset the scene goes to its layer, not the canvas
    if (phosphorPass) phosphorPass.resize(canvas.width, canvas.height);
    if (fxaaPass) fxaaPass.resize(scW, scH);
    if (smaaPass) smaaPass.resize(scW, scH);
}
resize();
window.addEventListener("resize", resize);
try {
    window.__swekEngineUpscaler = mountUpscalerSwitch({ page: "engine", pageDefault: "native", corner: "bottom-right",
        modes: { native: {}, bilinear: {}, fsr1: {}, fsr2: {} },
        onChange: (id) => { _renderScale = canvasScaleFor(id); _upMode = id; resize(); } });
} catch (e) { console.warn("[upscaler switch]", e); }

// ----------------------------------------------------------------------
// CORE — their original wiring, preserved
// ----------------------------------------------------------------------
const camera    = new Camera(canvas);
// v1409 — XInput / standard gamepad: analog move + look + FPS fire. Polled in the
// main loop before camera.update(). window.gamepad.{on,off,status,deadzone,lookSpeed,invertY}.
const gamepadInput = makeGamepadInput({ camera });
window.gamepadInput = gamepadInput;
window._phoneAimAmt = 0.05;   // v1412 — phone look-stick sensitivity (Settings → Controller)
window.gamepad = {
    on:        () => gamepadInput.enable(),
    off:       () => gamepadInput.disable(),
    status:    () => gamepadInput.status(),
    deadzone:  (v) => gamepadInput.setDeadzone(v),
    lookSpeed: (v) => gamepadInput.setLookSpeed(v),
    invertY:   (v) => gamepadInput.setInvertY(v),
};
// Round 96 — expose globally so OgreScenario's setOrbitTarget hook
// (fired on OGRE spawn) can register the chassis as the orbit target.
// Also lets devtools (window.camera.setMode("ogre_orbit")) experiment.
if (typeof window !== "undefined") {
    window.camera = camera;
    window._camera = camera;     // round 272 — WadMap click-teleport reads this
}
// Round 96 — honor the persisted OGRE Cam pref from a prior session,
// so users don't have to re-toggle every reload. If pref is true,
// engage orbit mode immediately. With no OGRE present yet the camera
// just hovers in place until the first OgreScenario spawn registers
// a target — which is fine, the user sees the orbit engage when the
// OGRE arrives.
try {
    if (typeof localStorage !== "undefined" && localStorage.getItem("voxelEngine.ogreCam") === "1") {
        camera.setMode("ogre_orbit");
    }
} catch (e) { /* localStorage may be blocked in private modes */ }
const world     = new VoxelWorld();
// v359 — apply Quality preset's gridRadius if user has chosen one
// (panel persists via localStorage; we read it here pre-init so the
// world allocates at the right size before chunks start streaming in).
try {
    const qpCfg = await import("./ui/QualityPresetPanel.js").then(m => m.getPresetConfig());
    if (qpCfg && qpCfg.gridRadius && qpCfg.gridRadius !== world.gridRadius) {
        world.gridRadius = qpCfg.gridRadius;
        console.log(`[quality] applied preset gridRadius=${qpCfg.gridRadius} at startup`);
    }
} catch (e) {
    console.warn("[quality] gridRadius preset apply failed:", e?.message ?? e);
}
camera.setWorld(world);   // Round 28 — first-person collision needs world ref
// v329 — expose for console diagnostics. world.dumpChunkGrid() prints
// an ASCII map of loaded chunks around a reference position (default
// origin; pass camera.position.x, camera.position.z to see what's
// loaded relative to the player). Helps diagnose asymmetric "one side
// of terrain missing" symptoms by showing chunk presence as a grid.
window.world = world;

// v2838 -- BOOT FINGERPRINT. Runs at IDLE, never in the boot path: computeFingerprint costs ~1.3s cold and the
// engine must start exactly as fast as it did. The value of doing it at every boot is not the number itself --
// verify.html can already produce that on demand -- it is the COMPARISON. A record is kept per build, and the
// three cases are deliberately different: a new build records a baseline, an unchanged one is quiet, and the
// SAME BUILD producing a DIFFERENT fingerprint is an alarm. That last case means either the source was edited
// without bumping the version or this machine no longer agrees with itself, and neither shows up anywhere else.
//
// It also leaves a cached attestation on disk, so a peer asking "do we agree?" costs one string comparison
// instead of making another box spend 1.3 seconds.
(async () => {
    try {
        const [{ runAtBoot, attestation, agreesWith }, { computeFingerprint }] = await Promise.all([
            import("./tools/fingerprint/bootFingerprint.mjs"),
            import("./tools/fingerprint/fingerprint.mjs"),
        ]);
        window.rigCheck = {
            attestation: () => attestation(),
            agreesWith: (peer) => agreesWith(peer),
            last: null,
        };
        runAtBoot({
            build: ENGINE_VERSION,
            computeFingerprint,
            onResult: (o) => {
                window.rigCheck.last = o;
                if (o.status === "DRIFT") console.error("[RIG CHECK] " + o.message);
                else if (o.status === "error") console.warn("[RIG CHECK] " + o.message);
                else console.log("[RIG CHECK] " + o.status + " - " + o.message + (o.ms ? " (" + o.ms + "ms, " + o.subsystems + " subsystems)" : ""));
            },
        });
    } catch (e) { console.warn("[RIG CHECK] unavailable:", e && e.message); }
})();

window.dumpChunkGrid = (refX, refZ) => world.dumpChunkGrid(
    refX ?? camera?.position?.x ?? 0,
    refZ ?? camera?.position?.z ?? 0
);
// v332 — camera-following chunk streaming. Opt-in. When enabled,
// chunks generate as the camera enters new area and (optionally)
// unload as the camera leaves. Default behavior (fixed grid at
// origin) stays untouched until you flip the switch.
const chunkStreamer = new ChunkStreamer({ world, camera });
startup1({ chunkStreamer, JobWatermark, main });

// v337 — Page Visibility tracking. When the user tabs away or minimizes
// the window, we drop to 1fps to stop burning GPU/battery on frames
// nobody is looking at. Resumes full fps the moment focus comes back.
// Console: visibility.stats() / visibility.setBackgroundFps(N).
const visibility = new VisibilityManager({
    backgroundFps: 1,
    foregroundFps: 60,
    muteAudioWhenHidden: false,  // off by default — speech in progress shouldn't cut
    idleEnabled: true,           // v1421 — also throttle a FOREGROUND tab left untouched
    idleAfterMs: 300000,         // 5 min with no input...
    idleFps: 8,                  // ...then drop to ~8fps until you touch it again
});
visibility.attach();
window.visibility = visibility;
// v1422 — a demo actively playing defers idle so passive-watch demos (kaiju battles,
// boids, life...) keep animating hands-off; the bare sandbox still idles after 5 min.
// A 45-min hard-idle still catches a demo left running overnight.
visibility.setActivityProbe(() => {
    try {
        const dm = window.demoManager; if (!dm || !dm.current) return false;
        const id = dm.current.id;
        if (!id || id === "blank_sandbox") return false;   // bare sandbox -> idle normally
        if (dm._stopped || dm._paused) return false;        // stopped/paused -> idle normally
        return true;                                        // a demo is running -> keep animating
    } catch (e) { return false; }
});
console.log("[VISIBILITY] hidden tab \u2192 1fps; sandbox idle (no input 5 min) \u2192 8fps; a playing demo keeps animating (hard-idle 45 min). Tune: visibility.setIdleAfter(ms)/setIdleFps(n)/setHardIdleAfter(ms)/setIdleEnabled(false).");

// v4174 -- DIRTY-FLAG RENDERING. VisibilityManager throttles by TIME (hidden tab, no input for 5 min).
// This throttles by CONTENT: if nothing in the scene changed, the frame would be pixel-identical to the
// last one, so there is no reason to draw it. The idea is from boona13/mykonos-island-voxels (MIT).
//
// *** OFF BY DEFAULT, AND THAT IS THE HONEST SETTING RATHER THAN A TIMID ONE. *** The module is proven
// correct against its own registered sources (engine/frameDirty-selfcheck.mjs, 41 checks, including a
// 20000-frame property test asserting no skipped frame ever leaves the glass stale). What is NOT yet
// proven is that the four probes below NAME EVERY ANIMATED SUBSYSTEM in a 30000-line main.js. Until that
// census exists, the module's own rule applies: an unregistered source cannot vote for "clean", and the
// way to be wrong cheaply is to keep drawing. Turn it on per scene with window.frameDirty.setEnabled(true)
// and read window.frameDirty.stats() for what it would have saved.
const frameDirty = new FrameDirty({ enabled: false, maxSkip: 30 });
window.frameDirty = frameDirty;
// (a) the camera. There is no moved-flag on Camera, so this compares the pose it is ACTUALLY rendered
//     from against the pose last drawn -- which is the true test, and catches every mover (input, gamepad,
//     cinematic playback, swim/jetpack drift) without having to enumerate them.
let _fdCamX = NaN, _fdCamY = NaN, _fdCamZ = NaN, _fdCamYaw = NaN, _fdCamPitch = NaN;
startup2({ domAnimationProbe, domAnimationStatus, frameDirty, frameDirtyCensus, frameDirtyReport, main });

// v4179 -- *** WEBXR, AND THE FIRST THING TO SAY IS WHY THE USUAL ANSWER DOES NOT APPLY HERE. *** Every guide
// says renderer.xr.enabled = true and renderer.setAnimationLoop(fn). Those are three.js WebGLRenderer methods
// and THIS FILE NEVER IMPORTS three -- the engine draws through render/voxelrenderer.js over raw WebGL2. So
// the path is the raw one: navigator.xr, XRWebGLLayer, session.requestAnimationFrame, one draw per eye.
//
// The session lifecycle and all the matrix work live in engine/xrSession.mjs, which has no GL in it and is
// gated in node against XRView-shaped fixtures. What is HERE is the part that genuinely needs a context: the
// XRWebGLLayer, and the per-eye draw.
// v4212 -- controllers. Keyed on the inputSource object (not on handedness -- two sources can both report
// "none"), reports EDGES rather than levels, and synthesises a release for a controller that vanishes
// mid-press. All of that is gated in node in tools/ship/xrStereo-selfcheck.mjs against fixtures.
const xrInput = new XRInputTracker();
// v4219 -- *** v4212 READ THE STICKS AND NOTHING MOVED. *** The comment in _renderXRFrame said a locomotion
// vector "is applied to the camera this frame" and nothing consumed moveVector(). Left stick walks, right
// stick snap-turns; see engine/xrLocomotion.mjs for why this is a reference space and not the camera.
const xrLocomotion = new Locomotion();
let _xrLastFrameTime = 0;
const xr = new XRSessionManager({
    requestSession: async (mode, init) => {
        // The context must be told it will be used with XR BEFORE the session is created, or the session
        // cannot use it. Async, and easy to forget because everything still works on the desktop without it.
        if (typeof gl.makeXRCompatible === "function") await gl.makeXRCompatible();
        const session = await navigator.xr.requestSession(mode, init);
        session.updateRenderState({ baseLayer: new XRWebGLLayer(session, gl) });
        return session;
    },
    onStateChange: (state) => {
        // *** ENTERING VR MUST WAKE THE DIRTY FLAG AND MUST KEEP IT AWAKE. *** engine/frameDirty.js skips a
        // frame when the scene has not changed, which is right on a monitor and wrong in a headset: the
        // display keeps its rate regardless, and a skipped frame is REPROJECTED from the last one. Reprojection
        // of a stale frame is exactly what makes people ill, so a skipped frame in VR is not a saved frame,
        // it is a wrong one. The flag is disabled for the duration and restored on exit.
        if (state === "active") { xr._fdWas = frameDirty.enabled; frameDirty.setEnabled(false); }
        else if (state === "idle" && xr._fdWas !== undefined) { frameDirty.setEnabled(xr._fdWas); xr._fdWas = undefined; }
        // *** v4212 -- THE POST CHAIN'S BUFFERS ARE SIZED TO THE CANVAS, AND IN VR THE TARGET IS NOT THE
        // CANVAS. *** An XRWebGLLayer has its own framebufferWidth/Height -- typically larger than the
        // canvas and a different shape -- so a scene FBO left at canvas size would put every eye viewport
        // in the wrong place within it. resize() gives it the layer's size while a session runs: the loop calls
        // it every frame, so a size set only here was undone by the first frame of the session.
        // AND setEyeRect(null) ON THE WAY OUT IS NOT OPTIONAL: the rect is sticky, so a desktop frame after
        // leaving VR would otherwise keep rendering into half a frame with a vignette centred off to one side.
        try {
            if (state === "active") {
                resize();
                xrInput.reset();
            } else if (state === "idle") {
                if (bloomPass) bloomPass.setEyeRect(null);
                resize();
                xrInput.reset();
                haptics.cancel();   // v4213 -- a scheduled pulse outliving its session is a buzz with no owner
            }
        } catch (e) { console.warn("[VR] post-chain resize:", e && e.message); }
        if (state === "idle") { try { voxelFly.it?.left(); } catch (e) {} }   // 2026-12-29 -- the ride with the fly is over
        frameDirty.markDirty("xr:" + state);
        console.log("[VR] " + state);
        try { window._toaster?.show?.({ title: state === "active" ? "🥽 In VR" : "🥽 VR " + state, msg: state === "active" ? "headset has the frame clock" : "", type: "system", duration: 3000 }); } catch (e) {}
    },
});
window.swekVR = {
    /** Is a headset actually reachable? Three different answers, not one flat false -- see describeSupport. */
    async check() { const r = await describeSupport(); console.log("[VR] " + r.reason); return r; },
    async enter() {
        const sup = await describeSupport();
        if (!sup.ok) { console.warn("[VR] " + sup.reason); return sup; }
        const r = await xr.enter();
        if (!r.ok) console.warn("[VR] " + r.reason);
        return r;
    },
    async exit() { return xr.exit(); },
    status() { return xr.stats(); },
    /** The glow and the rest of the post chain, per eye. Off until somebody has worn it: what it costs a headset a frame is not measured. */
    post: false,
};
window.swekHaptics = {
    /** Play a named effect on the phone/desktop path. window.swekHaptics.play("success") */
    play: (name) => haptics.play(name),
    /** What is available, and WHY not -- iOS Safari has never shipped the Vibration API. */
    check: () => { const r = haptics.supported(); console.log("[haptics] " + r.reason); return r; },
    strength: (k) => haptics.setStrength(k),
    enable: (on) => haptics.setEnabled(on !== false),
    names: () => Object.keys(hapticEffects.EFFECTS),
};
// v4215 -- *** THE TREE ANIMATED BUT COULD NOT SEQUENCE. *** domAnimation.mjs, springMotion.js and
// stagger.mjs each animate ONE thing from now; nothing could say "at t=2.5 start the disintegrate, at t=4
// cross-fade". fx/timeline.mjs is the missing piece, and the part that makes it worth having over a pile of
// setTimeouts is that IT IS CORRECT WHEN YOU SCRUB: a jump backwards exits what it should, and a jump that
// steps clean over a short clip REPORTS IT rather than silently not running it.
//
// The clip's `effect` is a plain function the caller supplies. This wiring does not invent an effect
// registry -- window.fireworks, window.domFx, window.transitions and the rest are already the registry, and
// a second one would be the third copy of an idea the tree keeps warning itself about.
const _timelines = new Map();
window.swekTimeline = {
    /**
     * Make a named timeline. clips: [{id, start, end, layer?, effect?}] where effect is
     * (progress, ctx) => void, and ctx carries { phase: "start"|"update"|"end"|"skipped", dt, time }.
     */
    make(name, clips) {
        const made = clips.map((c) => tlClip(c));
        const problems = validateClips(made);
        if (problems.length) { console.warn("[timeline] " + name + ":", problems); return { ok: false, problems }; }
        _timelines.set(name, { tl: new Timeline(made), fx: new Map(made.map((c) => [c.id, c.effect])) });
        return { ok: true, name, duration: durationOfClips(made) };
    },
    /** Evaluate at an absolute time and run the effects. Returns what changed, so a caller can log it. */
    at(name, t) {
        const e = _timelines.get(name);
        if (!e) return { ok: false, error: "no timeline named " + name };
        const r = e.tl.evaluate(t);
        const call = (c, phase, progress) => { const f = e.fx.get(c.id); if (typeof f === "function") { try { f(progress, { phase, dt: r.dt, time: r.time }); } catch (err) { console.warn("[timeline] " + c.id + " " + phase + ":", err && err.message); } } };
        for (const c of r.entered) call(c, "start", 0);
        for (const a of r.active) call(a.clip, "update", a.progress);
        for (const c of r.exited) call(c, "end", 1);
        // A skipped clip is REPORTED, never quietly run and never quietly dropped -- the caller decides.
        for (const c of r.skipped) call(c, "skipped", 1);
        return { ok: true, entered: r.entered.map((c) => c.id), exited: r.exited.map((c) => c.id),
                 skipped: r.skipped.map((c) => c.id), active: r.active.map((a) => a.clip.id), dt: r.dt };
    },
    /** Back to "never evaluated" -- without this a re-run emits end() for effects it never started. */
    reset(name) { const e = _timelines.get(name); if (e) e.tl.reset(); return !!e; },
    list() { return Array.from(_timelines.keys()); },
};
function durationOfClips(cs) { let d = 0; for (const c of cs) if (c.end > d) d = c.end; return d; }
console.log("[timeline] window.swekTimeline.make(name, clips) / .at(name, t). Correct under a scrub: a jump over a clip is REPORTED, not silently skipped.");
console.log("[haptics] window.swekHaptics.check() / .play('success'). VR controllers buzz on trigger and squeeze.");
console.log("[VR] window.swekVR.check() to see whether a headset is reachable · .enter() / .exit(). The engine is raw WebGL2, so this is the raw WebXR path, not three's.");

// The stereo draw. Deliberately NOT the full desktop render block: that block runs shadow cascades, the post
// chain and the HUD, all of which assume ONE camera and one full-screen quad. Two eyes through a full-screen
// post pass is its own piece of work. What this draws is the world, twice, correctly -- which is the half
// that makes the headset show the place you are standing in.
function _renderXRFrame(frame) {
    const layer = xr.session?.renderState?.baseLayer;
    if (!layer) return false;
    const views = xr.viewsFor(frame, layer, camera);
    if (!views.length) return false;                 // no pose: draw NOTHING rather than the last one

    // v4212 -- controllers. Read BEFORE the draw so a press acts on the frame it happened in rather than the
    // next one, and so the locomotion step below moves the reference space before this frame's views are
    // taken from it. (Until v4219 this comment said "applied to the camera this frame" and nothing consumed
    // moveVector() at all -- a comment describing an intention rather than the code under it.)
    try {
        const evs = xrInput.update(xr.session.inputSources, (src) =>
            (src.targetRaySpace && xr.refSpace) ? frame.getPose(src.targetRaySpace, xr.refSpace) : null);
        for (const e of evs) {
            // v4213 -- *** v4212 SHIPPED THE EDGE DETECTION AND NOTHING TO ANSWER IT WITH. *** A trigger that
            // reports exactly one press and produces no sensation is a control you have to look at to trust.
            // The effect goes to the controller THAT FIRED IT (e.source), not to "the controller" -- a buzz
            // in the wrong hand is worse than none.
            if (e.type === "select")  { try { haptics.play("trigger", e.source); } catch (_) {} }
            if (e.type === "squeeze") { try { haptics.play("grab", e.source); } catch (_) {} }
            if (e.type === "select") { try { window._onXRSelect?.(e); } catch (_) {} }
            if (e.type === "squeeze") { try { voxelFly.it?.press("squeeze"); } catch (_) {} }   // 2026-12-29 -- riding with the fly: its lenses on or off
        }
    } catch (e) {}

    // 2026-12-29 -- riding with the fly (ui/voxelFlyHere.mjs, world/flyRide.mjs): it says where you are, so nothing walks you about, and it draws the eyes itself, with the sky, the water and the creatures.
    if (voxelFly.it?.riding) { const pose = frame.getViewerPose(xr.refSpace); try { if (pose && voxelFly.it.ride({ views, layer, head: pose.transform, stick: xrInput.moveVector("right").x, land: voxelFly.land(null, performance.now()), hz: Math.round(xr.session.frameRate || 0), hands: [...(xr.session.inputSources || [])].map((s) => { const q = s.targetRaySpace && frame.getPose(s.targetRaySpace, xr.refSpace); return q && { from: s, position: q.transform.position, orientation: q.transform.orientation }; }).filter(Boolean) })) return true; } catch (e) { if (!voxelFly.said) console.warn("[voxelFly] ride", voxelFly.said = e); } }

    // v4219 -- *** LOCOMOTION, WHICH IS THE THING THE COMMENT ABOVE PROMISED SINCE v4212. *** The left stick
    // walks on the floor plane relative to where the head is LOOKING (yaw only -- pitching up must not fly
    // you), the right stick snap-turns about the head. Both accumulate into an absolute player pose, and the
    // reference space is rebuilt from the BASE space each time so the total is never applied twice.
    try {
        const now = (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000;
        const dt = _xrLastFrameTime ? now - _xrLastFrameTime : 0;
        _xrLastFrameTime = now;
        const pose = (typeof frame.getViewerPose === "function" && xr.refSpace) ? frame.getViewerPose(xr.refSpace) : null;
        const head = pose && pose.transform ? pose.transform : null;
        const step = xrLocomotion.update({
            moveStick: xrInput.moveVector("left"),
            turnStick: xrInput.moveVector("right").x,
            headQuat: head ? head.orientation : null,
            headPos: head ? head.position : null,
            dt,
        });
        if (step.moved || step.turned) {
            xr.applyOffset(step.transform);
            // A snap turn is a discrete event and reads better with a confirmation you can feel. The effect
            // is "selection" -- the detent tick -- and it goes to the hand that TURNED. (The first draft of
            // this line asked for "tick", which is not an effect name: play() would have returned
            // {ok:false, reason:"unknown effect: tick"} and buzzed nothing, silently, forever.)
            if (step.turned) {
                try {
                    let hand = null;
                    for (const src of xr.session.inputSources) if (src.handedness === "right") { hand = src; break; }
                    haptics.play("selection", hand);
                } catch (_) {}
            }
        }
    } catch (e) {}

    const visible = world.getVisibleChunks();

    // *** v4212 -- THE POST CHAIN, PER EYE. *** engine/xrPost.mjs works out each eye's rect within the
    // layer's SHARED framebuffer and what that costs if it is ignored: the 9-tap half-res blur reaches 8
    // full-resolution pixels across the seam, and the vignette's `vUV - 0.5` centre lands ON the seam,
    // 0.25 in UV from where each eye's centre actually is. Both numbers are measured in the gate.
    // The scene is drawn for BOTH eyes into the shared scene FBO first, then the chain is applied once per
    // eye with that eye's rect -- the clamp in the shader stops the blur READING across the seam, and the
    // scissor in apply() stops the two composites WRITING over each other. Neither substitutes for the other.
    // 2027-01-01 -- viewsFor() gives a viewport as [x, y, w, h] and the plan and apply() read x, y, width, height: the plan came back empty, so from v4212 on no
    // headset ever had the post chain. It can have it now, when swekVR.post is true.
    const rects = views.map(({ viewport: [x, y, width, height] }) => ({ viewport: { x, y, width, height } }));
    const plan = postPlanFor(rects, layer, { screenSpaceSources: false });
    const post = window.swekVR.post && !!bloomPass && plan.perEye.length === views.length;

    if (post) {
        bloomPass.bind();
        gl.clearColor(0.52, 0.64, 0.76, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        for (const v of views) {
            try { renderer.render(visible, v.camera, { viewport: v.viewport }); } catch (e) {}
        }
        bloomPass.sunVisibility = bloomPass.heatCount = 0;   // placed for the window's camera, by its last frame: no eye's
        bloomPass.outputFBO = layer.framebuffer;
        for (let i = 0; i < views.length; i++) {
            bloomPass.setEyeRect(plan.perEye[i]); bloomPass.setView(views[i].camera.getViewProjMatrix());
            try { bloomPass.apply(rects[i].viewport); } catch (e) {}
        }
        bloomPass.outputFBO = null;
        bloomPass.setEyeRect(null);
    } else {
        // The v4179 path, unchanged, and it stays because it is the one that WORKS when the post chain is
        // absent or the rects could not be built. A headset showing the world without bloom is a headset
        // showing the world; a headset showing nothing because a plan came back short is not.
        gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
        gl.clearColor(0.52, 0.64, 0.76, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);   // ONCE, not per eye -- the eyes share a framebuffer
        for (const v of views) {
            try { renderer.render(visible, v.camera, { viewport: v.viewport }); } catch (e) {}
        }
    }
    return true;
}

// v341 — Gaussian Splat support. _activeSplats is what the main loop
// draws each frame (after particles, before bloom). window.splat is the
// user API: drop a .ply/.splat URL, get a renderer back, position it
// where you want.
const _activeSplats = [];
worldTools1({ _activeSplats, avatarRegistry, blindWeights, camera, centroid, chooseShot, codropsDrift, DEFAULT_LIMITS, describeSource, disintegrate, duel, fetchWithProgress, flyShell, fromShaderConvention, gl, GRAVITY, handWeights, launchAngles, launchShell, leadMoving, LICENCE_TEXTS, LIMITS_PROVENANCE, liquefyElement, makeTransitionPass, maxRange, maxRangeDrag, parseSplatFile, parseTransition, parseWgsl, PATTERN_NAMES, PATTERNS, reachable, REACHED_SOURCES, selfieGallery, sensitivity, series, SEVERITY_NAMES, severityOf, solve, solveElevation, SplatRenderer, spreadRadius, stepStars, untunedWeights, validateTransition, validateWgsl, WGSL_LIMITS, writePly, writeSplat });

// v348 — P3D mesh integration. Like splats, but for the Pixal3D .p3d
// mesh format (12B header + float32 verts + uint16 indices, low-VRAM
// pipeline output). Renderer is multi-entity: each loaded mesh becomes
// a world entity with its own transform.
import { P3dRenderer }   from "./engine/P3dRenderer.js";       // round 348
import { decodeP3D }     from "./engine/p3dFormat.js";          // round 348
import { analyzeMesh, getSharedPoolStats } from "./engine/meshQcAnalyzer.js";   // round 357
import { showQcBadge }   from "./ui/MeshQcBadge.js";              // round 357
const _p3dRenderer = glOk ? new P3dRenderer({ gl }) : null;   // v2777/8 - skip optional effect on null gl
worldTools2({ _p3dRenderer, analyzeMesh, camera, chunkStreamer, decodeP3D, getMaterialRegistry, getSharedPoolStats, main, mountDoomModePanel, showQcBadge, world });

// v349 — OVM (.ovm sparse voxel) integration. Same pattern as splat/p3d:
// multi-entity world renderer + window.ovm console API. Dual-grid offsets
// and AO bitmask carry through; shadow mapping doesn't (main world has
// its own shadow path on TEXTURE3).
import { OvmRenderer }    from "./engine/OvmRenderer.js";          // round 349
import { decodeOVM }      from "./engine/ovmFormat.js";              // round 349
import { computeAOBitmasks as _computeOvmAO } from "./engine/ovmGenerator.js";  // round 349
const _ovmRenderer = new OvmRenderer({ gl });

function _ovmDefaultPosition(opts) {
    if (opts.position) return opts.position.slice();
    return [
        (camera.position?.x ?? 0),
        (camera.position?.y ?? 5),
        (camera.position?.z ?? 0) - 10,
    ];
}

window.ovm = {
    /** Load a .ovm binary from a URL and add as a sparse-voxel world entity. */
    load: async (url, opts = {}) => {
        console.log("[ovm] loading", url);
        const r = await fetch(url, { cache: "no-store" });
        if (!r.ok) throw new Error(`ovm fetch failed: ${r.status} ${url}`);
        const buf = await r.arrayBuffer();
        const asset = decodeOVM(buf);
        // The .ovm format doesn't bake AO into the file (it's purely a
        // function of coords). Compute it once on load so subsequent
        // re-renders use it.
        asset.aoBitmasks = _computeOvmAO(asset.coords, asset.count);
        console.log(`[ovm] parsed ${asset.count} voxels from ${url}, AO computed`);
        const id = _ovmRenderer.add({
            asset,
            position:   _ovmDefaultPosition(opts),
            rotation:   opts.rotation   ?? 0,
            scale:      opts.scale      ?? 1,
            voxelScale: opts.voxelScale ?? 1,
            tint:       opts.tint       ?? [1, 1, 1],
            name:       opts.name       ?? url.split("/").pop(),
        });
        console.log(`[ovm] added id=${id} at`, _ovmRenderer.entities.find(e => e.id === id).position);
        return id;
    },
    /** Add an already-decoded asset object — bypasses fetch. Computes AO
     *  if asset.aoBitmasks is missing. */
    add: (asset, opts = {}) => {
        if (!asset.aoBitmasks) {
            asset.aoBitmasks = _computeOvmAO(asset.coords, asset.count);
        }
        const id = _ovmRenderer.add({
            asset,
            position:   _ovmDefaultPosition(opts),
            rotation:   opts.rotation   ?? 0,
            scale:      opts.scale      ?? 1,
            voxelScale: opts.voxelScale ?? 1,
            tint:       opts.tint       ?? [1, 1, 1],
            name:       opts.name       ?? `inline-${Date.now()}`,
        });
        console.log(`[ovm] added inline asset id=${id} (${asset.count} voxels)`);
        return id;
    },
    list:   () => _ovmRenderer.list(),
    clear:  () => { const n = _ovmRenderer.clear(); console.log(`[ovm] cleared ${n}`); return n; },
    remove: (id) => { const ok = _ovmRenderer.remove(id); console.log(`[ovm] remove(${id}) = ${ok}`); return ok; },
    update: (id, patch) => _ovmRenderer.update(id, patch),
    /** v354 — { drawn, culled, total } from the last render call */
    getCullStats: () => _ovmRenderer.getCullStats(),
    /** v355 — globally toggle LoD on/off for all OVM entities */
    setLodEnabled: (enabled) => _ovmRenderer.setLodEnabled(enabled),
};
console.log("[OVM] ready — load a .ovm: ovm.load('http://127.0.0.1:8188/view?filename=asset.ovm')");

// v350 — MOL (.mol molecular structure) integration. Same multi-entity
// pattern as splat/p3d/ovm. Atoms render as instanced low-poly icospheres
// with CPK or pLDDT confidence coloring.
import { MolRenderer }    from "./engine/MolRenderer.js";          // round 350
import { decodeMOL }      from "./engine/molFormat.js";             // round 350
import { parsePDB }       from "./engine/molPdbParser.js";          // round 350
import { MolDemo }        from "./demos/mol/molDemo.js";            // round 350
const _molRenderer = new MolRenderer({ gl });

function _molDefaultPosition(opts) {
    if (opts.position) return opts.position.slice();
    return [
        (camera.position?.x ?? 0),
        (camera.position?.y ?? 5),
        (camera.position?.z ?? 0) - 15,
    ];
}

window.mol = {
    /** Load a .mol binary from a URL and add as a world entity. */
    load: async (url, opts = {}) => {
        console.log("[mol] loading", url);
        const r = await fetch(url, { cache: "no-store" });
        if (!r.ok) throw new Error(`mol fetch failed: ${r.status} ${url}`);
        const buf = await r.arrayBuffer();
        const mol = decodeMOL(buf);
        console.log(`[mol] parsed ${mol.count} atoms from ${url}`);
        const id = _molRenderer.add({
            mol,
            position:  _molDefaultPosition(opts),
            rotation:  opts.rotation ?? 0,
            scale:     opts.scale ?? 1,
            atomScale: opts.atomScale ?? 0.4,
            colorMode: opts.colorMode ?? "cpk",
            name:      opts.name ?? url.split("/").pop(),
        });
        return id;
    },
    /** Load a PDB text file (real protein data bank format) from a URL. */
    loadPdb: async (url, opts = {}) => {
        console.log("[mol] loading PDB from", url);
        const r = await fetch(url, { cache: "no-store" });
        if (!r.ok) throw new Error(`pdb fetch failed: ${r.status} ${url}`);
        const text = await r.text();
        const mol = parsePDB(text);
        console.log(`[mol] PDB parsed: ${mol.count} atoms / ${mol.residueCount} residues`);
        const id = _molRenderer.add({
            mol,
            position:  _molDefaultPosition(opts),
            rotation:  opts.rotation ?? 0,
            scale:     opts.scale ?? 1,
            atomScale: opts.atomScale ?? 0.4,
            colorMode: opts.colorMode ?? "cpk",
            name:      opts.name ?? url.split("/").pop(),
        });
        return id;
    },
    /** Add an already-decoded molecule struct. */
    add: (mol, opts = {}) => {
        const id = _molRenderer.add({
            mol,
            position:  _molDefaultPosition(opts),
            rotation:  opts.rotation ?? 0,
            scale:     opts.scale ?? 1,
            atomScale: opts.atomScale ?? 0.4,
            colorMode: opts.colorMode ?? "cpk",
            name:      opts.name ?? `inline-${Date.now()}`,
        });
        console.log(`[mol] added inline mol id=${id} (${mol.count} atoms)`);
        return id;
    },
    list:         () => _molRenderer.list(),
    clear:        () => { const n = _molRenderer.clear(); console.log(`[mol] cleared ${n}`); return n; },
    remove:       (id) => { const ok = _molRenderer.remove(id); console.log(`[mol] remove(${id}) = ${ok}`); return ok; },
    update:       (id, patch) => _molRenderer.update(id, patch),
    setColorMode: (id, mode) => _molRenderer.setColorMode(id, mode),
    /** v354 — { drawn, culled, total } from the last render call */
    getCullStats: () => _molRenderer.getCullStats(),
    /** v355 — globally toggle LoD on/off for all MOL entities */
    setLodEnabled: (enabled) => _molRenderer.setLodEnabled(enabled),
};
console.log("[MOL] ready — load a .mol: mol.load('http://.../structure.mol') or mol.loadPdb('https://files.rcsb.org/download/1ALA.pdb')");

// v351 — MTO (.mto medical tomography) integration. 22-byte stride
// matching the SimpleITK + 3D U-Net Python pipeline output. Smooth
// gradient normals give CT/MRI-style surface shading.
import { MtoRenderer } from "./engine/MtoRenderer.js";          // round 351
import { decodeMTO }   from "./engine/mtoFormat.js";             // round 351
import { MtoDemo }     from "./demos/mto/mtoDemo.js";            // round 351
const _mtoRenderer = new MtoRenderer({ gl });

function _mtoDefaultPosition(opts) {
    if (opts.position) return opts.position.slice();
    return [
        (camera.position?.x ?? 0),
        (camera.position?.y ?? 5),
        (camera.position?.z ?? 0) - 18,
    ];
}

window.mto = {
    /** Load a .mto binary from a URL and add as a world entity. */
    load: async (url, opts = {}) => {
        console.log("[mto] loading", url);
        const r = await fetch(url, { cache: "no-store" });
        if (!r.ok) throw new Error(`mto fetch failed: ${r.status} ${url}`);
        const buf = await r.arrayBuffer();
        const mto = decodeMTO(buf);
        console.log(`[mto] parsed ${mto.count} samples from ${url}`);
        const id = _mtoRenderer.add({
            mto,
            position:   _mtoDefaultPosition(opts),
            rotation:   opts.rotation   ?? 0,
            scale:      opts.scale      ?? 1,
            voxelScale: opts.voxelScale ?? 1,
            colorMode:  opts.colorMode  ?? "tissue",
            name:       opts.name       ?? url.split("/").pop(),
        });
        return id;
    },
    add: (mto, opts = {}) => {
        const id = _mtoRenderer.add({
            mto,
            position:   _mtoDefaultPosition(opts),
            rotation:   opts.rotation   ?? 0,
            scale:      opts.scale      ?? 1,
            voxelScale: opts.voxelScale ?? 1,
            colorMode:  opts.colorMode  ?? "tissue",
            name:       opts.name       ?? `inline-${Date.now()}`,
        });
        console.log(`[mto] added inline mto id=${id} (${mto.count} samples)`);
        return id;
    },
    list:         () => _mtoRenderer.list(),
    clear:        () => { const n = _mtoRenderer.clear(); console.log(`[mto] cleared ${n}`); return n; },
    remove:       (id) => { const ok = _mtoRenderer.remove(id); console.log(`[mto] remove(${id}) = ${ok}`); return ok; },
    update:       (id, patch) => _mtoRenderer.update(id, patch),
    setColorMode: (id, mode) => _mtoRenderer.setColorMode(id, mode),
    /** v354 — { drawn, culled, total } from the last render call */
    getCullStats: () => _mtoRenderer.getCullStats(),
    /** v355 — globally toggle LoD on/off for all MTO entities */
    setLodEnabled: (enabled) => _mtoRenderer.setLodEnabled(enabled),
};
console.log("[MTO] ready — load a .mto: mto.load('http://.../scan.mto')");

// v353 — WND fluid/wind field integration. Structurally different from
// the other formats: not instanced geometry, but a 3D RGBA32F texture
// raymarched in the fragment shader. NetCDF4/ERA5 + scipy.interpolate
// Python pipeline output.
import { WndRenderer } from "./engine/WndRenderer.js";   // round 353
import { decodeWND }   from "./engine/wndFormat.js";      // round 353
import { WndDemo }     from "./demos/wnd/wndDemo.js";     // round 353
import { ShowcaseDemo } from "./demos/showcase/showcaseDemo.js";   // round 356
import { SnakeDemo } from "./demos/snake/snakeDemo.js";              // round 360
import { TronDemo }  from "./demos/tron/tronDemo.js";                 // round 360
const _wndRenderer = new WndRenderer({ gl });

function _wndDefaultPosition(opts) {
    if (opts.position) return opts.position.slice();
    return [
        (camera.position?.x ?? 0),
        (camera.position?.y ?? 8),
        (camera.position?.z ?? 0) - 14,
    ];
}

window.wnd = {
    /** Load a .wnd binary from a URL and add as a volume-rendered world entity. */
    load: async (url, opts = {}) => {
        console.log("[wnd] loading", url);
        const r = await fetch(url, { cache: "no-store" });
        if (!r.ok) throw new Error(`wnd fetch failed: ${r.status} ${url}`);
        const buf = await r.arrayBuffer();
        const wnd = decodeWND(buf);
        console.log(`[wnd] parsed ${wnd.width}×${wnd.height}×${wnd.depth} from ${url}`);
        const id = _wndRenderer.add({
            wnd,
            position: _wndDefaultPosition(opts),
            rotation: opts.rotation ?? 0,
            scale:    opts.scale    ?? 6,
            mode:     opts.mode     ?? "magnitude",
            steps:    opts.steps    ?? 48,
            density:  opts.density  ?? 1.0,
            name:     opts.name     ?? url.split("/").pop(),
        });
        return id;
    },
    add: (wnd, opts = {}) => {
        const id = _wndRenderer.add({
            wnd,
            position: _wndDefaultPosition(opts),
            rotation: opts.rotation ?? 0,
            scale:    opts.scale    ?? 6,
            mode:     opts.mode     ?? "magnitude",
            steps:    opts.steps    ?? 48,
            density:  opts.density  ?? 1.0,
            name:     opts.name     ?? `inline-${Date.now()}`,
        });
        console.log(`[wnd] added inline wnd id=${id} (${wnd.width}×${wnd.height}×${wnd.depth})`);
        return id;
    },
    list:    () => _wndRenderer.list(),
    clear:   () => { const n = _wndRenderer.clear(); console.log(`[wnd] cleared ${n}`); return n; },
    remove:  (id) => { const ok = _wndRenderer.remove(id); console.log(`[wnd] remove(${id}) = ${ok}`); return ok; },
    update:  (id, patch) => _wndRenderer.update(id, patch),
    setMode: (id, mode) => _wndRenderer.setMode(id, mode),
    /** v354 — { drawn, culled, total } from the last render call */
    getCullStats: () => _wndRenderer.getCullStats(),
};
console.log("[WND] ready — load a .wnd: wnd.load('http://.../field.wnd')");

// v337 — Demo isolation. Tracks which background systems are allowed to
// run while a demo is active. Most demos benefit from a quiet world
// (no kaiju AI wandering, no civ sim ticking, no auto-spawns). Some
// demos welcome background activity (voice lab — fun to see the world
// behind the recognition panel). Benchmarks need exclusive CPU.
//
// Profile values:
//   "active"    — everything runs normally (kaiju demo, anything that
//                 IS the background activity)
//   "quiet"     — pauses kaiju AI ticks, civ sim, kaiju spawn checks,
//                 throw cinematic. Renderer + input + voxel world stay
//                 fully alive. Default for most demos.
//   "exclusive" — quiet, plus also pauses mesh PP, chunk streamer, and
//                 worker-pool jobs so benchmarks see clean CPU.
//
// The active profile is read by the main loop's individual tick calls
// (aiManager, civLoop, kaijuManager spawn, etc.). Demos set the
// profile via their `isolation` field — see DEMO_MODES below.
window._demoIsolation = "active";
window.getDemoIsolation = () => window._demoIsolation;
const _isIsolationQuiet     = () => window._demoIsolation !== "active";
const _isIsolationExclusive = () => window._demoIsolation === "exclusive";

// v442 — CLEAN STAGE for exclusive demos. When a demo declares
// isolation:"exclusive" it pauses the kaiju/civ sim AND now also renders a
// clean stage: the voxel world, water, grass, debris, and ambient civ/kaiju
// markers are hidden. Only entities the demo registers in
// window._isolationShowIds are drawn (null/empty = nothing), so e.g. the rig
// showcase shows its creatures against an empty sky with no kaiju behind them.
window._isolationShowIds = null;   // Set<entityId> | null
// v452 — "clean" hides the terrain like "exclusive" but shows ALL entities
// (no show-set filter), so a demo that just spawns its own objects runs in an
// empty room without each demo having to register a show-set. "exclusive"
// stays show-set-filtered for demos that curate exactly what's visible.
const _stageHidesBackground = () => window._demoIsolation === "exclusive" || window._demoIsolation === "clean";
const _filterStageEntities = (ents) => {
    const mode = window._demoIsolation;
    if (mode === "exclusive") {
        const show = window._isolationShowIds;
        return show ? ents.filter((e) => show.has(e.id)) : [];
    }
    // v509 — the blank-stage floor plate (a giant wad_plate) must NEVER render
    // outside its own exclusive stage. It was lingering into kaiju as the big
    // flat plane. Filter it out in every non-exclusive mode regardless of how/
    // when it was spawned — robust against boot-default blank_sandbox spawning
    // it before the first kaiju draw.
    ents = ents.filter((e) => e.kind !== "stage_floor");
    if (mode === "clean") {
        // v458 — a clean stage shows the demo's OWN spawns but not the kaiju /
        // civ simulation. Their mesh entities persist (so KAIJU can resume on
        // close) but we hide them here so the room stays empty.
        const exclude = new Set();
        try { for (const k of kaijuManager.kaiju.values()) if (k._meshEntityId != null) exclude.add(k._meshEntityId); } catch {}
        try { for (const c of civManager.getAll()) if (c._meshEntityId != null) exclude.add(c._meshEntityId); } catch {}
        return exclude.size ? ents.filter((e) => !exclude.has(e.id)) : ents;
    }
    return ents;   // active / quiet — show everything (minus the stage floor)
};

// v509 — scene diagnostics. Run these in the console and paste the output so
// stray entities (the "air cubes", the flat plane) can be pinned exactly.
//   window.diag.counts()  — every entity grouped by kind/asset
//   window.diag.air(35)   — entities at/above a Y (the cubes up high)
//   window.diag.big(20)   — large-scale entities (a giant flat plane = one of these)
window.diag = {
    _all() { try { return renderBridge.getVisibleEntities() || []; } catch (e) { console.warn("[diag] no entities:", e?.message); return []; } },
    counts() {
        const all = this._all(), m = {};
        for (const e of all) { const k = `${e.kind}/${e.assetId ?? "—"}`; m[k] = (m[k] || 0) + 1; }
        const rows = Object.entries(m).sort((a, b) => b[1] - a[1]);
        for (const [k, n] of rows) console.log(`[diag] ${String(n).padStart(5)}  ${k}`);
        console.log(`[diag] ${all.length} entities total`);
        return rows;
    },
    air(minY = 35) {
        const hits = this._all().filter((e) => e.y >= minY), m = {};
        for (const e of hits) { const k = `${e.kind}/${e.assetId ?? "—"}`; (m[k] = m[k] || []).push(e); }
        for (const [k, arr] of Object.entries(m)) {
            const s = arr[0];
            console.log(`[diag.air] ${k}: ${arr.length}  e.g. id=${s.id} y=${(s.y ?? 0).toFixed(1)} scale=${s.scale ?? s.scaleX} pos=(${(s.x ?? 0).toFixed(0)},${(s.y ?? 0).toFixed(0)},${(s.z ?? 0).toFixed(0)})`);
        }
        console.log(`[diag.air] ${hits.length} entities at/above y=${minY}`);
        return hits.length;
    },
    big(minScale = 20) {
        const hits = this._all().filter((e) => Math.max(e.scale || 0, e.scaleX || 0, e.scaleY || 0, e.scaleZ || 0) >= minScale);
        for (const e of hits) console.log(`[diag.big] ${e.kind}/${e.assetId ?? "—"} id=${e.id} scale=${e.scale ?? `${e.scaleX}x${e.scaleY}x${e.scaleZ}`} pos=(${(e.x ?? 0).toFixed(0)},${(e.y ?? 0).toFixed(0)},${(e.z ?? 0).toFixed(0)})`);
        console.log(`[diag.big] ${hits.length} large entities (scale ≥ ${minScale})`);
        return hits.length;
    },
};
console.log("[diag] ready — run window.diag.counts(), window.diag.air(), window.diag.big() and paste the output");

// v444 — CLEAN BOOT. The kaiju city simulation (auto-spawn, civ loop, AI,
// hellgate, birth/combat narrative sequences) no longer runs by default.
// It's gated behind window._kaijuSimEnabled, which is false on boot, so a
// fresh load is a quiet world with no kaiju spawning, no projectiles, no
// Ollama lore churn. Start it explicitly with kaijuSim.start() (or by
// selecting the KAIJU + TERRAIN demo, which sets demo.kaijuSim=true).
window._kaijuSimEnabled = false;
const _kaijuSimOn = () => window._kaijuSimEnabled && !_isIsolationQuiet();
worldTools3({ chunkStreamer, ENGINE_VERSION, main, world });

// Round 291 — adaptive view distance. Watches FPS and grows / shrinks
// world.gridRadius to maximize visible area without dropping below
// the target frame rate. Off by default (set enabled via console:
// gridGrow.setEnabled(true)) — opt-in so casual runs keep predictable
// world size. Lazy-imported so its perf footprint is zero until used.
let dynamicGridRadius = null;
try {
    const mod = await import("./world/DynamicGridRadius.js");
    dynamicGridRadius = new mod.DynamicGridRadius({
        world,
        fpsSource: window._perfStats ?? null,
        targetFps: 55,
        minRadius: 5,
        maxRadius: 12,
    });
    dynamicGridRadius.setEnabled(false);     // opt-in by default
    window.gridGrow = dynamicGridRadius;
    console.log("[gridGrow] mounted — gridGrow.setEnabled(true) to opt in");
} catch (e) {
    console.warn("[gridGrow] failed to mount:", e?.message ?? e);
}
// Round 266 — install window._clampCameraToGround(camera) globally so
// any auto-camera mode (cruise, sandbox, demo sequences, autopilot)
// can keep the camera above the terrain without each mode reimplementing
// the probe. CruiseDemo + sequencer call it; KaijuSandbox kept its
// own size-aware clamp.
installGlobalClamp(world);
// Round 379 — install window._safeMoveCamera + window._findSafePosition
// so every auto-camera move can route through the collision check.
// Used by wad.voxelize teleport, sequencer keyframes, and CS spawn.
installGlobalSafeMove(world);
// Round 31 — first-person actions: carve / fire-bolt / sprint all
// share a single energy bar that recharges over time.
const playerEnergy = new PlayerEnergy();
const playerEnergyHUD = new PlayerEnergyHUD();
// Round 270b — full-screen red-rim flash on damage. PlayerEnergy
// triggers it via window._damageFlash from applyDamage().
const { DamageFlash } = await import("./ui/DamageFlash.js");
const playerDamageFlash = new DamageFlash();
window._damageFlash = playerDamageFlash;
camera.playerEnergy = playerEnergy;
// Round 39 — expose so KaijuManager can damage player + target them
window._playerEnergy = playerEnergy;
// Player target ref for kaiju retaliation. Position lazily proxies to camera.
window._playerRef = {
    get position() { return camera.position; },
    isAlive: () => true,
};
const renderer  = new VoxelRenderer(gl, canvas);
// PATCH-VR4 -- when chunk streaming evicts a far chunk, free its GPU mesh
// immediately. (The renderer also runs a periodic orphan sweep as a net, so
// non-streamer removal paths -- world resets, console surgery -- get caught
// too, just up to ~2s later.)
chunkStreamer.onChunkUnloaded = (key) => { try { renderer.removeChunkMesh(key); } catch {} };
// v945 — LOD: tie distance fog to the LIVE draw distance so far terrain always
// fades into the horizon right at the load edge (hides the pop-in wall) and the
// fade follows the grid as it grows on idle (gridGrow). Recomputes only when the
// radius changes; the other renderers already mirror renderer.fogFar/fogNear.
// With distant hills there is no edge to hide, and the haze belongs to them.
window.autoFog = {
    isOn: () => { try { return localStorage.getItem("voxelengine.autoFog") !== "0"; } catch { return true; } },
    set:  (on) => { try { localStorage.setItem("voxelengine.autoFog", on ? "1" : "0"); } catch {} _lastFogFar = -1; },
};
window.drawDistance = {
    get: () => world.gridRadius,
    // growGrid takes how many rings to ADD. Given the radius itself, picking 8 loaded 15 rings and picking 6 loaded 13.
    set: (chunks) => { const r = Math.max(3, Math.min(48, Math.round(chunks))), more = r - world.gridRadius; if (more > 0) { try { world.growGrid?.(more); } catch {} } world.gridRadius = r; _lastFogFar = -1; return r; },
};
// The ground past the loaded chunks, in big blocks out to the horizon (render/farGround.mjs). Not on a stage that
// hides the ground, not round a world that was flattened (hills would stand at the edge of its floor) unless that floor is
// endless and only goes on as it is, and not under a
// moon or space sky.
const farGround = new FarGround(gl, world, { colorOf: voxelColor });
const _hillsShown = () => farGround.enabled && (!world.flat || !!world.flatFloor?.endless) && !_stageHidesBackground() && !skyRenderer.mode;   // mode 1 is a sky seen from space
window.distantHills = {
    isOn:  () => { try { return localStorage.getItem("voxelengine.distantHills") !== "0"; } catch { return true; } },
    set:   (on) => { try { localStorage.setItem("voxelengine.distantHills", on ? "1" : "0"); } catch {} farGround.enabled = !!on; },
    state: () => ({ on: farGround.enabled, shown: _hillsShown(), tiles: farGround.tiles.size, waiting: farGround._todo.length, built: farGround.built, buildMs: farGround.buildMs, drawn: renderer.stats.farGround }),
};
farGround.enabled = window.distantHills.isOn();

// Trees on the engine's own land (render/landTrees.mjs): scenery, near and far. On unless switched off: on a GTX 1080 they add a millisecond a frame at most (2026-12-25).
const landTrees = new LandTrees(gl, world), trunkAt = (on) => (on ? (x, y, z) => landTrees.trunkAt(x, y, z) : null);      // whoever walks asks the world for the trunks: no trees, no trunks
window.landTrees = {
    isOn: () => { try { return localStorage.getItem("voxelengine.landTrees") !== "0"; } catch { return true; } },
    set:  (on) => { try { localStorage.setItem("voxelengine.landTrees", on ? "1" : "0"); } catch {} renderer.trees = farGround.trees = on ? landTrees : null; world.trunkAt = trunkAt(on); if (!on) for (const m of renderer.meshes.values()) renderer._fell(m); },
    state: () => ({ on: !!renderer.trees, near: renderer.stats.trees, far: renderer.stats.farGround }),
};
renderer.trees = farGround.trees = window.landTrees.isOn() ? landTrees : null; world.trunkAt = trunkAt(window.landTrees.isOn());
let _lastFogFar = -1;
setInterval(() => {
    try {
        if (!window.autoFog.isOn()) return;
        const far = _hillsShown() ? HAZE : world.gridRadius * (world.chunkSize || 16) * 0.95;
        if (far === _lastFogFar) return;
        _lastFogFar = far;
        renderer.fogFar  = far;
        renderer.fogNear = far * 0.45 / 0.95;
    } catch {}
}, 750);
// v877 — expose so external overlay modules (cape-shield, magic carpet)
// can read renderer.sunDir for engine-consistent lighting integration.
window.renderer = renderer;
// v418 — instanced grass that follows the camera and sits on real terrain.
const vegetation = new Vegetation(gl, world, { enabled: true, density: 9000 });
window.vegetation = {
    on:      () => { vegetation.enabled = true;  vegetation._buildCenter = null; console.log("[vegetation] on"); },
    off:     () => { vegetation.enabled = false; console.log("[vegetation] off"); },
    density: (n = 9000) => { vegetation.setDensity(n); console.log("[vegetation] density", n); },
    wind:    (w = 1.0) => { vegetation.setWind(w); console.log("[vegetation] wind", w); },
    windDir: (deg) => { vegetation.windDir(deg); console.log(deg == null ? "[vegetation] wind auto-drift" : `[vegetation] wind locked to ${deg}°`); },
    windAuto:() => { vegetation.windAuto(); console.log("[vegetation] wind auto-drift"); },
    rebuild: () => { vegetation._buildCenter = null; console.log("[vegetation] will rebuild around camera"); },
    state:   () => vegetation.getState(),
};
// Honor the saved Grass preference (default on if never set).
try {
    if (typeof localStorage !== "undefined" && localStorage.getItem("voxelEngine.grass") === "0") {
        vegetation.enabled = false;
    }
} catch {}

// v4076 — instanced moss, on the stone/dirt tops grass has not claimed. Same instancing pipeline as vegetation
// above; placement comes from render/mossField.js so voxel moss and the planet's moss (es-box3d-fly3d.html)
// are one generator.
const mossPatches = new MossPatches(gl, world, { enabled: true, patches: 40 });
window.moss = {
    on:       () => { mossPatches.enabled = true;  mossPatches._buildCenter = null; console.log("[moss] on"); },
    off:      () => { mossPatches.enabled = false; console.log("[moss] off"); },
    density:  (n = 40) => { mossPatches.setDensity(n); console.log("[moss] density", n); },
    maxSlope: (s = 1.6) => { mossPatches.setMaxSlope(s); console.log("[moss] maxSlope", s); },
    rebuild:  () => { mossPatches._buildCenter = null; console.log("[moss] will rebuild around camera"); },
    state:    () => mossPatches.getState(),
};
// Honor the saved Moss preference (default on if never set) -- same idiom as Grass above.
try {
    if (typeof localStorage !== "undefined" && localStorage.getItem("voxelEngine.moss") === "0") {
        mossPatches.enabled = false;
    }
} catch {}

// v4077 — ONE procedural root/arch landmark (world/rootArch.js), placed once near spawn rather than scattered
// like moss or grass. Retries its placement search every ~800ms until real terrain streams in under a
// qualifying site, then never rebuilds again -- the opposite of MossPatches' rebuild-on-camera-move above.
const rootArchLandmark = new RootArchLandmark(gl, world, { enabled: true });
window.rootArch = {
    on:    () => { rootArchLandmark.enabled = true;  console.log("[rootArch] on"); },
    off:   () => { rootArchLandmark.enabled = false; console.log("[rootArch] off"); },
    state: () => rootArchLandmark.getState(),
};
try {
    if (typeof localStorage !== "undefined" && localStorage.getItem("voxelEngine.rootarch") === "0") {
        rootArchLandmark.enabled = false;
    }
} catch {}

// What stands on the ground is drawn only where the ground is drawn (render/groundCover.mjs). A chunk whose mesh is
// not built yet, or that the world has dropped, takes its grass, moss, trees, decor and scattered props with it, so
// far ones do not hang in the sky. Kaiju, civilians, vehicles and anything in the air are left alone, and so is a
// stage that hides the ground on purpose.
const _hasGround = (key) => renderer.hasGround(key);
const _isPlanted = (id) => treeSpawner.isPlanted(id) || !!window.biomeDecorPool?.isPlanted(id) || !!window.kitScatter?.isPlanted(id);
const _overGround = (ents) => _stageHidesBackground() ? ents : onDrawnGround(ents, _isPlanted, _hasGround, world.chunkSize);

// v419 — WAD Doom sprite billboard renderer. Draws window._wadBillboards
// (a BillboardManager, set when a WAD is voxelized in Doom mode) as
// alpha-tested camera-facing quads. No-op until a WAD with sprites is
// loaded, or wadSprites.test() seeds a demo so it can be verified
// without a WAD on hand.
const wadBillboardRenderer = new WadBillboardRenderer(gl, { enabled: true });
// v421 — aquarium glass + caustics. Inactive until the aquarium demo
// calls window.aquariumTank.setActive(true, bounds). Rendered each frame
// (no-op when inactive).
const aquariumTank = new AquariumTankRenderer(gl);
window.aquariumTank = aquariumTank;
window.wadSprites = {
    on:    () => { wadBillboardRenderer.enabled = true;  console.log("[wadSprites] on"); },
    off:   () => { wadBillboardRenderer.enabled = false; console.log("[wadSprites] off"); },
    state: () => wadBillboardRenderer.getState(),
    clearTextures: () => wadBillboardRenderer.clearTextureCache(),
    // Seed a few demo billboards around the camera using a generated
    // sprite (a little humanoid cutout), so the draw path can be verified
    // before any real WAD is loaded.
    test: async (n = 8) => {
        const { BillboardManager } = await import("./tools/wadBillboards.js");
        const bm = new BillboardManager({ halfSize: 2.2 });
        // Build a 24×40 RGBA humanoid: transparent bg, colored figure.
        const W = 24, H = 40, rgba = new Uint8Array(W * H * 4);
        const put = (x, y, r, g, b) => { const i = (y * W + x) * 4; rgba[i] = r; rgba[i+1] = g; rgba[i+2] = b; rgba[i+3] = 255; };
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const cx = x - 12;
            if (y < 10 && cx*cx + (y-6)*(y-6) < 24) put(x, y, 210, 170, 130);          // head
            else if (y >= 10 && y < 28 && x > 6 && x < 18) put(x, y, 120, 40, 40);     // torso
            else if (y >= 28 && (x > 7 && x < 11 || x > 13 && x < 17)) put(x, y, 60, 50, 90); // legs
        }
        bm.registerFrame("TEST", "A", 1, { width: W, height: H, rgba });
        const c = (typeof camera !== "undefined" && camera.position) ? camera.position : { x: 0, y: 0, z: 0 };
        for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            bm.spawn({ x: c.x + Math.cos(a) * 10, y: c.y, z: c.z + Math.sin(a) * 10, name: "TEST", frame: "A", rot: 1, scale: 1.4 });
        }
        window._wadBillboards = bm;
        console.log(`[wadSprites] test: spawned ${n} demo billboards around the camera`);
        return bm.count();
    },
};

// v414 — opt-in per-voxel detail texture console API. Default OFF, so the
// renderer is unchanged until you turn it on. Test on your GPU:
//   voxelDetail.on()            — enable at default strength (0.6)
//   voxelDetail.set(0.4)        — set blend amount 0..1
//   voxelDetail.scale(0.18)     — tiling frequency (lower = bigger features)
//   voxelDetail.off()           — disable (back to flat-color voxels)
//   voxelDetail.state()         — read current { mix, scale }
window.voxelDetail = {
    on:    (mix = 0.6) => { renderer.setDetailMix(mix); console.log("[voxelDetail] on, mix", mix); },
    off:   () => { renderer.setDetailMix(0); console.log("[voxelDetail] off"); },
    set:   (v) => { renderer.setDetailMix(v); console.log("[voxelDetail] mix", v); },
    scale: (v) => { renderer.setDetailScale(v); console.log("[voxelDetail] scale", v); },
    state: () => renderer.getDetailState(),
    // Swap in custom RGBA pixels (e.g. a WAD wall texture). POT dims tile best.
    texture: (rgba, w, h) => { renderer.setDetailTexture(rgba, w, h); console.log("[voxelDetail] generic layer set", w + "x" + h); },
    // v426 (Tier B) — set one material's array layer to a real texture.
    // layer: 0 stone, 1 dirt, 2 grass, 3 sand, 4 snow, 5 lava, 6 generic.
    layer: (n, rgba, w, h) => { renderer.setDetailLayer(n, rgba, w, h); console.log("[voxelDetail] layer", n, "set", w + "x" + h); },
};
console.log("[voxelDetail] opt-in per-voxel detail texture ready (OFF). 'voxelDetail.on()' to test.");
window._voxelRenderer = renderer;   // round 43p - so GFX panel can toggle frustum cull

// Round 22 — atmospheric upgrade. SkyRenderer draws procedural sky
// gradient with sun disc each frame BEFORE terrain. Its horizon
// color and sun direction are shared with the terrain renderer's
// fog uniform so distant terrain fades into the sky horizon
// continuously (rather than ending at a hard band).
const skyRenderer = new SkyRenderer(gl);
renderer.sunDir   = skyRenderer.getSunDir();

// v438 — wind-driven cloud layer (opt-in). Drifts with the same wind the
// grass uses. window.clouds.cumulus()/cumulonimbus()/stratus()/cirrus()/
// stratocumulus()/nimbostratus()/off(), or pick a type in Settings → World.
const cloudLayer = new CloudLayer(gl);
// v453 — underwater caustics overlay (reviewed-water-dump math, grafted as a
// self-contained DOM overlay; complements the existing submerged tint).
const underwaterFx = new UnderwaterCaustics({});
window.underwater = {
    on:  () => { underwaterFx.setEnabled(true);  console.log("[underwater] caustics ON"); },
    off: () => { underwaterFx.setEnabled(false); console.log("[underwater] caustics OFF"); },
    intensity: (v) => { underwaterFx.intensity = Math.max(0, +v || 1); return underwaterFx.intensity; },
    status: () => ({ enabled: underwaterFx.enabled, amount: +underwaterFx.amount.toFixed(2) }),
};
// v526 — arm caustics so they auto-show when SwimMode reports the eye submerged.
// `auto` gates the automatic drive (loop calls underwaterFx.update with the
// submerged flag); window.underwater.off() still force-hides.
underwaterFx.setEnabled(true);
window.underwater.auto = true;
// v526 — open-world waterline check. SwimMode only covers FPS + Ollama-level
// rooms; this detects the camera eye inside an ocean/lake/river WATER voxel so
// caustics + depth tint trigger in free-fly too.
let _uwActive = false, _uwBaseSpeed = 0;
function _eyeUnderwater() {
    if (!world?.voxelAt || !camera?.position) return false;
    const v = world.voxelAt(Math.floor(camera.position.x), Math.floor(camera.position.y), Math.floor(camera.position.z));
    return v === 10 || v === 11;   // WATER or FLOWING_WATER
}
window.clouds = {
    set:  (type) => { if (type === "automatic" || type === "auto") return window.clouds.auto(true); window.clouds._auto = false; const ok = cloudLayer.setType(type, camera.position.x, camera.position.z); try { localStorage.setItem("voxelengine.clouds", ok ? type : "off"); } catch {} console.log(ok ? `[clouds] ${type} overhead, drifting with the wind` : `[clouds] unknown type "${type}"`); return ok; },
    off:  () => { window.clouds._auto = false; cloudLayer.off(); try { localStorage.setItem("voxelengine.clouds", "off"); } catch {} console.log("[clouds] cleared"); },
    speed: (s) => { cloudLayer.speedScale = +s || 1.6; console.log(`[clouds] drift speed ×${cloudLayer.speedScale}`); },
    current: () => window.clouds._auto ? "automatic" : (cloudLayer.enabled ? cloudLayer.type : "off"),
    cumulus: () => window.clouds.set("cumulus"),
    cumulonimbus: () => window.clouds.set("cumulonimbus"),
    stratus: () => window.clouds.set("stratus"),
    stratocumulus: () => window.clouds.set("stratocumulus"),
    cirrus: () => window.clouds.set("cirrus"),
    nimbostratus: () => window.clouds.set("nimbostratus"),
};
// v1094 — Automatic clouds: pick a sensible cloud type from the current emulated
// weather, and conjure a tornado when it turns stormy. Re-evaluates on each
// weather change while auto is on. window.clouds.auto(true) / set("automatic").
window.clouds._auto = false;
window.clouds._autoPrevStorm = false;
window.clouds.isAuto = () => !!window.clouds._auto;
const _STATE_TO_CLOUD = { clear: "off", cloudy: "stratocumulus", rain: "nimbostratus", snow: "stratus", blizzard: "stratus", storm: "cumulonimbus", fog: "stratus", mist: "stratus" };
window.clouds._applyAuto = () => {
    try {
        const st = (window.weatherSystem && window.weatherSystem.state) || "clear";
        const want = _STATE_TO_CLOUD[st] || "off";
        if (want === "off") cloudLayer.off(); else cloudLayer.setType(want, camera.position.x, camera.position.z);
        const isStorm = (st === "storm");
        // Conjure a tornado on the transition INTO a storm (once), not every re-eval.
        const firedTornado = isStorm && !window.clouds._autoPrevStorm;
        if (firedTornado) { try { window.vortex?.tornado?.(); } catch {} }
        window.clouds._autoPrevStorm = isStorm;
        console.log(`[clouds] automatic → ${want} (weather: ${st})${firedTornado ? " + tornado" : ""}`);
    } catch (e) { console.warn("[clouds] auto apply failed:", e?.message || e); }
};
window.clouds.auto = (on = true) => {
    window.clouds._auto = !!on;
    try { localStorage.setItem("voxelengine.clouds", on ? "automatic" : (cloudLayer.enabled ? cloudLayer.type : "off")); } catch {}
    if (on) window.clouds._applyAuto();
    return on;
};
window.addEventListener("engine:weatherChanged", () => { if (window.clouds._auto) window.clouds._applyAuto(); });
console.log("[CLOUDS] 'clouds.cumulus()' / '.cumulonimbus()' / '.stratus()' / '.cirrus()' / '.stratocumulus()' / '.nimbostratus()' · '.off()'");
// v452 — clouds ON by default (drifting cumulus). Respects a saved choice:
// clouds.off() / Settings → World remembers "off" or a specific type.
try {
    const _cloudPref = localStorage.getItem("voxelengine.clouds");
    if (_cloudPref === "automatic") {
        window.clouds._auto = true;
        setTimeout(() => { try { if (window.clouds._auto) window.clouds._applyAuto(); } catch {} }, 1500);
        console.log("[clouds] automatic mode on (remembered) — picks cloud type from weather");
    } else if (_cloudPref !== "off") {
        const t = (_cloudPref && cloudLayer.setType(_cloudPref, camera.position.x, camera.position.z)) ? _cloudPref
                : (cloudLayer.setType("cumulus", camera.position.x, camera.position.z), "cumulus");
        console.log(`[clouds] ${t} on by default — clouds.off() to clear (remembered).`);
    }
} catch {}

// Round 48 — sun lens flare overlay. Reads sun direction + camera
// orientation each frame; renders HTML disc + ghosts when sun is in view.
const sunFlare = new SunFlare({ skyRenderer, camera });
renderer.fogColor = skyRenderer.getHorizonColor();

// Round 24 — sprite atlas for particles + bloom post-process.
// Atlas has 8 procedurally-drawn sprites in a 4x2 grid; particles
// pick one via SPRITE.* index. BloomPass renders scene to FBO,
// extracts bright pixels, blurs, composites additively.
const spriteAtlas = new SpriteAtlas(gl);
picture1({ BloomPass, BTCADDR, canvas, Fsr1Pass, Fsr2Pass, FxaaPass, gl, GRASS_CPU, GRASS_UNIFORM_DEFAULTS, main, makeGrassMaterial, makeSwiftShaderPass, PhosphorPass, RunnerPanel, SECP, SLOPE_CULL, SLOPE_SHOULDER, SmaaPass, SWIFT_CPU, SWIFT_DEFAULTS, SWIFT_KNOBS, swiftShaderNames });
// Round 317 — shadow resolution dropped from 2048² → 1024². Round
// 318 — dropped further to 512². At 4 FPS the shadow GPU work is
// non-trivial, and at typical view distance 512² depth is
// indistinguishable from 1024² for voxel-world shadows. Configurable
// via window.engineConfig.shadowMapSize for users who want crisper
// shadow edges at perf cost.
const shadowMapSize = (typeof window !== "undefined" && window.engineConfig?.shadowMapSize) || 512;
const shadowPass = new ShadowPass(gl, shadowMapSize);   // round 43k - directional sun shadow

// Round 301 — Cascaded Shadow Maps. Renders alongside the single-pass
// ShadowPass above. The voxel/entity renderers still sample the single
// shadowPass (the canonical near-camera shadow); CSM cascades populate
// independently and are exposed via window.csm for the (forthcoming)
// shader rewrite that will sample per-cascade. Wired-but-passive — the
// machinery runs and its outputs are available, but visual change
// requires the renderer's FS update tracked in
// docs/csm-integration-r301.md.
const { CascadedShadowPass } = await import("./render/CascadedShadowPass.js");
const csm = new CascadedShadowPass(gl, {
    numCascades: 3,
    size: 1024,
    nearPlane: 0.1,
    farPlane: 250,
    lambda: 0.5,
});
window.csm = csm;
// Round 301 — CSM cascade render is OFF by default (3× the voxel depth
// pass cost; only worth it once the FS samples per-cascade). Toggle
// via window.csm._renderOn = true to start populating the cascade
// textures for the shader-integration round.
csm._renderOn = false;
// Round 301 — SSAO tuning passthrough. The existing SSAO in BloomPass
// (round 52) already renders on by default at strength 0.85. Expose
// runtime controls so it can be A/B-tested against the unlit baseline.
//   window.ssao.setStrength(0..1)
//   window.ssao.setRadius(0..3)      how far off a neighbor still shades, in world units
//   window.ssao.setBias(0..0.1)      how far it has to stand out of the surface
//   window.ssao.off() / on() / status()
window.ssao = {
    setStrength: (v) => { bloomPass.ssaoStrength = Math.max(0, Math.min(1, v)); },
    setRadius:   (v) => { bloomPass.ssaoRadius   = Math.max(0.01, v); },
    setBias:     (v) => { bloomPass.ssaoBias     = Math.max(0, v); },
    off:         () => { bloomPass.ssaoStrength = 0.0; },
    on:          () => { bloomPass.ssaoStrength = 0.85; },
    status:      () => ({
        strength: bloomPass.ssaoStrength,
        radius:   bloomPass.ssaoRadius,
        bias:     bloomPass.ssaoBias,
    }),
};
const turretRenderer = new TurretRenderer(gl);  // round 43r - half-dome + tube turret visuals
const gfxSettings = new GraphicsSettings();    // round 43l - runtime feature toggles
window._gfxSettings = gfxSettings.state;
// round 43p - perf snapshot consumed by graphics settings panel
window._perfStats = { fps: 0, frameMs: 0, build: 0, entCount: 0 };

// v413 — F1 performance overlay. Dynamically imported + try/caught so a
// stale or missing PerfHUD.js (e.g. browser cached a 404 from before the
// file existed) degrades to "no overlay" instead of crashing engine boot.
// v415 — was a static import; a failed static import is fatal, so a
// non-essential overlay must never be one.
let perfHUD = null;
(async () => {
    try {
        const { PerfHUD } = await import("./ui/PerfHUD.js");
        perfHUD = new PerfHUD({
            extraSources: {
                gpuParticles: () => window.gpuParticles,
                chunkCount:   () => { try { return world.chunks.size; } catch { return null; } },
                kaijuCount:   () => { try { return kaijuManager.size(); } catch { return null; } },
                civCount:     () => { try { return civManager.size(); } catch { return null; } },
            },
        });
        window.perfHUD = perfHUD;
        console.log("[PERF-HUD] press ` (backtick) or F1 for the performance overlay · window.perfHUD.toggle()");
    } catch (e) {
        console.warn("[PERF-HUD] overlay unavailable (PerfHUD.js failed to load — try a hard refresh):", e?.message ?? e);
    }
})();
window.addEventListener("keydown", (e) => {
    // v419 — backtick is the primary toggle (F1 is often swallowed by the
    // browser's Help shortcut). Both work; ignore when typing in a field.
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || e.target?.isContentEditable) return;
    if (e.code === "Backquote" || e.key === "`" || e.code === "F1" || e.key === "F1") {
        e.preventDefault();
        if (perfHUD) perfHUD.toggle();
        // Fallback: if PerfHUD failed to load (e.g. a stale cached module),
        // open the worker-pool perf dashboard so the key still does something.
        else if (window.perf?.toggle) { window.perf.toggle(); }
        else console.warn("[PERF] overlay unavailable — hard-refresh (Ctrl+Shift+R) to reload PerfHUD.js");
    }
});

// Round 23 — particle system. Single shared pool of 2000 particles
// fed by multiple emitters. ParticleSystem renders billboards;
// emitters drive spawn() based on world state and events.
const particles = new ParticleSystem(gl, {
    maxParticles: 2000,
    atlas: spriteAtlas,
    fogColor: skyRenderer.getHorizonColor(),
    fogNear: 60.0,
    fogFar:  220.0,
});
// v877 — expose for hit-VFX spawning from external overlay modules
// (cape-shield impact sparks etc).
window.particles = particles;
const lavaEmbers = new LavaEmberEmitter({
    particles, world, camera,
    scanRadius: 60, scanInterval: 0.4, embersPerScan: 8,
});
const memoryShimmer = new MemoryShimmerEmitter({
    particles, world, camera,
});
const highlight = new VoxelHighlight(gl);
// v613 — second highlight for "selected" voxel (persistent until next click).
// Hover stays yellow via `highlight`; selection is cyan via this one. Both are
// exposed as window globals so the sandbox demo / editor can call setTarget()
// on them without us threading references through every demo.
const selectionHighlight = new VoxelHighlight(gl, { r: 0, g: 0.85, b: 1, a: 1 });
window._hoverHighlight     = highlight;
window._selectionHighlight = selectionHighlight;
const hud       = new HUD();
try { window._hud = hud; } catch {}   // v1561 — Settings -> Weather triggers hud._fetchLiveWx()

// Round 47 — toast notifications + tamagotchi window. Both subscribe
// to bridge messages once the bridge is constructed (later in main).
// We hold off on instantiating until after wsBridge exists — see below.

// Water renderer — wave-animated translucent surface for water voxels.
// Flipping skipWater excludes water IDs (10, 11) from the greedy mesh
// so they don't render twice. Clear the existing mesh cache so any
// pre-built meshes get regenerated without water on the next frame.
const waterRenderer = new WaterRenderer(gl, world);

// WaterField — event-driven ripple/splash/tidal layer that rides on top of
// WaterRenderer's ambient waves. baseLevel MUST be set to your actual water-
// surface Y to be useful (voxel water level + 1). Finite 256x256 patch centered
// near origin; recenter with waterField.setOrigin(x,z) when roaming.
//   waterField.setBaseLevel(Y) · waterField.splash(x,z,force) ·
//   waterField.tidalWave({ edge:'west', speed:24, amplitude:6, thickness:5 })
const waterField = new WaterField({
    gl, width: 256, depth: 256, cellSize: 1,
    originX: -128, originZ: -128, baseLevel: 9,  // WATER_LEVEL(8) + 1 — surface sits atop the level-8 voxels
});
waterRenderer.setWaterField(waterField);
try { waterRenderer.setMeshedChunks(renderer.meshes); } catch {}   // v511 — water waits for land to be drawn
let _wfLast = performance.now();
picture2({ agreement, calibrateFps, camera, decodeFrameIndex, digest, driftProfile, EFFECT_PASSES, effectCensus, framePlan, loadSchematicIntoWorld, MC_NAME_FOR, parseLego, parseSchematic, renderer, VideoFrameSource, waterField, waterRenderer, world, writeSchem });

// ----------------------------------------------------------------------
// PERSISTENCE — restore any prior world state, then schedule autosave
// ----------------------------------------------------------------------
// We seed the lake BEFORE loading so the lake is part of the "fresh
// world" baseline; loadWorld() then overwrites any chunk that was
// modified in the previous session, including the lake area if the
// user changed it. The seed is idempotent — running it again writes
// the same lake voxels.
const persistence = new WorldPersistence(world);
// Round 168 (v663) — persistence.load() is now async (IndexedDB-backed).
// Top-level await in an ES module is supported and pauses everything below
// this line until the world payload is restored — which is exactly what
// we want (no render before the restore completes).
const loadResult = await persistence.load();
startup3({ _reproParams, camera, loadResult, main, persistence, renderer, reproParams, world });

// Round 29 — biome system. BiomeMap is a deterministic procedural
// classifier (5 biomes via 2-octave value noise); BiomePainter walks
// a 200x200 region around origin and modifies surface voxels per
// biome (snow caps, ash, lava, sand patches). Painter is one-shot
// per-world (localStorage flag) — first load paints, subsequent
// loads skip since persistence saved the modifications.
// v339 — terrain seed is read from localStorage so freshWorld() can
// randomize it. Default 1337 preserves identical worlds across reloads
// (deterministic procedural gen). Random seed = new mountains, new
// biome layout, new kaiju spawn spots.
function _getWorldSeed() {
    try {
        const v = localStorage.getItem("voxelengine.worldSeed");
        if (v != null && /^\d+$/.test(v)) return parseInt(v, 10);
    } catch {}
    return 1337;
}
const _WORLD_SEED = _getWorldSeed();
const biomeMap = new BiomeMap({ seed: _WORLD_SEED });
const biomePainter = new BiomePainter({
    world,
    biomeMap,
    region: 200,
    center: { x: 0, z: 0 },
});
biomePainter.paint();

// Round 33 — caves + ruins. Both are one-shot terrain decoration
// gated by their own localStorage flags. Caves carve underground
// tunnels via 3D noise; ruins stamp weathered megastructures on
// surface in plains/jungle biomes.
// v359 — derive a single world seed from worldSeed.js so caves, decor,
// and any future generators share determinism across reloads.
const WORLD_SEED = ensureSeeded();
const caveCarver = new CaveCarver({ world, region: 200, center: { x: 0, z: 0 }, seed: WORLD_SEED });
caveCarver.carve();
const ruinPlacer = new RuinPlacer({ world, biomeMap, region: 180, count: 8 });
ruinPlacer.place();

// v429 — biome/cave/ruin painting calls setVoxel, which marks every
// touched chunk _modified. That content regenerates deterministically
// on load (the painters re-run via their localStorage flags), so saving
// it is pointless AND blew localStorage quota (a fresh world carves ~98k
// + paints ~43k voxels → multi-MB diff → "autosave failed: quota" every
// 30s, plus the wasted serialization stutter). Clear _modified now so the
// procedural baseline isn't persisted; only genuine post-boot edits save.
{
    let _cleared = 0;
    for (const c of world.chunks.values()) { if (c._modified) { c._modified = false; _cleared++; } }
    if (_cleared) console.log(`[main] marked ${_cleared} procedurally-generated chunks as baseline (kept out of save diff)`);
}

// Round 214 — re-decorate after every world.regenerate(). The painter
// + carver + ruin placer were one-shot per browser via localStorage;
// every demo that called world.regenerate() (lunar lander, OGRE, etc.)
// silently wiped the biome decoration and we never re-applied. The
// onRegenerate hook fixes that: each regen re-runs the same painters
// in force mode so the rich landscape persists across demos.
let _regenDecorPool = null;     // forward-declared, filled below
world.onRegenerate(() => {
    // v550 — abstract demos (no `terrain` flag) get NO biome paint, ruins,
    // or decor props, and we drop any decor entities a prior terrain demo
    // left behind. Only terrain demos re-decorate.
    const wantTerrain = (typeof window === "undefined" || window._demoWantsTerrain !== false) && !world.flat;   // a flattened world is a bare floor
    if (!wantTerrain) {
        if (_regenDecorPool) { try { _regenDecorPool.clear?.(); } catch {} }
        return;
    }
    try {
        biomePainter.paint({ force: true });
        caveCarver.carve({ force: true });
        ruinPlacer.place({ force: true });
        // v429 — same baseline treatment as the boot path: keep the
        // regenerated procedural voxels out of the save diff.
        for (const c of world.chunks.values()) c._modified = false;
    } catch (e) {
        console.warn("[regen-decor] re-paint failed:", e?.message ?? e);
    }
    // Re-fan-out the worker decoration pool too. v550 — clear the OLD props
    // first; previously plan() ran without clearing, so biome decor also
    // accumulated across demo switches.
    if (_regenDecorPool) {
        try { _regenDecorPool.clear?.(); } catch {}
        _regenDecorPool.plan({ region: 200, density: 1.0 }).catch(() => {});
    }
});

// Round 32 — weather + day/night cycle. Drives sun rotation +
// weather state (clear/cloudy/rain/snow/storm) + particle effects.
// Updates skyRenderer colors + sun direction each frame; voxel
// renderer's fogColor uniform tracks horizonColor. events ref
// patched in after civEvents is constructed (sequencing).
const weatherSystem = new WeatherSystem({
    particles,
    biomeMap,
});
weather1({ gameRainbow, gameWet, weatherSystem });

// Round 157 — atmosphere layer. Self-contained module owning a cloud
// sprite layer at sky altitude + lightning streak visualizer that
// fires on storm flashes. Reads weather state each tick. Renders
// after sky, before opaque entities so terrain can occlude clouds.
const atmosphereSystem = new AtmosphereSystem(gl, weatherSystem);
// v1278 — clouds. #1 cloud shadows (in the voxel shader) + #2 volumetric layer,
// both toggled in Settings -> Graphics (Render), persisted in localStorage. Default off.
// v1279 — own key "voxelengine.cloudsFx" so it can't collide with the sprite-cloud
// layer's "voxelengine.clouds" (which stores a type string, not JSON).
const cloudVolume = new CloudVolume(gl);
const _tellFsr2 = [vegetation, cloudLayer, cloudVolume].map((x) => (v) => x.renderMotion(v));   // what sways and drifts tells FSR 2 where it was
const _cloudCfg = (() => { try { return JSON.parse(localStorage.getItem("voxelengine.cloudsFx") || "{}"); } catch { return {}; } })();
// v2371 -- volumetric clouds ON by default (CloudVolume already self-shadows against the orbiting sun via a per-frame
// setSun + light-march; it was just gated off). A saved toggle still wins; ?clouds=flat forces the cheap billboard
// layer, ?clouds=volumetric forces the raymarch. This is why index.html now shows the sun lighting the clouds in 3D.
{ try { const u = new URLSearchParams(location.search).get("clouds");
    if (u === "flat") _cloudCfg.volumetric = false; else if (u === "volumetric") _cloudCfg.volumetric = true;
    else if (_cloudCfg.volumetric === undefined) _cloudCfg.volumetric = true; } catch {} }
function applyCloudSettings(){
    renderer.cloudShadow = { on: !!_cloudCfg.shadows, coverage: _cloudCfg.coverage ?? 0.5, scale: _cloudCfg.scale ?? 0.0035, darken: _cloudCfg.darken ?? 0.45 };
    if (cloudVolume) cloudVolume.enabled = !!_cloudCfg.volumetric;
}
function setCloudSetting(key, val){ _cloudCfg[key] = val; try { localStorage.setItem("voxelengine.cloudsFx", JSON.stringify(_cloudCfg)); } catch {} applyCloudSettings(); }
window.cloudSettings = { get: () => ({ ..._cloudCfg }), set: setCloudSetting };
applyCloudSettings();
// small persistent toggles (Settings panel isn't instantiated in this build, so this
// is the reliable "checkbox setting" surface). Bottom-left, dim until enabled.
try {
    addEventListener("DOMContentLoaded", () => {
        const wrap = document.createElement("div");
        wrap.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:99997;display:flex;gap:6px;font:11px system-ui;";
        const mk = (key, label, title) => {
            const b = document.createElement("button");
            b.title = title; b.textContent = label;
            b.style.cssText = "padding:5px 9px;border-radius:7px;border:1px solid #2a4a66;background:#0b1622;color:#9fd0ff;cursor:pointer;opacity:0.5;";
            const sync = () => { const on = !!_cloudCfg[key]; b.style.opacity = on ? "1" : "0.5"; b.style.borderColor = on ? "#5fa8e0" : "#243a4a"; };
            b.addEventListener("click", () => { setCloudSetting(key, !_cloudCfg[key]); sync(); });
            sync(); return b;
        };
        wrap.appendChild(mk("shadows", "☁ Shadows", "Cloud shadows on the ground (cheap)"));
        wrap.appendChild(mk("volumetric", "☁ Volumetric", "Raymarched volumetric clouds (heavier — tune on your rig)"));
        document.body.appendChild(wrap);
    });
} catch (e) {}

// Autosave every 30s + on unload — small enough to not stall the loop,
// frequent enough that an accidental tab close doesn't lose much.
//
// Round 168 (v663) — persistence is now IndexedDB-backed (v662 had a
// localStorage quota circuit breaker; v663 removed the 5MB cap entirely
// by switching backends). IDB writes are async + non-blocking + support
// Uint8Arrays directly (no base64 inflate). Saves no longer stall the
// main thread; the every-30s lockup pattern is gone.
//
// The circuit breaker stays as defense-in-depth — IDB can theoretically
// hit quota too (full disk, restrictive browser policy, private browsing),
// but in practice almost never does.
const _autosaveHandle = setInterval(async () => {
    const r = await persistence.save();
    persistence.saveCamera(camera);
    if (!r.ok) {
        if (r.fatalQuota) {
            console.warn(
                `[main] autosave disabled this session — IndexedDB quota exceeded` +
                (r.jsonBytes ? ` (~${(r.jsonBytes/1024/1024).toFixed(1)}MB payload)` : ``) +
                `. Storage is full or restricted. Options:\n` +
                `  • hardResetWorld()             — wipe everything and start fresh\n` +
                `  • persistence.resumeAutosave() — retry after freeing browser storage\n` +
                `  • navigator.storage.estimate().then(console.log) — see what's available\n` +
                `  • ignore — engine plays fine, you just lose this session on tab close`
            );
            clearInterval(_autosaveHandle);
        } else {
            console.warn(`[main] autosave failed: ${r.error}`);
        }
    }
}, 30_000);
window._autosaveHandle = _autosaveHandle;   // exposed so persistence.resumeAutosave can re-arm

window.addEventListener("beforeunload", () => {
    // Fire-and-forget. IDB transactions don't await reliably during unload,
    // but modern browsers usually let in-flight transactions complete. If
    // they don't, the next autosave cycle picks up the work — we lose at
    // most one 30s window of edits, same as the v662 behavior.
    persistence.save();
    persistence.saveCamera(camera);
});

// ----------------------------------------------------------------------
// NETWORK + EXCEL BRIDGE — unchanged
// ----------------------------------------------------------------------
const net    = new NetClient();
const router = new CommandRouter(world, net);
const bridge = new WSBridge(router);
peers1({ bridge, canvas, ENGINE_VERSION, probeGpuString, router });

// Round 47 — toast system + tamagotchi window. Both live throughout
// the session; bridge listeners pick up "toast" / "tama" messages from
// PowerShell, VBA, KPopListener, etc.
const toaster = new Toaster({ bridge });
window._toaster = toaster;
// v1977 — quiet update nudge: once, a while after boot, check if any MONITORED GitHub repo shipped a
// new release (the same /github/updates the server console shows). If so, one soft toast pointing at
// the GitHub panel. Never nags again this session; the server console has the per-repo detail + dismiss.
try {
    setTimeout(() => {
        fetch("/github/updates", { cache: "no-store" }).then(r => r.json()).then(j => {
            if (!j || !j.ok) return;
            const n = ((j.updates && j.updates.length) || 0) + ((j.behind && j.behind.length) || 0);
            if (n > 0) { try { window._toaster?.show({ title: "\u2728 Updates available", msg: n + " monitored repo" + (n === 1 ? "" : "s") + " have a newer release \u2014 see server.html \u2192 GitHub.", type: "system", duration: 8000 }); } catch {} }
        }).catch(() => {});
    }, 15000);
} catch {}
// ---- v1764: reusable in-engine object screenshot + toast thumbnails ----
// The webgl2 canvas has no preserveDrawingBuffer, so captures are queued and the
// render loop fulfills them in-frame (right after the draw). _swekThumb projects a
// world point via camera.getViewProjMatrix(), crops a square around it, returns a PNG.
window._swekThumbQueue = [];
function _swekProject(m, x, y, z, W, H) {
    const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (cw <= 1e-4) return null;                       // behind the camera
    return { x: ((m[0]*x + m[4]*y + m[8]*z + m[12]) / cw * 0.5 + 0.5) * W,
             y: (1 - ((m[1]*x + m[5]*y + m[9]*z + m[13]) / cw * 0.5 + 0.5)) * H };
}
function _swekWorldBox(req) {
    if (req.aabb && req.aabb.min && req.aabb.max) return req.aabb;                 // explicit world AABB
    if (req.world && req.radius > 0) { const w = req.world, r = req.radius;        // cube around the spawn point
        return { min: { x: w.x-r, y: w.y-r, z: w.z-r }, max: { x: w.x+r, y: w.y+r, z: w.z+r } }; }
    return null;
}
function _swekGrabThumb(req) {
    const W = canvas.width, H = canvas.height;
    let cx = W / 2, cy = H / 2, side = Math.max(48, Math.min(W, H) * (req.crop || 0.4));
    const haveCam = camera && camera.getViewProjMatrix;
    const box = _swekWorldBox(req);
    let framed = false;
    if (box && haveCam) {                             // projected-AABB framing: crop to the 8 corners screen bounds
        const m = camera.getViewProjMatrix();
        let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9, count = 0;
        for (let i = 0; i < 8; i++) {
            const pr = _swekProject(m, (i & 1) ? box.max.x : box.min.x, (i & 2) ? box.max.y : box.min.y, (i & 4) ? box.max.z : box.min.z, W, H);
            if (!pr) continue;
            if (pr.x < minX) minX = pr.x; if (pr.x > maxX) maxX = pr.x;
            if (pr.y < minY) minY = pr.y; if (pr.y > maxY) maxY = pr.y; count++;
        }
        if (count >= 4 && maxX > minX && maxY > minY) {
            cx = (minX + maxX) / 2; cy = (minY + maxY) / 2;
            side = Math.max(48, Math.max(maxX - minX, maxY - minY) * (req.pad || 1.25));
            framed = true;
        }
    }
    if (!framed && req.world && haveCam) {            // fallback: center on the spawn point, fixed crop
        const pr = _swekProject(camera.getViewProjMatrix(), req.world.x, req.world.y, req.world.z, W, H);
        if (pr) { cx = pr.x; cy = pr.y; }
    }
    side = Math.min(side, W, H);
    let sx = Math.round(cx - side / 2), sy = Math.round(cy - side / 2);
    sx = Math.max(0, Math.min(W - side, sx)); sy = Math.max(0, Math.min(H - side, sy));
    const size = req.size || 96;
    const off = document.createElement("canvas"); off.width = size; off.height = size;
    off.getContext("2d").drawImage(canvas, sx, sy, side, side, 0, 0, size, size);
    return off.toDataURL("image/png");
}
function _swekDrainThumbs() {
    const q = window._swekThumbQueue; if (!q || !q.length) return;
    window._swekThumbQueue = [];
    for (const req of q) { if (req.done) continue; try { req.resolve(_swekGrabThumb(req)); } catch (e) { req.resolve(""); } }
}
window._swekThumb = (opts = {}) => new Promise((resolve) => {
    const req = { world: opts.world || null, radius: opts.radius || 0, aabb: opts.aabb || null, size: opts.size || 96, crop: opts.crop || 0.4, pad: opts.pad || 1.25, done: false };
    req.resolve = (d) => { if (!req.done) { req.done = true; resolve(d); } };
    window._swekThumbQueue.push(req);
    setTimeout(() => req.resolve(""), 1500);
});
window._swekSpawnToast = async (name, world, msg, opts = {}) => {
    try {
        const thumb = await window._swekThumb({ world, size: 96, radius: opts.radius || 0, aabb: opts.aabb || null });
        window._toaster?.show({ title: "\u{1F9CA} " + (name || "Object"), msg: msg || "spawned", type: "success", duration: 4500, thumb });
        return thumb;
    } catch (e) { return ""; }
};
// v412 — headless: the old "PIP the Listener" window is retired (we use
// the KPop LISTENER / PipAvatar panel now). Keep the object for its
// stat-decay sim + tama message handling, but never attach its DOM so it
// can't flash on startup.
const tamagotchi = new TamagotchiView({ bridge, toaster, name: "PIP the Listener", headless: true });
const listenerMenu = new ListenerMenu({ bridge, embedded: true });   // round 43o; v1117 — merged into KPop Listener settings tab
window._listenerMenu = listenerMenu;
const psConsole    = new PSConsole({ bridge });      // round 118
const kaijuStaminaHud = new KaijuStaminaHud(camera, canvas);  // round 124, canvas added v777
// Round 129 — multiplayer remote-player tracker. Connects via the
// existing WSBridge; sends own state at 10Hz, renders ghosts +
// name labels for other connected players. No-op until WS connects.
const remotePlayers = new RemotePlayers({ bridge, camera, router });
const toastTestMenu = new ToastTestMenu();           // round 48
const aiBrainPanel  = new AIBrainPanel({ bridge });  // round 51 - VBA bridge dashboard
const eyeToggle     = new EyeToggle();               // round 57 - hide-all-UI master toggle

// Round 57 - track last user input timestamp so OGRE (and any future
// idle-aware system) can detect when to drift the camera back. Updates
// on any mouse/keyboard/wheel/touch — cheap, fires per event, no per-
// frame cost. Initialized to "now" so we don't fire idle return on
// startup before any input has happened.
window._lastUserInputMs = performance.now();
for (const ev of ["mousemove", "mousedown", "keydown", "wheel", "touchstart"]) {
    window.addEventListener(ev, () => { window._lastUserInputMs = performance.now(); }, { passive: true });
}
window._tamagotchi = tamagotchi;
window._toastTestMenu = toastTestMenu;
window._aiBrainPanel = aiBrainPanel;
// v3577 -- prime the Page-Index "apps" list once. Stored on window so the Applications builder can read it
// synchronously; if the bridge is down or the file absent, it stays empty and the menu is exactly as it was.
(function primePlacedApps(){
    try {
        fetch("/pages/placements", { cache: "no-store" })
            .then((r) => (r.ok ? r.json() : null))
            .then((j) => {
                if (!j || !j.ok) return;
                window._swekPlacedApps = Object.keys(j.pages || {}).filter((f) => j.pages[f].apps);
            })
            .catch(() => {});
    } catch { /* no fetch in this context is not an error worth surfacing to a render loop */ }
})();

// v1558 — PS Log + Toast Test moved into the Applications launcher: expose toggles and
// hide their bottom-edge minitabs (guarded so a UI shape change can never block boot).
try { window._psConsole = psConsole; window._toastTest = toastTestMenu; } catch {}
try { if (psConsole && psConsole._tab) psConsole._tab.style.display = "none"; } catch {}
try { if (toastTestMenu && toastTestMenu._tab) toastTestMenu._tab.style.display = "none"; } catch {}

// Round 79 — canonical emotion-driven avatar entrypoint. Opens the
// 3D RobotExpressive window (animated RobotExpressive GLB driven by listener
// emotion events). The standalone window is independent of the in-
// engine TamagotchiView (which stays for stat-decay sim) and the
// lightweight SVG faceAvatar (kept as a low-end fallback at /face.html).
import { createMiniTab } from "./ui/LCARSMiniTab.js";
import { mountDoomModePanel } from "./ui/DoomModePanel.js";
import { getMaterialRegistry } from "./engine/MaterialRegistry.js";   // v398
peers2({ bridge, main, weatherSystem });

// Round 82 — atmosphere swap (space mode). The atmosphere bundle
// is a sky-renderer config + a projectile gravity scale, applied
// together. Callable from console as window._setAtmosphere("moon")
// or via the SPACE minitab below.
//
// Named presets:
//   "day"        - default sky, 1G gravity
//   "moon"       - black sky, faint stars, big Earth on horizon, sun
//                  dim, 0.16G gravity
//   "deep_space" - dense stars, no planet, no atmosphere, 0.0G
//   "alien"      - violet horizon, double-moon, 0.5G (just for fun)
//
// Doesn't touch the existing weatherSystem's hourly sun-direction
// update — in day mode that's still the source of truth. Space modes
// effectively pin sun strength low so the sun_dir update doesn't
// visually matter much.
import { setGlobalProjectileGravityScale } from "./simulation/Projectile.js";

const ATMOSPHERES = {
    day: () => {
        skyRenderer.setMode("day");
        skyRenderer.setSunStrength(1.0);
        skyRenderer.setMoon({ size: 0 });
        skyRenderer.setPlanet({ size: 0 });
        skyRenderer.setStars({ density: 0, brightness: 0 });
        setGlobalProjectileGravityScale(1.0);
    },
    moon: () => {
        skyRenderer.setMode("space");
        skyRenderer.setSunStrength(0.55);
        skyRenderer.setMoon({ size: 0 });    // we ARE on the moon
        skyRenderer.setPlanet({
            dir: [0.2, 0.12, 1.0],            // sit on horizon, slightly off-center
            color: [0.42, 0.58, 0.85],
            size: 30,
        });
        skyRenderer.setStars({ density: 0.4, brightness: 0.7 });
        setGlobalProjectileGravityScale(0.16);
    },
    deep_space: () => {
        skyRenderer.setMode("space");
        skyRenderer.setSunStrength(0.35);
        skyRenderer.setMoon({ size: 0 });
        skyRenderer.setPlanet({ size: 0 });
        skyRenderer.setStars({ density: 1.0, brightness: 1.0 });
        setGlobalProjectileGravityScale(0.0);
    },
    alien: () => {
        skyRenderer.setMode("space");
        skyRenderer.setSunStrength(0.7);
        skyRenderer.setMoon({
            dir: [-0.6, 0.5, 0.4], color: [1.0, 0.85, 0.95], size: 5,
        });
        skyRenderer.setPlanet({
            dir: [0.5, 0.3, 0.7], color: [0.85, 0.4, 0.6], size: 18,
        });
        skyRenderer.setStars({ density: 0.6, brightness: 0.5 });
        setGlobalProjectileGravityScale(0.5);
    },
};

const ATMOSPHERE_NAMES = ["day", "moon", "deep_space", "alien"];
let _atmoIdx = 0;

function setAtmosphere(name) {
    const apply = ATMOSPHERES[name];
    if (!apply) {
        console.warn("[atmosphere] unknown:", name,
                     "— try one of:", ATMOSPHERE_NAMES.join(", "));
        return;
    }
    apply();
    _atmoIdx = ATMOSPHERE_NAMES.indexOf(name);
    if (_atmoIdx < 0) _atmoIdx = 0;
    spaceTab.setLabel(name.toUpperCase());
    toaster?.system?.("Atmosphere", name, 1800);
}
window._setAtmosphere = setAtmosphere;

const spaceTab = createMiniTab({
    edge: "right",
    label: "DAY",                  // updates as user cycles
    color: "voyager",
    onClick: () => {
        _atmoIdx = (_atmoIdx + 1) % ATMOSPHERE_NAMES.length;
        setAtmosphere(ATMOSPHERE_NAMES[_atmoIdx]);
    },
});
window._spaceTab = spaceTab;
toaster.system("Engine ready", "Toasts and tama enabled. Drag the tama window anywhere.", 3500);

// ----------------------------------------------------------------------
// AUDIO SYSTEM (round 38)
// ----------------------------------------------------------------------
// Procedural-first; sounds/*.wav optional. AudioManager wraps EngineAudio
// and consumes voxel:set events for place/break sounds. Throttled at 45ms
// so a kaiju mass-destroying voxels collapses to ~22 plays/sec max.
const audio = new AudioManager({ camera, world });
window.audioManager = audio;     // for HUD volume sliders
// v531 — one-shot SFX helper into the existing procedural audio palette
// (place_*/break_*/ogre_* voices in EngineAudio.playProcedural). Safe no-op
// until the audio context is unlocked by a user gesture.
const _sfx = (type, vol = 1) => { try { window.audioManager?.audio?.playProcedural?.(type, vol); } catch {} };
window._sfx = _sfx;
window._fpCamera = camera;       // for KaijuManager danger trigger

router.on("voxel:set", (data) => {
    if (!data) return;
    const v = data.v ?? data.value ?? 0;
    const x = data.x, y = data.y, z = data.z;
    // v === 0 (AIR) = break, anything else = place. Use the previous
    // voxel id (data.prev) to identify the break material if present;
    // commandRouter doesn't currently emit prev, so we use a default.
    if (v === 0) {
        audio.breakBlock(x, y, z, data.prev ?? 1);
    } else {
        audio.placeBlock(x, y, z, v);
    }
});

// Try to preload sample files in parallel; falls back to procedural for
// any that 404. Settings panel later shows which loaded.
audio.preload().catch((e) => console.warn("[Audio] preload error", e));

// ----------------------------------------------------------------------
// DEBUG CONSOLE + PLAYER COMBAT (round 39)
// ----------------------------------------------------------------------
// In-game console (toggle: backtick). Intercepts console.log/warn/error
// AND subscribes to bridge "log" messages so VBA can push diagnostics in.
const debugConsole = new DebugConsole({ bridge });
window._debugConsole = debugConsole;

// Player combat state — allegiance + bounty. PlayerCombat is constructed
// after civManager exists later; we forward-declare and patch.
let playerCombat = null;       // patched after civManager creation

// ----------------------------------------------------------------------
// MEMORY + GPU LAYER (v2.4 + v2.9)
// ----------------------------------------------------------------------
const gpuMemory   = new VoxelMemoryGPU(gl, 128);
const heatmap     = new MemoryHeatmapOverlay(document.body, gpuMemory);
const memoryField = new VoxelMemoryField(world, { mirror: gpuMemory });
const signalBus   = new VoxelSignalBus(world, memoryField);

// ----------------------------------------------------------------------
// ECS — needed by AIManager (entity resolution); also drives entity render
// ----------------------------------------------------------------------
const ecsWorld           = new ECSWorld();
const sceneLoader        = new SceneLoader(ecsWorld);
const renderBridge       = new EntityRenderBridge(ecsWorld);
try { window._renderBridge = renderBridge; } catch {}   // v617 — pickers use this for entity raycast
const entityCubeRenderer = new EntityCubeRenderer(gl);
const entityWireRenderer = new EntityDebugRenderer(gl);
const assetLoader        = new GPUAssetLoader(gl);
// Round 178 — expose the asset loader on window so the bench / roster
// Trellis steps can call assetLoader.swapMesh(kind, glbUrl) to install
// AI-generated GLB meshes for engine entities. Same pattern as
// window.materialSets (round 174) and window.parallaxPreview (175).
window.assetLoader = assetLoader;
try { setPickerAssetLoader(assetLoader); } catch (e) { console.warn("[picker] setPickerAssetLoader failed:", e?.message); }   // v618

// v469 — shared asset-acquisition service. The single front door that runs
// the obj→texture→trellis→hitem3d ladder for any missing kind. GPUAssetLoader's
// give-up hook calls assetService.requestAuto(kind) for AI-asset kinds, so
// kaiju / trees / civ that aren't on disk now get an OBJ (immediately) and a
// 3D mesh later (when ComfyUI is up) — the same fallback the demo uses, applied
// everywhere. Console: assetService.request("kind"), .status(), .forget("kind"),
// .resume3D(), .enabled = false to switch off.
const assetService = new AssetAcquisitionService();
window.assetService = assetService;

// v422 — fish models from OBJ. Parses an OBJ string into a GPU mesh via
// the loader's proven _loadOBJFromText/_createMesh path, caches it under
// a kind name so spawnMesh(name) renders it, and can route the aquarium's
// flocking school onto a custom kind. The same path serves AI-generated
// fish: the ComfyUI/Trellis pipeline outputs OBJ → fishModels.fromObj().
import { DEMO_FISH_OBJ } from "./demos_code/demoFishObj.js";
window.fishModels = {
    // Register an OBJ string as a spawnable kind. Returns mesh stats.
    fromObj: (name, objText, opts = {}) => {
        const mesh = assetLoader._loadOBJFromText(name, objText, opts);
        assetLoader.cache.set(name, mesh);
        console.log(`[fishModels] registered "${name}" — ${mesh.vertexCount} verts, ${mesh.indexCount} indices · spawnMesh("${name}")`);
        return { name, vertexCount: mesh.vertexCount, indexCount: mesh.indexCount };
    },
    list: () => [...assetLoader.cache.keys()],
    // Route the aquarium's flocking school onto a registered kind. The
    // school then swims with the existing boid AI. Restart the demo to apply.
    useInAquarium: (name) => {
        if (!assetLoader.cache.get(name)) { console.warn(`[fishModels] "${name}" not registered — call fromObj(name, objText) first`); return false; }
        window._aquariumFishKind = name;
        console.log(`[fishModels] aquarium school will use "${name}" — restart the aquarium demo to apply`);
        return true;
    },
    clearAquarium: () => { window._aquariumFishKind = null; console.log("[fishModels] aquarium reverted to default fish"); },
    // End-to-end verification with a built-in fish (no external file).
    demoFish: () => {
        window.fishModels.fromObj("fish_demo", DEMO_FISH_OBJ);
        window.fishModels.useInAquarium("fish_demo");
        console.log('[fishModels] demo fish ready — run the aquarium demo and the school swims as the OBJ model.');
        return "fish_demo";
    },
};
console.log("[fishModels] ready — fishModels.fromObj(name, objText), .demoFish(), .useInAquarium(name)");

// Round 203 — Hold for birth. Lets callers request a kaiju (or any
// AI-generated entity) and have the pipeline run invisibly until the
// real mesh lands. Then spawns the entity with a "pop into existence"
// reveal animation. Driven by the router for the spawn itself; mutates
// Render.scale directly for the reveal animation.
import { BirthSpawner } from "./world/birthSpawner.js";
const birthSpawner = new BirthSpawner({
    ecs:         ecsWorld,
    router,
    assetLoader,
});
window.birthSpawner = birthSpawner;

// Round 208 — install carrier OGRE meshes (sub / boat / flying) so the
// carrier-driven reveal modes (sub_surface / boat_dropoff / air_carrier)
// can spawn their second entity. Fire-and-forget — installs are quick
// (procedural OBJ text) and the modes only fail soft if not ready.
import { installCarrierAssets } from "./world/carrierAssets.js";
creatures1({ assetLoader, birthSpawner, installCarrierAssets, particles });

// Round 207 — birth reveal test bench. Console API for triggering each
// reveal mode without waiting for an AI pipeline run. See
// /world/birthTestBench.js for the full API.
import * as birthTestBench from "./world/birthTestBench.js";
creatures2({ assetLoader, birthTestBench });
const entityMeshRenderer = new EntityMeshRenderer(gl, assetLoader);
window.entityMeshRenderer = entityMeshRenderer;   // v827 — exposed for rig binding
try { setPickerEntityMeshRenderer(entityMeshRenderer); } catch (e) { console.warn("[picker] setPickerEntityMeshRenderer failed:", e?.message); }   // v619 — for rigged pose AABB

// v785 — SplatScene singleton. Lazy: renders nothing until something
// is loaded via window.splatScene.load(url) or via canvas drag-drop.
// v790 — auto-restore from localStorage on boot. Deferred 200ms so the
// engine renders its first frame before fetches kick in. Quiet failure —
// can't break the boot if the saved URL is stale.
const splatScene = new SplatScene(gl, canvas, { mode: "gaussian" });
try {
    splatScene.installGlobal();
    splatScene.enableDragDrop();
    setTimeout(() => {
        try {
            if (window.localStorage?.getItem?.("splatScene.layers.v1")) {
                splatScene.restoreState().catch(e => console.warn("[SplatScene] auto-restore:", e?.message));
            }
        } catch {}
    }, 200);
} catch (e) { console.warn("[SplatScene] install failed:", e?.message); }

// v796 — beam ribbon renderer. Always allocated; only draws when
// kaijuManager._activeBeams has entries (player firing a beam attack).
const beamRibbonRenderer = new BeamRibbonRenderer(gl);
assets1({ AssetGallery, assetLoader, camera, canvas, installAssetLibraryGlobal, installAssetLibraryPanelGlobal, installCameraCinematicGlobal, installDebugDrawGlobal, installEntityHudGlobal, installForceSkinGlobal, installJointEmitterGlobal, installKaijuBipedTemplate, installRigSystemGlobal, installSheetsGlobal, installWorldLabelsGlobal, KAIJU_BIPED_RIG, KAIJU_QUADRUPED_RIG, KAIJU_SERPENT_RIG, KAIJU_WINGED_RIG, MeshRigBinding, MeshRigBridge, scaleRig, TrackAnimator });

// v436 — SWIMMER LOCOMOTION. Rigged fish/eels undulate via their swim
// clip; this drives the whole entity through the water — wander, gentle
// turns, vertical bob, and a reflecting boundary box — so they actually
// swim *around* rather than in place. Ticked from the render loop.
const _rigSwimmers = [];
let _rigYawOffset = 0;   // global facing tweak (see rig.swimTune)
// v437 (A) — terrain height for keeping swimmers above ground / walkers on it.
// v677 — in BLANK SANDBOX / exclusive-isolation modes the voxel world is
// hidden behind a wad_plate "stage" entity. world._heightAt returns the
// raw terrain height (≈0 in the void) which pulled swimmers down BELOW
// the stage. Now: if isolation is active and a stage floor exists, return
// its top Y so creatures sit on the stage instead.
const _terrainTopAt = (x, z) => {
    try {
        const sf = window._stage?._floorTopY;
        if (typeof sf === "number" &&
            (window._demoIsolation === "exclusive" || window._demoIsolation === "clean")) {
            return sf;
        }
        return world._heightAt ? (world._heightAt(x | 0, z | 0) | 0) : 0;
    } catch { return 0; }
};
function _updateRigSwimmers(dt) {
    if (!_rigSwimmers.length || !router) return;
    const d = Math.min(dt, 0.05);
    for (const s of _rigSwimmers) {
        // Swimmers: if a steep rise is ahead, veer to avoid plowing into a hill.
        if (s.mode !== "walk") {
            const ax = s.x + Math.cos(s.heading) * 5, az = s.z + Math.sin(s.heading) * 5;
            if (_terrainTopAt(ax, az) > _terrainTopAt(s.x, s.z) + 4) s.turn += s.turnSign * 2.0 * d;
        }
        s.turn += (Math.random() - 0.5) * s.turnJitter * d;
        if (s.turn >  s.maxTurn) s.turn =  s.maxTurn;
        if (s.turn < -s.maxTurn) s.turn = -s.maxTurn;
        s.heading += s.turn * d;
        s.x += Math.cos(s.heading) * s.speed * d;
        s.z += Math.sin(s.heading) * s.speed * d;
        const b = s.bounds;
        if (s.x < b.minX) { s.x = b.minX; s.heading = Math.PI - s.heading; s.turn = 0; }
        else if (s.x > b.maxX) { s.x = b.maxX; s.heading = Math.PI - s.heading; s.turn = 0; }
        if (s.z < b.minZ) { s.z = b.minZ; s.heading = -s.heading; s.turn = 0; }
        else if (s.z > b.maxZ) { s.z = b.maxZ; s.heading = -s.heading; s.turn = 0; }
        const th = _terrainTopAt(s.x, s.z);
        let y;
        if (s.mode === "walk") {
            // Walkers ride the terrain surface (feet planted).
            y = th + s.groundOffset;
        } else {
            // v450 — hover relative to the GROUND, not the camera. Previously
            // baseY was camera.y-4, so swimming away from a high vantage left
            // the creatures floating in the sky. Now they track the terrain
            // beneath them and bob just above it wherever they wander.
            s.bobT += d;
            y = th + s.clearance + Math.sin(s.bobT * s.bobFreq + s.bobPhase) * s.bobAmp;
        }
        const yaw = Math.atan2(Math.cos(s.heading), Math.sin(s.heading)) + s.yawOffset + _rigYawOffset;
        try { router.exec({ type: "entity:move", id: s.id, x: s.x, y, z: s.z, yaw }); } catch {}
    }
}
creatures3({ _rigSwimmers, applyMorphToVBO, assetLoader, blendMorphPositions, camera, chunkStreamer, createMiniTab, DungeonKit, entityMeshRenderer, gridFromAscii, gridFromImage, listMorphTargets, main, makeAliveLayer, makeKitScatter, resetMorphVBO, router, waterField, weightsFromMap, world });


// destroy voxels at high frequency don't trigger debris.
const voxelDebris    = new VoxelDebrisSystem();
// v554 — reusable per-entity colour effects (hit-flash / status / pulse) on
// top of the entity:tint hook. Global so any system or the console can drive
// it: window.tintFX.flash(id) / .hold(id,[r,g,b]) / .pulse(id) / .clear(id).
const tintFX         = new TintFX(router);
window.tintFX        = tintFX;
const debrisRenderer = new DebrisRenderer(gl);
// v523 — in-world video wall on SCREEN(20) voxels, fed by the phone camera.
const screenWall = new ScreenWallRenderer(gl);
worldTools4({ _sfx, camera, screenWall, world });
// v518 — buoyancy: floating debris drift on the water surface with the current.
const floatingDebris = new FloatingDebris(world);
window.floatingDebris = floatingDebris;
window.buoy = {
    dropHere: (kind = "debris") => floatingDebris.spawn(Math.round(camera.position.x), Math.round(camera.position.z), { kind }),
    raftHere: (n = 8, kind = "log") => { for (let i = 0; i < n; i++) floatingDebris.spawn(Math.round(camera.position.x) + (Math.random() * 8 - 4), Math.round(camera.position.z) + (Math.random() * 8 - 4), { kind }); return floatingDebris.count(); },
    clear:    () => floatingDebris.clear(),
    count:    () => floatingDebris.count(),
};
// v519 — vortices: tornado / whirlpool / waterspout / cyclone (shared core).
const vortexSystem = new VortexSystem(world);
weather2({ _sfx, camera, ENGINE_VERSION, floatingDebris, initPhoneConnectQR, initRemoteControl, KIND_TO_ATTACK, main, renderBridge, vortexSystem, weatherSystem, world });
// v519 — spawn the swirling funnel particles for each active vortex, styled by
// type. Spawned along the whole column each frame so the funnel stays full
// (GPU particles fall under gravity). Visual only.
function _spawnVortexFunnels(dt) {
    const gp = window.gpuParticles; if (!gp?.spawn) return;
    const list = vortexSystem.vortices; if (!list.length) return;
    for (const v of list) {
        let baseY = 8;                                  // water vortices ride the sea
        if (!v.water) { try { const h = world._heightAt(v.x | 0, v.z | 0); if (Number.isFinite(h)) baseY = h + 1; } catch {} }
        const n = Math.max(2, Math.round((v.spawnRate || 30) * dt));
        let col, shape, rise;
        if (v.type === "whirlpool")       { col = [0.95, 0.98, 1.0]; shape = 4; rise = 0.2; }
        else if (v.type === "waterspout") { col = [0.80, 0.90, 1.0]; shape = 0; rise = 1.0; }
        else if (v.type === "cyclone")    { col = [0.62, 0.66, 0.72]; shape = 4; rise = 0.5; }
        else                               { col = [0.55, 0.47, 0.38]; shape = 4; rise = 0.9; }   // tornado dust
        for (let i = 0; i < n; i++) {
            const ang = Math.random() * Math.PI * 2;
            const rr = Math.sqrt(Math.random()) * v.radius;          // denser toward center
            const px = v.x + Math.cos(ang) * rr, pz = v.z + Math.sin(ang) * rr;
            const py = baseY + Math.random() * v.height * (1 - 0.4 * (rr / v.radius));   // taper up + in
            const f = vortexSystem.fieldAt(v, px, pz);
            gp.spawn({
                x: px, y: py, z: pz,
                vx: f.vx * 0.6, vy: rise * (0.4 + Math.random()), vz: f.vz * 0.6,
                life: 0.7 + Math.random() * 0.6, size: v.type === "cyclone" ? 1.1 : 0.6,
                r: col[0], g: col[1], b: col[2], shape,
            });
        }
    }
}
const civMarkerRenderer = new CivilizationMarkerRenderer(gl);
const kaijuMarkerRenderer = new KaijuMarkerRenderer(gl);

// Warm the asset cache for all available scene meshes. Server's
// /assets/list endpoint enumerates GPU_Assets/ for *.json mesh files;
// we kick off loads for every one of them in parallel so they're
// ready when renderers ask. Falls back gracefully if the endpoint
// is missing (older servers) by trying mesh_0 directly.
//
// v622 — DEFERRED. The auto-load ran on every boot regardless of which demo
// was active, hammering the console with "71 assets loaded" + reloading
// crappy old generated GLBs that the user doesn't want sitting in memory.
// Now: at boot we resolve which demo will start (from localStorage autostart,
// defaults to blank_sandbox), and if that demo is in LEAN_BOOT_DEMOS we just
// prime the known-set and bail. Demos that genuinely need assets (kaiju,
// civs, ogre, voice lab) trigger the full load on activation via
// window.loadAllAssets() — see demoManager.set / setById entry points.
//
// To force-load anyway (e.g. you're testing the asset pipeline), set
// localStorage.setItem("voxelengine.forceAssetAutoLoad", "1").
const LEAN_BOOT_DEMOS = new Set([
    "blank_sandbox", "sandbox",
    "boids", "life", "centipede", "asteroids",
]);
let _assetsLoadedOnce = false;
window.loadAllAssets = async function loadAllAssets() {
    if (_assetsLoadedOnce) return;
    _assetsLoadedOnce = true;
    let names = [];
    let formats = null;
    try {
        const r = await fetch("/assets/list?meshes=1");
        const j = await r.json();
        names = j.ok ? j.assets : [];
        formats = j.ok ? (j.formats || null) : null;
    } catch (e) {
        console.warn("[main] /assets/list unavailable, falling back to mesh_0:", e.message);
        names = ["mesh_0"];
    }
    try { assetLoader.primeKnownAssets(names, formats); } catch {}
    if (names.length === 0) { console.log("[main] no GPU assets found in GPU_Assets/"); return; }
    console.log(`[main] auto-loading ${names.length} assets: ${names.join(", ")}`);
    let loaded = 0, failed = 0;
    await Promise.all(names.map(name =>
        assetLoader.loadAsset(name).then(m => {
            if (m) { loaded++; console.log(`[main] ${name}: ${m.vertexCount} verts, ${m.indexCount} indices`); }
            else   { failed++; }
        })
    ));
    console.log(`[main] asset auto-load complete: ${loaded} loaded, ${failed} failed`);
};
// v1590 — one-time "engine booted" handshake: tell the bridge we reached the sandbox so it can gate
// the periodic asset/image sync (sync arms only after the peer version check AND this signal).
// v1605 — defer it until the GRID has actually drawn, so the empty sandbox shows first and the bridge's
// image sync doesn't arm ahead of a visible grid. Falls back on a timer if the grid event is missed.
let _bootSignalled = false;
function _signalBooted() { if (_bootSignalled) return; _bootSignalled = true; try { fetch("/boot/ready", { method: "POST", keepalive: true }).catch(() => {}); } catch {} }
function _signalBootedAfterGrid() { if (window.onSwekGridReady) window.onSwekGridReady(_signalBooted); else _signalBooted(); }
(async () => {
    // Decide whether to auto-load at boot or defer.
    let want = "blank_sandbox";
    try { const a = localStorage.getItem("voxelengine.autostart"); if (a) want = a; } catch {}
    const force = (() => { try { return localStorage.getItem("voxelengine.forceAssetAutoLoad") === "1"; } catch { return false; } })();
    if (!force && LEAN_BOOT_DEMOS.has(want)) {
        // Still prime the known-set so later loadAsset() calls for unknown
        // names don't fire 4 HTTP probes each (negative-cache instantly).
        try {
            const r = await fetch("/assets/list?meshes=1");
            const j = await r.json();
            const names = j.ok ? j.assets : [];
            const formats = j.ok ? (j.formats || null) : null;
            assetLoader.primeKnownAssets(names, formats);
            console.log(`[main] lean boot ("${want}") — primed ${names.length} asset names but skipped the load. Call window.loadAllAssets() to load on demand.`);
        } catch (e) { console.warn("[main] prime failed:", e?.message); }
        _signalBootedAfterGrid();
        return;
    }
    // Legacy path — non-lean boot demos trigger the full load now.
    await window.loadAllAssets();
    _signalBootedAfterGrid();

    // v439 — RIGGED & LIVE. Auto-rig the kaiju kinds (and the aquarium
    // creatures that reuse them — its shark is kaiju_water, its mini-kaiju
    // is kaiju_underground) so their bodies undulate instead of sliding as
    // rigid blocks. Each static asset is replaced in place with a spine-
    // rigged version: identical shape + colors at rest, and clip[0] is a
    // gentle living writhe the animator auto-plays. Standalone fish are
    // already covered by rig.fish()/eel()/school().
    try {
        const { buildSpineRigGeometry, registerSpineRig } = await import("./gpu/autoSpineRig.js");
        window._rigLiveKinds = ["kaiju_water", "kaiju_space", "kaiju_tech", "kaiju_hell", "kaiju_cave", "kaiju_underground", "kaiju_ogre_hull"];
        const rigOne = (name, amp) => {
            const src = assetLoader.cache?.get(name);
            if (!src || !src._rawPositions || src.isRigged) return false;
            // Kaiju OBJs are non-indexed triangle soup — synthesize sequential
            // indices so the rigged mesh draws indexed like every other rig.
            let inds = src._rawIndices;
            if (!inds || inds.length === 0) {
                const vc = src._rawPositions.length / 3;
                inds = new Uint32Array(vc);
                for (let i = 0; i < vc; i++) inds[i] = i;
            }
            const geom = buildSpineRigGeometry(src._rawPositions, inds, src._rawNormals,
                { joints: 7, amplitude: amp, waves: 1.0, period: 1.6, tailBias: 1.2 });
            registerSpineRig(assetLoader, name, geom, src._rawColors || null);
            try { assetLoader.notifyMeshSwap?.(name, src, assetLoader.cache.get(name)); } catch {}
            return true;
        };
        window.rigLive = (on = true) => {
            let n = 0;
            if (on) for (const k of window._rigLiveKinds) { if (rigOne(k, k === "kaiju_water" ? 0.22 : 0.14)) n++; }
            console.log(`[rigLive] ${on ? `rigged ${n} creature kinds — their bodies now undulate` : "(reload the page to revert to static)"}`);
            return n;
        };
        const rc = window.rigLive(true);
        console.log(`[main] rigged-and-live: ${rc} kaiju kinds animated on load`);
    } catch (e) {
        console.warn("[main] rig-live retrofit failed:", e.message);
    }
})();

let entityRenderMode = "solid";
let entityRenderer   = entityCubeRenderer;

// Single source of truth for entity render mode changes — used by both
// the E key handler and the SettingsPanel radio. Keyboard and panel
// stay synced because they go through the same setter.
function setEntityMode(mode) {
    if (mode !== "solid" && mode !== "wire" && mode !== "off") return;
    entityRenderMode = mode;
    entityRenderer = mode === "solid" ? entityCubeRenderer
                   : mode === "wire"  ? entityWireRenderer
                   :                    null;
    console.log(`[main] entity render: ${entityRenderMode}`);
}

// v337 — skip scene.json on this boot if either flag is set. The bundled
// scene.json contains 7 entities at y=25..30 (player + 3 enemies + 3 props)
// — those float in the sky relative to natural terrain (which caps at ~y=10)
// and look like "old stuff" that won't go away. They aren't in localStorage,
// they reload from disk on every page boot. Reset now opts you out for one
// boot (skipSceneOnce, one-shot); hardReset opts you out permanently
// (disableScene). Console: window.disableSceneJson()/enableSceneJson().
const _SKIP_ONCE_KEY  = "voxelengine.skipSceneOnce";
const _ENABLE_KEY     = "voxelengine.enableScene";   // v432 — opt-IN (default OFF)
const _shouldSkipSceneJSON = (() => {
    try {
        if (localStorage.getItem(_SKIP_ONCE_KEY) === "1") {
            localStorage.removeItem(_SKIP_ONCE_KEY);  // consume one-shot
            console.log("[main] scene.json skipped (one-shot from reset)");
            return true;
        }
        // v432 — scene.json is a replaceable "default-fallback" (placeholder
        // enemies/props at y~25-30 that read as floating "sky stuff"). Default
        // to NOT loading it for a clean sky; opt in with enableSceneJson().
        if (localStorage.getItem(_ENABLE_KEY) !== "1") {
            return true;
        }
    } catch {}
    return false;
})();

if (!_shouldSkipSceneJSON) {
    sceneLoader.loadFromUrl("./scene.json").catch((err) => {
        console.warn("[main] scene load failed (continuing without ECS entities):", err.message);
    });
}

window.enableSceneJson = () => {
    try { localStorage.setItem(_ENABLE_KEY, "1"); } catch {}
    console.log("[main] scene.json enabled. Reload to apply.");
};
window.disableSceneJson = () => {
    try { localStorage.removeItem(_ENABLE_KEY); } catch {}
    console.log("[main] scene.json disabled (this is the default now). Reload to apply.");
};

// ----------------------------------------------------------------------
// AI LAYER (v2.7)
// ----------------------------------------------------------------------
const aiManager = new AIManager(world, ecsWorld, signalBus, { router });

aiManager.addAgent(new SimpleVoxelAgent("wanderer-1", signalBus));
aiManager.addAgent(new SimpleVoxelAgent("wanderer-2", signalBus));
aiManager.addAgent(new CivilizationAwarenessAgent("watcher", signalBus, memoryField));

// ----------------------------------------------------------------------
// CIVILIZATION SPINE (v2.8 + GPU scanner v2.11)
// ----------------------------------------------------------------------
const civEvents     = new CivilizationEventBus();
weatherSystem.events = civEvents;
// Round 42 — narrative box subscribes to civEvents to surface story
// events (births, conquests, kaiju, OGRE waves, weather)
const narrativeBox = new NarrativeBox({ eventBus: civEvents });
narrativeBox.hookConsole();   // Round 43g - mirror filtered console logs into narrative
window._narrative = narrativeBox;
// Round 23 — bursts on projectile impact (subscribes to civEvents)
const impactBursts  = new ImpactBurstEmitter({ particles, eventBus: civEvents });
const civManager    = new CivilizationManager(memoryField, { eventBus: civEvents, router, assetLoader, world });
window.civManager = civManager;   // v534 — reachable for weather-strike area damage + tools
// Round 27 — tech tier 3 (defender bolts) emits particles
civManager.particles = particles;
// Round 39 — player combat state needs civManager
playerCombat = new PlayerCombat({ civManager, audioManager: audio });
window._playerCombat = playerCombat;
const ruleEngine    = new RuleEngine();
const optimizer     = new UniverseOptimizer(world, memoryField, aiManager, civManager, ruleEngine);
const civLoop       = new CivilizationLoop({
    world,
    memory:    memoryField,
    gpuMemory,
    manager:   civManager,
    optimizer,
    scanRadius: 30,
});

// Kaiju system: shares civEvents bus so NarrativeEngine + EventScriptBinder
// receive kaiju lifecycle events alongside civ events. Shares the
// router so kaiju damage actions (voxel:remove on civ structures)
// take the same dispatch path as everything else. Also gets refs to
// voxelDebris (origin-themed bursts at spawn) and world (terrain
// lookup for hell kaiju lava ring placement).
const kaijuManager = new KaijuManager({
    civManager,
    router,
    eventBus: civEvents,
    debris:   voxelDebris,
    world,
    assetLoader,
    biomeMap,                        // Round 29+ — biome-weighted spawn kind
});

// PATCH-B2d -- combat outcome capture for the GPU brain's online learner.
// kaiju_ranged_attack tells us what fired (attackName is accurate as of
// PATCH-B9). Beams and AoE apply instantly in this engine, so they are
// outcomes the moment they fire; projectiles wait for their
// projectile_impact event (matched by ownerKaijuId; tree throws produce
// impacts too but never have a pending shot, so they are ignored).
// Outcomes ride the next brain snapshot POST and are dropped if no brain
// is consuming them (capped ring, zero cost when idle).
window._gpuBrainOutcomes = [];
{
    const pendingShots = [];
    civEvents.subscribe((evt) => {
        try {
            if (evt.type === "kaiju_ranged_attack" && evt.attackName) {
                const fam = KAIJU_ATTACKS[evt.attackName]?.family;
                if (fam === "projectile") {
                    pendingShots.push({ id: evt.kaijuId, name: evt.attackName, src: evt.attackSource, t: performance.now() });   // PATCH-B2i
                    if (pendingShots.length > 64) pendingShots.shift();
                } else if (fam) {   // beam / aoe: hitscan or instant
                    window._gpuBrainOutcomes.push({ id: evt.kaijuId, name: evt.attackName, hit: 1, civsHit: 0, kaijuHit: 0,
                                                    src: evt.attackSource });   // PATCH-B2i
                }
            } else if (evt.type === "projectile_impact" && evt.ownerCivId != null) {
                // PATCH-B2f -- civ-bolt outcome: attributed by PATCH-B10.
                // Hit a kaiju = 1, ground splash = 0. Rides the same
                // outcomes channel; the brain routes it by kind.
                // PATCH-B2g -- targeted-shot outcome labels the (civ, kaiju) aim row
                if (evt.targetKaijuId != null) {
                    window._gpuBrainOutcomes.push({ kind: "civtarget", id: evt.ownerCivId,
                        name: String(evt.targetKaijuId),
                        hit: ((evt.kaijuHit ?? 0) > 0) ? 1 : 0, kaijuHit: evt.kaijuHit ?? 0 });
                }
                window._gpuBrainOutcomes.push({ kind: "civdef", id: evt.ownerCivId,
                                                hit: (evt.kaijuHit ?? 0) > 0 ? 1 : 0,
                                                kaijuHit: evt.kaijuHit ?? 0, civsHit: 0 });
            } else if (evt.type === "projectile_impact" && evt.ownerKaijuId != null) {
                const now = performance.now();
                for (let i = 0; i < pendingShots.length; i++) {
                    const s = pendingShots[i];
                    if (s.id !== evt.ownerKaijuId) continue;
                    if (now - s.t > 12000) continue;
                    pendingShots.splice(i, 1);
                    const hits = (evt.civsHit ?? 0) + (evt.kaijuHit ?? 0);
                    window._gpuBrainOutcomes.push({ id: s.id, name: s.name, hit: hits > 0 ? 1 : 0,
                                                    civsHit: evt.civsHit ?? 0, kaijuHit: evt.kaijuHit ?? 0,
                                                    src: s.src });   // PATCH-B2i
                    break;
                }
            }
            if (window._gpuBrainOutcomes.length > 200) window._gpuBrainOutcomes.splice(0, window._gpuBrainOutcomes.length - 200);
        } catch {}
    });
}

// PATCH-B2e -- civ retaliation init MOVED (v2065): it referenced
// projectileManager, whose const declaration sits ~40 lines BELOW in
// this tree (the v1986-88 layout differs from the bundle's) -- a
// top-level TDZ that ABORTED the whole module at boot. The init now
// lives immediately after the ProjectileManager construction.

// v1373 — feed the asset-roles "kaiju" library to KaijuManager so DOWNLOADED models
// can serve as kaiju bodies. Preloads a few (themed by folder -> kind) then registers;
// _tryAttachMesh uses them when there's no kaiju_<kind> asset, else the cube renderer.
(async () => {
    try {
        const j = await fetch("/assets/roles").then(r => r.json());
        if (!j || !j.ok || !j.models || !Array.isArray(j.models.kaiju)) return;
        const FOLDER_KINDS = { Demons: ["hell"], Mechs: ["tech"], Skulls: ["hell", "cave", "underground"], Creatures: ["sky", "space", "water", "cave", "underground"], Characters: ["sky"], Helmets: ["tech"] };
        const byKind = {}, any = [];
        for (const m of j.models.kaiju.slice(0, 24)) {
            const name = String(m.name).replace(/\.(glb|gltf|vrm|fbx|obj)$/i, "");
            try { await assetLoader.loadAsset(name); } catch (e) { continue; }
            if (!assetLoader.cache?.get(name)) continue;
            any.push(name);
            for (const kind of (FOLDER_KINDS[m.folder] || [])) (byKind[kind] = byKind[kind] || []).push(name);
        }
        if (any.length && kaijuManager.setLibraryModels) { kaijuManager.setLibraryModels(byKind, any); console.log(`[main] kaiju library bodies: ${any.length} model(s) across kinds [${Object.keys(byKind).join(", ")}]`); }
    } catch (e) {}
})();

// v1374 — preload civDefender-role library models so OGRE-arena defender turrets
// can wear downloaded bodies (placeTurrets reads window._libDefenderModels per wave).
window._libDefenderModels = [];
(async () => {
    try {
        const j = await fetch("/assets/roles").then(r => r.json());
        if (!j || !j.ok || !j.models || !Array.isArray(j.models.civDefender)) return;
        for (const m of j.models.civDefender.slice(0, 16)) {
            const name = String(m.name).replace(/\.(glb|gltf|vrm|fbx|obj)$/i, "");
            try { await assetLoader.loadAsset(name); } catch (e) { continue; }
            if (assetLoader.cache?.get(name)) window._libDefenderModels.push(name);
        }
        if (window._libDefenderModels.length) console.log(`[main] civ defender bodies: ${window._libDefenderModels.length} model(s)`);
    } catch (e) {}
})();

// Round 21 — projectile manager. Owns flying trees / hurled rocks.
// Wires after kaijuManager because the manager references kaiju by
// id for owner lookup. TreeSpawner is built later (post-dock) and
// patched into kaijuManager via post-construction assignment.
const projectileManager = new ProjectileManager({
    router,
    world,
    civManager,
    kaijuManager,
    eventBus: civEvents,
    debris: voxelDebris,
    particles,                       // round 14 — projectile trail emission
});
civRetaliation.init({ civManager, kaijuManager, projectileManager });   // v2065 -- moved below the decl (TDZ fix); see PATCH-B2e note above
kaijuManager.projectileManager = projectileManager;
// Round 30 — kaiju ranged attacks need particles for beam + AoE visuals
kaijuManager.particles = particles;
// v758 — expose key managers globally so demos can integrate. The city
// demo uses projectileManager.launch() to get real ballistic physics
// + voxel carving on its kaiju projectiles. Also exposes the target
// hook _extraRangedTargets (consumed by KaijuManager._findRangedTarget)
// so demo entities can be valid kaiju targets.
try {
    window.kaijuManager     = kaijuManager;
    window.projectileManager = projectileManager;
    window.civManager        = civManager;
    if (!Array.isArray(window._extraRangedTargets)) window._extraRangedTargets = [];
} catch {}
// v402 — install GPU particle FX subscriber on the kaiju ranged-attack
// event. Decoupled from KaijuManager: just listens for the
// "kaiju_ranged_attack" events it already publishes and dispatches a
// burst on window.gpuParticles + an audio cue. No-op when GPU
// particles aren't supported.
(async () => {
    const fx = await import("./world/kaijuAttackFx.js");
    fx.installKaijuAttackFx({
        events:       civEvents,                  // shared with kaijuManager
        gpuParticles: window.gpuParticles,
        audio:        window.audio?.bus ?? null,
        screenFx: {                               // round 30 wow-pass — damage-scaled punch
            shake:      (secs, mag) => { try { _quakeShake(secs, mag); } catch {} },
            bloomPulse: (amt) => { try { _wowBloomPulse(amt); } catch {} },
        },
    });
})();
// v408 — megastructure completion FX. Subscribes to the
// "megaproject_complete" event and fires an upward particle column +
// apex burst + triumphant audio chord. Decoupled from the
// megastructure builder; no-op without GPU particles.
(async () => {
    const fx = await import("./world/megastructureFx.js");
    fx.installMegastructureFx({ events: civEvents });
})();
// v409 — civilization destruction FX. Subscribes to the "death" event
// and fires a radial dust/ember burst + staggered secondary collapse
// bursts + a mournful audio cue. Decoupled; no-op without GPU particles.
(async () => {
    const fx = await import("./world/civDestructionFx.js");
    fx.installCivDestructionFx({ events: civEvents });
})();
// v410 — semantic audio router. Single place that maps civ + kaiju
// LIFECYCLE events (birth, expand, death, megastructure complete, tech
// unlocks, kaiju spawn/death/promotion) to audio voices. The v408/v409
// FX modules now do visuals only; this owns their sound. kaijuAttackFx
// keeps its own spatial per-attack sound (location-specific).
(async () => {
    const ga = await import("./world/gameAudio.js");
    ga.installGameAudio({ events: civEvents });
})();
// v1081 — bridge real kaiju events to window CustomEvents so the UI + light
// reactions can hook them. kaiju_ranged_attack -> engine:kaijuAttack (carrying
// the attack's registry color); kaiju_death -> engine:kaijuDefeated (referenced
// by the audio map but never actually dispatched before now).
try {
    const _atkHex = (name) => { const a = (typeof KAIJU_ATTACKS !== "undefined") && KAIJU_ATTACKS[name]; const c = a && a.color; if (Array.isArray(c) && c.length >= 3) return c.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0")).join(""); return null; };
    civEvents.subscribe((evt) => {
        if (!evt || !evt.type) return;
        if (evt.type === "kaiju_ranged_attack") {
            const hex = _atkHex(evt.attackName) || "ff2020";
            try { window.dispatchEvent(new CustomEvent("engine:kaijuAttack", { detail: { attackName: evt.attackName, kind: evt.kaijuKind, color: hex, target: evt.targetName } })); } catch {}
        } else if (evt.type === "kaiju_death") {
            try { window.dispatchEvent(new CustomEvent("engine:kaijuDefeated", { detail: { kaiju: evt.kaiju } })); } catch {}
        }
    });
    console.log("[kaijuEventBridge] engine:kaijuAttack / engine:kaijuDefeated wired");
} catch (e) { console.warn("[kaijuEventBridge] failed:", e && e.message); }
// Round 27 — civ tech progression: civs need to find kaiju targets,
// emit defender bolt particles, and launch counter-projectiles.
civManager.kaijuManager = kaijuManager;
civManager.projectileManager = projectileManager;

// Round 425 — HELLGATES. Lava portals that besiege civilizations with a
// two-sided war AI: hellspawn hunt the nearest civ; panicked civs fire
// retaliation bolts back. Self-contained — reads civ positions, spawns
// its own entities via the router, and emits typed events on civEvents
// so the NarrativeEngine reacts. FX are particle bursts (no projectile
// coupling). Idle cost is zero until a gate is opened.
import { HellgateManager } from "./simulation/HellgateManager.js";
import { terrainTopAt } from "./simulation/cameraGroundClamp.js";
// Ground height at a world column (so gates/hellspawn sit ON the terrain
// instead of floating). +0.5 lifts them just clear of the surface.
function _hellGroundY(x, z) { try { const y = terrainTopAt(world, x, z); return (Number.isFinite(y) ? y : 1) + 0.5; } catch { return 1.5; } }
function _hellBurst(x, z, count, rgb, spread, life, y) {
    if (!gpuParticles?.isSupported?.()) return;
    const cy = (y == null) ? _hellGroundY(x, z) : y;
    for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        gpuParticles.spawn({ x, y: cy, z,
            vx: Math.cos(a) * spread, vy: 1 + Math.random() * spread, vz: Math.sin(a) * spread,
            life: life + Math.random() * 0.4, size: 0.4 + Math.random() * 0.4,
            r: rgb[0], g: rgb[1], b: rgb[2], shape: 3 });
    }
}
function _hellStreak(from, to, rgb) {
    if (!gpuParticles?.isSupported?.()) return;
    const n = 10;
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        gpuParticles.spawn({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, z: from.z + (to.z - from.z) * t,
            vx: 0, vy: 0, vz: 0, life: 0.4, size: 0.3, r: rgb[0], g: rgb[1], b: rgb[2], shape: 1 });
    }
}
const hellgateManager = new HellgateManager({
    groundY:        (x, z) => _hellGroundY(x, z),
    spawnGate:      (id, x, y, z) => { try { return router.exec({ type: "entity:spawnMesh", assetId: "obelisk", kind: "obelisk", x, y, z, scale: 3.0 })?.id ?? null; } catch { return null; } },
    spawnHellspawn: (id, x, y, z) => { try { return router.exec({ type: "entity:spawnMesh", assetId: "kaiju_underground", kind: "kaiju_underground", x, y, z, scale: 1.2 })?.id ?? null; } catch { return null; } },
    moveEntity:     (id, x, y, z, yaw) => { if (id == null) return; try { router.exec({ type: "entity:move", id, x, y, z, yaw }); } catch {} },
    despawnEntity:  (id) => { if (id == null) return; try { router.exec({ type: "entity:despawn", id }); } catch {} },
    gateOpenFx:  (x, z, y) => _hellBurst(x, z, 90, [1.0, 0.30, 0.05], 2.4, 1.2, y),
    gatePulseFx: (x, z, i) => _hellBurst(x, z, Math.round(6 + 22 * i), [1.0, 0.50, 0.10], 1.2 * i + 0.3, 0.7),
    gateCloseFx: (x, z) => _hellBurst(x, z, 60, [0.40, 0.40, 0.45], 2.0, 1.0),
    deathFx:     (x, z) => _hellBurst(x, z, 24, [0.90, 0.10, 0.05], 1.0, 0.5),
    siegeFx:     (x, z) => _hellBurst(x, z, 6,  [1.0, 0.40, 0.10], 0.6, 0.4),
    civMissile:  (from, to) => _hellStreak(from, to, [0.60, 0.85, 1.0]),
    emit: (e) => { try { civEvents?.publish?.(e); } catch {} },
});
window.hellgate = {
    open:     (x, z) => hellgateManager.open(x ?? (window._camera?.position?.x ?? 0), z ?? (window._camera?.position?.z ?? 0)),
    openNear: () => { const c = civManager.getAll?.()[0]; const cx = c?.center?.x ?? (window._camera?.position?.x ?? 0); const cz = c?.center?.z ?? (window._camera?.position?.z ?? 0); const id = hellgateManager.open(cx + 20, cz); console.log("[hellgate] opened", id, "near a civilization"); return id; },
    wave:     (n = 3) => { const all = civManager.getAll?.() || []; for (let i = 0; i < n; i++) { const c = all[i % Math.max(1, all.length)]; const a = Math.random() * 6.283; const r = 25 + Math.random() * 15; hellgateManager.open((c?.center?.x ?? 0) + Math.cos(a) * r, (c?.center?.z ?? 0) + Math.sin(a) * r); } console.log(`[hellgate] invasion — ${n} gates opened around civilizations`); },
    damage:   (id, n = 25) => hellgateManager.damageGate(id, n),
    close:    (id) => id ? hellgateManager.damageGate(id, 1e9) : hellgateManager.closeAll(),
    closeAll: () => { hellgateManager.closeAll(); console.log("[hellgate] all gates banished"); },
    clear:    () => { hellgateManager.clear(); console.log("[hellgate] cleared all gates + hellspawn instantly"); },
    state:    () => hellgateManager.snapshot(),
};
// Clear hellgate entities on world reset so they don't linger / re-float.
try { router.on?.("world:reset", () => hellgateManager.clear()); } catch {}
console.log("[HELLGATE] hellgate.openNear() to siege a civ · .wave(3) for an invasion · .closeAll() to banish · .state() for the battle");

// Discoverability pass — one-tap triggers for the five "set piece" systems
// that previously only had console handles (or none). Each reuses the proven
// summon / fire / crown / launch paths so a button can never drift from the
// actual sim. Surfaced as World-tab buttons further down. All handles below
// (window.summon, window.kaiju.*) are resolved lazily at click-time, so it's
// fine that some are defined later in the file.
window.kaijuShowcase = {
    // Tech alien invasion — a cluster of tech-race kaiju (metallic, ion-lance;
    // they shed "metal tree" MEMORY pillars as they roam).
    techInvasion: (n = 4) => {
        const out = [];
        for (let i = 0; i < n; i++) { try { const k = window.summon("tech"); if (k) out.push(k.id); } catch {} }
        try { window.kaijuSim?.start?.(); } catch {}
        try { window.kpop?.info?.("Tech invasion", out.length + " tech kaiju landed — watch for metal trees"); } catch {}
        console.log("[showcase] tech invasion →", out);
        return out;
    },
    // Crown a king — promote a live kaiju (or a freshly summoned one) to a
    // cross-kind king: bigger, faster minion cadence, a buff aura for nearby
    // kaiju of ANY kind, and king-tier attack rotations.
    crownKing: () => {
        let k = kaijuManager.kaiju.values().next().value;
        if (!k) { try { k = window.summon("hell"); } catch {} }
        if (!k) { console.warn("[showcase] no kaiju to crown"); return null; }
        try { window.kaiju.crown(k.id); } catch {}
        try { window.kpop?.info?.("A king rises", k.name + " now rules across kinds"); } catch {}
        return k.id;
    },
    // Rivalry duel — two rival-faction kaiju side by side (sky vs hell are
    // classic rivals). KaijuRivalry makes them open fire on each other; we
    // also nudge a first exchange so the duel reads immediately.
    duel: (a = "sky", b = "hell") => {
        let ka = null, kb = null;
        try { ka = window.summon(a); } catch {}
        try { kb = window.summon(b); } catch {}
        try { window.kaijuSim?.start?.(); } catch {}
        if (ka && kb) {
            const atkA = (typeof KIND_TO_ATTACK !== "undefined" && KIND_TO_ATTACK[a]) || "lightning";
            const atkB = (typeof KIND_TO_ATTACK !== "undefined" && KIND_TO_ATTACK[b]) || "fireball";
            setTimeout(() => { try { window.kaiju.fire(ka.id, atkA, kb.position); } catch {} }, 500);
            setTimeout(() => { try { window.kaiju.fire(kb.id, atkB, ka.position); } catch {} }, 950);
        }
        try { window.kpop?.info?.("Kaiju duel", a + " vs " + b + " — rivals open fire"); } catch {}
        return { a: ka?.id ?? null, b: kb?.id ?? null };
    },
    // Hellgate — a lava portal next to a civilization; it besieges them and a
    // hell queen rises to lead the minion wave.
    hellgate: () => { try { return window.hellgate?.openNear?.(); } catch { return null; } },
    // Tree-hurl cinematic — a kaiju uproots and hurls a tree while the camera
    // follows the projectile through its arc.
    throwCinematic: () => {
        let k = kaijuManager.kaiju.values().next().value;
        if (!k) { try { k = window.summon("sky"); } catch {} }
        if (!k) { console.warn("[showcase] no kaiju for throw"); return null; }
        const yaw = camera?.yaw || 0, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
        const to = { x: (camera?.position?.x ?? 0) + fx * 40, y: (camera?.position?.y ?? 20), z: (camera?.position?.z ?? 0) + fz * 40 };
        const from = { x: k.position.x, y: k.position.y + 6, z: k.position.z };
        try {
            try { if (kaijuManager.throwCinematic) kaijuManager.throwCinematic.enabled = true; } catch {}
            const projectile = projectileManager.launch({ from, to, kind: "tree_pine", scale: 1.4, ownerKaijuId: k.id, trail: "ember", trailColor: [0.9, 0.7, 0.35] });
            try { kaijuManager.throwCinematic?.onThrow?.(projectile); } catch {}
            try { window.kpop?.info?.("Tree hurl", k.name + " uproots and hurls a tree"); } catch {}
            return true;
        } catch (e) { console.warn("[showcase] throw failed", e?.message); return false; }
    },
};
console.log("[showcase] window.kaijuShowcase.{techInvasion,crownKing,duel,hellgate,throwCinematic}() — also under \u2699 World");



// Round-arc: OGRE demo scenario. Inactive by default — start via
// console: `ogre.start()`. Tick runs in main loop after kaijuManager.
const ogreScenario = new OgreScenario({
    kaijuManager, civManager, world, particles,
    eventBus: civManager.eventBus,
    camera, router,
    skyRenderer, voxelRenderer: renderer,
    entityMeshRenderer,        // round 33 — for env sun
    bridge,                    // round 131 — multiplayer shared OGRE HP
});
// v4904 -- THE OGRE NEEDS THE WORLD DRAWN. gridWorld.on() and the blank sandbox's stage set window._demoIsolation to "exclusive", which hides the voxels, sky, water and every entity the stage did not register, so `ogre.sub()` ran its waves and scored them against a bare grid floor. Any OGRE start leaves both first.
const _ogreStart = ogreScenario.start.bind(ogreScenario);
ogreScenario.start = (...a) => {
    try { if (window._demoIsolation === "exclusive" || window._demoIsolation === "clean") { window.gridWorld?.off?.(); window._stage?.leave?.(); if (window._demoIsolation === "exclusive" || window._demoIsolation === "clean") window._demoIsolation = "active"; console.log("[ogre] left", "stage isolation so the world is drawn"); } } catch (e) { console.warn("[ogre] isolation exit failed:", e && e.message); }
    return _ogreStart(...a);
};
// Round 126 — give CivManager + KaijuManager handles to ogreScenario
// so hellspawn-summon eligibility can be checked (CivManager) and
// kaiju can target the OGRE chassis (KaijuManager).
civManager.setOgreScenario?.(ogreScenario);
kaijuManager.setOgreScenario?.(ogreScenario);
// v500 — Snow OGRE plow + on-ice gate (simulation/SnowOgre.js). The plow is
// FUNCTIONAL now: it lays an ICE road ahead via window.freeze. Enforcing the
// speed gate inside the chassis move-loop + registering the ski/plow meshes +
// folding SNOW_OGRE_LOADOUT into OgreScenario's VARIANTS table are the in-app steps.
window.snowOgre = {
    loadout: SNOW_OGRE_LOADOUT,
    plow: null, _timer: null,
    _ensure() { if (!this.plow && window.freeze) this.plow = new SnowOgrePlow(world, window.freeze); return this.plow; },
    _pose() {
        const s = ogreScenario?.ogre || ogreScenario?._ogre || ogreScenario?.state?.ogre;
        if (s && typeof s.x === "number") {
            const tx = s.target?.x ?? s.x, tz = s.target?.z ?? s.z;
            const yaw = (typeof s.yaw === "number") ? s.yaw : Math.atan2(tx - s.x, -(tz - s.z));
            return { x: s.x, z: s.z, yaw };
        }
        return { x: camera.position.x, z: camera.position.z, yaw: camera.yaw };  // fallback: camera
    },
    plowAhead() { const p = this._ensure(); if (!p) { console.warn("[snowOgre] freeze system not ready"); return null; } return p.update(this._pose()); },
    enable(ms = 250) { if (this._timer) return; this._timer = setInterval(() => { try { this.plowAhead(); } catch {} }, ms); console.log("[snowOgre] auto-plow ON — laying an ice road ahead (live OGRE if present, else camera)"); },
    disable() { if (this._timer) { clearInterval(this._timer); this._timer = null; } console.log("[snowOgre] auto-plow off"); },
};
console.log("[snowOgre] ready — window.snowOgre.enable() / .plowAhead() / .loadout (8 hardpoints)");
// v501 — TEST ME verification queue: the things built in the sandbox that need a
// human's eyeball. Confirm in-app, report back, Claude prunes this seed list.
const testMePanel = new TestMePanel([
    { id: "ice_voxel",  label: "Ice voxel — solid & walkable (v498)", check: "Lay ice, then stand on it — pale-blue, you don't fall through", try: () => window.freeze?.icePathHere?.(14, 5) },
    { id: "plow",       label: "Snow OGRE plow lays ice road (v500)", check: "A continuous ICE ribbon appears ahead of you", try: () => window.snowOgre?.plowAhead?.() },
    { id: "flood_flow", label: "Animated flooding flows (v495)",      check: "Gushed water runs downhill + settles, not a static cube", try: () => window.flood?.gushHere?.() },
    { id: "lahar",      label: "Volcanic lahar (v496)",               check: "Mud rushes downhill, scours ground, leaves ash; steams on lava", try: () => window.lahar?.triggerHere?.() },
    { id: "snow_accum", label: "Snow accumulation (v498)",            check: "Snow builds up in layers on the ground near you", try: () => window.freeze?.snowHere?.() },
    { id: "blizzard",   label: "Blizzard weather (v502)",             check: "Sky whites out, heavy wind-driven snow, AND snow/ice builds up on the ground", try: () => window.blizzard?.(true) },
    { id: "slope_fail", label: "Slope failure / avalanche (v503)",    check: "Pile snow steeply (or blizzard a slope), then trigger — it avalanches downhill into a stable cone", try: () => window.slide?.triggerHere?.() },
    { id: "thunder",    label: "Thunderstorm strikes (v504)",         check: "Storm sky + flashes, and strikes scorch the ground to ash (dark patches)", try: () => window.thunderstorm?.(true) },
    { id: "mudslide",   label: "Wet-soil mudslide (v504)",            check: "Flood/gush water onto a dirt slope, then trigger a slide — wet dirt fails where dry held", try: () => window.slide?.triggerHere?.() },
    { id: "aquarium",   label: "Aquarium floor fix (v504)",           check: "Start the aquarium demo — the caustic floor sits AT THE TANK BOTTOM, not as a flat plane over the scene (tell Claude what you see if still wrong)" },
    { id: "wildfire",   label: "Wildfire spread (v505)",              check: "Ignite @ camera in grass — fire spreads, leaves ash, and a water strip stops it", try: () => window.fire?.igniteHere?.() },
    { id: "river",      label: "River carving (v505)",                check: "Add a spring @ camera on a hill — water runs downhill and cuts a channel down to stone", try: () => window.flood?.springHere?.() },
    { id: "waterfall",  label: "Waterfalls (v516)",                   check: "💧 Water → Waterfalls ON, stand near a river cliff / lake rim — a falling-water sheet + mist at the base", try: () => window.waterfall?.here?.() },
    { id: "rain_runoff",label: "Rain runoff → rising rivers (v516)",   check: "💧 Water → 'Rain feeds rivers' ON, then force Rain (World tab) — puddles form, rivers swell; recedes when it clears" },
    { id: "water_wake", label: "Kaiju water wake (v516)",             check: "A kaiju wading / swimming through the sea kicks up footstep splashes + a trailing wake" },
    { id: "current_field", label: "Current field (v517)",             check: "💧 Water → 'Show current' ON, add a river spring on a hill — white foam flecks drift downstream showing the flow direction", try: () => window.flood?.springHere?.() },
    { id: "buoyancy",   label: "Buoyancy — floating debris (v518)",   check: "💧 Water → 'Drop floating debris' near water — a chunk floats on the surface, bobs, and drifts downstream with the current", try: () => window.buoy?.dropHere?.("log") },
    { id: "flash_flood", label: "Flash flood (v519)",                  check: "🌀 Storms → 'Flash flood' on a hill / canyon rim — a surge of water dumps then rushes downhill", try: () => window.flashFlood?.() },
    { id: "vortex_storm", label: "Tornado/whirlpool/waterspout/cyclone (v519)", check: "🌀 Storms → spawn one — a spinning particle funnel; whirlpool & waterspout pull + spin floating debris", try: () => window.vortex?.tornado?.() },
    { id: "screen_wall", label: "Screen video wall (v523)",           check: "Run window.screenWall.placeWall() (or phone Camera tab → Build screen wall), stream the phone camera — the wall of SCREEN voxels shows the live feed", try: () => window.screenWall?.placeWall?.() },
    { id: "watch_cast", label: "Watch engine on phone (v524)",         check: "Phone control panel → 👁 Watch → Start watching (or window.spectatorCast.start()) — streams this engine's screen to the phone at ~6fps", try: () => window.spectatorCast?.start?.({ fps: 6, quality: 0.5 }) },
    { id: "phone_link_qr", label: "Link phone via QR + analog stick (v525)", check: "Click '📱 Link phone' (bottom-right) and scan the QR to open the control panel — then drive with the analog joystick on the Move tab" },
    { id: "underwater_fx", label: "Underwater caustics + depth tint (v526)", check: "Fly or dive the camera below an ocean/lake surface — rippling caustic shimmer, a cool blue depth tint, and slower free-fly movement. Toggle in 💧 Water or window.underwater.off()", try: () => window.underwater?.status?.() },
    { id: "phone_roles", label: "Multi-phone roles (v527)",                 check: "Connect 2 phones; pick 🎥 Commander on one (pilots the camera) and 🏗 Builder / 👁 Observer on another (spawn/watch, can't fight over the view). The engine badge lists each role; window.phoneRoster()", try: () => window.phoneRoster?.() },
    { id: "build_palette", label: "Build palette from phone (v528)",         check: "Phone → 🏗 Build → pick a block → 'Block/Pillar/Platform/Wall' places it in front of the camera, or open 🗺 Map and tap to drop it anywhere. Erase swatch removes blocks", try: () => window.builder?.place?.(1, "pillar") },
    { id: "voice_control", label: "Voice control + voice→AI (v529)",          check: "Phone → 🎙 Voice → tap to talk. Say 'make it rain', 'spawn a kaiju', 'tornado', 'build a stone pillar' → runs on the engine. Other speech goes to the AI (needs a Gemini key) and replies via the avatar" },
    { id: "watershed", label: "Watershed: snowmelt → deltas (v530)",          check: "💧 Water → 'Watershed' ON near snowy mountains — snowcaps melt into streams that run downhill, pool, overflow toward the sea, and build sandy deltas/silt where they slow. window.watershed.status()", try: () => window.watershed?.on?.() },
    { id: "dynamics_audio", label: "Dynamics audio: thunder/vortex/flood/build (v531)", check: "After one click to unlock audio: storm strikes clap, spawning a 🌀 vortex roars, flash floods rush, and building places clicks per material. Rain/ocean ambients already follow weather + proximity. Volume in ⚙ Audio", try: () => window._sfx?.("ogre_internal_explosion", 0.5) },
    { id: "irl_sky", label: "Match real-world daylight + weather (v532)",       check: "⚙ World → '🌍 Match my real location' (or window.irl.sync()) — sets time-of-day from your clock + live weather (rain/snow/storm/clear) from Open-Meteo for where you are. Weather needs a location prompt", try: () => window.irl?.sync?.() },
    { id: "kaiju_weather", label: "Kaiju reacts to real weather + strikes (v533/534)", check: "Run window.irl.sync(), then ⚙ World → '🌩 Summon weather kaiju + strike' (or phone Spawn) — spawns the condition-matched kaiju AND fires its signature ranged attack: storm→sky/lightning, rain/cold→water, overcast→space/plasma, night/heat→hell/fireball", try: () => window.kaijuWeather?.strike?.() },
    { id: "caves", label: "Procedural caves: explore + dwellers (v534)",     check: "⚙ World → '🕳 Drop into nearest cave' teleports you into a 3D-noise cavern (they generate underground at world-gen); '🦇 Populate caves' spawns cave/underground kaiju. Also window.caves.goto()/populate()", try: () => window.caves?.goto?.() },
    { id: "cs_bomb_drop", label: "CS: throw & re-pick-up the bomb (v536/537)", check: "Start a round: window.cs.play() then window.cs.startRound('t'). While carrying the bomb as T in first-person, press G to throw it forward in an arc (lands ahead of where you aim, wall-clamped; a chest prop arcs to the spot). Walk onto it to re-grab (auto-pickup within ~2m; ~1.5s cooldown covers the flight). Console: window.cs.drop()", try: () => window.cs?.drop?.() },
    { id: "cs_defuse_kit", label: "CS: defuse kit pickup (v540/541)", check: "Each round, two kit pickups appear near CT spawn. Walk over one (within ~2m) to grab it — HUD shows '🧰 DEFUSE KIT' and defuse drops to 5s (vs 10s without; bar labels KIT/NO KIT). Kit resets each round. Force on/off via ⚙ Gameplay → 'CS defuse kit' or window.cs.kit(true/false). Bots come equipped.", try: () => window.cs?.kit?.() },
    { id: "cs_economy", label: "CS: buy economy + kill rewards (v542/543)", check: "HUD shows your $ (start $800). Win +$3250, lose +$1400 (escalating with a loss streak), plant +$300, and each enemy bot you frag +$300 (teammate/bot-on-bot kills don't pay). In the buy window (freeze + first 8s), press B to buy a defuse kit ($400). Console: window.cs.money(), window.cs.buy('kit').", try: () => window.cs?.money?.() },
    { id: "earthquake", label: "Earthquake / fissures (v506)",        check: "Quake @ camera — the ground splits into jagged fissures, the view shakes, slopes slide in", try: () => window.quake?.here?.(3) },
    { id: "wx_slide",   label: "Weather-driven slides (v506)",        check: "Enable weather slides, force rain on a dirt slope (mudslide) or snow on a steep pile (avalanche)", try: () => window.thunderstorm?.(true) },
    { id: "kaiju_gore", label: "Kaiju death gore (v508)",             check: "Let a kaiju die (or kill one) — it bursts into red blood + off-white bone that arcs out and fades" },
    { id: "decor_off",  label: "Biome decor cubes (v510)",            check: "TAP to switch off the placeholder decor cubes (rock/boulder/etc.). window.decor.on() brings them back.", try: () => window.decor?.off?.() },
    { id: "water_order",label: "Water waits for land (v512)",         check: "On kaiju load, the land draws BEFORE the water shows — no water bleeding through un-meshed terrain" },
    { id: "kaiju_move", label: "Sky kaiju fly / sea kaiju swim (v512)", check: "Run the kaiju sim — sky/space/tech kaiju cruise high in the air; water kaiju ride the ocean surface, not the lake bed", try: () => window.kaijuSim?.start?.() },
    { id: "lava_glow",  label: "Lava glow slider (v493)",             check: "SETTINGS → Lava → Glow brightness visibly changes the lava" },
    { id: "water_fx",   label: "Water sliders (v497)",                check: "SETTINGS → Water: caustics / reflections / refraction / foam each change the water" },
    { id: "autostart",  label: "Auto-start panel (v497)",             check: "SETTINGS → Auto-start: kiosk rotate switches demos; 'On load' boots after reload" },
    { id: "winter_wad", label: "Winter WAD/CS materials (v501)",      check: "Generate a 'frozen tundra / glacier' dungeon → snow + ice floors appear" },
]);
window.testMe = testMePanel;
// v1573 — TEST ME is now launched from the Applications panel; hide its standalone top-right tab.
try { if (testMePanel.tab) testMePanel.tab.style.display = "none"; } catch {}
console.log("[testme] verification queue ready — open it from the Applications panel");

// Round 296 — wire skeletal IK constraints into kaiju entities. The
// v292/v293/v294 math has been shipped without callers; this is the
// gameplay integration. Each tick the module walks live kaiju, finds
// rigged animators, resolves Head/Spine/Shoulder/Elbow/Hand bones
// (across naming conventions), and registers look-at + arm-aim IK
// constraints. The look-at points the kaiju head at the player while
// the base clip animation plays. Arm IK aims the dominant arm at the
// current attack target when in range. Disabled by default — opt in
// via window.kaijuIK.setEnabled(true).
import { makeKaijuIK } from "./simulation/KaijuIK.js";
const kaijuIK = makeKaijuIK({
    kaijuManager,
    meshRenderer: entityMeshRenderer,
    getPlayerPos: () => camera ? { x: camera.position.x, y: camera.position.y, z: camera.position.z } : null,
});
window.kaijuIK = kaijuIK;

// Round 301 — Ragdoll death physics. When a kaiju enters "dying"
// state, RagdollIntegration spawns a Ragdoll for it. The ragdoll
// hooks into the SkeletalAnimator's onPose callback (v292) and
// overrides the clip pose with PBD-simulated bone positions until
// it auto-disposes after 4 seconds.
//
// Off by default — there's a visible behavior change (kaiju flop
// instead of playing a clean death anim). Toggle:
//   window.ragdoll.setEnabled(true)
import { makeRagdollManager } from "./simulation/Ragdoll.js";
import { makeRagdollIntegration } from "./simulation/RagdollIntegration.js";
const ragdollManager = makeRagdollManager({});
const ragdollIntegration = makeRagdollIntegration({
    kaijuManager,
    ragdollManager,
    meshRenderer: entityMeshRenderer,
    // Round 303 — `world` is declared at module top (line ~247) so it's
    // unconditionally in scope here. Earlier guarded check was defensive
    // against a possible TDZ but `world` is initialized well before this
    // line runs.
    world,
});
// v3236 -- *** THIS LINE IS AN UNEXPLAINED OVERRIDE, AND FINDING THAT OUT WAS THE ROUND. ***
//
// RagdollIntegration's constructor sets `this._enabled = true` (line 40): THE MODULE WAS WRITTEN TO BE ON. This
// line turns it off, carries no reason, and until v3236 the ONLY thing in the entire tree that could turn it
// back on was `window.ragdoll.setEnabled(true)` typed into a browser console -- grep across every .js, .html and
// .mjs outside this file finds ZERO callers. No changelog entry explains it either.
//
// SO THE KAIJU RAGDOLL SYSTEM HAS BEEN OFF AT STARTUP, and with it round 306's limb severance, which four
// separate readings of this subsystem described as "live". It is not live; it is REACHABLE. Round 307's
// RagdollDismember is reachable by nothing. THE HONEST STATEMENT IS THAT BOTH ARE DEAD AND ONE HAS A CONSOLE.
//
// *** THE DEFAULT IS LEFT ALONE ON PURPOSE. *** Flipping it would be a behaviour change on a system whose
// reason for being off nobody can produce -- and every previous confident claim I made about this subsystem was
// wrong. What CAN be fixed without guessing is the reachability: the toggle below gives it a front door, so the
// question "does this look right?" can be answered by somebody looking instead of by somebody who knows this
// line exists. WHEN THE REASON IS FOUND, WRITE IT HERE; if there is no reason, DELETE THE LINE rather than
// leaving a default nobody chose.
ragdollIntegration.setEnabled(false);

// v3236 -- A FRONT DOOR FOR A SYSTEM THAT HAD ONLY A CONSOLE. Keith's law: a module whose only caller is a
// console is unfinished. window.ragdoll.* has carried setEnabled/gore/kick/severLimb since round 304 and NOT
// ONE OF THEM HAD A BUTTON.
addEventListener("DOMContentLoaded", () => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:fixed;right:8px;bottom:8px;z-index:99997;display:flex;gap:6px;font:11px system-ui;";
    const mk = (label, title, get, set) => {
        const b = document.createElement("button");
        b.title = title; b.textContent = label;
        b.style.cssText = "padding:5px 9px;border-radius:7px;border:1px solid #4a2a2a;background:#1a0f12;color:#f0b6b6;cursor:pointer;";
        // THE BUTTON REPORTS THE SYSTEM'S STATE RATHER THAN ITS OWN. A toggle that tracked a private boolean
        // would keep saying ON after something else turned the system off, which is the "flag that lies about
        // which code ran" this tree refuses elsewhere.
        const sync = () => { const on = !!get(); b.style.opacity = on ? "1" : "0.5"; b.style.borderColor = on ? "#c06a6a" : "#4a2a2a"; };
        b.addEventListener("click", () => { set(!get()); sync(); });
        sync(); return b;
    };
    wrap.appendChild(mk("\u{1F480} Ragdoll",
        "Kaiju ragdoll physics on death. CONSTRUCTED THEN DISABLED at startup by an unexplained line in main.js -- " +
        "the module itself defaults ON. Nothing but a console could turn it back on before v3236.",
        () => ragdollIntegration.isEnabled(), (on) => ragdollIntegration.setEnabled(on)));
    wrap.appendChild(mk("\u2702 Gore",
        "Limb severance on heavy hits (round 306). Only fires while Ragdoll is ON -- and round 307's better " +
        "implementation, simulation/RagdollDismember.js, is imported by nothing at all.",
        () => ragdollIntegration.isGoreEnabled(), (on) => ragdollIntegration.setGoreEnabled(on)));
    document.body.appendChild(wrap);
});
// v836 — expose ragdollManager on window so RigSystem.severLimb can
// find it without requiring opts.ragdollManager every call. The
// existing window.ragdoll.* API (Round 306) reaches into _active
// directly; v835's severLimb uses the new getRagdoll(id) accessor.
window.ragdollManager = ragdollManager;
window.ragdoll = {
    setEnabled: (on) => ragdollIntegration.setEnabled(on),
    isEnabled:  () => ragdollIntegration.isEnabled(),
    snapshot:   () => ragdollIntegration.snapshot(),
    clear:      () => ragdollIntegration.clear(),
    // Round 304 — wake corpses with an impulse.
    //   ragdoll.kick([x,y,z], [dx,dy,dz], magnitude, radius)
    //   ragdoll.kick(camera.pos, camera.forward, 30, 8)     // 30 m/s punt within 8m
    //   ragdoll.kickEntity(kaijuId, [x,y,z], [dx,dy,dz], 30, 8)
    kick:       (pos, dir, mag, r) => ragdollManager.kick(pos, dir, mag ?? 20, r ?? 6),
    kickEntity: (id, pos, dir, mag, r) => ragdollManager.kickEntity(id, pos, dir, mag ?? 20, r ?? 6),
    // Round 306 — limb severance.
    //   ragdoll.gore(true|false)              — toggle auto-sever on heavy hits
    //   ragdoll.severLimb(kaijuId, dir?)       — force-sever a random limb
    gore:       (on) => { ragdollIntegration.setGoreEnabled(on); return ragdollIntegration.isGoreEnabled(); },
    isGore:     () => ragdollIntegration.isGoreEnabled(),
    severLimb:  (kaijuId, dir, speed) => {
        const r = ragdollManager._active.get(kaijuId);
        if (!r) return null;
        return r.severRandomLimb({
            separationDir: dir ?? { x: 1, y: 0.5, z: 0 },
            separationSpeed: speed ?? 8,
            spinSpeed: 5,
        });
    },
};

// Round 309 — Hit reactions. Brief additive wobble on a kaiju's bone
// when damaged but not killed. Reads as "took a hit but kept fighting"
// — different from Ragdoll which only fires on death. Uses the
// _poseConstraints hook on SkeletalAnimator, so when Ragdoll later
// takes over (kaiju dies), its onPose naturally overrides our additive
// pose without special-case gating.
import { makeHitReactionSystem } from "./simulation/HitReactionSystem.js";
const hitReactionSystem = makeHitReactionSystem({
    kaijuManager,
    meshRenderer: entityMeshRenderer,
});
window.hitReactions = {
    setEnabled: (on) => hitReactionSystem.setEnabled(on),
    isEnabled:  () => hitReactionSystem.isEnabled(),
    snapshot:   () => hitReactionSystem.snapshot(),
    clear:      () => hitReactionSystem.clear(),
};

// Round 310 — MediaPipe face tracking. Lazy-loaded, opt-in. Nothing
// fetches or asks for webcam permission until window.face.start() is
// called. After that, 478 face landmarks + computed metrics (mouth
// open, eye blink, head yaw/pitch, eyebrow raise) become available
// for any system that wants to read them. First-round scope is just
// the data plumbing; avatar/kaiju wiring is later rounds.
let _faceTrackerInstance = null;
window.face = {
    async start(opts) {
        if (!_faceTrackerInstance) {
            const mod = await import("./face/MediaPipeFaceTracker.js");
            _faceTrackerInstance = new mod.MediaPipeFaceTracker(opts);
        }
        await _faceTrackerInstance.start();
        return _faceTrackerInstance;
    },
    stop() { _faceTrackerInstance?.stop(); },
    snapshot()    { return _faceTrackerInstance?.snapshot() ?? { active: false }; },
    metrics()     { return _faceTrackerInstance?.metrics() ?? null; },
    onUpdate(fn)  { return _faceTrackerInstance?.onUpdate(fn) ?? (() => {}); },
    showPreview(on) { _faceTrackerInstance?.showPreview(on); },
    isActive()    { return _faceTrackerInstance?.isActive() ?? false; },
};
console.log("[face] type 'await face.start()' to enable webcam face tracking · face.showPreview(true) for the floating preview");

// Hand tracking — sibling of window.face. Lazy, opt-in. Nothing fetches a
// model or asks for the webcam until window.hands.start(). 21 landmarks/hand
// (up to 2) + gesture metrics: cursor, pinch, grab point, fist, point, open
// palm, two-hand spread/roll. Data plumbing; the hand_tracking demo consumes it.
let _handTrackerInstance = null;
window.hands = {
    async start(opts) {
        if (!_handTrackerInstance) {
            const mod = await import("./face/MediaPipeHandTracker.js");
            _handTrackerInstance = new mod.MediaPipeHandTracker(opts);
        }
        await _handTrackerInstance.start();
        return _handTrackerInstance;
    },
    stop()        { _handTrackerInstance?.stop(); },
    snapshot()    { return _handTrackerInstance?.snapshot() ?? { active: false }; },
    metrics()     { return _handTrackerInstance?.metrics() ?? null; },
    onUpdate(fn)  { return _handTrackerInstance?.onUpdate(fn) ?? (() => {}); },
    showPreview(on) { _handTrackerInstance?.showPreview(on); },
    isActive()    { return _handTrackerInstance?.isActive() ?? false; },
};
console.log("[hands] type 'await hands.start()' to enable webcam hand tracking · hands.showPreview(true) for the floating preview");

// Round 297 — memory leak stress test harness. Run from console:
//   await window.memLeakStress.run({ durationSec: 60, spawnRateHz: 10 })
// Spawns + kills kaiju at the given rate, snapshots cache sizes before
// and after, reports any retained allocations + heap delta. See
// debug/memoryLeakStress.js for what it catches and what it doesn't.
import { makeMemoryLeakStress } from "./debug/memoryLeakStress.js";
const memLeakStress = makeMemoryLeakStress({
    kaijuManager,
    kaijuIK,
    particles,
    meshRenderer: entityMeshRenderer,
    kingPack: kaijuManager._kingPack ?? null,
});
window.memLeakStress = memLeakStress;

// Round 306 — UI diagnostics. window._uiAudit() walks the DOM for
// positioned overlays and identifies black panels; window._fpsProfile(n)
// samples frame timing. Pure-observation tools, no UI side effects.
import("./debug/uiDiagnostics.js").catch(e =>
    console.warn("[uiDiagnostics] failed to load:", e?.message ?? e));

// Round 309 — Frame profiler. window._frameProf.start(5) instruments
// the main loop's major sections for the next N seconds and reports
// per-section mean/total/max time. Use to find FPS bottlenecks.
// The profStart/profEnd helpers below are no-ops until the user opts
// in via _frameProf.start(); leaving them inline in the loop is fine.
import { profStart, profEnd, profFrame } from "./debug/frameProfiler.js";

// Round 308 — Civilian ragdolls. Procedural 6-bone humanoid spawned on
// civilian death, rendered as instanced cubes alongside voxel debris.
// Kaiju ragdolls already use the full skeletal Ragdoll integration; this
// is a separate system because civilians have no rigged GLB mesh.
import { makeCivilianRagdollSystem } from "./simulation/CivilianRagdollSystem.js";
const civilianRagdolls = makeCivilianRagdollSystem({ world });
window.civilianRagdolls = {
    spawn:    (opts) => civilianRagdolls.spawn(opts),
    snapshot: () => civilianRagdolls.snapshot(),
    clear:    () => civilianRagdolls.clear(),
    // Convenience for testing — spawn one in front of the camera
    test: () => {
        const cx = window.camera?.position?.x ?? 0;
        const cy = window.camera?.position?.y ?? 0;
        const cz = window.camera?.position?.z ?? 0;
        return civilianRagdolls.spawn({
            x: cx + 5, y: cy, z: cz,
            hitDir: { x: 0, y: 0.3, z: -1 },
            hitMag: 1.0,
            scale: 0.5,
        });
    },
};

const ogreHUD = new OgreHUD({ scenario: ogreScenario });
const ogreBuyPanel = new OgreBuyPanel({ scenario: ogreScenario });
const ogreLauncher = new OgreLauncher({ scenario: ogreScenario });

// Round 41 — Demo mode switcher. Cycles between kaiju (default voxel
// engine), OGRE scenario, boids flocking simulation, Conway's Game of
// Life on a 3D voxel slab, Lunar Lander, and Lorenz attractor. State
// machine + canvas button + per-demo "?" help overlay.
const boidsDemo = new BoidsDemo({ router, world });
const lifeDemo  = new LifeDemo({ world });
const lunarDemo  = new LunarLanderDemo({ router, world, camera });   // round 41
const cruiseDemo = new CruiseDemo({ router, world, camera, assetLoader, particles });   // round 210
const mazeDemo = new MazeDemo({ router, world, camera });   // v1360 — mouse auto-solves a small maze
const dungeonDemo = new DungeonDemo({ router, world, camera });   // v1369 — explorer auto-walks a procedural dungeon
const ambientNPCs = new AmbientNPCs({ router, world });           // v1375 — terrainNPC-role critters wander the biomes
window.terrainNPCs = { start: (n) => ambientNPCs.start(n), stop: () => ambientNPCs.stop(), toggle: (n) => ambientNPCs.toggle(n), count: () => ambientNPCs.count() };
// 2026-12-29 -- a fly that lives in this world, with eyes and wings (ui/voxelFlyHere.mjs, world/voxelFly.mjs). Keith: "Let's do voxel world fly too." The demo A FLY LIVES HERE lets one in; voxelFly.start() does so in whatever world is there.
const voxelFly = { it: null, wants: false,
    async start(n = 1) { this.wants = true; try { this.it = this.it || (await import("./ui/voxelFlyHere.mjs")).createVoxelFlyHere({ gl, world, camera, renderer, colour: voxelColor, store: localStorage, dark: { get: () => weatherSystem.timeOfDay < 0.2 || weatherSystem.timeOfDay > 0.8, set: (yes) => window.dayNight.setTime(yes ? 0.9 : 0.35) }, others: () => ambientNPCs.npcs.map((n) => ({ x: n.x, y: n.y, z: n.z, r: 1.1 })), paused: () => !!demoManager._paused || !!demoManager._stopped, headset: { check: () => window.swekVR.check(), exit: () => window.swekVR.exit(), async enter() { const r = await window.swekVR.enter(), s = xr.session; if (r.ok && s) { try { s.addEventListener("select", (e) => voxelFly.it?.press("select", e.inputSource)); /* the session's own word: a hand without buttons pinches too */ xr.refSpace.addEventListener?.("reset", () => { voxelFly.it?.riding?.again(); }); const slow = [...(s.supportedFrameRates || [])].filter((x) => x >= 72).sort((a, b) => a - b)[0]; if (slow && s.updateTargetFrameRate) s.updateTargetFrameRate(slow).catch(() => {}); } catch (e) {} } return r; } } }); if (this.wants) this.it.start(n); } catch (e) { console.warn("[voxelFly]", e); } },
    stop() { this.wants = false; if (this.it) this.it.stop(); }, draw() { if (this.it && !_stageHidesBackground()) this.it.draw(); },
    /** The land from where the fly is, for its normal picture and the camera on its back: as a satellite screen of the TV wall is drawn, and the creatures and the sky with it. */
    land(visible, t) {
        let all = null; const near = (chunks, c, r) => chunks.filter((k) => Math.hypot(k._cwx - c.x, k._cwz - c.z) < r);
        return (cam, viewport, less = 0) => { /* less: how much of the land a headset that does not keep up leaves out (createPace in world/flyRide.mjs), and the haze comes nearer to hide where it ends */ const was = [renderer.farGround, renderer.fogNear, renderer.fogFar]; if (less) { renderer.farGround = null; renderer.fogFar = less > 1 ? 62 : 106; renderer.fogNear = 0.47 * renderer.fogFar; cam.under = 1; } visible = visible || world.getVisibleChunks();
            try { renderer.render(less > 1 ? near(visible, cam.position, 80) : visible, cam, { viewport }); } finally { if (less) [renderer.farGround, renderer.fogNear, renderer.fogFar] = was; } if (entityRenderer) { all = all || _overGround(_filterStageEntities(renderBridge.getVisibleEntities())); const meshed = entityMeshRenderer.render(all, cam); entityRenderer.render(all.filter((e) => !meshed.has(e.id)), cam); } skyRenderer.render(cam); waterRenderer.render(cam, t / 1000); };
    },
    sight(visible, t) { if (this.it && !_stageHidesBackground()) this.it.sight(this.land(visible, t)); } };
window.voxelFly = voxelFly;
// 2026-12-31 -- alien plants on the land, in whatever world is there (ui/voxelPlants.mjs, world/plantsAbout.mjs). Only drawn: no block changes. The demo ALIEN PLANTS GROW HERE begins with them.
const voxelPlants = { it: null, wants: false,
    async start() { this.wants = true; try { this.it = this.it || (await import("./ui/voxelPlants.mjs")).createVoxelPlants({ gl, world, camera, renderer, water: WATER_LEVEL, hour: () => weatherSystem.timeOfDay }); if (this.wants) this.it.start(); } catch (e) { console.warn("[voxelPlants]", e); } },
    stop() { this.wants = false; if (this.it) this.it.stop(); }, draw() { if (this.it && this.it.on && !_stageHidesBackground()) this.it.draw(); } };
window.voxelPlants = voxelPlants;
import("./ui/flyVisits.mjs").then((m) => m.watchFlyGuests({ here: () => !!(voxelFly.it && voxelFly.it.family) })).catch(() => {});   // 2026-12-30 -- another SweK's flies want to visit (ai-bridge/flyVisits.js): a card
import("./ui/tvPeerAsk.mjs").then((m) => m.watchTvAsks()).catch(() => {});   // 2026-12-29 -- another SweK in the house asks for the TVs of this computer (ai-bridge/tvPeers.js): a card with yes and no
window.cruise = {
    start: (opts) => cruiseDemo.start(opts || {}),
    stop:  () => cruiseDemo.stop(),
    car:   () => cruiseDemo.start({ vehicle: "moon_car", env: "moon"  }),
    horse: () => cruiseDemo.start({ vehicle: "horse",    env: "earth" }),
    demon: () => cruiseDemo.start({ vehicle: "demon",    env: "hell"  }),
    // Round 261 — expose active state so HUD can suppress OOB warning
    // when the cruise demo is auto-piloting the camera.
    active: () => !!cruiseDemo.active,
};
console.log("[CRUISE] type 'cruise.car()' / 'cruise.horse()' / 'cruise.demon()' in console to begin");

// Round 211 — Asteroids 3D
const asteroidsDemo = new AsteroidsDemo({ router, world, camera, assetLoader, particles });
window.asteroids = {
    start: (opts) => asteroidsDemo.start(opts || {}),
    stop:  () => asteroidsDemo.stop(),
};
console.log("[ASTEROIDS] type 'asteroids.start()' or 'asteroids.start({trellis:true})' in console");

// Round 212 — Missile Command 3D
const missileCommandDemo = new MissileCommandDemo({ router, world, camera, assetLoader, particles });
window.missileCommand = {
    start: () => missileCommandDemo.start(),
    stop:  () => missileCommandDemo.stop(),
};
console.log("[MISSILE-CMD] type 'missileCommand.start()' in console to defend the cities");

// Round 322 — Marching Cubes visual demos
const mcDemo = new MarchingCubesDemo({ router, world, camera, assetLoader });
const aquariumDemo = new AquariumDemo({ router, world, camera, assetLoader });   // v1378
window.aquarium = {
    start: () => aquariumDemo.start(),
    stop:  () => aquariumDemo.stop(),
    buildSpeed: (ms) => aquariumDemo.setBuildSpeed(ms),   // ms per floor tile — raise to watch the marching-cubes floor form slowly
    swim:  () => { try { camera.position.x = 0; camera.position.z = 0; camera.position.y = (aquariumDemo._tankTopY || 38) - 5; } catch {} try { window.fps?.start?.({}); } catch {} },   // v1380 — dive in (first-person)
};
const openSeaDemo = new OpenSeaDemo({ router, world, camera, assetLoader });   // v1380
window.openSea = {
    start: () => openSeaDemo.start(),
    stop:  () => openSeaDemo.stop(),
    swim:  () => { try { camera.position.x = 0; camera.position.z = 0; camera.position.y = (openSeaDemo._top || 40) - 6; } catch {} try { window.fps?.start?.({}); } catch {} },   // v1380 — dive in (first-person)
};
window.mc = {
    sphere:    (opts) => mcDemo.sphere(opts || {}),
    metaballs: (opts) => mcDemo.metaballs(opts || {}),
    gyroid:    (opts) => mcDemo.gyroid(opts || {}),
    clear:     () => mcDemo.clear(),
    list:      () => mcDemo.list(),
    stats:     () => mcDemo.stats(),
};
console.log("[MC] type 'mc.sphere()' / 'mc.metaballs()' / 'mc.gyroid()' to spawn marching-cubes meshes · 'mc.clear()' to remove");

// Round 331 — Mesh post-processing worker pool (weld → normals).
// Opt-in: disabled by default so existing meshes don't get re-processed
// silently. Call meshPP.process(meshData) to run a single mesh through
// the pipeline; meshPP.setEnabled(true) flips the on-flag for future
// auto-integration with the asset loader (separate round).
const meshPP = new MeshPostProcessor({ enabled: false });
window.meshPP = {
    process:    (data) => meshPP.process(data),
    setEnabled: (on)  => meshPP.setEnabled(on),
    enabled:    () => meshPP.isEnabled(),
    stats:      () => meshPP.poolStats(),
    statsFor:   (name) => meshPP.statsFor(name),
    allStats:   () => meshPP.allStats(),
    dispose:    () => meshPP.dispose(),
};
console.log("[MESH-PP] worker pool ready (opt-in). 'meshPP.setEnabled(true)' to flip, 'meshPP.process({positions,indices})' to run a single mesh");
// v907 — persisted "Local mesh cleanup on load" setting. When the user
// has turned it on (SETTINGS → Gameplay, or the Pipeline's local-finish
// box), enable meshPP now and mark it forced so the demo-isolation
// profile switch below won't silently turn it back off.
try {
    window._meshCleanupForced = (localStorage.getItem("voxelengine.meshCleanupOnLoad") === "1");
    if (window._meshCleanupForced) { meshPP.setEnabled(true); console.log("[MESH-PP] cleanup-on-load ENABLED (persisted setting)"); }
} catch {}
const lorenzDemo = new LorenzDemo({ router, particles });            // round 41
const centipedeManager = new CentipedeManager({ router, world, assetLoader });    // round 50, assetLoader added v737
// v759 — wire civEvents into centipede's attack policy so the same FX
// subscribers (kaijuAttackFx, audio) trigger for centipede attacks too
try { centipedeManager._attackPolicy.events = civEvents; } catch {}
// v769 — install window.statusEffects for console exploration.
// Call statusEffects.describe(target) to see active effects on a unit;
// statusEffects.apply(target, {type:"acid", duration:5, ...}) to test.
try { statusEffectsModule.installGlobal(); console.log("[statusEffects] ready — window.statusEffects.{apply,clear,isDisabled,slowMul,describe,tickAll}"); } catch {}
// v777 — install window.toast for console + module access
try { toastModule.installGlobal(); } catch {}

// v771 — auto-promote multi-part civ defenders. Tier-5+ civs spawn
// tanks (hull+turret+barrel obelisks) instead of single obelisks
// for their defenders. Defaults to ON in v771 (was opt-in via
// console.). Opt out with: localStorage.setItem("voxelengine.multiPartCivDefenders", "0") + reload
try {
    const stored = localStorage.getItem("voxelengine.multiPartCivDefenders");
    window._useMultiPartCivDefenders = (stored !== "0");
    console.log(`[civDefender] multi-part defenders: ${window._useMultiPartCivDefenders ? "ON (default v771)" : "OFF (localStorage opt-out)"}`);
} catch { window._useMultiPartCivDefenders = true; }
// v514 — demo rotation registry: per-demo enable flags (default ON, persisted)
// for the auto-start / kiosk rotation. Dealer's Choice only picks ENABLED demos,
// so unchecking one in SETTINGS → Auto-start drops it from the rotation.
window.demoRotation = {
    _key: "voxelengine.demoRotationDisabled",
    _disabled: new Set(),
    _load() { try { this._disabled = new Set(JSON.parse(localStorage.getItem(this._key) || "[]")); } catch { this._disabled = new Set(); } },
    _save() { try { localStorage.setItem(this._key, JSON.stringify([...this._disabled])); } catch {} },
    isEnabled(id) { return !this._disabled.has(String(id)); },        // default ON
    setEnabled(id, on) { id = String(id); if (on) this._disabled.delete(id); else this._disabled.add(id); this._save(); },
};
window.demoRotation._load();

const DEMO_MODES = demoModes({ ambientNPCs, aquariumDemo, assetLoader, asteroidsDemo, boidsDemo, buildControllerLabWorld, buildSplatWalkWorld, camera, canvas, captureLevel, carryOnPlatform, CentipedeArcade, centipedeManager, cloudToParsedSplats, CONTROLLER_LAB_SPAWN, controllerLabVoxelColumns, cruiseDemo, dungeonDemo, FERRY, ferryTransformAt, FlowDemo, gl, lifeDemo, lorenzDemo, lunarDemo, main, mazeDemo, missileCommandDemo, MolDemo, MtoDemo, NrcDemo, ogreScenario, onDeck, openSeaDemo, OvmDemo, P3dDemo, persistence, PLATFORM_CARRY_RESPAWN_Y, PLATFORM_CARRY_SPAWN, platformCarryVoxelColumns, platformWorldAt, renderer, router, ShowcaseDemo, slabCloud, SnakeDemo, SPLAT_WALK_SPAWN, SPLAT_WALL_LOOK, splatScene, toaster, TronDemo, TURNTABLE, turntableTransformAt, VOXEL, voxelFly, voxelPlants, voxelizeSplats, weatherSystem, WndDemo, world });

// v1157 — platform reach per demo. Nothing is code-locked; every demo renders
// through the same WebGL2 canvas. This captures realistic *usability* by input +
// GPU so the demo picker can badge each one (PC / Phone / TV) and dim the
// keyboard-only ones when the engine is opened on a phone or Android TV. Edit a
// demo's tier here and the badges follow.
const DEMO_PLATFORMS = (() => {
    const ALL = ["pc", "phone", "tv"];           // cinematic or standalone — usable anywhere
    const PCONLY = ["pc"];                          // needs keyboard / mouse / mic
    const m = {};
    const set = (ids, plat, note) => ids.forEach(id => { m[id] = { plat, note }; });
    set(["world", "kaiju", "real_terrain", "ogre", "architecture", "boids", "living_fly", "life", "lorenz", "cruise", "rigtest", "robot", "nrc", "flow", "ovm", "p3d", "mol", "mto", "wnd", "showcase", "engine_saga", "resume_fx"],
        ALL, "Auto-plays \u2014 watch on any device; steer with the phone's analog stick. Heavy scenes (kaiju+terrain) tax a phone GPU.");
    set(["fps", "fp_control", "voice_lab", "build_viewer", "dealer_choice"],
        PCONLY, "Needs keyboard / mouse (voice lab uses the mic) \u2014 PC.");
    set(["asteroids", "missile_command", "centipede", "snake", "tron", "lander"],
        ALL, "Self-runs as a visual on any device; needs a keyboard to actually play \u2014 play on PC.");   // playable=PC, but renders everywhere
    set(["battleship", "slots", "pachinko", "pipboy_models", "credits"],
        ALL, "Opens as its own page \u2014 works in any browser (PC / phone / TV).");
    return m;
})();
// arcade demos render everywhere but are only *playable* on PC — flag for the badge note
const _DEMO_PLAY_PC_ONLY = new Set(["asteroids", "missile_command", "centipede", "snake", "tron", "lander"]);
function _clientKind() {
    const ua = navigator.userAgent || "";
    if (/Android.*TV/i.test(ua) || /\b(SHIELD|BRAVIA|GoogleTV|Web0S|Tizen|HbbTV|VIDAA|AFT[A-Z])\b/i.test(ua)) return "tv";
    if (/Mobi|Android|iPhone|iPad|iPod/i.test(ua)) return "phone";
    return "pc";
}

// bloom, so the cubes get the bloom pass treatment.
let _nrcRenderHook = null;
window._nrcRenderHook = () => _nrcRenderHook;
// v344 — same pattern for the Flow Matching demo.
let _flowRenderHook = null;
window._flowRenderHook = () => _flowRenderHook;
// v653 — same pattern for the Resume FX demo (portfolio meta-demo).
let _resumeFxRenderHook = null;
window._resumeFxRenderHook = () => _resumeFxRenderHook;
// v654 — same pattern for the Engine Saga demo (Star Wars-style feature crawl).
let _engineSagaRenderHook = null;
window._engineSagaRenderHook = () => _engineSagaRenderHook;
// v345 — same pattern for the .ovm demo.
let _ovmRenderHook = null;
window._ovmRenderHook = () => _ovmRenderHook;
// v347 — same pattern for the .p3d mesh viewer.
let _p3dRenderHook = null;
window._p3dRenderHook = () => _p3dRenderHook;
// v350 — render hook slot for the MolDemo (the in-demo MolRenderer that
// runs auto-rotate). Distinct from _molRenderer.render() which handles
// world-entity rendering via window.mol.
let _molDemoRenderHook = null;
window._molDemoRenderHook = () => _molDemoRenderHook;
// v351 — same pattern for the MtoDemo.
let _mtoDemoRenderHook = null;
window._mtoDemoRenderHook = () => _mtoDemoRenderHook;
// v353 — same for WndDemo.
let _wndDemoRenderHook = null;
window._wndDemoRenderHook = () => _wndDemoRenderHook;
// v356 — same for ShowcaseDemo (the unified format gallery).
let _showcaseDemoRenderHook = null;
// v965 — bare grid-plane blank world. Engaging it flips _demoIsolation to
// "exclusive" (suppresses voxels + sky + atmosphere, dark backdrop) and draws
// a procedural grid floor that follows the camera. off() restores the prior
// isolation. Lazy-constructs the GridFloor on first use.
let _gridRenderHook = null;
let _gridFloor = null;
let _gridPrevIsolation = null;
window.gridWorld = {
    on() {
        try { if (!_gridFloor) _gridFloor = new GridFloor(gl); }
        catch (e) { console.warn("[gridWorld] init failed:", e); return false; }
        if (_gridPrevIsolation == null) _gridPrevIsolation = window._demoIsolation;
        window._demoIsolation = "exclusive";
        try { window._stageBackdrop = [0.04, 0.05, 0.08]; } catch {}   // clean dark grid backdrop
        _gridRenderHook = () => _gridFloor.render(camera.viewProj, camera.position);
        console.log("[gridWorld] ON — bare grid plane (exclusive isolation: voxels/sky/atmosphere hidden).");
        return true;
    },
    off() {
        _gridRenderHook = null;
        window._demoIsolation = (_gridPrevIsolation != null) ? _gridPrevIsolation : "active";
        _gridPrevIsolation = null;
        console.log("[gridWorld] OFF — isolation restored to", window._demoIsolation);
        return true;
    },
    toggle() { return _gridRenderHook ? window.gridWorld.off() : window.gridWorld.on(); },
    status() { return { on: !!_gridRenderHook, isolation: window._demoIsolation, floor: _gridFloor ? _gridFloor.status() : null }; },
};
window._showcaseDemoRenderHook = () => _showcaseDemoRenderHook;
// v360 — retro game demos (HTML canvas overlays).
let _snakeDemoRenderHook = null;
let _tronDemoRenderHook  = null;
// Round 43h - clears all live simulation entities so a new demo
// doesn't inherit kaiju, civs, particles, alarms, or HUD state from
// the previous demo. Called by demoManager at every switch.
function _hardResetEntities() {
    try { ogreScenario?.stop?.(); } catch {}
    try { window.tintFX?.clearAll(); } catch {}   // v554 — drop hit-flash/status tints
    // Despawn all kaiju entity-meshes + clear the Map. v453 — kaijuManager.kaiju
    // is a Map (id -> Kaiju), so the old `.length`/`for..of`/`.length=0` was a
    // no-op and kaiju lingered into the next demo. Iterate values + clear().
    try {
        const km = kaijuManager;
        if (km?.kaiju) {
            const vals = km.kaiju.values ? [...km.kaiju.values()] : (Array.isArray(km.kaiju) ? km.kaiju : []);
            for (const k of vals) { try { if (k.entityId != null) router.exec({ type: "entity:despawn", id: k.entityId }); } catch {} }
            if (km.kaiju.clear) km.kaiju.clear(); else if (Array.isArray(km.kaiju)) km.kaiju.length = 0;
        }
    } catch {}
    // Same for civs. v453 — the collection is civManager.civilizations (a Map),
    // not civManager.civs; clear it via getAll() + the Map.
    try {
        const cm = civManager;
        for (const c of (cm?.getAll?.() || [])) { try { if (c.entityId != null) router.exec({ type: "entity:despawn", id: c.entityId }); } catch {} }
        if (cm?.civilizations?.clear) cm.civilizations.clear();
        else if (Array.isArray(cm?.civs)) cm.civs.length = 0;
    } catch {}
    // Round 275 — also clear bots + sandbox so demo-to-demo transitions
    // don't leave bot crowds or city geometry from a previous demo
    // visible in the next.
    try { window.bots?.clear?.(); } catch {}
    try {
        if (window.kaijuCity?.stop) window.kaijuCity.stop();
    } catch {}
    // v763 — city pack persists ECS entities across demo boundaries
    // unless explicitly cleared. Demos like city_builder + kaiju_attacks_city
    // call window.city.clear() in their own stop(), but other demos that
    // happened to spawn city assets (or didn't get a proper stop()) leave
    // 600+ orphan props/buildings/streets behind. Belt+suspenders: sweep
    // city entities here too. Idempotent — silently no-ops if nothing built.
    try { window.city?.clear?.(); } catch {}
    try { particles?.clear?.(); } catch {}
    try { projectileManager?.projectiles?.splice?.(0); } catch {}
    try {
        if (window.audioManager?.stopAllLoops) window.audioManager.stopAllLoops();
        if (window.audioManager?.stopAlarms)   window.audioManager.stopAlarms();
    } catch {}
    // Round 275 — sweep any demo DOM overlays. Demos that create their
    // own panels are encouraged to use the `demo-overlay` class so the
    // reset can find + remove them. Falls back to common pattern of
    // fixed-position children of <body> with our standard z-indexes
    // (8000-9999 is the demo overlay band).
    try {
        document.querySelectorAll(".demo-overlay").forEach(el => el.remove());
    } catch {}
    // Round 275 — restore tts mute / route to defaults so a demo
    // that flipped them doesn't poison the next demo.
    try {
        if (window.kpop) {
            window.kpop._ttsMuted = false;
            window.kpop._toastsOff = false;
        }
    } catch {}
    // v507 — tear down any lingering blank-stage floor (the giant wad_plate
    // "flat plane" / old flat-room) so it can't haunt the next demo — this was
    // showing up at kaiju start. Isolation stage demos (blank_sandbox, rig_test,
    // robot) re-enter their own floor in start(), which runs AFTER this reset.
    // Only the stage's things go. leave() would also end the isolation, and at this point that is the NEXT demo's, set a
    // moment ago: every demo that asked for an empty stage ran with the landscape around it.
    try { window._stage?._clear?.(); } catch {}
    try {
        for (const e of (renderBridge.getVisibleEntities?.() || [])) {
            if (e?.kind === "stage_floor") { try { router.exec({ type: "entity:despawn", id: e.id }); } catch {} }
        }
    } catch {}
    // v624 — aggressive sweep of biome-decor & tree entities when the next
    // demo doesn't want terrain. v550 introduced TreeSpawner's onRegenerate
    // hook to despawn its registry, but that only catches trees the spawner
    // KNOWS about — entities spawned outside the spawner (older sessions,
    // boot-time scatter before the hook was wired up, kinds the spawner
    // doesn't track) still leak through. Sweep them by kind here.
    try {
        const wantTerrain = (typeof window !== "undefined") && (window._demoWantsTerrain === true);
        if (!wantTerrain) {
            const DECOR_KIND_PREFIXES = ["tree_", "rock", "boulder", "fauna_", "tree_stump"];
            const DECOR_EXACT_KINDS   = new Set(["obelisk"]);  // obelisks are decor when not part of a stage
            const showSet = (typeof window !== "undefined") ? window._isolationShowIds : null;
            for (const e of (renderBridge.getVisibleEntities?.() || [])) {
                if (!e || !e.kind) continue;
                if (showSet && showSet.has(e.id)) continue;   // entity is part of the active stage's show set
                const k = String(e.kind);
                const isDecor = DECOR_EXACT_KINDS.has(k) ||
                    DECOR_KIND_PREFIXES.some(p => k.startsWith(p));
                if (isDecor) {
                    try { router.exec({ type: "entity:despawn", id: e.id }); } catch {}
                }
            }
        }
    } catch {}
}

// Round 43h - narrative box only shows for demos that emit narrative
// content. Hidden for purely physical demos (lander, boids, life,
// lorenz) so the UI stays clean.
const _NARRATIVE_DEMOS = new Set(["kaiju", "ogre"]);
function _applyNarrativeVisibility(demoId) {
    try {
        if (_NARRATIVE_DEMOS.has(demoId)) {
            narrativeBox?.show?.();
        } else {
            narrativeBox?.hide?.();
        }
    } catch {}
}

// Round 86 — engine context for code-discovered demos in demos_code/.
// External demos receive this object as the first arg to start/stop/tick
// so they can access world/renderer/etc. without relying on closure.
// Existing hardcoded DEMO_MODES entries don't take this arg (they use
// closure on main.js locals) — that's fine, they're wrapped differently
// from the discovered ones.
//
// Round 109 — added a CURATED API surface in addition to raw engine
// systems. Two tiers:
//
//   * raw   — direct access to engine subsystems (world, renderer,
//             camera, router, ecsWorld, etc). Power-user; surface
//             may change between engine versions. Use sparingly.
//
//   * blessed — small set of stable verbs designed for addon authors:
//               spawnMesh, kpop, palChat, audio, particles helpers,
//               and read-only queries (getSurfaceY, getVoxel,
//               getOgre, getCrewState). These survive engine
//               refactors; raw might not.
//
// Demos should prefer the blessed surface and reach for raw only when
// the blessed verbs don't cover the job.
const _engineContext = {
    // Raw subsystems (kept for power users)
    get world()         { return world; },
    get renderer()      { return renderer; },
    get camera()        { return camera; },
    get router()        { return router; },
    get bridge()        { return bridge; },
    get particles()     { return particles; },
    get persistence()   { return persistence; },
    get audio()         { return audio; },
    get toaster()       { return toaster; },
    get ecsWorld()      { return ecsWorld; },
    get skyRenderer()   { return skyRenderer; },
    get weatherSystem() { return weatherSystem; },

    // ---- Round 109 — blessed addon API surface ----

    // Spawn a procedural-mesh entity. Returns the entity id (number),
    // or null on failure. The kind must be a registered mesh kind
    // (e.g. "ogre_demon", "ogre_hp_weapon") — see entityVisuals.js.
    spawnMesh(kind, x, y, z, scale = 1) {
        try {
            const r = router.exec({
                type: "entity:spawnMesh",
                assetId: kind,
                kind,
                x, y, z, scale,
            });
            return r?.id ?? null;
        } catch (e) {
            console.warn("[engineCtx] spawnMesh failed:", e?.message ?? e);
            return null;
        }
    },

    // Despawn a previously-spawned entity by id.
    despawnEntity(id) {
        try { router.exec({ type: "entity:despawn", id }); return true; }
        catch (e) { return false; }
    },

    // Spawn a particle burst. Curated args; ttl in seconds.
    spawnParticle({ x = 0, y = 0, z = 0, vx = 0, vy = 0, vz = 0,
                    ttl = 0.5, size = 0.5, r = 1, g = 1, b = 1, a = 1,
                    gravity = 0 } = {}) {
        if (!particles?.spawn) return;
        particles.spawn({ x, y, z, vx, vy, vz, ttl, size, r, g, b, a, gravity });
    },

    // KPop bridge — fire WinRT toasts and System.Speech voiced lines.
    // Methods: success/info/error/warn/progress/speak/toast. See
    // ai/kpopClient.js for the full surface. Always safe to call;
    // gates on its own enabled flag.
    get kpop() { return kpop; },

    // PalChat — generate a two-line M1↔M2 exchange via Ollama and
    // speak both lines through the bridge. Pass a short context
    // string; if PalChat is disabled this no-ops.
    palChat: {
        generate(context) {
            try { return palChat.generate(context); }
            catch (e) { return null; }
        },
        isEnabled() { return palChat.isEnabled?.() ?? false; },
    },

    // Audio — play a named SFX optionally spatialized. Names: see
    // audio.js. Common kinds: "hit", "highlight", footstep variants.
    playSfx(name, x, y, z) {
        try {
            if (typeof x === "number" && audio.audio?.playSpatial) {
                audio.audio.playSpatial(name, x, y, z, camera);
            } else if (audio.play) {
                audio.play(name);
            }
        } catch {}
    },

    // ---- Read-only queries ----

    getSurfaceY(x, z) {
        // This asked for world.surfaceHeightAt, which has never been there, so every demo was told null and stood its
        // creatures at a made-up height. Null is now the answer only where the ground is not on show.
        if (_stageHidesBackground()) return null;
        try { return world.groundAt(x, z); }
        catch { return null; }
    },

    getVoxel(x, y, z) {
        try { return world.voxelAt?.(x, y, z) ?? null; }
        catch { return null; }
    },

    // Returns a snapshot of the active OGRE or null. Frozen object —
    // don't mutate the returned values; they're a read-only view.
    getOgre() {
        if (!ogreScenario?.ogre) return null;
        const o = ogreScenario.ogre;
        return Object.freeze({
            x: o.position?.x ?? 0, y: o.position?.y ?? 0, z: o.position?.z ?? 0,
            hp: o.hp ?? 0, maxHp: o.maxHp ?? 0,
            state: o.state ?? "",
            variantKey: ogreScenario.variantKey ?? null,
            variantName: ogreScenario.variant?.name ?? null,
        });
    },

    // Returns crew-station snapshot (states + HP %). Empty when no
    // OGRE active. Useful for HUD-style addons.
    getCrewState() {
        if (!ogreScenario?.ogre) return [];
        const out = [];
        ogreCrewPanel?.stations?.forEach?.((station, id) => {
            out.push({
                id,
                state: station.state,
                hpPct: parseInt(station.hpText?.textContent ?? "100", 10),
            });
        });
        return out;
    },

    // Camera target nudge — limited control. Smooth-cuts the camera
    // to look at (x, y, z) over ~1s. Doesn't seize control; user can
    // still WASD around.
    lookAt(x, y, z) {
        try {
            if (typeof camera?.lookAtSmooth === "function") {
                camera.lookAtSmooth(x, y, z, 1.0);
            } else if (typeof camera?.lookAt === "function") {
                camera.lookAt(x, y, z);
            }
        } catch {}
    },

    // Random helpers — non-cryptographic, just convenience for demos
    // that want reproducible behavior or quick utility.
    rand:      () => Math.random(),
    randRange: (lo, hi) => lo + Math.random() * (hi - lo),
    randInt:   (lo, hi) => Math.floor(lo + Math.random() * (hi - lo + 1)),
};

// Round 86 — auto-discovered demos from demos_code/*.js. Hardcoded
// DEMO_MODES stays as-is; this loader appends discovered ones.
//
// Each .js file in demos_code/ default-exports {id, label, hint,
// controls, start, stop, tick}. We wrap each so existing demoManager
// code (which calls .start() with no args) injects _engineContext
// transparently. Discovered demos get a `_discovered: true` marker
// so the dropdown can render them with a small visual cue.
//
// On refresh, all currently-discovered entries are removed from
// DEMO_MODES and the import is redone with a cache-busting query
// param. That way the user can edit a demo file in place and click
// ↻ to see the changes without a full page reload.
// v1608 — load + wrap ONE demos_code/ file into DEMO_MODES. Returns the id (or null). Skips a file whose id
// is already present, so the fast-boot path's background pass can't double-add the essentials. Extracted from
// _loadDiscoveredDemos so the fast-boot path can reuse the exact same wrapping.
async function _loadOneDemoFile(file, cacheBuster, showcaseDemos) {
    if (!file || !file.endsWith(".js")) return null;
    const url = "./demos_code/" + file + (cacheBuster || "");
    try {
        const mod = await import(url);
        const def = mod.default;
        if (!def || typeof def !== "object") { console.warn("[demos_code] " + file + " — no default export, skipped"); return null; }
        const own = def.id || file.replace(/\.js$/, "");
        // Three files share their name with a demo built in here, and picking one of them opened the other.
        const id = DEMO_MODES.some(m => !m._discovered && m.id === own) ? own + "_file" : own;
        if (showcaseDemos && !showcaseDemos.includes(own)) return null;   // showcase allowlist filter
        if (DEMO_MODES.some(m => m._discovered && m.id === id)) return id;   // already loaded (don't duplicate)
        const label = def.label || id.toUpperCase();
        const hint  = def.hint  || "code demo";
        const wrapped = {
            id, label, hint,
            controls: def.controls || [],
            _discovered: true,
            category:  def.category,   // v593 — lets HA panels (etc.) group into their own menu section
            // v462 — carry through the metadata flags the demo manager reads.
            isolation: def.isolation, minimap: def.minimap, autoplay: def.autoplay,
            terrain: def.terrain, kaijuSim: def.kaijuSim, view: def.view,
            displayOrder: def.displayOrder,   // v717 — preserved for the post-load sort
            start: () => { try { def.start?.(_engineContext); } catch (e) { console.error("[demos_code:" + id + "] start:", e); } },
            stop:  () => { try { def.stop?.(_engineContext);  } catch (e) { console.error("[demos_code:" + id + "] stop:",  e); } },
            tick:  (dt) => { try { def.tick?.(_engineContext, dt); } catch (e) { console.error("[demos_code:" + id + "] tick:", e); } },
        };
        DEMO_MODES.push(wrapped);
        console.log("[demos_code] loaded " + file + " as '" + id + "'");
        return id;
    } catch (e) { console.warn("[demos_code] failed to import " + file + ":", e); return null; }
}

async function _loadDiscoveredDemos({ forceReload = false } = {}) {
    // Strip out any previously-discovered entries
    for (let i = DEMO_MODES.length - 1; i >= 0; i--) {
        if (DEMO_MODES[i]._discovered) DEMO_MODES.splice(i, 1);
    }

    let listing;
    try {
        const r = await fetch("/demos_code/list", { cache: "no-cache" });
        if (!r.ok) throw new Error("HTTP " + r.status);
        listing = await r.json();
    } catch (e) {
        console.warn("[demos_code] couldn't fetch /demos_code/list — bridge running?", e);
        return 0;
    }

    if (!Array.isArray(listing) || listing.length === 0) {
        console.log("[demos_code] no .js demos found in demos_code/");
        return 0;
    }

    const cacheBuster = forceReload ? "?t=" + Date.now() : "";
    // v1452 — if a showcase.json allowlist is present (exported front-end builds),
    // only the listed demo ids appear in the menu. Absent in the dev tree → all demos.
    let showcaseDemos = null;
    try { const sr = await fetch("/showcase.json", { cache: "no-cache" }); if (sr.ok) { const sj = await sr.json(); if (sj && Array.isArray(sj.demos)) showcaseDemos = sj.demos; } } catch {}
    try { window._showcaseDemos = showcaseDemos; } catch {}   // also used to filter built-in demos out of the menu
    let loaded = 0;
    for (const entry of listing) { const id = await _loadOneDemoFile(entry.file, cacheBuster, showcaseDemos); if (id) loaded++; }
    try { _applyDemoOrder(); } catch (e) {}   // keep positioned demos first after discovery
    return loaded;
}
// v1608 — SLOW-HW grid-first. Previously ALL discovered demos were imported (sequential awaits) before the
// sandbox booted, so on a slow laptop the 2D grid took minutes to appear. Now: load only the boot-essential
// demo(s), boot into the sandbox so the grid draws right away, then load the remaining demos in the background
// AFTER the grid (yielding between imports so menus/buttons stay responsive). The demo menu is rebuilt
// on-demand from DEMO_MODES, so late-loaded demos show up the moment they're added.
async function _loadDemosFastThenBoot() {
    for (let i = DEMO_MODES.length - 1; i >= 0; i--) if (DEMO_MODES[i]._discovered) DEMO_MODES.splice(i, 1);
    let listing = [];
    try { const r = await fetch("/demos_code/list", { cache: "no-cache" }); if (r.ok) listing = await r.json(); }
    catch (e) { console.warn("[demos_code] couldn't fetch /demos_code/list — bridge running?", e); }
    if (!Array.isArray(listing)) listing = [];
    let showcaseDemos = null;
    try { const sr = await fetch("/showcase.json", { cache: "no-cache" }); if (sr.ok) { const sj = await sr.json(); if (sj && Array.isArray(sj.demos)) showcaseDemos = sj.demos; } } catch {}
    try { window._showcaseDemos = showcaseDemos; } catch {}

    // boot target — default blank_sandbox; autostart / ?go= override
    let want = "blank_sandbox";
    try { const a = localStorage.getItem("voxelengine.autostart"); if (a) want = a; } catch {}
    try { const go = new URLSearchParams(location.search).get("go"); if (go) want = go; } catch {}   // v1455 — landing-page deep-link

    // PHASE 1 — load only what's needed to boot: the target + the sandbox fallback. (demo id === filename for
    // every boot default; a custom-id autostart that isn't pre-loaded simply falls back to blank_sandbox.)
    const essential = new Set(["blank_sandbox.js", want + ".js"]);
    for (const e of listing) if (e && essential.has(e.file)) await _loadOneDemoFile(e.file, "", showcaseDemos);
    try { DEMO_MODES.sort((a, b) => (a.displayOrder ?? 1000) - (b.displayOrder ?? 1000)); } catch {}

    try {
        if (!DEMO_MODES.some((m) => m.id === want)) want = "blank_sandbox";
        if (DEMO_MODES.some((m) => m.id === want)) {
            setTimeout(() => { try { window._engineBooting = false; demoManager.setById(want); } catch (e) { console.warn("[boot] autostart", e.message); } }, 0);
            console.log("[boot] starting in '" + want + "' (fast path — remaining demos load after the grid draws)");
        } else {
            window._engineBooting = false;   // nothing to hand off to; drop the splash
        }
    } catch (e) { console.warn("[boot] default-demo selection failed:", e?.message); }

    // PHASE 2 — once the grid is on screen, load the rest in the background, yielding between imports so the
    // engine stays responsive on slow hardware. 12s fallback (inside onSwekGridReady) covers a missed event.
    const _loadRest = async () => {
        let n = 0;
        for (const e of listing) {
            if (!e || !e.file || essential.has(e.file)) continue;
            const id = await _loadOneDemoFile(e.file, "", showcaseDemos);
            if (id) n++;
            await new Promise((r) => setTimeout(r, 0));   // yield each import
        }
        try { _applyDemoOrder(); } catch {}
        try { DEMO_MODES.sort((a, b) => (a.displayOrder ?? 1000) - (b.displayOrder ?? 1000)); } catch {}
        const total = DEMO_MODES.filter((m) => m._discovered).length;
        console.log("[demos_code] " + n + " more demo(s) loaded after grid (" + total + " discovered total)");
        window._demosLoaded = true;   // the menu is whole: tools/ship/pageOpen.mjs waits for it before it picks every demo
    };
    if (window.onSwekGridReady) window.onSwekGridReady(_loadRest); else setTimeout(_loadRest, 1500);
}
window._demosLoaded = false;
_loadDemosFastThenBoot();

// Where the camera starts in a demo that does not place it: above the middle of the world and looking at it, which is
// where those demos put their things. A demo's own `view` changes any part of it, and `view.ground` asks for a height
// above the ground instead of a fixed one. Before this the camera stayed where the last demo, or the random spot of the
// start, had left it, and a demo could open with everything out of sight.
const _DEMO_VIEW = { x: 0, y: 60, z: 80, yaw: 0, pitch: -0.32 };

const demoManager = {
    // The demo that is running, itself and not its place in DEMO_MODES: that list is sorted again, and grows, while the
    // demos load, and a place in it then named another demo. Its tick ran behind the title of the one that was picked.
    current: DEMO_MODES[0],
    /** What the menu holds now; the demos of demos_code/ come in after the start. */
    list: () => DEMO_MODES.map((m) => ({ id: m.id, label: m.label, external: !!m.external, random: !!m.handsOver })),
    cycle() {
        const prev = this.current;
        prev.stop();
        let i = DEMO_MODES.indexOf(prev);
        do { i = (i + 1) % DEMO_MODES.length; } while (DEMO_MODES[i].external);   // v544 — skip external (new-tab) demos
        const next = this.current = DEMO_MODES[i];
        // v337 — apply demo isolation BEFORE start(). Most demos default
        // to "quiet" (kaiju AI + civ sim + spawn checks paused); a small
        // set declare isolation:"active" to keep background activity
        // (kaiju, ogre, voice_lab). Any future "exclusive" demo would
        // also gate worker-pool / mesh PP / streamer.
        this._applyIsolation(next);
        // Round 43g - clear terrain AND renderer mesh cache so the
        // visual actually updates. Without renderer.meshes.clear() the
        // old terrain meshes stay on screen even though chunks were
        // wiped. Also clear persistence so a future reload doesn't
        // restore the prior demo's edits.
        if (world?.regenerate) {
            world.regenerate();
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
        }
        // Round 43h - hard reset live entities so demos don't carry over
        // alarms / kaiju / civs from the previous demo
        _hardResetEntities();
        // Round 43h - hide narrative box unless this demo emits narrative
        _applyNarrativeVisibility(next.id);
        // v598 — gate the contextual rail for the cycled-to demo
        try { applyDemoMenus(next); } catch (e) { console.warn("[demoMenus]", e?.message); }
        this._placeCamera(next);
        next.start();
        this._updateButton();
        console.log(`[DEMO] switched ${prev.id} -> ${next.id} (isolation=${window._demoIsolation})`);
        // Round 42 — voice announcement of demo switch
        window.audioManager?.announce?.(`Switching to ${next.label.replace(/_/g, " ")}`);
    },
    setById(id) {
        const idx = DEMO_MODES.findIndex(m => m.id === id);
        if (idx < 0) { console.log(`[DEMO] unknown id: ${id}`); return; }
        // v544 — external (standalone HTML) demos open in a new browser tab and
        // leave the running engine untouched; they aren't in-engine demos.
        const chosen = DEMO_MODES[idx];
        if (chosen.external) {
            try { window.open(chosen.url, "_blank"); } catch {}
            console.log(`[DEMO] external demo "${chosen.id}" → ${chosen.url} (new tab)`);
            return;
        }
        // v622 — lazy asset load. If the lean-boot deferred the 71-asset load,
        // switching to a demo that's NOT in the lean set triggers it now.
        // Async; the demo starts immediately and assets stream in as available
        // (renderers fall back to mesh_0 in the meantime, same as a cold cache).
        try {
            if (!LEAN_BOOT_DEMOS.has(id) && typeof window.loadAllAssets === "function") {
                window.loadAllAssets();   // fire-and-forget; no-op if already loaded
            }
        } catch (e) { /* ignore */ }
        // Round 90 — was: `if (idx === this.modeIdx) return;` which made
        // re-selecting the current demo a no-op. Users selecting the same
        // demo are actually requesting a RESTART (clear the world, redo
        // start). Now we always reset + restart; if the user just wants
        // to leave the demo running, they don't click it again.
        const prev = this.current;
        prev.stop();
        const next = this.current = chosen;
        // v337 — apply isolation
        this._applyIsolation(next);
        // v598 — show only the menus this demo uses (Civs/Kaiju/Assets/
        // Narrative/Gallery/Planets); blank/sandbox/sims show none.
        try { applyDemoMenus(next); } catch (e) { console.warn("[demoMenus]", e?.message); }
        // Round 43g - clear terrain + renderer cache + persistence
        if (world?.regenerate) {
            world.regenerate();
            renderer.meshes.clear();
            try { persistence.clear(); } catch {}
        }
        // Round 43h - hard reset live entities + narrative visibility
        _hardResetEntities();
        _applyNarrativeVisibility(next.id);
        this._placeCamera(next);
        next.start();
        this._updateButton();
        console.log(`[DEMO] set to ${next.id} (isolation=${window._demoIsolation})`);
        window.audioManager?.announce?.(`${next.label.replace(/_/g, " ")} engaged`);
    },
    /** Put the camera where this demo starts (see _DEMO_VIEW). All five numbers are written, so a camera that a demo
     *  left at no number at all is found again too. The empty stage is the one that keeps the view it is given: the
     *  page opens with it, and ?cam= and resumeCamera ask for a view of their own there. */
    _placeCamera(demo) {
        if (demo.id === "blank_sandbox" && [camera.position.x, camera.position.y, camera.position.z, camera.yaw, camera.pitch].every(Number.isFinite)) return;
        const v = { ..._DEMO_VIEW, ...demo.view };
        camera.position.x = v.x; camera.position.z = v.z;
        camera.position.y = v.ground === undefined ? v.y : world.groundAt(v.x, v.z) + v.ground;
        camera.yaw = v.yaw; camera.pitch = v.pitch;
    },
    /** v337 — set the global isolation flag from a demo's declaration.
     *  Default is "quiet" — most demos want a still background. Demos
     *  that need a live world declare isolation:"active". The main loop
     *  reads window._demoIsolation to decide whether to call the kaiju
     *  AI, civ sim, and spawn checks. */
    _applyIsolation(demo) {
        this._paused = false; this._stopped = false;   // v515 — a fresh demo always starts running
        // v452 — demos run in a CLEARED world by default: terrain is hidden
        // unless the demo opts in with `terrain: true`. Only the handful of
        // demos that actually play on the voxel landscape (kaiju, ogre, lander,
        // cruise, fps, voice lab) keep it; everything else gets a clean room.
        const keepTerrain = (demo?.terrain === true);
        // v550 — published so the world.onRegenerate subscribers (TreeSpawner,
        // biome decor) know whether to RE-SPAWN decoration. Without this they
        // repopulated trees/props on every demo switch, so abstract demos
        // (boids, life, …) inherited a forest from the prior terrain demo.
        window._demoWantsTerrain = keepTerrain;
        let profile;
        if (keepTerrain)                          profile = demo?.isolation || "active";
        else if (demo?.isolation === "exclusive") profile = "exclusive";   // curated show-set
        else                                      profile = "clean";       // hide terrain, show all spawns
        window._demoIsolation = profile;
        // v969 — the bare grid floor belongs ONLY to the blank world. Any other
        // demo must drop the grid hook so it doesn't leak under the new scene
        // (was showing through Lunar Lander etc.). Clears the saved isolation
        // too so a later gridWorld.off() can't restore a stale value.
        if (demo?.id !== "blank_sandbox" && _gridRenderHook) { _gridRenderHook = null; _gridPrevIsolation = null; }
        // v444 — only the KAIJU + TERRAIN demo (kaijuSim:true) runs the kaiju
        // city sim; every other demo (and the clean default) leaves it off.
        window._kaijuSimEnabled = (demo?.kaijuSim === true);
        if (profile === "exclusive" || profile === "clean") {
            try { chunkStreamer.setEnabled(false); } catch {}
            try { if (!window._meshCleanupForced) meshPP.setEnabled(false); } catch {}
        } else {
            try { chunkStreamer.setEnabled(true); } catch {}
        }
        // v464 — if we're moving to a demo that ISN'T an exclusive stage, make
        // sure any leftover stage floor (from the blank sandbox / a rig test)
        // is torn down, so it can't float over the new world as a flat plane.
        if (profile !== "exclusive") { try { if (window._stage?.active?.()) window._stage.leave(); } catch {} }
        // v460 — the minimap is shown ONLY by demos that declare `minimap:true`
        // (kaiju radar, WAD level map, etc.); clean rooms hide it so there's
        // no stray HUD in an empty stage.
        try { wadMap.setVisible(demo?.minimap === true); } catch {}
    },
    _paused: false,
    _stopped: false,
    tick(dt) { if (this._paused || this._stopped) return; this.current.tick?.(dt); },
    // v515 — real transport, works for ANY demo. Pause/Stop freeze the demo's
    // per-frame tick() AND the kaiju city sim (the kaiju demo runs in the main
    // loop, gated by _kaijuSimEnabled, not via tick). Play resumes from pause or
    // restarts a stopped demo. Flags are cleared on every demo switch.
    pause() {
        if (this._stopped) return;
        this._paused = true;
        window._demoStopped = false;
        try { window.kaijuSim?.stop?.(); } catch {}
    },
    resume() {
        if (this._stopped) { this._stopped = false; try { this.current?.start?.(); } catch (e) { console.warn("[demo] restart failed:", e?.message); } }
        this._paused = false;
        window._demoStopped = false;
        if (this.current?.kaijuSim === true) { try { window.kaijuSim?.start?.(); } catch {} }
    },
    stopDemo() {
        this._paused = false;
        this._stopped = true;
        window._demoStopped = true;
        try { window.kaijuSim?.stop?.(); } catch {}
        try { this.current?.stop?.(); } catch (e) { console.warn("[demo] stop failed:", e?.message); }
    },
    _updateButton() {
        const btn = document.getElementById("demo-mode-button");
        if (!btn) return;
        // v463 — during boot the button is a splash, not a demo label.
        const lbl = window._engineBooting ? "PLEASE WAIT — ENGINE STARTING" : ("DEMO: " + this.current.label);
        btn.querySelector(".mode-label").textContent = lbl;
        btn.querySelector(".mode-hint").textContent = window._engineBooting ? "loading the blank sandbox…" : this.current.hint;
        // keep the transport in sync with the base-room rule (hidden for boot
        // splash + blank sandbox).
        const tp = document.getElementById("demo-transport");
        if (tp) tp.style.display = (window._engineBooting || this.current?.id === "blank_sandbox") ? "none" : "";
    },
    // v444 — close the active demo/stage and return to the quiet world:
    // un-hide the voxel terrain, drop any clean-stage show-set, and leave
    // the kaiju sim OFF (clean). Used by the floating ✕ CLOSE DEMO chip.
    close() {
        // v462 — closing any demo returns to the BLANK SANDBOX (the quiet
        // default room), not the live kaiju world. Falls back to the old
        // "quiet world" restore if the sandbox demo hasn't loaded yet.
        const hasSandbox = DEMO_MODES.some((m) => m.id === "blank_sandbox");
        if (hasSandbox && this.current?.id !== "blank_sandbox") {
            window._demoStopped = false;
            this.setById("blank_sandbox");
            console.log("[DEMO] closed — back to blank sandbox");
            return;
        }
        try { this.current?.stop?.(); } catch {}
        try { window.rig?.stop?.(); } catch {}
        try { window._stage?.leave?.(); } catch {}
        window._demoIsolation = "active";
        window._isolationShowIds = null;
        window._kaijuSimEnabled = false;
        try { chunkStreamer.setEnabled(true); } catch {}
        this._updateButton();
        console.log("[DEMO] closed — quiet world restored (kaiju sim off)");
    },
    // Round 43c — dropdown menu of all demos. Click button → toggle.
    toggleMenu() {
        const existing = document.getElementById("demo-mode-menu");
        if (existing) { existing.remove(); return; }
        const btn = document.getElementById("demo-mode-button");
        if (!btn) return;
        const rect = btn.getBoundingClientRect();
        const menu = document.createElement("div");
        menu.id = "demo-mode-menu";
        Object.assign(menu.style, {
            position: "fixed",
            top:  (rect.bottom + 6) + "px",
            left: rect.left + "px",
            minWidth: rect.width + "px",
            // Round 156 — cap height to viewport so the list scrolls when
            // it overflows. Without this, demos past ~16 entries fall off
            // the bottom of the screen and can't be selected.
            maxHeight: "min(72vh, 720px)",
            overflowY: "auto",
            background: "#000",
            border: "2px solid #f90",
            borderRadius: "10px",
            padding: "6px",
            zIndex: "9500",
            boxShadow: "0 8px 30px rgba(0,0,0,0.6)",
            fontFamily: "Antonio, 'Helvetica Neue', sans-serif",
            display: "flex",
            flexDirection: "column",
            gap: "3px",
        });
        // Round 86 — refresh row at top. Re-scans demos_code/ and
        // re-imports with cache-busters. Indicates how many code demos
        // are currently active.
        const refreshRow = document.createElement("div");
        const discoveredCount = DEMO_MODES.filter(m => m._discovered).length;
        Object.assign(refreshRow.style, {
            padding: "4px 12px",
            color: "#888",
            fontSize: "10px",
            cursor: "pointer",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid rgba(255,153,0,0.2)",
            marginBottom: "2px",
            letterSpacing: "0.05em",
            textTransform: "uppercase",
        });
        refreshRow.innerHTML = `<span>demos_code/  ·  ${discoveredCount} discovered</span><span style="color:#f90;">↻ refresh</span>`;
        refreshRow.addEventListener("mouseenter", () => { refreshRow.style.background = "rgba(255,153,0,0.10)"; });
        refreshRow.addEventListener("mouseleave", () => { refreshRow.style.background = "transparent"; });
        refreshRow.addEventListener("click", async (e) => {
            e.stopPropagation();
            refreshRow.innerHTML = `<span>refreshing…</span><span></span>`;
            const n = await _loadDiscoveredDemos({ forceReload: true });
            menu.remove();
            console.log("[demos_code] refresh: " + n + " discovered");
            // Re-open to show updated list
            setTimeout(() => this.toggleMenu(), 50);
        });
        menu.appendChild(refreshRow);

        // Round 156 — split into two grouped sections so it's clear which
        // demos ship with the engine vs which were discovered from
        // demos_code/. The discovered list is much longer (24+) and used
        // to scroll off-screen.
        const buildHeader = (text, color) => {
            const h = document.createElement("div");
            h.textContent = text;
            Object.assign(h.style, {
                padding: "4px 12px",
                color, fontSize: "10px",
                fontWeight: "700",
                letterSpacing: "0.10em",
                textTransform: "uppercase",
                marginTop: "4px",
                borderBottom: "1px solid rgba(255,255,255,0.10)",
                opacity: "0.85",
                position: "sticky",
                top: "0",
                background: "#000",
                zIndex: "1",
            });
            return h;
        };
        const buildItem = (m) => {
            const item = document.createElement("div");
            const active = m.id === this.current.id;
            Object.assign(item.style, {
                padding: "6px 12px",
                color: active ? "#000" : "#fc9",
                background: active ? "#f90" : "transparent",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "16px",
                whiteSpace: "nowrap",
            });
            const lbl = document.createElement("span");
            lbl.textContent = (m._discovered ? "⊕ " : "") + m.label;
            const hint = document.createElement("span");
            hint.textContent = m.hint;
            Object.assign(hint.style, {
                fontSize: "10px",
                opacity: "0.7",
                textTransform: "none",
                letterSpacing: "0.02em",
                fontWeight: "400",
            });
            item.appendChild(lbl);
            item.appendChild(hint);
            // v1213 — per-demo GitHub writeup: opens the repo's README rendered as on
            // GitHub in its own window. Uses the demo's own repo if set (m.repo),
            // otherwise the engine/default repo from the GitHub Manager config.
            const wbtn = document.createElement("span");
            wbtn.textContent = "\uD83D\uDCD6";
            wbtn.title = "View this demo\u2019s GitHub writeup";
            Object.assign(wbtn.style, { fontSize: "13px", opacity: "0.75", cursor: "pointer", padding: "0 2px", flex: "0 0 auto" });
            wbtn.addEventListener("mouseenter", () => { wbtn.style.opacity = "1"; });
            wbtn.addEventListener("mouseleave", () => { wbtn.style.opacity = "0.75"; });
            wbtn.addEventListener("click", (e) => {
                e.preventDefault(); e.stopPropagation();
                try { window.open("/writeup.html?repo=" + encodeURIComponent(m.repo || ""), "_blank", "width=900,height=920,menubar=no,toolbar=no"); } catch (err) {}
            });
            wbtn.addEventListener("pointerdown", (e) => e.stopPropagation());
            item.appendChild(wbtn);
            if (!active) {
                item.addEventListener("mouseenter", () => { item.style.background = "rgba(255,153,0,0.18)"; });
                item.addEventListener("mouseleave", () => { item.style.background = "transparent"; });
            }
            item.addEventListener("click", () => {
                menu.remove();
                this.setById(m.id);
            });
            return item;
        };

        const isHA       = (m) => m.category === "Home Assistant";
        const _scOK      = (m) => !window._showcaseDemos || window._showcaseDemos.includes(m.id);   // showcase build: hide non-curated demos (incl. built-ins like dungeonwalk/real_terrain — reachable via landing buttons)
        const ordered    = DEMO_MODES.filter(m => !m._discovered && !isHA(m) && m.setPos != null && _scOK(m)).sort((a, b) => a.setPos - b.setPos);
        const builtIn    = DEMO_MODES.filter(m => !m._discovered && !isHA(m) && m.setPos == null && _scOK(m));
        const ha         = DEMO_MODES.filter(m =>  isHA(m) && _scOK(m));
        const discovered = DEMO_MODES.filter(m =>  m._discovered && !isHA(m) && _scOK(m));

        if (ordered.length > 0) {
            menu.appendChild(buildHeader(`Tour order · ${ordered.length}`, "#ffd27a"));
            for (const m of ordered) menu.appendChild(buildItem(m));
        }
        if (builtIn.length > 0) {
            menu.appendChild(buildHeader(`Built-in · ${builtIn.length}`, "#9fd"));
            for (const m of builtIn) menu.appendChild(buildItem(m));
        }
        if (ha.length > 0) {
            menu.appendChild(buildHeader(`Home Assistant · ${ha.length}`, "#6cf"));
            for (const m of ha) menu.appendChild(buildItem(m));
        }
        if (discovered.length > 0) {
            menu.appendChild(buildHeader(`Add-on  · ${discovered.length}  (demos_code/)`, "#fc0"));
            for (const m of discovered) menu.appendChild(buildItem(m));
        }
        // v980 — Tools & Panels: the standalone pages (trader, composer, UI-TARS,
        // PetFBI, asset library, viewers) had no entry point in the menu. Open
        // each in its own window. Keeps them discoverable instead of console-only.
        const TOOL_PAGES = [
            { label: "Phone Panel — phone.html", hint: "the phone UI, big", url: "/phone.html?engine=0", w: 640, h: 980 },
            { label: "Trading Applications", hint: "trade demos + tools", url: "/trading.html", w: 900, h: 820 },
            { label: "LibreChat", hint: "multi-model chat UI", url: "/librechat.html", w: 900, h: 820 },
            { label: "Open Generative AI", hint: "image/video studio", url: "/opengen.html", w: 900, h: 820 },
            { label: "HyperFrames", hint: "HTML→video (CLI)", url: "https://hyperframes.heygen.com", w: 1100, h: 860 },
            { label: "Facebook Composer", hint: "assisted post", url: "/composer.html", w: 680, h: 820 },
            { label: "UI-TARS Driver", hint: "GUI agent", url: "/uitars.html", w: 820, h: 900 },
            { label: "PetFBI Board", hint: "admin board", url: "/petfbi.html", w: 900, h: 820 },
            { label: "PetFBI Setup", hint: "workbook / pages / admins / templates", url: "/petfbi-setup.html", w: 940, h: 900 },
            { label: "Asset Library", hint: "grid / tinder", url: "/asset-library.html", w: 1200, h: 860 },
            { label: "Camoufox", hint: "stealth browse", url: "/camoufox.html", w: 900, h: 760 },
            { label: "Hosting / Tunnel", hint: "share", url: "/hosting.html", w: 820, h: 760 },
            { label: "Pip-Boy (Fallout 4)", hint: "green CRT dash", url: "/fallout.html", w: 1000, h: 900 },
            { label: "Starfield", hint: "telemetry + console", url: "/starfield.html", w: 980, h: 900 },
            { label: "Solar / Battery", hint: "Enphase", url: "/solar.html", w: 1000, h: 860 },
            { label: "Agenda", hint: "calendar + tasks", url: "/agenda.html", w: 900, h: 860 },
        ];
        // v3577 -- PAGES TICKED "apps" IN THE PAGE INDEX JOIN THIS LIST. The page index writes
        // page-placements.json; this reads the resolved answer through the bridge.
        //
        // *** IT ADDS AND NEVER REMOVES, and the fetch is FIRE-AND-FORGET INTO A LATER REPAINT rather than
        // awaited. *** The menu must open at the same speed with the bridge down as with it up: making the
        // Applications panel wait on a network call would trade a feature nobody asked to block on for a hang
        // nobody can explain. What arrives late is appended late.
        const PLACED_APPS = (window._swekPlacedApps || []);
        for (const f of PLACED_APPS) {
            if (TOOL_PAGES.some((t) => t.url === "/" + f)) continue;   // already listed by hand: do not double it
            TOOL_PAGES.push({ label: f.replace(/\.html?$/, "").replace(/[-_]/g, " "),
                              hint: "from the Page Index", url: "/" + f, w: 1000, h: 860 });
        }
        menu.appendChild(buildHeader(`Tools & Panels · ${TOOL_PAGES.length}`, "#9cf"));
        for (const t of TOOL_PAGES) {
            const item = document.createElement("div");
            Object.assign(item.style, {
                padding: "6px 12px", color: "#bdf", background: "transparent", borderRadius: "6px",
                cursor: "pointer", fontSize: "13px", fontWeight: "700", textTransform: "uppercase",
                letterSpacing: "0.08em", display: "flex", justifyContent: "space-between",
                alignItems: "center", gap: "16px", whiteSpace: "nowrap",
            });
            const lbl = document.createElement("span"); lbl.textContent = "↗ " + t.label;
            const hint = document.createElement("span"); hint.textContent = t.hint;
            Object.assign(hint.style, { fontSize: "10px", opacity: "0.7", textTransform: "none", letterSpacing: "0.02em", fontWeight: "400" });
            item.appendChild(lbl); item.appendChild(hint);
            item.addEventListener("mouseenter", () => { item.style.background = "rgba(110,180,255,0.18)"; });
            item.addEventListener("mouseleave", () => { item.style.background = "transparent"; });
            item.addEventListener("click", () => { menu.remove(); try { window.open(t.url, "_blank", `width=${t.w},height=${t.h}`); } catch {} });
            menu.appendChild(item);
        }
        document.body.appendChild(menu);
        // Click-outside to close
        const closeOnOutside = (e) => {
            if (!menu.contains(e.target) && e.target !== btn && !btn.contains(e.target)) {
                menu.remove();
                document.removeEventListener("mousedown", closeOnOutside);
            }
        };
        setTimeout(() => document.addEventListener("mousedown", closeOnOutside), 0);
    },
    // Round 42 — toggleable help overlay showing current demo's controls.
    _helpOpen: false,
    toggleHelp() {
        const existing = document.getElementById("demo-help-overlay");
        if (existing) {
            existing.remove();
            this._helpOpen = false;
            return;
        }
        const m = this.current;
        const ov = document.createElement("div");
        ov.id = "demo-help-overlay";
        Object.assign(ov.style, {
            position: "fixed",
            top: "50%", left: "50%",
            transform: "translate(-50%, -50%)",
            padding: "24px 32px",
            background: "rgba(8, 16, 30, 0.94)",
            border: "1px solid rgba(120, 180, 255, 0.6)",
            color: "rgba(220, 240, 255, 0.95)",
            font: "13px ui-monospace, 'Courier New', monospace",
            borderRadius: "8px",
            zIndex: "40000",
            minWidth: "440px",
            maxWidth: "80vw",
            boxShadow: "0 6px 40px rgba(0,0,0,0.6)",
        });
        ov.innerHTML = `
            <div style="font-size:11px; opacity:0.6; letter-spacing:2px; margin-bottom:6px;">
                CONTROLS — ${m.label}
            </div>
            <div style="font-size:14px; font-weight:600; margin-bottom:14px; color:#cce6ff;">
                ${m.hint}
            </div>
            <ul style="margin:0; padding-left:18px; line-height:1.6;">
                ${m.controls.map(c => `<li>${c}</li>`).join("")}
            </ul>
            <div style="margin-top:14px; font-size:11px; opacity:0.6; border-top:1px solid rgba(120,180,255,0.25); padding-top:10px;">
                press <b>?</b> again or click to close · <b>\`</b> for debug console with /help
            </div>
        `;
        ov.addEventListener("click", () => ov.remove());
        document.body.appendChild(ov);
        this._helpOpen = true;
    },
};
window.demoManager = demoManager;   // v519 — used by remote control panel
// v1411 — universal per-demo remote controls. A DEMO_MODES entry may declare
// padControls [{id,label,icon}] (serialized to the phone) + padAction(id) (runs the
// action engine-side). The phone Demo panel renders the active demo's controls and
// sends demo:action; the gamepad face/d-pad buttons map to the same list (v1412).
demoManager.getPadControls = function () {
    try { const d = this.current; if (d && Array.isArray(d.padControls)) return d.padControls.map(c => ({ id: c.id, label: c.label, icon: c.icon || "" })); } catch {}
    return [];
};
demoManager.fireAction = function (id, args) {
    try { const d = this.current; if (d && typeof d.padAction === "function") { d.padAction(id, args || {}); return true; } } catch (e) { console.warn("[demo:action]", e && e.message); }
    return false;
};
window.demoAction = (id, args) => demoManager.fireAction(id, args || {});

// Definable demo order: demos with a numeric `setPos` sort to the front in
// ascending order; everything else keeps its original order behind them. Stable
// (Chrome's sort is stable), so unpositioned demos never reshuffle. The demo that is
// running is not affected: demoManager holds the demo, not its place in this list.
function _applyDemoOrder() {
    DEMO_MODES.sort((a, b) => (a.setPos == null ? 1e9 : a.setPos) - (b.setPos == null ? 1e9 : b.setPos));
}
kaiju1({ _applyDemoOrder, canvas, centipedeManager, chunkStreamer, demoManager, ecsWorld, entityMeshRenderer, KAIJU_ATTACKS, kaijuManager, ogreScenario, particles, Position, Render, router, Tag, world });

// Round 40 — FP cockpit overlay + eject sequence. Cockpit hides outside
// FP mode; EjectSequence triggers via X key (or button click), runs
// 3-2-1 countdown then detonates the mech with AoE damage to nearby
// kaiju (kings survive at half damage).
const mechCockpit = new MechCockpit();
const ejectSequence = new EjectSequence({
    camera, cockpit: mechCockpit, kaijuManager, particles,
    audioManager: audio, eventBus: civEvents,
    onComplete: () => {
        // After flight, hide cockpit completely — player is now in observer
        mechCockpit.hide();
    },
});
mechCockpit.setEjectHandler(() => ejectSequence.trigger());

// Round 41 — weapon arsenal. Number keys 1-5 to select; click or Q to
// fire. Big gun has 3 modes (B to cycle) + heat meter that explodes
// at max, locking the weapon for 8s.
const weaponSystem = new WeaponSystem({
    kaijuManager, playerEnergy, playerCombat: window._playerCombat,
    particles, audioManager: audio,
});
window._weaponSystem = weaponSystem;

// Round 46 — missile system. Owns guided missile + rocket flight,
// camera handoff for guided missiles, AoE detonation. WeaponSystem
// dispatches missile/rocket fires here.
const missileSystem = new MissileSystem({
    camera, kaijuManager, world, particles,
    audioManager: audio,
    playerCombat: window._playerCombat,
    playerEnergy,
});
weaponSystem.setMissileSystem(missileSystem);
window._missileSystem = missileSystem;

// Round 42 — energy shield (held key C). Drains energy, absorbs 80%
// of incoming kaiju damage. PlayerEnergy.applyDamage reads the global.
const energyShield = new EnergyShield({ playerEnergy });
window._energyShield = energyShield;

// Round 42 — bounty shop. Walk near allied civ, press G to open.
// Spend tokens on big-gun repair / energy refill / max upgrade.
const bountyShop = new BountyShop({
    playerCombat: window._playerCombat,
    playerEnergy,
    weaponSystem,
});

// Round 42 — screen-shake on damage. PlayerEnergy.applyDamage triggers
// the cockpit shake via its handler.
playerEnergy.setShakeHandler((dmg) => {
    // dmg is post-shield-absorption; intensity scales with raw hit
    const intensity = Math.min(1, dmg / 30);
    mechCockpit.shake(intensity);
});

// Show cockpit when entering FP, hide on observer
camera._onModeChange = (mode) => {
    if (mode === "fp" && !demoManager.current?.onFoot) mechCockpit.show();   // a demo with onFoot walks as a person, not in a mech
    else mechCockpit.hide();
};

const narrative = new NarrativeEngine();
const director  = new DocumentaryDirector();

// ----------------------------------------------------------------------
// TV WALL + PER-SCREEN AGENTS
// ----------------------------------------------------------------------
// Wall starts in 1×1 (off). Press T to cycle 1×1 → 2×2 → 3×2 → 1×1.
// Three screens get registered now so when the wall activates, each
// satellite cell already has a camera + a TVScreenAgent narrating from
// its POV. Cameras are placed near the seeded memory clusters.
// Assigning to the forward-declared TV vars from the resize() block.
tvWall = new TVWall({ canvas });

const screen1Id = tvWall.registerScreen({
    position: { x: 12, y: 38, z: 8 },
    yaw: 0, pitch: -0.5, fov: 60 * Math.PI / 180,
});
const screen2Id = tvWall.registerScreen({
    position: { x: -8, y: 38, z: 14 },
    yaw: 0.5, pitch: -0.5, fov: 60 * Math.PI / 180,
});
const screen3Id = tvWall.registerScreen({
    position: { x: 5, y: 38, z: -10 },
    yaw: -0.3, pitch: -0.5, fov: 60 * Math.PI / 180,
});

tvOverlay = new TVOverlay(document.body);
tvOverlay.resize(canvas.width, canvas.height,
                 Math.min(window.devicePixelRatio || 1, 2));

// Shared Ollama client — one probe/availability state across all agents.
// Auto-starts in "unknown" state; first agent observe() that triggers an
// async narrative call will probe and set available=true|false.
//
// Declared HERE (rather than after router.register below) because
// router.register references `ollama`, and `let`/`const` enforce a
// temporal dead zone — referencing before this line throws.
const ollama = new OllamaClient();   // Round 166 — drop hardcoded model. The constructor pulls voxelengine.ollamaModel from localStorage when present, so the user's auto-assigned pick persists across reloads.
window._ollama = ollama;        // Round 162 — exposed for the AI Chain demo

// v919 — local-LLM dialect toggle. Ollama (native /api/*) is the default;
// LlamaStash / LM Studio / raw llama-server speak OpenAI /v1/* on the same
// :11434. Flip without touching the URL; the choice persists across reloads.
//   llm.useLlamaStash()  ·  llm.useOllama()  ·  llm.status()
window.llm = {
    useLlamaStash: () => { ollama.useBackend("llamastash"); console.log("[LLM] dialect → openai (LlamaStash / OpenAI-compatible). Run `llamastash start <model>`."); return ollama.getDialect(); },
    useOllama:     () => { ollama.useBackend("ollama"); console.log("[LLM] dialect → ollama (native /api/*)."); return ollama.getDialect(); },
    // 2026-11-29 -- opensetlabs/openset-llm: OpenAI-compatible on http://127.0.0.1:8080, model "openset-llm" (ai/llmBackends.js)
    useOpensetLlm: () => { ollama.useBackend("openset-llm"); console.log("[LLM] backend → openset-llm (OpenAI-compatible, http://127.0.0.1:8080). Start it with ./serve."); return ollama.getBackend(); },
    // 2026-12-23 -- NVIDIA Dory 2.0 4B: OpenAI-compatible on http://127.0.0.1:8081, model "dory" (ai/llmBackends.js). think(true) lets it reason before it answers.
    useDory:       () => { ollama.useBackend("dory"); console.log("[LLM] backend → Dory (OpenAI-compatible, http://127.0.0.1:8081). Start it with Root Utils\\START_DORY.bat (WSL2) or tools/dory-serve.sh."); return ollama.getBackend(); },
    think:         (on = true) => ollama.setThink(on),
    // 2026-12-16 -- magnitudedev/magnitude: OpenAI-compatible on http://127.0.0.1:10100/inference/v1, any model it has downloaded (ai/llmBackends.js)
    useMagnitude:  () => { ollama.useBackend("magnitude"); console.log("[LLM] backend → Magnitude (OpenAI-compatible, http://127.0.0.1:10100/inference). Start the app or `magnitude serve`; pick a model with llm.status()."); return ollama.getBackend(); },
    setUrl:        (u) => ollama.setBaseUrl(u),
    status:        async () => ({ backend: ollama.getBackend(), dialect: ollama.getDialect(), baseUrl: ollama.baseUrl, reachable: await ollama.probe(), models: await ollama.listModels() }),
};
console.log("[LLM] local LLM dialect:", ollama.getDialect(), "— `llm.useLlamaStash()` to switch to an OpenAI-compatible server (LlamaStash).");

// Round 213 — Ollama-driven WAD level generation. Asks the LLM for a
// JSON room layout, parses it, paints voxels, spawns props as entities.
// First step of the WAD arc — future rounds will add bots that play
// through generated levels, FPS shooter loop, and pickup/exit logic.
const ollamaLevelGen = new OllamaLevelGenerator({ ollama, world, router, assetLoader });
agents({ assetLoader, camera, ComfyUIClient, ecsWorld, entityMeshRenderer, main, materialSets, ollama, OllamaDiffuserClient, ollamaLevelGen, parallaxPreview, persistence, Position, Render, rosterHud, rosterRunner, router, spectatorCast, Tag, waterRenderer });

// ----------------------------------------------------------------------
// EDITOR — mouse-driven voxel editing. Click to lock the camera, then
// left-click to remove voxels and right-click to place. Number keys 1–7
// switch material (palette overlay shows current selection).
// ----------------------------------------------------------------------
const editor = new EditorController(camera, world, router, highlight, {
    canvas, parent: document.body,
    debris: voxelDebris,
});

const screenAgents = new Map();

for (const s of tvWall.screens) {
    const agent = new TVScreenAgent({
        id: s.id,
        camera: s.camera,
        viewRadius: 35,
    });
    agent.narrative.useLLM(ollama);
    screenAgents.set(s.id, agent);
}

// CivilizationEventBus -> per-screen agents -> Director ingest
civEvents.subscribe((evt) => {
    // Per-screen narrative
    const screenStories = [];
    for (const agent of screenAgents.values()) {
        const story = agent.observe(evt);
        if (story) screenStories.push({ id: agent.id, story });
    }

    // Director eats per-screen output and composes the global script
    director.ingest(screenStories);
    director.compose();

    // Round 47 — surface significant events as toasts. Filter aggressively
    // so we don't spam the screen during demos.
    if (!toaster) return;
    if (evt?.type === "kaiju_spawn" && evt.kaiju) {
        toaster.warn(
            `Kaiju arrives`,
            `${evt.kaiju.name} (${evt.kaiju.kind}) — targeting ${evt.kaiju.targetCivId != null ? "civ #" + evt.kaiju.targetCivId : "the area"}`,
            3500,
        );
    } else if (evt?.type === "kaiju_king_promotion" && evt.kaiju) {
        toaster.error(
            `KING RISING`,
            `${evt.kaiju.name} has become a ${evt.kaiju.kind} king`,
            6000,
        );
        // Tama reacts with alarm
        if (tamagotchi) tamagotchi._handleMessage({ action: "alert" });
    } else if (evt?.type === "birth" && (evt.civ?.score ?? 0) > 0.7) {
        toaster.success(
            `Civilization rises`,
            `${evt.civ.name ?? "Unknown"} — ${evt.civ.style ?? ""}`,
            3000,
        );
    } else if (evt?.type === "collapse" && evt.civ) {
        toaster.warn(
            `Collapse`,
            `${evt.civ.name ?? "A civilization"} fades`,
            2500,
        );
    } else if (evt?.type === "kaiju_death" && evt.kaiju) {
        // Only toast if the player allied OR if the kaiju was a king
        const wasKing = evt.kaiju.becameKing;
        if (wasKing) {
            toaster.success(`King falls`, `${evt.kaiju.name} has been slain`, 4000);
            if (tamagotchi) tamagotchi._handleMessage({ action: "happy" });
        }
    }
});

// v508 — KAIJU DEATH GORE. On death the body bursts into blood + bone that
// flings outward, arcs under gravity, and fades over ~2s. KaijuManager despawns
// the mesh entity just BEFORE emitting kaiju_death, so the burst originates at
// the body's last position (reads as the body bursting apart). On by default;
// window.kaijuGore(false) to disable, or SETTINGS → Gameplay.
let _kaijuGoreOn = true;
kaiju2({ aiManager, camera, civEvents, civLoop, civManager, director, ecsWorld, gpuMemory, main, memoryField, narrative, optimizer, router, signalBus, world });

// ----------------------------------------------------------------------
// CAMERA PANEL + DEMO MENU
// ----------------------------------------------------------------------
// Both UI panels live as fixed-position divs on top of the canvas.
// CameraPanel manages TV-wall layout + per-screen camera snapping;
// DemoMenu reads /demos/list from the relay server and applies the
// chosen demo's spec (camera pose, optional voxel writes, optional
// entity spawns) via the command router so persistence + WSBridge
// fire normally.
const cameraPanel = new CameraPanel({
    parent: document.body,
    camera,
    tvWall,
});

// v445 — auto-camera kill switch. The engine's narrative/demo sequences
// (the "Birth:"/"Combat:" cinematics) move the camera on their own; some
// players want to keep manual control. autoCam.stop() halts any in-flight
// move and prevents future ones; autoCam.start() re-enables.
window._autoCamEnabled = true;
window.autoCam = {
    stop()  { window._autoCamEnabled = false; try { _cancelSequence(); } catch {} console.log("[autoCam] auto-camera OFF — sequences no longer move the camera"); return false; },
    start() { window._autoCamEnabled = true; console.log("[autoCam] auto-camera ON"); return true; },
    toggle(){ return window._autoCamEnabled ? this.stop() : this.start(); },
    status(){ console.log(`[autoCam] ${window._autoCamEnabled ? "ON" : "OFF"}`); return window._autoCamEnabled; },
};
console.log("[AUTO-CAM] 'autoCam.stop()' to stop the camera auto-moving to views · 'autoCam.start()' to allow it");

function applyDemo(spec) {
    if (!spec) return;
    // Cancel any in-flight sequence — the new demo takes over.
    _cancelSequence();

    // v445 — auto-camera kill switch. When disabled (autoCam.stop()),
    // narrative/demo sequences still apply their world changes but never
    // move the camera, so the view stays exactly where the player left it.
    const camOK = (window._autoCamEnabled !== false);

    // SEQUENCE — multi-step cinematic. Tweens camera through each step.
    if (camOK && Array.isArray(spec.sequence) && spec.sequence.length > 0) {
        console.log(`[demo] starting sequence "${spec.name ?? "?"}" (${spec.sequence.length} steps)`);
        _runSequenceStep(spec.sequence, 0, _captureCameraState());
    } else if (camOK && spec.camera) {
        _applyCameraSpec(spec.camera);
    }

    if (Array.isArray(spec.voxels)) {
        for (const v of spec.voxels) {
            router.exec({ type: "voxel:set",
                x: +v.x, y: +v.y, z: +v.z, v: +v.v });
        }
    }
    // High-level structures (box / column / ring / disk / line) — expanded
    // into voxel writes via structureBuilder, then dispatched through the
    // router same as raw voxels. Hard-capped at 2000 voxels per build to
    // prevent a runaway generation from dumping the world.
    if (Array.isArray(spec.structures)) {
        const expanded = expandStructures(spec.structures);
        for (const v of expanded) {
            router.exec({ type: "voxel:set",
                x: v.x, y: v.y, z: v.z, v: v.v });
        }
        console.log(`[demo] expanded ${spec.structures.length} structures into ${expanded.length} voxels`);
    }
    if (Array.isArray(spec.entities)) {
        for (const e of spec.entities) {
            router.exec({ type: "entity:spawnMesh",
                assetId: e.assetId, x: +e.x, y: +e.y, z: +e.z,
                scale: e.scale ?? 1, kind: e.kind ?? "prop" });
        }
    }
    // Round 57 - declarative centipede spawn. Accepts either a single
    // object { count, x, z } or an array of them for multi-spawn demos.
    if (spec.centipede) {
        const specs = Array.isArray(spec.centipede) ? spec.centipede : [spec.centipede];
        for (const c of specs) {
            if (window.centipede?.spawn) {
                window.centipede.spawn(
                    +(c.count ?? 8),
                    +(c.x ?? 0),
                    +(c.z ?? 0),
                );
            }
        }
    }
    console.log(`[demo] applied "${spec.name ?? "?"}"` +
        (spec.voxels ? ` voxels=${spec.voxels.length}` : "") +
        (spec.entities ? ` entities=${spec.entities.length}` : ""));
}

// ---- Sequence player (smooth camera tween between keyframes) -------
let _seqRAF = null;          // active requestAnimationFrame handle

function _captureCameraState() {
    return {
        x: camera.position.x, y: camera.position.y, z: camera.position.z,
        yaw: camera.yaw, pitch: camera.pitch,
    };
}

function _applyCameraSpec(c) {
    if (!c) return;
    // Round 379 — when an absolute (x,y,z) is provided, route through
    // findSafePosition so the keyframe can't land us inside a wall
    // column. The existing _clampCameraToGround below handles the
    // below-surface case; safety adds the inside-solid case.
    let safeX = c.x, safeY = c.y, safeZ = c.z;
    if (c.x != null && c.y != null && c.z != null && typeof window !== "undefined" && window._findSafePosition) {
        const safe = window._findSafePosition(+c.x, +c.y, +c.z, {
            warnOnAdjust: false,
            // Sequences often script low-altitude flyovers; keep
            // search radius modest so we don't snap far from intent.
            maxLift: 8, maxRadius: 3,
        });
        if (safe.success) {
            safeX = safe.x; safeY = safe.y; safeZ = safe.z;
        }
    }
    if (safeX != null) camera.position.x = +safeX;
    if (safeY != null) camera.position.y = +safeY;
    if (safeZ != null) camera.position.z = +safeZ;
    if (c.yaw   != null) camera.yaw   = +c.yaw;
    if (c.pitch != null) camera.pitch = +c.pitch;
    // Round 266 — surface clamp. Demo sequences are scripted with
    // fixed world coords that don't always anticipate the terrain
    // height at the target (x, z) — particularly after biome ops or
    // procedural terrain generation. Without this the camera can dive
    // into a hill mid-sequence. minBuffer here is gentle (2u) so an
    // intentionally low-overhead step (e.g. "skim across rooftops")
    // still looks how the author intended when the terrain is flat.
    if (typeof window !== "undefined" && window._clampCameraToGround) {
        // v443 — ease:false so scripted auto-camera moves SNAP to the
        // (smooth) floor instead of easing. The tween already supplies the
        // smooth motion; easing here lagged behind the fast move and made
        // the camera "walk" up the terrain in visible steps. Manual WASD
        // still routes through the eased path and stays smooth.
        window._clampCameraToGround(camera, { minBuffer: 2, maxLift: 24, ease: false });
    }
}

function _cancelSequence() {
    if (_seqRAF != null) {
        cancelAnimationFrame(_seqRAF);
        _seqRAF = null;
    }
}

function _runSequenceStep(steps, idx, fromState) {
    if (idx >= steps.length) { _seqRAF = null; return; }
    const step = steps[idx];
    const dur  = ((step.duration ?? step.wait ?? 3) * 1000);
    const c    = step.camera || {};
    const to   = {
        x: c.x ?? fromState.x,
        y: c.y ?? fromState.y,
        z: c.z ?? fromState.z,
        yaw: c.yaw ?? fromState.yaw,
        pitch: c.pitch ?? fromState.pitch,
    };
    // v383 — per-step safety bounds. Defaults loosened from the v379
    // (maxLift:4, maxRadius:2) to (maxLift:8, maxRadius:3) so a fast
    // scripted move that skims close to a wall doesn't get yanked
    // sideways on every interpolated frame. A step can opt OUT
    // entirely with `safety: false`, or override the bounds with
    // `safety: { maxLift, maxRadius }`. The wall-clearance walk only
    // engages when the interpolated position is genuinely solid;
    // looser bounds = give it room to find the right answer cleanly,
    // not "do less work".
    let safetyOpts = step.safety;
    if (safetyOpts !== false) {
        safetyOpts = Object.assign({ warnOnAdjust: false, maxLift: 8, maxRadius: 3 },
                                     (safetyOpts && typeof safetyOpts === "object") ? safetyOpts : {});
    }
    const start = performance.now();
    const tick = () => {
        const t = performance.now();
        const a = Math.min(1, (t - start) / dur);
        // ease-in-out cubic — feels filmic, not robotic
        const e = a < 0.5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2;
        camera.position.x = fromState.x + (to.x - fromState.x) * e;
        camera.position.y = fromState.y + (to.y - fromState.y) * e;
        camera.position.z = fromState.z + (to.z - fromState.z) * e;
        camera.yaw        = fromState.yaw   + (to.yaw   - fromState.yaw)   * e;
        camera.pitch      = fromState.pitch + (to.pitch - fromState.pitch) * e;
        if (safetyOpts && typeof window !== "undefined" && window._safeMoveCamera) {
            window._safeMoveCamera(camera,
                camera.position.x, camera.position.y, camera.position.z,
                safetyOpts);
        }
        if (a < 1) {
            _seqRAF = requestAnimationFrame(tick);
        } else {
            _seqRAF = null;
            _runSequenceStep(steps, idx + 1, to);
        }
    };
    _seqRAF = requestAnimationFrame(tick);
}

// ---- Demo generator + save -----------------------------------------
const demoGenerator = new DemoGenerator({ model: "llama3.2" });

// Save a procedural model spec to the models/ folder via the server's
// /models/save endpoint. Mirrors saveDemo but writes to a different
// directory tree.
async function saveModel(dir, filename, spec) {
    try {
        const res = await fetch("/models/save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ dir, filename, content: spec }),
        });
        if (!res.ok) {
            const txt = await res.text();
            console.warn(`[model] save failed: HTTP ${res.status} — ${txt}`);
            return false;
        }
        return true;
    } catch (e) {
        console.warn(`[model] save threw: ${e.message}`);
        return false;
    }
}

// First-run population — once per browser, if Ollama is reachable,
// generate a starter set of procedural creature models. Each creature
// materializes in the world as voxels at a deterministic showcase
// position; the camera flies to it and a narrative caption announces
// its arrival. Voxels persist via WSBridge so subsequent reloads keep
// the gallery.
const FIRST_RUN_FLAG = "voxelengine.firstRunPopulated.v1";
const STARTER_CREATURES = [
    { name: "herald",   desc: "a tall slender messenger creature with raised antennae" },
    { name: "sentinel", desc: "a squat armored guardian with thick legs" },
    { name: "wanderer", desc: "a four-legged roaming beast with a long tail" },
    { name: "archive",  desc: "a sessile crystalline entity emitting memory" },
    { name: "echo",     desc: "a small flying wisp creature, mostly head" },
    { name: "totem",    desc: "a stacked ancestral pillar creature" },
    { name: "whisper",  desc: "a low ground-hugging serpentine form" },
];

// Showcase row: 7 slots in a line near the camera spawn area.
// Camera spawn is (0, 60, 80) looking down/forward, so this is in
// frame from launch. Spacing of 6u prevents creatures from touching.
const SHOWCASE_BASE = { y: 14, z: 30 };  // y close to surface, z in front
const SHOWCASE_SPACING_X = 7;
// v964 — robust ground for showcase slots. The old code fell back to a fixed
// SHOWCASE_BASE.y (=14) whenever world._heightAt was unavailable or disagreed
// with the painted surface — that fixed sky Y was the source of the floating
// white cubes at startup. Now: prefer the deterministic heightmap (valid even
// before chunks stream in), then refine to the actual top solid voxel if the
// column is generated (so creatures sit on painted biome mountains too), and
// return null when no ground can be found so the caller SKIPS placement. A
// creature is never dropped at a sky Y again.
function _showcaseGroundY(x, z) {
    let h = null;
    try { if (world._heightAt) { const v = world._heightAt(x, z) | 0; if (v > 0) h = v; } } catch {}
    try {
        if (world.voxelAt) {
            for (let y = 48; y >= 0; y--) {
                const v = world.voxelAt(x, y, z);
                if (v && v !== 0 && v !== 10 /* WATER */) { h = y; break; }
            }
        }
    } catch {}
    return (h != null && h > 0) ? h + 1 : null;
}

function showcaseSlot(i) {
    const x = (i - 3) * SHOWCASE_SPACING_X;    // -21, -14, -7, 0, 7, 14, 21
    const z = SHOWCASE_BASE.z;
    // v964 — sit on the real surface; if no ground is found, return null and
    // the caller skips this slot (never float at the old fixed y=14).
    const gy = _showcaseGroundY(x, z);
    if (gy == null) return null;
    return { x, y: gy, z };
}

// Place a creature spec at world coordinates by expanding its
// structures into voxels and dispatching voxel:set commands through
// the router. The router's WSBridge fan-out persists them, so reloads
// see the same gallery without re-generation.
function placeCreatureAt(spec, slot) {
    if (!spec || !Array.isArray(spec.structures)) return 0;
    const voxels = expandStructures(spec.structures);
    const ox = Math.floor(slot.x);
    const oy = Math.floor(slot.y);
    const oz = Math.floor(slot.z);
    let n = 0;
    for (const v of voxels) {
        if (v.v === 0) continue;   // skip air
        router.exec({
            type: "voxel:set",
            x: ox + v.x,
            y: oy + v.y,
            z: oz + v.z,
            v:  v.v,
        });
        n++;
    }
    return n;
}

// Clear a bounding box around a showcase slot — used before re-placing
// during repopulate so old creatures don't bleed into new ones. Box
// width 8, height 6 (creatures are <= 4u tall + 2u headroom).
function clearShowcaseSlot(slot) {
    const ox = Math.floor(slot.x);
    const oy = Math.floor(slot.y);
    const oz = Math.floor(slot.z);
    for (let dx = -4; dx <= 4; dx++) {
        for (let dy = 0; dy <= 5; dy++) {
            for (let dz = -4; dz <= 4; dz++) {
                router.exec({ type: "voxel:set", x: ox + dx, y: oy + dy, z: oz + dz, v: 0 });
            }
        }
    }
}

// Run the procedural-creature population. force=false honors the
// localStorage flag (first-run only); force=true bypasses it for
// manual re-runs from the Settings panel.
async function populateModels(force = false) {
    if (!force && localStorage.getItem(FIRST_RUN_FLAG)) {
        console.log("[populate] already populated, skipping (use force=true to re-run)");
        return { ok: false, reason: "already_populated" };
    }
    const reachable = await ollama.probe();
    if (!reachable) {
        console.log("[populate] Ollama not reachable");
        return { ok: false, reason: "ollama_unreachable" };
    }

    const modal = new FirstRunModal();
    modal.show();
    modal.setStatus(force
        ? "Re-populating models from Ollama..."
        : "Connected to Ollama. Generating creatures...");

    let okCount = 0;
    for (let i = 0; i < STARTER_CREATURES.length; i++) {
        if (modal.isClosed()) break;
        const { name, desc } = STARTER_CREATURES[i];
        modal.setStatus(`Generating ${name}... (${i + 1}/${STARTER_CREATURES.length})`);

        let spec = null;
        try {
            spec = await demoGenerator.generateCreature(name, desc);
        } catch (e) {
            console.warn(`[populate] ${name} threw:`, e.message);
        }

        if (spec && spec.structures) {
            const saved = await saveModel("scene", `${name}.json`, spec);
            const slot = showcaseSlot(i);
            if (!slot) { modal.addLine(`${name} (skipped — no ground at slot)`, false); continue; }
            // Re-runs clear the slot first to avoid creature pile-up.
            // First runs skip the clear since slots are already empty terrain.
            if (force) clearShowcaseSlot(slot);
            const placed = placeCreatureAt(spec, slot);

            modal.addLine(`${name} (${placed} voxels)`, saved && placed > 0);
            if (saved && placed > 0) {
                okCount++;
                civEvents.publish({
                    type: "model_placed",
                    intensity: 0.7,
                    x: slot.x, y: slot.y + 2, z: slot.z,
                    modelName: name,
                });

                // Round 16 — spawn / re-spawn life mote for this slot.
                // On force-run, despawn any existing mote at the slot first.
                if (force) {
                    const existingIdx = showcaseMotes.findIndex(m => m.modelName === name);
                    if (existingIdx >= 0) {
                        ecsWorld.removeEntity(showcaseMotes[existingIdx].entityId);
                        showcaseMotes.splice(existingIdx, 1);
                    }
                }
                spawnMoteFor(i, name);
            }
        } else {
            modal.addLine(name, false);
        }
        modal.setProgress((i + 1) / STARTER_CREATURES.length);
    }

    modal.setStatus(`Done. ${okCount}/${STARTER_CREATURES.length} creatures placed.`);
    localStorage.setItem(FIRST_RUN_FLAG, String(Date.now()));
    setTimeout(() => modal.hide(), 3000);
    return { ok: true, count: okCount };
}

// Count helpers for the Settings panel status display.
async function countAssetsLoaded() {
    try {
        const r = await fetch("/assets/list?meshes=1");
        const j = await r.json();
        return j.ok ? j.assets.length : 0;
    } catch { return 0; }
}
async function countModelsAvailable() {
    try {
        const r = await fetch("/models/list?dir=scene");
        const j = await r.json();
        return j.ok ? j.models.length : 0;
    } catch { return 0; }
}

// Run first-time population on load (the previous IIFE). Manual
// re-runs come from the Settings panel button via populateModels(true).
// v451 — the first-run creature showcase is now OPT-IN. It planted abstract
// voxel "creatures" + orbiting motes that read as stray white cubes floating
// over the terrain. Off by default; window.showcase.on() to enable (grounded).
const _showcaseEnabled = (() => { try { return localStorage.getItem("voxelengine.showcase") === "1"; } catch { return false; } })();
if (_showcaseEnabled) populateModels(false);

// ---- Round 16 — life motes ---------------------------------------
// Each placed creature gets a small ECS entity ("mote") floating
// above it that bobs and orbits slowly. The voxel sculpture stays
// static; the mote provides the "inhabited / alive" signal.
//
// Motes don't persist across reloads (ECS is in-memory), so on every
// load we fetch the list of existing models and re-spawn motes at the
// matching showcase slots.

const showcaseMotes = [];   // { entityId, slot, phase, modelName }

function spawnMoteFor(slotIndex, modelName) {
    const slot = showcaseSlot(slotIndex);
    if (!slot) return null;   // v964 — no ground → no floating mote
    const id = ecsWorld.createEntity();
    ecsWorld.addComponent(id, new Position(slot.x, slot.y + 4, slot.z));
    ecsWorld.addComponent(id, new Tag("mote"));
    showcaseMotes.push({
        entityId: id,
        slot,
        phase: slotIndex * 0.9,    // staggered start so motes don't sync
        modelName,
    });
    return id;
}

// On reload, re-spawn motes for any existing creatures on disk.
async function rehydrateMotes() {
    let modelNames = [];
    try {
        const r = await fetch("/models/list?dir=scene");
        const j = await r.json();
        if (j.ok) modelNames = j.models;
    } catch { return; }
    if (modelNames.length === 0) return;

    // Match disk model names to the STARTER_CREATURES indexed slots
    // so each mote lands at its creature's slot.
    for (let i = 0; i < STARTER_CREATURES.length; i++) {
        if (modelNames.includes(STARTER_CREATURES[i].name)) {
            spawnMoteFor(i, STARTER_CREATURES[i].name);
        }
    }
    console.log(`[motes] rehydrated ${showcaseMotes.length} motes`);
}

// Animation: per-frame update of mote positions. Slow orbit (radius
// 2.5u, period ~12s) plus bob (period ~3s, amplitude 0.5u). Both
// motion phases offset by mote phase so the gallery has staggered
// motion rather than synchronized.
function updateMotes(tMs) {
    for (const m of showcaseMotes) {
        const pos = ecsWorld.getComponent(m.entityId, Position);
        if (!pos) continue;
        const angle = (tMs * 0.0005) + m.phase;
        const orbit = 2.5;
        const bob = Math.sin(tMs * 0.002 + m.phase) * 0.5;
        pos.x = m.slot.x + Math.cos(angle) * orbit;
        pos.y = m.slot.y + 4 + bob;
        pos.z = m.slot.z + Math.sin(angle) * orbit;
    }
}
startup4({ _showcaseEnabled, camera, cameraPanel, civManager, ecsWorld, FIRST_RUN_FLAG, hud, kaijuManager, rehydrateMotes, showcaseMotes, world });

async function saveDemo(filename, spec) {
    try {
        const res = await fetch("/demos/save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ filename, content: spec }),
        });
        if (!res.ok) {
            const txt = await res.text();
            console.warn(`[demo] save failed: HTTP ${res.status} — ${txt}`);
            return false;
        }
        return true;
    } catch (e) {
        console.warn("[demo] save error:", e);
        return false;
    }
}

// Round 88/89 — standalone DemoMenu restored after v2.88 over-hid it.
// The user wanted only the "🎬 Demos ▼" collapsible header removed (it
// was the part they didn't want); the Ollama-powered generator prompt
// + demos list below it should remain. The DemoMenu options below
// (alwaysOpen + hideTitle) handle that; see ui/demoMenu.js.
const demoMenu = new DemoMenu({
    parent: document.body,
    applyDemo,
    generator: demoGenerator,
    saveDemo,
    alwaysOpen: true,    // round 89 — no collapse, body always visible
    hideTitle: true,     // round 89 — remove the "🎬 Demos ▼" header
});
try { window._demoMenu = demoMenu; } catch {}   // v1972 — clean-boot collapses it on start

let lastHit  = null;
let netTimer = 0;
let simEnabled  = true;
let lastSimTick = 0;

// SettingsPanel: LCARS-styled runtime knob panel. Instantiated here so
// it has visibility into simEnabled + entityRenderMode locals via the
// getter/setter pairs. Reads camera/world/waterRenderer directly since
// those are object refs we can mutate in place.
// EventScriptBinder — auto-cinematics on civ lifecycle events. Plays
// short demo sequences when civs are born / expand / collapse / die.
// Suppressed while the user is actively pressing keys or clicking,
// and rate-limited so simultaneous events don't pile up.
// Constructed BEFORE SettingsPanel so the panel's initial refresh
// can safely read `cinematicsEnabled` via the getter closure.
let cinematicsEnabled = true;
const eventBinder = new EventScriptBinder({
    events: civEvents,
    civManager,
    applyDemo,
    options: { enabled: cinematicsEnabled },
});

// Round 91 — VariantExpander hooks into SettingsPanel's two new buttons.
// Construct it here so it has both the ollama client and asset loader.
const variantExpander = new VariantExpander({
    ollama,
    assetLoader,
});
// Round 96 — expose globally so the auto-grow startup scan (declared
// much earlier in the file) can reach it via window.variantExpander
// when its 4-second timer fires.
if (typeof window !== "undefined") window.variantExpander = variantExpander;

// Round 92 — Ollama heartbeat avatar. Small mascot anchored above the
// Pip window that reflects the LLM pipeline's activity in real time:
//   idle    — Ollama present and quiet (curled cat, Zzz)
//   active  — request in flight (alert posture + spinning gear)
//   result  — request completed (jumps with "!" bark bubble), auto
//             returns to idle after 1.2s
//   offline — probe failed (dead cat: legs up, X eyes, tongue out)
// Subscribes to ollama.onActivity() so transitions are automatic.
// Click the avatar to manually cycle through states for testing.
// Round 93 — accepts assetLoader so the SVG body can be replaced by a
// live render of the C3D-generated heartbeat_mascot OBJ once it becomes
// available. SVG remains as the always-works baseline.
const heartbeatAvatar = new HeartbeatAvatar({
    parent: document.body,
    ollama,
    assetLoader,
    assetName: "heartbeat_mascot_v1",
});
// Round 260 — expose so PipAvatar.ollama.thought() can route here.
// This is the canonical Ollama presence; the OLLAMA slot in PipAvatar
// was retired in v4. The llama emoji + thought bubble live here.
if (typeof window !== "undefined") window.ollamaHeartbeat = heartbeatAvatar;
// v1167 — quick Dogmeat recolor toggle: window.dogmeat() on, window.dogmeat(false) off
if (typeof window !== "undefined") window.dogmeat = (on = true) => { try { return window.ollamaHeartbeat && window.ollamaHeartbeat.setDogmeat ? window.ollamaHeartbeat.setDogmeat(on) : { ok: false }; } catch (e) { return { ok: false, error: String(e && e.message || e) }; } };
// v1000 — retire the standalone OLLAMA floating panel. The llama/pet presence
// will return later expressed through the KPop diorama pet avatar (mapping the
// running AI Models' status into the pet's expressions). Keep the object so the
// mouth-sync + thought() hooks still resolve, but hide its root and mark it
// undocked so PipAvatar won't embed it in the KPop panel either.
try {
    // v1000 retired this floating panel; v1002 hardens it — a saved drag
    // position (_pendingDragPos / localStorage "voxelengine.ollamaPanelPos")
    // was re-floating it past a plain display:none, so force it hidden and
    // drop the pending restore. Object kept so mouth-sync/thought hooks resolve.
    if (heartbeatAvatar?.root) heartbeatAvatar.root.style.setProperty("display", "none", "important");
    heartbeatAvatar._undocked = true;
    heartbeatAvatar._pendingDragPos = null;
    // v1039 — display:none alone wasn't sticking (a saved drag pos re-floated the
    // panel and/or a re-embed reshowed it), so fully detach the external OLLAMA
    // square from the DOM and drop the saved float position. The object is kept
    // so mouth-sync/thought() hooks still resolve (they no-op when off-DOM). The
    // 3D pet llama that wanders the avatar canvas is a SEPARATE thing and stays.
    try { localStorage.removeItem("voxelengine.ollamaPanelPos"); } catch {}
    try { heartbeatAvatar.root && heartbeatAvatar.root.remove(); } catch {}
} catch {}

// Round 97 — KPop bridge client. The PowerShell KPopListener (v9.3+)
// renders WinRT/BurntToast notifications; the bridge relays toast
// payloads from the engine into the named pipe \\.\pipe\KPopListenerPipe.
// Round 109 — default ENABLED. Was off-by-default in round 97 to avoid
// 503 spam when no listener was running; the launcher always starts
// the listener so the connection is reliable now. User can disable via
// the Settings toggle if they want quiet.
const kpop = new KPopClient({ bridgeBase: "" });
if (typeof window !== "undefined") window.kpop = kpop;
try {
    // Default ON unless explicitly set to "0" by the user. localStorage
    // never-set === null → treat as "1".
    const pref = (typeof localStorage !== "undefined") ? localStorage.getItem("voxelEngine.kpopToasts") : "1";
    const enabled = (pref !== "0");
    if (enabled) {
        kpop.setEnabled(true);
        // Round 97 — engine self-announce. When KPop was already enabled
        // from a prior session, probe the listener once and fire a single
        // "SweK Engine online" toast on a successful connection.
        setTimeout(() => {
            kpop.probeStatus({ force: true }).then((s) => {
                if (s && s.running) {
                    kpop.success("SweK Engine online",
                        "Engine loaded and bridge reachable. KPop toasts active.");
                }
            }).catch(() => { /* swallow — already logged inside probe */ });
        }, 600);
    }
} catch (e) { /* private mode */ }

// =============================================================================
// Round 215/216/217 wiring — moved here in v218 so the blocks see kpop
// AFTER its `const` declaration above (was a TDZ ReferenceError when
// constructed near the OLLAMA-LEVEL block). FPS shooter, BotManager +
// pathfinder pool, WadMap companion + replay all need kpop available
// at construction time. All other dependencies (camera, router, world,
// particles, ollamaLevelGen, bridge, assetLoader) are already defined.
// =============================================================================

// Round 225 — gravity warp power-up. Picking up a "gravity" pickup
// flips, rotates, or tilts what counts as "down" for a few seconds.
// Constructed BEFORE FPSShooter so we can inject it into the ctor.
const gravityWarp = new GravityWarp({
    camera,
    fpsShooter: null,    // patched in immediately below
    audio: audio?.audio ?? null,
    canvasId: "glCanvas",
});
window.gravity = {
    warp:       (kind, secs) => gravityWarp.activate(kind, secs),
    stop:       () => gravityWarp.deactivate(),
    isActive:   () => gravityWarp.isActive(),
    ceiling:    (secs) => gravityWarp.activate("ceiling", secs),
    wallLeft:   (secs) => gravityWarp.activate("wall_left", secs),
    wallRight:  (secs) => gravityWarp.activate("wall_right", secs),
    tilt:       (secs) => gravityWarp.activate("tilt", secs),
    stats:      () => gravityWarp.getStats(),
};
console.log("[GRAVITY-WARP] type 'gravity.ceiling()' / .wallLeft() / .wallRight() / .tilt() / .warp(\"random\", 6)");

// Round 241 — underwater swimming. Reads room.water depth; when the
// player's eye drops below the water surface (depth >= 3 + submerged),
// applies swim physics: buoyancy, Space=up, Shift=down, halved walk
// speed, suppressed fall damage. Tints the picture blue-green (simulation/
// pictureTint.mjs). Couples with SpaceSuit — submerged is treated as
// vacuum for O2 drain ("holding breath").
const swimMode = new SwimMode({
    camera,
    fpsShooter: null,    // patched in below
    ollamaLevelGen,
    kpop,
    audio: audio?.audio ?? null,
    particles,           // round 243 — bubble trail when submerged
});
window.swim = {
    status: () => swimMode.getStatus(),
    stats:  () => swimMode.getStats(),
    setOpenWater: (cfg) => swimMode.setOpenWater(cfg || null),   // v1380 — demos register their raised water
};
console.log("[SWIM] water depth >= 5 + eye underwater = swim; depth 3-4 = wade · console: swim.status()");

// Round 236 — space suit. Tracks oxygen + jetpack fuel. Vacuum rooms
// drain O2; the player must keep moving toward atmosphere or die.
// Hold F (KeyF) while FPS is active to thrust upward via jetpack;
// fuel depletes during thrust, regenerates while grounded.
const spaceSuit = new SpaceSuit({
    camera,
    fpsShooter: null,    // patched in below
    particles,
    ollamaLevelGen,
    kpop,
    audio: audio?.audio ?? null,
    swimMode,            // round 241 — submerged → vacuum drain
});
window.spaceSuit = {
    status: () => spaceSuit.getStatus(),
    refillO2:   (a) => spaceSuit.refillO2(a ?? 0.5),
    refillFuel: (a) => spaceSuit.refillFuel(a ?? 0.5),
};
console.log("[SPACE-SUIT] hold F to thrust · vacuum rooms drain O₂ · health packs refill both");

// Round 237 — KAIJU MODE power-up. Picking up a kaiju totem scales
// the player up to building-size for ~12 seconds. Enemies appear
// toenail-tiny from way up high, but their guns still work — bullets
// are scale-independent. The giant player can STOMP nearby enemies
// (5 HP/sec within 4u) and takes HALF damage from incoming fire.
const kaijuMode = new KaijuMode({
    camera,
    fpsShooter: null,    // patched in below
    audio: audio?.audio ?? null,
    kpop,
    world,               // round 249 — for stomp-through-walls
    particles,           // round 249 — debris on broken walls
    canvasId: "glCanvas",
});
window.kaiju = {
    activate:   (secs) => kaijuMode.activate(secs ?? 12),
    deactivate: () => kaijuMode.deactivate(),
    isActive:   () => kaijuMode.isActive(),
    stats:      () => kaijuMode.getStats(),
};
console.log("[KAIJU-MODE] type 'kaiju.activate(12)' to trigger · pickup kind: 'kaiju'");

// Round 253 — Kaiju Sandbox game mode. Standalone game mode where the
// player IS a giant monster destroying a procedural city. Start with
// window.kaijuCity.start(). Take damage with window.kaijuCity.damage(n)
// to test the shrink mechanic.
const cityGen = new CityGen(world);
const kaijuSandbox = new KaijuSandbox({
    camera,
    world,
    particles,
    audio: audio?.audio ?? null,
    kpop,
    cityGen,
    botManager: null,     // round 254 — patched after botManager construction
    fpsShooter: null,     // round 254/258 — patched after FPSShooter construction (TDZ-safe)
    router,               // round 256 — for civilian entity:spawnMesh / move / despawn
});
kaiju3({ _stageHidesBackground, applyBodies, Atlas, box3d, camera, cityGen, createSceneFromLoader, kaijuSandbox, lockstepStatus, narrativeBox, ollama, packBodies, PlaceGuide, PlaceNames, PlaceTitle, skyRenderer, world });

// Round 285 — SandboxGameplay: civilian variety + score pickups +
// missions. Independent system that hangs off the sandbox; opt-in
// via window.sandboxGameplay.setEnabled(true). Auto-enabled when a
// mission is started.
try {
    const { SandboxGameplay } = await import("./simulation/SandboxGameplay.js");
    const gameplay = new SandboxGameplay({
        sandbox: kaijuSandbox,
        cityGen,
        router,
        world,
        kpop,
        kaiju: null,        // takeDamage routes through sandbox._size fallback
        camera,
    });
    kaijuSandbox.gameplay = gameplay;
    window.sandboxGameplay = gameplay;
    // Console-friendly mission API on kaijuCity for discoverability
    window.kaijuCity.missions = () => gameplay.listMissions();
    window.kaijuCity.startMission  = (key) => gameplay.startMission(key);
    window.kaijuCity.cancelMission = () => gameplay.cancelMission();
    window.kaijuCity.gameplay = (on = true) => gameplay.setEnabled(!!on);
    console.log("[SANDBOX-GAMEPLAY] kaijuCity.gameplay(true) to enable · kaijuCity.missions() to list · kaijuCity.startMission(key)");
} catch (e) {
    console.warn("[SandboxGameplay] failed to mount:", e?.message ?? e);
}

// Round 266 — satellite fleet. Cities periodically launch satellites
// that drift overhead, off-screen, orbit, and reappear from the other
// side. Active types (laser/EMP/kinetic/nuke) fire on kaiju when they
// pass within range; passive sensors (detection/IR/UV/aiming/signal)
// emit a ping particle on any kaiju in their radius. Auto-started
// alongside the kaiju city sandbox so the player sees them right
// away.
const { SatelliteFleet } = await import("./simulation/SatelliteFleet.js");
// Round 269 — DamageNumbers overlay. Floating "-N" indicators above
// kaiju when satellites or civs deal damage. World→screen projected
// via camera.getViewProjMatrix, ticked from the main render loop.
const { DamageNumbers, installDamageNumbersConsoleAPI } = await import("./simulation/DamageNumbers.js");
const damageNumbers = new DamageNumbers({ camera, canvas });
installDamageNumbersConsoleAPI(damageNumbers);
const satelliteFleet = new SatelliteFleet({
    router, world, particles,
    audio: audio?.audio ?? null,
    kpop, kaijuManager,
    launchIntervalMs: 25_000,
});
// Round 269 — give SatelliteFleet a handle to the damage-number system
// so each strike spawns a floating number on the kaiju it hit.
satelliteFleet.damageNumbers = damageNumbers;
window.satellites = {
    start: (opts) => satelliteFleet.start(opts || {}),
    stop:  () => satelliteFleet.stop(),
    launch: (type) => satelliteFleet.launchRandom(type),
    list:  () => satelliteFleet.snapshot(),
};
// Round 280 — throw cinematic. Subscribes to kaiju_throws events and
// briefly cuts the camera into a "follow the projectile" tracking
// shot, then restores the previous camera state. Cooldown so a
// throw-spamming kaiju doesn't keep yanking the camera away.
// Round 298 — DEAD WIRING REMOVED. There used to be a second
// ThrowCinematic instance here (from simulation/ThrowCinematic.js)
// that duplicated render/ThrowCinematic.js's responsibility. Both
// declared `const throwCinematic`, which caused a SyntaxError once
// the codebase converged on the render/ version below at ~line 5042.
// The render/ version is canonical: KaijuManager calls
// this.throwCinematic?.onThrow() directly into it.
// Patch sandbox.start to also start the fleet
const _origSandboxStart = kaijuSandbox.start.bind(kaijuSandbox);
kaijuSandbox.start = (opts) => {
    const r = _origSandboxStart(opts);
    const c = cityGen?._lastStamp;
    satelliteFleet.start({
        cityCenterX: c?.centerX ?? 0,
        cityCenterZ: c?.centerZ ?? 0,
    });
    return r;
};
const _origSandboxStop = kaijuSandbox.stop.bind(kaijuSandbox);
kaijuSandbox.stop = () => { satelliteFleet.stop(); return _origSandboxStop(); };
console.log("[SATELLITES] cities will launch satellites during kaiju city sandbox; type 'satellites.launch(\"laser\")' to force one");

// Round 257 — PIP avatars. Two iframe-hosted character windows in the
// bottom-right corner that animate when kpop.speak fires. M1 (left)
// = PowerShell listener character via /RobotExpressive.html (rigged GLB if
// the user has RobotExpressive.glb in /GPU_Assets). M2 (right) =
// Ollama avatar via /face.html (SVG, always works). PipAvatar wraps
// kpop.speak so every speak() call routes the animation to the right
// PIP via postMessage in addition to going out to the PowerShell pipe.
// Round 260/261 — PipAvatar now hosts the listener stats + actions inline,
// AND embeds the OLLAMA HeartbeatAvatar in its top-right corner so the
// llama avatar follows the PIP wherever the user drags it.
const pipAvatar = new PipAvatar({ kpop, tamagotchi, heartbeatAvatar });
if (typeof window !== "undefined") window.pipAvatar = pipAvatar;   // v1001 — for Settings -> Avatar gauge count

// Round 267 — wire engine events to robot animations. RobotExpressive
// has 14 rigged clips (Dance, Death, Idle, Jump, No, Punch, Running,
// Sitting, Standing, ThumbsUp, Walking, WalkJump, Wave, Yes) and most
// of them have natural triggers in the engine — kaiju spawn → Wave,
// kaiju death → ThumbsUp / Dance, civ destroyed → No, ai pipeline
// completed → Yes, etc. RobotReactor listens to civEvents, ai:activity,
// weather/dayphase DOM events, and demo lifecycle.
const { RobotReactor, installRobotReactorConsoleAPI } = await import("./simulation/RobotReactor.js");
const robotReactor = new RobotReactor({
    pipAvatar,
    civEventBus: civEvents,
    kaijuManager,
    router,
});
installRobotReactorConsoleAPI(robotReactor);
window.robotReactor = robotReactor;

// Round 267 — snarky moose listener. Subscribes to civEvents and
// delivers short sarcastic commentary. Default-muted (visual
// expression on the robot + silent mouth-mime, no TTS). Unmute via
// `snark.unmute()` to route through kpop.speak's TTS pipeline. The
// listener itself is disabled by default — user calls `snark.enable()`
// to start. Throttled per-event-type to keep it from monologuing.
const { SnarkyListener, installSnarkyConsoleAPI } = await import("./simulation/SnarkyListener.js");
const snarkyListener = new SnarkyListener({
    civEvents, pipAvatar, kpop,
});
installSnarkyConsoleAPI(snarkyListener);
window._snarkyListener = snarkyListener;
// Round 270 — auto-enable in muted mode. Visual lip-sync only (no
// TTS audio); users can `snark.unmute()` for audio or `snark.disable()`
// to silence entirely. Auto-enabling means events get sarcastic
// commentary out of the box without needing console fiddling, but the
// muted default ensures we don't surprise anyone with TTS chatter at
// boot. Snark only fires when there's actually something to react to.
snarkyListener.enable();

// Round 268 — robot idle behavior. When the engine has been quiet
// for ~30s (no kaiju events, no AI activity, no speech), fire occasional
// subtle micro-actions to keep the avatar feeling alive. Console:
// `robotIdle.now()` to inspect, `robotIdle.disable()` to silence.
const { RobotIdleBehavior, installRobotIdleConsoleAPI } = await import("./simulation/RobotIdleBehavior.js");
const robotIdleBehavior = new RobotIdleBehavior({ pipAvatar, civEvents });
installRobotIdleConsoleAPI(robotIdleBehavior);

// Round 271 — browser TTS path. Optional alternative to the PowerShell
// System.Speech bridge: window.speechSynthesis with voice mapping for
// M1/M2 and onboundary events for real word-level timing. Console:
// `btts.test()` to hear browser TTS, `btts.voices()` to list,
// `btts.set("M1", "Samantha")` to map a specific voice to M1.
const { installBrowserTTSConsoleAPI } = await import("./ai/BrowserTTS.js");
installBrowserTTSConsoleAPI();

// Round 272 — console helpers for the audio-driven lip-sync paths.
// `kpop.useBrowser()` toggles route B (window.speechSynthesis).
// `kpop.audioLipSync(text)` exercises route C: requests a WAV from
// the PowerShell side, plays it via an Audio element, taps the
// amplitude with AnalyserNode, and feeds the result to the robot
// mouth via window.parent → iframe postMessage.
window.kpop.useBrowser = (on) => kpop.useBrowser(on);
// v1031 — route D: local bridge TTS (/tts/speak; SAPI or Piper per the TTS
// panel config). `kpop.useLocalTts(true)` gives the avatar one consistent
// local voice across clients; sticky in localStorage, falls back to browser
// TTS if the bridge is unreachable.
window.kpop.useLocalTts = (on) => kpop.useLocalTts(on);
window.kpop.audioLipSync = async (text, voice = "M1") => {
    if (!text) { console.warn("[audioLipSync] need text"); return; }
    const wav = await kpop.speakWav({ Voice: voice, Text: text });
    if (!wav.ok || !wav.url) { console.warn("[audioLipSync] WAV request failed:", wav); return; }
    console.log(`[audioLipSync] got ${wav.url} in ${wav.durationMs}ms — playing + analysing`);
    const audio = new Audio(wav.url);
    const { AudioAnalyser } = await import("./ai/AudioAnalyser.js");
    const an = new AudioAnalyser({ audioElement: audio });
    if (!an.start()) { console.warn("[audioLipSync] AnalyserNode failed to start"); return; }
    // Also fire the existing visual speak so the curve + zoom run
    pipAvatar.speak({ Voice: voice, Text: text });
    audio.addEventListener("ended", () => an.stop());
    audio.play().catch(e => { console.warn("[audioLipSync] play() rejected:", e); });
    // Drive a per-frame amplitude tap into the iframe via postMessage.
    // Iframe overrides its phoneme-curve sample for this duration so
    // the mouth follows actual audio energy.
    const frame = pipAvatar._listener?.iframe;
    const probe = () => {
        if (!an._running) return;
        const a = an.getAmplitude();
        if (frame?.contentWindow) {
            try {
                frame.contentWindow.postMessage({
                    type: "kpop:audio_amp", amp: a,
                }, "*");
            } catch {}
        }
        requestAnimationFrame(probe);
    };
    requestAnimationFrame(probe);
};
// Stop heartbeatAvatar's independent dock-to-tama timer — it's now
// physically embedded in the PIP slot, so it follows the PIP via DOM.
try {
    if (heartbeatAvatar?._dockTimer) {
        clearInterval(heartbeatAvatar._dockTimer);
        heartbeatAvatar._dockTimer = null;
    }
} catch {}
// v412 — the old PIP THE LISTENER window is now headless (constructed with
// { headless: true }), so its DOM is never attached and can't flash on
// startup. Its stat sim still runs in the background; the KPop LISTENER
// panel surfaces the same stats + action buttons.
// Round 277 — asset pipeline console API. Exercises the TripoSR /
// cuda_voxelizer / MeshToVox stack via the bridge. The .vox parser +
// importer are local; voxelization + ComfyUI need the bridge.
// Usage:
//   asset.parseVoxUrl("/asset-pipeline/vox/vox_123.vox")  → preview
//   asset.import("/asset-pipeline/vox/vox_123.vox", 0, 8, 0, {scale:1})
//   asset.voxelize("C:/path/to/model.obj", 128)           → returns voxUrl
//   asset.generateThenImport({workflow}, x, y, z)         → ComfyUI → vox → world
const { parseVox, loadVoxFromUrl } = await import("./tools/voxParser.js");
const { VoxImporter } = await import("./tools/voxImporter.js");
assets2({ loadVoxFromUrl, pipAvatar, VoxImporter, world });

// Round 238 — the hour of the day, for everything that asks in hours.
// It reads and sets the SUN's clock (weatherSystem, window.dayNight) and
// has none of its own, tints the picture by the hour (blue at night), and
// lets dungeons pin a fixed hour via "time_of_day" in the Ollama layout
// (e.g., "haunted catacombs at midnight").
const dayNightCycle = new DayNightCycle({ sun: weatherSystem, ollamaLevelGen });
// Round 269 — expose for BotManager (which doesn't have a direct ref)
// to read the current period for midnight-wander behavior.
window._dayNight = dayNightCycle;

// Round 270b — FPS state checkpoint/restore. Persists camera pos +
// energy + time of day to localStorage. Console: fps.save(), fps.load().
const { FpsStateSaver, installFpsSaveConsoleAPI } = await import("./simulation/FpsStateSaver.js");
playing1({ camera, civEvents, cloudPeer, dayNightCycle, FpsStateSaver, hud, installAdsb, installArrivalLayers, installFpsSaveConsoleAPI, installOrbitPass, installPeerRadar, installPlaneMesh, installPresenceWire, installStt, installWake, installWled, kaijuManager, mountDockedGauges, mountPeerCameo, playerEnergy, renderer, visibility, waterField, weatherSystem, world });

// Round 245 — weather overlays. Tied to time-of-day by default (mist
// at dawn, rain at dusk), can be overridden by Ollama via layout.weather.
// Adds rain/snow particles and a tint (simulation/pictureTint.mjs).
const weather = new Weather({
    camera, particles, ollamaLevelGen,
    kpop,
});
// ADDED to the v823 block's window.weather, not in place of it (Round RB, 2026-12-23): replacing it removed rain(), storm(), snow(), pin(), setState() and the rest, which Settings' weather buttons,
// the voice commands and the Home Assistant follow all call. clear() belongs to both blocks, so it does both: a clear sky, and no overlay held.
Object.assign(window.weather, {
    kind:  () => weather.getKind(),
    force: (k) => weather.force(k),
    clear: () => { const r = window.weather.setState("clear"); weather.force(null); return r; },
    stats: () => weather.getStats(),
});
console.log("[WEATHER] weather.force('rain'|'mist'|'snow'|'clear') · weather.clear() to revert");

// Round 215 — FPS shooter mode. Built on top of the engine's "fp"
// camera mode (ground-locked walk + jump + collision). Adds crosshair,
// gun overlay, raycast hit detection against ECS entities, player
// health, ammo, kill tracking, KPop kill toasts + TTS narration.
const fpsShooter = new FPSShooter({
    camera, router, world, particles,
    ollamaLevelGen,
    kpop,
    ecsWorld: window.ecsWorld ?? null,
    audio: audio?.audio ?? null,    // EngineAudio sits under AudioManager (round 219)
    gravityWarp,                     // round 225
    spaceSuit,                       // round 236
    kaijuMode,                       // round 237
    botManager: null,                // round 252 — patched after BotManager construction
});
// Patch the back-reference so GravityWarp can call into FPSShooter's
// fall-tracking state on deactivate (clears _fallStartY so the gentle
// descent doesn't deal damage).
window.fpsShooter = fpsShooter;   // v1407 — so the dungeon can register monsters as shootable
gravityWarp.fpsShooter = fpsShooter;
// Round 236 — patch back-ref so SpaceSuit knows when FPS is active
spaceSuit.fpsShooter = fpsShooter;
// Round 237 — patch back-ref so KaijuMode can read _enemies + call
// _damageEnemy / _getEntityPos for stomp damage
kaijuMode.fpsShooter = fpsShooter;
// Round 241 — patch back-ref so SwimMode can suppress fall damage on
// _fallStartY when in submerged state
swimMode.fpsShooter = fpsShooter;
window.fps = {
    start: (opts) => fpsShooter.start(opts || {}),
    stop:  () => fpsShooter.stop(),
    health:() => fpsShooter.health,
    kills: () => fpsShooter.kills,
    ammo:  () => fpsShooter.ammo,
    fire:  () => fpsShooter.fire(),
    registerEnemy: (id, opts) => fpsShooter.registerEnemy(id, opts),
    registerPickup: (id, opts) => fpsShooter.registerPickup(id, opts),
    takeDamage: (amt, src) => fpsShooter.takeDamage(amt, src),
};
console.log("[FPS] type 'fps.start({ wadLevel: \"a small dungeon\" })' in console to engage");

// Round 323 — Counter-Strike-style competitive map generator.
// Paints a de_-style bombsite layout (T spawn, CT spawn, mid, A site, B site)
// using OllamaLevelGenerator's paint pipeline + adds CS-style cover blocks.
// Round 324 — also wires CSRoundManager (plant/defuse + scoring) and HUD.
// Round 325 — bomb prop entity + pulse particles + elevation rooms.
const csHud = new CSGameHUD();
let _csBombEntityId = null;   // tracked for despawn on round end
let _csDroppedBombEntityId = null;   // v330 — separate tracker for dropped (pre-plant) bomb prop
let _csPlayerHasKit = false;         // v540/541 — player starts WITHOUT a kit; grab a pickup near CT spawn (⚙ Gameplay toggle / window.cs.kit force it)
let _csKitPickups = [];              // v541 — [{id,x,y,z}] defuse-kit pickups currently on the map

// v541 — clear all kit pickup props from the map
function _csClearKits() {
    for (const k of _csKitPickups) { try { router.exec({ type: "entity:despawn", id: k.id }); } catch {} }
    _csKitPickups = [];
}
// v541 — scatter a couple of defuse-kit pickups near CT spawn each round
function _csSpawnKits(layout) {
    _csClearKits();
    const ct = layout?.rooms?.find((r) => r.id === "ct_spawn");
    if (!ct) return;
    const cx = ct.x + (ct.w ?? 4) / 2, cz = ct.z + (ct.d ?? 4) / 2;
    for (const off of [[-2, 0], [2, 0]]) {
        const x = cx + off[0], z = cz + off[1];
        const y = (world?._heightAt?.(x, z) ?? 5) + 0.5;
        try {
            const r = router.exec({ type: "entity:spawnMesh", assetId: "wad_prop_chest", kind: "wad_prop_chest", x, y, z, scale: 0.32 });
            if (r?.id != null) _csKitPickups.push({ id: r.id, x, y, z });
        } catch {}
    }
    if (_csKitPickups.length) console.log(`[cs] spawned ${_csKitPickups.length} defuse-kit pickup(s) near CT spawn`);
}
let _csBombThrow = null;             // v537 — active throw-arc animation {id,t,dur,x0,y0,z0,x1,y1,z1,peak}

// v537 — throw the bomb forward in an arc instead of dropping it at your feet.
// Computes a forward landing from the camera's aim (wall-clamped so it doesn't
// sail through geometry), asks the round manager to drop it there, then snaps
// the just-spawned prop back to the player's hands and arcs it to the landing.
// Returns false when not carrying so the G key can fall through to the shop.
function _csThrowBomb() {
    const cam = window.camera;
    if (!cam) return false;
    const yaw = cam.yaw || 0, pitch = cam.pitch || 0;
    const fx = Math.sin(yaw), fz = Math.cos(yaw);            // horizontal forward (matches shooter aim)
    const px = cam.position.x, pz = cam.position.z, eyeY = cam.position.y;
    // Distance scales with look angle: aim up → throw farther. Clamp 2..9.
    let maxDist = Math.max(2, Math.min(9, 6 - pitch * 4));
    // March forward, stop short of a wall (terrain rising above the hands).
    let dist = maxDist;
    for (let d = 1; d <= maxDist; d++) {
        const gy = world?._heightAt?.(px + fx * d, pz + fz * d) ?? 0;
        if (gy > eyeY - 0.5) { dist = Math.max(1, d - 1); break; }
        dist = d;
    }
    const lx = px + fx * dist, lz = pz + fz * dist;
    if (!csRoundManager.requestDrop({ x: lx, z: lz })) return false;   // not carrying / not live
    // Arc the freshly-spawned prop from the hands to the landing.
    const groundY = (world?._heightAt?.(lx, lz) ?? 5) + 0.5;
    const startY = eyeY - 0.4;
    if (_csDroppedBombEntityId != null) {
        _csBombThrow = { id: _csDroppedBombEntityId, t: 0, dur: 0.6,
            x0: px, y0: startY, z0: pz, x1: lx, y1: groundY, z1: lz,
            peak: Math.max(startY, groundY) + 3 };
        try { router.exec({ type: "entity:move", id: _csBombThrow.id, x: px, y: startY, z: pz }); } catch {}
    }
    try { window._sfx?.("break_water", 0.35); } catch {}   // a short toss whoosh
    return true;
}
window._csThrowBomb = _csThrowBomb;
// v326 — Bot manager constructed first so the round manager can read
// team-alive counts from it. fpsShooter is patched in below.
const csBotManager = new CSBotManager({ router, world, fpsShooter, particles });
const csRoundManager = new CSRoundManager({
    getPlayerPos: () => ({
        x: camera?.position?.x ?? 0,
        y: camera?.position?.y ?? 0,
        z: camera?.position?.z ?? 0,
    }),
    playerSide: "t",
    // v326 — team-alive providers for wipe win conditions
    getTAlive:  () => csBotManager.aliveTeam("t",
        (fpsShooter?.health ?? 0) > 0 && (fpsShooter?.active ?? false)),
    getCTAlive: () => csBotManager.aliveTeam("ct",
        (fpsShooter?.health ?? 0) > 0 && (fpsShooter?.active ?? false)),
    // v328 — bot plant/defuse intent providers
    getBotPlanter: () => csBotManager.getBotPlanter(),
    getBotDefuser: (bx, bz, r) => csBotManager.getBotDefuser(bx, bz, r),
    getPlayerHasKit: () => _csPlayerHasKit,   // v540 — defuse kit speeds the player's defuse (5s vs 10s)
    onPurchase: (item) => {                    // v542 — grant a bought item's effect
        if (item === "kit") {
            _csPlayerHasKit = true;
            try { window._sfx?.("place_screen", 0.5); } catch {}
            try { window.kpop?.info?.("CS buy", "defuse kit purchased ($400)"); } catch {}
        }
    },
    // v330 — bomb carrier model
    getInitialCarrierId: () => {
        // Player gets the bomb when on T side; first T bot otherwise
        if (csRoundManager.playerSide === "t") return "player";
        return csBotManager.getFirstTBotId();
    },
    getCarrierPos: (carrierId) => {
        if (carrierId === "player") {
            const playerAlive = (fpsShooter?.health ?? 0) > 0 &&
                                (fpsShooter?.active ?? false);
            if (!playerAlive) return null;
            return {
                x: camera?.position?.x ?? 0,
                z: camera?.position?.z ?? 0,
            };
        }
        // Bot carrier
        return csBotManager.getBotPos(carrierId);
    },
    getPickupCandidate: (bx, bz, radius) => {
        // Check player first (if T side and alive)
        if (csRoundManager.playerSide === "t") {
            const playerAlive = (fpsShooter?.health ?? 0) > 0 &&
                                (fpsShooter?.active ?? false);
            if (playerAlive) {
                const px = camera?.position?.x ?? 0;
                const pz = camera?.position?.z ?? 0;
                const dx = px - bx, dz = pz - bz;
                if (dx * dx + dz * dz <= radius * radius) return "player";
            }
        }
        // Then check T bots
        return csBotManager.getNearbyTBot(bx, bz, radius);
    },
    onBombDropped: (pos) => {
        // Spawn a chest prop at the drop location so it's visible
        if (!pos) return;
        try {
            const result = router.exec({
                type: "entity:spawnMesh",
                assetId: "wad_prop_chest",
                kind: "wad_prop_chest",
                x: pos.x,
                y: (world?._heightAt?.(pos.x, pos.z) ?? 5) + 1,
                z: pos.z,
                scale: 0.5,
            });
            _csDroppedBombEntityId = result?.id ?? null;
            console.log(`[cs] bomb dropped at (${pos.x|0},${pos.z|0}) — id ${_csDroppedBombEntityId}`);
        } catch {}
    },
    onBombPickedUp: (newCarrierId) => {
        _csBombThrow = null;   // v537 — stop any in-flight arc
        if (_csDroppedBombEntityId != null) {
            try { router.exec({ type: "entity:despawn", id: _csDroppedBombEntityId }); } catch {}
            _csDroppedBombEntityId = null;
        }
        console.log(`[cs] bomb picked up by ${newCarrierId}`);
    },
    // v327 — fired on each round start. Respawn bots, reset player.
    onRoundStart: (roundNumber) => {
        const layout = csMapGen?._lastLayout;
        if (!layout) return;
        const side = csRoundManager.playerSide;
        // v330 — clean up any dropped-bomb prop from previous round
        _csBombThrow = null;   // v537 — cancel any in-flight throw arc
        if (_csDroppedBombEntityId != null) {
            try { router.exec({ type: "entity:despawn", id: _csDroppedBombEntityId }); } catch {}
            _csDroppedBombEntityId = null;
        }
        // v541 — defuse-kit pickups: clear the player's kit and scatter fresh
        // ones near CT spawn (grab one to defuse fast this round)
        _csPlayerHasKit = false;
        _csSpawnKits(layout);
        // 1. Respawn the bots (despawns any survivors first)
        try { csBotManager.spawnRound(layout, side); } catch (e) {
            console.warn("[cs] bot respawn failed:", e?.message ?? e);
        }
        // 2. Reset player HP + ammo + position. Manipulate fpsShooter
        //    fields directly — start() is too heavy and would tear
        //    down/restore the whole HUD each round.
        if (fpsShooter && fpsShooter.active) {
            fpsShooter.health = 1.0;
            fpsShooter.ammo   = 30;
            fpsShooter.reloading = false;
            fpsShooter._fireCooldown = 0;
            fpsShooter._diedAt = null;
            const spawnRoom = side === "ct" ? "ct_spawn" : "t_spawn";
            try {
                const spawn = fpsShooter._pickSpawn(spawnRoom);
                if (camera?.position) {
                    // Round 379 — collision-aware spawn. Spawn rooms
                    // are hand-authored but the room+player size can
                    // overlap solid geometry after map mutations.
                    if (window._safeMoveCamera) {
                        window._safeMoveCamera(camera, spawn.x, spawn.y, spawn.z);
                    } else {
                        camera.position.x = spawn.x;
                        camera.position.y = spawn.y;
                        camera.position.z = spawn.z;
                    }
                }
            } catch {}
            // Only log from round 2+ — round 1 is set up by play()
            if (roundNumber >= 2) {
                console.log(`[cs] round ${roundNumber} — player + bots respawned`);
            }
        }
    },
    onWinner: (winner, reason) => {
        console.log(`[cs] ROUND OVER — ${winner.toUpperCase()} wins (${reason})`);
    },
    onBombPlanted: (loc) => {
        // v538 — two-note plant confirmation
        try { window._sfx?.("cs_planted", 0.85); } catch {}
        // v325 — spawn a visible bomb prop at the plant location.
        // Reuse wad_prop_chest (already loaded) until a dedicated
        // bomb mesh exists; scale slightly down so it reads as bomb.
        if (!loc) return;
        try {
            const result = router.exec({
                type: "entity:spawnMesh",
                assetId: "wad_prop_chest",
                kind: "wad_prop_chest",
                x: loc.x, y: loc.y, z: loc.z,
                scale: 0.6,
            });
            _csBombEntityId = result?.id ?? null;
            console.log(`[cs] bomb prop spawned at (${loc.x|0},${loc.z|0}) id=${_csBombEntityId}`);
        } catch (e) {
            console.warn("[cs] bomb prop spawn failed:", e?.message ?? e);
        }
    },
    onBombRemoved: () => {
        if (_csBombEntityId != null) {
            try { router.exec({ type: "entity:despawn", id: _csBombEntityId }); } catch {}
            _csBombEntityId = null;
        }
    },
    onBombPulse: (loc, urgency) => {
        // v538 — the iconic accelerating beep. The round manager calls this
        // at a shrinking interval (0.7s → 0.12s) as the fuse runs out, so one
        // blip per call reproduces the classic speeding-up bomb tick. Fired
        // before the particle guard so it sounds even if particles are off.
        try { window._sfx?.("cs_beep", 0.4 + urgency * 0.6); } catch {}
        // v325 — periodic red/orange particle puff. Urgency in [0,1]
        // brightens and enlarges the puff as the fuse runs out.
        if (!loc || !particles?.spawn) return;
        const count = 4 + Math.floor(urgency * 8);
        const intensity = 0.5 + urgency * 0.5;
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const r = 0.3 + Math.random() * 0.8;
            try {
                particles.spawn({
                    x: loc.x + Math.cos(a) * r,
                    y: loc.y + 0.5 + Math.random() * 0.5,
                    z: loc.z + Math.sin(a) * r,
                    vx: Math.cos(a) * 0.5,
                    vy: 0.6 + Math.random() * 0.4,
                    vz: Math.sin(a) * 0.5,
                    ttl: 0.5 + urgency * 0.3,
                    size: 0.3 + urgency * 0.4,
                    r: 1.0, g: 0.3 + urgency * 0.3, b: 0.1, a: intensity,
                    gravity: 0.5,
                });
            } catch {}
        }
    },
    onBombExplode: (loc) => {
        // v324 had a stub here using particles.emit (wrong API). Fixed in v325.
        // 50 fire particles + smoke at the bomb site.
        if (!loc || !particles?.spawn) return;
        for (let i = 0; i < 50; i++) {
            const a = Math.random() * Math.PI * 2;
            const r = Math.random() * 4;
            try {
                particles.spawn({
                    x: loc.x + Math.cos(a) * r,
                    y: loc.y + Math.random() * 5,
                    z: loc.z + Math.sin(a) * r,
                    vx: Math.cos(a) * (4 + Math.random() * 6),
                    vy: 4 + Math.random() * 8,
                    vz: Math.sin(a) * (4 + Math.random() * 6),
                    ttl: 1.5 + Math.random(),
                    size: 0.6 + Math.random() * 0.8,
                    r: 1, g: 0.3 + Math.random() * 0.3, b: 0.05, a: 0.85,
                    gravity: -1.5,
                });
            } catch {}
        }
        // v538 — make the detonation actually land: a boom, a scorched crater,
        // and a lethal blast radius (bots, the player, and any civs nearby).
        const BLAST = 7;
        try { window._sfx?.("ogre_internal_explosion", 0.95); } catch {}
        try { kaijuManager?._carveCrater?.(loc.x, loc.z, 4); } catch {}
        try {
            const killed = csBotManager?.damageNear?.(loc.x, loc.z, BLAST, 150) ?? 0;
            if (killed) console.log(`[cs] blast killed ${killed} bot(s)`);
        } catch {}
        try {
            if (fpsShooter?.active && camera?.position) {
                const d = Math.hypot(camera.position.x - loc.x, camera.position.z - loc.z);
                if (d <= BLAST) fpsShooter.takeDamage(Math.max(0.4, 1 - d / BLAST), "bomb");
            }
        } catch {}
        try {
            const civs = window.civManager?.getAll?.() || [];
            for (const c of civs) { const p = c.position || c; const dx = (p.x ?? 1e9) - loc.x, dz = (p.z ?? 1e9) - loc.z; if (dx * dx + dz * dz <= BLAST * BLAST) c.applyDamage?.(80); }
        } catch {}
    },
});
const csMapGen = new CSMapGenerator({
    ollamaLevelGen, world, fpsShooter, camera,
    roundManager: csRoundManager,
    hud: csHud,
    botManager: csBotManager,    // v326
});
window.cs = {
    preview:    (opts) => csMapGen.preview(opts || {}),
    play:       (opts) => csMapGen.play(opts || {}),
    clear:      () => { try { _csClearKits(); } catch {} return csMapGen.clear(); },   // v541 — also remove kit pickups
    layout:     () => csMapGen.layout(),
    regenerate: (opts) => csMapGen.regenerate(opts || {}),
    build:      (opts) => csMapGen.buildLayout(opts || {}),
    // Round 324 — round/score introspection + control
    state:      () => csRoundManager.snapshot(),
    score:      () => ({ ...csRoundManager.scores, round: csRoundManager.roundNumber }),
    startRound: (side) => csRoundManager.startMatch({ side }),
    endRound:   (winner) => csRoundManager.endRound(winner, "console"),
    drop:       () => _csThrowBomb(),   // v536/537 — throw the bomb forward in an arc (also bound to G in FP)
    kit:        (on) => { if (on !== undefined) { _csPlayerHasKit = !!on; try { window.kpop?.info?.("CS", _csPlayerHasKit ? "defuse kit equipped (defuse 5s)" : "no defuse kit (defuse 10s)"); } catch {} } return _csPlayerHasKit; },   // v540/541 — force-override (pickups near CT spawn are the normal way; resets each round)
    money:      () => csRoundManager.money,   // v542 — current buy-economy cash
    buy:        (item = "kit") => { const r = csRoundManager.buy(item); if (!r.ok) { try { window.kpop?.info?.("CS buy", r.reason); } catch {} } return r; },   // v542
    awardKill:  () => csRoundManager.awardKill(),   // v542 — manual frag reward hook (not auto-wired to shots yet)
    hud:        { show: () => csHud.show(), hide: () => csHud.hide() },
    // Round 326 — bot inspection
    bots:       () => csBotManager.list(),
};
// v328 — back-reference for freeze coordination: bot manager needs to
// read the round manager's current action owner each tick to know
// which bot to freeze during plant/defuse.
csBotManager.roundManager = csRoundManager;
console.log("[CS] type 'cs.preview()' for overview · 'cs.play({side:\"t\"|\"ct\"})' to enter FPS · 'cs.clear()' to wipe");
console.log("[CS] hold E in plant zone (T) or near bomb (CT) to plant/defuse");
console.log("[CS] v326 — 2 T bots + 2 CT bots spawn on cs.play(); 'cs.bots()' to list");

// Round 221 — FPS autopilot. AI plays the dungeon until the human takes
// over. Injects WASD into camera.keys (so the camera's own collision /
// gravity / sprint logic stays canonical), steers yaw to target,
// fires at enemies in cone, picks up health/ammo when low, walks into
// the exit when it opens. Disengages on any FPS keyboard/mouse input.
const fpsAutopilot = new FPSAutopilot({
    camera, fpsShooter,
    botManager: null,    // set below after botManager construction
    ollamaLevelGen,
    ecsWorld: window.ecsWorld ?? null,
    audio: audio?.audio ?? null,
});
// Extend the FPS console API with autopilot controls
window.fps.autoplay        = () => fpsAutopilot.engage();
window.fps.stopAutoplay    = () => fpsAutopilot.disengage();
window.fps.toggleAutoplay  = () => fpsAutopilot.toggle();
window.fps.autoplayStats   = () => fpsAutopilot.getStats();
console.log("[AUTOPLAY] type 'fps.autoplay()' to let the AI play the FPS; press any key to take over");

// Round 222 — visual polish for WAD entities: pickups bob/rotate so
// they read as collectibles instead of crates; exit portal slowly turns
// (faster + with a vertical bounce once it opens after level clear).
const wadVisualPolish = new WadVisualPolish({
    fpsShooter,
    ecsWorld: window.ecsWorld ?? null,
});

// Round 227 — real torch lighting. Each torch placed by the level
// generator now emits a continuous flame + slow ember drift via the
// particle system. Cuts off torches more than 60u away to keep cost
// linear with visible torches.
const torchLighter = new TorchLighter({
    particles, ollamaLevelGen, camera,
});
window.torches = {
    setEnabled: (on) => torchLighter.setEnabled(on),
    stats:      () => torchLighter.getStats(),
};

// Round 228 — unified perf dashboard for the three concurrency surfaces:
// the biome-decoration worker pool (v214), the bot pathfinding worker
// pool (v216), and the cooperative idle scheduler (running densifier,
// mesh post-processor, biome ambience, automata, etc.). Hidden by
// default. Toggle via Ctrl+Shift+P or `perf.toggle()`.
// Round 239 — all three references are late-bound. Direct references
// here would hit TDZ for botPathfinderPool (declared 60 lines below)
// and the others live in inner try-blocks. Pass null at construction
// and patch via queueMicrotask + setTimeout once they exist.
const perfDashboard = new PerfDashboard({
    biomeDecorPool:    null,     // patched in once decorPool is mounted (see below)
    botPathfinderPool: null,     // patched in once BotPathfinderPool is constructed
    scheduler:         null,     // patched in via window.scheduler post-init
    chunkRebuildDispatcher: null,   // round 250 — patched below if available
});
window.perf = {
    show:    () => perfDashboard.show(),
    hide:    () => perfDashboard.hide(),
    toggle:  () => perfDashboard.toggle(),
    isOpen:  () => perfDashboard.isVisible(),
};
// Late-bind biomeDecorPool + scheduler + botPathfinderPool since they
// live in inner try-blocks or come later in module load order.
queueMicrotask(() => {
    if (window.biomeDecorPool)    perfDashboard.biomeDecorPool = window.biomeDecorPool;
    if (window.scheduler)         perfDashboard.scheduler = window.scheduler;
    if (window.botPathfinderPool) perfDashboard.botPathfinderPool = window.botPathfinderPool;
});
// Re-check on a delay too in case those try-blocks finish later
setTimeout(() => {
    if (window.biomeDecorPool)    perfDashboard.biomeDecorPool = window.biomeDecorPool;
    if (window.scheduler)         perfDashboard.scheduler = window.scheduler;
    if (window.botPathfinderPool) perfDashboard.botPathfinderPool = window.botPathfinderPool;
}, 1500);
console.log("[PERF] type 'perf.show()' or press Ctrl+Shift+P to open the worker-pool dashboard");

// ----------------------------------------------------------------------
// v433 — CONSOLIDATED SETTINGS HUB
// One Windows-control-panel-style tabbed panel that gathers the engine's
// scattered runtime toggles (graphics / world / audio / AI / perf) into
// categories. Graphics drive gfxSettings (the render-loop source of
// truth); the rest drive the live window.* APIs defined above. All
// bindings resolve lazily at interaction time, so order is safe.
// ----------------------------------------------------------------------
const _PERIOD_TO_HOUR = { dawn: 6, day: 12, dusk: 18, night: 0 };
let _voxelDetailOn = false;   // voxelDetail has on/off but mix-based state; track locally
const _settingsCtx = {
    gfx: gfxSettings,
    renderer: renderer,
    _preset: "high",
    vegetation: {
        getDensity: () => vegetation.density,
        setDensity: (n) => { try { vegetation.setDensity(n); } catch {} },
    },
    voxelDetail: {
        isOn: () => _voxelDetailOn,
        on:   () => { _voxelDetailOn = true;  try { window.voxelDetail.on(); } catch {} },
        off:  () => { _voxelDetailOn = false; try { window.voxelDetail.off(); } catch {} },
    },
    streamer: { enabled: () => { try { return window.streamer.enabled(); } catch { return false; } },
                setEnabled: (v) => { try { window.streamer.setEnabled(v); } catch {} } },
    gridGrow: { isEnabled: () => { try { return dynamicGridRadius?.isEnabled?.(); } catch { return false; } },
                setEnabled: (v) => { try { dynamicGridRadius?.setEnabled?.(v); } catch {} } },
    weather:  { current: () => { try { return weatherSystem.state; } catch { return "clear"; } },
                force:   (s) => { try { window.weather.force(s); } catch {} } },
    time:     { periodName: () => { try { return window.time.period(); } catch { return "day"; } },
                setPeriod:  (p) => { try { window.time.set(_PERIOD_TO_HOUR[p] ?? 12); } catch {} } },
    clouds:   { current: () => { try { return window.clouds.current(); } catch { return "off"; } },
                set: (v) => { try { window.clouds.set(v); } catch {} },
                off: () => { try { window.clouds.off(); } catch {} } },
    mute:     { isMuted: () => !!window._muteState?.muted,
                setMuted: (v) => { try { v ? window.muteAllAudio() : window.unmuteAllAudio(); } catch {} } },
    visibility: { getMuteWhenHidden: () => !!visibility.muteAudioWhenHidden,
                  setMuteAudioWhenHidden: (v) => { try { visibility.setMuteAudioWhenHidden(v); } catch {} } },
    perf:     { toggle: () => { try { window.perf.toggle(); } catch {} } },
    flags:    { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
                set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } },
    resetWorld: () => { try { window.freshWorld(); } catch { try { location.reload(); } catch {} } },
};
playing2({  });

const _schema = buildSettingsSchema(_settingsCtx);
const _tab = (id) => _schema.find((t) => t.id === id);

// --- migrate volume sliders into the existing Audio tab ---
{
    const am = () => window.audioManager;
    const vol = (id, label, group, prop) => ({
        id, label, hint: "Volume 0–100%", type: "slider", min: 0, max: 1, step: 0.05,
        get: () => { const a = am(); return a?.currentVolume?.(group) ?? a?.[prop] ?? 1.0; },
        set: (v) => { const a = am(); try { a?.setVolume?.(group, v); if (a) a[prop] = v; } catch {} },
    });
    _tab("audio")?.controls.push(
        vol("volMaster", "Master volume", "master", "masterVolume"),
        vol("volSfx",    "SFX volume",    "sfx",    "sfxVolume"),
        vol("volMusic",  "Music volume",  "music",  "musicVolume"),
        // v855 — music toggle. Persists to localStorage. When ON, music
        // starts on next user gesture (or immediately if context is
        // already resumed). When OFF, stops any playing music + skips
        // the auto-start hook.
        {
            id: "musicEnabled", label: "Music", hint: "Ambient pad loop (procedural — no asset files needed)", type: "toggle",
            get: () => {
                try {
                    const raw = localStorage.getItem("voxelEngine.musicEnabled");
                    return raw === null ? true : raw === "1";
                } catch { return true; }
            },
            set: (v) => {
                try { localStorage.setItem("voxelEngine.musicEnabled", v ? "1" : "0"); } catch {}
                Promise.resolve(window.audio).then(audio => {
                    if (!audio) return;
                    if (v) {
                        try { audio.startMusic("ambient_pad"); } catch {}
                    } else {
                        try { audio.stopMusic(); } catch {}
                    }
                });
            },
        },
    );
}

// --- migrate Rain + Waves into the existing World tab ---
_tab("world")?.controls.push(
    { id: "rain", label: "Rain intensity", hint: "Rainfall strength", type: "slider", min: 0, max: 3, step: 0.05,
      get: () => { try { return world.rain.intensity; } catch { return 0; } },
      set: (v) => { try { world.rain.intensity = v; } catch {} } },
    { id: "waves", label: "Wave amplitude", hint: "Water surface chop", type: "slider", min: 0, max: 1.5, step: 0.02,
      get: () => { try { return waterRenderer.amplitude; } catch { return 0; } },
      set: (v) => { try { waterRenderer.amplitude = v; } catch {} } },
);

// --- NEW Gameplay tab (migrated: Sim / Cinema / OGRE-cam / Entities / FOV / Speed) ---
_schema.push({ id: "gameplay", label: "Gameplay", icon: "🎮", controls: [
    { id: "kaijuGore", label: "Kaiju death gore", hint: "Slain kaiju burst into blood + bone that flings out and fades", type: "toggle",
      get: () => !!_kaijuGoreOn, set: (v) => window.kaijuGore(v) },
    { id: "meshCleanup", label: "Local mesh cleanup on load", hint: "Weld duplicate verts + smooth normals (CPU workers) when meshes load — tidies imported / pipeline-generated assets. Runs in-engine, no network.", type: "toggle",
      get: () => { try { return localStorage.getItem("voxelengine.meshCleanupOnLoad") === "1"; } catch { return false; } },
      set: (v) => { try { localStorage.setItem("voxelengine.meshCleanupOnLoad", v ? "1" : "0"); } catch {} window._meshCleanupForced = !!v; try { window.meshPP?.setEnabled(!!v); } catch {} } },
    { id: "sim", label: "Simulation", hint: "Civ/kaiju world simulation", type: "toggle",
      get: () => simEnabled, set: (v) => { simEnabled = !!v; } },
    { id: "cinema", label: "Cinematics", hint: "Auto-camera on world events", type: "toggle",
      get: () => cinematicsEnabled, set: (v) => { cinematicsEnabled = !!v; try { eventBinder.setEnabled(cinematicsEnabled); } catch {} } },
    { id: "ogreCam", label: "OGRE follow-cam", hint: "Orbit the OGRE when one is alive", type: "toggle",
      get: () => { try { return localStorage.getItem("voxelEngine.ogreCam") === "1"; } catch { return false; } },
      set: (v) => { try { localStorage.setItem("voxelEngine.ogreCam", v ? "1" : "0"); } catch {} try { camera.setMode(v ? "ogre_orbit" : "observer"); } catch {} } },
    { id: "entities", label: "Entity render", hint: "Solid / wireframe / off", type: "select", options: ["solid", "wire", "off"],
      get: () => { try { return entityRenderMode; } catch { return "solid"; } }, set: (v) => { try { setEntityMode(v); } catch {} } },
    { id: "fov", label: "Camera FOV", hint: "Field of view (degrees)", type: "slider", min: 40, max: 110, step: 1,
      get: () => { try { return Math.round(camera.fov * 180 / Math.PI); } catch { return 70; } },
      set: (v) => { try { camera.fov = v * Math.PI / 180; } catch {} } },
    { id: "camSpeed", label: "Camera speed", hint: "Fly speed", type: "slider", min: 5, max: 80, step: 1,
      get: () => { try { return camera.moveSpeed; } catch { return 20; } }, set: (v) => { try { camera.moveSpeed = v; } catch {} } },
]});

// --- NEW Terrain tab (erosion + flooding — relocated from the old panel) ---
let eroRadius = 48, eroDrops = 18000, flMode = "Lake", flLevel = 12, flVolume = 4000, flRadius = 64;
// v495 — animated flooding: a gated interval driver ticks the conserving water
// flow (window.flood.updateFlow). Off by default; only runs while toggled on.
let floodFlowRate = 3, _floodTimer = null;
// v505 — river driver: springs feed water that flows + carves a channel. Gated OFF.
let riverCarve = 0.4, _riverTimer = null;
const _riverTick = () => { try { window.flood?.pumpSprings?.(1); window.flood?.updateFlow?.(0.1, { flowRate: floodFlowRate, carveChance: riverCarve }); } catch {} };
const _setRiver = (on) => { if (on && !_riverTimer) _riverTimer = setInterval(_riverTick, 150); else if (!on && _riverTimer) { clearInterval(_riverTimer); _riverTimer = null; } };
const _floodTick = () => { try { window.flood?.updateFlow?.(0.1, { flowRate: floodFlowRate }); } catch {} };
const _setFloodFlow = (on) => {
    if (on && !_floodTimer) _floodTimer = setInterval(_floodTick, 120);
    else if (!on && _floodTimer) { clearInterval(_floodTimer); _floodTimer = null; }
};

// v516 — waterfall driver: scan near the camera for water spilling over edges
// and emit the falling sheet + mist. Read-only (no voxel writes). Gated OFF.
let waterfallR = 36, _waterfallTimer = null;
const _waterfallTick = () => { try { window._waterfallSys?.scan?.(Math.round(camera.position.x), Math.round(camera.position.z), { radius: waterfallR }); } catch {} };
const _setWaterfalls = (on) => { if (on && !_waterfallTimer) _waterfallTimer = setInterval(_waterfallTick, 180); else if (!on && _waterfallTimer) { clearInterval(_waterfallTimer); _waterfallTimer = null; } };

// v516 — rain runoff driver: while it's raining/storming, sprinkle water onto
// the terrain near the camera and run the flow sim so rivers swell + lowlands
// flood; when the sky clears, evaporate the shallow puddles so it recedes.
// Reads the live weather state each tick. Gated OFF (opt-in).
let rainDrops = 26, _rainHydroTimer = null;
const _rainHydroTick = () => {
    try {
        const st = (typeof weatherSystem !== "undefined" ? weatherSystem.state : null);
        const wet = (st === "rain" || st === "storm");
        const cxr = Math.round(camera.position.x), czr = Math.round(camera.position.z);
        if (wet) { window.flood?.rainfall?.(cxr, czr, { drops: rainDrops, radius: 60 }); window.flood?.updateFlow?.(0.1, { flowRate: 3 });
                   if (Math.random() < 0.015) { try { window.flashFlood?.({ volume: 3000 }); } catch {} } }   // v519 — storm surge
        else { window.flood?.evaporateShallow?.(cxr, czr, { radius: 90, chance: 0.12 }); }
    } catch {}
};
const _setRainHydro = (on) => { if (on && !_rainHydroTimer) _rainHydroTimer = setInterval(_rainHydroTick, 220); else if (!on && _rainHydroTimer) { clearInterval(_rainHydroTimer); _rainHydroTimer = null; } };

// v517 — current viz: spawn drifting foam flecks on the fastest moving water
// cells near the camera so the flow DIRECTION is visible. Read-only; needs
// active flow (river / gush / rain). Gated OFF.
let _currentVizTimer = null;
const _currentVizTick = () => {
    try {
        const gp = window.gpuParticles; if (!gp?.spawn || !window.flood?.currentSamples) return;
        const cxr = Math.round(camera.position.x), czr = Math.round(camera.position.z);
        const samples = window.flood.currentSamples({ centerX: cxr, centerZ: czr, radius: 40, max: 50, minSpeed: 0.4 });
        for (const s of samples) {
            gp.spawn({
                x: s.x + 0.5 + (Math.random() - 0.5) * 0.5, y: s.y + 0.6, z: s.z + 0.5 + (Math.random() - 0.5) * 0.5,
                vx: s.vx * 2.2, vy: 0.3 + Math.random() * 0.3, vz: s.vz * 2.2,
                life: 0.55 + Math.random() * 0.3, size: 0.32,
                r: 0.95, g: 0.98, b: 1.0, shape: 4,        // soft white foam fleck
            });
        }
    } catch {}
};
const _setCurrentViz = (on) => { if (on && !_currentVizTimer) _currentVizTimer = setInterval(_currentVizTick, 160); else if (!on && _currentVizTimer) { clearInterval(_currentVizTimer); _currentVizTimer = null; } };

// v530 — watershed: snowmelt feeds streams that flow downhill, pool into lakes,
// overflow toward the sea (mass-conserving flow finds its level), and the
// material rivers carve settles as deltas / silt where the water slows. Opt-in
// (it carves terrain + costs CPU); ties the hydrology arc together.
let _watershedTimer = null;
const _watershedTick = () => {
    const fl = window.flood; if (!fl) return;
    try {
        const cx = Math.round(camera.position.x), cz = Math.round(camera.position.z);
        fl.snowmelt(cx, cz, { radius: 30, chance: 0.06, max: 50 });        // snowcaps feed streams
        fl.updateFlow(0.2, { flowRate: 4, carveChance: 0.05 });            // flow finds its level + cuts channels
        fl.depositSediment(cx, cz, { radius: 44, max: 30 });               // deltas / silt where it slows
    } catch (e) {}
};
const _setWatershed = (on) => { if (on && !_watershedTimer) _watershedTimer = setInterval(_watershedTick, 240); else if (!on && _watershedTimer) { clearInterval(_watershedTimer); _watershedTimer = null; } };
settings1({ _schema, _setFloodFlow, _setRiver, _setWatershed, main, mountLocalMlxPanel, populateModels });

// --- NEW Lava tab (viscous flow + cool-to-rock + water freeze + glow + player burn) ---
// Voxel ids inline (main.js has no VOXEL enum import): LAVA=12, STONE=1, RUBBLE=7.
let lavaParams = { flowRate: 2, viscosity: 0.5, coolSeconds: 8, coolTarget: 7, waterCool: true };
let lavaDmgOn = true, lavaDmgAmt = 6, _lavaTimer = null, _lavaLastDmg = 0;
const _applyLavaParams = () => { try { window.lava?.setParams?.(lavaParams); } catch {} };
const _lavaTick = () => {
    try { window.lava?.update?.(0.12); } catch {}
    if (!lavaDmgOn) return;
    try {
        const p = camera.position;
        if (world.voxelAt(Math.round(p.x), Math.round(p.y), Math.round(p.z)) === 12) {
            const now = performance.now();
            if (now - _lavaLastDmg > 500) { playerEnergy?.applyDamage?.(lavaDmgAmt); _lavaLastDmg = now; }
        }
    } catch {}
};
const _setLavaEnabled = (on) => {
    _applyLavaParams();
    if (on && !_lavaTimer) _lavaTimer = setInterval(_lavaTick, 120);
    else if (!on && _lavaTimer) { clearInterval(_lavaTimer); _lavaTimer = null; }
};
settings2({ _applyLavaParams, _clientKind, _DEMO_PLAY_PC_ONLY, _schema, _setCurrentViz, _setLavaEnabled, _setRainHydro, _setWaterfalls, _setWatershed, camera, DEMO_MODES, DEMO_PLATFORMS, demoManager, lavaParams, lightningStrike, main, pickStrike, renderer, underwaterFx, waterRenderer, weatherSystem, world });

// v506 — earthquake camera shake (transient offset undone each tick, so no drift
// and player movement during the shake is preserved). Approximate; races the
// render loop slightly but the offsets are tiny.
let _shakeTimer = null, _shakeOff = { x: 0, y: 0, z: 0 }, _shakeEnd = 0, _shakeSecs = 1, _shakeMag = 0.4;
const _nowMs = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
const _quakeShake = (seconds = 1, mag = 0.4) => {
    _shakeSecs = seconds; _shakeMag = mag; _shakeEnd = _nowMs() + seconds * 1000;
    if (_shakeTimer) return;
    _shakeTimer = setInterval(() => {
        try { camera.position.x -= _shakeOff.x; camera.position.y -= _shakeOff.y; camera.position.z -= _shakeOff.z; } catch {}
        const now = _nowMs();
        if (now >= _shakeEnd) { _shakeOff = { x: 0, y: 0, z: 0 }; clearInterval(_shakeTimer); _shakeTimer = null; return; }
        const k = Math.max(0, (_shakeEnd - now) / (_shakeSecs * 1000));
        const a = _shakeMag * k;
        _shakeOff = { x: (Math.random() - 0.5) * a, y: (Math.random() - 0.5) * a * 0.6, z: (Math.random() - 0.5) * a };
        try { camera.position.x += _shakeOff.x; camera.position.y += _shakeOff.y; camera.position.z += _shakeOff.z; } catch {}
    }, 16);
};
settings3({ _schema, applySettingsValue, bridge, camera, createMiniTab, DEMO_MODES, demoManager, describeSettingsSchema, fpsAutopilot, fpsShooter, gfxSettings, main, renderer, SettingsHub, spectatorCast, weatherSystem });

// Round 216 — Bots + multithreaded pathfinding.
const botPathfinderPool = new BotPathfinderPool({
    world,
    waterLevel: 8,
});
// Round 239 — expose so PerfDashboard's late-bind block (constructed
// earlier with null) can pick it up via queueMicrotask / setTimeout.
window.botPathfinderPool = botPathfinderPool;
const botManager = new BotManager({
    router, world, ecsWorld: window.ecsWorld ?? null,
    particles,
    fpsShooter,
    pathfinderPool: botPathfinderPool,
    kpop,
    assetLoader,
});
// Round 252 — patch botManager into FPSShooter so boss enrage can call
// botManager._boost on the angry bot
fpsShooter.botManager = botManager;
// Cave dwellers: small bots that lurk in carved cave voids. The spawn-point finder is pure (world/caveDwellerSpawns.js);
// the spawn callback drops a bot at the cave FLOOR using BotManager's explicit-y path (so it stays underground, not snapped
// to the surface). Conservative by default — a couple every ~18s near the player; toggle with caveDwellerSpawner.enabled.
// At most 12 live at once (Keith, 2026-12-28): without a limit there were 60 after nine minutes and each frame was slower for it
// (docs/stray-slow-frames.md). When full, one more than 80 blocks away leaves for each that comes near.
const caveDwellerSpawner = new CaveDwellerSpawner(
    world,
    (x, y, z) => { try { return botManager.spawn({ x, y, z, kind: "bot_grunt" }) || false; } catch (e) { return false; } },
    { radius: 40, budget: 2, intervalMs: 18000, minDepth: 3, max: 12, farOff: 80,
      whereIs: (bot) => (botManager.bots.get(bot.entityId) === bot ? bot : null), leave: (bot) => botManager.despawn(bot.entityId) }
);
if (typeof window !== "undefined") window.caveDwellerSpawner = caveDwellerSpawner;
// Round 254 — patch botManager into KaijuSandbox so it can spawn
// tanks + planes during city-destruction game mode
kaijuSandbox.botManager = botManager;
// Round 274 — wire botManager + ecsWorld into KaijuManager so the
// absorb mechanic can push live render-scale updates to the kaiju's
// bot wrapper when its tier changes.
kaijuManager.botManager = botManager;
kaijuManager.ecsWorld   = window.ecsWorld ?? null;
// And the reverse — BotManager needs the kaijuManager so when a
// kaiju-derived bot fires an attack we can read its absorb tier
// from the wrapping kaiju and apply mega-attack scaling.
botManager.kaijuManager = kaijuManager;
// Round 280 — throw cinematic. Off by default (kaiju throws happen
// frequently in big battles, constant camera takeover would be
// disorienting). Toggle with cinematicCam.enable() in the console.
const { ThrowCinematic } = await import("./render/ThrowCinematic.js");
const throwCinematic = new ThrowCinematic({ camera });
kaijuManager.throwCinematic = throwCinematic;
window.cinematicCam = throwCinematic;
// Round 298 — also expose as window.throwCinematic for any external
// callers/console muscle-memory expecting the older global name.
window.throwCinematic = throwCinematic;
console.log("[ThrowCinematic] ready — toggle with cinematicCam.enable() / .disable() / .toggle()");
// Round 258 — patch fpsShooter (TDZ-safe). KaijuSandbox.start() patches
// fpsShooter.takeDamage to route through sandbox.takeDamage when active.
kaijuSandbox.fpsShooter = fpsShooter;

// Round 255 — turret defense for OGRE waves. Each new wave spawns
// bot_turret entities at the arena's defender slots. The turrets
// fire at the OGRE/kaijus during the wave. Cleared on next wave
// start (despawn previous before placing new).
let _ogreTurretIds = [];
ogreScenario._onWaveSpawned = (waveNumber, arena) => {
    if (!arena?.placeTurrets) return;
    // Clear previous wave's turrets
    for (const id of _ogreTurretIds) {
        try {
            if (botManager?.bots?.has(id)) botManager._onBotKilled(id);
        } catch {}
    }
    _ogreTurretIds = [];
    // Place new turrets. Count scales with wave: 4 base + 1 per 3 waves.
    const maxTurrets = Math.min(8, 4 + Math.floor(waveNumber / 3));
    const ids = arena.placeTurrets({
        botManager, fpsShooter,
        maxTurrets,
        groundY: 5,    // typical OGRE arena ground level
        models: window._libDefenderModels,   // v1374 — downloaded civDefender bodies
    });
    _ogreTurretIds = ids || [];
    console.log(`[OgreArena] wave ${waveNumber}: ${_ogreTurretIds.length} turrets deployed`);
};
// Task #85 -- the raw manager, not just the wrapped window.bots API below: lets a caller (console, or a
// live Playwright test) read an individual bot's own x/y/z/vy/onGround, matching how window.splatScene and
// window.rigSystem already expose their own internals rather than only a curated subset.
window._botManager = botManager;
window.bots = {
    spawnAtPlayer: (opts) => botManager.spawnAtPlayer(opts || {}),
    spawn: (opts) => botManager.spawn(opts || {}),
    despawn: (id) => botManager.despawn?.(id),       // round 273 — demos that despawn their own bots
    clear: () => botManager.clear(),
    count: () => botManager.count(),
    stats: () => botManager.getStats(),
    poolStats: () => botPathfinderPool.getStats(),
    specFor: (kind) => botManager.specFor?.(kind),   // round 273 — read voice/color/speech config
    kinds: () => Object.keys(botManager._kindRegistry || botManager.BOT_KINDS || {}),
    spawnFromLastLevel: async (opts) => {
        const layout = ollamaLevelGen?._lastLevel;
        if (!layout) { console.warn("[bots] no WAD level loaded; call ollamaLevel.generate() first"); return null; }
        return await botManager.spawnFromLayout(layout, opts || {});
    },
    // Round 226 — mini-boss spawn (test from console)
    spawnMiniboss: async () => {
        const layout = ollamaLevelGen?._lastLevel;
        if (!layout) { console.warn("[bots] no WAD level loaded"); return null; }
        return await botManager.spawnMiniboss(layout);
    },
    listBots: () => botManager.listBots(),
};
console.log("[BOTS] type 'bots.spawnAtPlayer()' / 'bots.spawnFromLastLevel()' / 'bots.spawnMiniboss()' in console");

// Round 226 — automatic mini-boss spawn on every Nth level. Hooked
// via a wrapper around fpsShooter.start so it fires after bots have
// already populated the layout. BOSS_LEVEL_INTERVAL = 3 means levels
// 3, 6, 9, 12, ... each get a single mini-boss in the exit room.
// Override window._fpsBossInterval to change cadence.
const _origFpsStartForBoss = fpsShooter.start.bind(fpsShooter);
fpsShooter.start = async function(opts = {}) {
    const r = await _origFpsStartForBoss(opts);
    const interval = window._fpsBossInterval || 3;
    if (fpsShooter.levelNumber > 0 &&
        fpsShooter.levelNumber % interval === 0 &&
        ollamaLevelGen?._lastLevel) {
        // Brief delay so the dungeon lore overlay has time to land first
        setTimeout(async () => {
            try {
                await botManager.spawnMiniboss(ollamaLevelGen._lastLevel);
                console.log(`[FPS] LV ${fpsShooter.levelNumber} — mini-boss spawned`);
            } catch (e) {
                console.warn("[FPS] miniboss spawn failed:", e?.message ?? e);
            }
        }, 1400);
    }
    return r;
};

// Round 231 — mid-fight boss phase shifts. When the mini-boss drops
// to 50% HP, it teleports to a different room and spawns 3 kaiju
// minions where the player is. The boss is invulnerable while
// minions are alive. Clear them all to expose the boss again.
const bossPhaseManager = new BossPhaseManager({
    fpsShooter, botManager, ollamaLevelGen,
    camera,
    kpop,
    audio: audio?.audio ?? null,
    ecsWorld: window.ecsWorld ?? null,
});
window.bossPhase = {
    phase: () => bossPhaseManager.getPhase(),
    stats: () => bossPhaseManager.getStats(),
};
console.log("[BOSS-PHASE] type 'bossPhase.phase()' or '.stats()' to inspect");

// Round 235 — vision modes. Press V (during FPS) to cycle through
// normal / night-vision / flashlight / heat / x-ray / soul-tracker.
// Each mode applies a canvas CSS filter and/or a HUD overlay.
//   heat/xray/soul show enemies (and pickups for xray) on a compass
//   strip projected from camera yaw, so you can see things through
//   walls. flashlight darkens the world and gives a transparent cone
//   at screen center.
const visionModes = new VisionModes({
    camera, fpsShooter, ollamaLevelGen,
});
// Round 244 — patch back-ref so health pickups can refill the vision
// battery (matches the spaceSuit/kaijuMode/swimMode back-ref pattern)
fpsShooter.visionModes = visionModes;
window.vision = {
    set:    (m) => visionModes.set(m),
    cycle:  () => visionModes.cycle(),
    current: () => visionModes.current(),
    list:   () => visionModes.listModes(),
};
console.log("[VISION] press V during FPS to cycle modes. console: vision.set('heat'|'xray'|'night_vision'|...)");

// Round 232 — pressure-plate spawn_bots action delegates to
// BotManager.spawn so FPSShooter doesn't have to know about it.
// Spawns 2-3 kaiju-or-grunt bots at the target xz (or near plate if
// no target). Mix of kinds for ambush variety.
fpsShooter.onPlateAction(({ action, target, plate }) => {
    if (action !== "spawn_bots") return;
    const tx = target?.x ?? plate.x;
    const tz = target?.z ?? plate.z;
    const layout = ollamaLevelGen?._lastLevel;
    // If target.roomId is given, spawn at that room's center instead
    let spawnX = tx, spawnZ = tz;
    if (target?.roomId && layout?.rooms) {
        const room = layout.rooms.find(r => r.id === target.roomId);
        if (room) { spawnX = room.x + room.w/2; spawnZ = room.z + room.d/2; }
    }
    const ambushKinds = ["bot_grunt", "bot_grunt", "bot_kaiju_hell", "bot_kaiju_cave"];
    const count = 2 + Math.floor(Math.random() * 2);   // 2 or 3
    for (let i = 0; i < count; i++) {
        const off = (Math.random() - 0.5) * 4;
        const kind = ambushKinds[Math.floor(Math.random() * ambushKinds.length)];
        botManager.spawn({ x: spawnX + off, z: spawnZ + off, kind });
    }
    console.log(`[plate] spawn_bots → ${count} bots at (${spawnX.toFixed(1)}, ${spawnZ.toFixed(1)})`);
});

// Round 217 — WadMap companion + replay.
const wadMap = new WadMap({
    camera, ollamaLevelGen, fpsShooter, botManager,
    bridge,
    kaijuManager, civManager,   // v446 — always-on radar markers
});
playing3({ demoManager, ollamaLevelGen, wadMap });

// Round 218 — VoiceCommander. Web Speech Recognition + Web Audio VAD
// indicator. Routes recognized phrases to existing engine APIs:
// "BANG" / "shoot" / "fire" → fps.fire(), "spawn bot" → bots.spawnAtPlayer(),
// "regenerate world" → world.regenerate(), "level <desc>" → ollamaLevel.generate(...).
// Off by default; user opts in via voice.start() from console.
const voiceCommander = new VoiceCommander({
    fps: window.fps,
    bots: window.bots,
    world,
    ollamaLevelGen,
    camera,
    biomeMap,
    kpop,
    fpsShooterInstance: fpsShooter,
});
window.voice = {
    start: () => voiceCommander.start(),
    stop:  () => voiceCommander.stop(),
    toggle:() => voiceCommander.toggle(),
    test:  (t) => voiceCommander.test(t),
    stats: () => voiceCommander.getStats(),
};
console.log("[VOICE] type 'voice.start()' to enable mic command recognition (say BANG to fire)");

// Round 220 — Ollama-generated atmospheric narration on every WAD level
// start. Subscribes to fpsShooter via a wrapper around start(): we keep
// the original method and prepend a lore.narrate(wadLevel) call. The
// narration plays in parallel — KPop TTS + toast + centered overlay
// card — and runs while the level loads, so by the time the player can
// move, the intro fade-out is already underway.
const dungeonLore = new DungeonLore({ ollama, kpop });
window.lore = {
    narrate: (desc) => dungeonLore.narrate(desc),
    recent:  () => dungeonLore.recent(),
    last:    () => dungeonLore.last(),
    setEnabled: (on) => dungeonLore.setEnabled(on),
    stats:   () => dungeonLore.getStats(),
};

// Wrap fpsShooter.start so every WAD level triggers lore. We can't
// modify the FPSShooter source here, so we monkey-patch the instance.
// The original .start is bound to fpsShooter so `this` still resolves
// inside it.
const _origFpsStart = fpsShooter.start.bind(fpsShooter);
fpsShooter.start = async function (opts = {}) {
    const r = await _origFpsStart(opts);
    // Only narrate WAD-generated levels (skip the "no level" / open case)
    if (opts.wadLevel) {
        // Fire-and-forget; don't await — lore is decoration, not blocking
        // Round 222 — pass level number so deeper dungeons get more oppressive narration
        dungeonLore.narrate(opts.wadLevel, fpsShooter.levelNumber).catch(() => {});
    }
    return r;
};
console.log("[LORE] dungeon narrator wired — each new WAD level gets Ollama-generated flavor text");


// Round 101 — second avatar's M2 slot now upgrades to 3D when
// palchat_dog_v1 OBJ arrives via assetLoader (similar pattern to
// HeartbeatAvatar, mirrored in PalChatAvatar's _tryActivate3D path).
// PalChat uses the existing Ollama client to generate two-line
// exchanges (M1 = thoughtful person, M2 = enthusiastic dog), spoken
// through KPop's /kpop/speak (System.Speech, two distinct voices on
// the PowerShell side). PalChatAvatar renders a small side-by-side
// panel above HeartbeatAvatar that animates per character.
// Both off by default — opt in via SettingsPanel "PalChat" toggle.
const palChatAvatar = new PalChatAvatar({
    parent: document.body,
    assetLoader,
    assetName: "palchat_dog_v1",
});
const palChat = new PalChat({
    ollama,
    kpop,
    onLine: (character, text) => palChatAvatar.showLine(character, text),
});
if (typeof window !== "undefined") {
    window.palChat = palChat;
    window.palChatAvatar = palChatAvatar;
}
try {
    if (typeof localStorage !== "undefined" && localStorage.getItem("voxelEngine.palChat") === "1") {
        palChat.setEnabled(true);
        palChatAvatar.setEnabled(true);
    }
} catch (e) { /* private mode */ }
// Round 260 — retire the M1↔M2 PalChatAvatar panel. The dialogue
// system still runs (text + voice), but its visual panel is hidden.
// The new KPop LISTENER panel surfaces speech via the heartbeat pulse
// and (when in glb view) the rigged robot animations.
try {
    if (palChatAvatar?.root) palChatAvatar.root.style.display = "none";
} catch {}

// Round 104 — OGRE crew panel (Weapons / Engine / Scanners). Visible
// only while an OGRE is active on the battlefield. When the panel
// becomes visible, the HeartbeatAvatar + PalChatAvatar are
// temporarily hidden to free their dock slots; when the OGRE dies or
// the scenario ends, the original avatars are restored to whatever
// visibility they had before (PalChat respects its enabled pref;
// HeartbeatAvatar is always visible by default).
const ogreCrewPanel = new OgreCrewPanel({
    parent: document.body,
    ogreScenario,
});
playing4({ assetLoader, CrewCallout, kpop, ogreCrewPanel, ogreScenario, ollama, palChat, palChatAvatar, tamagotchi });


// Civilization panel: lists active civs with name/position/stability,
// click-to-snap-camera to any civ. Reads civManager directly each
// refresh; no event subscription needed since we poll at 4Hz.
const civilizationPanel = new CivilizationPanel({
    parent: document.body,
    civManager,
    camera,
});

// Kaiju panel: parallels civ panel. Shows live kaiju with name,
// state (spawning/seeking/engaging/dying), target civ name, energy.
// Click row → snap camera to kaiju.
const kaijuPanel = new KaijuPanel({
    parent: document.body,
    kaijuManager,
    civManager,
    camera,
});

// Round 18 — asset menu: shows what GLBs are loaded, what kaiju
// kinds + civ styles bind to which assets, and lets the user
// override bindings via dropdowns.
const assetMenu = new AssetMenu({
    parent: document.body,
    assetLoader,
    modLoader: undefined,    // patched in below after ModLoader exists
});
playing5({ applyDemoMenus, assetMenu, bridge, camera, cameraPanel, canvas, CarrySpawn, civilizationPanel, demoManager, demoMenu, DeviceGravity, Dock, GlobalPicker, highlight, installBallConsoleHook, InstallPanel, kaijuPanel, mountAgentCookiePanel, mountAssetSpawnPanel, mountBooklorePanel, mountComicPanel, mountGithubPanel, mountHaInfoPanel, mountPrintingPressPanel, mountRokuRemotePanel, mountSandboxScenePanel, mountShieldDebugPanel, mountTerrainBrushPanel, ndcToWorldRay, PickerInput, renderBridge, router, selectionHighlight, setDemoMenuRefs, world });

// Round 19 — scatter trees across the spawn region. Deterministic
// placement (seed 1337) means the forest stays in the same spots
// across reloads. Trees are ECS mesh entities; if tree_oak.glb /
// tree_palm.glb exist they render as textured meshes, otherwise the
// cube fallback shows green/tan placeholders.
const treeSpawner = new TreeSpawner({
    world,
    router,
    biomeMap,                  // Round 29 — biome-aware placement
    seed:   1337,
    count:  60,
    region: 140,
    center: { x: 0, z: 30 },
});
// v624 — gate boot-time tree spawn by autostart demo. The TreeSpawner has its
// own world.onRegenerate hook (since v550) that respects `_demoWantsTerrain`,
// but that only fires AFTER the boot demo activates. At boot the spawner ran
// unconditionally — 60 trees scattered across the world before any demo got
// a chance to declare it didn't want them. The despawn-then-respawn path works
// fine for demo SWITCHES but leaves a window where boot-spawned trees can
// leak into a clean-mode demo if the demo activation is debounced. Easier:
// don't spawn at all if the autostart demo is in LEAN_BOOT_DEMOS.
try {
    let _want = "blank_sandbox";
    try { const a = localStorage.getItem("voxelengine.autostart"); if (a) _want = a; } catch {}
    if (!LEAN_BOOT_DEMOS.has(_want)) {
        treeSpawner.spawn();
    } else {
        console.log(`[main] lean boot ("${_want}") — skipped initial treeSpawner.spawn(). Trees will appear on demo switch to a terrain demo via the onRegenerate hook.`);
    }
} catch (e) {
    // If anything goes wrong, fall back to spawning so terrain demos work
    treeSpawner.spawn();
}
kaijuManager.treeSpawner = treeSpawner;
// v690 — expose treeSpawner globally so the SETTINGS "Sprite trees" toggle
// can find and respawn the forest when the mode flips.
if (typeof window !== "undefined") window._treeSpawner = treeSpawner;

// v690 — Sprite-tree mode. Per-entity-kind opt-in (toggle in Settings →
// Graphics). When enabled, treeSpawner registers 2D billboards via
// window._spriteBillboards instead of 3D mesh entities — and the
// existing wadBillboardRenderer (originally built for Doom WAD sprites)
// draws them as camera-facing alpha-tested quads with NEAREST filtering.
// Kaiju / civ / other entities stay 3D for mixed-mode look (think
// Octopath Traveler — 3D terrain + 2D characters).
//
// Boot order:
//   1. Read the persisted toggle from localStorage.
//   2. Expose ensureBillboardManager()-backed window._spriteBillboards
//      so the tree spawner has a target.
//   3. If the toggle is on, preload PNGs in the background. The spawner
//      will use whatever sprites are registered by the time it spawns.
//   4. If the toggle flips on later (via Settings), the SettingsHub
//      action calls preloadTreeSprites() + treeSpawner.respawn() to
//      reload everything from scratch in sprite mode.
try {
    const _spriteMod = await import("./gpu/spriteBillboardLoader.js");
    const _bm = _spriteMod.ensureBillboardManager();
    window._spriteBillboards = _bm;
    window._preloadTreeSprites = _spriteMod.preloadTreeSprites;
    let _on = false;
    try { _on = localStorage.getItem("voxelengine.spriteTrees") === "1"; } catch {}
    window._spriteTreesEnabled = _on;
    if (_on) {
        // Fire-and-forget — preload finishes before the user usually
        // switches demos. If the tree spawner has already run by the
        // time preload finishes, the next regen picks up the sprites.
        _spriteMod.preloadTreeSprites().then(n => {
            console.log(`[main] sprite-trees ON — ${n} sprites ready`);
            // Respawn now that sprites are loaded, so the user sees them
            // immediately instead of after the next demo switch.
            try { treeSpawner.spawn?.(); } catch {}
        });
    }
    // v697 — Sprite animation round 2 debug command. Animated billboards
    // are now first-class (BillboardManager.setAnimation + .update tick
    // every render frame). The console command spawns a 4-frame torch
    // flicker at the camera's current position. Despawn via the returned id.
    //
    //   window.spriteAnim.torch();           // spawn at camera
    //   window.spriteAnim.torch({fps: 12});  // faster
    //   window.spriteAnim.despawn(id);       // remove
    //   window.spriteAnim.list();            // current animated billboards
    //
    // TODO (future round — auto-gen sprites): wire a `window.spriteAnim.generate(
    // {prompt, frames})` that posts to /diffuser/generate (when that endpoint
    // exists) or submits a Kaggle z_image job per frame, then registers the
    // resulting PNGs as a sprite-sheet. Today, the building blocks exist
    // (z_image template, /diffuser/launch) but the glue endpoint and UI flow
    // are absent. Tracking as a separate queue item.
    const torchSheetUrl = "/textures/sprites/effects/torch_sheet.png";
    let _torchReady = null;
    async function _ensureTorchSheet() {
        if (_torchReady) return _torchReady;
        _torchReady = _spriteMod.registerSpriteSheet({
            name: "torch", url: torchSheetUrl, frameCount: 4,
        }).catch(e => { console.warn("[spriteAnim] torch sheet load failed:", e?.message); _torchReady = null; return null; });
        return _torchReady;
    }
    window.spriteAnim = {
        async torch(opts = {}) {
            const letters = await _ensureTorchSheet();
            if (!letters) { console.warn("[spriteAnim] sheet not loaded"); return -1; }
            // Place at the camera by default (visible immediately)
            const x = opts.x ?? (typeof camera !== "undefined" ? camera.position.x : 0);
            const y = opts.y ?? (typeof camera !== "undefined" ? camera.position.y - 1 : 0);
            const z = opts.z ?? (typeof camera !== "undefined" ? camera.position.z - 3 : 0);
            const id = _spriteMod.spawnAnimatedSpriteBillboard({
                name: "torch",
                frames: letters,
                fps: opts.fps ?? 8,
                x, y, z, scale: opts.scale ?? 2,
            });
            console.log("[spriteAnim] torch spawned, id =", id);
            return id;
        },
        // v699 — auto-gen sprites via local OllamaDiffuser bridge.
        //   await window.spriteAnim.generate({prompt: "a pixel-art skeleton, side view", frames: 4, spawn: true});
        async generate(opts = {}) {
            const source = opts.source || "local";
            if (source === "local") {
                console.log("[spriteAnim] generating via local diffuser, frames=" + (opts.frames || 1) + " — this can take 15-30s per frame");
                const r = await _spriteMod.generateSpriteLocal({
                    prompt: opts.prompt,
                    name:   opts.name,
                    frames: opts.frames ?? 1,
                    fps:    opts.fps ?? 4,
                    width:  opts.width  ?? 512,
                    height: opts.height ?? 512,
                    seed:   opts.seed,
                    spawn:  opts.spawn !== false,
                    spawnAt: opts.spawnAt || (typeof camera !== "undefined" ? {
                        x: camera.position.x,
                        y: camera.position.y - 1,
                        z: camera.position.z - 3,
                        scale: opts.scale ?? 2,
                    } : null),
                });
                console.log("[spriteAnim] generated " + r.frames.length + " frame(s) of '" + r.name + "' in " + r.took_ms + "ms, billboard id=" + r.id);
                return r;
            }
            if (source === "kaggle") {
                console.log("[spriteAnim] submitting " + (opts.frames || 1) + " Kaggle z_image job(s) — first-run takes 15-25 min unless z_image has a cached dataset");
                const r = await _spriteMod.generateSpriteKaggle({
                    prompt: opts.prompt,
                    name:   opts.name,
                    frames: opts.frames ?? 1,
                    seed:   opts.seed,
                    width:  opts.width,
                    height: opts.height,
                    steps:  opts.steps,
                });
                console.log("[spriteAnim] submitted:", r.submits);
                console.log("[spriteAnim] track progress in Kaggle Lab; PNGs land in GPU_Assets/ when done. Auto-assemble-to-sheet TBD.");
                return r;
            }
            throw new Error("[spriteAnim] unknown source: " + source + " (use 'local' or 'kaggle')");
        },
        // v699 — load an 8-direction sprite sheet and spawn a billboard
        // with auto-rotation (rot updated each frame based on camera angle).
        async make8Dir({ name, url, frameCount = 1, x = 0, y = 0, z = 0, scale = 1, facing = 0, fps = 4 }) {
            const { frames } = await _spriteMod.registerSpriteSheet8Dir({ name, url, frameCount, rotCount: 8 });
            const id = _spriteMod.spawnSpriteBillboard({ name, frame: frames[0], rot: "1", x, y, z, scale });
            _bm.setFacing(id, facing);   // entity's "forward" direction in world space
            if (frames.length > 1) _bm.setAnimation(id, { frames, fps, loop: true });
            console.log("[spriteAnim] 8-dir sprite '" + name + "' id=" + id + " (turn the camera to see rotation change)");
            return id;
        },
        // v700 — open the Generate Sprite UI panel (the discoverable wrapper
        // around generate/assemble). Single shared panel instance per call.
        async panel() {
            const mod = await import("../ui/spriteGenPanel.js");
            if (!this._panel) this._panel = mod.mountSpriteGenPanel();
            this._panel.open();
            return this._panel;
        },
        setFacing(id, yaw) { _bm.setFacing(id, yaw); },
        despawn(id) { try { _spriteMod.despawnSpriteBillboard(id); } catch (e) { console.warn(e); } },
        list() { return _bm.list().filter(b => _bm._animState?.has?.(b.id)); },
    };
    // v701 — discoverable minitab for the sprite gen panel. Sits on the
    // bottom edge to the right of PERFORMANCE (left:340). Same lcars-minitab
    // class + edge-bottom + cyan color as the other bottom-row entries.
    // Layout: STATUS(140) PS LOG(240) PERFORMANCE(340) SPRITE GEN(440)
    try {
        const tab = document.createElement("div");
        tab.className = "lcars-minitab edge-right color-cyan";   // v1573 — moved from bottom-left to the right rail
        tab.style.bottom = "auto";
        tab.style.left = "auto";
        tab.style.top = "auto";
        tab.style.right = "auto";
        tab.textContent = "▲ SPRITE GEN";
        tab.title = "Generate animated sprites from a text prompt (local OllamaDiffuser or Kaggle)";
        tab.addEventListener("click", async () => {
            try {
                if (!window.spriteAnim) return;
                await window.spriteAnim.panel();
            } catch (e) { console.warn("[spriteGen] panel open failed:", e?.message); }
        });
        document.body.appendChild(tab);
    } catch (e) { console.warn("[spriteGen] minitab mount failed:", e?.message); }
} catch (e) {
    console.warn("[main] sprite-billboard loader unavailable:", e?.message);
}

// Round 191 — Idle CPU workers. While GPU is busy with Ollama/diffuser/
// Trellis, the CPU sits mostly idle. The IdleScheduler runs registered
// background tasks during browser idle frames (requestIdleCallback).
// Four shipped: rock densifier, cellular automata (debug overlay),
// mesh decimator (auto-LOD on Trellis output), biome-edge decor.
//
// Disable individually via localStorage:
//   voxelengine.idleDensifier   = "0"
//   voxelengine.idleAutomata    = "0"
//   voxelengine.idleDecimator   = "0"
//   voxelengine.idleBiomeDecor  = "0"
// Disable whole scheduler:
//   voxelengine.idleScheduler   = "0"
(async () => {
    try {
        if (localStorage.getItem("voxelengine.idleScheduler") === "0") return;
        const { IdleScheduler }   = await import("./engine/IdleScheduler.js");
        const idleMod             = await import("./engine/idleTasks.js");
        const { createIdleWorkersHUD } = await import("./ui/idleWorkersHUD.js");

        // Re-implement the surface-top probe TreeSpawner uses, so tasks
        // that need a ground height share one code path.
        const terrainTop = (x, z) => {
            const get = world.voxelAt
                ? (xx, yy, zz) => world.voxelAt(xx, yy, zz)
                : world.getVoxel
                    ? (xx, yy, zz) => world.getVoxel(xx, yy, zz)
                    : null;
            if (!get) return null;
            for (let y = 60; y >= 0; y--) {
                const v = get(x, y, z);
                if (v !== 0) return { y, material: v };
            }
            return null;
        };

        const ctx = { router, world, biomeMap, assetLoader, terrainTop };
        const scheduler = new IdleScheduler();
        // Round 228 — expose for PerfDashboard
        window.scheduler = scheduler;

        const densifier = idleMod.makeDecorDensifier(ctx);
        const automata  = idleMod.makeVoxelAutomata(ctx);
        const decimator = idleMod.makeMeshDecimator(ctx);
        const biomeDeco = idleMod.makeBiomeEdgeDecor(ctx);
        const postproc  = idleMod.makeMeshPostProcessor(ctx);   // Round 196

        if (localStorage.getItem("voxelengine.idleDensifier")  !== "0")
            scheduler.register(densifier.name, densifier.tick, { label: densifier.label, priority: 2 });
        if (localStorage.getItem("voxelengine.idleAutomata")   !== "0")
            scheduler.register(automata.name,  automata.tick,  { label: automata.label,  priority: 0 });
        if (localStorage.getItem("voxelengine.idleDecimator")  !== "0")
            scheduler.register(decimator.name, decimator.tick, { label: decimator.label, priority: 3 });
        if (localStorage.getItem("voxelengine.idleBiomeDecor") !== "0")
            scheduler.register(biomeDeco.name, biomeDeco.tick, { label: biomeDeco.label, priority: 1 });
        // Round 196 — post-processor at high priority so freshly-arrived
        // Trellis meshes get smoothed before they sit too long unused.
        if (localStorage.getItem("voxelengine.idlePostProcess") !== "0")
            scheduler.register(postproc.name, postproc.tick, { label: postproc.label, priority: 4 });

        const hud = createIdleWorkersHUD(scheduler, { automataCanvas: automata.canvas });
        document.body.appendChild(hud.element);
        // Round 263c — hide the floating bottom-left badge; the worker
        // count is mirrored in the STATUS panel's util row. The detail
        // panel (click to expand) is still constructed, just unattached
        // from a visible badge for now.
        hud.element.style.display = "none";

        // Round 283 — Worker ECG HUD. Tiny floating widget showing
        // pulse activity per Web Worker (chunkMesher, biomeDecor,
        // botPath workers). Auto-hides when no source has registered;
        // auto-shows the moment a worker starts ticking.
        // v708 — mounts INSIDE the PerfHUD panel (dock slot) instead of
        // as a separate free-floating right-edge panel. Falls back to
        // free-floating if PerfHUD isn't around.
        try {
            const ecgMod = await import("./ui/WorkerEcgHud.js");
            const ecg = ecgMod.createWorkerEcgHud();
            window._workerEcg = ecg;
            let docked = false;
            if (perfHUD && typeof perfHUD.dockWorkerEcg === "function" && ecg.element) {
                try { docked = perfHUD.dockWorkerEcg(ecg.element); } catch (e) {
                    console.warn("[WorkerEcgHud] perf-dock failed:", e?.message ?? e);
                }
            }
            if (!docked) {
                // Fallback: original free-floating + draggable behavior
                try {
                    const { makeDraggable } = await import("./ui/draggable.js");
                    if (ecg && ecg.element) {
                        const drag = makeDraggable(ecg.element, { label: "WORKER ECG", storageKey: "workerEcgHud" });
                        drag.attach();
                    }
                } catch (e) {
                    console.warn("[WorkerEcgHud] draggable wrap failed:", e?.message ?? e);
                }
            }
        } catch (e) {
            console.warn("[WorkerEcgHud] failed to mount:", e?.message ?? e);
        }

        // v670 — QUALITY embedded in SETTINGS → Performance. The standalone
        // QualityPresetPanel is no longer mounted; settingsHub reads/writes
        // through the qpMod helpers via _settingsCtx._qualityModule.
        try {
            const qpMod = await import("./ui/QualityPresetPanel.js");
            const { AutoQualityController, deriveTierOrder } = await import("./ai/AutoQualityController.js");
            // v4299 (Level 12) -- the tier ladder's order is DERIVED from the shaders each tier switches on (ai/qualityTiers.mjs).
            // A page has no filesystem, so the knob shaders are fetched once and the reader answers from that.
            try {
                const { KNOB_SHADERS } = await import("./ai/qualityTiers.mjs");
                const texts = {};
                await Promise.all(Object.values(KNOB_SHADERS).flat().map(async (rel) => { try { const r = await fetch("./" + rel); texts[rel] = r.ok ? await r.text() : null; } catch { texts[rel] = null; } }));
                deriveTierOrder((rel) => texts[rel] ?? null);
            } catch (e) { console.warn("[autoQuality] tier order left on the stand-in fallback:", e && e.message); }
            const setBloomHook = (enabled) => {
                if (bloomPass) bloomPass._enabled = !!enabled;
            };
            const autoCtl = new AutoQualityController({
                hooks: { setBloom: setBloomHook },
                targetFps: qpMod.getAutoTargetFps(),
            });
            window.qualityAuto = autoCtl;   // console access
            const qualityHooks = {
                setBloom: setBloomHook,
                // the preset's upscaler mode moves the engine's own Upscaler switch (ui/upscalerSwitch.mjs) -- one setting, two ways in
                setUpscaler: (mode) => { if (window.__swekEngineUpscaler) window.__swekEngineUpscaler.set(mode, { from: "quality-preset" }); },
                startAuto:  () => autoCtl.start(),
                stopAuto:   () => autoCtl.stop(),
                getAutoState: () => autoCtl.state(),
                onAutoTargetChange: (n) => autoCtl.setTargetFps(n),
            };
            // Expose the module + hooks to the settings schema so it can call
            // setPreset(name, hooks) and (set|get)AutoTargetFps directly.
            _settingsCtx._qualityModule = qpMod;
            _settingsCtx._qualityHooks  = qualityHooks;
            window.swekQuality = { set: (name) => qpMod.setPreset(name, qualityHooks), get: () => qpMod.getCurrentPreset(), presets: Object.keys(qpMod.PRESETS) };   // console access, as window.qualityAuto
            // Apply current preset's bloom + start AUTO if persisted as such.
            const startupCfg = qpMod.getPresetConfig();
            if (bloomPass) bloomPass._enabled = !!startupCfg.bloom;
            if (qpMod.getCurrentPreset() === "auto") autoCtl.start();
            console.log(`[quality] embedded in SETTINGS → Performance · startup preset = ${qpMod.getCurrentPreset()}; bloom=${startupCfg.bloom}${qpMod.getCurrentPreset() === "auto" ? `; auto target=${autoCtl.targetFps}fps` : ""}`);
            // v1112 — the Effects tab's saved bloom prefs override the preset
            // default, so an explicit "bloom on" sticks regardless of preset.
            try {
                if (bloomPass) {
                    const bOn = localStorage.getItem("voxelengine.bloom.on");
                    if (bOn !== null) bloomPass._enabled = bOn !== "0";
                    const bi = parseFloat(localStorage.getItem("voxelengine.bloom.intensity"));
                    if (!isNaN(bi)) bloomPass.intensity = bi;
                    const bt = parseFloat(localStorage.getItem("voxelengine.bloom.threshold"));
                    if (!isNaN(bt)) bloomPass.threshold = bt;
                }
            } catch {}
        } catch (e) {
            console.warn("[QualityPanel] failed to mount:", e?.message ?? e);
        }

        // v362 — Voice Translate panel. Chrome Web Speech API for mic
        // + synthesis, LibreTranslate HTTP for text-to-text translation.
        // Mounts hidden until first opened via a console call to make it
        // visible — to keep the default HUD clean. Power users:
        //   window._voiceTranslate.element.style.display = "block"
        try {
            const vtMod = await import("./ui/voiceTranslatePanel.js");
            const vt = vtMod.mountVoiceTranslatePanel();
            if (vt && vt.element) {
                // Default hidden — opt-in feature. Show via window._voiceTranslate.show()
                vt.element.style.display = "none";
                vt.show = () => { vt.element.style.display = "block"; };
                vt.hide = () => { vt.element.style.display = "none"; };
                vt.toggle = () => {
                    const el = vt.element;
                    el.style.display = el.style.display === "none" ? "block" : "none";
                };
            }
            window._voiceTranslate = vt;
            console.log("[VoiceTranslate] mounted hidden — toggle via _voiceTranslate.show() / .toggle()");
        } catch (e) {
            console.warn("[VoiceTranslate] failed to mount:", e?.message ?? e);
        }

        // v363 — OBJ preview slots. Multi-slot card for side-by-side
        // thumbnail comparison. Renders above benchmark overlay (z 8870
        // vs benchmark ~8800). Default hidden; toggle via objSlots.show().
        try {
            const opsMod = await import("./ui/ObjPreviewSlots.js");
            const slots = opsMod.mountObjPreviewSlots({ slotCount: 4, slotSize: 128 });
            if (slots && slots.element) {
                slots.element.style.display = "none";
            }
            window._objSlots = slots;
            console.log("[ObjSlots] mounted hidden — toggle via objSlots.show() / objSlots.toggle()");
        } catch (e) {
            console.warn("[ObjSlots] failed to mount:", e?.message ?? e);
        }

        // v376 — Live Perf HUD. Real-time frame-time graph + top
        // section breakdown. Distinct from engine/PerfDashboard.js
        // (round 228, worker-pool monitor). Default hidden — toggle
        // via perf.show(). Polls frameProfiler at 3 Hz (333ms cadence).
        try {
            const pdMod = await import("./ui/PerfHudLive.js");
            const pd = pdMod.mountPerfDashboard();
            if (pd && pd.element) {
                pd.element.style.display = "none";
            }
            window._perfDashboard = pd;
            console.log("[PerfHud] mounted hidden — toggle via perf.show() / perf.toggle()");
        } catch (e) {
            console.warn("[PerfHud] failed to mount:", e?.message ?? e);
        }

        // Expose for console pokes / debugging
        window.idleScheduler = scheduler;
        window.idleTasks = { densifier, automata, decimator, biomeDeco, postproc };

        scheduler.start();
        console.log("[idle] scheduler started — 5 background workers registered (click 🧠 Workers bottom-left to view)");

        // Round 214 — atmospheric biome ambience. Per-biome particle
        // streams (snow in tundra, ash in volcano, leaves in jungle,
        // sleet in mountains, dust in plains). Detects player biome
        // transitions and fires KPop toast announcements on entry to
        // each new biome (with cooldown so thin boundaries don't spam).
        try {
            const biomeAmbience = new BiomeAmbience({
                camera,
                biomeMap,
                particles,
                kpop,
                world,
            });
            biomeAmbience.start();
            window.biomeAmbience = biomeAmbience;
            // Register as an idle task so it ticks even when the main
            // render loop is quiet. Particles are spawned at the rate
            // configured per biome.
            scheduler.register("biome_ambience", (deadline) => {
                // Tick at a fixed 60Hz equivalent regardless of frame rate
                biomeAmbience.tick(1 / 60);
                return true;   // always re-schedule
            }, { label: "🌧 biome ambience", priority: 1 });
            console.log("[biomeAmbience] mounted — atmospheric per-biome effects active");

            // v766 — Round 29 biome tour API. Lets the player teleport
            // between biomes or fly a tour through all 5 with a single
            // command (or phone button). Camera, biomeMap, and kpop are
            // all already in scope here.
            try {
                window.biomePainter = biomePainter;   // for biomes.regenerate
                const biomeTour = new BiomeTour({
                    camera: window.camera,
                    biomeMap,
                    world,
                    kpop,
                });
                window.biomes = biomeTour;
                console.log("[biomes] ready — biomes.tour() to fly through all 5 · biomes.goto('volcano') to teleport · biomes.status() · biomes.regenerate({seed:N})");
            } catch (e) {
                console.warn("[biomes] failed to mount tour API:", e?.message || e);
            }
        } catch (e) {
            console.warn("[biomeAmbience] failed to mount:", e?.message || e);
        }

        // Round 284 — RoomAmbience: procedural Web Audio drones per
        // indoor dungeon room kind (stone / wet / hot / open /
        // vacuum / thin). Crossfades when the player walks between
        // rooms. Reads OllamaLevelGenerator._lastLevel.rooms each
        // tick to detect the player's current room.
        try {
            const { RoomAmbience } = await import("./world/RoomAmbience.js");
            const roomAmbience = new RoomAmbience({
                camera,
                ollamaLevelGen,
                audio: window.audioManager ?? null,
                kpop:  window.kpop ?? null,
            });
            roomAmbience.start();
            window.roomAmbience = roomAmbience;
            scheduler.register("room_ambience", (deadline) => {
                roomAmbience.tick(1 / 60);
                return true;
            }, { label: "🔊 room ambience", priority: 1 });
            console.log("[roomAmbience] mounted — procedural per-room ambient drones active");
        } catch (e) {
            console.warn("[roomAmbience] failed to mount:", e?.message || e);
        }

        // Round 286 — ProceduralMusic: adaptive Web Audio score driven
        // by observers on sandbox/boss/mission/room. Three modes
        // (peaceful, tense, epic) with crossfading. Per-dungeon seed
        // from OllamaLevelGenerator's last level varies the melody.
        try {
            const { ProceduralMusic } = await import("./world/ProceduralMusic.js");
            const procMusic = new ProceduralMusic({
                audio: window.audioManager ?? null,
                kaijuSandbox:    kaijuSandbox,
                bossPhase:       window.bossPhase ?? null,
                sandboxGameplay: window.sandboxGameplay ?? null,
                roomAmbience:    window.roomAmbience ?? null,
                seed: (ollamaLevelGen?._lastLevel?.seed) ?? 1337,
            });
            procMusic.start();
            // v1091 — start SILENT. The scheduler below only enables music once a
            // real (known, non-sandbox) demo is active, so the AudioContext resuming
            // on the first click no longer swells the drone in as a "whoosh" on the
            // blank-sandbox boot.
            try { procMusic.setEnabled(false); } catch {}
            window.procMusic = procMusic;
            scheduler.register("proc_music", () => {
                // v997 — the blank-world sandbox stays silent: drop the
                // procedural-music drone there (the AudioContext resuming on
                // the first click is what made it suddenly audible as a whoosh).
                const _cur = window.demoManager?.current?.id;
                if (!_cur || _cur === "blank_sandbox") { try { procMusic.setEnabled(false); } catch {} return true; }
                try { if (!procMusic.enabled) procMusic.setEnabled(true); } catch {}
                procMusic.tick(1 / 60); return true;
            }, {
                label: "🎵 procedural music", priority: 1,
            });
            // Re-seed when a new dungeon is generated so each layout
            // sounds distinct
            try {
                ollamaLevelGen?.onLevelGenerated?.((level) => {
                    if (level?.seed != null) procMusic.setSeed(level.seed);
                });
            } catch {}
            console.log("[procMusic] mounted — type 'procMusic.setMode(\"epic\")' to test");
        } catch (e) {
            console.warn("[procMusic] failed to mount:", e?.message || e);
        }

        // Round 214 — multithreaded biome decoration pool. Spawns a
        // small pool of Web Workers (one per CPU core, capped at 8)
        // that plan biome-specific decoration scattering off the main
        // thread. Result is a ~10× speedup on the 200x200 region
        // decoration pass vs the single-threaded idle task. Runs once
        // at boot, plus re-runs after every world.regenerate() so the
        // landscape stays decorated across demo resets.
        try {
            const decorPool = new BiomeDecorPool({ router, world, biomeMap, seed: WORLD_SEED });
            window.biomeDecorPool = decorPool;
            // v510 — quick control over biome decor (rock/boulder/stump/obelisk/
            // fauna). They render as colored placeholder CUBES until their real
            // meshes are installed; .off() clears + stops them spawning.
            window.decor = {
                off:   () => { decorPool._disabled = true;  try { decorPool.clear(); } catch {} console.log("[decor] off — cleared + won't re-plan"); },
                on:    () => { decorPool._disabled = false; console.log("[decor] on — will re-plan on next pass"); },
                clear: () => { try { decorPool.clear(); } catch {} console.log("[decor] cleared current decor"); },
            };
            _regenDecorPool = decorPool;
            // v622 — initial plan gated by LEAN_BOOT_DEMOS. If the boot demo is
            // lean (blank_sandbox, sandbox, boids, etc.) we skip the initial
            // scatter. Without this gate, the decor pool spawns thousands of
            // tree/rock entities that render as placeholder cubes (because the
            // mesh auto-load was deferred too) — that's the "forest of floating
            // boxes" the user saw. Non-lean demos still get the initial pass.
            let _wantDecorAtBoot = true;
            try {
                let _want = "blank_sandbox";
                try { const a = localStorage.getItem("voxelengine.autostart"); if (a) _want = a; } catch {}
                if (LEAN_BOOT_DEMOS.has(_want)) _wantDecorAtBoot = false;
            } catch {}
            if (_wantDecorAtBoot) {
                // Initial pass — fire and forget; the workers can scatter
                // for the first ~200ms while the rest of init continues.
                decorPool.plan({ region: 200, density: 1.0 }).catch((e) => {
                    console.warn("[biomeDecorPool] initial plan failed:", e?.message ?? e);
                });
                console.log(`[biomeDecorPool] dispatched — workers will scatter biome decorations in parallel`);
            } else {
                console.log(`[biomeDecorPool] mounted but skipped initial plan (lean boot). Run window.decor.on() then world.regenerate() to scatter.`);
            }
        } catch (e) {
            console.warn("[biomeDecorPool] failed to mount:", e?.message || e);
        }

        // Round 214 — console biome inspector. Exposes the biome map
        // so users can query the current world from devtools.
        if (typeof world === "object") {
            world.biomeAt = (x, z) => biomeMap.getBiomeAt(x | 0, z | 0);
            world.biomesNear = (radius = 5) => {
                const cam = camera?.position;
                if (!cam) return null;
                const counts = {};
                for (let dx = -radius; dx <= radius; dx++) {
                    for (let dz = -radius; dz <= radius; dz++) {
                        const b = biomeMap.getBiomeAt(cam.x + dx, cam.z + dz);
                        counts[b] = (counts[b] || 0) + 1;
                    }
                }
                return counts;
            };
        }

        // Round 199 — memory monitoring HUD. Polls bridge /system/stats
        // + browser performance.memory + assetLoader.getAllocationStats().
        // Round 263c — visible badge hidden; memory content is now in
        // the STATUS panel. Click-to-expand detail panel still exists in
        // the DOM, available via console: memoryHUD._badge.click().
        try {
            const { createMemoryHUD } = await import("./ui/memoryHUD.js");
            window.memoryHUD = createMemoryHUD({
                bridgeBaseUrl: (window.assetLoader?.bridgeBaseUrl) || "",
            });
            const memBadge = document.getElementById("memoryHUD-badge");
            if (memBadge) memBadge.style.display = "none";
            console.log("[memoryHUD] mounted — readout in STATUS panel; detail panel still toggleable via memoryHUD._badge.click()");
        } catch (e) {
            console.warn("[memoryHUD] failed to mount:", e?.message || e);
        }

        // Round 192 — register the idle scheduler with the engine
        // perf-mode bus so when the bench engages perf mode for a
        // benchmark, background CPU work stops cleanly until the
        // bench closes.
        try {
            const { enginePerf } = await import("./engine/PerfMode.js");
            enginePerf.register({
                name:   "idleScheduler",
                pause:  () => scheduler.stop(),
                resume: () => scheduler.start(),
            });
        } catch (e) {
            console.warn("[idle] perf-mode wiring failed:", e?.message || e);
        }
    } catch (e) {
        console.warn("[idle] scheduler setup failed:", e?.message || e);
    }
})();

// Round 26 — load mods. Drops in mods/<name>.json files extend
// kaiju kinds, megastructures, asset overrides, etc. Fire-and-
// forget: most mods load within ~50ms; civ/kaiju spawns happen
// seconds later so timing is fine. Promise also held for the asset
// menu UI to refresh once load completes.
const modLoader = new ModLoader();
modLoader.loadAll();
// Patch into asset menu so MODS section appears once mods finish loading
assetMenu.modLoader = modLoader;
modLoader.onChange(() => assetMenu._renderRows());

// ----------------------------------------------------------------------
// INPUT — preserve mouse raycast, add keyboard shortcuts
// ----------------------------------------------------------------------
window.addEventListener("mousedown", (e) => {
    // OGRE arc round 2 — when scenario is active, intercept clicks for
    // unit selection / movement. Cursor is unlocked (no pointer-lock).
    if (ogreScenario.active && ogreScenario.state === "playing" && (e.button === 0 || e.button === 2)) {
        const W = window.innerWidth, H = window.innerHeight;
        const ndcX = (e.clientX / W) * 2 - 1;
        const ndcY = 1 - (e.clientY / H) * 2;
        const tanHalf = Math.tan(70 * Math.PI / 360);
        const aspect  = W / H;
        const cy = Math.cos(camera.yaw),  sy = Math.sin(camera.yaw);
        const cp = Math.cos(camera.pitch), sp = Math.sin(camera.pitch);
        const fwd   = [sy * cp, sp, -cy * cp];
        const right = [cy, 0, sy];
        const up    = [-sy * sp, cp, cy * sp];
        const lx = ndcX * tanHalf * aspect, ly = ndcY * tanHalf, lz = 1;
        let dx = right[0] * lx + up[0] * ly + fwd[0] * lz;
        let dy = right[1] * lx + up[1] * ly + fwd[1] * lz;
        let dz = right[2] * lx + up[2] * ly + fwd[2] * lz;
        const len = Math.hypot(dx, dy, dz) || 1;
        dx /= len; dy /= len; dz /= len;
        ogreScenario.handleClick(camera.position, { x: dx, y: dy, z: dz }, e.button);
        if (e.button === 2) e.preventDefault();
        return;     // don't fall through to voxel carve
    }

    // Observer mode requires pointer-lock (existing behavior). FP
    // mode allows clicks regardless so player can carve while just
    // walking around with mouse-look via drag.
    const allowed = camera.locked || camera.mode === "fp";
    if (!allowed) return;

    // Round 31 — in FP mode, carve costs energy. Skip the click
    // entirely (no raycast even) when the bar can't afford it.
    if (camera.mode === "fp" && !playerEnergy.canCarve()) {
        playerEnergy.tryCarve();   // triggers the denial flash on HUD
        return;
    }

    const hit = raycastVoxel(
        world,
        camera.position,
        camera.getForwardVector
            ? camera.getForwardVector()
            : { x: 0, y: 0, z: -1 }
    );

    lastHit = hit;
    highlight.setTarget(hit);

    if (!hit) return;

    // Charge the energy cost only on a successful hit. In FP mode
    // missed swings are free — feels less punishing than docking
    // every click.
    if (camera.mode === "fp") {
        if (!playerEnergy.tryCarve()) return;
    }

    if (e.button === 0) {
        router.exec({ type: "voxel:set", x: hit.x, y: hit.y, z: hit.z, v: 0 });
    }
    if (e.button === 2) {
        router.exec({
            type: "voxel:set",
            x: hit.x + hit.normal.x,
            y: hit.y + hit.normal.y,
            z: hit.z + hit.normal.z,
            v: 1
        });
    }
});

canvas.addEventListener("contextmenu", (e) => e.preventDefault());

window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    // Don't trigger hotkeys while the user is typing in an input
    // field. R/E/T/1-7 are global shortcuts but should NOT fire while
    // the focus is on the demo prompt textarea, future name fields,
    // or any input element.
    const tgt = e.target;
    if (tgt && (tgt.tagName === "INPUT" ||
                tgt.tagName === "TEXTAREA" ||
                tgt.isContentEditable)) {
        return;
    }
    // Round 10 — spacebar pauses OGRE scenario when active.
    // Round 124 — but Space is the jump key in kaiju_drive mode, so
    // skip the pause if the player is driving a kaiju.
    if ((e.code === "Space" || e.key === " ") && ogreScenario.active && camera.mode !== "kaiju_drive") {
        e.preventDefault();
        ogreScenario.togglePause?.();
        return;
    }
    if (e.code === "KeyH") {
        heatmap.toggle();
        console.log(`[main] heatmap ${heatmap.visible ? "on" : "off"}`);
    } else if (e.code === "KeyR") {
        simEnabled = !simEnabled;
        console.log(`[main] sim ${simEnabled ? "on" : "off"}`);
    } else if (e.code === "KeyE") {
        const next = entityRenderMode === "solid" ? "wire"
                   : entityRenderMode === "wire"  ? "off"
                   :                                "solid";
        setEntityMode(next);
    } else if (e.code === "KeyT") {
        // Cycle: 1×1 → 2×2 → 3×2 → 1×1
        if (tvWall.cols === 1 && tvWall.rows === 1) {
            tvWall.setLayout(2, 2);
        } else if (tvWall.cols === 2 && tvWall.rows === 2) {
            tvWall.setLayout(3, 2);
        } else {
            tvWall.setLayout(1, 1);
        }
        console.log(`[main] TV wall: ${tvWall.cols}×${tvWall.rows}`);
    } else if (e.code === "KeyK" && !e.repeat) {
        // Round 124 — first-person kaiju drive toggle. K enters
        // kaiju_drive mode targeting the nearest live kaiju; pressing K
        // again exits to observer. Camera attaches above the kaiju and
        // input drives its position directly (bypassing AI for that
        // entity). Stamina depletes on sprint/jump; HUD bar shows it.
        if (camera.mode === "kaiju_drive") {
            camera.setKaijuTarget(null);
            camera.setMode("observer");
            console.log("[main] kaiju drive: exited");
        } else {
            // Find nearest live kaiju to current camera position
            let best = null, bestD2 = Infinity;
            for (const k of kaijuManager.kaiju.values()) {
                if (!k.isAlive || !k.isAlive()) continue;
                const dx = k.position.x - camera.position.x;
                const dy = k.position.y - camera.position.y;
                const dz = k.position.z - camera.position.z;
                const d2 = dx * dx + dy * dy + dz * dz;
                if (d2 < bestD2) { bestD2 = d2; best = k; }
            }
            if (!best) {
                console.log("[main] kaiju drive: no live kaiju to drive");
                // Toast if available
                window.toast?.show?.({ text: "No kaiju to drive — spawn one first", color: "#ff6", durationMs: 2500 });
            } else {
                camera.setKaijuTarget(best);
                camera.setMode("kaiju_drive");
                console.log(`[main] kaiju drive: ${best.name} (${best.kind})`);
                window.toast?.show?.({ text: `Driving ${best.name} (${best.kind})`, color: "#9cf", durationMs: 2500 });
            }
        }
    } else if (e.code === "KeyQ" && camera.mode === "fp" && !e.repeat) {
        // Round 41 — Q now fires CURRENT WEAPON (round 31's bolt is the
        // default fist+pistol behavior, now a weapon among many).
        weaponSystem.fire(camera);
    } else if (camera.mode === "fp" && /^Digit[1-8]$/.test(e.code) && !e.repeat) {
        // Round 41 — number keys select weapons (round 42 added chainsaw=6,
        // round 46 added rocket=7 + guided missile=8)
        weaponSystem.selectByIndex(parseInt(e.code.slice(5), 10));
    } else if (e.code === "KeyB" && camera.mode === "fp" && !e.repeat) {
        // v542 — during a CS round, B is the buy key (buys a defuse kit in the
        // buy window). Outside CS, it cycles the big gun mode (Round 41).
        if (csRoundManager.state !== "idle") {
            const r = csRoundManager.buy("kit");
            if (!r.ok) { try { window.kpop?.info?.("CS buy", r.reason); } catch {} }
            return;
        }
        weaponSystem.cycleBigGunMode();
    } else if (e.code === "KeyC" && camera.mode === "fp") {
        // Round 42 — hold C for energy shield
        energyShield.setHeld(true);
    } else if (e.code === "KeyG" && camera.mode === "fp" && !e.repeat) {
        // v536 — during a live CS round, G drops the bomb if the player is
        // carrying it (CS muscle memory). v537 — throws it forward in an arc.
        // Returns false when not carrying, so it falls through to the shop.
        if (csRoundManager.isActive() && _csThrowBomb()) {
            console.log("[CS] bomb thrown");
            return;
        }
        // Round 42 — bounty shop. Only opens if near allied civ.
        const pc = window._playerCombat;
        if (!pc?.allyCivId) {
            console.log("[Shop] no allied civ — press E near a civ first");
        } else {
            // Verify still in range of ally
            const ally = civManager.getAll().find(c => c.id === pc.allyCivId);
            if (!ally?.center) {
                console.log("[Shop] allied civ not found");
            } else {
                const dx = ally.center.x - camera.position.x;
                const dz = ally.center.z - camera.position.z;
                if (Math.hypot(dx, dz) > 12) {
                    console.log(`[Shop] ${ally.name} too far (${Math.hypot(dx,dz).toFixed(1)}u, need <12u)`);
                } else {
                    bountyShop.show();
                }
            }
        }
    } else if (e.code === "KeyE" && camera.mode === "fp") {
        // Round 324 — when CS round is active, E is plant/defuse.
        // Falls through to civ-ally only if no CS round in progress.
        if (csRoundManager.isActive()) {
            csRoundManager.setInteractHeld(true);
            return;
        }
        // Round 39 — ally with nearest civ if within range. Walk up to
        // a civ's center voxel and press E.
        if (playerCombat) {
            const allied = playerCombat.tryAllyFromPosition(camera.position);
            if (allied) {
                console.log(`[player] allied with ${allied.name} (id ${allied.id}) — bounty ${playerCombat.bounty}`);
            } else {
                console.log("[player] no civ within ally range (8u)");
            }
        }
    } else if (e.code === "KeyX" && camera.mode === "fp" && !e.repeat) {
        // Round 40 — emergency eject + nuclear self-destruct
        ejectSequence.trigger();
    } else if (e.code === "KeyV" && camera.mode === "fp" && !e.repeat) {
        // Round #13 Stage C (task board #81) — toggle first/third person.
        const mode = camera.toggleViewMode();
        window.toast?.show?.({ text: mode === "third" ? "Third-person" : "First-person", color: "#9cf", durationMs: 1500 });
    }
});

// Round 42 — keyup for shield release
window.addEventListener("keyup", (e) => {
    if (e.code === "KeyC") energyShield.setHeld(false);
    // Round 324 — release plant/defuse interact
    if (e.code === "KeyE") csRoundManager.setInteractHeld(false);
});

// ----------------------------------------------------------------------
// LOOP
// ----------------------------------------------------------------------
let last = performance.now();
let _lastPerfWrite = 0;   // round 43p - throttles perf-panel DOM writes
// Round 314 — throttle hud.update to 10Hz. The big snapshot-everything
// block costs more than the HUD needs at 60Hz. Adjust via
// window.engineConfig.hudHz (default 10).
let _lastHudT = 0;
if (typeof window !== "undefined" && !window.engineConfig) window.engineConfig = {};
if (typeof window !== "undefined" && window.engineConfig.hudHz === undefined) window.engineConfig.hudHz = 10;

// PATCH-H -- per-frame literal hoists. The loop allocated ~10 small objects/
// arrays every frame (~600/s of young-gen churn): sky-setter param objects,
// two weather lookup tables rebuilt from literals each frame, dynamic-light
// descriptors, the AI snapshot, and the CSM basis vectors. Every callee was
// verified to COPY its inputs (setDynamicLights -> typed arrays, sky setters
// destructure, buildLightMatrices consumes synchronously) or to hold a live
// reference where staying current is the point (entityMeshRenderer.ambientTint,
// renderer.camForward) -- so reusing mutated singletons is behavior-identical.
const _skyColorParm = { horizon: null, zenith: null };
const _skyStarParm  = { density: 0, brightness: 0, milkyWay: 0 };
const _skyMoonParm  = { dir: null, size: 0 };
const _ambientTint  = [1, 1, 1];
const _moonDir      = [0, 0, 0];
const _WEATHER_DERIVED = {
    clear:    { wind:  2, temp: 18 },
    cloudy:   { wind:  4, temp: 14 },
    rain:     { wind:  8, temp: 11 },
    storm:    { wind: 22, temp:  9 },
    snow:     { wind:  3, temp: -2 },
    blizzard: { wind: 18, temp:-12 },
};
const _WEATHER_DERIVED_DEFAULT = { wind: 0, temp: 15 };
const _WAVE_BOOST = { clear: 1.0, cloudy: 1.2, rain: 1.6, snow: 0.7, storm: 2.5 };
const _aiSnap = { time: 0, camera: { x: 0, y: 0, z: 0 }, visibleChunks: [] };
const _lightsScratch = [];
const _lightPool = Array.from({ length: 8 }, () => ({ x: 0, y: 0, z: 0, r: 1, g: 1, b: 1, range: 8 }));
const _csmFwd = { x: 0, y: 0, z: 0 }, _csmRight = { x: 0, y: 0, z: 0 }, _csmUp = { x: 0, y: 0, z: 0 };
const _csmParm = { position: null, forward: _csmFwd, up: _csmUp, right: _csmRight, fovY: 0, aspect: 1 };
let _xrFrame = null;                     // v4179 -- the XRFrame for THIS frame; null outside a session
const _statusFx = { hudMounted: false, errorLogged: false };   // read below as main._hudMounted, and nothing here is called main: the badges never drew and every frame threw

function loop(t, xrFrame) {
    // v1674 — schedule the NEXT frame FIRST. Previously raf was only at the BOTTOM of the loop, so the throttle
    // early-return below (visibility.shouldSkipFrame -> render floor / idle / hidden) OR any thrown frame skipped
    // the reschedule and KILLED the render loop: black viewport + FPS --. This is the bare-sandbox "not loading"
    // bug (the dock's renderless render-floor of 2fps tripped it on the very first skipped frame). Scheduling here
    // makes the loop self-healing — a skipped or throwing frame can never stop it.
    //
    // v4179 -- *** AND IT NOW SCHEDULES FROM THE RIGHT CLOCK, WHICH IS THE WHOLE VR FIX IN ONE LINE. *** In
    // an XR session the display's frame callback comes from the XRSession, NOT the window. A plain
    // requestAnimationFrame keeps firing at the monitor's rate and the headset never receives a frame -- the
    // desktop looks perfectly fine and the headset stays black, which is what makes this easy to get wrong and
    // hard to diagnose. scheduleFrame picks the session's clock while a session runs and the window's
    // otherwise, so this ONE call site serves both and the self-healing property above is preserved.
    // The second argument is the XRFrame, which only the session's clock supplies.
    xr.scheduleFrame(loop);
    _xrFrame = xrFrame || null;
    try {
    profFrame();    // round 309 — count frames (no-op when profiler off)
    try { pickerBeginFrame(); } catch {}     // v621 — clear pose-AABB cache
    profStart("wholeLoopBody");
    resize();

    const dt = Math.min((t - last) / 1000, 0.1);
    last = t;

    // Round 313 — frameOpen wraps the cheap-but-many tick + update calls
    // at the start of every frame. Each individually is microseconds; in
    // aggregate they can add up. Anything inside this block that's NOT
    // a no-op when idle is a candidate for further investigation.
    profStart("frameOpen");
    // Round 263 — system perf monitor. Tracks frame time, GPU draw
    // time (if EXT_disjoint_timer_query_webgl2 available), JS heap,
    // and long-task pressure. Powers the STATUS panel CPU/GPU/MEM
    // readouts and modulates KPop/OLLAMA heartbeat speeds.
    systemPerf.tick(t);
    profEnd("frameOpen");

    profStart("camera+editor");
    try { gamepadInput.update(); } catch {}   // v1409 — gamepad -> camera._extMove + look + fire
    camera.update();
    // v828 — camera cinematic playback overrides camera state when active
    try { window.cameraCinematic?.tick?.(performance.now() / 1000); } catch (e) {}
    editor.update();
    profEnd("camera+editor");

    // v828 — joint emitter tick (bone-anchored particles)
    try { window.jointEmitter?.tick?.(dt); } catch (e) {}

    // Round 381 — keep AudioListener current with camera. Cheap: 6
    // AudioParam writes + a couple of trig calls per frame. Without
    // this, spatial sounds (window.audio.playSpatial) panned correctly
    // at start but never updated as the camera moved — long-running
    // ambient loops fell out of sync. The audio bus is lazy-imported
    // via window.audio; reach into the resolved API on the global.
    if (window.audio?.bus?.updateListener) {
        window.audio.bus.updateListener(camera);
    }

    // v396 — tick the WAD texture animator if one's been created.
    // Cheap when no listeners are bound; only fires callbacks when a
    // cycle's frame index actually changes (~5x/second for vanilla
    // Doom cycles).
    if (window._wadAnimator) {
        window._wadAnimator.tick(t);
    }

    // v332 — chunk streaming. Cheap early-return when disabled, and while a stage hides the ground.
    chunkStreamer.tick(!_stageHidesBackground());
    renderer.farGround = _hillsShown() ? farGround : null;
    if (renderer.farGround && !(voxelFly.it?.pace?.level > 0)) farGround.update(camera.position);   // a headset that draws none of it builds none

    // v430 — spread hydraulic-erosion tile generation across frames,
    // ahead of the camera, so crossing into a new 128-unit tile no longer
    // stalls a frame for 30-80ms (the "60→10→60" hitch). Cheap no-op once
    // the surrounding tiles are warm; ~3ms/frame budget while catching up.
    // v2797 — path-aware: warms wasm tiles when the wasm generator is
    // active, else falls back to the JS incremental prewarmer.
    if (world.prewarmTerrain) {
        world.prewarmTerrain(camera.position.x, camera.position.z, 5);
    } else if (world._erosionCache) {
        world._erosionCache.prewarm(camera.position.x, camera.position.z, 5);
    }

    // Round 324 — CS round manager tick (cheap; no-op when idle).
    // Drives plant/defuse timers, scores, round transitions.
    // v537 — animate an in-flight thrown bomb along its arc to the landing
    // v541 — defuse-kit pickup: walk the camera over a kit to grab it
    if (_csKitPickups.length && !_csPlayerHasKit && csRoundManager.isActive?.() && camera?.position) {
        for (let i = _csKitPickups.length - 1; i >= 0; i--) {
            const k = _csKitPickups[i];
            const dx = camera.position.x - k.x, dz = camera.position.z - k.z;
            if (dx * dx + dz * dz <= 2.2 * 2.2) {
                _csPlayerHasKit = true;
                try { router.exec({ type: "entity:despawn", id: k.id }); } catch {}
                _csKitPickups.splice(i, 1);
                try { window._sfx?.("place_screen", 0.5); } catch {}
                try { window.kpop?.info?.("CS", "defuse kit acquired — defuse 5s"); } catch {}
                break;
            }
        }
    }
    if (_csBombThrow) {
        const a = _csBombThrow;
        a.t += dt;
        let u = a.t / a.dur; if (u > 1) u = 1;
        const x = a.x0 + (a.x1 - a.x0) * u;
        const z = a.z0 + (a.z1 - a.z0) * u;
        const baseY = a.y0 + (a.y1 - a.y0) * u;
        const arc = (a.peak - Math.max(a.y0, a.y1)) * 4 * u * (1 - u);   // parabola, peaks mid-flight
        try { router.exec({ type: "entity:move", id: a.id, x, y: baseY + arc, z, yaw: u * 12 }); } catch {}
        if (u >= 1) {
            try { router.exec({ type: "entity:move", id: a.id, x: a.x1, y: a.y1, z: a.z1, yaw: 0 }); } catch {}
            try { window._sfx?.("place_stone", 0.4); } catch {}   // landing thud
            if (window.gpuParticles?.spawn) {
                for (let i = 0; i < 8; i++) {
                    const ang = (i / 8) * Math.PI * 2;
                    try { window.gpuParticles.spawn({ x: a.x1 + Math.cos(ang) * 0.3, y: a.y1, z: a.z1 + Math.sin(ang) * 0.3,
                        vx: Math.cos(ang) * 1.2, vy: 0.8, vz: Math.sin(ang) * 1.2, ttl: 0.5, size: 0.25,
                        r: 0.7, g: 0.6, b: 0.2, a: 0.7, gravity: -3 }); } catch {}
                }
            }
            _csBombThrow = null;
        }
    }
    if (csRoundManager.state !== "idle") {
        csRoundManager.tick(dt);
        csHud.update(csRoundManager.snapshot());
        // v326 — bots tick alongside the round
        csBotManager.tick(dt);
    }

    // Round 31 — energy bar tick + HUD render. Energy ticks regardless
    // of mode (so observer-mode players don't have a frozen bar when
    // they switch back), HUD only renders in FP.
    playerEnergy.tick(dt);
    playerEnergyHUD.update(playerEnergy, camera.mode);

    // Round 40 — eject sequence + cockpit overlay update. Sequence
    // forcibly drives camera Y during flight stage; cockpit shows
    // gauges/lights from current state.
    ejectSequence.tick(dt);
    // Round 41 — weapon system tick (heat cool, burst-shot dispatch)
    profStart("weapons+missiles");
    weaponSystem.tick(dt, camera);
    missileSystem.tick(dt);                    // round 46
    profEnd("weapons+missiles");
    mechCockpit.update(dt, {
        energyFrac: playerEnergy.fraction(),
        bounty: playerCombat?.bounty ?? 0,
        ejectArmed: ejectSequence.isActive(),
        weapon: weaponSystem.snapshot(),
    });

    // Round 32 — weather + day/night. Tick state, then push outputs
    // into the renderer pipeline. Sky reads sun direction + colors;
    // voxel renderer's fogColor tracks horizon for atmospheric blend.
    profStart("weather+atmosphere");
    weatherSystem.tick(dt, camera);
    skyRenderer.setSunDir(weatherSystem.sunDir);
    _skyColorParm.horizon = weatherSystem.horizonColor;   // PATCH-H1 -- reused param object
    _skyColorParm.zenith  = weatherSystem.zenithColor;
    skyRenderer.setColors(_skyColorParm);
    gameRainbow.frame(skyRenderer, weatherSystem);   // Round RB -- a rainbow in rain by day; weather.rainbow(false) turns it off
    // v823 — stars at night. Sun height drives density:
    //   sunY >  0.3  →   0 (full daylight, no stars)
    //   sunY in [-0.05, 0.3] → fades from 0 to full
    //   sunY < -0.05 → full (deep night)
    // Cloudy/storm weather reduces visibility.
    {
        const sunY = weatherSystem.sunDir[1];
        let starD = 0;
        if (sunY < 0.3) starD = Math.min(1, (0.3 - sunY) / 0.35);
        // Reduce visibility under heavy cloud cover
        const stWeath = weatherSystem.state;
        const skyMul =
            stWeath === "clear"    ? 1.0 :
            stWeath === "cloudy"   ? 0.4 :
            stWeath === "rain"     ? 0.2 :
            stWeath === "storm"    ? 0.05 :
            stWeath === "snow"     ? 0.3 :
            stWeath === "blizzard" ? 0.05 : 0.8;
        // v824 — Milky Way only visible in deep clear night (high starD + clear skies)
        const milkyW = starD * skyMul * (stWeath === "clear" ? 0.85 : 0);
        _skyStarParm.density    = starD * skyMul;          // PATCH-H1 -- reused param object
        _skyStarParm.brightness = 0.6 + 0.4 * starD;    // brighter when fully dark
        _skyStarParm.milkyWay   = milkyW;
        skyRenderer.setStars(_skyStarParm);
        // v824 — drive entity renderer's ambient + moonlight from sunY.
        // Day:   ambient floor 0.40, neutral tint, no moon
        // Night: ambient floor 0.25, cool tint, moon active
        // Smooth ramp over sunY ∈ [-0.1, 0.3]
        let nightT = 0;
        if (sunY < 0.3) nightT = Math.min(1, Math.max(0, (0.3 - sunY) / 0.40));
        const ambientFloor = 0.40 - 0.15 * nightT;        // 0.40 → 0.25
        // Cool ambient tint at night (bluish white). Day is neutral.
        const ambientTint = _ambientTint;                  // PATCH-H2 -- persistent array, mutated in place
        ambientTint[0] = 1.0 - 0.45 * nightT;    // R drops
        ambientTint[1] = 1.0 - 0.35 * nightT;    // G drops less
        ambientTint[2] = 1.0 - 0.05 * nightT;    // B stays high
        // v824 — Moon rises opposite the sun (rotated 180° around vertical axis,
        // mirrored across the horizon). Moon is "up" when sun is "down" — so
        // we just negate the Y component and rotate the XZ. For our simple
        // rotation-around-X sun, the opposite is just negating sunY directly.
        const sunDir = weatherSystem.sunDir;
        const moonDir = _moonDir;                          // PATCH-H2 -- persistent array, mutated in place
        moonDir[0] = -sunDir[0]; moonDir[1] = -sunDir[1]; moonDir[2] = -sunDir[2];
        // v825 — lunar phase. Track lunar day count that increments when
        // timeOfDay wraps. Phase in [0,1]: 0=new moon, 0.5=full, 1=new.
        // 29.5-day cycle matches actual lunation.
        if (!weatherSystem._lunarInit) {
            weatherSystem._lunarDay = weatherSystem._lunarDay ?? 0;
            weatherSystem._lastTimeOfDay = weatherSystem.timeOfDay;
            weatherSystem._lunarInit = true;
        }
        // Detect timeOfDay wrap (high → low)
        if (weatherSystem.timeOfDay < weatherSystem._lastTimeOfDay - 0.5) {
            weatherSystem._lunarDay = (weatherSystem._lunarDay + 1) % 29.5;
        }
        weatherSystem._lastTimeOfDay = weatherSystem.timeOfDay;
        // Continuous lunar age = lunarDay + fractionOfDay
        const lunarAge = (weatherSystem._lunarDay + weatherSystem.timeOfDay) % 29.5;
        const lunarPhaseT = lunarAge / 29.5;                    // 0..1
        // Brightness: sin(π * phase) gives 0 at new, 1 at full, 0 at next new
        const lunarBrightness = Math.sin(Math.PI * lunarPhaseT);
        // Moon strength: full when moon is up + sun is below horizon
        // (avoids dual-lighting at twilight). v825: also gated by lunar phase
        // so we get genuinely dark moonless nights every ~30 days.
        const moonStrength = nightT * Math.max(0, -sunDir[1]) * 0.5 * lunarBrightness;
        // Apply to the entity renderer
        if (entityMeshRenderer) {
            entityMeshRenderer.ambientFloor = ambientFloor;
            entityMeshRenderer.ambientTint  = ambientTint;
            entityMeshRenderer.moonDir      = moonDir;
            entityMeshRenderer.moonStrength = moonStrength;
        }
        // Drive SkyRenderer moon disc visibility (size > 0 = render the disc)
        try {
            _skyMoonParm.dir  = moonDir;                   // PATCH-H1 -- reused param object
            _skyMoonParm.size = moonStrength > 0.05 ? 1.0 : 0;
            skyRenderer.setMoon(_skyMoonParm);
        } catch (e) {}
        // Cache derived weather values for HUD + API
        weatherSystem._derived = weatherSystem._derived || {};
        // v824 — derive wind + temp from state. windSpeed is m/s-ish;
        // temperature in °C. Values are evocative more than meteorological.
        const stmap = _WEATHER_DERIVED[stWeath] || _WEATHER_DERIVED_DEFAULT;   // PATCH-H3 -- table was rebuilt from literals (7 objects) every frame
        // Night cools things off a few degrees
        weatherSystem._derived.windSpeed = stmap.wind;
        weatherSystem._derived.temperature = stmap.temp - 4 * nightT;
        weatherSystem._derived.nightT = nightT;
    }
    renderer.sunDir = weatherSystem.sunDir;
    renderer.fogColor = weatherSystem.horizonColor;
    gameWet.frame(renderer, weatherSystem, dt, RAIN_OF);   // Round WG -- wet ground
    // v823 — refresh HUD (throttled internally to ~4Hz)
    if (window.dayNight?._tickHud) window.dayNight._tickHud();
    // Round 157 — atmosphere ticks after weather so it sees the
    // current state. Cheap (~5us per frame for 90 clouds).
    atmosphereSystem.tick(dt, camera);
    profEnd("weather+atmosphere");
    // Round 35 — water surface chop scales with weather
    const waveBoost = _WAVE_BOOST[weatherSystem.state] ?? 1.0;   // PATCH-H3 -- hoisted lookup table
    waterRenderer.setAmplitudeBoost(waveBoost);

    // Round 16 — animate showcase creature motes
    updateMotes(t);

    // PLAYER NETWORK SYNC — their original
    netTimer += dt;
    if (netTimer > 0.1) {
        net.sendMove(camera);
        netTimer = 0;
    }

    // v337 — background-tab throttle. When the page is hidden (other tab,
    // minimized window), shouldSkipFrame() returns true on ~59 of every 60
    // frames so we render at ~1fps instead of 60fps. The first visible
    // frame after a tab-back is rendered immediately. We still run the
    // tick math above (network sync) so multiplayer doesn't desync; we
    // just don't push pixels.
    if (visibility.shouldSkipFrame()) {
        profEnd("wholeLoopBody");
        return;
    }

    // v337 — demo isolation gates. _isIsolationQuiet() returns true for
    // any non-active demo (the default for everything except the kaiju
    // demo and a handful that opt into background activity). When quiet,
    // we skip the AI/civ/kaiju update ticks so the background world
    // doesn't keep wandering while a demo is running.

    // AI tick
    profStart("aiManager");
    if (_kaijuSimOn()) {
        _aiSnap.time = t / 1000;                           // PATCH-H4 -- reused snapshot (3 objects/frame gone)
        _aiSnap.camera.x = camera.position.x;
        _aiSnap.camera.y = camera.position.y;
        _aiSnap.camera.z = camera.position.z;
        _aiSnap.visibleChunks.length = 0;
        aiManager.update(_aiSnap);
    }
    profEnd("aiManager");

    // Civilization tick (own internal cadences)
    profStart("civLoop");
    if (_kaijuSimOn()) civLoop.update(camera, dt);
    // Round 425 — hellgate siege sim (no-op until a gate is opened).
    if (_kaijuSimOn()) hellgateManager.tick(dt, civManager.getAll?.() || []);
    profEnd("civLoop");

    // Kaiju tick — auto-spawn check + per-kaiju state-machine update.
    // Runs at every-frame cadence; the manager's spawn rate uses dt
    // so frame-rate doesn't affect spawn frequency.
    profStart("kaijuManager");
    if (_kaijuSimOn()) kaijuManager.tick(dt);
    profEnd("kaijuManager");
    // Round 296 — IK constraint maintenance: wire newly-spawned kaiju
    // with rigged animators, dispose constraints for despawned entities.
    // Constraints' getTarget callbacks then fire inside each animator's
    // own update() to compute per-frame head/arm aim.
    profStart("kaijuIK");
    if (kaijuIK._enabled) kaijuIK.tick();
    profEnd("kaijuIK");
    // Round 309 — Hit reactions tick. Wires up new kaiju with the
    // pose-constraint hook and decays any active wobbles. Cheap when
    // no kaiju has been hit recently.
    profStart("hitReactions");
    hitReactionSystem.tick(dt);
    profEnd("hitReactions");
    // Round 301 — Ragdoll integration tick. Detects new dying kaiju and
    // spawns ragdolls; advances active ragdoll physics. The integration's
    // own _enabled gate skips spawn detection when off, but still ticks
    // any active ragdolls so an in-progress flop completes cleanly even
    // if the feature is disabled mid-simulation.
    profStart("ragdoll");
    ragdollIntegration.tick(dt);
    profEnd("ragdoll");
    profStart("projectiles");
    projectileManager.tick(dt);
    if (_kaijuSimOn()) civRetaliation.tick(dt);   // PATCH-B2e
    profEnd("projectiles");

    // v769 — tick status effects on all ranged-attack targets. The
    // canonical list is window._extraRangedTargets (populated by the
    // city demo's _registerTargetFor + similar). Acid DoTs damage,
    // slow/disabled are read passively by consumers via the helper API.
    try {
        if (Array.isArray(window._extraRangedTargets) && window._extraRangedTargets.length > 0) {
            statusEffectsModule.tickAll(window._extraRangedTargets, dt * 1000);
            // v770 — draw floating icon HUD over affected units.
            // Lazy mount the first time we have a target list + camera.
            if (!_statusFx.hudMounted) {
                statusEffectsHud.mount(window.camera || window._camera, canvas);
                _statusFx.hudMounted = true;
            }
            // v773 — also show effects on civs. CivilizationManager
            // already ticks civ effects from its own loop; HUD just
            // needs to render the badges.
            const civList = (window.civManager?.civilizations)
                ? Array.from(window.civManager.civilizations.values())
                : [];
            statusEffectsHud.tickAndDraw(
                civList.length ? window._extraRangedTargets.concat(civList) : window._extraRangedTargets
            );
        }
    } catch (e) {
        // Status-effect bugs shouldn't crash the tick loop
        if (!_statusFx.errorLogged) {
            console.warn("[statusEffects] tick failed:", e?.message);
            _statusFx.errorLogged = true;
        }
    }

    // Round 266 — orbital satellite tick. No-op while inactive; gets
    // started automatically when kaijuSandbox.start() fires (city
    // emerges → satellites begin overhead passes). Manual control via
    // window.satellites.start() / .launch("laser") / etc.
    if (satelliteFleet?.active) satelliteFleet.tick(dt);

    // Round 269 — drift + project floating damage numbers. Cheap when
    // none active (early-out). Camera ref is captured at construction.
    damageNumbers.tick(dt);

    // OGRE scenario tick — runs AFTER kaijuManager so its position
    // overrides survive the regular kaiju AI for the OGRE.
    profStart("ogre");
    ogreScenario.tick(dt, t / 1000);
    ogreHUD.update();
    ogreBuyPanel.update();
    ogreLauncher.update();
    profEnd("ogre");
    // Round 39 — active demo mode tick (boids, life, etc.)
    profStart("demo");
    if (demoManager?.tick) demoManager.tick(dt);

    // Round 50 — centipede manager. Always-on so console-spawned chains
    // tick regardless of which demo mode is active. Cheap when empty.
    centipedeManager.tick(dt);
    profEnd("demo");

    // Round 23 — particle emitters scan world / receive events,
    // particle system integrates physics + ages.
    profStart("particles");
    lavaEmbers.tick(dt);
    memoryShimmer.tick(dt);
    particles.tick(dt);
    profEnd("particles");

    // GPU heatmap decay + overlay readback
    gpuMemory.decay(0.99);
    heatmap.tickIfDue();

    // PATCH-B2 -- GPU Brain snapshot publisher + flow-field receiver.
    // Every 500ms: sample a coarse height grid around the camera plus civ
    // centers (goals) and POST them to the bridge mailbox; the response
    // carries the freshest flow field the headless Deno brain has solved.
    // Kaiju consume it via window.sampleBrainFlow (see Kaiju.js PATCH-B3).
    // Entirely fire-and-forget: no brain process -> no field -> kaiju
    // behave exactly as before. Grid: 96x96 cells of 4 units = 384x384
    // world units centered on the camera; 9,216 _heightAt calls per
    // publish at 2Hz is noise next to the mesher.
    {
        if (!window._gpuBrainPub) window._gpuBrainPub = { last: 0, inFlight: false, W: 96, H: 96, CELL: 4 };
        const gb = window._gpuBrainPub;
        const nowMs = performance.now();
        if (!gb.inFlight && nowMs - gb.last > 500 && world._heightAt) {
            gb.last = nowMs;
            gb.inFlight = true;
            try {
                const W = gb.W, H = gb.H, CELL = gb.CELL;
                const ox = Math.floor(camera.position.x - (W * CELL) / 2);
                const oz = Math.floor(camera.position.z - (H * CELL) / 2);
                const heights = new Array(W * H);
                for (let gy = 0; gy < H; gy++) {
                    const wz = oz + gy * CELL;
                    for (let gx = 0; gx < W; gx++) {
                        let hv = 0;
                        try { hv = world._heightAt(ox + gx * CELL, wz) || 0; } catch {}
                        heights[gy * W + gx] = hv;
                    }
                }
                const goals = [];
                try {
                    if (window.civManager?.getAll) {
                        for (const civ of window.civManager.getAll()) {
                            if (civ?.center) goals.push({ x: civ.center.x, z: civ.center.z,
                                                          id: civ.id ?? null, energy: civ.energy ?? 1 });   // PATCH-B2e: civ-defense scoring
                        }
                    }
                } catch {}
                // PATCH-B2b -- kaiju roster for the threat field + aggro
                // policy (id/kind/energy/tier/position; ~100 bytes each)
                const kaijuList = [];
                try {
                    if (kaijuManager?.kaiju) {
                        for (const k of kaijuManager.kaiju.values()) {
                            if (!k?.position || k.state === "dying") continue;
                            // PATCH-B2c -- tactical fields for attack selection:
                            // current target position + the kaiju's LEGAL attacks
                            let tx = null, tz = null, tgtKid = null, tspd = 0;
                            try {
                                const ref = k.target?.ref;
                                const tp = ref?.center ?? ref?.position ?? null;
                                if (tp) { tx = tp.x; tz = tp.z; }
                                // v16 -- moving-target speed for kaiju-vs-kaiju:
                                // the target's displacement since the last
                                // publish. Civs are static (tspd 0); kaiju and
                                // the OGRE move, and now the attack net knows.
                                if (k.target?.type !== "civ" && ref?.id != null && tp) {
                                    const KP = (window._gpuBrainKaijuPrev ??= new Map());
                                    const pv = KP.get(ref.id);
                                    if (pv) tspd = Math.min(20, Math.hypot(tp.x - pv.x, tp.z - pv.z) / Math.max(0.05, (performance.now() - pv.t) / 1000));
                                }
                                // PATCH-B2l -- target IDENTITY when it's a kaiju, so
                                // pack-order episodes can judge kaiju-target orders
                                // (the v10 stated limitation, now lifted).
                                if (k.becameKing && k.target?.type === "kaiju" && ref?.id != null) {
                                    tgtKid = ref.id;
                                }
                            } catch {}
                            let atks = [];
                            try {
                                atks = availableAttacksFor(k).map(a => ({
                                    name: a.name, family: a.family,
                                    range: a.range, damage: a.damage ?? 0,
                                }));
                            } catch {}
                            // PATCH-B2i -- pack context for coordination orders
                            let packSize = 0;
                            if (k.becameKing) {
                                try { packSize = kaijuManager._kingPack?.packSizeOf?.(k.id) ?? 0; } catch {}
                            }
                            // PATCH-B2o -- the OGRE is a kaiju: give a policy
                            // brain something to serve. Its variant weapon(s)
                            // become roster attacks (family-mapped so the
                            // spec-driven features apply); dual-armed variants
                            // (mk12+) present a REAL choice the brain's pick
                            // de-emphasizes against (OgreScenario PATCH-B20).
                            // v19 -- kings publish cooldown-annotated repertoires
                            // (the registry has per-attack cooldowns); the brain
                            // uses SAMPLED-SELECTION for them, and the annotation
                            // is roster enrichment for future rate features.
                            if (k.becameKing && Array.isArray(atks)) {
                                try {
                                    const reg = availableAttacksFor(k);
                                    atks = atks.map(a => {
                                        const r = reg.find(x => x.name === a.name);
                                        return r?.cooldown ? { ...a, interval: r.cooldown } : a;
                                    });
                                } catch {}
                            }
                            if (k._isOgre && window.ogreScenario?.variant) {
                                try {
                                    const v = window.ogreScenario.variant;
                                    const famOf = { laser: "beam", artillery: "aoe", plasma: "projectile" };
                                    atks = [{ name: v.weapon.type, family: famOf[v.weapon.type] ?? "projectile",
                                              range: v.weapon.range ?? 60, damage: Math.min(1, (v.weapon.damage ?? 8) / 20),
                                              interval: v.weapon.interval ?? 2.5 }];   // v18 -- rate for emphasis propensities
                                    if (v.undersideWeapon) {
                                        atks.push({ name: "underside", family: "beam",
                                                    range: v.undersideWeapon.range ?? 22,
                                                    damage: Math.min(1, (v.undersideWeapon.damage ?? 5) / 20),
                                                    interval: v.undersideWeapon.interval ?? 1.4 });   // v18
                                    }
                                    k._emphMode = true;   // v19 -- see roster push below
                                } catch {}
                            }
                            kaijuList.push({ id: k.id, kind: k.kind, energy: k.energy,
                                             emphMode: k._emphMode === true,   // v19 -- rate-emphasis semantics (OGRE only)
                                             tier: k.absorbTier ?? 0, king: !!k.becameKing,
                                             x: k.position.x, z: k.position.z,
                                             // Task board #90 -- real capsule-collision pressure at this kaiju's
                                             // own live position, set every tick by KaijuManager.js's
                                             // _resolveGroundKaijuPosition against the real per-chunk terrain
                                             // collider (task #89). Undefined for a flying/swimming kind, or any
                                             // kaiju that hasn't ticked through that path yet -- 0 (no hazard)
                                             // is the same "nothing to report" default every other optional
                                             // roster field on this object already gets.
                                             hazard: k._hazard ?? 0,
                                             tx, tz, attacks: atks, packSize, tgtKid, tspd });
                        }
                    }
                } catch {}
                // PATCH-B2e -- brave-window survival outcomes for aggro
                // learning. A kaiju whose energy sits BELOW the stock 0.3
                // retreat threshold but AT/ABOVE its aggro-scaled one is
                // fighting on only because the policy said brave. Open a
                // window; if it is still alive 12s later -> reward 1, if it
                // died -> reward 0 (death detected by roster disappearance,
                // which also covers despawns -- a known approximation).
                try {
                    if (!window._gpuBrainBrave) window._gpuBrainBrave = new Map();
                    const braveMap = window._gpuBrainBrave;
                    const nowT = performance.now();
                    const liveIds = new Set(kaijuList.map(k => k.id));
                    for (const k of kaijuList) {
                        const ag = window.getBrainAggro ? window.getBrainAggro(k.id) : null;
                        if (ag == null) continue;
                        const scaled = 0.3 * (1.4 - 0.8 * ag);
                        if (k.energy < 0.3 && k.energy >= scaled && !braveMap.has(k.id)) {
                            braveMap.set(k.id, nowT);
                        }
                    }
                    for (const [id, t0] of braveMap) {
                        if (!liveIds.has(id)) {                    // died (or despawned) inside the window
                            window._gpuBrainOutcomes.push({ kind: "aggro", id, r: 0 });
                            braveMap.delete(id);
                        } else if (nowT - t0 > 12000) {            // survived the window
                            window._gpuBrainOutcomes.push({ kind: "aggro", id, r: 1 });
                            braveMap.delete(id);
                        }
                    }
                } catch {}
                // PATCH-B2j -- pack-order episodes: when a king's focus
                // order was live and its target was a CIV, judge the order
                // 15s later -- civ destroyed or drained by >= 0.25 energy
                // is reward 1, else 0. Kaiju-target orders are EXCLUDED
                // from learning (the roster carries target position, not
                // identity -- stated limitation, not an approximation).
                try {
                    if (!window._gpuBrainPackEp) window._gpuBrainPackEp = new Map();
                    const eps2 = window._gpuBrainPackEp;
                    const nowT2 = performance.now();
                    const civById = new Map(goals.filter(g => g.id != null).map(g => [g.id, g]));
                    for (const k of kaijuList) {
                        if (!k.king || k.tx == null) continue;
                        const ord = window.getBrainPackOrder ? window.getBrainPackOrder(k.id) : null;
                        if (!ord?.focus || eps2.has(k.id)) continue;
                        // identify the civ at the ordered target (within 10u)
                        let civ = null;
                        for (const g of goals) {
                            if (g.id == null) continue;
                            if (Math.hypot(g.x - k.tx, g.z - k.tz) < 10) { civ = g; break; }
                        }
                        if (civ) eps2.set(k.id, { civId: civ.id, e0: civ.energy ?? 1, t0: nowT2 });
                        // PATCH-B2l -- kaiju-target episode: judged on the
                        // TARGET's fate (dead or drained), same window.
                        else if (k.tgtKid != null) {
                            const tk = kaijuList.find(o => o.id === k.tgtKid);
                            if (tk) eps2.set(k.id, { kaijuId: k.tgtKid, e0: tk.energy ?? 1, t0: nowT2 });
                        }
                    }
                    for (const [kingId, ep] of eps2) {
                        if (nowT2 - ep.t0 < 15000) continue;
                        let r;
                        if (ep.civId != null) {
                            const civNow = civById.get(ep.civId);
                            r = (!civNow || (ep.e0 - (civNow.energy ?? 1)) >= 0.25) ? 1 : 0;
                        } else {
                            // PATCH-B2l -- kaiju target: absent from the roster
                            // means dead (reward 1); else energy-drop test.
                            const tk = kaijuList.find(o => o.id === ep.kaijuId);
                            r = (!tk || (ep.e0 - (tk.energy ?? 1)) >= 0.25) ? 1 : 0;
                        }
                        window._gpuBrainOutcomes.push({ kind: "packorder", id: kingId, r });
                        eps2.delete(kingId);
                    }
                } catch {}
                // v35 -- HEARTBEAT: one 60s ping widens the console's
                // liveness aperture beyond duel routes. Installed once.
                try {
                    window._gpuBrainHeartbeat ??= setInterval(() => {
                        fetch("/ai/brain/heartbeat", { method: "POST" }).catch(() => {});
                    }, 60000);
                } catch {}
                // v16 -- refresh the kaiju previous-position map that feeds
                // moving-target speed next publish
                try {
                    const KP = (window._gpuBrainKaijuPrev ??= new Map());
                    const nowK = performance.now();
                    KP.clear();
                    for (const k of kaijuList) KP.set(k.id, { x: k.x, z: k.z, t: nowK });
                } catch {}
                // PATCH-B2n -- ranged dungeon monsters join the roster so the
                // brain can score their repertoire (arrow vs magic). Target is
                // always the player; energy from fpsShooter HP. CONSULT-ONLY
                // this phase: no outcome plumbing for dungeon shots yet, so
                // their rows expire unmatched (harmless) and the pick rides
                // the kaiju-trained weights -- stated, not hidden.
                try {
                    const dai = window._dungeonAI;
                    const cp2 = window.camera?.position;
                    if (dai?.monsters && cp2) {
                        for (const m of dai.monsters.values()) {
                            if (!m?.spec?.ranged || !m.aggroed) continue;
                            let e2 = 1;
                            try { e2 = window.fpsShooter?.enemyHP?.(m.id) ?? 1; } catch {}
                            kaijuList.push({ id: "dgn-" + m.id, kind: "dungeon_" + (m.kind ?? "ranged"),
                                             energy: e2, tier: 0, king: false,
                                             x: m.x, z: m.z, tx: cp2.x, tz: cp2.z, packSize: 0,
                                             tspd: playerSpd,   // v15 -- target (player) speed
                                             attacks: [
                                                 { name: "arrow", family: "projectile", range: (m.spec.shootR ?? 11), damage: 0.18 },
                                                 { name: "magic", family: "projectile", range: (m.spec.shootR ?? 13), damage: 0.30 },
                                             ] });
                        }
                    }
                } catch {}
                // PATCH-B2m -- duel scoreboard. Console-armed:
                //   window.gpuBrainDuel = { A: ["space","tech"], B: ["hell","ice"] }
                // Deaths are roster disappearances; in a two-faction duel,
                // kills(A) = deaths(B). Energy is the live roster sum. A line
                // posts to /sys/logs every 30s while armed.
                try {
                    const duel = window.gpuBrainDuel;
                    // PATCH-B2m5 -- a crowned series polls for a REMATCH on the
                    // same 30s cadence the scoreboard used: the console's
                    // rematch stamp resets sets + champion, kills stay
                    // cumulative but the set baseline moves to now.
                    const Sf = window._gpuBrainDuelState;
                    if (duel?.A && duel?.B && Sf?.champion) {
                        const nowR = performance.now();
                        // v30 -- measure the branch's own pass cadence for the ETA
                        if (Sf._lastFrozenPass) Sf._tickGapMs = nowR - Sf._lastFrozenPass;
                        Sf._lastFrozenPass = nowR;
                        if (!Sf._rematchPollAt || nowR - Sf._rematchPollAt > 30000) {
                            Sf._rematchPollAt = nowR;
                            fetch("/ai/brain/duel/rematch").then(r => r.json()).then(j => {
                                // v29 -- the callback only ARMS: announce now, reset on
                                // the next synchronous scoreboard tick. Two wins: the
                                // log gets its countdown beat, and duel-state mutation
                                // leaves async-callback territory -- no race with a
                                // publish that might be mid-flight.
                                if (j?.rematchAt && j.rematchAt > (Sf._championWallT || Infinity) && !Sf._rematchArmed) {
                                    Sf._rematchArmed = { terms: j.terms || null };
                                    // v30 -- ETA from MEASURED cadence: the frozen branch
                                    // stamps its own pass interval below; the armed line
                                    // speaks it instead of guessing.
                                    const eta = Sf._tickGapMs ? ` (in ~${Math.max(1, Math.round(Sf._tickGapMs / 1000))}s)` : "";
                                    fetch("/sys/logs", { method: "POST", headers: { "content-type": "application/json" },
                                                         body: JSON.stringify({ src: "duel", msg: `rematch armed -- resetting on the next scoreboard tick${eta}` }) }).catch(() => {});   // v37 -- {line:} was silently dropped by the route
                                }
                            }).catch(() => {});
                            // v29 -- consume the armed flag synchronously
                            if (Sf._rematchArmed) {
                                const terms = Sf._rematchArmed.terms;
                                Sf._rematchArmed = null;
                                Sf.champion = null; Sf._championWallT = null;
                                Sf.sets = { A: 0, B: 0 };
                                Sf.setStart = { A: Sf.deaths.B, B: Sf.deaths.A };
                                if (terms?.setTarget > 0) duel.setTarget = terms.setTarget;
                                if (terms?.bestOf > 0) duel.bestOf = terms.bestOf;
                                fetch("/sys/logs", { method: "POST", headers: { "content-type": "application/json" },
                                                     body: JSON.stringify({ src: "duel", msg: `REMATCH! New series begins${terms ? " (new terms: " + JSON.stringify(terms) + ")" : ""}.` }) }).catch(() => {});   // v37
                                // v31 -- ack the consumed stamp so the console's
                                // pending indicator (and its cancel window) closes
                                fetch("/ai/brain/duel/rematch/ack", { method: "POST" }).catch(() => {});
                            }
                        }
                    }
                    if (duel?.A && duel?.B && !window._gpuBrainDuelState?.champion) {   // PATCH-B2m4 -- a crowned series is over
                        const S = window._gpuBrainDuelState ??
                            (window._gpuBrainDuelState = { prev: new Map(), deaths: { A: 0, B: 0 }, lastLog: 0,
                                                           sets: { A: 0, B: 0 }, setStart: { A: 0, B: 0 } });   // PATCH-B2m3
                        const facOf = (kind) => duel.A.includes(kind) ? "A" : duel.B.includes(kind) ? "B" : null;
                        const now3 = performance.now();
                        const cur = new Map();
                        const energy = { A: 0, B: 0 };
                        for (const k of kaijuList) {
                            const f2 = facOf(k.kind);
                            if (!f2) continue;
                            cur.set(k.id, f2);
                            energy[f2] += Math.max(0, k.energy ?? 0);
                        }
                        for (const [id2, f2] of S.prev) if (!cur.has(id2)) S.deaths[f2]++;
                        S.prev = cur;
                        // PATCH-B2m3 -- best-of-N SETS: duel.setTarget kills wins a
                        // set; kills keep accumulating globally, per-set counts are
                        // deltas from the set baseline. First past the post wins
                        // (simultaneous crossings resolve by higher set count).
                        if (duel.setTarget > 0) {
                            const kA = S.deaths.B - S.setStart.A, kB = S.deaths.A - S.setStart.B;
                            if (kA >= duel.setTarget || kB >= duel.setTarget) {
                                const winner = kA >= duel.setTarget && (kA >= kB) ? "A" : "B";
                                S.sets[winner]++;
                                S.setStart = { A: S.deaths.B, B: S.deaths.A };
                                const wName = winner === "A" ? (duel.nameA || "A") : (duel.nameB || "B");
                                // PATCH-B2m4 -- series endgame: best-of-N crowns a
                                // champion at ceil(N/2) sets and the duel ENDS (no
                                // further tallies); one set short is MATCH POINT.
                                const need = duel.bestOf > 0 ? Math.ceil(duel.bestOf / 2) : Infinity;
                                let line2;
                                if (S.sets[winner] >= need) {
                                    S.champion = winner;
                                    S._championWallT = Date.now();   // PATCH-B2m5 -- rematch stamps compare against this
                                    const lName = winner === "A" ? (duel.nameB || "B") : (duel.nameA || "A");
                                    line2 = `[duel] CHAMPION: ${wName} wins the series ${S.sets.A}-${S.sets.B} over ${lName}!`;
                                } else if (S.sets[winner] === need - 1) {
                                    line2 = `[duel] SET to ${wName}! Sets ${S.sets.A}-${S.sets.B} -- MATCH POINT ${wName}`;
                                } else {
                                    line2 = `[duel] SET to ${wName}! Sets ${S.sets.A}-${S.sets.B} (set kills ${kA}:${kB})`;
                                }
                                fetch("/sys/logs", { method: "POST", headers: { "content-type": "application/json" },
                                                     body: JSON.stringify({ src: "duel", msg: line2.replace(/^\[duel\] /, "") }) }).catch(() => {});   // v37
                            }
                        }
                        if (now3 - S.lastLog > 30000) {
                            S.lastLog = now3;
                            // v22 -- the scoreboard line speaks the faction
                            // names when the duel config carries them
                            const nA = duel.nameA || `A(${duel.A.join(",")})`;
                            const nB = duel.nameB || `B(${duel.B.join(",")})`;
                            const line = `[duel] ${nA} kills ${S.deaths.B}, energy ${energy.A.toFixed(1)} | ` +
                                         `${nB} kills ${S.deaths.A}, energy ${energy.B.toFixed(1)}`;
                            fetch("/sys/logs", { method: "POST", headers: { "content-type": "application/json" },
                                                 body: JSON.stringify({ line }) }).catch(() => {});
                            // PATCH-B1g -- tally history for the report's kill curves
                            fetch("/ai/brain/duel", { method: "POST", headers: { "content-type": "application/json" },
                                                      body: JSON.stringify({ killsA: S.deaths.B, killsB: S.deaths.A,
                                                                             energyA: energy.A, energyB: energy.B,
                                                                             // v20 -- optional faction labels:
                                                                             // window.gpuBrainDuel.nameA/nameB
                                                                             nameA: duel.nameA, nameB: duel.nameB,
                                                                             // PATCH-B2m3 -- series score rides the tally
                                                                             setsA: S.sets.A, setsB: S.sets.B,
                                                                             setTarget: duel.setTarget || null,
                                                                             game: "kaiju",   // v43 -- podium filter key
                                                                             champion: S.champion ? (S.champion === "A" ? (duel.nameA || "A") : (duel.nameB || "B")) : null }) }).catch(() => {});
                        }
                    }
                } catch {}
                // PATCH-B2k -- OGRE scenario: the arena has no civs, so the
                // nav field would have no goals. Publish the HQ as the goal;
                // the civ-directed field becomes HQ-directed, which is what
                // the OGRE (and any kaiju in the arena) actually wants.
                try {
                    const og = window.ogreScenario;
                    if (og?.active && og.hqPos) {
                        goals.push({ x: og.hqPos.x, z: og.hqPos.z, id: "ogre-hq", energy: 1 });
                    }
                } catch {}
                // PATCH-B2k -- player position for the v11 player-seeking
                // field (FPS/dungeon monsters). Camera IS the player.
                let playerPos = null, playerSpd = 0;
                try {
                    const cp = window.camera?.position;
                    if (cp && Number.isFinite(cp.x)) {
                        // v15 -- player speed between publishes: the aim-quality
                        // signal ("he was strafing when I fired")
                        const P = window._gpuBrainPlayerPrev;
                        const nowP = performance.now();
                        if (P) playerSpd = Math.hypot(cp.x - P.x, cp.z - P.z) / Math.max(0.05, (nowP - P.t) / 1000);
                        window._gpuBrainPlayerPrev = { x: cp.x, z: cp.z, t: nowP };
                        playerPos = { x: cp.x, z: cp.z, spd: Math.min(20, playerSpd) };
                    }
                } catch {}
                fetch("/ai/brain/snapshot", {
                    method: "POST",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ ox, oz, cell: CELL, w: W, h: H, heights, goals, kaiju: kaijuList,
                                           player: playerPos,
                                           outcomes: window._gpuBrainOutcomes.splice(0),   // PATCH-B2d: drained per publish
                                           ts: Date.now() }),
                }).then(r => r.json()).then(j => {
                    const f = j && j.field;
                    if (f && f.fx && f.fz && f.w && f.h) {
                        window._gpuBrainFlow = {
                            ox: f.ox, oz: f.oz, cell: f.cell, w: f.w, h: f.h,
                            fx: Float32Array.from(f.fx), fz: Float32Array.from(f.fz),
                            // PATCH-B2k -- optional player-seeking field
                            pfx: (f.pfx && f.pfz) ? Float32Array.from(f.pfx) : null,
                            pfz: (f.pfx && f.pfz) ? Float32Array.from(f.pfz) : null,
                            ts: f.ts || Date.now(), solveMs: f.solveMs ?? null,
                        };
                        // PATCH-B2b -- threat grid (distance-to-nearest-kaiju,
                        // higher = safer) + per-kaiju aggro scores
                        window._gpuBrainThreat = (f.threat && f.threat.length === f.w * f.h)
                            ? { ox: f.ox, oz: f.oz, cell: f.cell, w: f.w, h: f.h,
                                dist: Float32Array.from(f.threat), ts: f.ts || Date.now() }
                            : null;
                        window._gpuBrainAggro = (f.aggro && typeof f.aggro === "object")
                            ? { map: f.aggro, ts: f.ts || Date.now() } : null;
                        // PATCH-B2i -- per-king pack orders {kingId: {focus, score}}
                        window._gpuBrainPackOrder = (f.packOrder && typeof f.packOrder === "object")
                            ? { map: f.packOrder, ts: f.ts || Date.now() } : null;
                        // PATCH-B2e -- per-civ defense decisions {civId: {shoot, score}}
                        window._gpuBrainCivDef = (f.civDef && typeof f.civDef === "object")
                            ? { map: f.civDef, ts: f.ts || Date.now() } : null;
                        if (f.learn) window._gpuBrainLearn = f.learn;
                        // PATCH-B2c -- per-kaiju attack picks {id: {name, score}}
                        window._gpuBrainAttack = (f.attack && typeof f.attack === "object")
                            ? { map: f.attack, ts: f.ts || Date.now() } : null;
                        window.gpuBrainStats = { fieldTs: window._gpuBrainFlow.ts, solveMs: f.solveMs ?? null,
                            goals: (f.goals || []).length,
                            threat: !!window._gpuBrainThreat,
                            aggroIds: window._gpuBrainAggro ? Object.keys(window._gpuBrainAggro.map).length : 0 };
                    }
                }).catch(() => {}).finally(() => { gb.inFlight = false; });
            } catch (e) { gb.inFlight = false; }
        }
        // Sampler: world (x,z) -> flow direction, or null when no field /
        // stale (>5s) / out of the covered area. Defined once.
        // PATCH-B2b -- threat sampler: cost-weighted distance to the nearest
        // kaiju (HIGHER = SAFER), or null when absent/stale/out of area.
        // 9999 means "no reachable threat" -- maximally safe.
        if (!window.sampleBrainThreat) {
            window.sampleBrainThreat = (x, z) => {
                const T = window._gpuBrainThreat;
                if (!T || (Date.now() - T.ts) > 5000) return null;
                const gx = Math.floor((x - T.ox) / T.cell);
                const gy = Math.floor((z - T.oz) / T.cell);
                if (gx < 0 || gy < 0 || gx >= T.w || gy >= T.h) return null;
                return T.dist[gy * T.w + gx];
            };
        }
        // PATCH-B2b -- per-kaiju aggro (0..1), 0.5 == stock behavior.
        if (!window.getBrainAggro) {
            window.getBrainAggro = (id) => {
                const A = window._gpuBrainAggro;
                if (!A || (Date.now() - A.ts) > 5000) return null;
                const v = A.map[id];
                return (typeof v === "number") ? v : null;
            };
        }
        // PATCH-B2i -- per-king coordination order, or null (aura falls
        // back to the pack>=3 heuristic).
        if (!window.getBrainPackOrder) {
            window.getBrainPackOrder = (kingId) => {
                const P = window._gpuBrainPackOrder;
                if (!P || (Date.now() - P.ts) > 5000) return null;
                return P.map[kingId] ?? null;
            };
        }
        // PATCH-B2e -- per-civ defense decision, or null (module falls back
        // to its always-shoot-when-threatened heuristic).
        if (!window.getBrainCivDefense) {
            window.getBrainCivDefense = (civId) => {
                const C = window._gpuBrainCivDef;
                if (!C || (Date.now() - C.ts) > 5000) return null;
                return C.map[civId] ?? null;
            };
        }
        // PATCH-B2c -- per-kaiju attack suggestion, or null. KaijuManager
        // validates the name against availableAttacksFor before use.
        if (!window.getBrainAttack) {
            window.getBrainAttack = (id) => {
                const A = window._gpuBrainAttack;
                if (!A || (Date.now() - A.ts) > 5000) return null;
                const v = A.map[id];
                return (v && typeof v.name === "string") ? v : null;
            };
        }
        if (!window.sampleBrainFlow) {
            // PATCH-B2k -- player-seeking flow sampler (v11). Same contract
            // as sampleBrainFlow: null on absent/stale/out-of-area/flat, so
            // callers' existing behavior is always the fallback.
            window.sampleBrainPlayerFlow = (x, z) => {
                const F = window._gpuBrainFlow;
                if (!F || !F.pfx || (Date.now() - F.ts) > 5000) return null;
                const gx = Math.floor((x - F.ox) / F.cell);
                const gy = Math.floor((z - F.oz) / F.cell);
                if (gx < 0 || gy < 0 || gx >= F.w || gy >= F.h) return null;
                const i = gy * F.w + gx;
                const fx = F.pfx[i], fz = F.pfz[i];
                if (!fx && !fz) return null;
                return { x: fx, z: fz };
            };
            window.sampleBrainFlow = (x, z) => {
                const F = window._gpuBrainFlow;
                if (!F || (Date.now() - F.ts) > 5000) return null;
                const gx = Math.floor((x - F.ox) / F.cell);
                const gy = Math.floor((z - F.oz) / F.cell);
                if (gx < 0 || gy < 0 || gx >= F.w || gy >= F.h) return null;
                const i = gy * F.w + gx;
                const fx = F.fx[i], fz = F.fz[i];
                if (!fx && !fz) return null;
                return { x: fx, z: fz };
            };
        }
    }

    // Sim systems @ 10Hz
    profStart("worldSim");
    if (simEnabled) {
        const now = performance.now();
        if (now - lastSimTick > 100) {
            world.rain.setCenter(camera.position.x, camera.position.z);
            world.simulate(dt);
            lastSimTick = now;
        }
    }
    profEnd("worldSim");

    // Cave dwellers — spawn waves on their own timer (gated by sim being live).
    if (simEnabled) { caveDwellerSpawner.setCenter(camera.position.x, camera.position.z); caveDwellerSpawner.tick(performance.now()); }

    // Voxel destruction debris — independent of simEnabled so mid-air
    // particles still fall + despawn when sim is paused.
    profStart("debris+civRagdoll");
    voxelDebris.update(dt);
    tintFX.update(dt);
    // v555 — burn-tint any kaiju standing on a lava voxel. Isolated + gated
    // (kaiju sim only) + edge-triggered, so it composes with the hit-flash and
    // costs one tint call on enter/leave, not per frame. Read-only voxel probe.
    if (window._kaijuSimEnabled && kaijuManager?.kaiju?.size && world?.getVoxel) {
        const LAVA = (window.VOXEL && window.VOXEL.LAVA) || 12;
        for (const k of kaijuManager.kaiju.values()) {
            const p = k.position, eid = k._meshEntityId;
            if (!p || eid == null) continue;
            const xi = Math.floor(p.x), zi = Math.floor(p.z);
            const fy = ((world._heightAt ? world._heightAt(xi, zi) : Math.floor(p.y)) | 0);
            const onLava = (world.getVoxel(xi, fy, zi) === LAVA);
            if (onLava && !k._burnTint)      { tintFX.burn(eid); k._burnTint = true; }
            else if (!onLava && k._burnTint) { tintFX.clearHold(eid); k._burnTint = false; }
        }
    }
    try { floatingDebris.update(dt, window.flood, waterField); } catch {}   // v518 — buoyancy drift
    try { vortexSystem.update(dt, { floaters: floatingDebris }); _spawnVortexFunnels(dt); } catch {}   // v519 — vortices
    _updateRigSwimmers(dt);   // v436 — rigged fish/eels swim around

    // Round 308 — civilian ragdolls. Same independence rationale as
    // voxelDebris: the bodies in flight should keep moving even when
    // gameplay sim is paused (the world doesn't freeze mid-corpse).
    civilianRagdolls.tick(dt);
    profEnd("debris+civRagdoll");

    // Round 38 — audio update. Rain intensity derived from existing
    // weather state. Water/lava/cave proximity computed inside the
    // manager from camera position. Underwater detected from voxel
    // at camera position.
    const rainIntensity =
        weatherSystem.state === "storm" ? 1.0 :
        weatherSystem.state === "rain"  ? 0.6 : 0;
    profStart("audio");
    audio.update(dt, { rainIntensity });
    profEnd("audio");

    // v453 — underwater caustics: submerged when the voxel at the camera eye
    // is water (ocean WATER=10 or FLOWING_WATER=11). Drives the overlay fade.
    {
        const ex = Math.floor(camera.position.x), ey = Math.floor(camera.position.y), ez = Math.floor(camera.position.z);
        let vox = 0;
        try { vox = world.voxelAt(ex, ey, ez); } catch {}
        const submerged = (vox === 10 || vox === 11);
        underwaterFx.update(dt, submerged);
        // v461 — expose submerged state so other passes (e.g. the sun flare)
        // can suppress themselves: you shouldn't see the bright sun disc while
        // underwater.
        window._underwaterNow = submerged;
    }

    // Camera panel position display (throttled to 4Hz internally)
    profStart("hudPanels");
    cameraPanel.update(t);
    civilizationPanel.update(t);
    kaijuPanel.update(t);
    profEnd("hudPanels");

    // v4174 -- the dirty-flag decision goes HERE and nowhere earlier. Every tick above this line is what
    // MAKES the scene change; skipping those would freeze the world, so nothing would ever go dirty and the
    // screen would never come back. Ticks always run; only the drawing is optional. Everything below the
    // guard is render work (renderPrep through hudUpdate) and declares nothing used after it.
    let visible = [];   // hoisted: the HUD readout below the draw guard reads it on frames where the guard or the XR branch skipped the draw
    const _fdDecision = frameDirty.shouldRender();
    if (_fdDecision.render) {
    // v4179 -- in a session the world is drawn twice, once per eye, into the headset's own framebuffer, and
    // the desktop block below is SKIPPED ENTIRELY rather than half-applied. That block runs shadow cascades,
    // the post chain and the HUD, every one of which assumes a single camera and a full-screen quad; running
    // it with an XR camera would not fail, it would draw one eye's worth of post across both. Two-eye post is
    // its own piece of work and is not pretended at here.
    if (xr.isActive() && _xrFrame) { _renderXRFrame(_xrFrame); } else {
    // RENDER — branches on whether the TV wall is active
    profStart("renderPrep");
    visible = world.getVisibleChunks();

    // Round 48 — collect dynamic lights from active projectiles +
    // missile in flight. Voxel shader supports up to 8 simultaneously.
    const lights = _lightsScratch;                         // PATCH-H5 -- persistent scratch + pooled descriptors
    lights.length = 0;
    let _lp = 0;
    if (projectileManager?.projectiles) {
        for (const p of projectileManager.projectiles) {
            if (lights.length >= 8) break;
            if (!p.position) continue;             // round 43e — defensive
            const c = p.color ?? [1, 0.6, 0.2];
            const L = _lightPool[_lp++];                   // PATCH-H5
            L.x = p.position.x; L.y = p.position.y; L.z = p.position.z;
            L.r = c[0] * 1.4; L.g = c[1] * 1.4; L.b = c[2] * 1.4;
            L.range = 9;
            lights.push(L);
        }
    }
    if (missileSystem?.active && lights.length < 8) {
        const m = missileSystem.active;
        if (m.pos) {                                // round 43e — defensive
            const c = m.cfg.color ?? [1, 0.6, 0.2];
            const L = _lightPool[_lp++];                   // PATCH-H5 (pool can't overflow: this branch requires lights.length < 8 and every prior entry was pool-sourced)
            L.x = m.pos.x; L.y = m.pos.y; L.z = m.pos.z;
            L.r = c[0] * 1.6; L.g = c[1] * 1.6; L.b = c[2] * 1.6;
            L.range = 12;
            lights.push(L);
        }
    }
    // Round 8 — OGRE scenario contributes spotlight/scanner/aegis lights
    if (ogreScenario.active && ogreScenario.state === "playing") {
        const ogreLights = ogreScenario.getDynamicLights?.() ?? [];
        for (const ol of ogreLights) {
            if (lights.length >= 8) break;
            lights.push(ol);
        }
    }
    renderer.setDynamicLights(lights);

    // Round 48 — sun flare HTML overlay
    sunFlare.update();

    // Round 54 — compute sun screen-space position + visibility for the
    // god ray pass. Mirrors the projection used by SunFlare. Visibility
    // fades when sun is below horizon, behind camera, or off-screen.
    {
        const sun = skyRenderer.getSunDir();
        if (!sun || sun[1] <= 0) {
            bloomPass.sunVisibility = 0.0;
        } else {
            const cy = Math.cos(camera.yaw),  sy = Math.sin(camera.yaw);
            const cp = Math.cos(camera.pitch), sp = Math.sin(camera.pitch);
            const fwd   = [sy * cp, sp, -cy * cp];
            const right = [cy, 0, sy];
            const up    = [-sy * sp, cp, cy * sp];
            const dF = sun[0]*fwd[0]   + sun[1]*fwd[1]   + sun[2]*fwd[2];
            if (dF <= 0.05) {
                bloomPass.sunVisibility = 0.0;
            } else {
                const dR = sun[0]*right[0] + sun[1]*right[1] + sun[2]*right[2];
                const dU = sun[0]*up[0]    + sun[1]*up[1]    + sun[2]*up[2];
                const tanHalf = Math.tan(70 * Math.PI / 360);
                const aspect  = window.innerWidth / window.innerHeight;
                const ndcX = (dR / dF) / (tanHalf * aspect);
                const ndcY = (dU / dF) / tanHalf;
                bloomPass.sunPosUV = [ndcX * 0.5 + 0.5, ndcY * 0.5 + 0.5];
                // Horizon fade + rear-fade. God rays still look great even
                // when sun is off-screen as long as it's roughly forward.
                const horizonFade = Math.min(1, sun[1] * 1.5);
                bloomPass.sunVisibility = horizonFade * Math.min(1, dF * 2.0);
            }
        }
    }
    profEnd("renderPrep");
    try { voxelFly.sight(visible, t); } catch (e) {}   // 2026-12-29 -- what the fly that lives here sees, as a picture

    if (tvWall.isActive()) {
        // Multi-cell render. Clear once for the whole canvas, then each
        // cell sets its viewport+scissor and renders without clearing.
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.disable(gl.SCISSOR_TEST);
        gl.clearColor(0.05, 0.05, 0.08, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        // Primary cell: voxels + water + entities (full overlay set)
        const primaryVp = tvWall.primaryViewport();
        const _stageCleanP = _stageHidesBackground();   // v442
        if (!_stageCleanP) {
            renderer.render(visible, camera, { viewport: primaryVp });
            // v418 — grass after opaque terrain, before transparent water.
            // Atmosphere-matched to the terrain renderer's sun + fog.
            vegetation.render(camera, t / 1000, {
                hasGround: _hasGround,
                sunDir:   renderer.sunDir,
                fogColor: renderer.fogColor,
                fogNear:  renderer.fogNear,
                fogFar:   renderer.fogFar,
                // v431 — storms/rain push the grass harder.
                windBoost: weatherSystem?.state === "storm" ? 2.4
                         : weatherSystem?.state === "rain"  ? 1.6
                         : 1.0,
            });
            // v4076 — moss after grass, same fog/sun so it fades into the horizon identically.
            mossPatches.render(camera, t / 1000, {
                hasGround: _hasGround,
                sunDir:   renderer.sunDir,
                fogColor: renderer.fogColor,
                fogNear:  renderer.fogNear,
                fogFar:   renderer.fogFar,
            });
            // v4077 — the root/arch landmark, same fog/sun. Its own render() is a no-op once placed except for
            // one static draw call -- no rebuild, no rescatter, unlike the ground covers above it.
            rootArchLandmark.render(camera, t / 1000, {
                hasGround: _hasGround,
                sunDir:   renderer.sunDir,
                fogColor: renderer.fogColor,
                fogNear:  renderer.fogNear,
                fogFar:   renderer.fogFar,
            });
            { const _n = performance.now(); waterField?.update((_n - _wfLast) / 1000); _wfLast = _n; }
            waterRenderer.update(performance.now());
            waterRenderer.render(camera, t / 1000);
            debrisRenderer.render(voxelDebris, camera);
            // Round 308 — civilian ragdolls as instanced cubes.
            debrisRenderer.render(civilianRagdolls, camera);
            debrisRenderer.render(floatingDebris, camera);   // v518 — buoyancy
            screenWall.render(camera);                        // v523 — in-world video wall
            civMarkerRenderer.render(civManager, camera);
            kaijuMarkerRenderer.render(kaijuManager, camera);
        }
        // Round 203 — advance reveal animations before snapshotting transforms.
        birthSpawner.update(performance.now());
        if (entityRenderer) {
            const allEntities = _overGround(_filterStageEntities(renderBridge.getVisibleEntities()));
            const consumedByMesh = entityMeshRenderer.render(allEntities, camera);
            const cubeEntities = consumedByMesh.size > 0
                ? allEntities.filter((e) => !consumedByMesh.has(e.id))
                : allEntities;
            entityRenderer.render(cubeEntities, camera);
        }
        // v785 — Gaussian splats. No-op until window.splatScene.load(...) runs
        // or a .ply/.splat file is dropped on the canvas. Drawn after the
        // entity meshes so splats correctly composite over solid geometry
        // (the renderer uses alpha-blend with depth-write disabled).
        // v817 — rig system: update bone-driven splat positions BEFORE
        // draw, then render bone overlays AFTER (so they show on top).
        try { window.rigSystem?.update?.(performance.now() * 0.001); } catch (e) {}
        try { splatScene.draw(camera); } catch (e) { /* render-loop must not throw */ }
        try { window.rigSystem?.drawOverlays?.(camera.viewProj, gl); } catch (e) {}
        try { window.worldLabels?.updateAll?.(camera.viewProj, canvas.width, canvas.height); } catch (e) {}
        // v873 — cape-shield overlay (defensive cloth barriers spawned via capeShield.spawnNear() etc)
        try { window.capeShieldManager?.update?.(); } catch (e) {}
        try { window.capeShieldManager?.drawOverlays?.(camera.viewProj, gl); } catch (e) {}
        // v876 — magic carpet (singleton; renders if magicCarpet.mount() was called)
        try { window.magicCarpetMain?.update?.(); } catch (e) {}
        try { window.magicCarpetMain?.drawOverlays?.(camera.viewProj, gl); } catch (e) {}
        try { voxelPlants.draw(); } catch (e) {}   // 2026-12-31 -- alien plants on the land
        try { voxelFly.draw(); } catch (e) {}   // 2026-12-29 -- the fly that lives here
        // v796 — beam ribbons. Iterate kaijuManager._activeBeams (set by camera
        // while LMB held + beam attack). Skipped when no entries.
        try {
            const beams = window.kaijuManager?._activeBeams;
            if (beams && beams.size > 0) {
                const nowB = performance.now();
                for (const [kid, beam] of beams) {
                    // v798 — expire entries past their TTL (player beams
                    // refresh each frame while LMB held; AI beams have
                    // a fixed 150ms TTL per shot)
                    if (beam.expiresAt && nowB > beam.expiresAt) {
                        beams.delete(kid);
                        continue;
                    }
                    const entry = BEAM_COLORS[beam.attackName] || [1.0, 1.0, 1.0, 0.85, 0.40];
                    const color = [entry[0], entry[1], entry[2], entry[3]];
                    const halfWidth = entry[4] ?? 0.40;
                    beamRibbonRenderer.drawBeam(camera.viewProj, camera, beam.source, beam.target, color, halfWidth);
                }
            }
        } catch (e) { /* render-loop must not throw */ }
        // v419 — WAD Doom sprite billboards (alpha-tested, depth-writing).
        // No-op until a WAD with sprites is voxelized, or wadSprites.test().
        if (window._wadBillboards) {
            // v697 — tick animated billboards before draw so frame letters
            // (A→B→C...) advance based on elapsed time. No-op if nothing
            // animated. See BillboardManager.setAnimation + .update.
            // v699 — also pass camera so 8-direction rot pick can fire.
            try { window._wadBillboards.update(t, camera); } catch {}
            wadBillboardRenderer.render(window._wadBillboards, camera, {
                fogColor: renderer.fogColor, fogNear: renderer.fogNear, fogFar: renderer.fogFar,
            });
        }
        // v421 — aquarium glass + caustics (transparent; no-op unless the
        // aquarium demo is active). Last in the main view so it blends
        // over the terrain, creatures, and algae.
        aquariumTank.render(camera, t / 1000);
        gl.disable(gl.SCISSOR_TEST);

        // Each registered satellite screen: bare voxel + water render. No
        // highlights, no entity overlays — keeps these as clean
        // surveillance views per the design intent.
        // v622 — multi-screen views were rendering terrain even when the
        // active demo declared isolation exclusive/clean. That's why
        // "blank → cameras → multiview" showed the kaiju world. Gate the
        // satellite renders the same way the primary view is gated.
        const _stageCleanS = _stageHidesBackground();
        for (const screen of tvWall.screens) {
            if (!screen.viewport) continue;
            if (!_stageCleanS) renderer.render(visible, screen.camera, { viewport: screen.viewport });
            if (!_stageCleanS) waterRenderer.render(screen.camera, t / 1000);
            gl.disable(gl.SCISSOR_TEST);
        }

        // 2D overlay: grid + per-screen captions
        tvOverlay.render(tvWall, screenAgents);
    } else {
        // Original full-canvas path (v2.15 behaviour)
        // Round 43k - directional sun shadow pass first. Renders terrain
        // depth from sun perspective into shadowPass's depth texture.
        // The main voxel program samples it during the normal pass below.
        // On the very first frame after a regenerate, meshes don't exist
        // yet — shadow map is empty and no shadows appear; on the next
        // frame, meshes have been built (by the prior normal render)
        // and the shadow map populates.
        if (shadowPass.enabled && gfxSettings.get("shadows")) {
            profStart("shadowPass");
            const lightVP = shadowPass.buildLightMatrix(camera, renderer.sunDir);
            if (shadowPass.bind()) {
                renderer.renderDepth(visible, lightVP);
                // Round 50 - entity + turret shadow casting. Splits the
                // entity list two ways:
                //   - Entities with a loaded mesh asset -> EntityMeshRenderer
                //     depth pass (replicates skinning + yaw/tilt + procedural
                //     anim chain, so shadows track posed/rigged meshes).
                //   - Entities without a loaded mesh -> EntityCubeRenderer
                //     depth pass (same fall-through as color pass).
                // Both reuse already-built VAOs + instance buffers.
                if (entityRenderer?.renderDepth) {
                    const allEntities = _overGround(renderBridge.getVisibleEntities());
                    const meshShadowCasters = [];
                    const cubeShadowCasters = [];
                    for (const e of allEntities) {
                        if (!e.assetId) {
                            cubeShadowCasters.push(e);
                            continue;
                        }
                        const cached = entityMeshRenderer?.loader?.cache?.get?.(e.assetId);
                        if (cached) meshShadowCasters.push(e);
                        else        cubeShadowCasters.push(e);
                    }
                    if (entityMeshRenderer?.renderDepth && meshShadowCasters.length > 0) {
                        entityMeshRenderer.renderDepth(meshShadowCasters, lightVP);
                    }
                    if (cubeShadowCasters.length > 0) {
                        entityRenderer.renderDepth(cubeShadowCasters, lightVP);
                    }
                }
                if (ogreScenario.active && turretRenderer?.renderDepth) {
                    turretRenderer.renderDepth(ogreScenario.getTurretInstances(), lightVP);
                }
                // v881 — cape-shield + magic carpet shadow casting
                try { window.capeShieldManager?.renderDepth?.(lightVP, gl); } catch (e) {}
                try { window.magicCarpetMain?.renderDepth?.(lightVP, gl); } catch (e) {}
                shadowPass.unbind();
                renderer.shadowVP = lightVP;
                renderer.shadowMap = shadowPass.getDepthTexture();

                // Round 301/302 — CSM: render each cascade into its own
                // depth FBO. Round 302 enabled FS-side consumption — when
                // window.csm._renderOn the voxel renderer now SAMPLES
                // these cascade maps instead of the single shadow map.
                // Falls back to single-cascade if _renderOn is false.
                if (csm?.enabled && window.csm?._renderOn) {
                    // Camera basis from yaw/pitch (engine convention:
                    // yaw=0 → look toward -Z, +pitch looks up).
                    const cy = Math.cos(camera.yaw  ?? 0), sy = Math.sin(camera.yaw  ?? 0);
                    const cp = Math.cos(camera.pitch ?? 0), sp = Math.sin(camera.pitch ?? 0);
                    const fwd = _csmFwd, right = _csmRight, up = _csmUp;   // PATCH-H6 -- persistent basis vectors
                    fwd.x = sy * cp; fwd.y = sp; fwd.z = -cy * cp;
                    right.x = cy; right.y = 0; right.z = sy;
                    // up = right × fwd
                    up.x = right.y * fwd.z - right.z * fwd.y;
                    up.y = right.z * fwd.x - right.x * fwd.z;
                    up.z = right.x * fwd.y - right.y * fwd.x;
                    _csmParm.position = camera.position;               // buildLightMatrices consumes synchronously
                    _csmParm.fovY   = camera.fov ?? Math.PI / 4;
                    _csmParm.aspect = canvas.width / canvas.height;
                    csm.buildLightMatrices(_csmParm, renderer.sunDir);
                    for (let i = 0; i < csm.getNumCascades(); i++) {
                        if (csm.bind(i)) {
                            const cascadeVP = csm.getLightVP(i);
                            renderer.renderDepth(visible, cascadeVP);
                            csm.unbind();
                        }
                    }
                    // Round 302 — hand csm + cam forward to the renderer
                    // so its FS can sample per-cascade. Setting these
                    // here (after rendering cascades) means the FS sees
                    // up-to-date data on the same frame.
                    renderer.csm = csm;
                    renderer.camForward = fwd;
                } else {
                    renderer.csm = null;
                }
            }
            profEnd("shadowPass");
        } else {
            renderer.shadowVP = null;
            renderer.shadowMap = null;
            renderer.csm = null;
        }
        // Round 24 — render scene into bloom FBO, then apply post-process
        bloomPass.bind();
        if (_upPass && _upPass === fsr2Pass) { fsr2Pass.also = _tellFsr2; fsr2Pass.begin(camera); }   // the camera moves by part of a pixel, until end(): every draw of the scene goes between the two
        profStart("render.voxels");
        const _stageClean = _stageHidesBackground();   // v442 — exclusive demo = empty stage
        // v458 — a clean stage skips the terrain pass, which is what normally
        // overwrites the whole bloom FBO each frame. Without it the FBO keeps
        // the PREVIOUS frame's pixels and the sky only partially covers them →
        // the "frozen frame smears on top of itself" bug. Clear it so the
        // empty room starts from a blank buffer; the sky paints the backdrop.
        if (_stageClean) {
            // v462 — an EXCLUSIVE stage (blank sandbox / rig test) is a true
            // void: a solid backdrop with no sky/atmosphere at all. A "clean"
            // isolation demo keeps a plain sky-grey wash. Backdrop is settable
            // via window._stageBackdrop = [r,g,b] (e.g. green/blue for chroma).
            const _exclusiveVoid = (window._demoIsolation === "exclusive");
            const bd = _exclusiveVoid ? (window._stageBackdrop || [0.05, 0.06, 0.09]) : [0.52, 0.64, 0.76];
            gl.clearColor(bd[0], bd[1], bd[2], 1);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        }
        if (!_stageClean) renderer.render(visible, camera);
        profEnd("render.voxels");
        // v442 — instanced grass. Previously this was ONLY drawn in the
        // TV-wall branch, so in the normal single-view path grass never
        // rendered at all ("is there grass?" — yes, it just wasn't shown).
        if (!_stageClean && !world.flat) {   // a flat floor laid for a demo is bare
            vegetation.render(camera, t / 1000, {
                hasGround: _hasGround,
                noOutline: true,
                sunDir:   renderer.sunDir,
                fogColor: renderer.fogColor,
                fogNear:  renderer.fogNear,
                fogFar:   renderer.fogFar,
                windBoost: weatherSystem?.state === "storm" ? 2.4
                         : weatherSystem?.state === "rain"  ? 1.6
                         : 1.0,
            });
            // v4076 — moss, same fog/sun as grass. See the primary-viewport call above for why this exists
            // as a second call site at all (v442's note): the normal single-view path renders here too.
            mossPatches.render(camera, t / 1000, {
                hasGround: _hasGround,
                noOutline: true,
                sunDir:   renderer.sunDir,
                fogColor: renderer.fogColor,
                fogNear:  renderer.fogNear,
                fogFar:   renderer.fogFar,
            });
            // v4077 — the root/arch landmark, same second call site as moss above.
            rootArchLandmark.render(camera, t / 1000, {
                hasGround: _hasGround,
                sunDir:   renderer.sunDir,
                fogColor: renderer.fogColor,
                fogNear:  renderer.fogNear,
                fogFar:   renderer.fogFar,
            });
        }
        // Sky renders AFTER terrain — at far depth (z=1), depth test
        // LEQUAL passes only at pixels not covered by terrain. Cheap
        // and correct. (Kept on a clean stage as a neutral backdrop.)
        profStart("render.sky+atmosphere");
        // Grass and moss have marked their pixels in the picture's alpha (no outline there, render/bloomPass.js). What is
        // see-through and drawn over them leaves the mark alone, and what is solid replaces it.
        const markStays = (on) => gl.colorMask(true, true, true, !on);
        markStays(true);
        // v462 — no sky on an exclusive void stage (it would paint over the
        // solid backdrop and reintroduce "atmosphere" into the blank sandbox).
        if (window._demoIsolation !== "exclusive") skyRenderer.render(camera);
        // v438 — wind-driven clouds. Share the grass's exact wind vector so
        // sky and field drift together; storm/rain push them faster.
        if (cloudLayer.enabled && !_stageClean) {
            const windBoost = weatherSystem.state === "storm" ? 2.4 : weatherSystem.state === "rain" ? 1.6 : 1.0;
            const wind = vegetation.windVector(t / 1000, { windBoost });
            cloudLayer.update(dt, wind, camera.position.x, camera.position.z);
            cloudLayer.render(camera, skyRenderer.sunColor);
        }
        // Round 157 — clouds + lightning streak. Depth-tested (terrain
        // occludes), depth-write off (entities behind can still draw).
        // v460 — clean rooms get a plain quiet sky: no drifting clouds, no
        // weather (rain/storm/lightning). Keeps a blank sandbox distraction-free.
        if (!_stageClean) atmosphereSystem.render(camera);
        if (!_stageClean && cloudVolume && cloudVolume.enabled) {
            try { cloudVolume.setSun(skyRenderer.getSunDir(), skyRenderer.getSunColor ? skyRenderer.getSunColor() : undefined); cloudVolume.setSkyTint(skyRenderer.getHorizonColor()); cloudVolume.render(camera); } catch (e) {}
        }
        markStays(false);
        profEnd("render.sky+atmosphere");
        profStart("render.debris+markers");
        if (!_stageClean) {
            debrisRenderer.render(voxelDebris, camera);
            debrisRenderer.render(civilianRagdolls, camera);   // round 308
            debrisRenderer.render(floatingDebris, camera);     // v518 — buoyancy
            screenWall.render(camera);                          // v523 — in-world video wall
            civMarkerRenderer.render(civManager, camera);
            kaijuMarkerRenderer.render(kaijuManager, camera);
        }
        if (!_stageClean) highlight.render(camera);   // no box round a block that is not shown
        selectionHighlight.render(camera);   // v613 — persistent cyan box for clicked voxel
        profEnd("render.debris+markers");
        if (entityRenderer) {
            profStart("render.entities");
            const allEntities = _overGround(_filterStageEntities(renderBridge.getVisibleEntities()));
            const consumedByMesh = entityMeshRenderer.render(allEntities, camera);
            const cubeEntities = consumedByMesh.size > 0
                ? allEntities.filter((e) => !consumedByMesh.has(e.id))
                : allEntities;
            entityRenderer.render(cubeEntities, camera);
            if (fsr2Pass?.viewProj) seeScene(fsr2Pass.movers, { entities: allEntities, boundsOf: (e) => consumedByMesh.has(e.id) ? entityMeshRenderer.assetVAOs.get(e.assetId)?.mesh.bounds : null, bonesOf: bonesIn(entityMeshRenderer), debris: [voxelDebris, floatingDebris], ragdolls: [civilianRagdolls] });   // where each was a frame ago
            profEnd("render.entities");
        }
        try { window.rigSystem?.update?.(performance.now() * 0.001); } catch (e) {}
        try { window.worldLabels?.updateAll?.(fsr2Pass?.viewProj || camera.viewProj, canvas.width, canvas.height); } catch (e) {}
        // v873 — cape-shield overlay (defensive cloth barriers spawned via capeShield.spawnNear() etc)
        try { window.capeShieldManager?.update?.(); } catch (e) {}
        try { window.capeShieldManager?.drawOverlays?.(camera.viewProj, gl); } catch (e) {}
        // v876 — magic carpet (singleton; renders if magicCarpet.mount() was called)
        try { window.magicCarpetMain?.update?.(); } catch (e) {}
        try { window.magicCarpetMain?.drawOverlays?.(camera.viewProj, gl); } catch (e) {}
        try { voxelPlants.draw(); } catch (e) {}   // 2026-12-31 -- alien plants on the land
        try { voxelFly.draw(); } catch (e) {}   // 2026-12-29 -- the fly that lives here
        // Round 43r - OGRE defender turrets (half-dome + rotating tube)
        // rendered as a dedicated instanced pass. Empty list when no OGRE
        // active so cost is zero outside the scenario.
        if (ogreScenario.active) {
            turretRenderer.sunDir   = renderer.sunDir;
            turretRenderer.fogColor = renderer.fogColor;
            turretRenderer.fogNear  = renderer.fogNear;
            turretRenderer.fogFar   = renderer.fogFar;
            turretRenderer.render(ogreScenario.getTurretInstances(), camera);
        }
        if (fsr2Pass?.viewProj) try { const C = window.magicCarpetMain; seeMore(fsr2Pass.movers, { turrets: ogreScenario.active ? ogreScenario.getTurretInstances() : [], cloths: [...(window.capeShieldManager?.shields || []).filter((s) => s.alive), ...(C?.mounted ? [C] : [])], flies: voxelFly.it?.seen?.() || [] }); } catch (e) {}
        // 2027-01-01 -- see-through, and no depth of their own: after all that is solid, which used to paint over the smoke before it. FSR 2 keeps the picture from before them, and so knows where they are.
        if (fsr2Pass?.viewProj && (gpuParticles.aliveCount || gpuParticles.pendingSpawns || splatScene.layers.size || window.kaijuManager?._activeBeams?.size)) fsr2Pass.under(bloomPass.sceneFBO);
        // v401 — GPU particle system. Update + render alongside debris
        // so the same blend/depth-write state expectations hold. The
        // camera passed here needs viewProj/right/up; the engine's
        // camera class exposes them.
        if (gpuParticles?.isSupported()) {
            gpuParticles.update(dt);
            markStays(true); gpuParticles.render(camera); markStays(false);
        }
        try { splatScene.draw(camera); } catch (e) { /* render-loop must not throw */ }
        try { window.rigSystem?.drawOverlays?.(camera.viewProj, gl); } catch (e) {}
        // v796 — beam ribbons. Iterate kaijuManager._activeBeams (set by camera
        // while LMB held + beam attack). Skipped when no entries.
        try {
            const beams = window.kaijuManager?._activeBeams;
            if (beams && beams.size > 0) {
                const nowB = performance.now();
                for (const [kid, beam] of beams) {
                    // v798 — expire entries past their TTL (player beams
                    // refresh each frame while LMB held; AI beams have
                    // a fixed 150ms TTL per shot)
                    if (beam.expiresAt && nowB > beam.expiresAt) {
                        beams.delete(kid);
                        continue;
                    }
                    const entry = BEAM_COLORS[beam.attackName] || [1.0, 1.0, 1.0, 0.85, 0.40];
                    const color = [entry[0], entry[1], entry[2], entry[3]];
                    const halfWidth = entry[4] ?? 0.40;
                    beamRibbonRenderer.drawBeam(camera.viewProj, camera, beam.source, beam.target, color, halfWidth);
                }
            }
        } catch (e) { /* render-loop must not throw */ }
        // Round 50 — copy depth so water + particles can sample it
        // for shoreline foam + soft alpha. Round 51 — also copy color
        // so water can SSR-sample it for reflections.
        bloomPass.copySceneDepth();
        bloomPass.copySceneColor();
        const sceneDepthTex = bloomPass.getSceneDepthTex();
        const sceneColorTex = bloomPass.getSceneColorTex();
        waterRenderer.setSceneDepth?.(sceneDepthTex);
        waterRenderer.setSceneColor?.(sceneColorTex);
        particles.setSceneDepth?.(sceneDepthTex);

        profStart("waterUpdate");
        { const _n = performance.now(); waterField?.update((_n - _wfLast) / 1000); _wfLast = _n; }
        waterRenderer.update(performance.now());
        profEnd("waterUpdate");
        profStart("waterRender");
        // v459 — water is its own pass (not part of renderer.render), so it
        // leaked into clean demos even after the terrain was hidden. Skip it
        // on a clean stage so the empty room has no stray water surfaces.
        if (!_stageClean) { markStays(true); waterRenderer.render(camera, t / 1000); markStays(false); }
        profEnd("waterRender");
        // Round 23 — particles render last so alpha blends over
        // everything (terrain, water, entities)
        profStart("particlesRender");
        // v463 — an exclusive void stage (blank sandbox) shows no particles, so
        // leftover weather (snow/rain) from a prior demo can't bleed in.
        if (gfxSettings.get("particles") && window._demoIsolation !== "exclusive") { markStays(true); particles.render(camera); markStays(false); }
        profEnd("particlesRender");

        // v341 — splat render. Draws after particles (which are also
        // transparent) but before bloom so the splat contributes to the
        // bright-pass. Each splat self-sorts internally so adding more
        // doesn't blow up render order (though each one's a separate
        // draw call — see window.splat helper).
        if (_activeSplats.length > 0) {
            profStart("splatRender");
            const camPos = [camera.position.x, camera.position.y, camera.position.z];
            for (const sp of _activeSplats) {
                try { sp.draw(camera.viewMatrix, camera.projMatrix, camPos); }
                catch (e) { console.warn("[splat] draw failed:", e); }
            }
            profEnd("splatRender");
        }

        // v348 — P3D mesh entities (loaded via window.p3d.load). Rendered
        // right after splats so they share the same world layer.
        if (_p3dRenderer && _p3dRenderer.entities.length > 0) {
            profStart("p3dEntities");
            try { _p3dRenderer.render(camera); }
            catch (e) { console.warn("[p3d] render failed:", e); }
            profEnd("p3dEntities");
        }

        // v349 — OVM sparse voxel entities (loaded via window.ovm.load).
        // Same slot — multi-entity dual-grid renderer.
        if (_ovmRenderer.entities.length > 0) {
            profStart("ovmEntities");
            try { _ovmRenderer.render(camera); }
            catch (e) { console.warn("[ovm] render failed:", e); }
            profEnd("ovmEntities");
        }

        // v350 — MOL molecular structures (loaded via window.mol.load
        // or window.mol.loadPdb). Instanced icosphere atoms.
        if (_molRenderer.entities.length > 0) {
            profStart("molEntities");
            try { _molRenderer.render(camera); }
            catch (e) { console.warn("[mol] render failed:", e); }
            profEnd("molEntities");
        }

        // v350 — render hook for the in-demo MolDemo instance (handles
        // its own auto-rotate). Cleared on demo stop.
        if (_molDemoRenderHook) {
            profStart("molDemoRender");
            try { _molDemoRenderHook(); }
            catch (e) { console.warn("[mol-demo] render failed:", e); }
            profEnd("molDemoRender");
        }

        // v351 — MTO medical tomography world entities + demo hook.
        if (_mtoRenderer.entities.length > 0) {
            profStart("mtoEntities");
            try { _mtoRenderer.render(camera); }
            catch (e) { console.warn("[mto] render failed:", e); }
            profEnd("mtoEntities");
        }
        if (_mtoDemoRenderHook) {
            profStart("mtoDemoRender");
            try { _mtoDemoRenderHook(); }
            catch (e) { console.warn("[mto-demo] render failed:", e); }
            profEnd("mtoDemoRender");
        }

        // v353 — WND fluid field volume-raymarched world entities + demo hook.
        if (_wndRenderer.entities.length > 0) {
            profStart("wndEntities");
            try { _wndRenderer.render(camera); }
            catch (e) { console.warn("[wnd] render failed:", e); }
            profEnd("wndEntities");
        }
        if (_wndDemoRenderHook) {
            profStart("wndDemoRender");
            try { _wndDemoRenderHook(); }
            catch (e) { console.warn("[wnd-demo] render failed:", e); }
            profEnd("wndDemoRender");
        }

        // v356 — Format showcase: runs all 5 format renderers in one
        // self-contained orbiting scene. Renders LAST so its entities
        // appear in front of any background rendering.
        if (_showcaseDemoRenderHook) {
            profStart("showcaseRender");
            try { _showcaseDemoRenderHook(); }
            catch (e) { console.warn("[showcase] render failed:", e); }
            profEnd("showcaseRender");
        }

        // v965 — bare grid-plane blank world (drawn on the dark exclusive
        // backdrop after voxels/sky/atmosphere are suppressed). Hook is null
        // unless window.gridWorld is on, so zero cost otherwise.
        if (_gridRenderHook) {
            try { _gridRenderHook(); }
            catch (e) { console.warn("[gridWorld] render failed:", e); }
        }

        // v360 — Retro game demos (HTML canvas overlays, no GL work)
        if (_snakeDemoRenderHook) {
            profStart("snakeRender");
            try { _snakeDemoRenderHook(); }
            catch (e) { console.warn("[snake] render failed:", e); }
            profEnd("snakeRender");
        }
        if (_tronDemoRenderHook) {
            profStart("tronRender");
            try { _tronDemoRenderHook(); }
            catch (e) { console.warn("[tron] render failed:", e); }
            profEnd("tronRender");
        }

        // v343 — NRC demo render (when active). Hook is null when the
        // demo isn't running, so no cost outside the demo.
        if (_nrcRenderHook) {
            profStart("nrcRender");
            try { _nrcRenderHook(); }
            catch (e) { console.warn("[nrc] render failed:", e); }
            profEnd("nrcRender");
        }

        // v344 — Flow Matching demo render (when active).
        if (_flowRenderHook) {
            profStart("flowRender");
            try { _flowRenderHook(); }
            catch (e) { console.warn("[flow] render failed:", e); }
            profEnd("flowRender");
        }

        // v653 — Resume FX demo render (portfolio meta-demo).
        if (_resumeFxRenderHook) {
            profStart("resumeFxRender");
            try { _resumeFxRenderHook(); }
            catch (e) { console.warn("[resumeFx] render failed:", e); }
            profEnd("resumeFxRender");
        }

        // v654 — Engine Saga demo render (Star Wars-style feature crawl).
        if (_engineSagaRenderHook) {
            profStart("engineSagaRender");
            try { _engineSagaRenderHook(); }
            catch (e) { console.warn("[engineSaga] render failed:", e); }
            profEnd("engineSagaRender");
        }

        // v345 — O-Voxel (.ovm) demo render (when active).
        if (_ovmRenderHook) {
            profStart("ovmRender");
            try { _ovmRenderHook(); }
            catch (e) { console.warn("[ovm] render failed:", e); }
            profEnd("ovmRender");
        }

        // v347 — Pixal3D (.p3d) demo render (when active).
        if (_p3dRenderHook) {
            profStart("p3dRender");
            try { _p3dRenderHook(); }
            catch (e) { console.warn("[p3d] render failed:", e); }
            profEnd("p3dRender");
        }
        fsr2Pass?.end(camera);
        // Round 13 — gather heat sources from OGRE scenario, project to UV
        if (ogreScenario.active && ogreScenario.state === "playing") {
            bloomPass.setHeatSources(ogreScenario.getHeatSources?.() ?? [], camera);
        } else {
            bloomPass.setHeatSources([], camera);
        }
        // Round 24 — extract brights, blur, composite to default FB
        // Round 43l - godrays + water SSR are toggleable; bloom is
        // always-on (it's the only path that composites to the default
        // framebuffer).
        bloomPass.godRayStrength = gfxSettings.get("godrays") ? 0.7 : 0.0;
        if (waterRenderer._ssrStrength !== undefined) {
            waterRenderer._ssrStrength = gfxSettings.get("water_ssr") ? 0.65 : 0.0;
        }
        if (waterRenderer._refractStrength !== undefined) {
            waterRenderer._refractStrength = gfxSettings.get("water_refraction") ? 1.0 : 0.0;
        }
        // v432 — grass + slope-smoothing driven by the graphics settings
        // panel (both default ON). gfxSettings is the source of truth.
        vegetation.enabled = gfxSettings.get("grass");
        // v4076 — moss, same source of truth as grass.
        mossPatches.enabled = gfxSettings.get("moss");
        // v4077 — the root/arch landmark, same source of truth.
        rootArchLandmark.enabled = gfxSettings.get("rootarch");
        // screen-space anti-aliasing, same source of truth -- off by default (GFX panel "Anti-aliasing").
        if (fxaaPass) fxaaPass.enabled = fxaaPass.ok && gfxSettings.get("fxaa");
        if (smaaPass) smaaPass.enabled = smaaPass.ok && gfxSettings.get("smaa");
        if (renderer.slopesEnabled !== undefined) {
            renderer.slopesEnabled = gfxSettings.get("slopes");
        }
        renderer.smoothTerrain = gfxSettings.get("mc_terrain");   // v434
        profStart("postProcess.bloom");
        // v359 — quality preset can toggle bloom at runtime. _enabled
        // is set on bloomPass by the QualityPresetPanel mount logic, and
        // read by apply() itself.
        bloomPass.setView(camera.getViewProjMatrix());
        const _phOn = !!(phosphorPass && phosphorPass.ok && phosphorPass.enabled);
        // screen-space anti-aliasing -- opt-in (ui/graphicsSettings.js "fxaa", default off; the retro/CRT
        // look this tree leans on often reads aliasing as in-theme rather than a defect).
        // 2026-11-22: the slot holds SMAA when its toggle is on, else FXAA (render/smaaPass.js has fxaaPass.js's shape: inputFBO, outputFBO, render)
        const aaPass = smaaPass && smaaPass.ok && smaaPass.enabled ? smaaPass : fxaaPass;
        const _fxOn = !!(aaPass && aaPass.ok && aaPass.enabled) && !(_upPass && _upPass === fsr2Pass);
        if (_phOn) {
            // v1074 — tint follows the live in-game effect color (--game-color),
            // throttled to ~4Hz to avoid per-frame style reflow.
            const _now = performance.now();
            if (_now - (window.__phTintT || 0) > 250) {
                window.__phTintT = _now;
                try {
                    const gc = getComputedStyle(document.documentElement).getPropertyValue("--game-color").trim();
                    const h = gc.replace(/^#/, "");
                    if (h.length === 6) { const n = parseInt(h, 16); if (!isNaN(n)) phosphorPass.setTint([((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]); }
                } catch (e) {}
            }
        }
        // The chain, each pass writing into the next one's buffer and the last to the screen: bloom's composite, the anti-aliasing slot, FSR 1, the CRT. FSR 2 stands for both middle ones.
        // The anti-aliasing smooths the clean rendered image, and FSR 1 wants an anti-aliased one; both come before the CRT shader's barrel and
        // scanlines reshape it, and the CRT draws at the canvas's size whatever the scene's is.
        const crtIn = _phOn ? phosphorPass.inputFBO : null, upIn = _upPass ? _upPass.inputFBO : crtIn;
        bloomPass.outlineLater = !!_upPass;      // an upscaler draws the outlines itself, last; a headset's eyes, which have none, get them from the composite
        bloomPass.outputFBO = _fxOn ? aaPass.inputFBO : upIn;
        bloomPass.apply(); bloomPass.outlineLater = false;                               // with Bloom switched off too: only the glow is left out. Skipped, as it was until v4952, the screen stayed black.
        bloomPass.outputFBO = null;
        if (_fxOn) { aaPass.outputFBO = upIn; aaPass.render(); aaPass.outputFBO = null; }
        if (_upPass) { _upPass.outputFBO = crtIn; _upPass.render(bloomPass.sceneDepth, bloomPass.colorCopyTex, bloomPass.sceneTex, bloomPass.outlineLook()); _upPass.outputFBO = null; }
        if (_phOn) phosphorPass.render(performance.now());   // CRT shader -> screen
        profEnd("postProcess.bloom");
        // Clear overlay when wall is off
        tvOverlay.render(tvWall, screenAgents);
    }

    // Round 43p - publish frame stats for GFX panel readout (~5Hz to
    // avoid layout thrash on every frame).
    profStart("perfStats");
    {
        const fps = dt > 0 ? Math.round(1 / dt) : 0;
        const ps = window._perfStats;
        ps.fps = fps;
        ps.frameMs = (dt * 1000).toFixed(1);
        ps.build = renderer.stats?.lastBuildMs?.toFixed(1) ?? "0";
        ps.entCount = entityRenderer ? entityRenderer.lastDrawn : 0;
        ps.chunksDrawn  = renderer.stats?.chunksDrawn ?? 0;
        ps.chunksCulled = renderer.stats?.chunksCulled ?? 0;
        // Round 291 — adaptive view distance reads from ps.fps and
        // calls world.growGrid / shrinkGrid as appropriate. No-op when
        // disabled. Ticks every frame so the sample window stays full.
        try { dynamicGridRadius?.tick(dt); } catch (e) {
            console.warn("[gridGrow.tick]", e?.message ?? e);
        }
        if ((t - _lastPerfWrite) > 200) {   // 2026-12-28: it also asked whether the millisecond had changed, which is every frame
            _lastPerfWrite = t;
            const set = (id, v) => { const el = document.getElementById(id); if (el && el.textContent !== String(v)) el.textContent = v; };
            set("gfx-fps",     ps.fps);
            set("gfx-frame",   ps.frameMs);
            set("gfx-chunks",  ps.chunksDrawn);
            set("gfx-culled",  ps.chunksCulled);
            set("gfx-build",   ps.build);
            set("gfx-queue",   renderer.stats?.workerQueue ?? 0);
            set("gfx-ents",    ps.entCount);
        }
    }
    profEnd("perfStats");

    // v4174 -- the frame was drawn, so the glass now shows THIS camera pose. Recording it here (inside the
    // guard, after the draw) and not at the decision is the whole point: the probe compares against what is
    // ON SCREEN, not against the last frame we happened to look at.
    try { const c = window.camera; if (c && c.position) { _fdCamX = c.position.x; _fdCamY = c.position.y; _fdCamZ = c.position.z; _fdCamYaw = c.yaw; _fdCamPitch = c.pitch; } } catch (e) {}
    }   // v4179 -- close the non-XR branch
    }   // v4174 -- close the dirty-flag draw guard

    // v4184 -- *** THE HUD READOUT MOVED OUT OF THE DIRTY-FLAG GUARD, AND IT WAS INSIDE IT BY MY OWN
    // *** MISTAKE AT v4174. *** The guard exists to skip the GL DRAW when the scene has not changed. This
    // block draws no pixels at all -- it writes textContent into DOM elements: fps, chunk count, position,
    // weather, time of day. Skipping it froze a LIVE DIAGNOSTIC because the 3D scene happened to be still,
    // which is precisely what ui/morphDigits.js's v3531 rule forbids: a reader must never be shown a number
    // they cannot trust. FPS keeps changing on a static scene, and so does the clock.
    //
    // It was inside the non-XR branch too, so a headset froze it as well. Out here it runs every frame in
    // every mode, costing nothing it was not already costing -- the block has throttled itself to
    // engineConfig.hudHz (10Hz by default) since round 314.
    //
    // FOUND BY DOING THE CENSUS RATHER THAN BY READING THE GUARD: asking what each of the twelve HUD and
    // panel tickers could do to the picture is what surfaced that one of them was on the wrong side of it.
    profStart("hudUpdate");
    // Round 314 — throttle hud.update to engineConfig.hudHz (default 10Hz).
    // The full snapshot+update is ~10-30ms; running it at 60Hz costs
    // 6-18ms/frame on top of useful work. 10Hz keeps the HUD readable
    // while reclaiming roughly 5/6 of that cost.
    const _hudIntervalMs = 1000 / Math.max(1, window.engineConfig?.hudHz ?? 10);
    if (t - _lastHudT >= _hudIntervalMs) {
        _lastHudT = t;
        hud.update({
        fps: dt > 0 ? Math.round(1 / dt) : 0,
        chunks: visible.length,
        chunksGrid: {
            radius: world.gridRadius,
            camCx: Math.floor(camera.position.x / world.chunkSize),
            camCz: Math.floor(camera.position.z / world.chunkSize),
            // visible chunks set: every chunk currently meshed and drawn
            visibleSet: new Set(visible.map(c => `${c.cx},${c.cz}`)),
            // total loaded into world.chunks (may exceed mesh cache during build)
            loadedSet: new Set([...world.chunks.keys()]),
        },
        pos: camera.position,
        worldEdge: world.gridRadius * world.chunkSize,    // Round 41
        hit: lastHit,
        entityDrawn: entityRenderer ? entityRenderer.lastDrawn : 0,
        entityMode: entityRenderMode,
        mode: camera.mode,    // Round 28 — observer vs fp
        weather: weatherSystem.state,        // Round 32
        timeOfDay: weatherSystem.timeOfDayLabel(),
        entityMesh: entityMeshRenderer.snapshot(),
        assets: assetLoader.snapshot(),
        debris: voxelDebris.snapshot(),
        ai: {
            agents: aiManager.agents.length,
            ticks: aiManager.tickedCount,
            cmdsTotal: aiManager.queue?.flushedTotal ?? 0,
            memorySize: memoryField.size(),
        },
        gpu: gpuMemory.snapshot(),
        water: waterRenderer.snapshot(),
        tv: {
            cols: tvWall.cols,
            rows: tvWall.rows,
            screens: [...screenAgents.values()].map(a => a.snapshot()),
        },
        ollama: ollama.snapshot(),
        persistence: persistence.snapshot(),
        editor: editor.snapshot(),
        sim: {
            enabled: simEnabled,
            rain:  world.rain.snapshot(),
            fluid: world.fluid.snapshot(),
            hydro: world.hydraulic.snapshot(),
        },
        civ: {
            count: civManager.size(),
            scans: civLoop.scanCount,
            events: civEvents.totalEmitted,
            stability: optimizer.metrics.stability,
            entropy:   optimizer.metrics.entropy,
            params:    optimizer.params,
            narrative: director.getScript() || "",
            scanner:   civLoop.lastScannerUsed,
        },
    });
    }    // round 314 — close throttle conditional
    profEnd("hudUpdate");

    // Round 313 — postRenderTicks wraps the long list of subsystem
    // ticks that run after rendering. Suspected major contributor to
    // the uninstrumented gap — many of these CLAIM to be no-ops when
    // their feature isn't active, but the per-call overhead of N small
    // function calls adds up. If this section is large in the profile,
    // we'll split further to find the heaviest tickers.
    try { if (window._swekThumbQueue && window._swekThumbQueue.length) _swekDrainThumbs(); } catch (e) {}   // v1764 in-frame thumbnail capture
    profStart("postRenderTicks");
    // Round 124 — first-person kaiju drive stamina readout
    kaijuStaminaHud.update();
    // Round 129 — multiplayer state send + label position update
    remotePlayers.update();
    // Round 215 — FPS shooter mode (only ticks when active)
    fpsShooter.tick(dt);
    // Round 216 — bots tick (no-op when no bots are spawned)
    botManager.tick(dt);
    // Round 217 — minimap + companion broadcast (cheap when no layout)
    wadMap.tick(dt);
    // Round 221 — FPS autopilot (no-op when not engaged)
    fpsAutopilot.tick(dt);
    // Round 222 — bob pickups, pulse exit portal (no-op when no level)
    wadVisualPolish.tick(dt);
    // Round 227 — emit flame + ember particles from each WAD torch
    torchLighter.tick(dt);
    // Round 228 — perf dashboard (no-op when hidden)
    perfDashboard.tick(dt);
    // Round 231 — boss phase manager (no-op until mini-boss exists)
    bossPhaseManager.tick(dt);
    // Round 235 — vision modes (compass / overlays update each frame)
    visionModes.tick(dt);
    // Round 241 — swim physics; ticked BEFORE space suit so the
    // submersion state is fresh when SpaceSuit reads swimMode.isSubmerged()
    swimMode.tick(dt);
    // v526 — auto underwater caustics: shimmer overlay + depth tint follow the
    // submerged eye (FPS levels via SwimMode, open water via the voxel check).
    // Adds gentle free-fly drag, captured/restored on transition so it never
    // clobbers the user's base move speed.
    try {
        if (window.underwater?.auto) {
            const swimSub = swimMode.isSubmerged();
            const sub = swimSub || _eyeUnderwater();
            underwaterFx.update(dt, sub);
            if (sub && !swimSub) {
                if (!_uwActive) { _uwActive = true; _uwBaseSpeed = camera.moveSpeed; camera.moveSpeed = _uwBaseSpeed * 0.5; }
            } else if (_uwActive) {
                _uwActive = false; if (_uwBaseSpeed) camera.moveSpeed = _uwBaseSpeed;
            }
        }
    } catch {}
    // Round 236 — space suit (O₂ drain, jetpack thrust, exhaust)
    spaceSuit.tick(dt);
    // Round 237 — kaiju mode (countdown + stomp damage + badge)
    kaijuMode.tick(dt);
    // Round 253 — kaiju sandbox (city destruction game mode)
    kaijuSandbox.tick(dt);
    // Round 238 — the hour (a level's pin + tint + clock HUD)
    dayNightCycle.tick();
    // Round 245 — weather (ticked after day/night so time.hour() is fresh
    // when Weather decides what kind to apply)
    weather.tick(dt);
    // the tint of the hour, the weather and the water, for the last draw of the next frame
    if (bloomPass.tintAway !== PictureTint.current()) { bloomPass.tintAway = PictureTint.current(); frameDirty.markDirty("tint"); }
    // Round 276 — tree regrowth (consumed trees re-sprout on a 25s timer)
    treeSpawner.tickRegrowth();
    // Round 280 — sapling growth animation (0.5 → 0.75 over 4s)
    treeSpawner.tickSaplingGrowth(dt);
    // Round 280 — throw cinematic chase camera (no-op when not active).
    // The render/ version uses seconds. The old simulation/ version used
    // milliseconds (tick(dt * 1000)) and was wired alongside but is now
    // gone — see round 298 cleanup at the import site.
    throwCinematic.tick(dt);
    profEnd("postRenderTicks");

    profEnd("wholeLoopBody");
    } catch (_loopErr) {
        // v1674 — a single bad frame no longer blanks the screen; log it (throttled to once / 2s) and keep
        // rendering. The trace points at the real culprit instead of leaving a silent black canvas.
        try { const _n = (typeof performance !== "undefined" ? performance.now() : Date.now()); if (_n - (loop._eAt || 0) > 2000) { loop._eAt = _n; console.error("[loop] frame error — render loop kept alive (trace is the real culprit):", _loopErr); try { const _rb = window.dockedGauges && window.dockedGauges.robot && window.dockedGauges.robot(); _rb && _rb.flashError && _rb.flashError(); } catch (e) {} } } catch {}
    }
}

xr.scheduleFrame(loop);   // v4179 -- was requestAnimationFrame(loop); the manager falls back to the window while idle

// v1211 — First-run welcome: a skippable, re-openable setup card. Greets, offers the
// auto-install choice, and points at the assets folder. Remembers it's been seen
// (localStorage voxelengine.welcomeSeen); window.showWelcome() re-opens it anytime.
window.showWelcome = function showWelcome() {
    try {
        const prev = document.getElementById("swek-welcome"); if (prev) prev.remove();
        const ov = document.createElement("div"); ov.id = "swek-welcome";
        ov.style.cssText = "position:fixed;inset:0;z-index:100000;background:rgba(2,8,5,.82);display:flex;align-items:center;justify-content:center;padding:18px;font:14px/1.5 ui-monospace,SFMono-Regular,monospace;";
        const card = document.createElement("div");
        card.style.cssText = "background:#04140b;border:1px solid #2bff88;border-radius:14px;width:min(560px,96vw);max-height:90vh;overflow:auto;color:#dfe7f2;box-shadow:0 0 40px rgba(43,255,136,.3);padding:22px;";
        const h = document.createElement("div"); h.style.cssText = "font-size:21px;color:#2bff88;font-weight:bold;letter-spacing:.5px;margin-bottom:4px;"; h.textContent = "Welcome to SweK Engine";
        const intro = document.createElement("div"); intro.style.cssText = "color:#9fcbb4;font-size:12.5px;margin-bottom:18px;"; intro.textContent = "Two quick choices to set things up. You can change either later in Settings \u2014 or skip and decide as you go.";
        card.append(h, intro);

        // --- Section 1: auto-install ---
        const s1h = document.createElement("div"); s1h.style.cssText = "font-size:11px;text-transform:uppercase;letter-spacing:.6px;color:#7fd6a8;margin-bottom:6px;"; s1h.textContent = "Dependencies";
        const s1d = document.createElement("div"); s1d.style.cssText = "color:#9fcbb4;font-size:12px;margin-bottom:8px;"; s1d.innerHTML = "Some demos need a small helper (a PDF engine, a camera server\u2026). Install the small ones automatically as needed? Dev tools (Bun, OpenRGB) are never installed silently.";
        const choices = document.createElement("div"); choices.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px;";
        const optAuto = document.createElement("button"), optAsk = document.createElement("button");
        const styleOpt = (b, on) => { b.style.cssText = "flex:1;min-width:160px;padding:11px;border-radius:9px;cursor:pointer;font:13px ui-monospace,monospace;border:1px solid " + (on ? "#2bff88" : "#2a4d3a") + ";background:" + (on ? "#0c3" : "#0c1812") + ";color:" + (on ? "#021" : "#bfe8d2") + ";font-weight:" + (on ? "bold" : "normal") + ";"; };
        optAuto.textContent = "Auto-install as needed"; optAsk.textContent = "Ask me each time";
        let autoChoice = true;
        const paintChoice = () => { styleOpt(optAuto, autoChoice); styleOpt(optAsk, !autoChoice); };
        optAuto.onclick = async () => { autoChoice = true; paintChoice(); try { await window.autoInstall.setGlobal(true); } catch (e) {} };
        optAsk.onclick = async () => { autoChoice = false; paintChoice(); try { await window.autoInstall.setGlobal(false); } catch (e) {} };
        (async () => { try { const li = await window.autoInstall.list(); if (li) { autoChoice = !!li.enabled; paintChoice(); } } catch (e) { paintChoice(); } })();
        paintChoice();
        choices.append(optAuto, optAsk);
        card.append(s1h, s1d, choices);

        // --- Section 2: assets folder ---
        const s2h = document.createElement("div"); s2h.style.cssText = "font-size:11px;text-transform:uppercase;letter-spacing:.6px;color:#7fd6a8;margin-bottom:6px;"; s2h.textContent = "Your assets folder";
        const s2d = document.createElement("div"); s2d.style.cssText = "color:#9fcbb4;font-size:12px;margin-bottom:8px;"; s2d.innerHTML = "Where your models, comics and images live (e.g. <code>C:\\VoxelBAK\\GPU_Assets</code>). Leave it for now if you\u2019re not sure.";
        const cur = document.createElement("div"); cur.style.cssText = "font-size:11px;color:#7fffb0;background:#06200f;border:1px solid #1aa257;border-radius:6px;padding:7px 9px;word-break:break-all;margin-bottom:8px;"; cur.textContent = "checking\u2026";
        (async () => { try { const c = await fetch("/config/assets-dir").then(r => r.json()); cur.textContent = (c && c.assetsDir) ? c.assetsDir : "(default \u2014 inside the engine folder)"; } catch (e) { cur.textContent = "(couldn\u2019t read \u2014 bridge offline?)"; } })();
        const chooseBtn = document.createElement("button"); chooseBtn.textContent = "\uD83D\uDCC1 Choose assets folder\u2026"; chooseBtn.style.cssText = "padding:9px 13px;border-radius:8px;border:1px solid #1aa257;background:#0c1812;color:#bfe8d2;cursor:pointer;font:13px ui-monospace,monospace;margin-bottom:18px;";
        chooseBtn.onclick = async () => { try { let start = ""; try { const c = await fetch("/config/assets-dir").then(r => r.json()); start = (c && c.assetsDir) || ""; } catch (e) {} const p = await window.pickServerPath({ mode: "folder", title: "Pick the assets folder", start }); if (!p) return; cur.textContent = "saving\u2026"; const j = await fetch("/config/assets-dir", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dir: p }) }).then(r => r.json()).catch(() => null); cur.textContent = (j && j.ok) ? ("\u2713 " + p) : ("\u2717 " + ((j && j.error) || "failed")); } catch (e) { cur.textContent = "\u2717 " + (e.message || "error"); } };
        card.append(s2h, s2d, cur, chooseBtn);

        // --- note: simple view for phone/TV ---
        const note = document.createElement("div"); note.style.cssText = "font-size:11px;color:#7a8290;border-top:1px solid #0d2a18;padding-top:12px;margin-bottom:14px;";
        note.innerHTML = "On a phone, Android&nbsp;TV or older iPad, open <code>/panels.html</code> for the lightweight controls.";
        card.append(note);

        // --- footer ---
        // v1972 — "Remember my decision": when checked (default), the choices are marked done AND published
        // to the peer config-share allow-list, so a RECOGNIZED peer (another of your machines) inherits the
        // decision and won't ask again. Unchecked = decide fresh on this box only (still won't re-ask here).
        const rememberRow = document.createElement("label");
        rememberRow.style.cssText = "display:flex;align-items:center;gap:8px;color:#9fcbb4;font-size:12px;margin:4px 0 14px;cursor:pointer;user-select:none;";
        const rememberCb = document.createElement("input"); rememberCb.type = "checkbox"; rememberCb.checked = true;
        rememberCb.style.cssText = "width:15px;height:15px;accent-color:#2bff88;cursor:pointer;";
        rememberRow.append(rememberCb, document.createTextNode("Remember my decision (and share it with my recognized peers, so they don\u2019t ask either)"));
        card.append(rememberRow);

        const foot = document.createElement("div"); foot.style.cssText = "display:flex;gap:10px;justify-content:flex-end;";
        const close = () => {
            try { localStorage.setItem("voxelengine.welcomeSeen", "1"); } catch (e) {}
            // welcomeShare gates whether this decision propagates to recognized peers. The actual publish
            // happens through the existing peer config-share sync (readShareable includes welcomeSeen unless
            // welcomeShare==="0"); re-run it now so peers pick it up promptly instead of on their next boot.
            try { localStorage.setItem("voxelengine.welcomeShare", rememberCb.checked ? "1" : "0"); } catch (e) {}
            if (rememberCb.checked) { try { import("./ui/configShare.js").then(m => m.syncConfigWithPeers && m.syncConfigWithPeers({ getLocal: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, setLocal: (k, v) => { try { localStorage.setItem(k, v); } catch {} }, fetchJson: (u) => fetch(u, { cache: "no-store" }).then(r => r.json()).catch(() => null), postJson: (u, b) => fetch(u, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then(r => r.json()).catch(() => null) })).catch(() => {}); } catch (e) {} }
            ov.remove();
        };
        const skip = document.createElement("button"); skip.textContent = "Skip for now"; skip.style.cssText = "padding:10px 16px;border-radius:9px;border:1px solid #2a3340;background:#16202c;color:#cde;cursor:pointer;font:13px ui-monospace,monospace;";
        const go = document.createElement("button"); go.textContent = "Get started \u2192"; go.style.cssText = "padding:10px 18px;border-radius:9px;border:1px solid #2bff88;background:#0c3;color:#021;font-weight:bold;cursor:pointer;font:13px ui-monospace,monospace;";
        skip.onclick = close; go.onclick = close; ov.onclick = (e) => { if (e.target === ov) close(); };
        foot.append(skip, go); card.append(foot);

        ov.appendChild(card); document.body.appendChild(ov);
    } catch (e) { /* never block the engine */ }
};

// Re-open affordance: add a button to the Auto-Install settings tab.
try {
    const _ai = (typeof _schema !== "undefined") && _schema.find && _schema.find(t => t.id === "autoinstall");
    if (_ai && _ai.controls) _ai.controls.unshift({ id: "reopenWelcome", type: "custom", label: "First-run setup", render(host) { const b = document.createElement("button"); b.textContent = "\u21BA Re-open the welcome / setup"; b.style.cssText = "padding:7px 13px;border-radius:7px;border:1px solid #2a4d6a;background:#10202e;color:#8fd1ff;cursor:pointer;font-size:12px;"; b.onclick = () => window.showWelcome(); host.appendChild(b); } });
} catch (e) {}

// First-run trigger: show once, after the engine has settled, unless already seen.
try {
    let seen = false; try { seen = localStorage.getItem("voxelengine.welcomeSeen") === "1"; } catch (e) {}
    if (!seen) setTimeout(() => { try { window.showWelcome(); } catch (e) {} }, 2200);
} catch (e) {}

// v1212 — GitHub preview: render a repo the way it appears on GitHub (repo header
// card + README via GitHub's own GFM markdown endpoint) right inside the manager.
try {
    const _gh = (typeof _schema !== "undefined") && _schema.find && _schema.find(t => t.id === "githubManager");
    if (_gh && _gh.controls) _gh.controls.push({
        id: "ghPreview", type: "custom", label: "Preview (as it appears on GitHub)",
        render(host) {
            host.style.cssText = "display:flex; flex-direction:column; gap:9px;";
            if (!document.getElementById("ghmd-style")) {
                const st = document.createElement("style"); st.id = "ghmd-style";
                st.textContent = ".ghmd{color:#c9d1d9;background:#0d1117;border:1px solid #30363d;border-radius:8px;padding:18px 20px;font:14px/1.6 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-height:62vh;overflow:auto;}"
                    + ".ghmd h1,.ghmd h2,.ghmd h3,.ghmd h4{font-weight:600;margin:20px 0 12px;line-height:1.25;}"
                    + ".ghmd h1,.ghmd h2{border-bottom:1px solid #21262d;padding-bottom:.3em;}"
                    + ".ghmd a{color:#58a6ff;text-decoration:none;}.ghmd a:hover{text-decoration:underline;}"
                    + ".ghmd p{margin:0 0 14px;}.ghmd ul,.ghmd ol{margin:0 0 14px;padding-left:2em;}"
                    + ".ghmd code{background:#161b22;padding:.2em .4em;border-radius:6px;font:85% ui-monospace,SFMono-Regular,monospace;}"
                    + ".ghmd pre{background:#161b22;padding:14px;border-radius:8px;overflow:auto;}.ghmd pre code{background:none;padding:0;}"
                    + ".ghmd blockquote{color:#8b949e;border-left:.25em solid #30363d;padding:0 1em;margin:0 0 14px;}"
                    + ".ghmd table{border-collapse:collapse;margin:0 0 14px;display:block;overflow:auto;}.ghmd th,.ghmd td{border:1px solid #30363d;padding:6px 13px;}.ghmd tr:nth-child(2n){background:#161b22;}"
                    + ".ghmd img{max-width:100%;}.ghmd hr{border:none;border-top:1px solid #30363d;margin:18px 0;}";
                document.head.appendChild(st);
            }
            const hint = document.createElement("div"); hint.style.cssText = "color:#7a8290;font-size:11px;line-height:1.5;";
            hint.innerHTML = "See a repo rendered the way GitHub shows it \u2014 the repo header card plus its README (rendered by GitHub\u2019s own markdown engine). Set your username + repo above first.";
            host.appendChild(hint);
            const row = document.createElement("div"); row.style.cssText = "display:flex;gap:6px;align-items:center;flex-wrap:wrap;";
            const repoIn = document.createElement("input"); repoIn.placeholder = "repo (blank = your default repo)"; repoIn.style.cssText = "flex:1;min-width:150px;padding:6px 8px;background:#0c0f14;color:#e8eef8;border:1px solid #2a3340;border-radius:6px;font:11px ui-monospace,monospace;";
            const go = document.createElement("button"); go.textContent = "\uD83D\uDC41 Preview on GitHub"; go.style.cssText = "padding:6px 12px;background:#10202e;color:#8fd1ff;border:1px solid #2a4d6a;border-radius:6px;cursor:pointer;font-size:11px;";
            row.append(repoIn, go); host.appendChild(row);
            const msg = document.createElement("div"); msg.style.cssText = "font-size:11px;color:#8b97a8;min-height:13px;"; host.appendChild(msg);
            const head = document.createElement("div"); head.style.cssText = "display:none;background:#0d1117;border:1px solid #30363d;border-radius:8px;padding:14px 16px;"; host.appendChild(head);
            const body = document.createElement("div"); body.className = "ghmd"; body.style.display = "none"; host.appendChild(body);
            (async () => { try { const s = await fetch("/github/config").then(r => r.json()); if (s && (s.defaultRepo || s.engineRepo)) repoIn.placeholder = "repo (blank = " + (s.defaultRepo || s.engineRepo) + ")"; } catch (e) {} })();
            const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
            go.onclick = async () => {
                msg.textContent = "loading from GitHub\u2026"; msg.style.color = "#8b97a8"; head.style.display = "none"; body.style.display = "none";
                const j = await fetch("/github/preview?repo=" + encodeURIComponent(repoIn.value.trim())).then(r => r.json()).catch(e => ({ ok: false, error: e.message }));
                if (!j || !j.ok) { msg.textContent = "\u2717 " + ((j && j.error) || "failed"); msg.style.color = "#f88"; return; }
                msg.textContent = ""; const r = j.repo;
                const topics = (r.topics || []).map(t => '<span style="display:inline-block;background:#1f6feb22;color:#58a6ff;border:1px solid #1f6feb55;border-radius:999px;padding:1px 9px;font-size:11px;margin:2px 4px 2px 0;">' + esc(t) + "</span>").join("");
                head.innerHTML = '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">'
                    + '<span style="font-size:16px;">\uD83D\uDCD8</span>'
                    + '<a href="' + esc(r.url) + '" target="_blank" rel="noopener" style="color:#58a6ff;font-size:16px;font-weight:600;text-decoration:none;">' + esc(r.name) + "</a>"
                    + '<span style="border:1px solid #30363d;color:#8b949e;border-radius:999px;padding:0 8px;font-size:11px;">' + (r.isPrivate ? "Private" : "Public") + "</span></div>"
                    + (r.desc ? '<div style="color:#c9d1d9;font-size:13px;margin-top:7px;">' + esc(r.desc) + "</div>" : "")
                    + (topics ? '<div style="margin-top:8px;">' + topics + "</div>" : "")
                    + '<div style="display:flex;gap:16px;flex-wrap:wrap;color:#8b949e;font-size:12px;margin-top:10px;">'
                    + (r.language ? '<span>\u25CF ' + esc(r.language) + "</span>" : "")
                    + "<span>\u2606 " + r.stars + " stars</span><span>\u2387 " + r.forks + " forks</span><span>\u26A0 " + r.openIssues + " issues</span>"
                    + (r.license ? "<span>" + esc(r.license) + "</span>" : "")
                    + (r.homepage ? '<a href="' + esc(r.homepage) + '" target="_blank" rel="noopener" style="color:#58a6ff;text-decoration:none;">\uD83D\uDD17 ' + esc(r.homepage) + "</a>" : "")
                    + "</div>";
                head.style.display = "block";
                if (j.readmeHtml) { body.innerHTML = j.readmeHtml; body.style.display = "block"; }
                else if (j.readmeMissing) { body.innerHTML = '<div style="color:#8b949e;">No README in this repo yet.</div>'; body.style.display = "block"; }
            };
        }
    });
} catch (e) {}

// ===================== v1224 — engine FPS -> avatar mood ========================
// The avatar's mood sours as the engine bogs down and goes to full alarm when it
// stalls. Self-contained: peeks the shared mood bus (no quip drain) so it won't
// stomp a more-severe mood pushed by PowerShell/another device, and only clears
// moods IT raised (reason prefixed "engine"). PowerShell + phone can still drive
// mood independently via /avatar/mood.
(function fpsEnginePublish(){
  // v1269 (#6) — publish the engine's OWN first-person camera to /fps/state, so the VBA
  // mirror + fpsmirror.html reflect the real game camera instead of the fpscontrol.html
  // stand-in. Engine forward is (sin yaw, sin pitch, -cos yaw·); the bridge/mirror use
  // three.js YXZ (-sin yaw, .., -cos yaw), so we publish yaw = -camera.yaw, pitch as-is.
  let enabled = false, timer = null, last = null, lastT = 0;
  function tickPub(){
    const c = window.camera; if (!c || !c.position) return;
    const now = performance.now();
    const pos = [c.position.x, c.position.y, c.position.z];
    let vel = [0, 0, 0];
    if (last && now > lastT){ const dt = (now - lastT) / 1000; if (dt > 0){ vel = [(pos[0]-last[0])/dt, (pos[1]-last[1])/dt, (pos[2]-last[2])/dt]; } }
    last = pos; lastT = now;
    try { fetch("/fps/state", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pos, yaw: -c.yaw, pitch: c.pitch, vel, src: "engine" }) }).catch(() => {}); } catch (e) {}
  }
  function start(){ if (timer) return; enabled = true; timer = setInterval(tickPub, 33); console.log("[fps] engine camera -> /fps/state @30Hz"); }
  function stop(){ enabled = false; if (timer){ clearInterval(timer); timer = null; } }
  window.fpsPublish = { start, stop, force(on){ window._fpsForce = !!on; if (on) start(); else stop(); }, get enabled(){ return enabled; } };
  // auto-publish whenever the engine enters first-person mode ("fp"); manual force overrides.
  setInterval(() => {
    if (window._fpsForce) return;
    const m = window.camera && window.camera.mode;
    if (m === "fp" && !enabled) start(); else if (m !== "fp" && enabled) stop();
  }, 1000);
  // tiny self-contained toggle (force publish even in observer mode) + status dot
  try {
    addEventListener("DOMContentLoaded", () => {
      const b = document.createElement("button");
      b.textContent = "📡 FPS→mirror";
      b.title = "Publish this engine camera to /fps/state (VBA + fpsmirror.html). Auto-on in first-person.";
      b.style.cssText = "position:fixed;right:8px;bottom:8px;z-index:99998;font:12px system-ui;padding:5px 9px;border-radius:7px;border:1px solid #2a6;background:#0b1a12;color:#7fe0a0;opacity:0.5;cursor:pointer";
      const sync = () => { b.style.opacity = enabled ? "1" : "0.5"; b.style.borderColor = enabled ? "#5fd08a" : "#244"; };
      b.addEventListener("click", () => { window.fpsPublish.force(!enabled); sync(); });
      setInterval(sync, 1000); document.body.appendChild(b);
    });
  } catch (e) {}
})();
(function moodFromFps(){
  let low = 0, ok = 0, lastPosted = null, lastQuiet = null;
  const post = (mood, reason) => {
    lastPosted = mood;
    try { fetch("/avatar/mood", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ mood, reason, score: mood==="alarm"?0.05:mood==="souring"?0.45:1.0 }) }); } catch (e) {}
  };
  // v1230 — engine authority: quiet the listener when the engine is busy, un-quiet on
  // recovery. Posts only on change so we don't spam the policy bus.
  const postQuiet = (quiet, reason) => {
    if (quiet === lastQuiet) return; lastQuiet = quiet;
    try { fetch("/kpop/policy", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ quiet, reason }) }); } catch (e) {}
  };
  setInterval(async () => {
    if (window.__swekPollsPaused) return;   // v1870 — hold while Settings is open
    const fps = (window._perfStats && window._perfStats.fps) || 0;
    if (fps <= 0) return;                       // not measured yet / page hidden
    if (fps < 14) { low += 2; ok = 0; }
    else if (fps < 32) { low += 1; ok = 0; }
    else { ok += 1; low = Math.max(0, low - 1); }
    let want = null;
    if (low >= 6) want = "alarm";
    else if (low >= 3) want = "souring";
    else if (ok >= 3) want = "support";
    if (!want) return;
    let cur = null;
    try { const r = await fetch("/avatar/mood?peek=1", { cache:"no-store" }); if (r.ok) cur = await r.json(); } catch (e) {}
    const curMood = cur && cur.mood, curReason = (cur && cur.reason) || "";
    const engineOwned = /^engine/.test(curReason);   // did we set the current mood?
    if (want === "support") {
      // only relax back to support if WE soured it (don't clobber an external mood)
      if (engineOwned && curMood !== "support" && lastPosted !== "support") post("support", "engine fps recovered");
      postQuiet(false, "engine fps recovered");   // v1230 — let the listener speak again
    } else {
      const rank = { support:0, souring:1, alarm:2 };
      // escalate freely; only downgrade severity if we own it
      if (curMood == null || rank[want] > (rank[curMood] || 0) || engineOwned) {
        if (curMood !== want || lastPosted !== want) post(want, "engine fps " + Math.round(fps));
      }
      if (want === "alarm") postQuiet(true, "engine busy (low fps)");   // v1230 — hush the listener while struggling
    }
  }, 5000);
})();

// v1491 — first run: offer to point SweK at a local assets folder if it isn't set yet.
setTimeout(() => { try { window.swekAssetsFolder && window.swekAssetsFolder.maybeFirstRunPrompt && window.swekAssetsFolder.maybeFirstRunPrompt(); } catch {} }, 2000);
// v1495 — first run: offer to open the firewall so other SweK machines can reach this one.
setTimeout(() => { try { window.swekNetDiag && window.swekNetDiag.maybeFirstRunFirewallPrompt && window.swekNetDiag.maybeFirstRunFirewallPrompt(); } catch {} }, 3500);
// v1498 — on boot, if a newer EngineProject zip is in Downloads, offer one-click install + restart.
setTimeout(() => { try { window.swekEngineUpdate && window.swekEngineUpdate.maybePromptUpdate && window.swekEngineUpdate.maybePromptUpdate(); } catch {} }, 5000);
// v1499 — once discovery has had a moment, pull a newer build from any connected SweK peer (fleet roll-out).
setTimeout(() => { try { window.swekEngineUpdate && window.swekEngineUpdate.checkPeersForUpdate && window.swekEngineUpdate.checkPeersForUpdate(); } catch {} }, 12000);
