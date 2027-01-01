// WebGLEngine/main/startup.mjs -- 2026-12-30 -- OUT OF main.js: what the engine does as it starts: the pipeline's panels, the census of drawn frames, the saved world, the first run.
//
// Moved as it stood, word for word, its comments with it; only the path of an import() is one folder longer. main.js calls each function in the very place where its lines were, once, as it
// starts, and hands over by name what they lean on. What main.js changes later, or has not made yet, stands behind "main", which reads and sets the variable itself.
// Gate: tools/ship/mainParts-selfcheck.mjs. To read main.js as the one text it was: mainText() in tools/ship/mainText.mjs.

export function startup1({ chunkStreamer, JobWatermark, main }) {
// v364 — ChunkStreamer is on by default now (was opt-in since v332).
// Camera-following chunk streaming is mature enough to lead. Users who
// want the old origin-anchored grid can set localStorage flag
// "voxelengine.streamer.disabled" = "1" before reload.
try {
    const disabled = (typeof localStorage !== "undefined") &&
                     localStorage.getItem("voxelengine.streamer.disabled") === "1";
    if (!disabled) {
        chunkStreamer.setEnabled(true);
        console.log("[ChunkStreamer] default-on (v364). Disable: localStorage.setItem('voxelengine.streamer.disabled', '1') + reload");
    } else {
        console.log("[ChunkStreamer] disabled via localStorage opt-out");
    }
} catch (e) {
    // localStorage blocked — fall back to on
    chunkStreamer.setEnabled(true);
}
window.streamer = {
    setEnabled:        (on) => chunkStreamer.setEnabled(on),
    enabled:           () => chunkStreamer.isEnabled(),
    stats:             () => chunkStreamer.stats(),
    setBudget:         (n) => chunkStreamer.setFrameChunkBudget(n),
    setUnloadEnabled:  (on) => chunkStreamer.setUnloadEnabled(on),
    setUnloadMargin:   (n) => chunkStreamer.setUnloadMargin(n),
};
console.log("[STREAMER] camera-following chunk loader · default ON (v364) · 'streamer.setEnabled(false)' to disable");

// v333 — console helpers for world reset. `resetWorld()` clears the
// voxel diff + applied gates and reloads — equivalent to the UI's
// Reset World button (now properly clearing the gates so painters
// re-run with current code). `hardResetWorld()` is the nuclear option:
// wipes every voxelengine.* localStorage key (camera, AI model
// selections, KPop settings, everything).
window.resetWorld = () => {
    try { main.router.exec({ type: "world:reset" }); } catch (e) {}
    setTimeout(() => location.reload(), 50);
};
window.hardResetWorld = () => {
    const r = main.router.exec({ type: "world:hardReset" });
    console.log(`[main] hard reset cleared ${r?.cleared ?? 0} keys; reloading...`);
    setTimeout(() => location.reload(), 50);
};

// v339 — freshWorld() randomizes the procedural seed before resetting.
// Without this, every reset produces the SAME mountains, biomes, and
// kaiju spawn points because seed=1337 is hardcoded. freshWorld picks
// a random seed in [1, 2^31), stores it, and triggers a hard reset.
window.freshWorld = (seed) => {
    const s = (seed != null && Number.isInteger(+seed)) ? +seed
            : Math.floor(Math.random() * 0x7fffffff) + 1;
    try { localStorage.setItem("voxelengine.worldSeed", String(s)); } catch {}
    console.log(`[main] fresh world seed = ${s}. Reloading...`);
    window.hardResetWorld();
};
window.worldSeed = () => main._WORLD_SEED;

console.log("[RESET] 'resetWorld()' for clean reload · 'hardResetWorld()' wipes all voxelengine.* localStorage · 'freshWorld()' randomizes terrain seed");

// v335 — job-search watermark. Subtle bottom-right text on a 34s
// fade-in/hold/fade-out/dark cycle. Toggle: jobWatermark.hide()/show().
const _jobWatermark = new JobWatermark();
window.jobWatermark = _jobWatermark;

// v637 — solar→lights auto-driver. Polls Home Assistant for the Enphase Envoy
// battery % every 90s and pushes a color to two Tuya lights (light.ball +
// light.desktop_atmosphere_light) reflecting the level:
//   ≥80%  green       (40, 220, 70)   — plenty of headroom
//   50–79 yellow-green (180, 220, 40)
//   20–49 amber       (240, 170, 30)
//   <20%  red          (240, 50, 50)  — pay attention
// Throttled: only sends an update when the band changes OR the % moves ≥5
// points, so the lights don't flicker on noise. The bridge does the HA REST
// call; CORS is not an issue because /ha/call is same-origin.
//
// Console: solarLights.enable() / .disable() / .now() / .targets(...)
window.solarLights = (() => {
    const _state = {
        enabled: true,
        targets: ["light.ball", "light.desktop_atmosphere_light"],
        lastPct: null,
        lastBand: null,
        intervalMs: 90_000,
        timer: null,
    };
    const bandOf = (p) => p >= 80 ? "high" : p >= 50 ? "mid" : p >= 20 ? "low" : "empty";
    const rgbOf  = (p) => p >= 80 ? [40, 220, 70]
                       : p >= 50 ? [180, 220, 40]
                       : p >= 20 ? [240, 170, 30]
                       : [240, 50, 50];
    async function tick() {
        if (!_state.enabled) return;
        try {
            // v1051 — preferred path: use the CONFIGURED battery entity + ball
            // targets from /ha/solar (Settings -> Solar / Battery). Falls back
            // to the old auto-detect regex only when nothing is configured yet.
            let pct = null, targets = _state.targets;
            try {
                const sr = await fetch("/ha/solar", { cache: "no-store" });
                if (sr.ok) {
                    const sol = await sr.json();
                    const cfg = (sol && sol.config) || {};
                    if (cfg.ballEnabled === false) return;          // auto-coloring switched off in Settings
                    if (Array.isArray(cfg.ballTargets) && cfg.ballTargets.length) targets = cfg.ballTargets;
                    if (cfg.battery && sol.roles && sol.roles.battery && sol.roles.battery.state != null) {
                        pct = parseFloat(sol.roles.battery.state);  // the user's actual battery entity
                    }
                }
            } catch (e) { /* fall through to auto-detect */ }
            if (pct == null) {
                const r = await fetch("/ha/states?domain=sensor", { cache: "no-store" });
                if (!r.ok) return;
                const arr = await r.json();
                if (!Array.isArray(arr)) return;
                const batt = arr.find(e => /^sensor\.envoy_.*_battery$/i.test(e.entity_id || ""))
                          || arr.find(e => /solar.*battery|battery.*solar/i.test(e.entity_id || ""));
                if (!batt || batt.state == null) return;
                pct = parseFloat(batt.state);
            }
            if (!Number.isFinite(pct)) return;
            const band = bandOf(pct);
            const movedEnough = _state.lastPct == null || Math.abs(pct - _state.lastPct) >= 5;
            if (band === _state.lastBand && !movedEnough) return;
            const rgb = rgbOf(pct);
            _state.lastPct  = pct;
            _state.lastBand = band;
            // POST one /ha/call per target. Brightness 60% so it's visible but
            // not glaring; turn_on with rgb_color is the documented Tuya path.
            for (const ent of targets) {
                fetch("/ha/call", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        domain: "light", service: "turn_on",
                        data: { entity_id: ent, rgb_color: rgb, brightness_pct: 60 },
                    }),
                }).catch(() => {});
            }
            console.log(`[solarLights] ${pct.toFixed(1)}% (${band}) -> rgb(${rgb.join(",")}) on ${targets.join(", ")}`);
        } catch (e) { /* HA unreachable / not configured — silent */ }
    }
    function start() {
        if (_state.timer) return;
        _state.timer = setInterval(tick, _state.intervalMs);
        tick();
    }
    function stop() { if (_state.timer) { clearInterval(_state.timer); _state.timer = null; } }
    start();
    return {
        enable() { _state.enabled = true; if (!_state.timer) start(); console.log("[solarLights] enabled"); },
        disable() { _state.enabled = false; stop(); console.log("[solarLights] disabled"); },
        now() { return tick(); },
        targets(...ents) {
            if (ents.length) _state.targets = ents.flat().filter(Boolean);
            return _state.targets.slice();
        },
        status() { return { ...{ ..._state, timer: !!_state.timer } }; },
    };
})();
console.log("[solarLights] auto-driving light.ball + light.desktop_atmosphere_light from Enphase battery %. Toggle: solarLights.disable()/enable()");

