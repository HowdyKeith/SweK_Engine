// WebGLEngine/main/agents.mjs -- 2026-12-30 -- OUT OF main.js: the levels and the talk that a language model writes.
//
// Moved as it stood, word for word, its comments with it; only the path of an import() is one folder longer. main.js calls each function in the very place where its lines were, once, as it
// starts, and hands over by name what they lean on. What main.js changes later, or has not made yet, stands behind "main", which reads and sets the variable itself.
// Gate: tools/ship/mainParts-selfcheck.mjs. To read main.js as the one text it was: mainText() in tools/ship/mainText.mjs.

export function agents({ assetLoader, camera, ComfyUIClient, ecsWorld, entityMeshRenderer, main, materialSets, ollama, OllamaDiffuserClient, ollamaLevelGen, parallaxPreview, persistence, Position, Render, rosterHud, rosterRunner, router, spectatorCast, Tag, waterRenderer }) {
window.ollamaLevel = {
    generate: (desc, opts) => ollamaLevelGen.generate(desc, opts),
    preview:  (desc) => ollamaLevelGen.preview(desc),
    clear:    () => ollamaLevelGen.clear(),
    last:     () => ollamaLevelGen._lastLevel,
};
console.log("[OLLAMA-LEVEL] type 'ollamaLevel.generate(\"a small dungeon\")' to build a WAD from natural language");

// Round 215/216/217 blocks moved to after kpop construction — see further
// down in this file (search "Round 215 — FPS shooter mode"). The blocks
// reference `kpop` which is declared later, and `const` hoisting puts
// names into a temporal dead zone, so referencing them before the
// `const kpop = ...` line throws ReferenceError at load. v218 fix.


// Round 159 — singleton diffuser client. Lives next to ollama so the
// OllamaPanel can probe both services + show their models side by side
// in one picker. Demos (texture_studio, skybox_gen) reach this via
// window._diffuser so the user's per-task model pick is respected.
const diffuser = new OllamaDiffuserClient();
window._diffuser = diffuser;

// Round 170 — ComfyUI client, third AI service. ComfyUI hosts Trellis 2
// (Microsoft's image-to-3D model), so the typical pipeline is:
//   diffuser → texture image → ComfyUI/Trellis → GLB mesh
// Talks to ComfyUI through the bridge's /comfyui/* proxy to dodge CORS.
// Tries one probe at boot; if the user starts ComfyUI later they can
// click refresh in the AI MODELS panel.
const comfyui = new ComfyUIClient();
window._comfyui = comfyui;
comfyui.probe().then(reachable => {
    if (reachable) {
        const v = comfyui.getSystemStats()?.system?.comfyui_version;
        console.log(`[main] ComfyUI online${v ? ` (v${v})` : ""} — image-to-3D available via Trellis if installed`);
    }
    // No warning on first failure — ComfyUI is optional infra.
});

// v513 — AI MODEL REGISTRY. Lists detected models/services + per-model enable
// flags (default ON, persisted). The acquisition pipeline checks isEnabled(key)
// before running a step, so unchecking e.g. "trellis" makes the pipeline skip
// it without even trying — handy for slow models you'd rather not run.
//
// v632 — added per-generation source preference (auto / trellis2 / kaggle) so
// you can pick local-ComfyUI vs cloud-Kaggle for the image→3D step. Persisted
// to localStorage; downstream pipeline rungs that honor it will read it via
// window.aiModels.preferredSource. detect() now actually probes ComfyUI's
// /object_info (through the bridge's /comfyui/ proxy to dodge CORS) to verify
// the Trellis2 / HiTem3D node CLASSES are loaded — not just "ComfyUI is up".
window.aiModels = {
    _key: "voxelengine.aiModelDisabled",
    _srcKey: "voxelengine.aiPreferredSource",
    _disabled: new Set(),
    _load() {
        try { this._disabled = new Set(JSON.parse(localStorage.getItem(this._key) || "[]")); } catch { this._disabled = new Set(); }
        try { this._preferred = localStorage.getItem(this._srcKey) || "auto"; } catch { this._preferred = "auto"; }
    },
    _save() { try { localStorage.setItem(this._key, JSON.stringify([...this._disabled])); } catch {} },
    isEnabled(key) { return !this._disabled.has(String(key).toLowerCase()); },      // default ON
    setEnabled(key, on) { key = String(key).toLowerCase(); if (on) this._disabled.delete(key); else this._disabled.add(key); this._save(); },
    // v632 — source preference. Values: "auto" (default) | "trellis2" | "kaggle".
    // The AssetAcquisitionService pipeline currently only has local Trellis +
    // HiTem3D rungs (no Kaggle/Hunyuan3D rung yet — that's a manual submit via
    // the Kaggle panel). Code that wants to honor the preference reads:
    //   window.aiModels.preferredSource    -> the string
    //   window.aiModels.setPreferredSource("trellis2")
    // The pipeline rung wire-through lands in a follow-up; this setting is the
    // foundation + a clear API.
    get preferredSource() { return this._preferred || "auto"; },
    setPreferredSource(v) {
        const allowed = new Set(["auto", "trellis2", "kaggle"]);
        const next = allowed.has(String(v)) ? String(v) : "auto";
        this._preferred = next;
        try { localStorage.setItem(this._srcKey, next); } catch {}
        console.log(`[aiModels] preferred 3D source = ${next}`);
        return next;
    },
    // Heavy pipeline steps the acquisition gate respects. `key` matches the step
    // name in AssetAcquisitionService so unchecking here skips that step.
    _steps: [
        { key: "trellis",  label: "Trellis 2 (local, ComfyUI fork)", group: "3D mesh (ComfyUI)", gated: true,
          hint: "visualbruno/ComfyUI-Trellis2. Install via Install Panel → 🌀 Trellis2 group (wheels → DINOv3 → FP8 weights → patches). Local image→3D, runs on your GPU." },
        { key: "hitem3d",  label: "HiTem3D — image→3D mesh",   group: "3D mesh (ComfyUI)", gated: true },
        // v641 — Kaggle (cloud) added as a 3D-mesh rung. When local trellis +
        // hitem3d are disabled OR fail (cooldown), the AAS submits a Hunyuan3D
        // job to Kaggle and resolves the mesh later when the bridge's
        // background poller catches the completion. ~15-45 min wall clock.
        { key: "kaggle",   label: "Kaggle Hunyuan3D — cloud GPU", group: "3D mesh (cloud)", gated: true,
          hint: "Submits a Hunyuan3D Kaggle job when local 3D is unavailable. Asset returns LATER (15-45 min) — the bridge auto-polls and swaps the mesh in when ready. Needs kaggle.json (legacy key) + classic CLI." },
    ],
    async detect() {
        const out = this._steps.map(s => ({ ...s, present: null }));
        let comfyOk = false;
        try { comfyOk = !!(await comfyui?.probe?.()); } catch {}
        // v632 — actually probe ComfyUI's node registry through the bridge proxy
        // (the browser can't hit ComfyUI directly: anti-DNS-rebind CORS block).
        // /object_info returns every loaded node class keyed by class name.
        let nodeKeys = [];
        if (comfyOk) {
            try {
                const r = await fetch("/comfyui/object_info");
                if (r.ok) { const j = await r.json(); nodeKeys = Object.keys(j || {}); }
            } catch {}
        }
        const lower = nodeKeys.map(k => k.toLowerCase());
        for (const e of out) {
            if (!e.group.startsWith("3D")) continue;
            if (e.key === "kaggle") continue;     // handled below — not a ComfyUI node
            if (!comfyOk) { e.present = false; continue; }
            if (nodeKeys.length === 0) { e.present = !!comfyOk; continue; }  // proxy fail → optimistic
            if (e.key === "trellis")      e.present = lower.some(k => k.includes("trellis"));
            else if (e.key === "hitem3d") e.present = lower.some(k => k.includes("hitem3d") || k.includes("hi_tem3d") || k.includes("hitem_3d"));
            else e.present = !!comfyOk;
        }
        // v641/v643 — Kaggle "present" check: the v641 authOk-only logic was
        // too strict — if the CLI smoke-test (`kaggle datasets list`) flakes
        // due to a version mismatch on PATH vs the embedded python, authOk
        // turns false even though jobs still submit fine via the legacy
        // KAGGLE_USERNAME/KAGGLE_KEY env vars. So: present = configured OR
        // authOk. If neither is true, we genuinely have no Kaggle.
        try {
            const kr = await fetch("/kaggle/status", { cache: "no-store" });
            if (kr.ok) {
                const ks = await kr.json();
                for (const e of out) if (e.key === "kaggle") {
                    e.present = !!(ks?.configured || ks?.authOk);
                    // Stash extra info so the panel can say "(authed)" vs "(creds set, CLI off)"
                    e.detail = ks?.authOk ? "authed" : (ks?.configured ? "creds set" : "no creds");
                }
            }
        } catch {}
        try {
            const ms = await ollama?.listModels?.();
            if (Array.isArray(ms)) for (const m of ms) out.push({ key: "llm:" + m.name, label: m.name, group: "LLM (Ollama)", present: true });
        } catch {}
        try {
            const ds = await diffuser?.listModels?.();
            if (Array.isArray(ds)) for (const m of ds) { const nm = (typeof m === "string" ? m : m.name) || "model"; out.push({ key: "diff:" + nm, label: nm, group: "Texture (diffuser)", present: true }); }
        } catch {}
        return out;
    },
};
window.aiModels._load();
console.log("[aiModels] ready — SETTINGS → AI / Background → detected models, or window.aiModels.detect()");
console.log(`[aiModels] preferred 3D source = ${window.aiModels.preferredSource} (set with aiModels.setPreferredSource('auto'|'trellis2'|'kaggle'))`);

// Round 174 — material set registry. Keyed by entity-kind names
// ("kaiju_water", "civ_tower"). The bench texture step + Trellis step
// can attach material sets here; the upcoming live parallax preview
// and renderer changes (Round 175) read from this.
window.materialSets = materialSets;
const _matSetCount = materialSets.list().length;
if (_matSetCount > 0) {
    console.log(`[main] materialSets restored ${_matSetCount} from localStorage: ${materialSets.list().map(e => e.kind).join(", ")}`);
}

// Round 175 — live parallax preview. Floating panel that subscribes to
// materialSets and renders a rotating quad with parallax occlusion
// mapping using whatever set is currently selected. Toggle from console
// or from the bench's "open preview" button. Auto-opens itself when
// the user clicks "Send to engine" in the bench so they see the
// material live without an extra step.
window.parallaxPreview = parallaxPreview;

// Round 179 — expose the roster runner singleton + boot the floating
// HUD. The HUD auto-shows/hides based on the runner's state and the
// presence of the full roster demo overlay. Both pieces communicate
// solely through the runner's listener API.
window.rosterRunner = rosterRunner;
rosterHud.init();

// Round 166 — auto-start the diffuser at boot if it's installed and
// not already running. The user explicitly asked for "assume we want
// it on if we have it installed". Decision logic:
//   1. Ask the bridge GET /diffuser/config (returns installed model
//      list + running state).
//   2. If already running → no-op.
//   3. If models[] is empty → no-op (nothing to launch).
//   4. Otherwise pick the user's last-used model (voxelengine.diffuserModel)
//      if present in the installed list, else pick the first installed.
//   5. POST /diffuser/launch with that model. Bridge spawns the server.
//      The ollamaPanel will pick up readiness via its existing polling
//      next time the user opens it.
// Disabled via localStorage voxelengine.diffuserAutoStart === "0".
(async () => {
    try {
        const pref = localStorage.getItem("voxelengine.diffuserAutoStart");
        if (pref === "0") return;   // user opted out
        const r = await fetch("/diffuser/config");
        if (!r.ok) return;
        const j = await r.json();
        if (!j.ok || j.running) return;
        if (!Array.isArray(j.models) || j.models.length === 0) return;
        const lastUsed = localStorage.getItem("voxelengine.diffuserModel");
        const model = (lastUsed && j.models.includes(lastUsed))
            ? lastUsed
            : j.models[0];
        const launchRes = await fetch("/diffuser/launch", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model }),
        });
        const jj = await launchRes.json();
        if (jj.ok) {
            console.log(`[main] diffuser auto-started: ${model} (pid ${jj.pid}). Disable via voxelengine.diffuserAutoStart=0.`);
        } else {
            console.warn(`[main] diffuser auto-start failed: ${jj.error || "unknown"}`);
        }
    } catch (e) {
        // Bridge unreachable — fine, the diffuser stays manual.
    }
})();

