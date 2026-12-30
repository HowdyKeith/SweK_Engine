// WebGLEngine/main/kaiju.mjs -- 2026-12-30 -- OUT OF main.js: the kaiju: their button, their city, their gore.
//
// Moved as it stood, word for word, its comments with it; only the path of an import() is one folder longer. main.js calls each function in the very place where its lines were, once, as it
// starts, and hands over by name what they lean on. What main.js changes later, or has not made yet, stands behind "main", which reads and sets the variable itself.
// Gate: tools/ship/mainParts-selfcheck.mjs. To read main.js as the one text it was: mainText() in tools/ship/mainText.mjs.

export function kaiju1({ _applyDemoOrder, canvas, centipedeManager, chunkStreamer, demoManager, ecsWorld, entityMeshRenderer, KAIJU_ATTACKS, kaijuManager, ogreScenario, particles, Position, Render, router, Tag, world }) {
window._applyDemoOrder = _applyDemoOrder;
_applyDemoOrder();
{
    const btn = document.getElementById("demo-mode-button");
    if (btn) {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            demoManager.toggleMenu();
        });
        // Also catch pointer events so clicks don't fall through to canvas
        btn.addEventListener("pointerdown", (e) => e.stopPropagation());
        // v464 — boot straight into a quiet "ENGINE STARTING" void. No kaiju
        // isolation, no terrain, no auto-start timer, no sound. The async demo
        // loader hands off to the blank sandbox (or a configured autostart
        // demo) once everything is ready. Kaiju only runs if explicitly chosen.
        window._engineBooting = true;
        window._demoIsolation = "exclusive";
        window._isolationShowIds = null;
        window._kaijuSimEnabled = false;
        try { chunkStreamer.setEnabled(false); } catch {}
        try { window.muteAllAudio?.(); } catch {}
        demoManager._updateButton();   // "PLEASE WAIT — ENGINE STARTING"
        console.log("[main] engine starting — quiet void until the blank sandbox loads. Kaiju is opt-in.");


        // v450 — demo transport controls embedded INTO the orange DEMO
        // button as a recessed (inset-shadow) compartment at its right end:
        // ▶ play · ⏸ pause · ⏹ stop · ✕ close, active state highlighted. The
        // button is extended with right-padding to make room, so the controls
        // ride on the button instead of floating beside it.
        try {
            const btnEl = document.getElementById("demo-mode-button");
            const transport = document.createElement("div");
            transport.id = "demo-transport";
            Object.assign(transport.style, {
                display: "inline-flex", gap: "3px", alignItems: "center",
                padding: "3px", borderRadius: "7px",
                background: "rgba(0,0,0,0.30)",
                boxShadow: "inset 0 1px 3px rgba(0,0,0,0.6), inset 0 -1px 1px rgba(255,255,255,0.07)",
                pointerEvents: "auto", font: "13px system-ui, sans-serif",
            });
            // Clicking the recessed area (not a button) shouldn't toggle the menu.
            transport.addEventListener("click", (e) => e.stopPropagation());
            transport.addEventListener("pointerdown", (e) => e.stopPropagation());
            const mk = (sym, title, fn) => {
                const b = document.createElement("button");
                b.textContent = sym; b.title = title;
                Object.assign(b.style, {
                    width: "22px", height: "22px", padding: "0", cursor: "pointer",
                    borderRadius: "4px", border: "1px solid rgba(0,0,0,0.35)",
                    background: "rgba(20,20,24,0.7)", color: "#e8eef8", lineHeight: "20px",
                    transition: "background 120ms, box-shadow 120ms", fontSize: "12px",
                });
                b.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); fn(); refreshTransport(); });
                b.addEventListener("pointerdown", (e) => e.stopPropagation());
                transport.appendChild(b); return b;
            };
            const bPlay  = mk("▶", "Play / resume the demo (or restart it if stopped)", () => demoManager.resume());
            const bPause = mk("⏸", "Pause the demo — freeze activity, keep the scene", () => demoManager.pause());
            const bStop  = mk("⏹", "Stop & reset the demo — won't run until you press Play", () => demoManager.stopDemo());
            const bClose = mk("✕", "Close — clear this demo from memory, back to the blank grid world", () => { demoManager.close(); try { window.gridWorld?.on?.(); } catch {} });
            void bClose;
            function refreshTransport() {
                // v463 — the blank sandbox is the base room (and the booting
                // splash); it has no demo to play/pause/stop/close, so the
                // transport is hidden there. You leave it via the demo picker.
                const baseRoom = window._engineBooting || demoManager.current?.id === "blank_sandbox";
                transport.style.display = baseRoom ? "none" : "";
                // v464 — drop the reserved transport space so there's no empty
                // gap on the button when the controls are hidden.
                if (btnEl) btnEl.style.paddingRight = baseRoom ? "" : "118px";
                if (baseRoom) return;
                const stopped = !!demoManager._stopped;
                const paused  = !stopped && !!demoManager._paused;
                const playing = !stopped && !paused;
                const hi = (b, on, col) => {
                    b.style.background = on ? col : "rgba(20,20,24,0.7)";
                    b.style.color = on ? "#021" : "#e8eef8";
                    b.style.boxShadow = on ? `0 0 7px ${col}` : "none";
                };
                hi(bPlay,  playing, "rgba(80,200,120,0.95)");
                hi(bPause, paused,  "rgba(230,190,70,0.95)");
                hi(bStop,  stopped, "rgba(210,90,90,0.95)");
            }
            if (btnEl) {
                if (getComputedStyle(btnEl).position === "static") btnEl.style.position = "relative";
                btnEl.style.paddingRight = "118px";        // extend the button to house the inset
                Object.assign(transport.style, { position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)" });
                btnEl.appendChild(transport);
            } else {
                Object.assign(transport.style, { position: "fixed", left: "260px", top: "8px", zIndex: "10002" });
                document.body.appendChild(transport);
            }
            refreshTransport();
            setInterval(refreshTransport, 400);
        } catch (e) { console.warn("[demo-transport] setup failed:", e?.message); }
    }
    // Round 42 — global ? key toggles per-demo help overlay
    document.addEventListener("keydown", (e) => {
        if (e.key === "?" || (e.key === "/" && e.shiftKey)) {
            // Don't trigger if user is typing into a text input
            const tgt = e.target;
            const inField = tgt && (tgt.tagName === "INPUT" || tgt.tagName === "TEXTAREA" || tgt.isContentEditable);
            if (!inField) {
                demoManager.toggleHelp();
                e.preventDefault();
            }
        }
    });
}
window.demo = demoManager;

