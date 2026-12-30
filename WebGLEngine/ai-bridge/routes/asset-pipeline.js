// WebGLEngine/ai-bridge/routes/asset-pipeline.js -- 2026-12-30 -- /asset-pipeline ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 3 places, so there are 3 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _assetPipelineConfig, _assetPipelineToolStatus, _loadAssetPipelineConfig, fs, path }) {

    // POST /asset-pipeline/voxelize-mesh
    //
    // Body: { meshPath: "C:/path/to/model.obj", dim?: 128 }
    //   OR: raw octet-stream upload (Content-Type: model/obj or
    //       application/octet-stream) — we write to a temp .obj first
    //
    // Returns: { ok, voxUrl: "/asset-pipeline/vox/vox_<id>.vox",
    //            tool: "cuda_voxelizer"|"mesh_to_vox",
    //            dim, durationMs }
    if (req.method === "POST" && req.url.startsWith("/asset-pipeline/voxelize-mesh")) {
        const cfg = _loadAssetPipelineConfig();
        try { if (!fs.existsSync(cfg.voxOutDir)) fs.mkdirSync(cfg.voxOutDir, { recursive: true }); } catch {}
        let body = "";
        let rawBuf = null;
        const isJsonBody = (req.headers["content-type"] || "").includes("json");
        req.on("data", (c) => {
            if (isJsonBody) body += c.toString();
            else {
                if (!rawBuf) rawBuf = Buffer.alloc(0);
                rawBuf = Buffer.concat([rawBuf, c]);
                if (rawBuf.length > 32 * 1024 * 1024) {
                    res.writeHead(413, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "mesh upload > 32MB" }));
                    req.destroy();
                }
            }
        });
        req.on("end", async () => {
            let inMeshPath = null;
            let dim = cfg.defaultDim;
            let payload = null;
            if (isJsonBody) {
                try { payload = JSON.parse(body); }
                catch {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "invalid JSON" }));
                    return;
                }
                inMeshPath = payload?.meshPath;
                dim = payload?.dim ?? dim;
                if (!inMeshPath || typeof inMeshPath !== "string") {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "meshPath required when body is JSON" }));
                    return;
                }
                if (!fs.existsSync(inMeshPath)) {
                    res.writeHead(404, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: `mesh not found: ${inMeshPath}` }));
                    return;
                }
            } else {
                if (!rawBuf || rawBuf.length === 0) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "empty upload" }));
                    return;
                }
                // Round 278 — octet-stream uploads can't carry JSON
                // fields, so dim + solid come via query string:
                // /asset-pipeline/voxelize-mesh?dim=128&solid=1
                try {
                    const q = new URL(req.url, "http://x").searchParams;
                    const qDim = parseInt(q.get("dim") ?? "", 10);
                    if (Number.isFinite(qDim) && qDim > 0) dim = qDim;
                } catch {}
                inMeshPath = path.join(cfg.voxOutDir, `mesh_${Date.now()}.obj`);
                try { fs.writeFileSync(inMeshPath, rawBuf); }
                catch (e) {
                    res.writeHead(500, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "write upload failed: " + e.message }));
                    return;
                }
            }
            const outName = `vox_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.vox`;
            const outPath = path.join(cfg.voxOutDir, outName);
            const t0 = Date.now();
            const { spawn } = require("child_process");
            // Round 278 — use the discovered tool paths from the
            // module-scope cache. Falls back to config-specified paths
            // when discovery missed something user knows about.
            const status = _assetPipelineToolStatus();
            const cudaExe = status.cuda_voxelizer.path || cfg.cudaVoxelizerExe;
            const m2vExe  = status.mesh_to_vox.path    || cfg.meshToVoxExe;
            // Round 278 — solid/surface toggle. cuda_voxelizer's
            // default is surface voxelization (just the shell). Pass
            // `solid: true` in the request body to flip on -solid
            // which fills the interior — better for "stamping a
            // dragon" (visible from any angle even if the player gets
            // inside) vs "tracing an outline."
            let wantSolid = (isJsonBody && payload?.solid === true);
            if (!isJsonBody) {
                try {
                    const q = new URL(req.url, "http://x").searchParams;
                    wantSolid = q.get("solid") === "1";
                } catch {}
            }
            // Try cuda_voxelizer first (fast, CUDA-accelerated)
            const tryCudaVoxelizer = () => new Promise((resolve) => {
                if (!cudaExe || !fs.existsSync(cudaExe)) {
                    resolve({ ok: false, reason: "cuda_voxelizer not found on PATH or configured location" });
                    return;
                }
                // cuda_voxelizer flags:
                //   -f <input>      input mesh
                //   -s <grid>       grid dimension
                //   -o <format>     output format (vox/binvox/obj/morton)
                //   -solid          fill interior (vs surface only)
                //   -thrust         use thrust backend if compiled in
                const args = ["-f", inMeshPath, "-s", String(dim), "-o", "vox"];
                if (wantSolid) args.push("-solid");
                const child = spawn(cudaExe, args, { cwd: cfg.voxOutDir });
                let stderr = "";
                let stdout = "";
                child.stderr.on("data", (d) => stderr += d.toString());
                child.stdout.on("data", (d) => stdout += d.toString());
                child.on("error", (err) => resolve({ ok: false, reason: err.message }));
                child.on("close", (code) => {
                    // cuda_voxelizer writes <inputname>_<grid>.vox in cwd.
                    const baseName = path.basename(inMeshPath, path.extname(inMeshPath));
                    const produced = path.join(cfg.voxOutDir, `${baseName}_${dim}.vox`);
                    if (fs.existsSync(produced)) {
                        try {
                            fs.renameSync(produced, outPath);
                            resolve({ ok: true, tool: "cuda_voxelizer", solid: wantSolid, exitCode: code });
                        } catch (e) {
                            resolve({ ok: false, reason: "rename failed: " + e.message });
                        }
                    } else {
                        const reason =
                            `output missing (exit ${code}); cmd=${path.basename(cudaExe)} ${args.join(" ")}; ` +
                            `stderr=${stderr.trim().slice(0, 240)}; stdout=${stdout.trim().slice(0, 120)}`;
                        resolve({ ok: false, reason });
                    }
                });
            });
            // MeshToVox fallback (Rust CLI, also CUDA-aware)
            const tryMeshToVox = () => new Promise((resolve) => {
                if (!m2vExe || !fs.existsSync(m2vExe)) {
                    resolve({ ok: false, reason: "mesh_to_vox not found on PATH or configured location" });
                    return;
                }
                const args = ["--f", inMeshPath, "--o", outPath, "--dim", String(dim)];
                const child = spawn(m2vExe, args);
                let stderr = "";
                child.stderr.on("data", (d) => stderr += d.toString());
                child.on("error", (err) => resolve({ ok: false, reason: err.message }));
                child.on("close", (code) => {
                    if (fs.existsSync(outPath)) resolve({ ok: true, tool: "mesh_to_vox", exitCode: code });
                    else resolve({ ok: false, reason: `output missing (exit ${code}); stderr=${stderr.trim().slice(0, 240)}` });
                });
            });
            // Round 279 — explicit tool selector. Three values:
            //   "auto" (default) — try cuda, fall back to m2v
            //   "cuda"            — only cuda_voxelizer (no fallback)
            //   "m2v"             — only mesh_to_vox    (no fallback)
            // Lets the benchmark force a specific tool so the head-to-
            // head comparison isn't muddied by silent fallback.
            let toolPick = "auto";
            if (isJsonBody && typeof payload?.tool === "string") {
                toolPick = payload.tool.toLowerCase();
            } else if (!isJsonBody) {
                try {
                    const q = new URL(req.url, "http://x").searchParams;
                    if (q.get("tool")) toolPick = q.get("tool").toLowerCase();
                } catch {}
            }
            if (!["auto", "cuda", "m2v"].includes(toolPick)) toolPick = "auto";

            let result;
            if (toolPick === "cuda") {
                result = await tryCudaVoxelizer();
            } else if (toolPick === "m2v") {
                result = await tryMeshToVox();
            } else {
                result = await tryCudaVoxelizer();
                if (!result.ok) result = await tryMeshToVox();
            }
            if (!result.ok) {
                res.writeHead(503, { "Content-Type": "application/json" });
                res.end(JSON.stringify({
                    ok: false,
                    error: `${toolPick === "auto" ? "no voxelizer succeeded" : `${toolPick} voxelizer failed`}`,
                    details: result.reason,
                    hint: "Set cudaVoxelizerExe or meshToVoxExe in asset-pipeline-config.json",
                }));
                return;
            }
            // v1725 — validate the produced .vox with the engine's own parser (now that we can read .vox). Best-effort:
            // a malformed/empty result is reported but never blocks the response. Adds voxelCount + grid dims so the
            // caller knows what it got before ingesting.
            let voxStats = null;
            try { const vp = await import("../../tools/voxelizePipeline.mjs"); voxStats = await vp.validateVoxFile(outPath); }
            catch (e) { voxStats = { ok: false, error: "validate skipped: " + (e && e.message) }; }
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({
                ok: true,
                voxUrl: `/asset-pipeline/vox/${outName}`,
                tool: result.tool,
                solid: result.solid ?? false,
                exitCode: result.exitCode ?? null,
                dim,
                voxelCount: voxStats && voxStats.voxelCount,
                gridDims: voxStats && voxStats.dims,
                valid: !!(voxStats && voxStats.ok),
                durationMs: Date.now() - t0,
            }));
        });
        return;
    }

    // GET /asset-pipeline/status — discovers (or returns cached) tool
    // availability so the engine UI can show which voxelizers are
    // ready before the user clicks a button. Returns:
    //   {
    //     cuda_voxelizer: { found, path, version, reason? },
    //     mesh_to_vox:    { found, path, version, reason? },
    //     comfyUrl, voxOutDir, checkedAt
    //   }
    // Probing happens on first call (and again when the config file
    // mtime changes). Cheap re-checks are returned from cache.
    if (req.method === "GET" && req.url === "/asset-pipeline/status") {
        // Force a config re-check first so an edit-and-save round-
        // trips correctly. Then return status (which derives from the
        // same config + caches its results).
        _assetPipelineConfig();
        const s = _assetPipelineToolStatus();
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, ...s }));
        return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { _assetPipelineConfig, _assetPipelineToolStatus, _isSafeVoxName, _loadAssetPipelineConfig, _spawnMeshTool, fs, path }) {

    // ===================================================================
    // Round 280 — POST /asset-pipeline/ultrashape-refine
    //
    // UltraShape 1.0 (PKU-YuanGroup) takes a coarse mesh and refines it
    // via two-stage diffusion. It's NOT a text-to-mesh model — you feed
    // it the output of Hunyuan3D-2.1, Trellis, or another coarse mesh
    // generator. Two ways to provide the input:
    //
    //   1. JSON body: { meshPath: "C:/foo/coarse.obj" }
    //   2. octet-stream upload (Content-Type: model/obj or application/
    //      octet-stream) — body is the mesh bytes
    //
    // Returns: { ok, refinedUrl: "/asset-pipeline/mesh/<filename>",
    //            tool: "ultrashape", durationMs, stdout, stderr }
    //
    // Because the exact main.py CLI isn't stable across forks, the
    // bridge uses an argsTemplate from asset-pipeline-config.json with
    // {input} {output} {workdir} substitutions. Users tune it after
    // running `python main.py --help` once.
    // ===================================================================
    if (req.method === "POST" && req.url.startsWith("/asset-pipeline/ultrashape-refine")) {
        const cfg = _assetPipelineConfig();
        const status = _assetPipelineToolStatus().ultrashape;
        if (!status?.found) {
            res.writeHead(503, { "Content-Type": "application/json" });
            res.end(JSON.stringify({
                ok: false,
                error: "UltraShape not configured",
                reason: status?.reason ?? "no status info",
                hint:   "Clone UltraShape-1.0, then set ultrashapeRepoDir + ultrashapeConda (or ultrashapePython) in asset-pipeline-config.json",
            }));
            return;
        }
        try { if (!fs.existsSync(cfg.voxOutDir)) fs.mkdirSync(cfg.voxOutDir, { recursive: true }); } catch {}
        let body = "";
        let rawBuf = null;
        const isJsonBody = (req.headers["content-type"] || "").includes("json");
        req.on("data", (c) => {
            if (isJsonBody) body += c.toString();
            else {
                if (!rawBuf) rawBuf = Buffer.alloc(0);
                rawBuf = Buffer.concat([rawBuf, c]);
                if (rawBuf.length > 64 * 1024 * 1024) {
                    res.writeHead(413, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "mesh upload > 64MB" }));
                    req.destroy();
                }
            }
        });
        req.on("end", async () => {
            let inMeshPath;
            if (isJsonBody) {
                let payload;
                try { payload = JSON.parse(body); }
                catch {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "invalid JSON" }));
                    return;
                }
                inMeshPath = payload?.meshPath;
                if (!inMeshPath || !fs.existsSync(inMeshPath)) {
                    res.writeHead(404, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: `mesh not found: ${inMeshPath}` }));
                    return;
                }
            } else {
                if (!rawBuf || rawBuf.length === 0) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "empty upload" }));
                    return;
                }
                inMeshPath = path.join(cfg.voxOutDir, `coarse_${Date.now()}.obj`);
                try { fs.writeFileSync(inMeshPath, rawBuf); }
                catch (e) {
                    res.writeHead(500, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "write upload failed: " + e.message }));
                    return;
                }
            }
            const ts = Date.now();
            const tag = Math.random().toString(36).slice(2, 7);
            const outName = `refined_${ts}_${tag}.obj`;
            const outPath = path.join(cfg.voxOutDir, outName);

            // Apply substitutions to the args template
            const subs = { "{input}": inMeshPath, "{output}": outPath, "{workdir}": cfg.ultrashapeRepoDir };
            const args = cfg.ultrashapeArgsTemplate.map((a) => {
                let v = a;
                for (const [k, val] of Object.entries(subs)) v = v.split(k).join(val);
                return v;
            });

            const { spawn } = require("child_process");
            const t0 = Date.now();
            let cmd, spawnArgs;
            if (cfg.ultrashapePython && fs.existsSync(cfg.ultrashapePython)) {
                cmd = cfg.ultrashapePython;
                spawnArgs = args;
            } else {
                // Use conda. On Windows the standard conda installer
                // puts conda.bat in the Scripts dir; we try `conda`
                // and let the OS resolve it.
                cmd = process.platform === "win32" ? "conda.bat" : "conda";
                spawnArgs = ["run", "-n", cfg.ultrashapeConda, "--no-capture-output", "python", ...args];
            }

            const child = spawn(cmd, spawnArgs, { cwd: cfg.ultrashapeRepoDir, shell: process.platform === "win32" });
            let stderr = "";
            let stdout = "";
            child.stderr?.on("data", (d) => stderr += d.toString());
            child.stdout?.on("data", (d) => stdout += d.toString());
            const timeoutHandle = setTimeout(() => {
                try { child.kill("SIGKILL"); } catch {}
            }, cfg.ultrashapeTimeoutMs);
            child.on("error", (err) => {
                clearTimeout(timeoutHandle);
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({
                    ok: false,
                    error: "spawn failed: " + err.message,
                    cmd, args: spawnArgs,
                }));
            });
            child.on("close", (code) => {
                clearTimeout(timeoutHandle);
                // UltraShape might write to outPath, OR it might write
                // to a path it picked itself (some forks emit
                // outputs/refined_<n>.obj). If outPath exists, use it;
                // else scan stdout for any path mention.
                let refinedPath = fs.existsSync(outPath) ? outPath : null;
                if (!refinedPath) {
                    // Last-resort scan: look for the most recent .obj
                    // in voxOutDir that wasn't there before.
                    try {
                        const entries = fs.readdirSync(cfg.voxOutDir)
                            .filter(n => n.endsWith(".obj") && n !== path.basename(inMeshPath))
                            .map(n => ({ n, t: fs.statSync(path.join(cfg.voxOutDir, n)).mtimeMs }))
                            .sort((a, b) => b.t - a.t);
                        if (entries[0] && entries[0].t >= t0) {
                            refinedPath = path.join(cfg.voxOutDir, entries[0].n);
                        }
                    } catch {}
                }
                if (refinedPath) {
                    // Rename to our canonical name so the URL pattern
                    // matches the static-serve regex.
                    try {
                        if (refinedPath !== outPath) fs.renameSync(refinedPath, outPath);
                    } catch {}
                    res.writeHead(200, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({
                        ok: true,
                        refinedUrl: `/asset-pipeline/mesh/${outName}`,
                        meshPath:   outPath,
                        tool: "ultrashape",
                        exitCode: code,
                        durationMs: Date.now() - t0,
                        stdout: stdout.slice(-2000),
                        stderr: stderr.slice(-2000),
                    }));
                } else {
                    res.writeHead(500, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({
                        ok: false,
                        error: `UltraShape produced no output (exit ${code})`,
                        cmd, args: spawnArgs,
                        stdout: stdout.slice(-2000),
                        stderr: stderr.slice(-2000),
                        hint: "Check that argsTemplate matches `python main.py --help`. Inspect stderr for missing weights / CUDA OOM / cubvh import errors.",
                    }));
                }
            });
        });
        return;
    }

    // ===================================================================
    // Round 281 — POST /asset-pipeline/generate-mesh
    //
    // Generic image-to-mesh generator. Body:
    //   { tool: "instantmesh"|"hunyuan3d"|"unique3d"|"crm",
    //     imagePath?: "C:/path/to/img.png",      ← server-side path
    //     imageDataUrl?: "data:image/png;base64,..." }
    //
    // OR octet-stream upload of the image bytes, with ?tool= in URL.
    //
    // Returns: { ok, meshUrl, tool, durationMs, exitCode, stdout, stderr }
    // ===================================================================
    if (req.method === "POST" && req.url.startsWith("/asset-pipeline/generate-mesh")) {
        const cfg = _assetPipelineConfig();
        try { if (!fs.existsSync(cfg.voxOutDir)) fs.mkdirSync(cfg.voxOutDir, { recursive: true }); } catch {}
        let body = "";
        let rawBuf = null;
        const isJsonBody = (req.headers["content-type"] || "").includes("json");
        req.on("data", (c) => {
            if (isJsonBody) body += c.toString();
            else {
                if (!rawBuf) rawBuf = Buffer.alloc(0);
                rawBuf = Buffer.concat([rawBuf, c]);
                if (rawBuf.length > 32 * 1024 * 1024) {
                    res.writeHead(413, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "image upload > 32MB" }));
                    req.destroy();
                }
            }
        });
        req.on("end", async () => {
            // Resolve tool name
            let toolName = null;
            let imagePath = null;
            if (isJsonBody) {
                let payload;
                try { payload = JSON.parse(body); }
                catch {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "invalid JSON" }));
                    return;
                }
                toolName = (payload?.tool || "").toLowerCase();
                if (payload?.imagePath) {
                    imagePath = payload.imagePath;
                    if (!fs.existsSync(imagePath)) {
                        res.writeHead(404, { "Content-Type": "application/json" });
                        res.end(JSON.stringify({ ok: false, error: `imagePath not found: ${imagePath}` }));
                        return;
                    }
                } else if (typeof payload?.imageDataUrl === "string") {
                    const m = payload.imageDataUrl.match(/^data:image\/(\w+);base64,(.+)$/);
                    if (!m) {
                        res.writeHead(400, { "Content-Type": "application/json" });
                        res.end(JSON.stringify({ ok: false, error: "imageDataUrl must be data:image/<ext>;base64,..." }));
                        return;
                    }
                    imagePath = path.join(cfg.voxOutDir, `image_${Date.now()}.${m[1]}`);
                    try { fs.writeFileSync(imagePath, Buffer.from(m[2], "base64")); }
                    catch (e) {
                        res.writeHead(500, { "Content-Type": "application/json" });
                        res.end(JSON.stringify({ ok: false, error: "write image failed: " + e.message }));
                        return;
                    }
                }
            } else {
                try {
                    const q = new URL(req.url, "http://x").searchParams;
                    toolName = (q.get("tool") || "").toLowerCase();
                } catch {}
                if (!rawBuf || rawBuf.length === 0) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "empty image upload" }));
                    return;
                }
                imagePath = path.join(cfg.voxOutDir, `image_${Date.now()}.png`);
                try { fs.writeFileSync(imagePath, rawBuf); }
                catch (e) {
                    res.writeHead(500, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "write image failed: " + e.message }));
                    return;
                }
            }
            if (!toolName || !cfg.meshGenerators?.[toolName]) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({
                    ok: false,
                    error: `unknown tool "${toolName}"`,
                    available: Object.keys(cfg.meshGenerators ?? {}),
                }));
                return;
            }
            if (!imagePath) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "no input image provided (need imagePath, imageDataUrl, or octet-stream upload)" }));
                return;
            }
            const toolStatus = _assetPipelineToolStatus().meshGenerators?.[toolName];
            if (!toolStatus?.found) {
                res.writeHead(503, { "Content-Type": "application/json" });
                res.end(JSON.stringify({
                    ok: false,
                    error: `${toolName} not configured`,
                    reason: toolStatus?.reason ?? "no status info",
                    hint: `Set meshGenerators.${toolName}.repoDir in asset-pipeline-config.json (and ensure the conda env is created)`,
                }));
                return;
            }
            const tool = cfg.meshGenerators[toolName];
            // v475 — ComfyUI-node generators don't run through this standalone
            // python spawner; they run via ComfyUI in the browser (the engine's
            // image-to-3D pipeline). Don't try to spawn a CLI that isn't there.
            if (tool.comfyNodeDir || !tool.argsTemplate) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({
                    ok: false, tool: toolName,
                    error: `"${toolName}" is a ComfyUI-node generator, not a standalone CLI`,
                    hint: "It runs through ComfyUI from the engine's image-to-3D pipeline — make sure ComfyUI is running. This endpoint is only for repoDir-style generators.",
                }));
                return;
            }
            const ts = Date.now();
            const tag = Math.random().toString(36).slice(2, 7);
            const outName = `refined_${ts}_${tag}${tool.outputExt || ".obj"}`;
            const result = await _spawnMeshTool(tool, {
                inputPath: imagePath,
                outDir: cfg.voxOutDir,
                outName,
            });
            if (!result.ok) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({
                    ok: false, tool: toolName, error: result.error,
                    cmd: result.cmd, args: result.args,
                    stdout: result.stdout, stderr: result.stderr,
                    hint: `Check argsTemplate matches \`python ${tool.argsTemplate?.[0]} --help\` for your fork. stderr may show missing weights / OOM / module import errors.`,
                }));
                return;
            }
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({
                ok: true,
                tool: toolName,
                meshUrl:  `/asset-pipeline/mesh/${outName}`,
                meshPath: result.meshPath,
                exitCode: result.exitCode,
                durationMs: result.durationMs,
                stdout: result.stdout,
                stderr: result.stderr,
            }));
        });
        return;
    }

    // ===================================================================
    // Round 281 — POST /asset-pipeline/race-generators
    //
    // Runs ALL configured mesh generators on the same image IN
    // PARALLEL. Returns one entry per attempted tool with timings +
    // success/failure. This is the answer to "are we using our
    // workers" — at the bridge level we can have N child processes
    // running concurrently, each maxing out CUDA cores on the same
    // input. CPU-side: Node's async I/O happily juggles them.
    //
    // Body: { imagePath } or { imageDataUrl }  (same as generate-mesh)
    // Returns: { ok, durationMs, results: { instantmesh: {...}, ... },
    //            winner: { tool, meshUrl, durationMs } }
    // ===================================================================
    if (req.method === "POST" && req.url.startsWith("/asset-pipeline/race-generators")) {
        const cfg = _assetPipelineConfig();
        try { if (!fs.existsSync(cfg.voxOutDir)) fs.mkdirSync(cfg.voxOutDir, { recursive: true }); } catch {}
        let body = "";
        req.on("data", (c) => body += c);
        req.on("end", async () => {
            let payload;
            try { payload = JSON.parse(body); }
            catch {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "invalid JSON" }));
                return;
            }
            // Resolve image path (same logic as generate-mesh)
            let imagePath = null;
            if (payload?.imagePath) {
                imagePath = payload.imagePath;
                if (!fs.existsSync(imagePath)) {
                    res.writeHead(404, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: `imagePath not found: ${imagePath}` }));
                    return;
                }
            } else if (typeof payload?.imageDataUrl === "string") {
                const m = payload.imageDataUrl.match(/^data:image\/(\w+);base64,(.+)$/);
                if (!m) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "imageDataUrl must be data:image/<ext>;base64,..." }));
                    return;
                }
                imagePath = path.join(cfg.voxOutDir, `image_${Date.now()}.${m[1]}`);
                try { fs.writeFileSync(imagePath, Buffer.from(m[2], "base64")); }
                catch (e) {
                    res.writeHead(500, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "write image failed: " + e.message }));
                    return;
                }
            } else {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "need imagePath or imageDataUrl" }));
                return;
            }
            // Filter to configured + available tools (caller can
            // restrict with `tools: ["instantmesh", "hunyuan3d"]`)
            const status = _assetPipelineToolStatus().meshGenerators ?? {};
            const allNames = Object.keys(cfg.meshGenerators ?? {});
            const wanted = Array.isArray(payload?.tools)
                ? payload.tools.map(s => s.toLowerCase()).filter(n => allNames.includes(n))
                : allNames;
            const available = wanted.filter(n => status[n]?.found);
            if (available.length === 0) {
                res.writeHead(503, { "Content-Type": "application/json" });
                res.end(JSON.stringify({
                    ok: false,
                    error: "no mesh generators available",
                    wanted, configured: allNames,
                    statusByTool: status,
                    hint: "Configure at least one entry in meshGenerators in asset-pipeline-config.json",
                }));
                return;
            }
            const t0 = Date.now();
            // Launch all in parallel — each is its own subprocess so
            // they don't compete for Node's event loop. Each gets a
            // unique outName so the static-serve regex matches and
            // we don't clobber a sibling's output.
            const tasks = available.map(async (name) => {
                const tool = cfg.meshGenerators[name];
                const ts = Date.now();
                const tag = Math.random().toString(36).slice(2, 7);
                const outName = `refined_${ts}_${name}${tag}${tool.outputExt || ".obj"}`;
                const r = await _spawnMeshTool(tool, {
                    inputPath: imagePath,
                    outDir: cfg.voxOutDir,
                    outName,
                });
                return [name, { ...r, meshUrl: r.ok ? `/asset-pipeline/mesh/${outName}` : null }];
            });
            const settled = await Promise.allSettled(tasks);
            const results = {};
            for (const s of settled) {
                if (s.status === "fulfilled") {
                    const [name, r] = s.value;
                    results[name] = r;
                } else {
                    results[String(Math.random())] = { ok: false, error: s.reason?.message ?? "promise rejected" };
                }
            }
            // Pick winner — fastest successful run
            let winner = null;
            for (const [name, r] of Object.entries(results)) {
                if (!r.ok) continue;
                if (!winner || r.durationMs < winner.durationMs) {
                    winner = { tool: name, meshUrl: r.meshUrl, durationMs: r.durationMs };
                }
            }
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({
                ok: !!winner,
                durationMs: Date.now() - t0,
                attempted: available,
                results,
                winner,
            }));
        });
        return;
    }

    // ===================================================================
    // Round 282 — POST /asset-pipeline/postprocess-mesh
    //
    // Runs the engine's pure-JS post-processing pipeline (hole fill +
    // Laplacian smooth + recompute normals) on a mesh produced by any
    // generator. Same algorithms the engine's idle scheduler uses on
    // Trellis kaiju mesh swaps (engine/meshPostProcess.js + engine/
    // idleTasks.js#makeMeshPostProcessor) — just invoked synchronously
    // here so we can sit between mesh-gen and voxelize in the pipeline.
    //
    // Why on the bridge: the bridge orchestrates the pipeline chain, so
    // doing it here lets us write a clean `processed_<id>.obj` that
    // cuda_voxelizer can consume directly. The algorithms are pure JS
    // with no DOM dependencies — work fine in Node.
    //
    // Body: { meshPath, smoothIterations?, smoothLambda?, fillHoles? }
    //   OR: octet-stream upload of the mesh bytes (.obj only)
    //
    // Returns: { ok, processedUrl, meshPath, durationMs,
    //            beforeVerts, beforeTris, afterVerts, afterTris,
    //            addedTriangles, unfilledHoles, smoothIters }
    // ===================================================================
    if (req.method === "POST" && req.url.startsWith("/asset-pipeline/postprocess-mesh")) {
        const cfg = _assetPipelineConfig();
        try { if (!fs.existsSync(cfg.voxOutDir)) fs.mkdirSync(cfg.voxOutDir, { recursive: true }); } catch {}
        let body = "";
        let rawBuf = null;
        const isJsonBody = (req.headers["content-type"] || "").includes("json");
        req.on("data", (c) => {
            if (isJsonBody) body += c.toString();
            else {
                if (!rawBuf) rawBuf = Buffer.alloc(0);
                rawBuf = Buffer.concat([rawBuf, c]);
                if (rawBuf.length > 32 * 1024 * 1024) {
                    res.writeHead(413, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "mesh upload > 32MB" }));
                    req.destroy();
                }
            }
        });
        req.on("end", async () => {
            // Resolve mesh source
            let inMeshPath = null;
            let smoothIterations = 3;
            let smoothLambda     = 0.5;
            let fillHolesFlag    = true;
            let smoothBoundary   = false;
            if (isJsonBody) {
                let payload;
                try { payload = JSON.parse(body); }
                catch {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "invalid JSON" }));
                    return;
                }
                inMeshPath       = payload?.meshPath;
                smoothIterations = Math.max(0, Math.min(20,  payload?.smoothIterations ?? 3));
                smoothLambda     = Math.max(0, Math.min(1.0, payload?.smoothLambda     ?? 0.5));
                fillHolesFlag    = payload?.fillHoles !== false;
                smoothBoundary   = !!payload?.smoothBoundary;
                if (!inMeshPath || !fs.existsSync(inMeshPath)) {
                    res.writeHead(404, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: `mesh not found: ${inMeshPath}` }));
                    return;
                }
            } else {
                if (!rawBuf || rawBuf.length === 0) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "empty upload" }));
                    return;
                }
                // Parse query string for params
                try {
                    const q = new URL(req.url, "http://x").searchParams;
                    const si = parseInt(q.get("smoothIterations") ?? "", 10);
                    if (Number.isFinite(si)) smoothIterations = Math.max(0, Math.min(20, si));
                    const sl = parseFloat(q.get("smoothLambda") ?? "");
                    if (Number.isFinite(sl)) smoothLambda = Math.max(0, Math.min(1, sl));
                    fillHolesFlag = q.get("fillHoles") !== "0";
                } catch {}
                inMeshPath = path.join(cfg.voxOutDir, `pp_input_${Date.now()}.obj`);
                try { fs.writeFileSync(inMeshPath, rawBuf); }
                catch (e) {
                    res.writeHead(500, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "write upload failed: " + e.message }));
                    return;
                }
            }
            // Only .obj supported (parseObj is text-only). .glb / .ply
            // would need separate decoders.
            if (!inMeshPath.toLowerCase().endsWith(".obj")) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({
                    ok: false,
                    error: "postprocess-mesh currently supports .obj only",
                    hint: "Convert .glb/.ply to .obj first (e.g. via trimesh or assimp). Run cuda_voxelizer on the original if you don't need post-processing.",
                }));
                return;
            }
            const t0 = Date.now();
            const { parseObjFile, writeObj } = require("../objIO.js");
            const meshPostProcess = await import("../../engine/meshPostProcess.js");

            let parsed;
            try { parsed = parseObjFile(inMeshPath); }
            catch (e) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "OBJ parse failed: " + e.message }));
                return;
            }
            const beforeVerts = parsed.positions.length / 3;
            const beforeTris  = parsed.indices.length / 3;
            let currentPos    = parsed.positions;
            let currentIdx    = parsed.indices;

            // Phase 1 — fill single-triangle holes
            let addedTris = 0, unfilledHoles = 0;
            if (fillHolesFlag) {
                const r = meshPostProcess.fillSingleTriangleHoles(currentPos, currentIdx);
                currentIdx    = r.indices;
                addedTris     = r.addedTriangles;
                unfilledHoles = r.unfilledHoles;
            }
            // Phase 2 — Laplacian smoothing
            if (smoothIterations > 0) {
                currentPos = meshPostProcess.laplacianSmooth(currentPos, currentIdx, {
                    iterations:     smoothIterations,
                    lambda:         smoothLambda,
                    smoothBoundary: smoothBoundary,
                });
            }
            // Phase 3 — recompute vertex normals
            const normals = meshPostProcess.recomputeNormals(currentPos, currentIdx);

            const afterVerts = currentPos.length / 3;
            const afterTris  = currentIdx.length / 3;
            const outName = `processed_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.obj`;
            const outPath = path.join(cfg.voxOutDir, outName);
            try {
                fs.writeFileSync(outPath, writeObj({ positions: currentPos, indices: currentIdx, normals }));
            } catch (e) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "write processed mesh failed: " + e.message }));
                return;
            }
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({
                ok: true,
                processedUrl: `/asset-pipeline/mesh/${outName}`,
                meshPath:     outPath,
                durationMs:   Date.now() - t0,
                beforeVerts, beforeTris,
                afterVerts,  afterTris,
                addedTriangles: addedTris,
                unfilledHoles,
                smoothIterations,
                smoothLambda,
                fillHoles: fillHolesFlag,
            }));
        });
        return;
    }

    // GET /asset-pipeline/mesh/:filename  →  serve refined meshes
    // (coarse_*.obj uploads + refined_*.obj outputs + processed_*.obj
    // post-processed). Same name-validation discipline as the .vox serve.
    if (req.method === "GET" && req.url.startsWith("/asset-pipeline/mesh/")) {
        const fname = req.url.slice("/asset-pipeline/mesh/".length);
        if (!/^(refined|coarse|processed|pp_input)_\d+_?[a-z0-9]*\.(obj|glb|ply)$/.test(fname)) {
            res.writeHead(400, { "Content-Type": "text/plain" });
            res.end("bad filename");
            return;
        }
        const cfg = _assetPipelineConfig();
        const full = path.join(cfg.voxOutDir, fname);
        if (!fs.existsSync(full)) {
            res.writeHead(404, { "Content-Type": "text/plain" });
            res.end("not found");
            return;
        }
        fs.readFile(full, (err, data) => {
            if (err) {
                res.writeHead(500, { "Content-Type": "text/plain" });
                res.end("read failed");
                return;
            }
            const ext = path.extname(fname).toLowerCase();
            const ct  = ext === ".glb" ? "model/gltf-binary"
                      : ext === ".ply" ? "application/octet-stream"
                      :                  "text/plain";   // .obj
            res.writeHead(200, {
                "Content-Type": ct,
                "Content-Length": data.length,
            });
            res.end(data);
        });
        return;
    }

    // GET /asset-pipeline/vox/:filename  →  serve the generated .vox
    if (req.method === "GET" && req.url.startsWith("/asset-pipeline/vox/")) {
        const fname = req.url.slice("/asset-pipeline/vox/".length);
        if (!_isSafeVoxName(fname)) {
            res.writeHead(400, { "Content-Type": "text/plain" });
            res.end("bad filename");
            return;
        }
        const cfg = _loadAssetPipelineConfig();
        const full = path.join(cfg.voxOutDir, fname);
        if (!fs.existsSync(full)) {
            res.writeHead(404, { "Content-Type": "text/plain" });
            res.end("not found");
            return;
        }
        fs.readFile(full, (err, data) => {
            if (err) {
                res.writeHead(500, { "Content-Type": "text/plain" });
                res.end("read failed");
                return;
            }
            res.writeHead(200, {
                "Content-Type": "application/octet-stream",
                "Content-Length": data.length,
            });
            res.end(data);
        });
        return;
    }
    return NEXT;
};