// Round 181 — one-time auto-start: if ComfyUI is installed (a recognized
// portable layout in C:\VoxelBAK or similar) but not currently running,
// spawn it transparently at engine boot. Same pattern as the diffuser
// auto-start above. Steps:
//   1. GET /comfyui/state → { running, installed, installPath }
//   2. If running → no-op.
//   3. If not installed → no-op (user is fine without it; the Trellis
//      step in the bench will show a clear "install Trellis2" error).
//   4. POST /comfyui/launch (uses the path the bridge already found).
// Disabled via localStorage voxelengine.comfyuiAutoStart === "0".
// Override the install path via voxelengine.comfyuiInstallPath.
(async () => {
    try {
        const pref = localStorage.getItem("voxelengine.comfyuiAutoStart");
        if (pref === "0") return;   // user opted out
        const r = await fetch("/comfyui/state");
        if (!r.ok) return;
        const j = await r.json();
        if (j.running) return;
        if (!j.installed) return;   // nothing to launch; quietly skip
        const override = localStorage.getItem("voxelengine.comfyuiInstallPath") || null;
        const launchRes = await fetch("/comfyui/launch", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(override ? { installPath: override } : {}),
        });
        const jj = await launchRes.json();
        if (jj.ok) {
            console.log(`[main] comfyui auto-started: ${jj.installPath} via ${jj.launcherKind === "gpu" ? "GPU" : "CPU"} launcher (pid ${jj.pid}). Disable via voxelengine.comfyuiAutoStart=0.`);
        } else {
            console.warn(`[main] comfyui auto-start failed: ${jj.error || "unknown"}`);
        }
    } catch (e) {
        // Bridge unreachable — fine, ComfyUI stays manual.
    }
})();

