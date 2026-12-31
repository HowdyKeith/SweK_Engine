// WebGLEngine/ai-bridge/routes/system.js -- 2026-12-30 -- /system ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _bootAt, _capsGpuAccelName, _capsGpuName, _gpuCache, _ollamaHostPort, _refreshGpuAsync, http, isPidAlive, live, os, sampleCpuPct }) {

    if (req.method === "GET" && req.url === "/system/stats") {
        // v3271 -- *** THIS REQUEST IS THE "PAGE IS ALIVE" SIGNAL, AND KEITH CHOSE IT. *** "first the gauges and
        // avatar have to show up, and then the top left gauge, cpu gauge alive is the signal that i know the
        // page is complete and fully loaded". /system/stats is what feeds that gauge, so the page asking for it
        // is the page having got that far -- a signal that already exists rather than a new heartbeat nobody
        // else would ever send. THE FIRST ONE COUNTS; later ones cost nothing.
        if (!live._pageSettledAt) {
            live._pageSettledAt = Date.now();
            console.log("[boot] server.html reached its gauges after " + Math.round((live._pageSettledAt - _bootAt) / 1000) +
                "s -- deferred startup work may now run.");
        }
        live._statsAsked = true;
        // Build output incrementally. Three async-ish steps:
        //   1. nvidia-smi -- CACHED, refreshed by an async probe, NEVER spawned here (v3476)
        //   2. http.request to Ollama /api/ps (async, callback-based)
        //   3. http.request to ComfyUI /system_stats (async, optional)
        const out = {
            ok: true,
            gpu: null,
            cpu: null,             // Round 181 — system-wide CPU% sampled from os.cpus() tick deltas
            ollamaModels: null,
            comfyui: null,
            diffuser: {
                running: !!(live.diffuserPid && isPidAlive(live.diffuserPid)),
                pid:     live.diffuserPid || null,
                model:   live.diffuserModel || null,
            },
            // Round 199 — bridge process memory. Cheap, sync, always available.
            bridge: (() => {
                try {
                    const m = process.memoryUsage();
                    return {
                        rss:          m.rss,           // total resident set, bytes
                        heapTotal:    m.heapTotal,
                        heapUsed:     m.heapUsed,
                        external:     m.external,
                        arrayBuffers: m.arrayBuffers,
                    };
                } catch { return null; }
            })(),
            // v886 — system-wide RAM (for the demo-chrome "ram" gauge). usedPct
            // = (total-free)/total. os calls are sync + always available.
            mem: (() => {
                try {
                    const total = os.totalmem(), free = os.freemem();
                    return { totalMB: Math.round(total/1048576), freeMB: Math.round(free/1048576),
                             usedPct: total > 0 ? Math.round((1 - free/total) * 100) : 0 };
                } catch { return null; }
            })(),
        };

        // ---- CPU% (cheap, sync, always works) ----
        try { out.cpu = sampleCpuPct(); } catch {}

        // ---- nvidia-smi: CACHED AND ASYNC. NEVER SPAWNED ON THE REQUEST PATH. ----
        //
        // v3476 -- *** THIS WAS execFileSync AND IT BLOCKED THE WHOLE ENGINE FOR TWO MINUTES AT A TIME ON
        // KEITH'S WINDOWS BOX. *** From his boot log: event loop blocked 57s, 84s, 105s, then 129s, growing --
        // and /system/stats took 129715ms while /ui/stateOrb.js "took" 105950ms and /tools/ship/pageSections.mjs
        // 105807ms. THOSE STATIC FILES ARE FOUR KILOBYTES. THEY DID NOT TAKE A HUNDRED SECONDS, THEY WAITED
        // BEHIND THIS CALL -- a synchronous spawn stops the event loop, so every request on the box queues.
        //
        // THE `timeout: 1500` DID NOT SAVE IT, AND THAT IS THE TRAP: execFileSync's timeout bounds how long the
        // CHILD may RUN, not how long process CREATION may take. On Windows, with antivirus scanning a spawn,
        // a driver in a bad state after a reboot, and eight old version folders being deleted by a detached
        // worker, creating the process is itself the slow part -- and no timeout covers it.
        //
        // *** AND IT WAS THE GAUGES' OWN ENDPOINT, WHICH IS WHY THE ONE THING THAT NEVER FILLED IN WAS THE
        // GAUGES. The page asks /system/stats to draw CPU and RAM; that request was the one being blocked by
        // its own GPU probe. It also explains the unsorted Arriving Pages: pageSections.mjs is the module that
        // GROUPS them and it arrived 105 seconds late, so the list rendered ungrouped. ***
        //
        // The reading is now refreshed by a background async probe and the request serves whatever is cached.
        // A STALE GPU NUMBER IS BETTER THAN A STALLED ENGINE, and `gpuAgeMs` says how stale so nobody has to
        // guess.
        out.gpu = _gpuCache.value;
        out.gpuAgeMs = _gpuCache.at ? Date.now() - _gpuCache.at : null;
        if (_gpuCache.error) out.gpuError = _gpuCache.error;
        out.gpuUtilSource = (_gpuCache.value && _gpuCache.value.source) || null;   // v3771 -- WHICH reader produced the number (nvidia-smi | ioreg | typeperf | amd-sysfs), so a stuck reader is visible not trusted
        _refreshGpuAsync();
        // v3744/v3771 -- the util% probe now sweeps per-platform UNPRIVILEGED readers (ioreg/typeperf/sysfs), not
        // just nvidia-smi, so a Mac/AMD/Intel box can now light the GPU dial too. It still comes back empty when
        // no reader answers (e.g. a macOS build whose ioreg does not expose the util key, where only the opt-in
        // privileged powermetrics path would). In THAT case a GPU is still present -- we just cannot read its
        // GPU, report it as PRESENT with a named accel and utilPct:null. The gauge still shows "-" for the
        // number (honest: util is unknown, not zero), but out.gpuPresent/out.gpu.name let any consumer say
        // "GPU: <name>" instead of "not found". A utilization number is NOT invented here.
        if (!out.gpu && _capsGpuName()) {
            out.gpu = { name: _capsGpuName(), accel: _capsGpuAccelName(), present: true, utilPct: null,
                        note: "GPU present; live utilization % is not exposed on this platform without a privileged probe" };
        }
        out.gpuPresent = !!(out.gpu && (out.gpu.present || Number.isFinite(out.gpu.utilPct))) || !!_capsGpuName();

        // ---- Ollama /api/ps ----
        let finished = false;
        const finish = () => {
            if (finished) return;
            finished = true;
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(out));
        };
        // Round 170 — chained probe: Ollama → ComfyUI → finish.
        // Both have ~1.5s timeouts, so worst-case we hold the request
        // for 3 seconds. The panel polls every 2s, so we extend the
        // poll interval slightly when ComfyUI is enabled.
        const probeComfyUI = () => {
            try {
                const reqC = http.request({
                    host: "127.0.0.1", port: 8188, path: "/system_stats",
                    method: "GET", timeout: 1500,
                }, (rC) => {
                    let body = "";
                    rC.on("data", c => body += c);
                    rC.on("end", () => {
                        try {
                            const j = JSON.parse(body);
                            if (j?.system) {
                                out.comfyui = {
                                    reachable: true,
                                    comfyui_version: j.system.comfyui_version || null,
                                    ram_total_gb: j.system.ram_total
                                        ? +(j.system.ram_total / 1e9).toFixed(1) : null,
                                    ram_free_gb:  j.system.ram_free
                                        ? +(j.system.ram_free  / 1e9).toFixed(1) : null,
                                };
                            }
                        } catch {}
                        finish();
                    });
                    rC.on("error", finish);
                });
                reqC.on("error", () => { out.comfyui = { reachable: false }; finish(); });
                reqC.on("timeout", () => { reqC.destroy(); out.comfyui = { reachable: false }; finish(); });
                reqC.end();
            } catch { out.comfyui = { reachable: false }; finish(); }
        };
        try {
            const _ohp = _ollamaHostPort();
            const req2 = http.request({
                host: _ohp.host, port: _ohp.port, path: "/api/ps",
                method: "GET", timeout: 1500,
            }, (r2) => {
                let body = "";
                r2.on("data", c => body += c);
                r2.on("end", () => {
                    try {
                        const ollamaPs = JSON.parse(body);
                        if (ollamaPs?.models) {
                            out.ollamaModels = ollamaPs.models.map(m => ({
                                name: m.name || m.model,
                                size: m.size || 0,
                                size_vram: m.size_vram ?? 0,
                                on_gpu: (m.size_vram ?? 0) > 0,
                                expires_at: m.expires_at || null,
                            }));
                        }
                    } catch {}
                    probeComfyUI();
                });
                r2.on("error", probeComfyUI);
            });
            req2.on("error", probeComfyUI);
            req2.on("timeout", () => { req2.destroy(); probeComfyUI(); });
            req2.end();
        } catch { probeComfyUI(); }
        return;
    }
    return NEXT;
};