// Round 43i - environment preview hook. Applies sun direction + sky
// colors + fog without needing to start OGRE. Useful for previewing
// what Mars / Moon / Sea / Hell look like for any demo.
//   window.env("mars") / env("moon") / env("sea") / env("earth") / env("hell")
window.env = (name) => {
    if (!ogreScenario?._applyEnvironment) {
        console.log("[env] OGRE scenario unavailable; no env switch");
        return;
    }
    ogreScenario._applyEnvironment(name);
    console.log(`[env] applied "${name}"`);
};

window.ogre = {
    start: (opts) => ogreScenario.start(opts),
    stop:  () => ogreScenario.stop(),
    status: () => ogreScenario.getStatus(),
    moon:  () => ogreScenario.start({ environment: "moon" }),    // round 27
    mars:  () => ogreScenario.start({ environment: "mars" }),    // round 27
    sea:   () => ogreScenario.start({ environment: "sea" }),     // round 33
    hell:  () => ogreScenario.start({ environment: "hell" }),    // round 48
    // Round 209 — themed-waves campaign. Every wave is its own level:
    // fresh terrain, env cycles earth → sea → moon → mars → hell, and
    // the variant matches the env (sub on sea, hellcraft in hell,
    // flyers on moon/mars, ground variants on earth). Caller can also
    // pass {firstEnv: "sea"} to start on a specific environment.
    themed: (opts = {}) => ogreScenario.start({
        themedWaves: true,
        environment: opts.firstEnv || opts.environment || undefined,
        ...opts,
    }),
    // Round 36 — submarine OGRE. Spawns the mk10 variant in sea env;
    // it surfaces periodically for cannon volleys and fires torpedoes
    // while submerged.
    sub:   () => ogreScenario.start({ environment: "sea", variant: "mk10" }),  // round 36
    // v4902 -- the defender subs flown by brains instead of walking at the OGRE: ogre.brainSubs() (the hand tactician and the PD autopilot) or ogre.brainSubs({ theta }), ogre.brainSubs({ squad: true }) (stations, a shared fix, probes), ogre.brainSubs(false) to go back.
    brainSubs: async (opts) => {
        if (opts === false) return ogreScenario.setSubBrains(null);
        const [B, T] = await Promise.all([import("../brain/ogreSubBridge.mjs"), import("../brain/subTournament.mjs")]);
        const side = T.makeSide("ogre-defender", { theta: (opts && opts.theta) || { fireRange: 420, blindSnr: 22, pingAfter: 1, trackSpeed: 2.5 }, weights: (opts && opts.weights) || null });
        return ogreScenario.setSubBrains(B.createBridge(side.side, { seed: (opts && opts.seed) || 1, squad: opts && opts.squad ? { n: 2, probes: [0], ...(opts.squad === true ? {} : opts.squad) } : null }));
    },
    submarine: () => ogreScenario.start({ environment: "sea", variant: "mk10" }),
    carrier: () => ogreScenario.start({ variant: "mk11" }),                     // round 38
    aircraft_carrier: () => ogreScenario.start({ variant: "mk11" }),
    // Round 106 — sub-OGRE flyer. Hovers 8u above terrain on four
    // thrusters, no treads. The underside_weapon hardpoint (also new
    // this round) gives it a downward-firing turret to engage any
    // defenders that drive underneath.
    fly:     () => ogreScenario.start({ variant: "mk12" }),
    skylord: () => ogreScenario.start({ variant: "mk12" }),
    // Round 107 — Jetfighter variant. Forward-thrust jet engines on
    // sides. Faster than the hover-variant, more damage.
    jet:        () => ogreScenario.start({ variant: "mk13" }),
    jetfighter: () => ogreScenario.start({ variant: "mk13" }),
    // Round 107 — Hellcraft variant. Towed by four demons in V
    // formation. Slower but tougher.
    demons:    () => ogreScenario.start({ variant: "mk14" }),
    hellcraft: () => ogreScenario.start({ variant: "mk14" }),
    // Round 43d — arena field length. Affects next start.
    fieldLength: (n) => {
        const set = ogreScenario.arena.setFieldLength(n);
        console.log(`[OGRE] arena field length will be ${set}m on next start`);
        return set;
    },
    // Round 30 — POV cycling
    pov:    () => ogreScenario.povStart(),
    povStop: () => ogreScenario.povStop(),
    povNext: () => ogreScenario.povNext(),
    povPrev: () => ogreScenario.povPrev(),
    povFree: () => ogreScenario.povToggleFreeLook(),
    povControl: () => ogreScenario.povToggleControl(),    // round 31
};
console.log("[OGRE] type 'ogre.start()' in console to begin scenario");
console.log("[OGRE] POV: F=enter/exit, N=next, B=prev, V=free-look, C=control, click=fire");