// Round 186 — cold-start parallel pre-prime. Fires tiny warmup requests
// at boot so the first OBJ/narrative/diffuser call from the bench
// doesn't pay 30-60s of model-load latency. Runs in parallel after a
// short delay (let auto-started services come up first). Default warms
// only Ollama models; Diffuser warmup is opt-in via localStorage since
// it uses GPU and contends with Ollama loads.
// Toggles:
//   voxelengine.coldStartPrime    = "0"  → disable entirely
//   voxelengine.coldStartOllama   = "0"  → skip Ollama only
//   voxelengine.coldStartDiffuser = "1"  → opt in to Diffuser
//   voxelengine.coldStartModels   = "modelA,modelB"  → override list
(async () => {
    try {
        if (localStorage.getItem("voxelengine.coldStartPrime") === "0") return;
        // 3s delay so the diffuser/comfyui auto-start spawns above have
        // a chance to begin (Ollama is usually already up; diffuser is
        // what most needs the head start). The primer itself doesn't
        // care if a service isn't ready — it just gets HTTP errors and
        // logs them. The delay just makes the log line cleaner when
        // services are still booting.
        await new Promise(r => setTimeout(r, 3000));
        const mod = await import("../ai/ColdStartPrimer.js");
        const result = await mod.primeAll();
        mod.logPrimeResults(result);
    } catch (e) {
        console.warn("[coldstart] primer failed to load:", e?.message || e);
    }
})();

