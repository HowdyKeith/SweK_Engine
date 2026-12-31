// WebGLEngine/main/peers.mjs -- 2026-12-30 -- OUT OF main.js: the bridge's events and the tab of the avatar.
//
// Moved as it stood, word for word, its comments with it; only the path of an import() is one folder longer. main.js calls each function in the very place where its lines were, once, as it
// starts, and hands over by name what they lean on. What main.js changes later, or has not made yet, stands behind "main", which reads and sets the variable itself.
// Gate: tools/ship/mainParts-selfcheck.mjs. To read main.js as the one text it was: mainText() in tools/ship/mainText.mjs.

export function peers1({ bridge, canvas, ENGINE_VERSION, probeGpuString, router }) {
// v735 — expose globally so UI panels (Shield debug panel etc) can
// subscribe to typed messages via bridge.on("shield:logcat:line", fn).
try { window._wsBridge = bridge; } catch {}

// v742 — engine console capture. When the bridge broadcasts
// {type:"debug:capture:state", on:true} we wrap console.log/info/warn/
// error to ALSO push each call to the bridge as a debug:push msg. The
// browser debug viewer (/debug.html) renders them alongside Shield
// logcat + phone TV Remote status. Idempotent: subscribing while
// already captured is a no-op; on:false restores the original methods.
(function setupConsoleCapture() {
    const ORIG = { log: console.log.bind(console), info: console.info.bind(console),
                   warn: console.warn.bind(console), error: console.error.bind(console) };
    let capturing = false;
    function fmt(args) {
        try {
            return args.map(a => {
                if (typeof a === "string") return a;
                if (a instanceof Error)    return a.message + (a.stack ? "\n" + a.stack.split("\n").slice(0, 4).join("\n") : "");
                try { return JSON.stringify(a); } catch { return String(a); }
            }).join(" ");
        } catch { return "(unserializable)"; }
    }
    function push(level, args) {
        try {
            // v969 — benign "optional service isn't running" noise should NOT
            // raise alarm in the debug views / avatar. Downgrade known patterns
            // from error/warn to info so they're still visible but not flagged.
            if ((level === "error" || level === "warn") && window._benignError && window._benignError(fmt(args))) level = "info";
            if (bridge?.ws?.readyState === 1) {
                bridge.ws.send(JSON.stringify({
                    type: "debug:push", src: "engine", level, line: fmt(args).slice(0, 2000),
                }));
            }
        } catch {}
    }
    function setOn(on) {
        if (on === capturing) return;
        if (on) {
            console.log   = (...a) => { ORIG.log(...a);   push("log",   a); };
            console.info  = (...a) => { ORIG.info(...a);  push("info",  a); };
            console.warn  = (...a) => { ORIG.warn(...a);  push("warn",  a); };
            console.error = (...a) => { ORIG.error(...a); push("error", a); };
            capturing = true;
            ORIG.info("[debug-capture] engine console mirroring ON");
        } else {
            console.log   = ORIG.log;
            console.info  = ORIG.info;
            console.warn  = ORIG.warn;
            console.error = ORIG.error;
            capturing = false;
            ORIG.info("[debug-capture] engine console mirroring OFF");
        }
    }
    // Listen for the state broadcast via the WSBridge typed-message API.
    bridge.on("debug:capture:state", (m) => setOn(!!m.on));
    // Expose a manual handle for console-driven testing
    try { window._debugCapture = { on: () => setOn(true), off: () => setOn(false), state: () => capturing }; } catch {}
})();

// v746 — engine startup banner. Fires once when the bridge WS first
// connects, regardless of debug-capture state, so the unified debug
// viewer always shows a clear "engine X.X.X connected" line when the
// browser tab loads. Re-fires on reconnect after a break (e.g. bridge
// restart) so the user can see clean session boundaries.
(function setupStartupBanner() {
    let hasSentSinceConnect = false;
    function pushBanner() {
        try {
            if (bridge?.ws?.readyState !== 1) return;
            const ua = (navigator.userAgent || "").slice(0, 80);
            const renderer = probeGpuString();   // v2777 - cached + releases its throwaway context (was leaking one per WS reconnect)
            const banner = `[engine ${ENGINE_VERSION}] booted · ${ua.split(") ")[0].split("(").pop() || "browser"} · GPU: ${renderer}`;
            bridge.ws.send(JSON.stringify({ type: "debug:push", src: "engine", level: "info", line: banner }));
            // Also push a multi-line "ready" stamp so the viewer can spot
            // engine restart boundaries even mid-session.
            const url = location.pathname + (location.hash || "");
            bridge.ws.send(JSON.stringify({ type: "debug:push", src: "engine", level: "info", line: `[engine ${ENGINE_VERSION}] page=${url} ts=${new Date().toLocaleString()}` }));
        } catch {}
    }
    // The WSBridge sets bridge.connected and calls console.log on open.
    // We poll briefly until connected, then push the banner.
    let attempts = 0;
    const tick = () => {
        attempts++;
        if (bridge?.connected && bridge.ws?.readyState === 1) {
            if (!hasSentSinceConnect) {
                pushBanner();
                hasSentSinceConnect = true;
            }
        } else {
            hasSentSinceConnect = false;   // reset so we re-banner after a reconnect
        }
        if (attempts < 600) setTimeout(tick, 1000);   // poll up to 10 minutes then stop
    };
    setTimeout(tick, 250);
})();

router.on("voxel:set", (data) => {
    bridge.emit("voxel:set", data);
});

// v448 — Gemini Vision commentary ticker. The Node bridge sends
// { type:"ai:commentary", text } whenever Gemini "watches" a spectator
// frame and calls the action. We surface it as a lower-third caster
// banner and route it to the face avatar's speech if present.
(() => {
    let bannerEl = null, hideTimer = null;
    function ensureBanner() {
        if (bannerEl) return bannerEl;
        bannerEl = document.createElement("div");
        bannerEl.id = "ai-commentary-banner";
        Object.assign(bannerEl.style, {
            position: "fixed", left: "50%", bottom: "64px", transform: "translateX(-50%) translateY(8px)",
            maxWidth: "min(80vw, 720px)", padding: "8px 16px", zIndex: "9000",
            background: "linear-gradient(90deg, rgba(20,30,60,0.92), rgba(40,20,60,0.92))",
            border: "1px solid rgba(120,180,255,0.5)", borderRadius: "8px",
            color: "#eaf2ff", font: "600 14px system-ui, sans-serif", letterSpacing: "0.3px",
            textShadow: "0 1px 3px rgba(0,0,0,0.8)", boxShadow: "0 4px 18px rgba(0,0,0,0.5)",
            opacity: "0", transition: "opacity 0.25s, transform 0.25s", pointerEvents: "none",
            textAlign: "center",
        });
        const tag = document.createElement("span");
        tag.textContent = "🎙 ";
        bannerEl.appendChild(tag);
        bannerEl._text = document.createElement("span");
        bannerEl.appendChild(bannerEl._text);
        document.body.appendChild(bannerEl);
        return bannerEl;
    }
    bridge.on("ai:commentary", (cmd) => {
        const text = (cmd && cmd.text) ? String(cmd.text) : "";
        if (!text) return;
        const b = ensureBanner();
        b._text.textContent = text;
        b.style.opacity = "1"; b.style.transform = "translateX(-50%) translateY(0)";
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => {
            b.style.opacity = "0"; b.style.transform = "translateX(-50%) translateY(8px)";
        }, 6500);
        // Route to the face avatar's speech if it exposes one.
        try { window._faceAvatar?.speak?.(text); } catch {}
        try { window._robotFace?.say?.(text); } catch {}
    });
    // v967 — UI-TARS vision GUI-agent (runs on its own device; bridge proxies).
    //   uiTars.status()                      — is the device reachable? which models?
    //   uiTars.config({mode,endpoint,model}) — mode "vllm"(:8000/v1) | "ollama"(:11434)
    //   uiTars.snap()                        — engine canvas → png data-url (best-effort)
    //   uiTars.act(instruction, b64?)        — ask what action it'd take (b64 optional)
    //   uiTars.ask(instruction)              — snap() then act()
    window.uiTars = {
        status: () => fetch("/uitars/status").then(r => r.json()),
        config: (cfg = {}) => fetch("/uitars/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cfg) }).then(r => r.json()),
        act: (instruction, screenshot) => fetch("/uitars/act", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ instruction, screenshot: screenshot || window.uiTars.snap() }) }).then(r => r.json()),
        snap: () => { try { return canvas.toDataURL("image/png"); } catch (e) { console.warn("[uiTars] snap failed (WebGL canvas may need preserveDrawingBuffer):", e.message); return ""; } },
        ask: (instruction) => window.uiTars.act(instruction, window.uiTars.snap()),
        // v974 — try it on THIS PC first (local Ollama) before a dedicated box.
        detectLocal: () => fetch("/uitars/detect-local").then(r => r.json()),
        useLocal: (model) => fetch("/uitars/use-local", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model }) }).then(r => r.json()),
        test: () => { try { return window.open("/uitars.html", "_blank", "width=820,height=900"); } catch { return null; } },
        execute: (action) => fetch("/uitars/execute", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) }).then(r => r.json()),
        armExecution: (on = true) => fetch("/uitars/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ executeEnabled: !!on }) }).then(r => r.json()),
    };
    console.log("[uiTars] ready — TRY LOCAL FIRST: uiTars.detectLocal() → (pull the model) → uiTars.useLocal() → uiTars.test() opens the screen-capture tester. Or uiTars.config({endpoint:'http://<device>:8000/v1'}) for a dedicated box.");
    // v978 — where your downloaded assets live (keep them OUTSIDE the engine folder).
    // v1176 — phone-friendly server folder/file picker. Browses the PC filesystem
    // via /fs/* so a path can be selected by tapping instead of typing C:\... .
    // v1185 — service-status registry. Optional services (KPop listener, asset
    // server, OllamaDiffuser, HA, …) report health here instead of spamming the
    // console; the Diagnostics "Service status" card surfaces it, and pollers use
    // it to circuit-break (stop hammering a known-down service, which is what the
    // browser logs as failed-resource noise).
    window.serviceStatus = (function () {
        // v1191 — persist last-known across reloads so the card shows state
        // immediately on load (with age), then live-updates as probes report.
        const LS = "voxelengine.serviceStatus";
        let _m = {}; const _subs = [];
        try { const s = JSON.parse(localStorage.getItem(LS) || "{}"); if (s && typeof s === "object") _m = s; } catch (e) {}
        const _persist = () => { try { localStorage.setItem(LS, JSON.stringify(_m)); } catch (e) {} };
        return {
            set(key, st) { const prev = _m[key] || {}; _m[key] = Object.assign({ label: key }, prev, st, { ts: Date.now() }); _persist(); _subs.forEach(f => { try { f(key, _m[key]); } catch (e) {} }); return _m[key]; },
            get(key) { return _m[key] || null; },
            all() { return Object.assign({}, _m); },
            onChange(f) { if (typeof f === "function") _subs.push(f); },
        };
    })();
    window.pickServerPath = function (opts) {
        opts = opts || {}; const mode = opts.mode || "folder";
        return new Promise((resolve) => {
            const ov = document.createElement("div"); ov.style.cssText = "position:fixed;inset:0;z-index:100002;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px;";
            const box = document.createElement("div"); box.style.cssText = "background:#11161e;border:1px solid #2a3340;border-radius:12px;width:min(560px,96vw);max-height:86vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 14px 50px rgba(0,0,0,.6);";
            const head = document.createElement("div"); head.style.cssText = "padding:12px 14px;border-bottom:1px solid #1c2531;color:#e8eef8;font-weight:bold;font-size:14px;"; head.textContent = opts.title || (mode === "file" ? "Select a file" : "Select a folder");
            const cur = document.createElement("div"); cur.style.cssText = "padding:8px 14px;font:11px ui-monospace,monospace;color:#9fb0c8;background:#0c0f14;word-break:break-all;border-bottom:1px solid #1c2531;";
            const listEl = document.createElement("div"); listEl.style.cssText = "flex:1;overflow:auto;padding:6px;display:flex;flex-direction:column;gap:3px;min-height:200px;";
            const foot = document.createElement("div"); foot.style.cssText = "padding:10px 14px;border-top:1px solid #1c2531;display:flex;gap:8px;justify-content:flex-end;";
            const mkB = (t, bg, bd) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = "padding:8px 14px;background:" + bg + ";color:#cfe;border:1px solid " + bd + ";border-radius:8px;cursor:pointer;font-size:12px;"; return b; };
            const cancel = mkB("Cancel", "#2a2f38", "#3a4150"), choose = mkB(mode === "file" ? "Select file" : "Select this folder", "#2a4d3a", "#4a7d5a");
            foot.append(cancel, choose); box.append(head, cur, listEl, foot); ov.appendChild(box); document.body.appendChild(ov);
            let here = opts.start || "";
            // v1576 - the FS picker is gated to local/authed requests; turn the raw "auth required"
            // (seen when browsing a remote rig from e.g. the Mac) into an actionable message.
            const _fe = (e) => /auth/i.test(String(e || "")) ? "browsing the server needs local access or login (Settings \u2192 Security) \u2014 or just type the path" : (e || "unreadable");
            const close = (v) => { try { document.body.removeChild(ov); } catch {} resolve(v); };
            cancel.onclick = () => close(null); choose.onclick = () => close(here || null); ov.onclick = (e) => { if (e.target === ov) close(null); };
            const row = (label, icon, onClick, dim) => { const r = document.createElement("div"); r.style.cssText = "display:flex;align-items:center;gap:9px;padding:10px;border-radius:8px;cursor:pointer;color:" + (dim ? "#7a8696" : "#dde6f2") + ";font-size:13px;"; r.onmouseenter = () => r.style.background = "#1a212c"; r.onmouseleave = () => r.style.background = ""; const ic = document.createElement("span"); ic.textContent = icon; ic.style.fontSize = "15px"; const tx = document.createElement("span"); tx.textContent = label; tx.style.wordBreak = "break-all"; r.append(ic, tx); r.onclick = onClick; return r; };
            async function showRoots() { here = ""; cur.textContent = "Drives / start"; listEl.innerHTML = ""; choose.style.display = "none";
                const j = await fetch("/fs/roots").then(r => r.json()).catch(() => null);
                if (!j || !j.ok) { listEl.appendChild(row("Can't browse \u2014 " + _fe(j && j.error), "\u26A0", () => {}, true)); return; }
                if (j.home) listEl.appendChild(row("Home  " + j.home, "\uD83C\uDFE0", () => browse(j.home)));
                if (j.engine) listEl.appendChild(row("Engine folder", "\u2699", () => browse(j.engine)));
                (j.roots || []).forEach(d => listEl.appendChild(row(d, "\uD83D\uDCBD", () => browse(d)))); }
            async function browse(dir) { choose.style.display = ""; const j = await fetch("/fs/list?path=" + encodeURIComponent(dir)).then(r => r.json()).catch(() => null);
                if (!j || !j.ok) { cur.textContent = dir + "  \u2014 " + _fe(j && j.error); return; }
                here = j.path; cur.textContent = j.path; listEl.innerHTML = "";
                listEl.appendChild(row(".. up", "\u2B06", () => { if (j.parent) browse(j.parent); else showRoots(); }));
                (j.folders || []).forEach(f => listEl.appendChild(row(f.name, "\uD83D\uDCC1", () => browse(f.path))));
                if (mode === "file") { const exts = (opts.ext || []).map(e => "." + String(e).replace(/^\.+/, "").toLowerCase()); (j.files || []).forEach(f => { const ok = !exts.length || exts.some(x => f.name.toLowerCase().endsWith(x)); listEl.appendChild(row(f.name, "\uD83D\uDCC4", ok ? () => close(f.path) : () => {}, !ok)); }); } else (j.files || []).slice(0, 60).forEach(f => listEl.appendChild(row(f.name, "\uD83D\uDCC4", () => {}, true)));
                if (j.truncated) listEl.appendChild(row("(list truncated)", "\u2026", () => {}, true)); }
            if (here) browse(here); else showRoots();
        });
    };
    window.assetsDir = {
        get: () => fetch("/config/assets-dir").then(r => r.json()),
        set: (dir) => fetch("/config/assets-dir", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dir: dir || "" }) }).then(r => r.json()),
        clear: () => fetch("/config/assets-dir", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dir: "" }) }).then(r => r.json()),
    };
    console.log("[assets] assetsDir.set('D:\\\\MyVoxelAssets') points the engine at an external assets folder (served as /GPU_Assets/*, in-tree is the fallback). assetsDir.get() shows the current setting. Or set the VOXEL_ASSETS_DIR env var before launching the bridge.");
    // v974 — assisted Facebook composer (human posts) + optional Graph page-post.
    window.facebook = {
        open: () => { try { return window.open("/composer.html", "_blank", "width=680,height=820"); } catch { return null; } },
        compose: (text, link) => fetch("/facebook/compose", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, link }) }).then(r => r.json()),
        config: (cfg = {}) => fetch("/facebook/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cfg) }).then(r => r.json()),
        pagePost: (text, link) => fetch("/facebook/page-post", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, link }) }).then(r => r.json()),
        status: () => fetch("/facebook/status").then(r => r.json()),
    };
    console.log("[facebook] ready — facebook.open() launches the assisted composer (copies text + opens FB; you paste & post). Optional Page posting via facebook.config({pageId,pageToken}).");
    // v968 — trader: disclosed politician trades + TradingAgents (local) thinking.
    //   trader.trades('Pelosi')            — disclosed Senate trades by name (free, no key)
    //   trader.config({source,apiKey,...}) — switch source / set Ollama model+url
    //   trader.ta.detect()/install()/status()/uninstall()  — manage TradingAgents
    //   trader.analyze('NVDA')             — run the agent debate on one ticker (local Ollama)
    //   trader.mirror('Tuberville',{runTA:true}) — their trades + our agents' verdict per ticker
    const _tj = (u, m, b) => fetch(u, b ? { method: m, headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) } : { method: m }).then(r => r.json());
    window.trader = {
        trades: (name = "", limit = 25) => _tj(`/trader/trades?name=${encodeURIComponent(name)}&limit=${limit}`, "GET"),
        config: (cfg = {}) => _tj("/trader/config", "POST", cfg),
        analyze: (ticker, date) => _tj("/trader/analyze", "POST", { ticker, date }),
        verdict: (ticker, provider) => _tj("/trader/verdict", "POST", { ticker, provider }),
        mirror: (name = "", opts = {}) => _tj("/trader/mirror", "POST", Object.assign({ name }, opts)),
        ta: {
            detect: () => _tj("/trader/ta/detect", "GET"),
            install: () => _tj("/trader/ta/install", "POST", {}),
            status: () => _tj("/trader/ta/install/status", "GET"),
            uninstall: () => _tj("/trader/ta/uninstall", "POST", {}),
        },
        // v973 — open the LCARS trading-floor viz (disclosed trades × firm verdict).
        floor: () => { try { return window.open("/tradingfloor.html", "_blank", "width=1280,height=820"); } catch { return null; } },
    };
    console.log("[trader] ready — trader.trades('Pelosi') · trader.ta.detect() · trader.analyze('NVDA') · trader.floor() opens the LCARS floor. Demo/education only — not investment advice; disclosures lag 30–45 days.");
    // Console helpers so the key/lifecycle can be driven without curl.
    window.aiCommentary = {
        setKey:  (key) => fetch("/ai/commentary/key",   { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key }) }).then(r => r.json()),
        start:   (opts = {}) => fetch("/ai/commentary/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(opts) }).then(r => r.json()),
        stop:    () => fetch("/ai/commentary/stop",  { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(r => r.json()),
        once:    () => fetch("/ai/commentary/once",  { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(r => r.json()),
        status:  () => fetch("/ai/commentary/status").then(r => r.json()),
    };
    console.log("[ai] Gemini commentary client ready — window.aiCommentary.setKey('...').then(()=>aiCommentary.start()). Needs the CAST/spectator stream running so Gemini has frames to watch.");

    // Unified AI client — talks to the bridge's vault-backed /ai/* gateway.
    // Keys live in the Windows Credential Manager (set via Settings or setKey).
    window.ai = {
        setKey:    (provider, key) => fetch("/ai/key", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ provider, key }) }).then(r => r.json()),
        keyStatus: () => fetch("/ai/keys").then(r => r.json()),
        chat: (provider, prompt, opts = {}) => fetch("/ai/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ provider, prompt, ...opts }) }).then(r => r.json()),
        // Describe ANY voxel asset -> validated voxel JSON (Gemini, free tier).
        generate: (prompt, opts = {}) => fetch("/ai/asset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt, ...opts }) }).then(r => r.json()),
        // Generate AND build a mesh, reusing the creature voxel pipeline.
        async asset(prompt, opts = {}) {
            if (!prompt) { console.warn("[ai.asset] describe one, e.g. ai.asset('humpback whale')"); return { ok: false, error: "no_prompt" }; }
            console.log(`[ai.asset] asking Gemini for "${prompt}"…`);
            const resp = await this.generate(prompt, opts);
            if (!resp?.ok) { console.warn("[ai.asset] failed:", resp?.error || "unknown", resp?.raw || ""); return resp; }
            try {
                const { buildVoxelMesh } = await import("../gpu/voxelCreature.js");
                const mesh = buildVoxelMesh(resp.voxels);
                console.log(`[ai.asset] built "${resp.name}" — ${resp.voxels.length} voxels. Returned { name, voxels, mesh } (use the creature/RIG-LAB pipeline to rig + place).`);
                return { ok: true, name: resp.name, voxels: resp.voxels, mesh };
            } catch (e) {
                console.warn("[ai.asset] mesh build failed, returning raw voxels:", e.message);
                return resp;
            }
        },
    };
    console.log("[ai] window.ai ready — ai.asset('humpback whale') · ai.generate('pagoda') · ai.chat('gemini','hi') · ai.setKey('gemini','…') · ai.keyStatus()");

    // v800 — auto-ingest Gemini voxel generations into the Universal
    // Asset Library. Wraps generate() so EVERY successful gen lands in
    // the library with auto-detected orientation. Downstream (asset,
    // registerAsset, summon) all funnel through generate, so one wrap
    // covers the lot. Failures don't block the original return — the
    // user's existing flow continues exactly as before; the library
    // copy is a side effect.
    const _origGenerate = window.ai.generate.bind(window.ai);
    window.ai.generate = async (prompt, opts = {}) => {
        const resp = await _origGenerate(prompt, opts);
        if (resp?.ok && Array.isArray(resp.voxels) && window.assetLibrary?.add) {
            try {
                const { autoDetectOrientation } = await import("../data/assetOrientation.js");
                const orientation = autoDetectOrientation(resp.voxels);
                // v801 — expose orientation on the resp so downstream spawners
                // (ai.asset, ai.summon, registerAsset) can apply yaw offsets.
                // Reads as resp.orientation = { forward, up } | null.
                if (orientation) resp.orientation = { forward: orientation.forward, up: orientation.up };
                window.assetLibrary.add({
                    name: resp.name || prompt,
                    type: "voxel",
                    source: "gemini",
                    data: { voxels: resp.voxels, name: resp.name, prompt },
                    orientation: orientation ? { forward: orientation.forward, up: orientation.up } : null,
                    tags: ["gemini-gen", opts?.model || "default"],
                }).then(r => {
                    if (r?.meta) console.log(`[ai → library] stored '${r.meta.name}' as ${r.meta.id}` +
                        (orientation ? ` (orient: ${orientation.forward}, conf ${orientation.confidence.toFixed(2)})` : ""));
                }).catch(e => console.warn("[ai → library] store failed:", e?.message));
            } catch (e) {
                console.warn("[ai → library] auto-ingest skipped:", e?.message);
            }
        }
        return resp;
    };
})();
}