// v1051 — real solar FROM Home Assistant (replaces the old mock). Polls the
// bridge's /ha/solar cache (haSolar.js) every 30s and exposes the configured
// roles {power, energyToday, grid, battery} to the engine + panels.
//   window.solar.latest() / .now() / .pct() (battery %) / .power()
window.solar = (() => {
    let _last = { available: false, roles: {}, values: {}, config: {}, at: 0 };
    async function now() {
        try { const r = await fetch("/ha/solar", { cache: "no-store" }); if (r.ok) { const j = await r.json(); _last = Object.assign({ at: Date.now() }, j); } } catch (e) {}
        return _last;
    }
    setInterval(now, 30_000); now();
    const num = (x) => { const p = x && parseFloat(x.state); return Number.isFinite(p) ? p : null; };
    return {
        latest() { return _last; },
        now,
        pct()    { return num(_last.roles && _last.roles.battery); },
        power()  { return num(_last.roles && _last.roles.power); },
        today()  { return num(_last.roles && _last.roles.energyToday); },
    };
})();

// v639 — external-pipeline poller. Caches the last Kaggle jobs list +
// Gemini commentary status so the engineSnapshot can stamp them into the
// phone state every tick without each tick paying a network round-trip.
// Drives both the PC livePipelineHUD's "external" footer AND the phone
// Monitor tab (which the user said was showing 0 across the board).
window._externalPipelineStatus = { kaggle: null, gemini: null, lastAt: 0 };
async function _pollExternalPipeline() {
    if (typeof window !== "undefined" && window.__swekPollsPaused) return;   // v1870 — hold while Settings is open
    const out = { kaggle: null, gemini: null, lastAt: Date.now() };
    // Kaggle: bucket by lastStatus from the jobs list
    try {
        const r = await fetch("/kaggle/jobs", { cache: "no-store" });
        if (r.ok) {
            const j = await r.json();
            const jobs = Array.isArray(j?.jobs) ? j.jobs : [];
            const buckets = { queued: 0, running: 0, complete: 0, error: 0, unknown: 0 };
            for (const job of jobs) {
                const s = String(job.lastStatus || "unknown");
                if (buckets[s] != null) buckets[s] += 1; else buckets.unknown += 1;
            }
            out.kaggle = { total: jobs.length, ...buckets, pending: buckets.queued + buckets.running };
        }
    } catch (e) { /* HA/bridge unreachable — leave null */ }
    // Gemini commentary
    try {
        const r = await fetch("/ai/commentary/status", { cache: "no-store" });
        if (r.ok) {
            const s = await r.json();
            out.gemini = {
                running: !!s.running, hasKey: !!s.hasKey,
                lastError: s.lastError || null,
                framesSent: s.framesSent || 0, commentariesReceived: s.commentariesReceived || 0,
            };
        }
    } catch (e) {}
    window._externalPipelineStatus = out;
}
_pollExternalPipeline();
setInterval(_pollExternalPipeline, 15_000);
}

