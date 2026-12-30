// WebGLEngine/ai-bridge/routes/celltrack.js -- 2026-12-30 -- /celltrack ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 2 places, so there are 2 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { __dirname, _driveConfig, _isTrustedReq, _peerBase, cellTrackingBridge, driveOauth, driveSync, emailRulesBridge, fs, httpJson, path, readJson, sendJson }) {
    // v1804 — cell-tracking pipeline launcher (Kaggle side project, packaged in /cell-tracking)
    if (req.method === "GET" && req.url === "/celltrack/status") {
        sendJson(cellTrackingBridge.status()); return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/celltrack/log") {
        const sinceTs = parseInt(new URLSearchParams(req.url.split("?")[1] || "").get("since") || "0", 10) || 0;
        sendJson(cellTrackingBridge.log(sinceTs)); return;
    }
    if (req.method === "GET" && req.url === "/celltrack/deps") {
        cellTrackingBridge.checkDeps().then((r) => sendJson(r)); return;
    }
    if (req.method === "POST" && req.url === "/celltrack/install-deps") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        cellTrackingBridge.installDeps().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return;
    }
    // v1835 — install Python itself (reuses the platform-generic installer from emailRulesBridge:
    // winget on Windows / brew on macOS, python.org download as fallback). Used when the
    // cell-tracking dep check finds no working interpreter.
    if (req.method === "POST" && req.url === "/celltrack/install-python") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        emailRulesBridge.installPython().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return;
    }
    // v1885 — DATASET via Drive. Ship the competition data to peers through Google Drive so
    // peers need no Kaggle token: Galaxina fetches from Kaggle + packs per-sample tars
    // (dataset_tool.py, run via /celltrack/run), uploads them here (upload), and each peer
    // pulls + unpacks (pull). Upload needs a WRITE-scoped Drive consent (drive.file).
    {
        const _dsp = req.url.split("?")[0];
        const _dsDir = path.join(__dirname, "..", "cell-tracking", "_dataset_tars");
        const _driveTokenGetter = () => {
            const c = _driveConfig();
            if (!c.oauth) throw new Error("Drive isn't connected on this box (Settings → Connect Drive).");
            return () => driveOauth.refreshAccessToken(c.oauth);
        };
        if (_dsp === "/celltrack/dataset-upload" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
            readJson((d) => {
                (async () => {
                    try {
                        const c = _driveConfig();
                        const folderId = (d && d.folderId) || c.folderId;
                        if (!folderId) { sendJson({ ok: false, error: "no Drive folder ID (set one, or pass folderId)" }); return; }
                        if (!c.oauth) { sendJson({ ok: false, error: "Drive not connected on this box" }); return; }
                        if (!fs.existsSync(_dsDir)) { sendJson({ ok: false, error: "no packed tars yet — run dataset_tool pack first" }); return; }
                        const tars = fs.readdirSync(_dsDir).filter(f => f.endsWith(".tar"));
                        if (!tars.length) { sendJson({ ok: false, error: "no .tar files in _dataset_tars" }); return; }
                        const token = await driveOauth.refreshAccessToken(c.oauth);
                        const done = [];
                        for (const name of tars) {
                            const buf = fs.readFileSync(path.join(_dsDir, name));
                            try {
                                const r = await driveSync.uploadBytes(token, folderId, name, buf, "application/x-tar");
                                done.push({ name, id: r.id });
                            } catch (e) {
                                const msg = String(e && e.message || e);
                                sendJson({ ok: false, uploaded: done, error: "upload of " + name + " failed: " + msg + (/insufficient|403/i.test(msg) ? " — this box's Drive consent is read-only; re-connect Drive with WRITE access (drive.file)." : "") });
                                return;
                            }
                        }
                        sendJson({ ok: true, uploaded: done, folderId });
                    } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
                })();
            });
            return;
        }
        if (_dsp === "/celltrack/dataset-list" && req.method === "GET") {
            const q = new URLSearchParams(req.url.split("?")[1] || "");
            const peer = q.get("peer");
            if (peer) {
                const base = _peerBase(peer);
                httpJson(base + "/celltrack/dataset-list", "GET", null, (e, code, body) => { if (e) { sendJson({ ok: false, error: "peer unreachable" }, 502); return; } res.writeHead(code || 200, { "Content-Type": "application/json" }); res.end(body || "{}"); });
                return;
            }
            (async () => {
                try {
                    const c = _driveConfig();
                    const folderId = q.get("folderId") || c.folderId;
                    if (!folderId || !c.oauth) { sendJson({ ok: false, error: "Drive not connected / no folder ID on this box" }); return; }
                    const token = await driveOauth.refreshAccessToken(c.oauth);
                    const files = (await driveSync.listFolder(token, folderId)).filter(f => f.name.endsWith(".tar"));
                    sendJson({ ok: true, folderId, files: files.map(f => ({ name: f.name, id: f.id, size: +f.size || 0 })) });
                } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
            })();
            return;
        }
        if (_dsp === "/celltrack/dataset-pull" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
            readJson((d) => {
                (async () => {
                    try {
                        const c = _driveConfig();
                        const folderId = (d && d.folderId) || c.folderId;
                        if (!folderId || !c.oauth) { sendJson({ ok: false, error: "Drive not connected / no folder ID on this box (read-only is fine for pulling)" }); return; }
                        const want = Array.isArray(d && d.samples) ? d.samples : null;   // optional subset (cluster)
                        const split = (d && d.split) || "train";
                        const token = await driveOauth.refreshAccessToken(c.oauth);
                        let files = (await driveSync.listFolder(token, folderId)).filter(f => f.name.endsWith(".tar"));
                        // optionally filter to this node's samples: name is "<split>__<sample>.tar"
                        if (want) files = files.filter(f => want.some(s => f.name === (split + "__" + s + ".tar") || f.name === (s + ".tar")));
                        if (!files.length) { sendJson({ ok: false, error: "no matching .tar files in the Drive folder" }); return; }
                        fs.mkdirSync(_dsDir, { recursive: true });
                        const pulled = [];
                        for (const f of files) {
                            const buf = await driveSync.downloadBytes(token, f.id);
                            fs.writeFileSync(path.join(_dsDir, f.name), buf);
                            pulled.push({ name: f.name, bytes: buf.length });
                        }
                        // unpack via dataset_tool so the pipeline can read test_data/<split>/
                        const r = await cellTrackingBridge.run("dataset_tool", { datasetCmd: "unpack", tars: "../_dataset_tars", split, dataDir: "../test_data" });
                        sendJson({ ok: !!(r && r.ok), pulled, unpack: r });
                    } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
                })();
            });
            return;
        }
    }
    return NEXT;
};