export function peers2({ bridge, main, weatherSystem }) {
// Round 263 — moved to TOP edge per layout reorganization. Primary
// tools (AVATAR, AI Brain, AI MODELS, GFX, GALLERY) live on the top
// edge; streams + logs on the left; world-state controls on the
// right; debug/experimental on the bottom.
// v670 — AVATAR top-edge minitab removed per user request. The robot face
// window is still reachable via window.open('/RobotExpressive.html') from console,
// or via the Avatar window button in the listener panel (if you want it
// back, re-add createMiniTab here).
// Stub object so any later code referencing avatarTab.setStatus doesn't throw.
const avatarTab = { setStatus: () => {}, style: {}, remove: () => {} };
// Reflect bridge connection in the dot. The bridge fires connection
// events; we just mirror the state.
if (bridge?.on) {
    bridge.on("open",  () => {
        avatarTab.setStatus("#7fd66f");   // green when live
        try { window.dispatchEvent(new CustomEvent("engine:bridge-up")); } catch {}
        // v1047 — once after boot: pull the forecast, style the sky clouds from
        // the real current condition, and nudge the user toward THE WEATHER panel.
        if (!window._wxBooted) {
            window._wxBooted = true;
            // v1607 — show the REAL Open-Meteo condition, not the in-game time-of-day default. With nothing
            // pinned the state fell to _timeOfDayDefault(), which returns "rain" for fast-clock hours 17-21 —
            // so STATUS showed rain at a real clear 11pm. Pull the real state for the saved location, PIN the
            // WeatherSystem to it (STATUS panel + sky/lighting), drive the rain/snow particle layer to match,
            // and re-pull every 20 min so it tracks the forecast. weather.unpin() reverts to the auto machine.
            const _applyRealWeather = async (announce) => {
                try {
                    const r = await window.irl.autoClouds();
                    if (r && r.state) {
                        try { weatherSystem.state = r.state; weatherSystem._stateAge = 0; weatherSystem._pinned = true; } catch {}
                        try { main.weather.force({ storm: "rain", rain: "rain", snow: "snow" }[r.state] || null); } catch {}
                    }
                    if (announce && r) window._toaster?.show({ title: "🌤 THE WEATHER", msg: `${r.place || "forecast"} · ${r.state}${r.tempF != null ? " " + r.tempF + "°" : ""} · open /weather.html`, type: "system", duration: 6000 });
                } catch {}
            };
            setTimeout(() => _applyRealWeather(true), 3500);
            setInterval(() => _applyRealWeather(false), 20 * 60 * 1000);
        }
    });
    // v960 — a new viewer/device connecting shows ONE in-engine toast (the
    // bridge dedupes per-IP + routes per the /toasts/config setting), instead
    // of spamming native Windows toasts. Uses the internal toaster.
    bridge.on("viewer:connected", (d) => {
        try { window._toaster?.show({ title: `${d?.device || "Remote client"} connected`, msg: d?.ip ? `(${d.ip})` : "", type: "system", duration: 3000 }); } catch {}   // v1041 — show the client device, not the app role
    });
    // v1455 — asset sync: a Windows-style progress pill ("Syncing file X of N") + a
    // toast when another SweK engine appears on the LAN (so you can see them talking).
    let _syncPillEl = null, _syncPillHide = null;
    function _syncPill(ev) {
        if (typeof document === "undefined") return;
        if (!_syncPillEl) { _syncPillEl = document.createElement("div"); _syncPillEl.style.cssText = "position:fixed;bottom:14px;right:14px;z-index:320;background:rgba(10,16,24,0.96);color:#bdf0ff;border:1px solid #34657d;border-radius:9px;padding:9px 14px;font:12px ui-monospace,monospace;box-shadow:0 6px 24px rgba(0,0,0,.5);display:none;max-width:280px;"; document.body.appendChild(_syncPillEl); }
        clearTimeout(_syncPillHide);
        const who = ev.peer ? (() => { try { return new URL(ev.peer).host; } catch { return ev.peer; } })() : "";
        const safe = (s) => String(s || "").replace(/[<>&]/g, "");
        if (ev.phase === "start") { _syncPillEl.textContent = "\u21c4 Syncing " + (ev.total || 0) + " model(s) from " + who + "\u2026"; _syncPillEl.style.display = "block"; }
        else if (ev.phase === "file") { _syncPillEl.innerHTML = "\u21c4 Syncing file <b>" + ev.done + "</b> of <b>" + ev.total + "</b><br><span style='color:#9fb3cc'>" + safe(ev.current) + "</span>"; _syncPillEl.style.display = "block"; }
        else if (ev.phase === "done") { _syncPillEl.innerHTML = "\u2713 Synced " + (ev.pulled || 0) + " model(s)" + (ev.errors ? " \u00b7 " + ev.errors + " error(s)" : "") + " from " + who; _syncPillEl.style.display = "block"; _syncPillHide = setTimeout(() => { if (_syncPillEl) _syncPillEl.style.display = "none"; }, 5000); }
    }
    bridge.on("asset:sync", (ev) => { try { _syncPill(ev || {}); } catch {} });
    bridge.on("asset:peer", (d) => { try { const host = (() => { try { return new URL(d.url).host; } catch { return d.url; } })(); window._toaster?.show({ title: "\u21c4 SweK engine found", msg: host + " \u00b7 Settings \u2192 Sync to pull", type: "system", duration: 5000 }); } catch {} });
    // v1456 — persistent peer/sync status badge (always-on "are they linked?" glance).
    let _syncBadgeEl = null, _syncBadgeState = { discover: false, peers: 0, syncing: null };
    function _syncBadge() {
        if (typeof document === "undefined") return null;
        if (!_syncBadgeEl) { _syncBadgeEl = document.createElement("div"); _syncBadgeEl.style.cssText = "position:fixed;bottom:56px;right:14px;z-index:319;background:rgba(10,16,24,0.9);border:1px solid #243a4c;border-radius:8px;padding:5px 10px;font:11px ui-monospace,monospace;cursor:pointer;display:none;"; _syncBadgeEl.title = "Model sync \u2014 click to open Sync settings"; _syncBadgeEl.onclick = () => { try { (window.openSettings || window.openSettingsHub)?.("modelSync"); } catch {} }; document.body.appendChild(_syncBadgeEl); }
        return _syncBadgeEl;
    }
    function _renderSyncBadge() {
        const s = _syncBadgeState;
        let text = "\u2014", color = "#9fb3cc";
        if (s.syncing) { text = "\u21c4 syncing " + s.syncing.done + "/" + s.syncing.total; color = "#bdf0ff"; }
        else if (s.peers > 0) { text = "\u21c4 " + s.peers + " engine" + (s.peers === 1 ? "" : "s") + " linked"; color = "#9fe0b3"; }
        else if (s.discover) { text = "\u21c4 scanning\u2026"; color = "#9fb3cc"; }
        // v1572 — the linked status now lives in the STATUS panel (row under CPU/GPU/MEM); the floating badge is retired.
        try { window._hud?.setLinked?.(text, color); } catch {}
        const el = _syncBadgeEl; if (el) el.style.display = "none";
    }
    async function _pollSync() {
        if (window.__swekPollsPaused) return;   // v1870 — hold while Settings is open
        try {
            const st = await fetch("/sync/status").then(r => r.json()).catch(() => null);
            const disc = await fetch("/sync/discovered").then(r => r.json()).catch(() => null);
            _syncBadgeState.discover = !!(st && st.discover);
            _syncBadgeState.peers = Math.max((disc && disc.discovered) ? disc.discovered.length : 0, (st && st.peers) ? st.peers.length : 0);
            _renderSyncBadge();
        } catch {}
    }
    setTimeout(_pollSync, 1500); setInterval(_pollSync, 6000);
    // v1460 — best-host routing: point GPU compute at the GPU machine, and suggest
    // (or auto-) switching to the fastest live SweK engine on the network.
    async function _checkBestHost() {
        try {
            const r = await fetch("/sync/best").then(x => x.json()).catch(() => null);
            if (!r || !r.ok || !r.best) return;
            const self = r.self || {}, best = r.best, gpu = r.bestGpu;
            if (gpu && !gpu.self && gpu.url) { try { await fetch("/sync/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ computeHost: gpu.url }) }); } catch {} }   // repoint GPU compute at the GPU machine
            // v1532 — don't nag to "switch engines" when there's no real benefit.
            // (1) Rendering is client-side WebGL on THIS device's GPU, so switching the
            //     SERVING engine never speeds the local viewport. (2) The only server-side
            //     win — routing GPU/AI compute to the strongest box — is already applied
            //     above via computeHost WITHOUT a page switch. (3) When we're connected to
            //     our own local server (localhost), there is nothing to switch to.
            if (_isLocalConn()) return;
            // v1543 — also bail when we're really on the SAME machine but reached it via its LAN IP
            // (Open-render targets 192.x now). The bridge tells us if our connection is same-host.
            try { const j = await fetch("/net/islocal").then(r => r.json()); if (j && j.local) return; } catch {}
            const gpuAlreadyRouted = !!(gpu && !gpu.self && gpu.url);
            const switchHasOwnGpu = !!best.gpu;   // the faster *serving* host can itself render/compute
            // Suppress unless switching brings something compute-routing didn't: i.e.
            // the faster host is a meaningfully stronger SERVER and we're a remote client.
            if (gpuAlreadyRouted && !switchHasOwnGpu) return;
            if (!best.self && best.url && best.score > (self.score || 0) * 1.25) {
                const auto = await fetch("/sync/settings").then(x => x.json()).then(j => !!(j && j.settings && j.settings.autoSwitchHost)).catch(() => false);
                _bestHostBanner(best, gpu, auto);
            }
        } catch {}
    }
    function _isLocalConn() {
        try {
            const h = (location.hostname || "").toLowerCase();
            return h === "localhost" || h === "127.0.0.1" || h === "::1" || h === "[::1]" || h === "";
        } catch { return false; }
    }
    function _bestHostBanner(best, gpu, auto) {
        if (typeof document === "undefined" || document.getElementById("swekBestHost")) return;
        const safe = (s) => String(s || "").replace(/[<>&]/g, "");
        const bar = document.createElement("div"); bar.id = "swekBestHost";
        bar.style.cssText = "position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:330;background:rgba(12,18,26,0.97);color:#cfe;border:1px solid #3a6d7d;border-radius:10px;padding:10px 14px;font:12px system-ui,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.55);display:flex;gap:12px;align-items:center;max-width:90vw;";
        const txt = document.createElement("div");
        txt.innerHTML = "\u26a1 Faster SweK engine on your network: <b>" + safe(best.label || best.url) + "</b>" + (gpu && !gpu.self ? "<br><span style='color:#9fb3cc;font-size:11px;'>GPU work \u2192 " + safe(gpu.label || gpu.url) + "</span>" : "");
        const go = document.createElement("button"); go.textContent = "Switch"; go.style.cssText = "padding:6px 14px;background:#2a4d3a;color:#cfe;border:1px solid #4a7d5a;border-radius:6px;cursor:pointer;font-size:12px;";
        const stay = document.createElement("button"); stay.textContent = "Stay"; stay.style.cssText = "padding:6px 12px;background:#16202c;color:#cde;border:1px solid #2a3340;border-radius:6px;cursor:pointer;font-size:12px;";
        let timer = null;
        const doSwitch = async () => { try { if (gpu && !gpu.self && gpu.url) await fetch("/sync/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ computeHost: gpu.url }) }); } catch {} try { location.href = best.url; } catch {} };
        go.onclick = doSwitch;
        stay.onclick = () => { if (timer) clearInterval(timer); bar.remove(); };
        bar.append(txt);
        if (auto) { let n = 6; const cd = document.createElement("span"); cd.style.cssText = "color:#9fb3cc;font-size:11px;"; cd.textContent = "auto in " + n + "s"; bar.append(cd); timer = setInterval(() => { n--; cd.textContent = "auto in " + n + "s"; if (n <= 0) { clearInterval(timer); doSwitch(); } }, 1000); }
        bar.append(go, stay); document.body.appendChild(bar);
    }
    setTimeout(_checkBestHost, 4000);
    // v1461 — Phase 2: act as a distributed AI worker for other engines' games (opt-in).
    // When enabled, register with discovered hosts, fetch the enemy slots assigned to us
    // by capability score, compute their decisions, and post intents back. No-op when off.
    let _pheroField = null, _pheroFrame = 0;   // v1477 — local scent field for the pheromone grunt brain
    const _aiDead = new Map();   // v1673 — host -> time until which to skip an unreachable peer (backoff)
    let _aiBusy = false;         // v1673 — don't let slow ticks pile up while a peer is timing out
    async function _aiFetch(url, opts, ms = 2500) {   // v1673 — fetch with a hard timeout so dead peers fail fast (no 30s TCP hang)
        const ac = new AbortController(), to = setTimeout(() => ac.abort(), ms);
        try { return await fetch(url, Object.assign({ signal: ac.signal }, opts || {})); }
        finally { clearTimeout(to); }
    }
    async function _aiWorkerTick() {
        if (_aiBusy) return; _aiBusy = true;
        if (window.__swekPollsPaused) { _aiBusy = false; return; }   // v1870 — hold while Settings is open
        try {
            const set = await fetch("/sync/settings").then(r => r.json()).then(j => j && j.settings).catch(() => null);
            if (!set || !set.aiWorker) return;
            const myUrl = location.origin;
            const caps = await fetch("/sync/caps").then(r => r.json()).then(j => j && j.caps).catch(() => null);
            const myScore = (caps && caps.score) || 0;
            const peers = await fetch("/sync/discovered").then(r => r.json()).then(j => (j && j.discovered) || []).catch(() => []);
            for (const pe of peers) {
                const host = (pe.url || "").replace(/\/+$/, "");
                if (!host || host === myUrl) continue;
                if ((_aiDead.get(host) || 0) > Date.now()) continue;   // v1673 — skip a peer that just timed out
                try {
                    await _aiFetch(host + "/mp/ai/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: myUrl, score: myScore, host: caps && caps.host }) });
                    const a = await _aiFetch(host + "/mp/ai/assignments?worker=" + encodeURIComponent(myUrl)).then(r => r.json()).catch(() => null);
                    if (a && a.ok && a.enemies && a.enemies.length) {
                        for (const e of a.enemies) {
                            let bestP = null, bd = 1e9;
                            for (const p of (a.players || [])) { const d = Math.hypot(p.x - e.x, p.z - e.z); if (d < bd) { bd = d; bestP = p; } }
                            if (e.role === "grunt") {
                                const gruntModel = (set.aiGruntModel === "pheromone") ? "pheromone" : "boids";
                                if (gruntModel === "pheromone") {
                                    // PHEROMONE: a local scent field; players (and the king) deposit scent, the
                                    // field decays + diffuses into trails, and each grunt climbs the gradient.
                                    if (!_pheroField) { try { const pm = await import("../ai/PheromoneField.js"); _pheroField = new pm.PheromoneField(); _pheroField.subscribe(); } catch {} }
                                    if (_pheroField) {
                                        _pheroFrame++; _pheroField.tickGlobal(1.0, _pheroFrame);
                                        for (const pp of (a.players || [])) _pheroField.depositAt(pp.x, pp.z, 0.6);
                                        if (a.king) _pheroField.depositAt(a.king.x, a.king.z, 0.15);
                                        const [gX, gZ] = _pheroField.sampleGradient(e.x, e.z);
                                        let psepX = 0, psepZ = 0; for (const o of (a.squad || [])) { if (o.id === e.id) continue; const dx = e.x - o.x, dz = e.z - o.z, d = Math.hypot(dx, dz); if (d > 0 && d < 5) { psepX += dx / d; psepZ += dz / d; } }
                                        const gl = Math.hypot(gX, gZ); let pmoveX, pmoveZ, pstate;
                                        if (gl < 1e-4 && bestP) { const dl = Math.hypot(bestP.x - e.x, bestP.z - e.z) || 1; pmoveX = (bestP.x - e.x) / dl + psepX * 0.8; pmoveZ = (bestP.z - e.z) / dl + psepZ * 0.8; pstate = "searching"; }
                                        else { const gn = gl || 1; pmoveX = gX / gn * 1.2 + psepX * 0.8; pmoveZ = gZ / gn * 1.2 + psepZ * 0.8; pstate = (bd > 40 ? "advancing" : bd > 14 ? "trailing" : bd > 6 ? "closing" : "attacking"); }
                                        await _aiFetch(host + "/mp/ai/intent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ worker: myUrl, enemyId: e.id, intent: { moveX: pmoveX, moveZ: pmoveZ, state: pstate, model: "pheromone" } }) });
                                    }
                                } else {
                                // BOIDS: separation + cohesion among the squad, plus a goal (chase nearest / guard the king)
                                const norm = (x, z) => { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
                                let sepX = 0, sepZ = 0, cohX = 0, cohZ = 0, n = 0;
                                for (const o of (a.squad || [])) { if (o.id === e.id) continue; const dx = e.x - o.x, dz = e.z - o.z, d = Math.hypot(dx, dz); if (d > 0 && d < 5) { sepX += dx / d; sepZ += dz / d; } cohX += o.x; cohZ += o.z; n++; }
                                if (n > 0) { cohX = cohX / n - e.x; cohZ = cohZ / n - e.z; }
                                let pk = 1e9; if (a.king) for (const p of (a.players || [])) { const d = Math.hypot(p.x - a.king.x, p.z - a.king.z); if (d < pk) pk = d; }
                                let gx = 0, gz = 0, state;
                                if (a.king && pk < 16) { gx = a.king.x - e.x; gz = a.king.z - e.z; state = "guard"; }
                                else if (bestP) { gx = bestP.x - e.x; gz = bestP.z - e.z; state = (bd > 40 ? "advancing" : bd > 14 ? "spreading" : bd > 6 ? "circling" : "closing"); }
                                else { state = "searching"; }
                                const [sX, sZ] = norm(sepX, sepZ), [cX, cZ] = norm(cohX, cohZ), [kX, kZ] = norm(gx, gz);
                                const moveX = sX * 1.3 + cX * 0.5 + kX * 1.0, moveZ = sZ * 1.3 + cZ * 0.5 + kZ * 1.0;
                                await _aiFetch(host + "/mp/ai/intent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ worker: myUrl, enemyId: e.id, intent: { moveX, moveZ, state, model: "boids" } }) });
                                }
                            } else {
                                const state = (bestP == null) ? "searching" : (bd > 40 ? "advancing" : bd > 14 ? "circling" : bd > 6 ? "closing" : "attacking");
                                await _aiFetch(host + "/mp/ai/intent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ worker: myUrl, enemyId: e.id, intent: { targetId: bestP ? bestP.id : null, state, model: "pursuit" } }) });
                            }
                        }
                    }
                } catch { _aiDead.set(host, Date.now() + 30000); }   // v1673 — back off this unreachable peer for 30s
            }
        } catch {} finally { _aiBusy = false; }
    }
    setInterval(_aiWorkerTick, 1000);
    // v1462 — SweK Battle Network: a live, gamey-but-honest view of the distributed-AI
    // protocol (engines linking, registering as brains, getting tasked, and the enemy
    // states they're computing). Toggle with window.aiNetwork().
    let _aiNetEl = null, _aiNetTimer = null;
    const _aiNetClose = () => { if (_aiNetTimer) { clearInterval(_aiNetTimer); _aiNetTimer = null; } if (_aiNetEl) { try { _aiNetEl.remove(); } catch {} _aiNetEl = null; } };
    window.aiNetwork = function () {
        if (_aiNetEl) { _aiNetClose(); return; }
        const SVGNS = "http://www.w3.org/2000/svg";
        const ov = document.createElement("div");
        ov.style.cssText = "position:fixed;top:0;right:0;width:380px;max-width:94vw;height:100vh;z-index:420;background:linear-gradient(180deg,#0a0e14,#0c1118);border-left:1px solid #1e2c3a;box-shadow:-8px 0 30px rgba(0,0,0,.5);display:flex;flex-direction:column;font:12px system-ui,sans-serif;color:#dde6f2;";
        const hdr = document.createElement("div"); hdr.style.cssText = "padding:10px 14px;border-bottom:1px solid #1c2734;display:flex;justify-content:space-between;align-items:center;";
        hdr.innerHTML = "<b>\u2694 SweK Battle Network</b>";
        const xb = document.createElement("button"); xb.textContent = "\u2715"; xb.style.cssText = "background:none;border:none;color:#9fb3cc;font-size:16px;cursor:pointer;"; xb.onclick = _aiNetClose; hdr.appendChild(xb);
        const svg = document.createElementNS(SVGNS, "svg"); svg.setAttribute("viewBox", "0 0 360 240"); svg.style.cssText = "width:100%;height:200px;flex:0 0 auto;padding:6px 0;";
        const chips = document.createElement("div"); chips.style.cssText = "padding:4px 14px;display:flex;flex-direction:column;gap:4px;flex:0 0 auto;";
        const logHdr = document.createElement("div"); logHdr.style.cssText = "padding:8px 14px 2px;font-size:10px;letter-spacing:.6px;text-transform:uppercase;color:#5f7a92;"; logHdr.textContent = "Battle log";
        const ticker = document.createElement("div"); ticker.style.cssText = "padding:2px 14px 14px;overflow:auto;flex:1 1 auto;display:flex;flex-direction:column;gap:3px;";
        ov.append(hdr, svg, chips, logHdr, ticker); document.body.appendChild(ov); _aiNetEl = ov;
        const ICON = { register: "\uD83E\uDDE0", assign: "\uD83C\uDFAF", state: "\u2694", wave: "\uD83D\uDCE3" };
        const el = (n, a, t) => { const e = document.createElementNS(SVGNS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; return e; };
        const refresh = async () => {
            const flow = await fetch("/mp/ai/flow").then(r => r.json()).catch(() => null);
            const disc = await fetch("/sync/discovered").then(r => r.json()).catch(() => null);
            const caps = await fetch("/sync/caps").then(r => r.json()).then(j => j && j.caps).catch(() => null);
            const workers = (flow && flow.workers) || []; const wByUrl = {}; for (const w of workers) wByUrl[(w.url || "").replace(/\/+$/, "")] = w;
            const selfLabel = (caps && caps.host) || "this engine";
            const peers = ((disc && disc.discovered) || []).map(d => ({ url: (d.url || "").replace(/\/+$/, ""), host: (d.caps && d.caps.host) || null }));
            const now = Date.now(), lastByUrl = {};
            for (const e of (flow && flow.events) || []) if (e.data && e.data.worker) lastByUrl[(e.data.worker || "").replace(/\/+$/, "")] = e.t;
            svg.innerHTML = ""; const cx = 180, cy = 118, R = 76;
            peers.forEach((n, i) => {
                const ang = -Math.PI / 2 + (i / Math.max(1, peers.length)) * Math.PI * 2;
                const nx = cx + Math.cos(ang) * R, ny = cy + Math.sin(ang) * R;
                const isW = !!wByUrl[n.url], active = lastByUrl[n.url] && (now - lastByUrl[n.url] < 2500);
                svg.appendChild(el("line", { x1: cx, y1: cy, x2: nx, y2: ny, stroke: active ? "#5fd08a" : (isW ? "#34657d" : "#22303d"), "stroke-width": active ? 2.5 : 1 }));
                svg.appendChild(el("circle", { cx: nx, cy: ny, r: 12, fill: isW ? (active ? "#1f5d3a" : "#16323f") : "#161e28", stroke: isW ? "#4fae7a" : "#2a3a48", "stroke-width": 2 }));
                svg.appendChild(el("text", { x: nx, y: ny + 4, "text-anchor": "middle", fill: "#cfe", "font-size": isW ? 11 : 12 }, isW ? "\uD83E\uDDE0" : "\u2022"));
                svg.appendChild(el("text", { x: nx, y: ny + 26, "text-anchor": "middle", fill: "#9fb3cc", "font-size": 9 }, (n.host || n.url.replace(/^https?:\/\//, "")).slice(0, 14)));
            });
            svg.appendChild(el("circle", { cx, cy, r: 16, fill: "#3a2f12", stroke: "#e8b54a", "stroke-width": 2 }));
            svg.appendChild(el("text", { x: cx, y: cy + 5, "text-anchor": "middle", "font-size": 14 }, "\uD83D\uDC51"));
            svg.appendChild(el("text", { x: cx, y: cy + 32, "text-anchor": "middle", fill: "#e8b54a", "font-size": 10 }, selfLabel.slice(0, 16)));
            if (!peers.length) svg.appendChild(el("text", { x: cx, y: cy - 44, "text-anchor": "middle", fill: "#5f7a92", "font-size": 10 }, "no other engines yet"));
            chips.innerHTML = "";
            for (const e of (flow && flow.enemies) || []) { const c = document.createElement("div"); c.style.cssText = "display:flex;justify-content:space-between;background:#101722;border:1px solid #1c2734;border-radius:6px;padding:5px 9px;"; c.innerHTML = "<span><b>" + e.id + "</b> \u2014 " + (e.state || "idle") + (e.model ? " <span style='color:#8fd0a8'>\u00b7 " + e.model + "</span>" : "") + "</span><span style='color:#7fb3d6'>" + (e.host || "local") + "</span>"; chips.appendChild(c); }
            ticker.innerHTML = ""; const evs = ((flow && flow.events) || []).slice().reverse();
            for (const ev of evs) { const row = document.createElement("div"); row.style.cssText = "display:flex;gap:6px;align-items:baseline;"; row.innerHTML = "<span>" + (ICON[ev.kind] || "\u2022") + "</span><span style='color:#cdd9e6'>" + String(ev.text || "").replace(/[<>]/g, "") + "</span>"; ticker.appendChild(row); }
            if (!evs.length) { const r = document.createElement("div"); r.style.color = "#5f7a92"; r.textContent = "Waiting for activity\u2026 start a multiplayer game, then enable AI workers on your other engines."; ticker.appendChild(r); }
        };
        refresh(); _aiNetTimer = setInterval(refresh, 1200);
    };

    // v1466 — SweK Network Activity: same style as the Battle Network, but the nodes are
    // real background jobs — the gen/kaggle queue, peer asset sync, and zip-extraction ingest.
    let _naEl = null, _naTimer = null;
    const _naClose = () => { if (_naTimer) { clearInterval(_naTimer); _naTimer = null; } if (_naEl) { try { _naEl.remove(); } catch {} _naEl = null; } };
    window.netActivity = function () {
        if (_naEl) { _naClose(); return; }
        const SVGNS = "http://www.w3.org/2000/svg";
        const ov = document.createElement("div");
        ov.style.cssText = "position:fixed;top:0;right:0;width:380px;max-width:94vw;height:100vh;z-index:420;background:linear-gradient(180deg,#0a0e14,#0c1118);border-left:1px solid #1e2c3a;box-shadow:-8px 0 30px rgba(0,0,0,.5);display:flex;flex-direction:column;font:12px system-ui,sans-serif;color:#dde6f2;";
        const hdr = document.createElement("div"); hdr.style.cssText = "padding:10px 14px;border-bottom:1px solid #1c2734;display:flex;justify-content:space-between;align-items:center;";
        hdr.innerHTML = "<b>\uD83D\uDEF0 SweK Network Activity</b>";
        const xb = document.createElement("button"); xb.textContent = "\u2715"; xb.style.cssText = "background:none;border:none;color:#9fb3cc;font-size:16px;cursor:pointer;"; xb.onclick = _naClose; hdr.appendChild(xb);
        const svg = document.createElementNS(SVGNS, "svg"); svg.setAttribute("viewBox", "0 0 360 220"); svg.style.cssText = "width:100%;height:190px;flex:0 0 auto;padding:6px 0;";
        const chips = document.createElement("div"); chips.style.cssText = "padding:4px 14px;display:flex;flex-direction:column;gap:4px;flex:0 0 auto;";
        const logHdr = document.createElement("div"); logHdr.style.cssText = "padding:8px 14px 2px;font-size:10px;letter-spacing:.6px;text-transform:uppercase;color:#5f7a92;"; logHdr.textContent = "Recent ingest activity";
        const ticker = document.createElement("div"); ticker.style.cssText = "padding:2px 14px 14px;overflow:auto;flex:1 1 auto;display:flex;flex-direction:column;gap:3px;";
        ov.append(hdr, svg, chips, logHdr, ticker); document.body.appendChild(ov); _naEl = ov;
        const el = (n, a, t) => { const e = document.createElementNS(SVGNS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; return e; };
        const ago = (t) => { if (!t) return ""; const s = Math.max(0, (Date.now() - t) / 1000); return s < 60 ? Math.round(s) + "s ago" : Math.round(s / 60) + "m ago"; };
        const refresh = async () => {
            const a = await fetch("/activity").then(r => r.json()).catch(() => null);
            const q = (a && a.queue) || { queued: 0, running: 0, done: 0 };
            const sy = (a && a.sync) || { peers: 0, localCount: 0, lastAuto: 0 };
            const ing = (a && a.ingest) || { watching: false, recent: [], busy: false };
            const syncActive = (sy.lastAuto && Date.now() - sy.lastAuto < 8000) || (sy.progress && sy.progress.total && (sy.progress.done || 0) < sy.progress.total);
            const nodes = [
                { label: "Queue", icon: "\u2699", active: q.running > 0, sub: q.running + "\u25B6 " + q.queued + " queued" },
                { label: "Sync", icon: "\u21C4", active: !!syncActive, sub: sy.peers + " peer(s)" },
                { label: "Ingest", icon: "\uD83D\uDCE6", active: !!ing.busy, sub: ing.watching ? "watching" : "idle" },
            ];
            svg.innerHTML = ""; const cx = 180, cy = 108, R = 74;
            nodes.forEach((n, i) => {
                const ang = -Math.PI / 2 + (i / nodes.length) * Math.PI * 2;
                const nx = cx + Math.cos(ang) * R, ny = cy + Math.sin(ang) * R;
                svg.appendChild(el("line", { x1: cx, y1: cy, x2: nx, y2: ny, stroke: n.active ? "#5fd08a" : "#22303d", "stroke-width": n.active ? 2.5 : 1 }));
                svg.appendChild(el("circle", { cx: nx, cy: ny, r: 16, fill: n.active ? "#1f5d3a" : "#161e28", stroke: n.active ? "#4fae7a" : "#2a3a48", "stroke-width": 2 }));
                svg.appendChild(el("text", { x: nx, y: ny + 5, "text-anchor": "middle", "font-size": 15 }, n.icon));
                svg.appendChild(el("text", { x: nx, y: ny + 30, "text-anchor": "middle", fill: n.active ? "#9fe0b8" : "#9fb3cc", "font-size": 10 }, n.label));
                svg.appendChild(el("text", { x: nx, y: ny + 42, "text-anchor": "middle", fill: "#6f8194", "font-size": 9 }, n.sub));
            });
            svg.appendChild(el("circle", { cx, cy, r: 15, fill: "#3a2f12", stroke: "#e8b54a", "stroke-width": 2 }));
            svg.appendChild(el("text", { x: cx, y: cy + 5, "text-anchor": "middle", "font-size": 13 }, "\uD83D\uDDA5"));
            chips.innerHTML = "";
            const chip = (l, v) => { const c = document.createElement("div"); c.style.cssText = "display:flex;justify-content:space-between;background:#101722;border:1px solid #1c2734;border-radius:6px;padding:5px 9px;"; c.innerHTML = "<span style='color:#9fb3cc'>" + l + "</span><span>" + v + "</span>"; chips.appendChild(c); };
            chip("Gen / Kaggle queue", q.running + " running \u00b7 " + q.queued + " queued \u00b7 " + q.done + " done");
            chip("Asset sync", sy.peers + " peer(s) \u00b7 " + sy.localCount + " local" + (sy.lastAuto ? " \u00b7 " + ago(sy.lastAuto) : ""));
            chip("Asset ingest", ing.busy ? "extracting\u2026" : (ing.watching ? "watching Downloads" : "idle"));
            ticker.innerHTML = "";
            for (const e of (ing.recent || [])) { const row = document.createElement("div"); row.style.cssText = "display:flex;gap:6px;align-items:baseline;"; row.innerHTML = "<span style='color:#5f7a92;font-size:10px;min-width:48px'>" + ago(e.t) + "</span><span style='color:#cdd9e6'>" + String(e.msg || "").replace(/[<>]/g, "") + "</span>"; ticker.appendChild(row); }
            if (!(ing.recent || []).length) { const r = document.createElement("div"); r.style.color = "#5f7a92"; r.textContent = "No recent ingest activity. Drop a .zip kit in Downloads (with Watch on) and it'll show here."; ticker.appendChild(r); }
        };
        refresh(); _naTimer = setInterval(refresh, 1500);
    };
    bridge.on("asset:peer", () => setTimeout(_pollSync, 200));
    bridge.on("asset:sync", (ev) => { if (ev.phase === "start" || ev.phase === "file") _syncBadgeState.syncing = { done: ev.done || 0, total: ev.total || 0 }; else if (ev.phase === "done") { _syncBadgeState.syncing = null; setTimeout(_pollSync, 200); } _renderSyncBadge(); });
    // v1046 — Twitch EventSub events -> toasts (follows / subs / cheers / raids / went-live).
    bridge.on("twitch:event", (m) => {
        try {
            const e = m?.event || {};
            const who = e.user_name || e.user_login || "someone";
            const T = {
                "stream.online":     ["🔴 Stream is live", e.broadcaster_user_name || ""],
                "channel.follow":    ["💜 New follower", who],
                "channel.subscribe": ["✨ New subscriber", who + (e.tier ? ` (tier ${e.tier})` : "")],
                "channel.cheer":     ["💎 Bits cheered", (e.is_anonymous ? "anonymous" : who) + `: ${e.bits ?? "?"} bits`],
                "channel.raid":      ["📣 Raid incoming", `${e.from_broadcaster_user_name || "?"} with ${e.viewers ?? "?"} viewers`],
            }[m?.kind] || [m?.kind || "Twitch event", ""];
            window._toaster?.show({ title: T[0], msg: T[1], type: "system", duration: 5000 });
        } catch {}
    });
    // v1046 — Twitch chat commands -> world actions. The bridge only forwards
    // these when the chat-commands toggle is on; the engine maps recognised
    // verbs to existing hooks (weather / clouds / time / kaiju sim).
    bridge.on("twitch:command", (m) => {
        try {
            const cmd = String(m?.cmd || "").toLowerCase();
            const arg = String(m?.args || "").toLowerCase().trim();
            const rawArgs = String(m?.args || "").trim();
            const WEATHER = ["rain", "storm", "mist", "snow"];
            const CLOUDS  = ["cumulus", "cumulonimbus", "stratus", "stratocumulus", "cirrus", "nimbostratus"];
            const TIME    = { day: "noon", night: "midnight", dawn: "dawn", dusk: "dusk", noon: "noon", morning: "morning", evening: "evening" };
            let did = null;
            if (WEATHER.includes(cmd)) { window.weather?.force?.(cmd); did = "weather → " + cmd; }
            else if (cmd === "clear") { window.weather?.clear?.(); window.clouds?.off?.(); did = "cleared"; }
            else if (cmd === "clouds") { if (!arg || arg === "off") { window.clouds?.off?.(); did = "clouds off"; } else if (CLOUDS.includes(arg)) { window.clouds?.set?.(arg); did = "clouds → " + arg; } }
            else if (TIME[cmd]) { window.dayNight?.[TIME[cmd]]?.(); did = "time → " + cmd; }
            else if (cmd === "kaiju") { if (arg === "off") { window.kaijuSim?.stop?.(); did = "kaiju off"; } else { window.kaijuSim?.start?.(); did = "kaiju on"; } }
            else if (["start", "launch", "run", "open"].includes(cmd) && arg) { fetch("/proc/start", { method: "POST", headers: { "Content-Type": "application/json", "x-proc-pin": (localStorage.getItem("voxelengine.procPin") || "") }, body: JSON.stringify({ id: arg }) }).catch(()=>{}); did = "start → " + arg; }
            else if (["stop", "kill", "quit"].includes(cmd) && arg) { fetch("/proc/stop", { method: "POST", headers: { "Content-Type": "application/json", "x-proc-pin": (localStorage.getItem("voxelengine.procPin") || "") }, body: JSON.stringify({ id: arg }) }).catch(()=>{}); did = "stop → " + arg; }
            else if (["restart", "reboot", "relaunch"].includes(cmd) && arg) { fetch("/proc/restart", { method: "POST", headers: { "Content-Type": "application/json", "x-proc-pin": (localStorage.getItem("voxelengine.procPin") || "") }, body: JSON.stringify({ id: arg }) }).catch(()=>{}); did = "restart → " + arg; }
            else if (["starfield", "sf", "game"].includes(cmd) && rawArgs) { fetch("/starfield/command", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ command: rawArgs }) }).catch(()=>{}); did = "starfield ⌘ " + rawArgs; }
            if (did) window._toaster?.show({ title: `💬 ${m.user || "chat"}: !${cmd}`, msg: did, type: "system", duration: 3000 });
        } catch {}
    });
    // v1059 — voice commands from HA Assist (POST /voice/command -> bridge ->
    // "voice:command"). Same vocabulary as the Twitch chat commands.
    bridge.on("voice:command", (m) => {
        try {
            const cmd = String(m?.cmd || "").toLowerCase().trim();
            const arg = String(m?.args || "").toLowerCase().trim();
            const rawArgs = String(m?.args || "").trim();
            const STATES = ["clear", "cloudy", "rain", "snow", "storm", "blizzard"];
            const FORCE  = ["rain", "storm", "mist", "snow"];
            const CLOUDS = ["cumulus", "cumulonimbus", "stratus", "stratocumulus", "cirrus", "nimbostratus"];
            const TIME   = { day: "noon", night: "midnight", dawn: "dawn", dusk: "dusk", noon: "noon", morning: "morning", evening: "evening", afternoon: "afternoon" };
            let did = null;
            if (FORCE.includes(cmd)) { window.weather?.force?.(cmd); did = "weather → " + cmd; }
            else if (STATES.includes(cmd)) { window.weather?.setState?.(cmd); did = "weather → " + cmd; }
            else if (["clearsky", "sun", "sunny"].includes(cmd)) { window.weather?.clear?.(); window.clouds?.off?.(); did = "cleared"; }
            else if (cmd === "clouds") { if (!arg || arg === "off") { window.clouds?.off?.(); did = "clouds off"; } else if (CLOUDS.includes(arg)) { window.clouds?.set?.(arg); did = "clouds → " + arg; } }
            else if (TIME[cmd]) { window.dayNight?.[TIME[cmd]]?.(); did = "time → " + cmd; }
            else if (cmd === "sky" && TIME[arg]) { window.dayNight?.[TIME[arg]]?.(); did = "time → " + arg; }
            else if (cmd === "kaiju") { if (arg === "off" || arg === "stop") { window.kaijuSim?.stop?.(); did = "kaiju off"; } else { window.kaijuSim?.start?.(); did = "kaiju on"; } }
            else if (["start", "launch", "run", "open"].includes(cmd) && arg) { fetch("/proc/start", { method: "POST", headers: { "Content-Type": "application/json", "x-proc-pin": (localStorage.getItem("voxelengine.procPin") || "") }, body: JSON.stringify({ id: arg }) }).then(r=>r.json()).then(j=>{ window._toaster?.show({ title: "\u2699 start", msg: j.ok ? ("started " + arg) : (j.error || "failed"), type: "system", duration: 3000 }); }).catch(()=>{}); did = "start \u2192 " + arg; }
            else if (["stop", "kill", "quit"].includes(cmd) && arg) { fetch("/proc/stop", { method: "POST", headers: { "Content-Type": "application/json", "x-proc-pin": (localStorage.getItem("voxelengine.procPin") || "") }, body: JSON.stringify({ id: arg }) }).then(r=>r.json()).then(j=>{ window._toaster?.show({ title: "\u2699 stop", msg: j.ok ? ("stopped " + arg) : (j.error || "failed"), type: "system", duration: 3000 }); }).catch(()=>{}); did = "stop \u2192 " + arg; }
            else if (["restart", "reboot", "relaunch"].includes(cmd) && arg) { fetch("/proc/restart", { method: "POST", headers: { "Content-Type": "application/json", "x-proc-pin": (localStorage.getItem("voxelengine.procPin") || "") }, body: JSON.stringify({ id: arg }) }).then(r=>r.json()).then(j=>{ window._toaster?.show({ title: "\u2699 restart", msg: j.ok ? ("restarted " + arg) : (j.error || "failed"), type: "system", duration: 3000 }); }).catch(()=>{}); did = "restart \u2192 " + arg; }
            else if (["starfield", "sf", "game"].includes(cmd) && rawArgs) { fetch("/starfield/command", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ command: rawArgs }) }).then(r=>r.json()).then(j=>{ window._toaster?.show({ title: "\uD83D\uDE80 starfield", msg: (j.ok ? (String(j.text||"").split(/\r?\n/).filter(Boolean).pop() || "sent") : (j.error || "failed")), type: "system", duration: 4000 }); }).catch(()=>{}); did = "starfield \u2318 " + rawArgs; }
            if (did) window._toaster?.show({ title: "🎙 voice: " + cmd + (arg ? (" " + arg) : ""), msg: did, type: "system", duration: 3000 });
            try { window.dispatchEvent(new CustomEvent("engine:voiceCommand", { detail: { cmd, arg, did } })); } catch {}
        } catch {}
    });
    bridge.on("close", () => {
        avatarTab.setStatus("#c66");      // red when gone
        try {
            window.dispatchEvent(new CustomEvent("engine:bridge-down", {
                detail: { reason: "WebSocket closed" },
            }));
        } catch {}
    });
    bridge.on("error", () => {
        avatarTab.setStatus("#c66");
        try {
            window.dispatchEvent(new CustomEvent("engine:bridge-down", {
                detail: { reason: "WebSocket error" },
            }));
        } catch {}
    });

    // v368 — bridge tama events trigger audio cues. The audio bus is
    // lazy-imported via window.audio (a Promise that resolves to the
    // API), so we wait for it before subscribing. Each tama action
    // maps directly to a synth voice of the same name when available;
    // unknown actions fall back to a "ping".
    Promise.resolve(window.audio).then(audio => {
        if (!audio) return;
        bridge.on("tama", (payload) => {
            try {
                if (window._demoIsolation === "exclusive") return;   // v1002 — no cue chime in the blank sandbox
                audio.play(payload?.action || "ping");
            } catch {}
        });

        // v855 — Engine event audio cues. The v849 Twitch wiring
        // dispatches these window events when engine state changes;
        // we play a short SFX so the user hears feedback even when
        // not looking at the screen. Audio cue is intentionally
        // brief (existing 0.1-0.4s synth voices); not a full
        // celebration jingle. Cue table is here (one place to tune):
        const ENGINE_EVENT_CUES = {
            "engine:kaijuDefeated": "alert",   // siren burst — short urgent feedback
            "engine:weatherChanged": "ping",   // soft tonal — non-intrusive
            "engine:roundShipped":  "feed",    // ascending fanfare (the existing voice)
            "engine:bridge-up":     "happy",   // gentle chord — bridge reconnected
        };
        for (const [evt, voice] of Object.entries(ENGINE_EVENT_CUES)) {
            window.addEventListener(evt, () => {
                try {
                    if (window._demoIsolation === "exclusive") return;   // v1002 — engine-event chimes stay silent in the blank sandbox
                    audio.play(voice);
                } catch {}
            });
        }

        // v855 — Music auto-start. Browsers require a user gesture to
        // resume the AudioContext, so we start music on the first
        // gesture (which also resumes the context). Idempotent — if
        // music is already playing, startMusic is a no-op.
        // v996 — fire ONCE across all gesture types (the old per-type
        // {once:true} let a later keypress/touch RESTART the drone after the
        // user muted it), stay silent on the empty blank_sandbox intro stage,
        // and respect an active mute. Listeners are only removed once music
        // actually starts, so switching from the sandbox into a real demo
        // still arms the auto-start.
        const _musicGestureEvents = ["click", "keydown", "touchstart"];
        const startOnGesture = () => {
            try {
                if (window._muteState?.muted) return;                            // user muted — stay silent, keep armed
                if (window.demoManager?.current?.id === "blank_sandbox") return;  // empty intro stage stays silent
                // Read music-enabled preference from localStorage; default ON
                const raw = localStorage.getItem("voxelEngine.musicEnabled");
                const enabled = (raw === null) ? true : raw === "1";
                if (enabled) audio.startMusic("ambient_pad");
            } catch {}
            // Reached only when we did NOT early-return — a real, unmuted demo
            // gesture consumed it; stop listening so later gestures can't retrigger.
            _musicGestureEvents.forEach(ev => window.removeEventListener(ev, startOnGesture));
        };
        _musicGestureEvents.forEach(ev => window.addEventListener(ev, startOnGesture));
    });
}
window._avatarTab = avatarTab;
}
