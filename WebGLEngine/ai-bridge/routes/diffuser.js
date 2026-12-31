// WebGLEngine/ai-bridge/routes/diffuser.js -- 2026-12-30 -- /diffuser ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 2 places, so there are 2 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { fs, isPidAlive, live, path }) {

    // ---------------------------------------------------------------
    // Round 163 — OllamaDiffuser spawn control from the engine UI.
    //
    // GET  /diffuser/config  → reads C:\Users\<user>\.ollamadiffuser\config.json
    //                          and the registry of installed model dirs, returns
    //                          { port, host, models: [name, ...], current }
    // POST /diffuser/launch  → spawn `ollamadiffuser run <model>` hidden
    //                          body: { model: "stable-diffusion-1.5"|"flux.1-..." }
    // POST /diffuser/stop    → kill the tracked PID
    // GET  /diffuser/state   → { running: bool, pid: number|null, model: string|null }
    // GET  /diffuser/log     → recent stdout/stderr ring (like /kpop/log-history)
    //
    // Motivation: there's no doc on getting the diffuser running. The
    // engine UI gets a "Start Diffuser" button that does the right
    // thing for Windows (incl. the python-store-installed exe path).
    // ---------------------------------------------------------------
    if (req.method === "GET" && req.url === "/diffuser/config") {
        try {
            const home = process.env.USERPROFILE || process.env.HOME || "";
            const cfgPath = path.join(home, ".ollamadiffuser", "config.json");
            let cfg = null;
            if (fs.existsSync(cfgPath)) {
                try { cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8")); } catch {}
            }
            // Walk models dir to list installed packages
            const modelsDir = path.join(home, ".ollamadiffuser", "models");
            let models = [];
            if (fs.existsSync(modelsDir)) {
                try {
                    models = fs.readdirSync(modelsDir, { withFileTypes: true })
                        .filter(d => d.isDirectory())
                        .map(d => d.name)
                        .filter(n => !n.startsWith("."));
                } catch {}
            }
            const port = cfg?.server?.port ?? 9000;
            const host = cfg?.server?.host ?? "localhost";
            const current = cfg?.current_model ?? cfg?.loaded_model ?? null;
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({
                ok: true,
                port, host, models, current,
                running: live.diffuserPid && isPidAlive(live.diffuserPid) ? true : false,
                spawnedModel: live.diffuserModel,
                pid: live.diffuserPid || null,
            }));
        } catch (e) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: String(e.message || e) }));
        }
        return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { diffuserLogBuffer, fs, isPidAlive, live, path, pushDiffuserLog }) {
    if (req.method === "POST" && req.url === "/diffuser/launch") {
        if (live.diffuserPid && isPidAlive(live.diffuserPid)) {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, pid: live.diffuserPid, model: live.diffuserModel, note: "already running" }));
            return;
        }
        let body = "";
        req.on("data", c => body += c);
        req.on("end", () => {
            let model = "stable-diffusion-1.5";
            try {
                const j = body ? JSON.parse(body) : {};
                if (j.model && typeof j.model === "string") model = j.model;
            } catch {}
            // Locate ollamadiffuser executable. On Windows, the Python-store
            // install path is the most common; fall back to PATH. v677 — also
            // check ComfyUI portable embedded-Python paths (where users who
            // pip-install via the embedded Python end up putting it). Path
            // canonical from a user's actual install:
            //   C:\VoxelBAK\ComfyUI_windows_portable\python_embeded\Scripts\ollamadiffuser.exe
            const home = process.env.USERPROFILE || process.env.HOME || "";
            const comfyRoot = process.env.COMFYUI_ROOT || "C:\\VoxelBAK\\ComfyUI_windows_portable";
            const candidates = [
                // ComfyUI portable embedded Python (Keith's setup + similar)
                path.join(comfyRoot, "python_embeded", "Scripts", "ollamadiffuser.exe"),
                path.join(comfyRoot, "python_embedded", "Scripts", "ollamadiffuser.exe"),  // alt spelling
                // Also probe C:\ and D:\ for the common ComfyUI_windows_portable folder
                "C:\\ComfyUI_windows_portable\\python_embeded\\Scripts\\ollamadiffuser.exe",
                "D:\\ComfyUI_windows_portable\\python_embeded\\Scripts\\ollamadiffuser.exe",
                // Python-store install
                path.join(home, "AppData", "Local", "Packages",
                    "PythonSoftwareFoundation.Python.3.12_qbz5n2kfra8p0",
                    "LocalCache", "local-packages", "Python312", "Scripts",
                    "ollamadiffuser.exe"),
                // Also try 3.11 + 3.13 in same store layout
                path.join(home, "AppData", "Local", "Packages",
                    "PythonSoftwareFoundation.Python.3.11_qbz5n2kfra8p0",
                    "LocalCache", "local-packages", "Python311", "Scripts",
                    "ollamadiffuser.exe"),
                path.join(home, "AppData", "Local", "Packages",
                    "PythonSoftwareFoundation.Python.3.13_qbz5n2kfra8p0",
                    "LocalCache", "local-packages", "Python313", "Scripts",
                    "ollamadiffuser.exe"),
                // pip install --user
                path.join(home, "AppData", "Roaming", "Python", "Python312", "Scripts", "ollamadiffuser.exe"),
                "ollamadiffuser.exe",   // PATH fallback
                "ollamadiffuser",       // POSIX fallback
            ];
            const exe = candidates.find(p => {
                try { return fs.existsSync(p); } catch { return false; }
            }) || candidates[candidates.length - 2];   // try PATH

            try {
                const { spawn } = require("child_process");
                const child = spawn(exe, ["run", model], {
                    stdio: ["ignore", "pipe", "pipe"],
                    windowsHide: true,
                });
                live.diffuserPid    = child.pid;
                live.diffuserChild  = child;
                live.diffuserModel  = model;
                pushDiffuserLog("system", `spawned PID ${child.pid}: ${exe} run ${model}`);

                let pendingOut = "";
                child.stdout.on("data", (chunk) => {
                    pendingOut += chunk.toString("utf8");
                    let i;
                    while ((i = pendingOut.indexOf("\n")) !== -1) {
                        const line = pendingOut.slice(0, i).replace(/\r$/, "");
                        pendingOut = pendingOut.slice(i + 1);
                        if (line) pushDiffuserLog("stdout", line);
                    }
                });
                let pendingErr = "";
                child.stderr.on("data", (chunk) => {
                    pendingErr += chunk.toString("utf8");
                    let i;
                    while ((i = pendingErr.indexOf("\n")) !== -1) {
                        const line = pendingErr.slice(0, i).replace(/\r$/, "");
                        pendingErr = pendingErr.slice(i + 1);
                        if (line) pushDiffuserLog("stderr", line);
                    }
                });
                child.on("exit", (code, signal) => {
                    pushDiffuserLog("system", `[child exited code=${code} signal=${signal ?? "-"}]`);
                    if (live.diffuserPid === child.pid) {
                        live.diffuserPid = null;
                        live.diffuserChild = null;
                        live.diffuserModel = null;
                    }
                });
                child.on("error", (e) => {
                    pushDiffuserLog("system", `[spawn error: ${e.message}]`);
                });
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true, pid: child.pid, model, exe }));
            } catch (e) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: String(e.message || e), exe }));
            }
        });
        return;
    }
    if (req.method === "POST" && req.url === "/diffuser/stop") {
        if (!live.diffuserPid || !isPidAlive(live.diffuserPid)) {
            live.diffuserPid = null;
            live.diffuserChild = null;
            live.diffuserModel = null;
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, note: "not running" }));
            return;
        }
        try {
            const pid = live.diffuserPid;
            // Diffuser is a Python process; kill its tree on Windows
            if (process.platform === "win32") {
                require("child_process").exec(`taskkill /pid ${pid} /T /F`, () => {});
            } else {
                try { process.kill(pid); } catch {}
            }
            pushDiffuserLog("system", `stop requested for PID ${pid}`);
            live.diffuserPid = null;
            live.diffuserChild = null;
            live.diffuserModel = null;
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, killed: pid }));
        } catch (e) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: String(e.message || e) }));
        }
        return;
    }
    if (req.method === "GET" && req.url === "/diffuser/state") {
        const running = !!(live.diffuserPid && isPidAlive(live.diffuserPid));
        if (!running) { live.diffuserPid = null; live.diffuserChild = null; live.diffuserModel = null; }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ running, pid: live.diffuserPid || null, model: live.diffuserModel || null }));
        return;
    }
    if (req.method === "GET" && req.url === "/diffuser/log") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ lines: diffuserLogBuffer }));
        return;
    }
    // v699 — /diffuser/generate. Proxies a prompt to OllamaDiffuser's
    // /api/generate (canonical endpoint per the OllamaDiffuser README:
    // POST http://localhost:<port>/api/generate with {"prompt":"..."}
    // returns raw PNG bytes). The engine wraps this so the browser can
    // make a same-origin POST that gets the PNG back as base64 data URLs.
    //
    // Body: {
    //   prompt:  string (required)
    //   seed:    int (optional; per-frame seed offset added when frames>1)
    //   width:   int (optional, default 512)
    //   height:  int (optional, default 512)
    //   steps:   int (optional)
    //   frames:  int (optional, default 1)
    // }
    //
    // Response: { ok, images: [data_url, ...], width, height, took_ms }
    // OR { ok:false, error: "..." }
    //
    // NOTE: pre-requires the diffuser to be running (POST /diffuser/launch
    // first). The handler does NOT auto-launch — gives the caller a clear
    // error so they can wire the launch separately if needed.
    if (req.method === "POST" && req.url === "/diffuser/generate") {
        let body = "";
        req.on("data", c => body += c);
        req.on("end", async () => {
            const reply = (obj, code = 200) => {
                res.writeHead(code, { "Content-Type": "application/json" });
                res.end(JSON.stringify(obj));
            };
            let j;
            try { j = body ? JSON.parse(body) : {}; }
            catch { return reply({ ok: false, error: "bad JSON body" }, 400); }
            const prompt = String(j.prompt || "").trim();
            if (!prompt) return reply({ ok: false, error: "prompt required" }, 400);
            if (!live.diffuserPid || !isPidAlive(live.diffuserPid)) {
                return reply({ ok: false, error: "diffuser not running — POST /diffuser/launch first" }, 503);
            }
            // Resolve the diffuser's port from its config file (same pattern
            // as /diffuser/config does).
            let port = 9000;
            try {
                const home = process.env.USERPROFILE || process.env.HOME || "";
                const cfgPath = path.join(home, ".ollamadiffuser", "config.json");
                if (fs.existsSync(cfgPath)) {
                    const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
                    port = cfg?.server?.port ?? 9000;
                }
            } catch {}

            const frames    = Math.max(1, Math.min(parseInt(j.frames, 10) || 1, 16));
            const baseSeed  = parseInt(j.seed, 10) || Math.floor(Math.random() * 100000);
            const width     = parseInt(j.width, 10)  || 512;
            const height    = parseInt(j.height, 10) || 512;
            const steps     = parseInt(j.steps, 10)  || undefined;
            const tStart    = Date.now();
            // v700 — inter-frame consistency. If referenceImage is supplied
            // (as a data: URL or raw base64 PNG), route every frame through
            // OllamaDiffuser's /api/generate/img2img instead of /api/generate.
            // strength: 0 = ignore prompt (clone reference), 1 = ignore
            // reference. ~0.55 keeps the style + composition but varies
            // details — the right zone for "frames of the same character".
            const referenceImage = j.referenceImage || null;
            const strength       = j.strength != null ? Math.max(0, Math.min(1, parseFloat(j.strength))) : 0.55;
            // v700 — when chainFromFirst is set + referenceImage is absent,
            // we generate frame 1 plain, then use frame 1 as the reference
            // for frames 2..N. This is the "consistency" mode the sprite
            // pipeline uses by default.
            const chainFromFirst = j.chainFromFirst === true;

            const http = require("http");

            // Plain text-to-image call (same as v699)
            const httpGenerate = (seedOff) => new Promise((resolve, reject) => {
                const payload = JSON.stringify({
                    prompt,
                    seed: baseSeed + seedOff,
                    width, height,
                    ...(steps ? { num_inference_steps: steps } : {}),
                });
                const r = http.request({
                    hostname: "localhost", port,
                    path: "/api/generate",
                    method: "POST",
                    headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) },
                    timeout: 180_000,
                }, (resp) => {
                    const chunks = [];
                    resp.on("data", c => chunks.push(c));
                    resp.on("end", () => {
                        if (resp.statusCode !== 200) {
                            return reject(new Error(`diffuser returned ${resp.statusCode}: ${Buffer.concat(chunks).toString("utf8").slice(0, 200)}`));
                        }
                        const png = Buffer.concat(chunks);
                        if (png.length < 8 || png[0] !== 0x89 || png[1] !== 0x50) {
                            return reject(new Error("diffuser returned non-PNG: " + png.toString("utf8").slice(0, 200)));
                        }
                        resolve(png);
                    });
                });
                r.on("error", reject); r.on("timeout", () => { r.destroy(); reject(new Error("diffuser timeout (180s)")); });
                r.write(payload); r.end();
            });

            // Image-to-image call (v700). OllamaDiffuser uses
            // multipart/form-data per its README:
            //   curl -X POST http://localhost:8000/api/generate/img2img
            //     -F "prompt=oil painting style" -F "strength=0.75" -F "image=@input.png"
            const httpImg2Img = (seedOff, refPngBuf) => new Promise((resolve, reject) => {
                const boundary = "----voxelEngine" + Math.random().toString(36).slice(2);
                const parts = [];
                const fields = {
                    prompt, strength: String(strength),
                    seed: String(baseSeed + seedOff),
                    width: String(width), height: String(height),
                    ...(steps ? { num_inference_steps: String(steps) } : {}),
                };
                for (const [k, v] of Object.entries(fields)) {
                    parts.push(Buffer.from(
                        `--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`
                    ));
                }
                parts.push(Buffer.from(
                    `--${boundary}\r\nContent-Disposition: form-data; name="image"; filename="ref.png"\r\nContent-Type: image/png\r\n\r\n`
                ));
                parts.push(refPngBuf);
                parts.push(Buffer.from(`\r\n--${boundary}--\r\n`));
                const body = Buffer.concat(parts);
                const r = http.request({
                    hostname: "localhost", port,
                    path: "/api/generate/img2img",
                    method: "POST",
                    headers: {
                        "Content-Type": `multipart/form-data; boundary=${boundary}`,
                        "Content-Length": body.length,
                    },
                    timeout: 240_000,
                }, (resp) => {
                    const chunks = [];
                    resp.on("data", c => chunks.push(c));
                    resp.on("end", () => {
                        if (resp.statusCode !== 200) {
                            return reject(new Error(`diffuser img2img ${resp.statusCode}: ${Buffer.concat(chunks).toString("utf8").slice(0, 200)}`));
                        }
                        const png = Buffer.concat(chunks);
                        if (png.length < 8 || png[0] !== 0x89 || png[1] !== 0x50) {
                            return reject(new Error("img2img returned non-PNG: " + png.toString("utf8").slice(0, 200)));
                        }
                        resolve(png);
                    });
                });
                r.on("error", reject); r.on("timeout", () => { r.destroy(); reject(new Error("img2img timeout (240s)")); });
                r.write(body); r.end();
            });

            // Decode a data: URL or raw base64 into Buffer
            function decodeRefPng(input) {
                if (!input) return null;
                const s = String(input);
                const m = s.match(/^data:image\/png;base64,(.+)$/);
                return Buffer.from(m ? m[1] : s, "base64");
            }

            try {
                const images = [];
                let chainRefPng = referenceImage ? decodeRefPng(referenceImage) : null;
                for (let i = 0; i < frames; i++) {
                    let pngBuf;
                    if (chainRefPng) {
                        // Have a reference (either user-supplied or first-frame chained)
                        pngBuf = await httpImg2Img(i, chainRefPng);
                    } else {
                        pngBuf = await httpGenerate(i);
                    }
                    images.push("data:image/png;base64," + pngBuf.toString("base64"));
                    // After frame 1, chain subsequent frames off it if requested
                    if (chainFromFirst && !chainRefPng && i === 0) {
                        chainRefPng = pngBuf;
                    }
                }
                reply({ ok: true, images, width, height, took_ms: Date.now() - tStart, seed: baseSeed,
                        consistency: chainFromFirst ? "chained" : (referenceImage ? "reference" : "off") });
            } catch (e) {
                reply({ ok: false, error: String(e.message || e), took_ms: Date.now() - tStart }, 502);
            }
        });
        return;
    }
    return NEXT;
};