export function startup2({ domAnimationProbe, domAnimationStatus, frameDirty, frameDirtyCensus, frameDirtyReport, main }) {
frameDirty.addSource("camera", () => {
    const c = window.camera; if (!c || !c.position) return true;   // no camera to compare -> assume moving
    return c.position.x !== main._fdCamX || c.position.y !== main._fdCamY || c.position.z !== main._fdCamZ
        || c.yaw !== main._fdCamYaw || c.pitch !== main._fdCamPitch;
});
// (b) a playing demo animates by definition -- the same probe VisibilityManager defers idle on.
frameDirty.addSource("demo", () => {
    const dm = window.demoManager; if (!dm || !dm.current) return false;
    const id = dm.current.id;
    if (!id || id === "blank_sandbox") return false;
    if (dm._stopped || dm._paused) return false;
    return true;
});
// (c) live particles are moving pixels until the last one expires.
frameDirty.addSource("particles", () => {
    const gp = window.gpuParticles; if (!gp) return false;
    return (gp.aliveCount || 0) > 0 || (gp.stagingCount || 0) > 0;
}, { covers: ["gpuParticles", "particles", "lavaEmbers", "damageNumbers", "torchLighter", "memoryShimmer"] });
// *** torchLighter AND memoryShimmer DRAW NOTHING THEMSELVES. *** Both are EMITTERS: TorchLighter pushes
// three particle streams per torch into the particle system, MemoryShimmerEmitter spawns motes into it. Their
// visible output IS particles, so the probe above already answers for them, and giving each its own probe
// would ask the same question twice. A third category the census turned up, after "animates" and "writes
// DOM": systems that animate THROUGH a system already guarded.
// (d) water. *** THE OBVIOUS PROBE HERE IS WRONG BY CONSTRUCTION AND WOULD HAVE MADE THE WHOLE FEATURE
//     INERT WITHOUT FAILING ANYTHING. *** window.waterField is assigned unconditionally at startup, so
//     "does water exist" is true in every scene forever -- the flag would have voted active on every frame
//     of every world and skipped nothing, while every check still passed. The real question is whether
//     water is ON SCREEN, and WaterRenderer.render() already answers it: it early-returns when both
//     instance counts are zero. When water IS drawn its surface shader is driven by uTime, so it genuinely
//     changes every frame and voting active is correct. (waterRenderer is declared further down this file;
//     the probe only ever runs from the loop, long after that line has executed.)
frameDirty.addSource("water", () => (main.waterRenderer.instanceCount || 0) > 0 || (main.waterRenderer.sideInstanceCount || 0) > 0,
                     { covers: ["waterRenderer", "underwaterFx"] });
// Input is an EDGE, not a level: a keypress changes the world once and the change must reach the glass
// even if the camera happens not to move (a menu opens, a block is placed). Same event set the idle
// tracker listens to, for the same reason -- these are the ways a person tells the engine something.
for (const ev of ["mousemove", "mousedown", "keydown", "keyup", "wheel", "touchstart", "pointerdown", "resize"]) {
    try { window.addEventListener(ev, () => frameDirty.markDirty(ev), { passive: true }); } catch (e) {}
}
console.log("[FRAMEDIRTY] content throttle is OFF by default (an unregistered animated system must never be read as quiet). window.frameDirty.setEnabled(true) to skip identical frames; .stats() for what it would save.");

// v4183 -- *** THE CENSUS v4174 SAID THIS FEATURE WAS WAITING FOR. *** That round shipped the flag disabled
// with four probes and an honest note that four is not a census of a thirty-thousand-line file. The count is
// SIXTY per-frame tickers, extracted from this loop mechanically rather than listed by hand, so a new one
// cannot enter unexamined in silence.
//
// The probes below are the animators the census names that this file can actually observe. The ones it names
// and cannot observe are the reason the flag is still OFF: window.frameDirty.census() prints how many
// animators are still unguarded, and that number, not an opinion, is what decides when it may be turned on.
frameDirty.addSource("dayNight", () => {
    // *** dayNightCycle IS THE WORKED EXAMPLE OF WHY THE COST COMMENTS IN THIS FILE ARE NOT EVIDENCE. *** Its
    // tick is microseconds and it moves the sun every frame, so it animates. "Cheap" and "static" are
    // different claims and only the second one matters here.
    // *** v4232 -- THIS LINE CALLED isRunning() ON TWO OBJECTS, NEITHER OF WHICH HAS EVER HAD THAT METHOD. ***
    // window.dayNight is a plain console helper (main.js:10253) whose keys are t/label/cycleSec/paused/setTime
    // and the presets; DayNightCycle has pause() and resume(). Neither defines isRunning. So both
    // `?.()` short-circuited to undefined and the `?? true` fallback answered for them: the probe was a
    // CONSTANT, not a measurement, and it was declared to cover FOUR animators.
    //
    // MEASURED CONSEQUENCE, in a real headless Chromium on the real index.html: with the flag enabled, 0.0% of
    // frames were skipped in EVERY scenario -- idle, demo stopped, camera moving -- across three runs each,
    // and a repeated control gave 0.0 points of spread, so the zero was real rather than sampling luck.
    // A dirty flag that can never report clean cannot skip a frame, and nothing had ever run it to find out.
    //
    // The right state was on the object the probe already reached for: dayNight.paused, a getter over
    // weatherSystem._paused. Found, not invented -- the rule STILL_UNGUARDED_REASON states.
    try { return !window.dayNight?.paused; } catch (e) { return true; }
}, { covers: ["dayNightCycle", "sunFlare", "cloudLayer", "atmosphereSystem"] });
frameDirty.addSource("weather", () => {
    try { const w = main.weatherSystem?.state; return !!w && w !== "clear"; } catch (e) { return true; }
}, { covers: ["weather", "weatherSystem"] });
frameDirty.addSource("projectiles", () => {
    try { return (main.projectileManager?.projectiles?.length || 0) > 0 || !!main.missileSystem?.active?.(); } catch (e) { return true; }
}, { covers: ["projectileManager", "missileSystem", "throwCinematic"] });
frameDirty.addSource("debris", () => { try { return (main.voxelDebris?.count?.() || 0) > 0; } catch (e) { return true; } },
                     { covers: ["voxelDebris", "ragdollIntegration", "civilianRagdolls"] });
frameDirty.addSource("agents", () => {
    // Agents move themselves, and so do OTHER PLAYERS -- the case a local-only census would miss entirely,
    // because nothing about this machine's input says a remote avatar is walking.
    try { return (main.aiManager?.size?.() || 0) > 0 || (main.remotePlayers?.count?.() || 0) > 0 || (main.botManager?.size?.() || 0) > 0; } catch (e) { return true; }
}, { covers: ["aiManager", "botManager", "remotePlayers", "centipedeManager", "birthSpawner"] });


// v4184 -- the animators the census left unguarded, each probed through state it ALREADY exposes rather than
// through a flag invented for the purpose. Verified by reading each module, not by guessing at a name:
// EjectSequence.isActive() is stage !== idle && stage !== done; KaijuMode and KaijuSandbox both carry
// isActive(); csRoundManager.isActive() was already being called twice in this loop; HitReactionSystem keeps
// its in-flight reactions in a Map.
frameDirty.addSource("scripted", () => {
    try {
        return !!main.ejectSequence?.isActive?.() || !!main.csRoundManager?.isActive?.() ||
               !!main.kaijuMode?.isActive?.() || !!main.kaijuSandbox?.isActive?.();
    } catch (e) { return true; }
}, { covers: ["ejectSequence", "csRoundManager", "kaijuMode", "kaijuSandbox"] });

frameDirty.addSource("reactions", () => {
    // A hit reaction plays out over several frames after the impulse that started it, so the count of
    // in-flight entries is the honest signal rather than "did something get hit this frame".
    try { return (main.hitReactionSystem?._entries?.size || 0) > 0; } catch (e) { return true; }
}, { covers: ["hitReactionSystem"] });

// v4231 -- THE ELEVEN THE CENSUS FOUND WHEN THE LAST FOURTEEN TICKERS WERE FINALLY READ. Examining them
// honestly took UNEXAMINED from 14 to 0 and pushed UNGUARDED from 1 to 12, because eleven of the fourteen
// turned out to animate. These probes bring it back down, and every one of them reads state the module
// ALREADY had -- the rule STILL_UNGUARDED_REASON was written for. Nothing here is a field added to make a
// number look better.
//
// *** SIX SYSTEMS SHARE ONE GATE, AND IT IS THEIR OWN. *** FPSShooter.tick, SpaceSuit.tick and SwimMode.tick
// all literally begin `if (!this.fpsShooter?.active) return;`, BossPhaseManager begins
// `if (!this.fpsShooter?._enemies) return;`, and WadVisualPolish walks FPSShooter._pickups. So `active` is
// not a proxy for whether they animate -- it is the condition they themselves test before doing anything.
frameDirty.addSource("fps", () => {
    try { return !!main.fpsShooter?.active; } catch (e) { return true; }
}, { covers: ["fpsShooter", "spaceSuit", "swimMode", "wadVisualPolish", "bossPhaseManager"] });

// visionModes does NOT gate on fpsShooter, so it gets its own probe and a narrower one. Its battery also
// regenerates in "normal" mode, but that regen changes only a DOM readout: the GL-visible overlay is applied
// by _apply() on a mode change, and the compass only updates for heat/xray/soul_track. So the honest signal
// is "a mode other than normal is on", not "the battery is moving".
frameDirty.addSource("vision", () => {
    try { return (main.visionModes?.current?.() ?? "normal") !== "normal"; } catch (e) { return true; }
}, { covers: ["visionModes"] });

// A burst is the interesting case: the FIRST round is input and marks the flag dirty anyway, and the second
// and third fire off a timestamp with nothing touched. The queue length is exactly what tick() itself tests.
frameDirty.addSource("burst", () => {
    try { return (main.weaponSystem?._burstQueue?.length || 0) > 0; } catch (e) { return true; }
}, { covers: ["weaponSystem"] });

frameDirty.addSource("csBots", () => {
    try { return !!main.csBotManager?._spawned; } catch (e) { return true; }
}, { covers: ["csBotManager"] });

// OgreScenario keeps tumbling debris in flight and defender planes mid-strafe, and it has both fields
// already: `active` is set at start/stop and `paused` is the pause early-return tick() checks first.
frameDirty.addSource("ogre", () => {
    try { return !!main.ogreScenario?.active && !main.ogreScenario?.paused; } catch (e) { return true; }
}, { covers: ["ogreScenario"] });

// tintFX's own first line is `if (!this._base.size && !this._flash.size) return;` -- the probe is that line.
frameDirty.addSource("tint", () => {
    try { return (main.tintFX?._base?.size || 0) > 0 || (main.tintFX?._flash?.size || 0) > 0; } catch (e) { return true; }
}, { covers: ["tintFX"] });

// FSR 2 adds frames up: a picture that stops as soon as nothing moves stops at its first, coarsest one. One round of its jitter, then it may rest.
frameDirty.addSource("fsr2", () => !!main.fsr2Pass?.settling);

/**
 * *** THE DOM, WHICH ELEVEN SOURCES ABOVE HAD NO IDEA EXISTED. *** Every other probe here asks about the 3D
 * scene -- camera, particles, water, weather, agents. Meanwhile this tree carries 86 distinct @keyframes
 * rules across 34 files (19 in pages, 60 in ui/*.js modules that inject their own styles) and called
 * document.getAnimations() in exactly zero files, so a spinner could be turning in the corner of the HUD
 * while the flag reported the frame quiet.
 *
 * ONE call covers all of them: getAnimations() returns CSS animations, CSS transitions and WAAPI animations
 * together. And it reports DIRTY whenever it cannot prove otherwise -- no getAnimations, an unreadable list,
 * an animation in a state ui/domAnimation.mjs does not recognise -- which is frameDirty's own rule that a
 * source unsure of itself may not vote quiet.
 */
frameDirty.addSource("domAnimation", domAnimationProbe(), { covers: ["cssAnimation", "cssTransition", "webAnimations"] });

// ...and the readable form of the same question, so a page that will not go quiet can be ASKED WHY rather
// than merely being slow. window.frameDirty.domStatus() names every animation currently running, and lists
// separately the endless ones -- an infinite CSS spin holds the flag open forever by design, and that is a
// thing to know about a HUD rather than a thing to discover with a profiler.
frameDirty.domStatus = () => domAnimationStatus();

/**
 * window.frameDirty.census() -- how far the census has to go before this may be enabled by default.
 *
 * *** IT FETCHES main.js AND READS IT, WHICH IS THE ONLY HONEST WAY TO DO THIS IN A BROWSER. *** The census
 * is derived from the loop's source, and a page does not have its own source as text. Baking a list in at
 * build time would produce a census that silently described a file that no longer exists -- the staleness
 * this whole mechanism is arranged against. Async because a fetch is.
 */
frameDirty.census = async function census() {
    let src = "";
    try {
        const r = await fetch("/main.js");
        if (!r.ok) throw new Error("HTTP " + r.status);
        src = await r.text();
    } catch (e) {
        console.warn("[FRAMEDIRTY] could not read main.js to census it (" + (e?.message || e) + "). Run tools: node engine/frameDirtyCensus-selfcheck.mjs");
        return null;
    }
    const c = frameDirtyCensus(src, frameDirty.sources());
    console.log(frameDirtyReport(src, frameDirty.sources()));
    if (c.unguarded.length) {
        console.log("[FRAMEDIRTY] " + c.unguarded.length + " animator(s) can still change the picture with no registered source. " +
                    "That number, not an opinion, is what decides when setEnabled(true) becomes the default.");
    }
    return c;
};
}