// Round 50 - kaiju console helpers. Test ranged attacks, list kaiju,
// promote to king for testing king-tier rotations. Useful for QA and
// for triggering specific attacks from screenshots / videos.
window.kaiju = {
    list: () => {
        const out = [];
        for (const k of (kaijuManager?.kaiju?.values?.() ?? [])) {
            out.push({
                id: k.id, name: k.name, kind: k.kind,
                king: !!k.becameKing,
                x: k.position.x.toFixed(1), y: k.position.y.toFixed(1), z: k.position.z.toFixed(1),
                hp: k.energy ? k.energy.toFixed(2) : "?",
                state: k.state,
            });
        }
        console.table(out);
        return out;
    },
    // Force a specific kaiju (by id, name, or "first") to fire a named
    // attack at the world target XYZ. Bypasses cooldown + target check.
    // Examples:
    //   kaiju.fire(3, "hell_curse", { x: 0, y: 20, z: 0 })
    //   kaiju.fire("first", "tremor")     // uses last-attacked target
    fire: (idOrName, attackName, targetXYZ) => {
        if (!kaijuManager) return;
        let k = null;
        if (idOrName === "first") {
            k = kaijuManager.kaiju.values().next().value || null;
        } else if (typeof idOrName === "number") {
            k = kaijuManager.kaiju.get(idOrName) || null;
        } else if (typeof idOrName === "string") {
            for (const cand of kaijuManager.kaiju.values()) {
                if (cand.name === idOrName) { k = cand; break; }
            }
        }
        if (!k) { console.warn("[kaiju.fire] no kaiju found:", idOrName); return; }
        const attack = KAIJU_ATTACKS[attackName];
        if (!attack) { console.warn("[kaiju.fire] unknown attack:", attackName); return; }
        const t = targetXYZ ?? k._lastAttackTarget ?? { x: k.position.x + 10, y: k.position.y, z: k.position.z };
        const target = {
            x: t.x, y: t.y, z: t.z,
            applyDamage: () => {},   // QA mode: don't actually deal damage to civs
        };
        if (attack.family === "beam")           kaijuManager._executeBeam(k, attack, target);
        else if (attack.family === "projectile") kaijuManager._executeProjectileAttack(k, attack, target);
        else if (attack.family === "aoe")        kaijuManager._executeAoEAttack(k, attack, target);
        console.log(`[kaiju.fire] ${k.name} (${k.kind}) → ${attackName} at (${t.x.toFixed(1)}, ${t.y.toFixed(1)}, ${t.z.toFixed(1)})`);
    },
    // Promote a kaiju to king for testing the king-tier rotation.
    crown: (idOrName) => {
        if (!kaijuManager) return;
        let k = null;
        if (typeof idOrName === "number") k = kaijuManager.kaiju.get(idOrName);
        else if (idOrName === "first") k = kaijuManager.kaiju.values().next().value;
        else for (const cand of kaijuManager.kaiju.values()) if (cand.name === idOrName) { k = cand; break; }
        if (!k) { console.warn("[kaiju.crown] not found"); return; }
        k.becameKing = true;
        k._kingAttackRotIdx = 0;
        console.log(`[kaiju.crown] ${k.name} is now king of the ${k.kind}`);
    },
    attacks: () => Object.keys(KAIJU_ATTACKS),
    // Round 274 — absorb mechanic controls. Console helpers for
    // testing the tier ramp + termination events.
    // Usage:
    //   kaiju.absorb("first", "energy")    — set affinity on a kaiju
    //   kaiju.absorbHit("first", "energy") — apply one absorbed hit (grows by 1 tier)
    //   kaiju.absorbStatus()               — table of all kaiju with their tier
    absorb: (idOrName, type) => {
        let k = null;
        if (typeof idOrName === "number") k = kaijuManager.kaiju.get(idOrName);
        else if (idOrName === "first") k = kaijuManager.kaiju.values().next().value;
        else for (const cand of kaijuManager.kaiju.values()) if (cand.name === idOrName) { k = cand; break; }
        if (!k) { console.warn("[kaiju.absorb] not found"); return null; }
        const allowed = ["energy", "nuclear", "kinetic", "fire", "cold", null];
        if (!allowed.includes(type)) { console.warn(`[kaiju.absorb] type must be one of ${allowed.filter(Boolean).join(",")} or null`); return null; }
        k.absorbsType = type;
        console.log(`[kaiju.absorb] ${k.name} now absorbs ${type ?? "nothing"}`);
        return k.absorbsType;
    },
    absorbHit: (idOrName, type) => {
        let k = null;
        if (typeof idOrName === "number") k = kaijuManager.kaiju.get(idOrName);
        else if (idOrName === "first") k = kaijuManager.kaiju.values().next().value;
        else for (const cand of kaijuManager.kaiju.values()) if (cand.name === idOrName) { k = cand; break; }
        if (!k) { console.warn("[kaiju.absorbHit] not found"); return null; }
        const applied = k.applyTypedDamage?.(0.25, type ?? k.absorbsType ?? "energy") ?? 0;
        console.log(`[kaiju.absorbHit] ${k.name} tier=${k.absorbTier} scale=${k.absorbScale.toFixed(2)} energyApplied=${applied.toFixed(2)} terminating=${k._terminating ?? "no"}`);
        return { tier: k.absorbTier, scale: k.absorbScale, terminating: k._terminating };
    },
    absorbStatus: () => {
        const rows = [];
        for (const k of kaijuManager.kaiju.values()) {
            if (!k.absorbsType && k.absorbTier === 0) continue;
            rows.push({
                id: k.id, name: k.name, kind: k.kind,
                absorbs: k.absorbsType ?? "—",
                tier: k.absorbTier,
                scale: k.absorbScale?.toFixed(2),
                terminating: k._terminating ?? "—",
            });
        }
        console.table(rows);
        return rows;
    },
};
console.log("[KAIJU] type 'kaiju.list()' to see active kaiju, 'kaiju.fire(id, attackName)' to test");