// Round 189 — Live pipeline demo trigger. Mounts a small "🌊 Demo" button
// bottom-right (near the Cast button). Clicking it spawns the HUD overlay
// (semi-transparent, draggable, minimizable) and runs N=5 parallel asset
// generations through narrative → OBJ → texture → Trellis, INSTALLING
// each result into the live engine as it completes so kaiju/civs visibly
// morph from procedural to AI-generated geometry while you watch.
// Console alternative: window.livePipeline.start({ count: 5, skipTrellis: true })
(async () => {
    try {
        const { createLivePipelineHUD } = await import("../ui/livePipelineHUD.js");
        const { LivePipelineDemo }      = await import("../ai/LivePipelineDemo.js");
        const hud  = createLivePipelineHUD({ title: "🌊 LIVE PIPELINE" });
        document.body.appendChild(hud.element);
        const demo = new LivePipelineDemo({ hud });
        window.livePipeline = {
            start: (opts) => demo.start(opts || {}),
            stop:  ()     => demo.stop(),
            hud,
            demo,
        };

        // Trigger button — sits next to (above) the Cast button. Same
        // visual language so they read as a related cluster of overlays.
        if (localStorage.getItem("voxelengine.livePipelineButton") !== "0") {
            const btn = document.createElement("button");
            btn.id = "live_pipeline_trigger";
            btn.textContent = "🌊 Demo";
            btn.title = "Run parallel AI pipeline demo — generates 5 kaiju/civ assets and installs them in the live engine";
            btn.style.cssText =
                // Round 190 — moved from bottom-right (was sitting inside
                // the parallax preview's panel area at bottom:56/right:16,
                // conflicting with that preview's controls) to top-right.
                // Top-right is otherwise empty, no UI lives there.
                "position:fixed; top:14px; right:16px; z-index:8500; " +
                "padding:6px 12px; background:rgba(10,10,30,0.85); color:#6db9ff; " +
                "border:1px solid #355; border-radius:4px; cursor:pointer; " +
                "font-family:monospace; font-size:12px; user-select:none;";
            btn.addEventListener("click", async () => {
                if (demo.isRunning()) {
                    // Mid-run: clicking again toggles HUD expanded state
                    if (hud.expanded) hud.setExpanded(false);
                    else              hud.setExpanded(true);
                    return;
                }
                btn.disabled = true; btn.style.opacity = "0.5";
                btn.textContent = "🌊 Running…";
                try {
                    // Default: 5 jobs, Trellis included. User can override
                    // via window.livePipeline.start({ skipTrellis: true })
                    // from console for a faster shake-out run.
                    await demo.start({ count: 5 });
                } finally {
                    btn.disabled = false; btn.style.opacity = "1";
                    btn.textContent = "🌊 Demo";
                }
            });
            // v1574 — no longer a floating screen-corner button: hidden here and re-parented
            // into the Kaiju panel (after kaijuPanel is created) as an option there.
            btn.style.display = "none"; window._pipelineDemoBtn = btn;
            document.body.appendChild(btn);
        }

        // v642 — Always-on pipeline observer badge. The 🌊 Demo button is a
        // TRIGGER (starts a 5-job demo run); this badge is an OBSERVER that
        // shows live AAS activity at all times. Resolves the user's "is it
        // starting because I'm looking at it?" — now there's a passive
        // indicator. Click to toggle the full HUD in observer mode (without
        // kicking off a demo).
        if (localStorage.getItem("voxelengine.pipelineBadge") !== "0") {
            // v1579 - the top-center "pipeline idle" pill was retired; this OBSERVER now feeds the
            // STATUS panel's PIPELINE row (window._hud.setPipeline). The row's own click toggles the HUD.
            const SPIN = ["\u280b","\u2819","\u2839","\u2838","\u283c","\u2834","\u2826","\u2827","\u2807","\u280f"];
            let spinIdx = 0;
            function refresh() {
                const setP = (html, color) => { try { window._hud && window._hud.setPipeline && window._hud.setPipeline(html, color); } catch {} };
                let s = null; try { s = window.assetService?.status?.(); } catch {}
                if (!s) { setP("idle", "#8aa"); return; }
                const active = s.active || 0, queued = s.queued || 0, done = s.done || 0, fails = s.threeDFails || 0, kaggleP = s.kagglePending || 0;
                const inflight = (s.inflight || []).slice(0, 2).join(",");
                if (active > 0 || queued > 0) {
                    setP(`${SPIN[spinIdx = (spinIdx + 1) % SPIN.length]} <span style="color:#6db9ff">${active}</span><span style="color:#888">/${queued}q</span>`
                        + (inflight ? ` <span style="color:#9bc">${inflight}</span>` : "")
                        + (kaggleP ? ` <span style="color:#c9b">\u2601${kaggleP}</span>` : "")
                        + ` <span style="color:#888">\u00b7${done}\u2713</span>`, "#6db9ff");
                } else if (kaggleP > 0) {
                    setP(`\u2601 <span style="color:#c9b">${kaggleP} on Kaggle</span> <span style="color:#888">\u00b7${done}\u2713</span>`, "#c9b");
                } else {
                    setP(`<span style="color:${fails > 0 ? "#caa05a" : "#4a6"}">idle</span> <span style="color:#888">\u00b7${done}\u2713${fails > 0 ? ` \u00b7${fails}\u26a0` : ""}</span>`, fails > 0 ? "#caa05a" : "#4a6");
                }
            }
            setInterval(refresh, 1500);
            refresh();
        }
    } catch (e) {
        console.warn("[livepipeline] setup failed:", e?.message || e);
    }
})();