export function startup3({ _reproParams, camera, loadResult, main, persistence, renderer, reproParams, world }) {
if (loadResult.ok) {
    console.log(`[main] world restored: ${loadResult.restored} chunks (age ${(loadResult.ageMs / 1000).toFixed(1)}s · backend: ${loadResult.backend || "idb"})`);
    // Force renderer to rebuild meshes for restored chunks
    renderer.meshes.clear();
    // Round 43f - ensure boundary walls exist even on restored worlds
    if (world._paintBoundaryWalls) world._paintBoundaryWalls();
} else if (loadResult.error !== "no save") {
    console.warn(`[main] world load skipped: ${loadResult.error}`);
}
// v440 — start somewhere random on EVERY load by default (people kept
// restarting at the identical spot staring at the same 3 obelisks). The
// world still persists; only the camera pose is re-randomized. Opt back
// into resuming your last view with: resumeCamera(true).
const _RESUME_CAM = (() => { try { return localStorage.getItem("voxelengine.resumeCamera") === "1"; } catch { return false; } })();
const camResult = _RESUME_CAM ? persistence.loadCamera(camera) : { ok: false };
window.resumeCamera = (on = true) => {
    try { on ? localStorage.setItem("voxelengine.resumeCamera", "1") : localStorage.removeItem("voxelengine.resumeCamera"); } catch {}
    console.log(`[main] camera ${on ? "will resume your last view" : "starts random"} on next load`);
};
// v675 — quick teleport-to-origin for "I got lost / out of bounds" recovery.
// Drops the camera at (0, 30, 0) facing +Z with a slight downward pitch so the
// world is in view. Forces a world.regenerate() so chunks around the new
// position are guaranteed loaded — long teleports otherwise land you in a
// pocket of un-meshed chunks (invisible void).
window.gohome = (y = 30) => {
    camera.position.x = 0;
    camera.position.y = y;
    camera.position.z = 0;
    camera.yaw = 0;
    camera.pitch = -0.25;
    try {
        world.regenerate();
        console.log(`[gohome] teleported to (0, ${y}, 0) facing +Z, regenerated chunks around new position. If you still see nothing, run rig.fish() — a 5×5 golden pad should appear in front of you.`);
    } catch (e) {
        console.warn("[gohome] world.regenerate failed:", e?.message);
        console.log(`[gohome] teleported to (0, ${y}, 0) facing +Z. World regen failed — try regenHere() manually.`);
    }
};
// v675 — manual chunk-rebuild hammer for "I see nothing but sky" debugging.
// Calls world.regenerate() at the current camera position. Use when chunks
// are stale (e.g. after a large teleport, or if the streamer fell behind).
window.regenHere = () => {
    try {
        world.regenerate();
        console.log(`[regenHere] regenerated chunks around camera (${camera.position.x.toFixed(0)}, ${camera.position.y.toFixed(0)}, ${camera.position.z.toFixed(0)})`);
    } catch (e) {
        console.warn("[regenHere] failed:", e?.message ?? e);
    }
};
// v676 — recovery command for "render locked up after going to background".
// The Page Visibility API can leave the engine in a stuck state on some
// browser/GPU combinations (Chrome on Pascal-era cards seems prone to it).
// This command:
//   1. Disables bloom (the bloom pass is the most common render-stall culprit)
//   2. Forces visibility back to "visible" so frame-skip stops
//   3. Forces world.regenerate() to re-mesh chunks
//   4. Logs the engine state for diagnosis
// If unstick() doesn't fix it, a hard reload (Ctrl+Shift+R) is the fallback.
window.unstick = () => {
    const report = {};
    try {
        // 1. Disable bloom — common cause of black-screen after resume on some GPUs
        if (typeof main.bloomPass !== "undefined" && main.bloomPass) {
            report.bloomWas = main.bloomPass._enabled !== false;
            main.bloomPass._enabled = false;
        }
        // 2. Force visibility to "visible"
        if (window.visibility?._state === "hidden") {
            window.visibility._state = "visible";
            window.visibility._frameSinceLastRender = 0;
            report.visibilityWas = "hidden";
        }
        // 3. Regenerate chunks at current position
        world.regenerate();
        report.chunks = world.chunks?.size ?? "?";
        report.gridRadius = world.gridRadius;
        report.cameraPos = `(${camera.position.x.toFixed(1)}, ${camera.position.y.toFixed(1)}, ${camera.position.z.toFixed(1)})`;
        report.demoIsolation = window._demoIsolation;
        report.currentDemo = window.demoManager?.current?.id;
        console.log("[unstick] recovery attempted:", report);
        console.log("[unstick] if render is still frozen, try Ctrl+Shift+R to fully reload. Pass back this report for further diagnosis.");
    } catch (e) {
        console.warn("[unstick] failed mid-recovery:", e?.message, "partial report:", report);
    }
};
if (!camResult || !camResult.ok) {
    const rx = (Math.random() * 2 - 1) * 110;
    const rz = (Math.random() * 2 - 1) * 110;
    let gy = 40;
    try { gy = (world._heightAt ? (world._heightAt(rx, rz) | 0) : 30) + 18; } catch {}
    camera.position.x = rx;
    camera.position.y = gy;
    camera.position.z = rz;
    camera.yaw = 0;   // v1735 - face a fixed front (was random) so the world does not spawn mid-spin (#2)
    camera.pitch = -0.32;
    console.log(`[main] fresh start — camera at random spot (${rx.toFixed(0)}, ${gy}, ${rz.toFixed(0)}). resumeCamera(true) to keep your view across reloads.`);
}
// v1986 — deterministic repro: if ?cam / ?preset provided a camera, pin it now (overrides the random/resume
// spawn above) so a shared link reproduces the exact view. Seed was already applied at the top, pre-worldgen.
try { if (_reproParams && _reproParams.cam) reproParams.applyCamera(camera, _reproParams); } catch (e) { console.warn("[repro] camera apply skipped:", e && e.message); }

// v1735 - lock camera rotation until the floor has drawn, so the world can't be spun (mouse/drag/gamepad) during load (#2).
// Released as soon as terrain chunks stream in around the spawn, or after a safety timeout no matter what.
try {
    if (camera.lockRotation) {
        camera.lockRotation(7000);
        const _floorT0 = performance.now();
        const _floorPoll = setInterval(() => {
            let n = 0; try { n = world.chunks.size; } catch {}
            if (n >= 4 || performance.now() - _floorT0 > 7000) { try { camera.unlockRotation(); } catch {} clearInterval(_floorPoll); }
        }, 150);
    }
} catch {}
}