// Round 50 - centipede console helpers. Spawn chains, hit segments to
// see split-on-damage, clear all. Centipedes are always-on (manager
// ticks every frame); empty manager is a no-op.
window.centipede = {
    spawn: (n = 8, x, z) => {
        const c = centipedeManager.spawn({ segmentCount: n, x, z });
        return c.id;
    },
    list: () => {
        const out = centipedeManager.list();
        console.table(out);
        return out;
    },
    // Hit a specific segment of a centipede to trigger the split.
    // segIdx: 0-based index into the body segments (0 = first segment
    // behind the head). Pass -1 to kill the head (whole chain dies).
    hit: (id, segIdx) => centipedeManager.hit(id, segIdx),
    // Convenience: hit middle of a chain
    bisect: (id) => {
        const c = centipedeManager.centipedes.get(id);
        if (!c) { console.warn("[centipede.bisect] not found:", id); return false; }
        const mid = Math.floor(c.segments.length / 2);
        return centipedeManager.hit(id, mid);
    },
    clear: () => centipedeManager.clear(),
    // v759 — attack policy delegation. Lets demos enable kaiju-style
    // ranged attacks on centipedes that route through ProjectileManager.
    // See CentipedeManager.setAttackPolicy() for opts.
    setAttackPolicy: (opts) => centipedeManager.setAttackPolicy?.(opts),
    // v760 — hunt mode (chase + eat). See CentipedeManager.setHuntPolicy.
    setHuntPolicy: (opts) => centipedeManager.setHuntPolicy?.(opts),
};
// v759 — expose centipedeManager itself for advanced integration
try { window.centipedeManager = centipedeManager; } catch {}
console.log("[CENTIPEDE] type 'centipede.spawn(8)' to spawn a 9-unit chain, 'centipede.bisect(id)' to split it");

// Round 52 - skeletal animation console helpers. Install only when a
// rigged entity is detected (lazy: the API works even if you call list()
// when no rigged meshes are loaded - it just reports empty). Lives at
// debug/animConsole.js.
// Round 53 - animEvents bus installs first so animators can fire into
// it the moment they're created.
(async () => {
    try {
        const { installAnimEvents } = await import("../debug/animEvents.js");
        installAnimEvents({
            ecs: ecsWorld, ecsTypes: { Position, Render, Tag }, particles,
        });
    } catch (e) {
        console.warn("[main] animEvents install failed:", e.message);
    }
    try {
        const { installAnimConsole } = await import("../debug/animConsole.js");
        installAnimConsole({
            ecs: ecsWorld, ecsTypes: { Position, Render, Tag },
            entityMeshRenderer, router, world,
        });
    } catch (e) {
        console.warn("[anim] console install failed:", e.message);
    }
    // v721 — procedural city builder. Auto-discovers GLBs (e.g. Quaternius
    // Downtown City Mega Kit dropped into GPU_Assets/) and arranges them
    // into a grid. Console: city.list() / city.build({rows:8,cols:8}) /
    // city.clear()
    try {
        const { city } = await import("../ui/cityPack.js");
        window.city = city;
        console.log("[city] ready \u2014 drop GLBs into GPU_Assets/, then city.list() / city.build() / city.clear()");
        console.log("[city] free CC0 city kits:\n  Quaternius Downtown City MegaKit: https://quaternius.itch.io/downtown-city-megakit\n  KayKit City Builder Bits:         https://kaylousberg.itch.io/kaykit-city-builder-bits\n  unzip the .glb files into GPU_Assets/, then city.build()");
    } catch (e) {
        console.warn("[city] mount failed:", e.message);
    }
})();