// v642 — LIVE AAS pipeline observer badge. Distinct from the 🌊 Demo button:
// the Demo button TRIGGERS 5 parallel generations (user's confusion: "is the
// pipeline running because I'm looking at it?"). This badge is purely
// OBSERVATIONAL — it polls window.assetService.status() every 1.5s and shows
// what's actually happening regardless of any button click. Click toggles
// the LivePipelineHUD show/hide for a deeper drill-in.
//
// States:
//   ✓ idle           — no active, no queued, no kaggle pending
//   🌀 N/M           — N active, M queued (spinning emoji = real work)
//   ☁ K pending      — K Kaggle jobs awaiting cloud completion
//   combined         — both 🌀 and ☁ when both apply
//
// Positioned at top:48px right:16px so it sits BELOW the 🌊 Demo button —
// reads as a cluster of pipeline-related overlays.
(() => {
    try {
        return;   // v1579 - removed: the top-right "idle" badge is gone; pipeline state now lives in the STATUS panel PIPELINE row
        const badge = document.createElement("button");
        badge.id = "aas_observer_badge";
        badge.title = "Live pipeline observer — shows what the AAS is actually doing.\nClick to open the pipeline HUD.\nlocalStorage.voxelengine.aasObserverBadge='0' to hide.";
        badge.style.cssText =
            "position:fixed; top:48px; right:16px; z-index:8500; " +
            "padding:5px 10px; background:rgba(8,10,22,0.85); color:#9fb6e8; " +
            "border:1px solid #2a3a55; border-radius:4px; cursor:pointer; " +
            "font-family:monospace; font-size:11px; user-select:none; " +
            "min-width:80px; text-align:center;";
        badge.textContent = "✓ idle";
        document.body.appendChild(badge);
        // Click → toggle the LivePipelineHUD visibility (observer mode).
        // The HUD is meant to show jobs from a PipelineManager, but even when
        // empty the strip provides a hook for users to see the structure.
        badge.addEventListener("click", () => {
            try {
                const hud = window.livePipeline?.hud;
                if (!hud) { console.log("[aas-observer] HUD not yet loaded"); return; }
                // Toggle visibility: if hidden, show; if shown, expand/collapse;
                // if expanded, hide.
                if (!hud.element || hud.element.style.opacity === "0" || hud.element.style.opacity === "") {
                    hud.show();
                } else if (!hud.expanded) {
                    hud.setExpanded(true);
                } else {
                    hud.hide();
                }
            } catch (e) { console.warn("[aas-observer] click failed:", e?.message); }
        });
        // Poll loop — every 1500ms read assetService.status() and re-render.
        const POLL_MS = 1500;
        const render = () => {
            try {
                const s = window.assetService?.status?.();
                if (!s) { badge.textContent = "(no svc)"; badge.style.color = "#666"; return; }
                const a = s.active || 0, q = s.queued || 0, k = s.kagglePending || 0;
                const parts = [];
                if (a > 0)  parts.push(`🌀 ${a}${q > 0 ? "/" + q : ""}`);
                else if (q > 0) parts.push(`⏳ ${q}`);
                if (k > 0)  parts.push(`☁ ${k}`);
                if (parts.length === 0) {
                    badge.textContent = "✓ idle";
                    badge.style.color = "#5e7a55";
                    badge.style.borderColor = "#2a3a55";
                } else {
                    badge.textContent = parts.join("  ");
                    badge.style.color = (a > 0) ? "#6db9ff" : "#9fb6e8";
                    badge.style.borderColor = (a > 0) ? "#3a5a8a" : "#2a3a55";
                }
            } catch (e) { /* assetService not ready yet — leave as-is */ }
        };
        setInterval(render, POLL_MS);
        setTimeout(render, 500);   // first paint quickly once the service exists
        console.log("[aas-observer] live pipeline badge mounted — polls every 1.5s. Click for HUD. localStorage.voxelengine.aasObserverBadge='0' to hide.");
    } catch (e) {
        console.warn("[aas-observer] setup failed:", e?.message || e);
    }
})();