export function startup4({ _showcaseEnabled, camera, cameraPanel, civManager, ecsWorld, FIRST_RUN_FLAG, hud, kaijuManager, rehydrateMotes, showcaseMotes, world }) {

// Schedule rehydrate after first-run populate finishes (or skips).
// In normal flow:
//   - First run: populateModels(false) generates + spawns motes inline
//     via the populate path; rehydrate finds them and spawns more (dups)
//   - Subsequent runs: populate skips, rehydrate spawns the motes
// Solution: rehydrate only when populate skips. Wire it via the
// flag check.
if (_showcaseEnabled && localStorage.getItem(FIRST_RUN_FLAG)) {
    rehydrateMotes();
}

// v451 — showcase controls. Clear the orbiting motes on demand and
// toggle the first-run creature showcase (default off).
window.clearShowcase = () => {
    let n = 0;
    for (const m of showcaseMotes) { try { ecsWorld.removeEntity(m.entityId); n++; } catch {} }
    showcaseMotes.length = 0;
    console.log(`[showcase] cleared ${n} motes. (Any persisted creature voxels clear on hardResetWorld().)`);
    return n;
};
window.showcase = {
    on:  () => { try { localStorage.setItem("voxelengine.showcase", "1"); } catch {} console.log("[showcase] enabled — reload to populate the first-run creatures (now grounded on the terrain)."); },
    off: () => { try { localStorage.setItem("voxelengine.showcase", "0"); } catch {} window.clearShowcase(); console.log("[showcase] disabled + motes cleared."); },
    clear: () => window.clearShowcase(),
    status: () => ({ enabled: _showcaseEnabled, motes: showcaseMotes.length }),
};
console.log(`[showcase] first-run creature showcase is ${_showcaseEnabled ? "ON" : "OFF (default)"} — those were the floating white cubes. window.showcase.on()/off()/clear().`);

// v453 — CLICK-TO-INSPECT ("what is this?"). Toggle with window.inspect()
// or click the 🔍 button, then aim the crosshair at anything and click: it
// identifies the voxel under your aim (id + name + whether it's floating
// with air beneath it) and the nearest entity to your line of sight
// (kaiju / civ / creature kind + name). Built to diagnose mystery objects.
(() => {
    const VOXEL_NAMES = { 0: "AIR", 1: "STONE", 2: "DIRT", 3: "GRASS", 4: "SAND", 5: "SNOW", 6: "ASH", 10: "WATER", 12: "LAVA", 20: "SCREEN", 30: "MEMORY/OBELISK" };
    let on = false, raycastVoxel = null, badge = null;
    async function ensureRaycast() {
        if (!raycastVoxel) { try { const m = await import("../editor/voxelSelectionRaycast.js"); raycastVoxel = m.raycastVoxel; } catch (e) { console.warn("[inspect] raycast unavailable:", e.message); } }
        return raycastVoxel;
    }
    function show(text) {
        if (!badge) {
            badge = document.createElement("div");
            Object.assign(badge.style, {
                position: "fixed", left: "50%", bottom: "96px", transform: "translateX(-50%)",
                zIndex: "10050", padding: "8px 16px", maxWidth: "80vw",
                background: "rgba(10,16,30,0.92)", border: "1px solid rgba(120,200,255,0.6)",
                borderRadius: "8px", color: "#dff", font: "600 13px monospace",
                pointerEvents: "none", textAlign: "center", boxShadow: "0 3px 14px rgba(0,0,0,0.5)",
            });
            document.body.appendChild(badge);
        }
        badge.textContent = text; badge.style.display = "block";
        clearTimeout(badge._t); badge._t = setTimeout(() => { if (badge) badge.style.display = "none"; }, 7000);
    }
    function camForward() { const cp = Math.cos(camera.pitch); return { x: Math.sin(camera.yaw) * cp, y: Math.sin(camera.pitch), z: -Math.cos(camera.yaw) * cp }; }
    function nearestEntity(o, dir) {
        const cands = [];
        try { const it = kaijuManager?.kaiju?.values ? kaijuManager.kaiju.values() : []; for (const k of it) { const p = k.position; if (p) cands.push({ x: p.x, y: p.y, z: p.z, label: `kaiju ${k.kind || ""} ${k.name || ""}`.trim() }); } } catch {}
        try { for (const c of (civManager?.getAll?.() || [])) { const p = c.center; if (p) cands.push({ x: p.x, y: p.y ?? 0, z: p.z, label: `civ ${c.name || c.id || ""}`.trim() }); } } catch {}
        let best = null, bestD = 5;
        for (const c of cands) {
            const t = (c.x - o.x) * dir.x + (c.y - o.y) * dir.y + (c.z - o.z) * dir.z;
            if (t < 0) continue;
            const px = o.x + dir.x * t, py = o.y + dir.y * t, pz = o.z + dir.z * t;
            const d = Math.hypot(c.x - px, c.y - py, c.z - pz);
            if (d < bestD) { bestD = d; best = c; }
        }
        return best;
    }
    async function doInspect() {
        const rc = await ensureRaycast();
        const dir = camForward();
        let msg = "🔍 ";
        let hit = null;
        try { if (rc) hit = rc(world, camera.position, dir, 256); } catch {}
        if (hit) {
            let id = 0, below = 0;
            try { id = world.getVoxel(hit.x, hit.y, hit.z); } catch {}
            try { below = world.getVoxel(hit.x, hit.y - 1, hit.z); } catch {}
            msg += `VOXEL: ${VOXEL_NAMES[id] || ("id " + id)} @ ${hit.x},${hit.y},${hit.z}${below === 0 ? " — FLOATING (air below)" : ""}`;
        } else {
            msg += "no voxel under crosshair";
        }
        const ent = nearestEntity(camera.position, dir);
        if (ent) msg += `  ·  near ENTITY: ${ent.label}`;
        show(msg);
        console.log("[inspect]", msg, hit || "");
        return { hit, msg };
    }
    function onClick(e) { if (!on) return; e.preventDefault(); e.stopPropagation(); doInspect(); }
    window.inspect = (v = true) => {
        on = !!v;
        if (on) { window.addEventListener("click", onClick, true); document.body.style.cursor = "crosshair"; show("🔍 INSPECT ON — aim the crosshair and click. inspect(false) to stop."); }
        else { window.removeEventListener("click", onClick, true); document.body.style.cursor = ""; if (badge) badge.style.display = "none"; }
        console.log(`[inspect] ${on ? "ON — click to identify any voxel/object" : "off"}`);
        return on;
    };
    window.whatIsThis = () => doInspect();   // one-shot at the crosshair, no toggle

    // Small 🔍 button (bottom-left, above the bottom-row minitabs).
    // v703 — uses the shared miniIconStack helper. Position is auto-
    // assigned by the stack (first tool sits at bottom:60). The inspect
    // active state is tracked on window._inspectOn so the helper can
    // color the button cyan-active when on.
    (async () => {
        try {
            const { mountMiniIcon } = await import("../ui/miniIconStack.js");
            window._inspectOn = false;
            mountMiniIcon({
                id: "ve-inspect-btn",
                icon: "🔍",
                label: "Picker/Examiner",
                color: "cyan",
                title: "Inspect: identify the voxel/object under your crosshair",
                onClick: () => { window._inspectOn = window.inspect(!on); },
                getActive: () => window._inspectOn === true,
            });
        } catch (e) { console.warn("[inspect] miniIconStack mount failed:", e?.message); }
    })();
    console.log("[inspect] click the 🔍 button (bottom-left) or run inspect(), then click to identify voxels/objects · whatIsThis() for a one-shot");

    // v1974 — move AUDIO + SETTINGS off their minitabs into the bottom-left icon rail. SETTINGS pins to the
    // very bottom (order 0), AUDIO just above it (order 1); the existing rail icons float above (no order).
    // We also hide the old AUDIO minitab (hud._volumeMinitab) and the SETTINGS minitab so they're not doubled.
    (async () => {
        try {
            const { mountMiniIcon } = await import("../ui/miniIconStack.js");
            // AUDIO — toggles the hud's volume panel (MASTER/SFX/AMBIENT)
            mountMiniIcon({
                id: "ve-audio-btn", icon: "\uD83D\uDD0A", label: "Audio", color: "blue", order: 1,
                title: "Audio: master / SFX / ambient volumes",
                onClick: () => {
                    try {
                        const h = window._hud;
                        const p = h && h._volumePanel, m = h && h._volumeMinitab;
                        if (!p) return;
                        const showing = p.style.display !== "none" && p.style.display !== "";
                        p.style.display = showing ? "none" : "block";
                        if (m) m.style.display = "none";   // keep the old minitab hidden; the icon owns it now
                    } catch (e) {}
                },
                getActive: () => { try { const p = window._hud && window._hud._volumePanel; return !!p && p.style.display !== "none" && p.style.display !== ""; } catch { return false; } },
            });
            // SETTINGS — opens the settings hub; pinned to the bottom of the rail
            mountMiniIcon({
                id: "ve-settings-btn", icon: "\u2699\uFE0F", label: "Settings", color: "cyan", order: 0,
                title: "Settings",
                onClick: () => { try { (window.openSettings || window.openSettingsHub)?.(); } catch (e) {} },
            });
            // hide the now-migrated minitabs (guarded; they may mount a beat later)
            const hideMigrated = () => {
                try { const m = window._hud && window._hud._volumeMinitab; if (m) m.style.display = "none"; } catch (e) {}
                try { const st = document.getElementById("swek-settings-minitab") || [...document.querySelectorAll(".lcars-minitab")].find(t => /settings/i.test(t.textContent || "")); if (st) st.style.display = "none"; } catch (e) {}
            };
            hideMigrated(); setTimeout(hideMigrated, 600); setTimeout(hideMigrated, 1600);
        } catch (e) { console.warn("[audio/settings icons] mount failed:", e?.message); }
    })();

    // AI-presence orb (tools/ship/nextRounds.mjs's ai-presence-orb-widget entry) -- a small, always-on glass-
    // sphere widget above the bottom-left icon rail, reacting to real ui/wakeWord.js / ui/sttLayer.js events.
    // A three.js TSL render, independent of this engine's own raw-WebGL2 pipeline -- see
    // ui/aiPresenceOrbWidget.js's own header for why that is the boundary this round drew, not an oversight.
    // Best-effort: a WebGPU/WebGL2 init failure here must never block the rest of boot.
    (async () => {
        try {
            const { mountAiPresenceOrbWidget } = await import("../ui/aiPresenceOrbWidget.js");
            await mountAiPresenceOrbWidget();
        } catch (e) { console.warn("[aiPresenceOrbWidget] mount failed:", e?.message); }
    })();

    // v1972 — clean boot: tuck away the auto-opening panels (Cameras / Status / Demos / Difficulty) so boot
    // shows just the world; a "▤ Panels" button (bottom-left) toggles them back. Opt out with
    // localStorage voxelengine.cleanBoot="0". Runs after the panels have mounted.
    (async () => {
        try {
            const { runBootClean } = await import("../ui/bootClean.js");
            window._bootClean = runBootClean({
                cameraPanel: (typeof cameraPanel !== "undefined" ? cameraPanel : null),
                hud: (window._hud || (typeof hud !== "undefined" ? hud : null)),
                demoMenu: null,   // resolved lazily below via window._demoMenu (defined a bit later in boot)
                _lazyDemoMenu: () => window._demoMenu || null,
            });
        } catch (e) { console.warn("[bootClean] skipped:", e?.message); }
    })();

    // v1964 — manual 3D navigation pad on the left rail (🧭). Click to show/hide a button pad that moves,
    // zooms, and rotates the camera, plus keyboard nav (WASD-family) whose keys are shown on each button.
    (async () => {
        try {
            const { mountNavPad } = await import("../ui/navPad.js");
            const np = await mountNavPad(camera);
            window._navPad = np;
            // keyboard nav: mirrors the pad button titles. Ignored while typing or when a demo owns WASD (fp/kaiju drive).
            const KEYMAP = { KeyA:"left", ArrowLeft:"left", KeyD:"right", ArrowRight:"right", KeyR:"up", PageUp:"up",
                PageDown:"down", Equal:"in", NumpadAdd:"in", Minus:"out", NumpadSubtract:"out",
                KeyW:"rotUp", KeyS:"rotDown", KeyQ:"rotLeft", KeyE:"rotRight", Home:"recenter", Backspace:"orient" };
            window.addEventListener("keydown", (e) => {
                const tgt = e.target;
                if (tgt && (tgt.tagName === "INPUT" || tgt.tagName === "TEXTAREA" || tgt.isContentEditable)) return;
                // v3911 -- *** THIS GUARD NAMED TWO OF THE THREE MODES THAT OWN WASD AND MISSED THE DEFAULT. ***
                // It read `camera.mode === "fp" || camera.mode === "kaiju_drive"`. The camera consumes KeyW in
                // _moveObserver TOO, and "observer" is what the constructor sets -- so on index.html, in the mode
                // everyone starts in, W both MOVED THE CAMERA FORWARD and fired this pad's "rotUp". Keith saw it
                // as the camera tipping toward the sky while it advanced. A and D were doubled the same way; W
                // was simply the one where the second effect was impossible to miss.
                //
                // ASK, PER KEY, RATHER THAN LIST MODES. camera.consumesKey() lives beside the dispatch it has to
                // agree with; a list here was a second declaration of that dispatch and drifted as soon as a
                // third mover existed. PER KEY also makes the pad BETTER in fp and kaiju_drive than the old
                // guard did: it used to go completely dead in those modes, and now only the keys the camera
                // actually reads are yielded -- zoom, R/F, rotate and recenter keep working everywhere.
                const a = KEYMAP[e.code];
                if (!a || !np || !np.nav) return;
                try { if (camera.consumesKey && camera.consumesKey(e.code)) return; } catch {}
                np.nav(a);
            });
        } catch (e) { console.warn("[navPad] mount failed:", e?.message); }
    })();
})();
}