exports.part2 = function (req, res, { __dirname, _asyncWhich, _clusterAssign, _clusterRecordThroughput, _isTrustedReq, _peerBase, assetSync, cellTrackingBridge, ENGINE_ROOT, fs, httpJson, live, mojoBridge, path, PORT, readJson, remeshBridge, sendJson }) {
    if (req.method === "POST" && req.url === "/celltrack/run") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson((d) => { cellTrackingBridge.run((d || {}).script, (d || {}).opts || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); }); return;
    }
    if (req.method === "POST" && req.url === "/celltrack/stop") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        sendJson(cellTrackingBridge.stop()); return;
    }
    // v1881 — CLUSTER: fan whole samples out across this box + chosen LAN peers, run in
    // parallel, then gather each node's submission.csv into one combined CSV. State lives here.
    {
        const _psp = req.url.split("?")[0];
        const _peerOkC = (base) => {
            if (!base) return false;
            try { const known = new Set(); for (const p of (assetSync.loadPeers() || [])) { const b = _peerBase(p); if (b) known.add(b); } try { known.add(_peerBase(assetSync.selfUrl(PORT))); } catch {} return known.has(_peerBase(base)); } catch { return false; }
        };
        if (_psp === "/remesh/status" && req.method === "GET") {
            // v2082 -- AutoRemesher availability + discovered CLI syntax
            try { sendJson({ ok: true, ...remeshBridge.status() }); }
            catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
            return;
        }
        if (_psp === "/remesh/run" && req.method === "POST") {
            // v2082 -- quad-remesh a mesh file. Trusted-only (spawns a process).
            // Body: { in, out?, targetQuads?, adaptivity?, sharp?, smooth?, timeoutMs? }
            // `in`/`out` must live under the engine's asset/temp dirs. On any
            // failure the caller keeps the original mesh (fallback:true).
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
            readJson((d) => {
                (async () => {
                    try {
                        const inPath = String((d && d.in) || "").trim();
                        if (!inPath) { sendJson({ ok: false, error: "missing 'in' mesh path" }); return; }
                        const outPath = String((d && d.out) || "").trim() ||
                                        inPath.replace(/\.(obj|stl|ply)$/i, "") + ".quad.obj";
                        const r = await remeshBridge.remesh(inPath, outPath, {
                            targetQuads: d && d.targetQuads, adaptivity: d && d.adaptivity,
                            sharp: d && d.sharp, smooth: d && d.smooth,
                            timeoutMs: d && d.timeoutMs,
                        });
                        sendJson({ ok: !!r.ok, ...r });
                    } catch (e) { sendJson({ ok: false, error: String(e && e.message || e), fallback: true }, 500); }
                })();
            });
            return;
        }
        if (_psp === "/brain/restart" && req.method === "POST") {
            // v2086 -- manually kill any stale GPU Brain + relaunch a fresh one.
            // Handy if an update ever left a brain window behind, without
            // restarting the whole engine. Body: { relaunch?: true }.
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
            readJson((d) => {
                try {
                    const bp = require("../brainProcess.js");
                    const relaunch = !(d && d.relaunch === false);
                    const r = bp.restartBrain({ relaunch });
                    sendJson({ ok: true, ...r });
                } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
            });
            return;
        }
        if (_psp === "/mojo/status" && req.method === "GET") {
            // v2085 -- Mojo experiment: detect + installer availability
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }, 403); return; }
            try { sendJson({ ok: true, ...mojoBridge.status() }); }
            catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
            return;
        }
        if (_psp === "/mojo/install" && req.method === "POST") {
            // v2085 -- scripted uv-based Mojo install (Linux/macOS; WSL on Windows)
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }, 403); return; }
            global._mojoInstall = global._mojoInstall || { running: false, log: "", exit: null, startedAt: 0, finishedAt: 0 };
            const M = global._mojoInstall;
            if (M.running) { sendJson({ ok: false, error: "an install is already running" }); return; }
            M.running = true; M.exit = null; M.startedAt = Date.now(); M.finishedAt = 0;
            M.log = "[mojo-install] started " + new Date().toISOString() + "\n";
            const push = (d) => { M.log = (M.log + d.toString()).slice(-32768); };
            let child;
            try { child = mojoBridge.install(push); }
            catch (e) { M.running = false; M.exit = -1; push("cannot install: " + (e && e.message) + "\n"); sendJson({ ok: false, error: String(e && e.message) }); return; }
            child.stdout && child.stdout.on("data", push);
            child.stderr && child.stderr.on("data", push);
            child.on("error", (e) => { M.running = false; M.exit = -1; M.finishedAt = Date.now(); push("\n[mojo-install] error: " + (e && e.message) + "\n"); });
            child.on("exit", (code) => { M.running = false; M.exit = code; M.finishedAt = Date.now(); push("\n[mojo-install] exited " + code + "\n"); });
            sendJson({ ok: true, started: true });
            return;
        }
        if (_psp === "/mojo/install-log" && req.method === "GET") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }, 403); return; }
            global._mojoInstall = global._mojoInstall || { running: false, log: "", exit: null, startedAt: 0, finishedAt: 0 };
            const M = global._mojoInstall;
            sendJson({ ok: true, running: M.running, exit: M.exit, log: M.log.slice(-4000) });
            return;
        }
        if (_psp === "/mojo/benchmark" && req.method === "POST") {
            // v2085 -- run the sub-voxel Mojo-vs-NumPy benchmark, return its output
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }, 403); return; }
            (async () => {
                try { const r = await mojoBridge.runBenchmark(); sendJson({ ok: !!r.ok, ...r }); }
                catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
            })();
            return;
        }
        if (_psp === "/remesh/build-status" && req.method === "GET") {
            // v2084 -- AutoRemesher build-from-source status (mirrors /box3d/status)
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }, 403); return; }
            global._remeshBuild = global._remeshBuild || { running: false, log: "", exit: null, startedAt: 0, finishedAt: 0 };
            const B = global._remeshBuild;
            // v2291 -- ASYNC prereq probe (was spawnSync git/cmake/g++/clang++ on the request thread -- up to
            // four 8s WSL cold-starts freezing the event loop, same bug the box3d/status fix cured). _asyncWhich
            // probes off-thread with a 4s cap + 60s cache, so opening the AutoRemesher page can't stall the server.
            (async () => {
                let prereqs = { git: false, cmake: null, gpp: false };
                try {
                    const [git, cmake, gpp, clangpp] = await Promise.all([_asyncWhich("git"), _asyncWhich("cmake"), _asyncWhich("g++"), _asyncWhich("clang++")]);
                    prereqs = { git: !!git, cmake: cmake, gpp: !!(gpp || clangpp) };
                } catch (e) {}
                let st = null; try { st = remeshBridge.status(); } catch (e) {}
                sendJson({
                    ok: true, platform: process.platform,
                    prereqs,
                    installed: !!(st && st.installed), bin: st && st.bin,
                    build: { running: B.running, exit: B.exit, startedAt: B.startedAt, finishedAt: B.finishedAt, logTail: B.log.slice(-1200) },
                    script: "tools/build-autoremesher.sh",
                    hints: process.platform === "win32"
                        ? "Windows: run inside WSL or git-bash (needs bash+git+cmake+a C++ toolchain), or build with native CMake + Visual Studio 2022. TBB required (vcpkg install tbb)."
                        : (process.platform === "darwin"
                            ? "macOS: needs Xcode CLT + cmake + TBB. Install: xcode-select --install; brew install cmake tbb"
                            : "Linux: sudo apt install build-essential cmake libtbb-dev, then build."),
                });
            })();
            return;
        }
        if (_psp === "/remesh/build-log" && req.method === "GET") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }, 403); return; }
            global._remeshBuild = global._remeshBuild || { running: false, log: "", exit: null, startedAt: 0, finishedAt: 0 };
            res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
            res.end(global._remeshBuild.log || "(no build has run yet)");
            return;
        }
        if (_psp === "/remesh/build" && req.method === "POST") {
            // v2084 -- spawn the AutoRemesher source build (one at a time)
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }, 403); return; }
            global._remeshBuild = global._remeshBuild || { running: false, log: "", exit: null, startedAt: 0, finishedAt: 0 };
            const B = global._remeshBuild;
            if (B.running) { sendJson({ ok: false, error: "a build is already running" }); return; }
            readJson((d) => {
                const tag = String((d && d.tag) || "").trim();
                const script = path.join(ENGINE_ROOT, "tools", "build-autoremesher.sh");
                if (!fs.existsSync(script)) { sendJson({ ok: false, error: "build script missing: " + script }); return; }
                B.running = true; B.exit = null; B.startedAt = Date.now(); B.finishedAt = 0;
                B.log = "[autoremesher-build] started " + new Date().toISOString() + (tag ? (" tag=" + tag) : "") + "\n";
                const push = (d2) => { B.log = (B.log + d2.toString()).slice(-32768); };
                let child;
                try {
                    child = require("child_process").spawn("bash", [script], {
                        cwd: ENGINE_ROOT, windowsHide: true,
                        env: Object.assign({}, process.env, tag ? { AUTOREMESHER_TAG: tag } : {}),
                    });
                } catch (e) { B.running = false; B.exit = -1; push("spawn failed: " + (e && e.message) + "\n"); sendJson({ ok: false, error: "could not spawn bash: " + (e && e.message) }); return; }
                child.on("error", (e) => { B.running = false; B.exit = -1; B.finishedAt = Date.now(); push("\n[autoremesher-build] error: " + (e && e.message) + (process.platform === "win32" ? " (bash not found -- install WSL or Git Bash, or build with native CMake)" : "") + "\n"); });
                child.stdout.on("data", push); child.stderr.on("data", push);
                child.on("exit", (code) => { B.running = false; B.exit = code; B.finishedAt = Date.now(); push("\n[autoremesher-build] exited " + code + (code === 0 ? " -- binary staged to vendor/autoremesher/" : "") + "\n"); });
                sendJson({ ok: true, started: true });
            });
            return;
        }
        if (_psp === "/celltrack/cluster-start" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
            readJson((d) => {
                (async () => {
                    try {
                        const split = String((d && d.split) || "train");
                        const workers = (d && d.workers != null) ? d.workers : 0;   // default: all cores on each node
                        const useGpu = !!(d && d.gpu);   // v2078 -- GPU smoothing across the cluster (per-node CPU fallback)
                        const useAdaptive = !!(d && d.adaptive);   // v2080
                        const useSubvoxel = !!(d && d.subvoxel);   // v2080
                        const selfBase = _peerBase(assetSync.selfUrl(PORT));
                        // nodes = this box + requested peers (all must be known LAN peers)
                        const peers = Array.isArray(d && d.peers) ? d.peers.map(_peerBase).filter(Boolean) : [];
                        for (const p of peers) { if (!_peerOkC(p)) { sendJson({ ok: false, error: "unknown or non-LAN peer: " + p }); return; } }
                        const nodes = [selfBase, ...peers.filter(p => _peerBase(p) !== selfBase)];
                        // sample list comes from THIS box's data dir (the split must be present on each node too)
                        const samples = cellTrackingBridge.listSamples(split).samples || [];
                        if (!samples.length) { sendJson({ ok: false, error: "no samples found in split '" + split + "' on this box" }); return; }
                        // v2077 -- FLEET-AWARE weighted split (was round-robin):
                        // faster boxes get proportionally more samples. Learns
                        // each node's throughput over runs; first run falls back
                        // to the brain-speed proxy, then to even split.
                        const assignPlan = _clusterAssign(samples, nodes);
                        const assign = nodes.map((base) => {
                            const p = assignPlan.find(a => a.base === base);
                            return p ? p.samples : [];
                        });
                        const _splitSrc = assignPlan.map(a => a.base.replace(/^https?:\/\//, "") + ":" + a.samples.length + "(" + a.src + ")").join(" ");
                        console.log("[cluster] fleet-aware split -> " + _splitSrc);
                        // dispatch a subset run to each node
                        live._clusterState = { running: true, startedAt: Date.now(), finishedAt: null, split, nodes: [], error: null };
                        for (let i = 0; i < nodes.length; i++) {
                            const base = nodes[i];
                            const mine = (base === selfBase);
                            const subset = assign[i];
                            const nodeRec = { base, mine, samples: subset, done: false, ok: null, error: null, startedAt: Date.now() };   // v2077 -- for throughput learning
                            live._clusterState.nodes.push(nodeRec);
                            if (!subset.length) { nodeRec.done = true; nodeRec.ok = true; continue; }
                            const opts = { split, samples: subset.join(","), workers, out: "../submission.csv", gpu: useGpu, adaptive: useAdaptive, subvoxel: useSubvoxel };
                            if (mine) {
                                const r = await cellTrackingBridge.run("run_pipeline", opts);
                                if (!r || !r.ok) { nodeRec.done = true; nodeRec.ok = false; nodeRec.error = (r && r.error) || "local start failed"; }
                            } else {
                                await new Promise((resolve) => {
                                    httpJson(base + "/celltrack/run", "POST", { script: "run_pipeline", opts }, (e, code, body) => {
                                        if (e) { nodeRec.done = true; nodeRec.ok = false; nodeRec.error = "dispatch failed: " + (e.message || e); }
                                        else { try { const j = JSON.parse(body || "{}"); if (!j.ok) { nodeRec.done = true; nodeRec.ok = false; nodeRec.error = j.error || "peer refused"; } } catch {} }
                                        resolve();
                                    });
                                });
                            }
                        }
                        sendJson({ ok: true, split, nodes: live._clusterState.nodes.map(n => ({ base: n.base, mine: n.mine, samples: n.samples })),
                            splitBasis: assignPlan.map(a => ({ base: a.base, n: a.samples.length, by: a.src })) });   // v2077 -- show WHY each box got its share
                    } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
                })();
            });
            return;
        }
        if (_psp === "/celltrack/cluster-status" && req.method === "GET") {
            // v1884 — ?peer= forwards to that node's cluster-status, so any box can WATCH
            // a cluster that another node (e.g. the box that launched it) is running.
            const _q = new URLSearchParams(req.url.split("?")[1] || "");
            const _wp = _q.get("peer");
            if (_wp) {
                const base = _peerBase(_wp);
                if (!_peerOkC(base)) { sendJson({ ok: false, error: "unknown or non-LAN peer" }, 400); return; }
                httpJson(base + "/celltrack/cluster-status", "GET", null, (e, code, body) => {
                    if (e) { sendJson({ ok: false, error: "peer unreachable: " + (e.message || e) }, 502); return; }
                    res.writeHead(code || 200, { "Content-Type": "application/json" }); res.end(body || "{}");
                });
                return;
            }
            (async () => {
                const cs = live._clusterState;
                if (!cs) { sendJson({ ok: true, running: false, nodes: [] }); return; }
                // poll each not-yet-done node's status
                for (const n of cs.nodes) {
                    if (n.done) continue;
                    try {
                        const body = await new Promise((resolve) => {
                            if (n.mine) { resolve(JSON.stringify(cellTrackingBridge.status())); }
                            else httpJson(n.base + "/celltrack/status", "GET", null, (e, code, b) => resolve(e ? null : b));
                        });
                        if (body) { const st = JSON.parse(body); if (st && st.finishedAt) { n.done = true; n.ok = (st.exitCode === 0); if (st.exitCode !== 0) n.error = "exit " + st.exitCode;
                            // v2077 -- learn this node's throughput for the next run's split
                            if (n.ok && n.samples && n.samples.length && n.startedAt) _clusterRecordThroughput(n.base, n.samples.length, Date.now() - n.startedAt);
                        } n.running = !!(st && st.running); }
                    } catch {}
                }
                const allDone = cs.nodes.every(n => n.done);
                if (allDone && cs.running) { cs.running = false; cs.finishedAt = Date.now(); }
                sendJson({ ok: true, running: cs.running, split: cs.split, startedAt: cs.startedAt, finishedAt: cs.finishedAt,
                    nodes: cs.nodes.map(n => ({ base: n.base, mine: n.mine, samples: n.samples, done: n.done, ok: n.ok, running: !!n.running, error: n.error })) });
            })();
            return;
        }
        if (_psp === "/celltrack/cluster-gather" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
            (async () => {
                const cs = live._clusterState;
                if (!cs) { sendJson({ ok: false, error: "no cluster run to gather" }); return; }
                try {
                    const parts = [];
                    for (const n of cs.nodes) {
                        if (!n.samples || !n.samples.length) continue;
                        if (n.ok === false) continue;   // skip failed nodes; merge what we have
                        let text = null;
                        if (n.mine) {
                            const latest = cellTrackingBridge.findLatestSubmission();
                            if (latest) { try { text = fs.readFileSync(latest.full, "utf8"); } catch {} }
                        } else {
                            text = await new Promise((resolve) => {
                                fetch(n.base + "/celltrack/download", { signal: AbortSignal.timeout(60000) })
                                    .then(r => r.text()).then(resolve).catch(() => resolve(null));
                            });
                        }
                        if (text) parts.push(text);
                        else n.error = (n.error || "") + " (no submission to gather)";
                    }
                    const merged = cellTrackingBridge.mergeSubmissions(parts, path.join(__dirname, "..", "cell-tracking", "submission.csv"));
                    if (!merged.ok) { sendJson(merged, 200); return; }
                    sendJson({ ok: true, merged: merged.rows, name: merged.name, gathered: parts.length, nodes: cs.nodes.length });
                } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
            })();
            return;
        }
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/celltrack/volume-list") {
        const q = new URLSearchParams(req.url.split("?")[1] || "");
        const peer = q.get("peer");
        if (peer) {
            const base = _peerBase(peer);
            httpJson(base + "/celltrack/volume-list", "GET", null, (e, code, body) => { if (e) { sendJson({ ok: false, error: "peer unreachable" }, 502); return; } res.writeHead(code || 200, { "Content-Type": "application/json" }); res.end(body || "{}"); });
            return;
        }
        sendJson(cellTrackingBridge.listVolumes());
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/celltrack/volume-meta") {
        const q = new URLSearchParams(req.url.split("?")[1] || "");
        const peer = q.get("peer");
        if (peer) {
            const base = _peerBase(peer);
            httpJson(base + "/celltrack/volume-meta?sample=" + encodeURIComponent(q.get("sample") || ""), "GET", null, (e, code, body) => { if (e) { sendJson({ ok: false, error: "peer unreachable" }, 502); return; } res.writeHead(code || 200, { "Content-Type": "application/json" }); res.end(body || "{}"); });
            return;
        }
        const meta = cellTrackingBridge.volumeMeta(q.get("sample"));
        if (!meta) { sendJson({ ok: false, error: "no volume for that sample — run Export volume first" }, 404); return; }
        sendJson({ ok: true, meta });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/celltrack/volume") {
        const q = new URLSearchParams(req.url.split("?")[1] || "");
        const peer = q.get("peer");
        const tParam = q.get("t");
        if (peer) {
            const base = _peerBase(peer);
            (async () => {
                try {
                    const purl = base + "/celltrack/volume?sample=" + encodeURIComponent(q.get("sample") || "") + (tParam != null && tParam !== "" ? ("&t=" + encodeURIComponent(tParam)) : "");
                    const r = await fetch(purl, { signal: AbortSignal.timeout(120000) });
                    const ab = await r.arrayBuffer();
                    res.writeHead(r.status, { "Content-Type": r.headers.get("content-type") || "application/octet-stream" });
                    res.end(Buffer.from(ab));
                } catch (e) { sendJson({ ok: false, error: "peer volume fetch failed" }, 502); }
            })();
            return;
        }
        // v1883 — per-frame streaming: ?t=N returns just that timepoint's bytes; no t = whole volume.
        if (tParam != null && tParam !== "") {
            const fbuf = cellTrackingBridge.readVolumeFrame(q.get("sample"), tParam);
            if (!fbuf) { sendJson({ ok: false, error: "no volume frame for that sample/t" }, 404); return; }
            res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Length": fbuf.length, "Cache-Control": "no-store" });
            res.end(fbuf);
            return;
        }
        const buf = cellTrackingBridge.readVolumeBytes(q.get("sample"));
        if (!buf) { sendJson({ ok: false, error: "no volume bytes for that sample" }, 404); return; }
        res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Length": buf.length, "Cache-Control": "no-store" });
        res.end(buf);
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/celltrack/tracks") {
        const q = new URLSearchParams(req.url.split("?")[1] || "");
        const peer = q.get("peer");
        if (peer) {
            const base = _peerBase(peer);
            let ok = false;
            try { const known = new Set(); for (const p of (assetSync.loadPeers() || [])) { const b = _peerBase(p); if (b) known.add(b); } try { known.add(_peerBase(assetSync.selfUrl(PORT))); } catch {} ok = known.has(base); } catch {}
            if (!ok) { sendJson({ ok: false, error: "unknown or non-LAN peer" }, 400); return; }
            httpJson(base + "/celltrack/tracks", "GET", null, (e, code, body) => {
                if (e) { sendJson({ ok: false, error: "peer unreachable: " + (e.message || e) }, 502); return; }
                res.writeHead(code || 200, { "Content-Type": "application/json" }); res.end(body || "{}");
            });
            return;
        }
        sendJson(cellTrackingBridge.tracksJson());
        return;
    }
    // v1880 — single-peer DISPATCH. Galaxina's panel can hand a Cell Tracking run to a
    // chosen LAN peer (e.g. PurtyGF): forward run/log/status/download to that peer's own
    // /celltrack/* routes. Peer must be a known LAN peer (no arbitrary hosts).
    {
        const _psp = req.url.split("?")[0];
        const _peerOk = (base) => {
            if (!base) return false;
            try { if (assetSync.isLanPeerUrl && !assetSync.isLanPeerUrl(base)) return false; } catch {}
            // must be one of our known peers (or self) — never an arbitrary URL from the client
            try {
                const known = new Set();
                for (const p of (assetSync.loadPeers() || [])) { const b = _peerBase(p); if (b) known.add(b); }
                try { known.add(_peerBase(assetSync.selfUrl(PORT))); } catch {}
                return known.has(_peerBase(base));
            } catch { return false; }
        };
        if (_psp === "/celltrack/peer-run" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
            readJson((d) => {
                const base = _peerBase((d && d.peer) || "");
                if (!_peerOk(base)) { sendJson({ ok: false, error: "unknown or non-LAN peer" }, 400); return; }
                httpJson(base + "/celltrack/run", "POST", { script: (d && d.script) || "run_pipeline", opts: (d && d.opts) || {} }, (e, code, body) => {
                    if (e) { sendJson({ ok: false, error: "peer unreachable: " + (e.message || e) }, 502); return; }
                    res.writeHead(code || 200, { "Content-Type": "application/json" }); res.end(body || "{}");
                });
            });
            return;
        }
        if (_psp === "/celltrack/peer-log" && req.method === "GET") {
            const q = new URLSearchParams(req.url.split("?")[1] || "");
            const base = _peerBase(q.get("peer") || "");
            if (!_peerOk(base)) { sendJson({ ok: false, error: "unknown or non-LAN peer" }, 400); return; }
            httpJson(base + "/celltrack/log?since=" + encodeURIComponent(q.get("since") || "0"), "GET", null, (e, code, body) => {
                if (e) { sendJson({ ok: false, error: "peer unreachable: " + (e.message || e) }, 502); return; }
                res.writeHead(code || 200, { "Content-Type": "application/json" }); res.end(body || "{}");
            });
            return;
        }
        if (_psp === "/celltrack/peer-status" && req.method === "GET") {
            const q = new URLSearchParams(req.url.split("?")[1] || "");
            const base = _peerBase(q.get("peer") || "");
            if (!_peerOk(base)) { sendJson({ ok: false, error: "unknown or non-LAN peer" }, 400); return; }
            httpJson(base + "/celltrack/status", "GET", null, (e, code, body) => {
                if (e) { sendJson({ ok: false, error: "peer unreachable: " + (e.message || e) }, 502); return; }
                res.writeHead(code || 200, { "Content-Type": "application/json" }); res.end(body || "{}");
            });
            return;
        }
        if (_psp === "/celltrack/peer-download" && req.method === "GET") {
            const q = new URLSearchParams(req.url.split("?")[1] || "");
            const base = _peerBase(q.get("peer") || "");
            if (!_peerOk(base)) { sendJson({ ok: false, error: "unknown or non-LAN peer" }, 400); return; }
            // pull the peer's submission.csv straight through so Galaxina's viewer/download works on peer results
            (async () => {
                try {
                    const r = await fetch(base + "/celltrack/download", { signal: AbortSignal.timeout(60000) });
                    const ab = await r.arrayBuffer();
                    res.writeHead(r.status, { "Content-Type": r.headers.get("content-type") || "text/csv", "Content-Disposition": r.headers.get("content-disposition") || "attachment; filename=\"submission.csv\"" });
                    res.end(Buffer.from(ab));
                } catch (e) { sendJson({ ok: false, error: "peer download failed: " + (e && e.message || e) }, 502); }
            })();
            return;
        }
    }
    if (req.method === "GET" && req.url === "/celltrack/viz-list") {
        sendJson(cellTrackingBridge.listViz());
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/celltrack/viz") {
        const q = new URLSearchParams(req.url.split("?")[1] || "");
        const buf = cellTrackingBridge.readViz(q.get("name"));
        if (!buf) { sendJson({ ok: false, error: "image not found" }, 404); return; }
        res.writeHead(200, { "Content-Type": "image/png", "Content-Length": buf.length, "Cache-Control": "no-store" });
        res.end(buf);
        return;
    }
    if (req.method === "GET" && req.url === "/celltrack/download") {
        const latest = cellTrackingBridge.findLatestSubmission();
        if (!latest) { sendJson({ ok: false, error: "no submission CSV found yet" }, 404); return; }
        try {
            const data = fs.readFileSync(latest.full);
            res.writeHead(200, { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=\"" + latest.name + "\"", "Content-Length": data.length });
            res.end(data);
        } catch (e) { sendJson({ ok: false, error: String(e.message || e) }, 500); }
        return;
    }
    return NEXT;
};