// Round 182 — spectatorCast toggle button. Mounts a small "📡 Cast" button
// (v703: now in the left miniIconStack rail, was bottom-center pill).
// Clicking it starts/stops the canvas → JPEG → WS broadcast.
// Remote browsers connect to /spectator.html to see the stream; VBA/Excel
// poll GET /spectator/latest.jpg every ~200ms via an Image control.
// Skipped if voxelengine.spectatorCastButton === "0" (in case the user
// wants to drive it purely from the console: spectatorCast.start()).
// Round 184 — added auto-resume: if the prior session was casting when
// the page was closed, kick cast back on at boot. Mirror of the
// diffuser/comfyui auto-start pattern.
(async () => {
    try {
        if (localStorage.getItem("voxelengine.spectatorCastButton") === "0") return;
        const { mountMiniIcon } = await import("../ui/miniIconStack.js");
        let btn = null;
        const startCast = () => {
            const fps     = parseInt(localStorage.getItem("voxelengine.spectatorFps")     || "5",   10);
            const quality = parseFloat(localStorage.getItem("voxelengine.spectatorQuality") || "0.6");
            spectatorCast.start({ fps, quality });
            setTimeout(() => btn?.refreshActive && btn.refreshActive(), 0);
        };
        btn = mountMiniIcon({
            id: "spectator_cast_toggle",
            icon: "📡",
            label: "Cast",
            color: "green",
            title: "Toggle viewport casting — JPEG snapshots over WS.\nRemote viewers: /spectator.html\nExcel/VBA: GET /spectator/latest.jpg",
            onClick: () => {
                if (spectatorCast.isRunning()) spectatorCast.stop();
                else startCast();
            },
            getActive: () => spectatorCast.isRunning(),
        });
        // v703 — note: the miniIconStack helper handles button styling
        // via its getActive callback (spectatorCast.isRunning()), so no
        // manual refresh() call is needed here. Active state propagates
        // automatically on each click; setTimeout above keeps it in sync
        // for the auto-resume path.

        // Round 184 — auto-resume if the prior session was casting.
        // spectatorCast writes "1" to LS_AUTO_RESUME on start, "0" on
        // explicit stop. A bridge-disconnect-induced stop leaves it
        // at "1", so reconnect → reload picks up casting again.
        if (localStorage.getItem("voxelengine.spectatorAutoResume") === "1") {
            // Give the engine a beat to mount the canvas + the WS bridge
            // to come up. 800ms is comfortable; spectatorCast itself
            // also tolerates the bridge not being there yet (returns
            // false). If the start fails we'll just sit not-casting.
            setTimeout(() => {
                if (!spectatorCast.isRunning()) {
                    console.log("[main] spectator cast auto-resumed (prior session was active). Disable via voxelengine.spectatorAutoResume=0.");
                    startCast();
                }
            }, 800);
        }
    } catch (e) {
        // DOM not ready or other issue — non-critical
    }
})();

