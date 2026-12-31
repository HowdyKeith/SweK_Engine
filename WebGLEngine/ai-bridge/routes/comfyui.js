// WebGLEngine/ai-bridge/routes/comfyui.js -- 2026-12-30 -- /comfyui ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 4 places, so there are 4 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _comfyuiCandidates, _comfyuiHost, _resolveComfyuiInstall, comfyuiLogBuffer, httpJson, isPidAlive, live, pushComfyuiLog }) {

    if (req.method === "GET" && req.url === "/comfyui/queue") {
        // v1672 — render-queue snapshot for the server.html render row. Proxies ComfyUI's own /queue (+ /history for a
        // cumulative "done" count). Cheap when ComfyUI is down (we short-circuit on the tracked pid).
        const alive = !!(live.comfyuiPid && isPidAlive(live.comfyuiPid));
        if (!alive) { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true, alive: false, running: 0, pending: 0, done: 0 })); return; }
        const _ch = _comfyuiHost(), _cbase = "http://" + _ch.host + ":" + _ch.port;
        httpJson(_cbase + "/queue", "GET", null, (e1, c1, raw1) => {
            let running = 0, pending = 0;
            try { const q = JSON.parse(raw1 || "{}"); running = (q.queue_running || []).length; pending = (q.queue_pending || []).length; } catch {}
            httpJson(_cbase + "/history", "GET", null, (e2, c2, raw2) => {
                let done = 0;
                try { const h = JSON.parse(raw2 || "{}"); done = (h && typeof h === "object") ? Object.keys(h).length : 0; } catch {}
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true, alive: true, running, pending, done }));
            });
        });
        return;
    }
    if (req.method === "POST" && req.url === "/comfyui/queue/clear") {
        const alive = !!(live.comfyuiPid && isPidAlive(live.comfyuiPid));
        if (!alive) { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "comfyui not running" })); return; }
        const _ch = _comfyuiHost();
        httpJson("http://" + _ch.host + ":" + _ch.port + "/queue", "POST", { clear: true }, (e, c) => {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: !e && (c === 200 || c === 204), code: c || 0 }));
        });
        return;
    }
    if (req.method === "GET" && req.url === "/comfyui/state") {
        const inst = _resolveComfyuiInstall(live.comfyuiInstallPath);
        const running = !!(live.comfyuiPid && isPidAlive(live.comfyuiPid));
        if (!running) { live.comfyuiPid = null; live.comfyuiChild = null; }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({
            running,
            pid: live.comfyuiPid || null,
            installPath: inst?.root || null,
            installed: !!inst,
            launcher: inst?.bat || null,
            launcherKind: inst?.kind || null,
        }));
        return;
    }

    if (req.method === "POST" && req.url === "/comfyui/launch") {
        if (live.comfyuiPid && isPidAlive(live.comfyuiPid)) {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, pid: live.comfyuiPid, note: "already running" }));
            return;
        }
        let body = "";
        let _launchMode = null;
        req.on("data", c => body += c);
        req.on("end", () => {
            let override = null;
            try {
                const j = body ? JSON.parse(body) : {};
                if (j.installPath && typeof j.installPath === "string") override = j.installPath;
                if (j.mode === "cpu") _launchMode = "cpu";
            } catch {}
            const inst = _resolveComfyuiInstall(override, _launchMode);
            if (!inst) {
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({
                    ok: false,
                    error: "comfyui_not_installed",
                    note: "no run_nvidia_gpu.bat or run_cpu.bat found in any candidate path",
                    triedPaths: override ? [override, ..._comfyuiCandidates()] : _comfyuiCandidates(),
                }));
                return;
            }
            try {
                const { spawn } = require("child_process");
                // .bat files need shell:true on Windows. Set cwd to the
                // install root so ComfyUI finds its bundled python_embeded.
                const child = spawn(inst.bat, [], {
                    cwd: inst.root,
                    stdio: ["ignore", "pipe", "pipe"],
                    windowsHide: true,
                    shell: true,
                });
                live.comfyuiPid = child.pid;
                live.comfyuiChild = child;
                live.comfyuiInstallPath = inst.root;
                pushComfyuiLog("system", `spawned PID ${child.pid}: ${inst.bat} (${inst.kind})`);

                let pendingOut = "";
                child.stdout.on("data", (chunk) => {
                    pendingOut += chunk.toString("utf8");
                    let i;
                    while ((i = pendingOut.indexOf("\n")) !== -1) {
                        const line = pendingOut.slice(0, i).replace(/\r$/, "");
                        pendingOut = pendingOut.slice(i + 1);
                        if (line) pushComfyuiLog("stdout", line);
                    }
                });
                let pendingErr = "";
                child.stderr.on("data", (chunk) => {
                    pendingErr += chunk.toString("utf8");
                    let i;
                    while ((i = pendingErr.indexOf("\n")) !== -1) {
                        const line = pendingErr.slice(0, i).replace(/\r$/, "");
                        pendingErr = pendingErr.slice(i + 1);
                        if (line) pushComfyuiLog("stderr", line);
                    }
                });
                child.on("exit", (code, signal) => {
                    pushComfyuiLog("system", `[child exited code=${code} signal=${signal ?? "-"}]`);
                    if (live.comfyuiPid === child.pid) {
                        live.comfyuiPid = null;
                        live.comfyuiChild = null;
                    }
                });
                child.on("error", (e) => {
                    pushComfyuiLog("system", `[spawn error: ${e.message}]`);
                });
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({
                    ok: true,
                    pid: child.pid,
                    installPath: inst.root,
                    launcher: inst.bat,
                    launcherKind: inst.kind,
                }));
            } catch (e) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: String(e.message || e) }));
            }
        });
        return;
    }

    if (req.method === "POST" && req.url === "/comfyui/stop") {
        if (!live.comfyuiPid || !isPidAlive(live.comfyuiPid)) {
            live.comfyuiPid = null;
            live.comfyuiChild = null;
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, note: "not running" }));
            return;
        }
        try {
            const pid = live.comfyuiPid;
            if (process.platform === "win32") {
                require("child_process").exec(`taskkill /pid ${pid} /T /F`, () => {});
            } else {
                try { process.kill(pid); } catch {}
            }
            pushComfyuiLog("system", `stop requested for PID ${pid}`);
            live.comfyuiPid = null;
            live.comfyuiChild = null;
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, killed: pid }));
        } catch (e) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: String(e.message || e) }));
        }
        return;
    }

    if (req.method === "GET" && req.url === "/comfyui/log") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ lines: comfyuiLogBuffer }));
        return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { _comfyuiHost, _readWorkflow, _workflowsDir, fs }) {

    if (req.method === "GET" && req.url === "/comfyui/mesh-gen/workflows") {
        const dir = _workflowsDir();
        let workflows = [];
        try {
            if (fs.existsSync(dir)) {
                workflows = fs.readdirSync(dir)
                    .filter(f => f.endsWith(".json"))
                    .map(f => f.slice(0, -5));
            }
        } catch {}
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, workflows }));
        return;
    }

    if (req.method === "POST" && req.url === "/comfyui/mesh-gen") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 32*1024*1024) req.destroy(); });
        req.on("end", () => {
            (async () => {
                const reply = (obj, code = 200) => {
                    if (res.headersSent) return;
                    res.writeHead(code, { "Content-Type": "application/json" });
                    res.end(JSON.stringify(obj));
                };
                let j;
                try { j = JSON.parse(body || "{}"); }
                catch { return reply({ ok: false, error: "bad JSON" }, 400); }

                const workflowName = String(j.workflow || "").trim();
                const image = String(j.image || "");
                if (!workflowName) return reply({ ok: false, error: "workflow name required" }, 400);
                if (!image) return reply({ ok: false, error: "image required" }, 400);

                const workflow = _readWorkflow(workflowName);
                if (!workflow) {
                    return reply({ ok: false, error: `workflow not found: ${workflowName} (drop a JSON export into ai-bridge/comfyui-workflows/)` }, 404);
                }

                // Decode the image
                const m = image.match(/^data:image\/(png|jpe?g|webp);base64,(.+)$/);
                if (!m) return reply({ ok: false, error: "image must be a data:image/... URL" }, 400);
                const ext = m[1] === "jpg" ? "jpeg" : m[1];
                const imgBuf = Buffer.from(m[2], "base64");
                const filename = `mesh-gen-${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;

                const cy = _comfyuiHost();
                const http = require("http");

                // Step 1 — upload the image to ComfyUI via multipart POST
                // to /upload/image. We construct the multipart body by
                // hand (no extra dep) since busboy/multer would be overkill.
                const boundary = "----vebridge" + Math.random().toString(36).slice(2);
                const pre = Buffer.from(
                    `--${boundary}\r\n` +
                    `Content-Disposition: form-data; name="image"; filename="${filename}"\r\n` +
                    `Content-Type: image/${ext}\r\n\r\n`, "utf8");
                const post = Buffer.from(`\r\n--${boundary}--\r\n`, "utf8");
                const multipart = Buffer.concat([pre, imgBuf, post]);

                const uploadResp = await new Promise((resolve) => {
                    const r = http.request({
                        host: cy.host, port: cy.port, path: "/upload/image",
                        method: "POST",
                        headers: {
                            "Content-Type": `multipart/form-data; boundary=${boundary}`,
                            "Content-Length": multipart.length,
                        }, timeout: 15000,
                    }, (resp) => {
                        let buf = "";
                        resp.on("data", c => buf += c);
                        resp.on("end", () => resolve({ status: resp.statusCode, body: buf }));
                    });
                    r.on("error", (e) => resolve({ status: 0, body: String(e.message) }));
                    r.on("timeout", () => { r.destroy(); resolve({ status: 0, body: "upload timeout" }); });
                    r.write(multipart);
                    r.end();
                });
                if (!uploadResp || uploadResp.status >= 300) {
                    return reply({ ok: false, error: `ComfyUI upload failed: HTTP ${uploadResp.status} ${uploadResp.body.slice(0,200)}` }, 502);
                }
                // Response: { name: "<filename>", subfolder: "", type: "input" }
                let uploadJson = {};
                try { uploadJson = JSON.parse(uploadResp.body); } catch {}
                const uploadedName = uploadJson.name || filename;

                // Step 2 — patch the workflow's LoadImage node(s) to
                // point at the uploaded file. We walk every node and
                // replace inputs.image where the class_type matches one
                // of the known image-loader names.
                const IMAGE_LOADERS = new Set([
                    "LoadImage", "LoadImage|pysssss", "LoadImageFromPath",
                    "Image Load", "WAS_LoadImage", "easy loadImage",
                ]);
                let patched = false;
                for (const nodeId of Object.keys(workflow)) {
                    const n = workflow[nodeId];
                    if (!n || typeof n !== "object") continue;
                    if (IMAGE_LOADERS.has(n.class_type) && n.inputs && typeof n.inputs.image === "string") {
                        n.inputs.image = uploadedName;
                        patched = true;
                    }
                }
                if (!patched) {
                    return reply({ ok: false, error: "workflow has no recognized image-loader node — add a LoadImage node and re-export" }, 400);
                }

                // Step 3 — submit the workflow
                const clientId = "vebridge-" + Math.random().toString(36).slice(2);
                const promptBody = JSON.stringify({ prompt: workflow, client_id: clientId });
                const submitResp = await new Promise((resolve) => {
                    const r = http.request({
                        host: cy.host, port: cy.port, path: "/prompt",
                        method: "POST",
                        headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(promptBody) },
                        timeout: 15000,
                    }, (resp) => {
                        let buf = "";
                        resp.on("data", c => buf += c);
                        resp.on("end", () => resolve({ status: resp.statusCode, body: buf }));
                    });
                    r.on("error", (e) => resolve({ status: 0, body: String(e.message) }));
                    r.on("timeout", () => { r.destroy(); resolve({ status: 0, body: "submit timeout" }); });
                    r.write(promptBody);
                    r.end();
                });
                if (!submitResp || submitResp.status >= 300) {
                    return reply({ ok: false, error: `ComfyUI submit failed: HTTP ${submitResp.status} ${submitResp.body.slice(0,500)}` }, 502);
                }
                let submitJson = {};
                try { submitJson = JSON.parse(submitResp.body); } catch {}
                const promptId = submitJson.prompt_id;
                if (!promptId) {
                    return reply({ ok: false, error: "no prompt_id in ComfyUI response: " + submitResp.body.slice(0,500) }, 502);
                }
                return reply({ ok: true, promptId, uploadedName, clientId });
            })().catch(err => {
                if (res.headersSent) return;
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: String(err.message || err) }));
            });
        });
        return;
    }

    // GET /comfyui/mesh-gen/<promptId> — status + outputs
    {
        const meshGenStatusMatch = req.method === "GET" && /^\/comfyui\/mesh-gen\/([a-zA-Z0-9_\-]+)$/.exec(req.url);
        if (meshGenStatusMatch) {
            const promptId = meshGenStatusMatch[1];
            const cy = _comfyuiHost();
            const http = require("http");
            const r = http.request({
                host: cy.host, port: cy.port, path: "/history/" + encodeURIComponent(promptId),
                method: "GET", timeout: 5000,
            }, (resp) => {
                let buf = "";
                resp.on("data", c => buf += c);
                resp.on("end", () => {
                    let history = {};
                    try { history = JSON.parse(buf); } catch {}
                    const entry = history[promptId];
                    if (!entry) {
                        res.writeHead(200, { "Content-Type": "application/json" });
                        return res.end(JSON.stringify({ ok: true, done: false, status: "pending" }));
                    }
                    // Outputs: walk every node's outputs, collect file
                    // references (any node with .gltf/.glb/.obj/.ply/.png/.jpg)
                    const outputs = [];
                    const outs = entry.outputs || {};
                    for (const nodeId of Object.keys(outs)) {
                        const o = outs[nodeId];
                        // Common shapes: o.gltf = [{filename,subfolder,type}], o.images, o.meshes
                        for (const key of Object.keys(o)) {
                            const arr = Array.isArray(o[key]) ? o[key] : [];
                            for (const f of arr) {
                                if (f && typeof f === "object" && f.filename) {
                                    outputs.push({
                                        nodeId, kind: key,
                                        filename: f.filename, subfolder: f.subfolder || "", type: f.type || "output",
                                        url: `/comfyui/proxy/view?filename=${encodeURIComponent(f.filename)}&subfolder=${encodeURIComponent(f.subfolder||"")}&type=${encodeURIComponent(f.type||"output")}`,
                                    });
                                }
                            }
                        }
                    }
                    res.writeHead(200, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({
                        ok: true, done: true, status: "complete",
                        outputs,
                        // Surface any error fields ComfyUI puts in the history entry
                        execution_error: entry?.status?.status_str === "error" ? entry.status : null,
                    }));
                });
            });
            r.on("error", (e) => {
                res.writeHead(502, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "ComfyUI unreachable: " + e.message }));
            });
            r.on("timeout", () => {
                r.destroy();
                res.writeHead(504, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "ComfyUI history timeout" }));
            });
            r.end();
            return;
        }
    }
    return NEXT;
};

exports.part3 = function (req, res, { _audioWorkflowsDir, _comfyuiHost, _resolveComfyuiInstall, fs, live, path }) {
    if (req.method === "GET" && req.url === "/comfyui/audio-gen/workflows") {
        const dir = _audioWorkflowsDir();
        let workflows = [];
        try { if (fs.existsSync(dir)) workflows = fs.readdirSync(dir).filter(f => f.endsWith(".json")).map(f => f.slice(0, -5)); } catch {}
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, workflows }));
        return;
    }
    if (req.method === "POST" && req.url === "/comfyui/audio-gen") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 4*1024*1024) req.destroy(); });
        req.on("end", () => {
            (async () => {
                const reply = (obj, code = 200) => { if (res.headersSent) return; res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(obj)); };
                let j; try { j = JSON.parse(body || "{}"); } catch { return reply({ ok: false, error: "bad JSON" }, 400); }
                const workflowName = String(j.workflow || "").trim();
                const prompt = String(j.prompt || "").slice(0, 4000);
                if (!workflowName) return reply({ ok: false, error: "workflow name required" }, 400);
                if (!prompt) return reply({ ok: false, error: "prompt required" }, 400);

                const dir = _audioWorkflowsDir();
                const safe = workflowName.replace(/[^a-z0-9_\-]/gi, "");
                const wfPath = path.join(dir, safe + ".json");
                if (!safe || !fs.existsSync(wfPath)) return reply({ ok: false, error: `workflow not found: ${workflowName} (drop a JSON export into ai-bridge/comfyui-audio-workflows/)` }, 404);
                let workflow; try { workflow = JSON.parse(fs.readFileSync(wfPath, "utf8")); } catch { return reply({ ok: false, error: "workflow JSON parse failed" }, 400); }

                // Inject the prompt: replace the __PROMPT__ token in any string input.
                let injected = false;
                for (const nodeId of Object.keys(workflow)) {
                    const n = workflow[nodeId];
                    if (!n || typeof n.inputs !== "object") continue;
                    for (const k of Object.keys(n.inputs)) {
                        if (typeof n.inputs[k] === "string" && n.inputs[k].includes("__PROMPT__")) {
                            n.inputs[k] = n.inputs[k].replace(/__PROMPT__/g, prompt);
                            injected = true;
                        }
                    }
                }
                if (!injected) return reply({ ok: false, error: "workflow has no __PROMPT__ token — put __PROMPT__ in your text node and re-export (see comfyui-audio-workflows/README.md)" }, 400);

                const cy = _comfyuiHost();
                const http = require("http");
                const clientId = "vebridge-" + Math.random().toString(36).slice(2);
                const promptBody = JSON.stringify({ prompt: workflow, client_id: clientId });
                const submitResp = await new Promise((resolve) => {
                    const r = http.request({ host: cy.host, port: cy.port, path: "/prompt", method: "POST",
                        headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(promptBody) }, timeout: 15000 },
                        (resp) => { let buf = ""; resp.on("data", c => buf += c); resp.on("end", () => resolve({ status: resp.statusCode, body: buf })); });
                    r.on("error", (e) => resolve({ status: 0, body: String(e.message) }));
                    r.on("timeout", () => { r.destroy(); resolve({ status: 0, body: "submit timeout" }); });
                    r.write(promptBody); r.end();
                });
                if (!submitResp || submitResp.status >= 300) return reply({ ok: false, error: `ComfyUI submit failed: HTTP ${submitResp.status} ${String(submitResp.body).slice(0,500)}` }, 502);
                let submitJson = {}; try { submitJson = JSON.parse(submitResp.body); } catch {}
                if (!submitJson.prompt_id) return reply({ ok: false, error: "no prompt_id in ComfyUI response: " + String(submitResp.body).slice(0,500) }, 502);
                return reply({ ok: true, promptId: submitJson.prompt_id, clientId });
            })().catch(err => { if (res.headersSent) return; res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(err.message || err) })); });
        });
        return;
    }
    {
        const audioStatusMatch = req.method === "GET" && /^\/comfyui\/audio-gen\/([a-zA-Z0-9_\-]+)$/.exec(req.url);
        if (audioStatusMatch) {
            const promptId = audioStatusMatch[1];
            const cy = _comfyuiHost();
            const http = require("http");
            const r = http.request({ host: cy.host, port: cy.port, path: "/history/" + encodeURIComponent(promptId), method: "GET", timeout: 5000 }, (resp) => {
                let buf = ""; resp.on("data", c => buf += c);
                resp.on("end", () => {
                    let history = {}; try { history = JSON.parse(buf); } catch {}
                    const entry = history[promptId];
                    if (!entry) { res.writeHead(200, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: true, done: false, status: "pending" })); }
                    const outputs = [];
                    const outs = entry.outputs || {};
                    for (const nodeId of Object.keys(outs)) {
                        const o = outs[nodeId];
                        for (const key of Object.keys(o)) {
                            const arr = Array.isArray(o[key]) ? o[key] : [];
                            for (const f of arr) {
                                if (f && typeof f === "object" && f.filename) {
                                    outputs.push({ nodeId, kind: key, filename: f.filename, subfolder: f.subfolder || "", type: f.type || "output",
                                        url: `/comfyui/proxy/view?filename=${encodeURIComponent(f.filename)}&subfolder=${encodeURIComponent(f.subfolder||"")}&type=${encodeURIComponent(f.type||"output")}` });
                                }
                            }
                        }
                    }
                    res.writeHead(200, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: true, done: true, status: "complete", outputs, execution_error: entry?.status?.status_str === "error" ? entry.status : null }));
                });
            });
            r.on("error", (e) => { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "ComfyUI unreachable: " + e.message })); });
            r.on("timeout", () => { r.destroy(); res.writeHead(504, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "ComfyUI history timeout" })); });
            r.end();
            return;
        }
    }
    if (req.method === "GET" && req.url.startsWith("/comfyui/proxy/view")) {
        const u = new URL(req.url, "http://localhost");
        const cy = _comfyuiHost();
        const http = require("http");
        const upstreamPath = "/view?" + u.searchParams.toString();
        const r = http.get({ host: cy.host, port: cy.port, path: upstreamPath, timeout: 30000 }, (resp) => {
            res.writeHead(resp.statusCode, resp.headers);
            resp.pipe(res);
        });
        r.on("error", (e) => {
            res.writeHead(502); res.end("ComfyUI unreachable: " + e.message);
        });
        return;
    }

    // Reads ComfyUI/user/comfyui.log directly from disk. This is the
    // canonical log file ComfyUI writes itself — much more complete
    // than what we capture from the spawned .bat's stdout (which only
    // covers the time since OUR launch). The bench surfaces the tail
    // of this file when the Trellis step fails so the user doesn't
    // have to open notepad and scroll.
    if (req.method === "GET" && req.url.startsWith("/comfyui/log/tail")) {
        try {
            const u = new URL(req.url, "http://x");
            const n = Math.max(1, Math.min(2000, parseInt(u.searchParams.get("n") || "200", 10)));
            // Discover log path. If a ComfyUI install was found, look
            // for user/comfyui.log under it. Fall back to canonical
            // VoxelBAK path the user mentioned.
            const inst = _resolveComfyuiInstall(live.comfyuiInstallPath);
            const candidates = [
                inst ? path.join(inst.root, "ComfyUI", "user", "comfyui.log") : null,
                "C:\\VoxelBAK\\ComfyUI_windows_portable\\ComfyUI\\user\\comfyui.log",
            ].filter(Boolean);
            const logPath = candidates.find(p => { try { return fs.existsSync(p); } catch { return false; } });
            if (!logPath) {
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "log_not_found", triedPaths: candidates }));
                return;
            }
            // Naive tail: read whole file, split. comfyui.log can grow
            // but stays a few MB typically; if it ever gets huge we'd
            // switch to a streaming read. Good enough for now.
            const raw = fs.readFileSync(logPath, "utf8");
            const lines = raw.split(/\r?\n/);
            const tail = lines.slice(Math.max(0, lines.length - n));
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({
                ok: true,
                path: logPath,
                totalLines: lines.length,
                returnedLines: tail.length,
                lines: tail,
            }));
        } catch (e) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: String(e.message || e) }));
        }
        return;
    }
    return NEXT;
};

exports.part4 = function (req, res, { http }) {

    // ---------------------------------------------------------------
    // Round 170 — ComfyUI proxy. The browser-side engine talks to
    // ComfyUI through /comfyui/* and we forward to 127.0.0.1:8188.
    // Why proxy instead of hitting ComfyUI directly: ComfyUI's default
    // install doesn't send CORS headers, so the engine's fetches get
    // blocked. With the proxy the engine sees a same-origin URL and
    // ComfyUI sees a request from localhost, no CORS involved.
    //
    // Supports: GET, POST, multipart/form-data (for image uploads).
    // The proxy streams the body in both directions so large GLB
    // responses don't get buffered into memory.
    // ---------------------------------------------------------------
    if (req.url.startsWith("/comfyui/") || req.url === "/comfyui") {
        // Strip the /comfyui prefix and forward to ComfyUI
        const upstreamPath = req.url.replace(/^\/comfyui/, "") || "/";
        const opts = {
            host:    process.env.COMFYUI_HOST || "127.0.0.1",
            port:    parseInt(process.env.COMFYUI_PORT || "8188", 10),
            method:  req.method,
            path:    upstreamPath,
            headers: { ...req.headers },
        };
        // Rewrite Host header so ComfyUI sees the right value (otherwise
        // it might reflect our origin which confuses some endpoints)
        opts.headers.host = `${opts.host}:${opts.port}`;
        // Round 181 — rewrite Origin and Referer to match the upstream
        // host. ComfyUI added an anti-DNS-rebind check that returns
        //   "request with non matching host and origin
        //    127.0.0.1:8188 != localhost:8787, returning 403"
        // when the browser's Origin (http://localhost:8787) doesn't
        // match the Host we forward (127.0.0.1:8188). Rewriting Origin
        // to the upstream's own scheme+host+port makes the check pass.
        // Same logic for Referer since some routes consult it too.
        const upstreamOrigin = `http://${opts.host}:${opts.port}`;
        opts.headers.origin  = upstreamOrigin;
        if (opts.headers.referer) {
            opts.headers.referer = opts.headers.referer.replace(
                /^https?:\/\/[^/]+/, upstreamOrigin);
        }
        // Strip headers that don't make sense when proxying
        delete opts.headers["connection"];
        delete opts.headers["upgrade"];

        const proxyReq = http.request(opts, (proxyRes) => {
            res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
            proxyRes.pipe(res, { end: true });
        });
        proxyReq.on("error", (e) => {
            // ComfyUI not running, network error, etc. Return JSON
            // so the client can render a clean error.
            if (!res.headersSent) {
                res.writeHead(502, { "Content-Type": "application/json" });
            }
            res.end(JSON.stringify({
                ok: false,
                error: "comfyui_unreachable",
                message: e.message,
                upstream: `${opts.host}:${opts.port}`,
            }));
        });
        // Pipe request body (multipart uploads etc.) straight through
        req.pipe(proxyReq, { end: true });
        return;
    }
    return NEXT;
};