exports.part3 = function (req, res, { _isSafeMeshName, _loadAssetPipelineConfig, _meshOutDir, _newestMesh, fs, path }) {

    if (req.method === "GET" && req.url.split("?")[0] === "/asset-pipeline/latest-mesh") {
        const dir = _meshOutDir();
        const best = _newestMesh(dir);
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-cache" });
        if (!best) { res.end(JSON.stringify({ ok: true, file: null, dir, reason: "no .glb/.obj/.ply in meshOutDir" })); return; }
        res.end(JSON.stringify({
            ok: true,
            file: best.name,
            bytes: best.bytes,
            mtime: Math.round(best.mtimeMs),
            ext: path.extname(best.name).slice(1).toLowerCase(),
            url: "/asset-pipeline/mesh?file=" + encodeURIComponent(best.name),
            dir,
        }));
        return;
    }

    if (req.method === "GET" && req.url.split("?")[0] === "/asset-pipeline/mesh") {
        const fname = new URL(req.url, "http://x").searchParams.get("file") || "";
        if (!_isSafeMeshName(fname)) {
            res.writeHead(400, { "Content-Type": "text/plain" }); res.end("bad filename"); return;
        }
        const full = path.join(_meshOutDir(), fname);
        if (!fs.existsSync(full)) { res.writeHead(404, { "Content-Type": "text/plain" }); res.end("not found"); return; }
        fs.readFile(full, (err, data) => {
            if (err) { res.writeHead(500, { "Content-Type": "text/plain" }); res.end("read failed"); return; }
            const ext = path.extname(fname).slice(1).toLowerCase();
            const mime = ext === "glb" ? "model/gltf-binary" : "application/octet-stream";
            res.writeHead(200, { "Content-Type": mime, "Content-Length": data.length });
            res.end(data);
        });
        return;
    }
    // ===== end v561 generated-mesh pull ====================================

    //
    // Body: { workflow: <ComfyUI prompt JSON>, pollMs?: 1500, maxPolls?: 60 }
    // Posts to ComfyUI's /prompt, polls /history/<promptId> until the
    // node graph completes, returns the prompt ID + first output file
    // path inside ComfyUI's output dir.
    //
    // This endpoint is best-effort — if ComfyUI isn't running, returns
    // 503. The user can still use /asset-pipeline/voxelize-mesh
    // standalone with any local mesh file.
    if (req.method === "POST" && req.url === "/asset-pipeline/comfy-generate") {
        const cfg = _loadAssetPipelineConfig();
        let body = "";
        req.on("data", (c) => body += c);
        req.on("end", async () => {
            let payload;
            try { payload = JSON.parse(body); }
            catch {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "invalid JSON" }));
                return;
            }
            if (!payload?.workflow || typeof payload.workflow !== "object") {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "workflow object required" }));
                return;
            }
            const pollMs   = Math.max(500,  Math.min(5000,  payload.pollMs   ?? 1500));
            const maxPolls = Math.max(2,    Math.min(300,   payload.maxPolls ?? 60));
            // POST to /prompt
            let promptId = null;
            try {
                const pr = await fetch(`${cfg.comfyUrl}/prompt`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ prompt: payload.workflow }),
                });
                if (!pr.ok) {
                    const txt = await pr.text().catch(() => "");
                    res.writeHead(pr.status, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: `ComfyUI /prompt → ${pr.status}`, details: txt.slice(0, 300) }));
                    return;
                }
                const pj = await pr.json();
                promptId = pj?.prompt_id;
            } catch (e) {
                res.writeHead(503, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: `ComfyUI unreachable: ${e.message}` }));
                return;
            }
            if (!promptId) {
                res.writeHead(503, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "no prompt_id in ComfyUI response" }));
                return;
            }
            // Poll /history/<id>
            const t0 = Date.now();
            for (let i = 0; i < maxPolls; i++) {
                await new Promise(r => setTimeout(r, pollMs));
                try {
                    const hr = await fetch(`${cfg.comfyUrl}/history/${promptId}`);
                    if (!hr.ok) continue;
                    const hj = await hr.json();
                    const entry = hj?.[promptId];
                    if (entry?.status?.completed) {
                        // Find first output file (any type)
                        const outputs = entry.outputs || {};
                        const fileRefs = [];
                        for (const nodeOut of Object.values(outputs)) {
                            for (const [k, arr] of Object.entries(nodeOut)) {
                                if (Array.isArray(arr)) {
                                    for (const ref of arr) {
                                        if (ref?.filename) fileRefs.push({ type: k, ...ref });
                                    }
                                }
                            }
                        }
                        res.writeHead(200, { "Content-Type": "application/json" });
                        res.end(JSON.stringify({
                            ok: true,
                            promptId, files: fileRefs,
                            durationMs: Date.now() - t0,
                        }));
                        return;
                    }
                } catch {}
            }
            res.writeHead(504, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: "ComfyUI poll timeout", promptId }));
        });
        return;
    }
    return NEXT;
};