// Round 59 - one-time auto-pick: if the user hasn't manually chosen a
// model yet (no localStorage entry, so OllamaClient is using its
// DEFAULT_MODEL fallback), probe what's installed and switch to the
// best available match. The panel still lets the user override at any
// time. Fire-and-forget; if Ollama is down, we keep the default name
// and the narrative falls back to templates as usual.
(async () => {
    try {
        const userPicked = localStorage.getItem("voxelengine.ollamaModel");
        if (userPicked) return;     // respect the user's prior choice
        const best = await ollama.pickBestModel();
        if (best && best !== ollama.model) {
            ollama.setModel(best);
            console.log(`[main] auto-selected Ollama model: ${best}`);
        }
    } catch {}
})();

// Round 45 — wire Ollama into asset loader for auto-OBJ generation
// when an asset is missing. Loader fires fire-and-forget; default
// mesh shows immediately, real OBJ swaps in once Ollama responds.
assetLoader.ollama = ollama;

// Round 59 - mount the Ollama panel (right-edge minitab) so users can
// see installed models + switch without touching the console.
// Round 66 - also start the auto-re-probe loop so the engine recovers
// gracefully when the user starts Ollama or pulls a model mid-session.
import("../ui/ollamaPanel.js").then(m => {
    try { window._ollamaPanel = new m.OllamaPanel({ ollama, diffuser, embedded: true }); }
    catch (e) { console.warn("[main] OllamaPanel mount failed:", e.message); }
});
try { ollama.startAutoReprobe?.(30000); } catch {}

// Now that waterRenderer + tvWall + screenAgents are all built, give
// the CommandRouter the env it needs to dispatch the v2 sim:* / wave:*
// / tv:* command families. Pre-registered here so any command that
// arrives via WS the moment the relay connects is handled correctly.
router.register({
    waterRenderer, tvWall: main.tvWall, tvOverlay: main.tvOverlay, ollama, persistence, camera,
    ecs: ecsWorld,
    ecsTypes: { Position, Render, Tag },
    // Round 62 — exposed so entity:spawnMesh can eagerly create the
    // SkeletalAnimator at spawn time (instead of waiting for the first
    // draw frame), and entity:despawn can drop it cleanly.
    entityMeshRenderer,
});
}