// Round 30/31 — POV keyboard + mouse bindings
window.addEventListener("keydown", (ev) => {
    if (ev.repeat) return;
    if (ev.target && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    const key = ev.key.toLowerCase();
    if (key === "f" && !ev.ctrlKey && !ev.metaKey) {
        if (ogreScenario.povActive) ogreScenario.povStop();
        else ogreScenario.povStart();
        ev.preventDefault();
    } else if (key === "n" && ogreScenario.povActive) {
        ogreScenario.povNext();
        ev.preventDefault();
    } else if (key === "b" && ogreScenario.povActive) {
        ogreScenario.povPrev();
        ev.preventDefault();
    } else if (key === "v" && ogreScenario.povActive) {
        ogreScenario.povToggleFreeLook();
        ev.preventDefault();
    } else if (key === "c" && ogreScenario.povActive) {
        ogreScenario.povToggleControl();
        ev.preventDefault();
    } else if (key === "[" && ogreScenario.active) {
        // Round 43n - sell selected defender
        const def = ogreScenario.selectedDefender;
        if (def) {
            // find the slot containing this defender
            const slot = ogreScenario.slots?.find(s =>
                s.filled &&
                Math.abs(s.x - def.x) < 0.5 &&
                Math.abs(s.z - def.z) < 0.5
            );
            if (slot) ogreScenario.sellTurretAtSlot(slot);
        }
        ev.preventDefault();
    } else if (key === "]" && ogreScenario.active) {
        // Round 43n - repair selected defender
        ogreScenario.repairDefender();
        ev.preventDefault();
    }
});
// Round 31 — left click fires when in POV control mode
canvas.addEventListener("mousedown", (ev) => {
    if (ev.button !== 0) return;
    if (ogreScenario.povActive && ogreScenario.povInControl) {
        ogreScenario.povTryFire();
    }
});

// Round 31 — POV crosshair overlay. Shown when povInControl is true.
// Centered DOM element drawn over the canvas; CSS-only (no canvas API).
const povCrosshair = document.createElement("div");
povCrosshair.id = "pov-crosshair";
povCrosshair.style.cssText = [
    "position:fixed",
    "top:50%",
    "left:50%",
    "transform:translate(-50%,-50%)",
    "width:32px",
    "height:32px",
    "pointer-events:none",
    "z-index:9999",
    "display:none",
    "color:#ffe070",
    "font:24px monospace",
    "text-align:center",
    "line-height:32px",
    "text-shadow:0 0 4px rgba(0,0,0,.9)",
].join(";");
povCrosshair.textContent = "+";
document.body.appendChild(povCrosshair);
// Tick visibility every 100ms (cheap)
setInterval(() => {
    const shouldShow = ogreScenario.povActive && ogreScenario.povInControl;
    povCrosshair.style.display = shouldShow ? "block" : "none";
}, 100);
}

export function kaiju2({ aiManager, camera, civEvents, civLoop, civManager, director, ecsWorld, gpuMemory, main, memoryField, narrative, optimizer, router, signalBus, world }) {
window.kaijuGore = (on = true) => { main._kaijuGoreOn = !!on; console.log("[kaiju gore]", main._kaijuGoreOn ? "on" : "off"); return main._kaijuGoreOn; };
const _kaijuDeathFx = (k) => {
    const g = window.gpuParticles; if (!g?.spawn || !k?.position) return;
    const { x, y, z } = k.position;
    const sz = Math.max(1, Math.min(10, (k.config?.scale ?? 2) * (k.absorbScale ?? 1)));
    const cy = y + sz * 0.5;                     // burst from the body's middle
    // blood — dark/bright red, flings out and rains down
    const N = Math.round(28 + sz * 5);
    for (let i = 0; i < N; i++) {
        const a = Math.random() * Math.PI * 2, s = (0.4 + Math.random()) * sz;
        g.spawn({ x, y: cy, z, vx: Math.cos(a) * s, vy: (Math.random() * 1.3 + 0.4) * sz, vz: Math.sin(a) * s,
            life: 1.4 + Math.random() * 1.1, size: 0.3 + Math.random() * 0.5,
            r: 0.55 + Math.random() * 0.28, g: 0.02 + Math.random() * 0.05, b: 0.02 + Math.random() * 0.04, shape: 0 });
    }
    // bone — off-white chunks, heavier, fly farther
    const Nb = Math.round(8 + sz * 2);
    for (let i = 0; i < Nb; i++) {
        const a = Math.random() * Math.PI * 2, s = (0.6 + Math.random() * 1.2) * sz;
        g.spawn({ x, y: cy, z, vx: Math.cos(a) * s, vy: (Math.random() * 1.7 + 0.7) * sz, vz: Math.sin(a) * s,
            life: 1.6 + Math.random() * 1.3, size: 0.5 + Math.random() * 0.5,
            r: 0.9, g: 0.88, b: 0.78, shape: 0 });
    }
    // a low spray that lingers and fades (the "settling" pool feel)
    for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2, s = Math.random() * sz * 0.7;
        g.spawn({ x: x + Math.cos(a) * s, y: y + 0.4, z: z + Math.sin(a) * s, vx: Math.cos(a) * 0.4, vy: 0.2, vz: Math.sin(a) * 0.4,
            life: 2.2 + Math.random() * 1.3, size: 0.5 + Math.random() * sz * 0.2,
            r: 0.42 + Math.random() * 0.12, g: 0.02, b: 0.02, shape: 0 });
    }
};
civEvents.subscribe((evt) => {
    if (main._kaijuGoreOn && evt?.type === "kaiju_death" && evt.kaiju) { try { _kaijuDeathFx(evt.kaiju); } catch {} }
});

// ----------------------------------------------------------------------
// SEED MEMORY for civilization scanner
// ----------------------------------------------------------------------
function seedInitialMemory() {
    const seeds = [
        { x: 12, y: 30, z: 8 },
        { x: -8, y: 30, z: 14 },
        { x: 5,  y: 30, z: -10 },
    ];
    for (const s of seeds) {
        for (let i = 0; i < 30; i++) {
            const dx = ((i & 1) ? 1 : 0) | (((i >> 1) & 1) ? -1 : 0);
            const dz = ((i >> 2) & 1) ? 1 : 0;
            memoryField.write(s.x + dx, s.y, s.z + dz, 1);
        }
    }

    // Build a visible obelisk at each cluster: 3x3 base + 4-voxel spire,
    // sitting on top of whatever the current terrain surface is at the
    // seed (x, z). Bright-cyan MEMORY voxels make them pop visually as
    // landmarks. The obelisks regenerate on every load (we clear the
    // chunk _modified flags afterward), so resetting the world or
    // shifting the terrain function never leaves stale cluster blocks.
    const VOXEL_MEMORY = 30;
    const touchedChunkKeys = new Set();
    for (const s of seeds) {
        // Walk down from sky height looking for the first solid cell.
        let topY = -1;
        for (let y = 80; y >= 0; y--) {
            if (!world.isAir(s.x, y, s.z)) { topY = y; break; }
        }
        if (topY < 0) {
            // v429 — the chunk at this seed isn't generated yet (memory
            // clusters can sit outside the streamed region at boot), so the
            // voxel probe finds only air. The OLD failsafe planted the
            // obelisk at y=20 — floating in the sky, at the same fixed seed
            // spot, on every single load. Use the procedural surface height
            // instead, which is valid even before the chunk is meshed.
            topY = world._heightAt ? Math.max(0, (world._heightAt(s.x, s.z) | 0) - 1) : 20;
        }

        // 3x3 base, one cell above the surface
        const baseY = topY + 1;
        for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
                world.setVoxel(s.x + dx, baseY, s.z + dz, VOXEL_MEMORY);
                touchedChunkKeys.add(
                    `${Math.floor((s.x + dx) / world.chunkSize)},${Math.floor((s.z + dz) / world.chunkSize)}`
                );
            }
        }
        // 4-tall spire above the base center
        for (let dy = 1; dy <= 4; dy++) {
            world.setVoxel(s.x, baseY + dy, s.z, VOXEL_MEMORY);
        }
    }

    // Clear _modified on the affected chunks so persistence treats the
    // obelisks as part of the procedural baseline, not user-modified
    // state that needs saving. Prevents duplicate writes on reload and
    // keeps World Reset clean.
    for (const key of touchedChunkKeys) {
        const c = world.chunks.get(key);
        if (c) c._modified = false;
    }

    console.log(`[main] seeded ${seeds.length} memory clusters with obelisks (${touchedChunkKeys.size} chunks touched)`);
}
// v444 — clean boot: the 3 memory-cluster obelisks are re-seeded in code on
// every load (they are not part of the save), which is why "reset" never
// removed them. They now only seed if explicitly opted in.
if ((() => { try { return localStorage.getItem("voxelengine.seedObelisks") === "1"; } catch { return false; } })()) {
    seedInitialMemory();
} else {
    console.log("[main] memory obelisks skipped (clean boot v444). localStorage.setItem('voxelengine.seedObelisks','1') + reload to bring them back.");
}

// ----------------------------------------------------------------------
// GLOBAL DEBUG API — unchanged from v103
// ----------------------------------------------------------------------
window.VOXEL = {
    set(x, y, z, v) {
        router.exec({ type: "voxel:set", x, y, z, v });
    },
    get(x, y, z) {
        return router.exec({ type: "voxel:get", x, y, z });
    },
    cube(x1, y1, z1, x2, y2, z2, v = 1) {
        for (let x = x1; x <= x2; x++)
            for (let y = y1; y <= y2; y++)
                for (let z = z1; z <= z2; z++)
                    router.exec({ type: "voxel:set", x, y, z, v });
    },
};

window.SIM = {
    memoryField, gpuMemory, signalBus, aiManager,
    civManager, civLoop, optimizer, narrative, director,
    ecsWorld,
};

// ----------------------------------------------------------------------
camera.position.y = 60;
camera.position.z = 80;
}

export function kaiju3({ _stageHidesBackground, applyBodies, Atlas, box3d, camera, cityGen, createSceneFromLoader, kaijuSandbox, lockstepStatus, narrativeBox, ollama, packBodies, PlaceGuide, PlaceNames, PlaceTitle, skyRenderer, world }) {
window.kaijuCity = {
    start:   (opts) => { window.kaijuSim?.start?.(); return kaijuSandbox.start(opts || {}); },
    stop:    () => kaijuSandbox.stop(),
    damage:  (n) => kaijuSandbox.takeDamage(n ?? 1),
    // Round 275 — manual building damage for testing crumble + topple.
    // Pass world (wx, wz) coords + an amount; or "auto" to pick the
    // building nearest the camera and apply enough damage to topple it.
    hitBuilding: (wx, wz, amount = 50) => {
        const cg = cityGen;
        if (!cg) { console.warn("[kaijuCity] no cityGen — start the sandbox first"); return null; }
        const r = cg.damageAt(wx, wz, amount);
        if (!r) { console.log("[kaijuCity] no building at that coord"); return null; }
        console.log(`[kaijuCity] hit ${r.building.h}u building, hp=${r.building.hp.toFixed(1)}/${r.building.maxHp}, crumbled=${r.crumbled}, toppled=${r.toppled}`);
        return r;
    },
    toppleNearest: () => {
        const cg = cityGen;
        if (!cg?.buildings?.length) return null;
        const cam = window._camera;
        let nearest = null, bestD = Infinity;
        const cx = cam?.position?.x ?? 0, cz = cam?.position?.z ?? 0;
        for (const b of cg.buildings) {
            if (b.state === "toppled") continue;
            const d = Math.hypot((b.x + b.w/2) - cx, (b.z + b.d/2) - cz);
            if (d < bestD) { bestD = d; nearest = b; }
        }
        if (!nearest) { console.log("[kaijuCity] no standing buildings"); return null; }
        const r = cg.damageAt(nearest.x + nearest.w/2, nearest.z + nearest.d/2, nearest.maxHp + 1);
        console.log(`[kaijuCity] toppled ${nearest.h}u building at (${nearest.x},${nearest.z})`);
        if (window.kaijuBox3d && window.kaijuBox3d.enabled) window.kaijuBox3d.topple(nearest, [(Math.random()-0.5)*40, 6, (Math.random()-0.5)*40]);   // v2259 — rigid collapse when box3d is on
        return r;
    },
    stats:   () => kaijuSandbox.getStats(),
    isActive:() => kaijuSandbox.isActive(),
    city:    () => cityGen.buildings,
    unbuildCity: () => cityGen.unbuild(),
};
console.log("[KAIJU-CITY] type 'kaijuCity.start()' to begin · '.damage(5)' to shrink · '.stats()' for status");

// The places of the land have names, shown when you arrive (world/places.mjs finds them, world/placeNames.mjs names them, ui/placeTitle.mjs shows one). A language model writes the names when one answers, such as Dory;
// otherwise the engine does. Only where the engine's own land is on the screen, plus the city when there is one.
const placeNames = new PlaceNames({
    storage: (() => { try { return localStorage; } catch { return null; } })(),
    ask: (system, prompt) => ollama.generate(prompt, { system, temperature: 0.8, num_predict: 90, timeoutMs: 180000, idleTimeoutMs: 180000 }),      // a slow one is not waited for on the screen
});
const placeTitle = new PlaceTitle(), _placeAtlas = new Atlas(world);
const placeGuide = new PlaceGuide({ names: placeNames, show: (a) => { placeTitle.show(a); narrativeBox.push(a.line ? `${a.name}. ${a.line}` : a.name, { color: "cyan" }); } });
const _placesNear = () => {
    const at = camera.position, c = cityGen._lastStamp, b = cityGen.buildings, city = c && b.length ? [{ id: `city${c.seed}:${c.centerX},${c.centerZ}`, kind: "city", x: c.centerX, z: c.centerZ, y: c.groundY, radius: Math.max(24, c.radius), buildings: b.length, tallest: Math.max(...b.map((h) => h.h)) }] : [];
    return [...city, ..._placeAtlas.near(at.x, at.z)];
};
const _placeHere = () => placeGuide.here ?? _placesNear().filter((p) => Math.hypot(p.x - camera.position.x, p.z - camera.position.z) < p.radius).sort((p, q) => p.radius - q.radius)[0] ?? null;
window.placeNames = {
    isOn:   () => { try { return localStorage.getItem("voxelengine.placeNames") !== "0"; } catch { return true; } },
    set:    (on) => { try { localStorage.setItem("voxelengine.placeNames", on ? "1" : "0"); } catch {} placeNames.on = !!on; if (!on) placeTitle.hide(); },
    here:   () => { const p = _placeHere(); return p && { ...p, ...placeNames.of(p) }; },
    list:   () => _placesNear().map((p) => ({ ...p, ...placeNames.of(p) })),
    rename: (name, line = "") => { const p = _placeHere(); if (!p || !placeNames.rename(p, name, line)) return null; placeTitle.show(placeNames.of(p)); return placeNames.of(p); },
    forget: () => placeNames.forget(),
};
placeNames.on = window.placeNames.isOn();
setInterval(() => {
    if (!placeNames.on || document.hidden || _stageHidesBackground() || skyRenderer.mode) return;      // mode 1 is a sky seen from space
    placeGuide.step(camera.position, _placesNear());
}, 500);
console.log("[PLACES] placeNames.here() · .list() · .rename('Mount Bob') names the place you are at · .forget()");

// Round 340 (v2259) — box3d rigid-body DESTRUCTION layer for the kaiju city. OPT-IN and defensive: when off
// (default) kaijuCity behaves exactly as before. When on (kaijuBox3d.enable(), needs a built WASM +
// box3d.setEnabled(true)) it runs the PHYSICS -- buildings as boxes, the kaiju as a kinematic collider,
// topple/debris/throw -- and hands back transforms via .bodies(). Drawing the toppled/debris meshes at those
// transforms is the renderer's job (RIG): each frame, kaijuBox3d.driveKaiju(kaijuWorldPos); kaijuBox3d.step();
// then draw kaijuBox3d.bodies() as [{ref,pos,quat,kind}]. Everything no-ops until enabled, so it cannot break
// the existing kaiju sim.
window.kaijuBox3d = (() => {
    let scene = null, on = false;
    const remote = new Map();     // v2260 — receiver-side ghost store (id -> {kind,pos,quat})
    return {
        get enabled() { return on && !!scene && scene.ready === true; },
        async enable(opts = {}) {
            try {
                const s = await createSceneFromLoader(box3d, opts);
                if (!s || s.ready !== true) { console.warn("[kaijuBox3d] " + (s && s.reason || "box3d not ready")); return false; }
                s.addBuildings((cityGen && cityGen.buildings) || []);
                scene = s; on = true;
                try { if (!window.box3dOverlay) { const _m = await import("../physics/box3dMeshOverlay.js"); window.box3dOverlay = _m.createBox3dOverlay(); } window.box3dOverlay.start(); } catch (e) { console.warn("[kaijuBox3d] mesh overlay:", e && e.message); }
                console.log(`[kaijuBox3d] ON — ${scene.buildingCount()} buildings as rigid bodies; mesh overlay drawing kaijuBox3d.bodies().`);
                return true;
            } catch (e) { console.warn("[kaijuBox3d] enable failed:", e && e.message); return false; }
        },
        disable() { try { scene && scene.destroy(); } catch {} scene = null; on = false; try { window.box3dOverlay && window.box3dOverlay.stop(); } catch {} },
        driveKaiju(pos, quat) { if (this.enabled) scene.driveKaiju(pos, quat); },
        topple(b, impulse) { return this.enabled ? scene.topple(b, impulse) : null; },
        spawnDebris(pos, n, o) { return this.enabled ? scene.spawnDebris(pos, n, o) : null; },
        throwProp(pos, v, spin, half) { return this.enabled ? scene.throwProp(pos, v, spin, half) : null; },
        step(dt) { if (this.enabled) return scene.step(dt); },
        bodies() { return this.enabled ? scene.activeBodies() : []; },
        // --- v2260: fleet-share. OWNER: broadcast pack() every tick. RECEIVER: applyRemote(packet) then draw remoteBodies().
        pack() { return this.enabled ? packBodies(scene) : null; },
        applyRemote(packet) { applyBodies(remote, packet); return remote.size; },
        remoteBodies() { return [...remote.values()]; },
        lockstep(remoteHash) { return this.enabled ? lockstepStatus(scene.stateHash(), remoteHash) : null; },
        stats() { return this.enabled ? { buildings: scene.buildingCount(), standing: scene.standingCount(), active: scene.activeCount(), hash: scene.stateHash().toString(16) } : { enabled: false }; },
    };
})();
console.log("[kaijuBox3d] rigid destruction layer available (opt-in): box3d.setEnabled(true) then kaijuBox3d.enable() — needs the box3d WASM built");

// Round 341 (v2268) -- one-click kaiju box3d demo. index.html?box3ddemo=1 auto-runs the destruction, so the
// Box3D info-page button and render QA can launch it without the console. Gated on the param; fully defensive
// (no-ops if anything isn't ready); topples a building every ~1.5s for a lively sequence.
try {
    const _bd = new URLSearchParams(location.search);
    if (_bd.get("box3ddemo") === "1" || _bd.get("demo") === "box3d") {
        const _runBox3dDemo = async () => {
            try {
                box3d.setEnabled(true);
                if (window.kaijuBox3d) { try { await window.kaijuBox3d.enable(); } catch {} }
                if (window.kaijuCity) { try { window.kaijuCity.start(); } catch {} }
                let _n = 0; const _iv = setInterval(() => { try { window.kaijuCity && window.kaijuCity.toppleNearest(); } catch {} if (++_n > 40) clearInterval(_iv); }, 1500);
                console.log("[box3ddemo] auto-running kaiju destruction (box3d substrate + kaijuCity topple loop)");
            } catch (e) { console.warn("[box3ddemo]", e && e.message); }
        };
        if (document.readyState === "complete") setTimeout(_runBox3dDemo, 2500);
        else window.addEventListener("load", () => setTimeout(_runBox3dDemo, 2500));
    }
} catch {}
}
