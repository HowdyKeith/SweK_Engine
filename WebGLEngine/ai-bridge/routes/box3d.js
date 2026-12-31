// WebGLEngine/ai-bridge/routes/box3d.js -- 2026-12-30 -- /box3d ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _box3dAnnounceArtifact, _box3dPrereqs, _box3dPullFromPeers, _box3dStamp, _box3dVersionNum, _box3dWriteStamp, _isTrustedReq, ENGINE_ROOT, fabric, fs, path, readJson, sendJson }) {
    if (req.url.split("?")[0].startsWith("/box3d/")) {
        const p = req.url.split("?")[0];
        global._box3dBuild = global._box3dBuild || { running: false, log: "", exit: null, startedAt: 0, finishedAt: 0 };
        const B = global._box3dBuild;
        const _which = (cmd) => { try { const r = require("child_process").spawnSync(cmd, ["--version"], { shell: true, timeout: 8000 }); return r.status === 0 ? String(r.stdout || r.stderr || "").split(/\r?\n/)[0].slice(0, 80) : null; } catch { return null; } };
        const _art = () => {
            const dir = path.join(ENGINE_ROOT, "vendor", "box3d");
            const js = path.join(dir, "box3d.js"), wasm = path.join(dir, "box3d.wasm");
            const st = (f) => { try { const s = fs.statSync(f); return { size: s.size, mtime: s.mtimeMs }; } catch { return null; } };
            return { js: st(js), wasm: st(wasm), ready: !!(st(js) && st(wasm)) };
        };
        if (p === "/box3d/status" && req.method === "GET") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            // v2289 -- ASYNC + cached prereq probe (see _box3dPrereqs). Never spawnSync on the request thread:
            // a Windows `bash` probe cold-starts WSL and used to freeze the whole event loop, stalling the
            // gauges + spinning this page. _box3dPrereqs awaits off-thread (capped 4s) so the loop stays free.
            (async () => {
                let prereqs = { bash: false, git: false, emcc: null };
                try { prereqs = await _box3dPrereqs(); } catch (e) {}
                sendJson({
                    stamp: _box3dStamp(),   // v2517 -- which build IS this? null = built before v2517, or never built
                    ok: true, platform: process.platform,
                    prereqs,
                artifact: _art(),
                build: { running: B.running, exit: B.exit, startedAt: B.startedAt, finishedAt: B.finishedAt, logTail: B.log.slice(-1200) },
                script: "physics/box3d/build-box3d-wasm.sh",
                hints: process.platform === "win32"
                    ? "Windows has no bash for the build script (WSL/git-bash needed), so this box AUTO-PULLS the built WASM from a fleet peer that has it -- on startup, every few minutes, and the moment a peer appears. Build it once on a box with emsdk (the Mac) and it copies here on its own; or press 'Pull from peer' to do it now. To build locally instead: run inside WSL or git-bash. emsdk: git clone emscripten-core/emsdk; ./emsdk install latest; ./emsdk activate latest; source ./emsdk_env.sh"
                    : "emsdk: git clone https://github.com/emscripten-core/emsdk && cd emsdk && ./emsdk install latest && ./emsdk activate latest && source ./emsdk_env.sh",
                });
            })();
            return;
        }
        if (p === "/box3d/log" && req.method === "GET") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
            res.end(B.log || "(no build has run yet)");
            return;
        }
        if (p === "/box3d/build" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            if (B.running) { sendJson({ ok: false, error: "a build is already running" }); return; }
            readJson((d) => {
                const tag = String((d && d.tag) || "").trim();
                const script = path.join(ENGINE_ROOT, "physics", "box3d", "build-box3d-wasm.sh");
                if (!fs.existsSync(script)) { sendJson({ ok: false, error: "build script missing: " + script }); return; }
                B.running = true; B.exit = null; B.startedAt = Date.now(); B.finishedAt = 0;
                B.log = "[box3d-build] started " + new Date().toISOString() + (tag ? (" tag=" + tag) : "") + "\n";
                const push = (d2) => { B.log = (B.log + d2.toString()).slice(-32768); };
                let child;
                try {
                    child = require("child_process").spawn("bash", [script], {
                        cwd: ENGINE_ROOT, windowsHide: true,
                        env: Object.assign({}, process.env, tag ? { BOX3D_TAG: tag } : {}),
                    });
                } catch (e) { B.running = false; B.exit = -1; push("spawn failed: " + (e && e.message) + "\n"); sendJson({ ok: false, error: "could not spawn bash: " + (e && e.message) }); return; }
                child.on("error", (e) => { B.running = false; B.exit = -1; B.finishedAt = Date.now(); push("\n[box3d-build] error: " + (e && e.message) + (process.platform === "win32" ? " (bash not found — install WSL or Git Bash)" : "") + "\n"); });
                child.stdout.on("data", push); child.stderr.on("data", push);
                child.on("exit", (code) => { B.running = false; B.exit = code; B.finishedAt = Date.now(); if (code === 0) { const st = _box3dWriteStamp(); if (st) { push("[box3d-build] stamped " + st.builtBy + " sha " + st.sha256 + "\n"); _box3dAnnounceArtifact(st); } } push("\n[box3d-build] exited " + code + (code === 0 ? " — artifact should be at /vendor/box3d/" : "") + "\n"); });
                sendJson({ ok: true, started: true });
            });
            return;
        }
        // v2287 -- artifact handoff for the fleet. box3d.wasm is portable: a module built on the Mac (or any
        // box with emsdk) runs bit-identically in another box's browser. So a machine that CANNOT build locally
        // (Galaxina: no WSL / no git-bash, so the bash build script exits 1) can PULL the built artifact from a
        // peer that has it. This is the P2P path -- preferred when a live peer already has it, because it is
        // instant and needs no toolchain. Two halves:
        //   GET  /box3d/artifact?f=js|wasm  -> hand THIS box's built artifact to a mesh peer. Public-on-request
        //                                      (AUTH_PUBLIC) so a passworded box still shares, the same handoff
        //                                      pattern as /update/zip. Read-only; 404 if this box has not built it.
        //   POST /box3d/pull-from-peer      -> find a live peer that HAS it built and copy both files here.
        // v2517 -- A PEER SAYS IT BUILT A NEWER ONE. We decide, it does not push: the announce carries a version
        // and a hash, and we pull only if its version is HIGHER than ours. A peer that could push bytes could
        // overwrite a build someone is mid-way through testing.
        //
        // WHY VERSION AND NOT JUST HASH: a hash does not ORDER. Two different hashes only say "we disagree", and
        // both boxes would pull from each other forever. The version says who is behind.
        if (p === "/box3d/artifact-announce" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            let body = "";
            req.on("data", (c) => { body += c; if (body.length > 4096) { try { req.destroy(); } catch {} } });
            req.on("end", async () => {
                let a; try { a = JSON.parse(body || "{}"); } catch { sendJson({ ok: false, error: "bad json" }); return; }
                const mine = _box3dStamp();
                const theirs = _box3dVersionNum(a.builtBy);
                const ours = _box3dVersionNum(mine && mine.builtBy);
                if (!theirs) { sendJson({ ok: true, action: "ignored", why: "announce carried no version" }); return; }
                if (theirs <= ours) {
                    // Same version but a different hash is worth SAYING rather than acting on: it means the same
                    // SweK version produced two different binaries, which is a real finding (different emsdk,
                    // different flags) and not something a silent pull should paper over.
                    const note = (theirs === ours && mine && a.sha256 && a.sha256 !== mine.sha256)
                        ? "same version, DIFFERENT sha -- two builds of " + a.builtBy + " disagree (emsdk or flags differ). Not pulling; that is worth a look."
                        : "ours is " + (mine ? mine.builtBy : "unstamped") + ", theirs is " + a.builtBy;
                    try { console.log("[box3d] announce from " + (a.host || "a peer") + ": " + note); } catch {}
                    sendJson({ ok: true, action: "kept", why: note });
                    return;
                }
                try { console.log("[box3d] " + (a.host || "a peer") + " built " + a.builtBy + " and we have " + (mine ? mine.builtBy : "an unstamped artifact") + " -- pulling"); } catch {}
                const r = await _box3dPullFromPeers(true);
                // Stamp with THEIR version, not ours: these are their bytes. If the sha we end up with differs
                // from the sha they announced, we pulled from a DIFFERENT peer than the one that announced -- say
                // so rather than quietly claiming their identity.
                if (r && r.ok) {
                    const st = _box3dWriteStamp(a.builtBy, a.host);
                    const mismatch = st && a.sha256 && st.sha256 !== a.sha256;
                    try { console.log("[box3d] pulled " + (st ? st.builtBy + " sha " + st.sha256 : "?") + (mismatch ? " -- NOTE: " + (a.host || "the announcer") + " advertised sha " + a.sha256 + ", so these bytes came from a different peer" : "")); } catch {}
                }
                sendJson({ ok: true, action: r && r.ok ? "pulled" : "pull failed", why: (r && r.error) || null });
            });
            return;
        }
        if (p === "/box3d/artifact" && req.method === "GET") {
            const f = new URLSearchParams(req.url.split("?")[1] || "").get("f") || "";
            const which = f === "js" ? "box3d.js" : f === "wasm" ? "box3d.wasm" : null;
            if (!which) { sendJson({ ok: false, error: "f must be js or wasm" }, 400); return; }
            const file = path.join(ENGINE_ROOT, "vendor", "box3d", which);
            if (!fs.existsSync(file)) { sendJson({ ok: false, error: "box3d not built on this box" }, 404); return; }
            try {
                const st = fs.statSync(file);
                res.writeHead(200, {
                    "Content-Type": which.endsWith(".wasm") ? "application/wasm" : "text/javascript; charset=utf-8",
                    "Content-Length": st.size, "Cache-Control": "no-store",
                });
                fs.createReadStream(file).pipe(res);
            } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }, 500); }
            return;
        }
        if (p === "/box3d/pull-from-peer" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            // v2517 -- a hand-clicked pull must stamp too. Without this the box stays "unstamped" after pulling,
            // so the next announce makes it pull the same bytes again, and the one after that, forever.
            // We do not know who built these bytes here (the artifact route serves bytes, not identity), so ask
            // the source for its stamp and carry it across rather than claiming the build as our own.
            _box3dPullFromPeers(true).then(async (r) => {
                if (r && r.ok && r.from) {
                    let src = null;
                    try {
                        const j = await fetch(String(r.from).replace(/\/$/, "") + "/box3d/status", { signal: AbortSignal.timeout(5000) }).then((x) => x.json());
                        src = j && j.stamp;
                    } catch {}
                    const st = _box3dWriteStamp(src && src.builtBy, src && src.host);
                    // An unstamped source is not a failure: it is a box running something older than v2517, and
                    // "unknown" is the honest record of that. It is not the same as "current".
                    r.stamp = st;
                    r.sourceStamped = !!(src && src.builtBy);
                }
                sendJson(r);
            }).catch((e) => sendJson({ ok: false, error: String((e && e.message) || e) }));
            return;
        }
        // v2272 -- cross-machine determinism sync. Each machine runs the canonical box3d scenario and POSTs its
        // finalHash; GET reports every machine's hash + whether they all agree (the lockstep precondition).
        if (p === "/box3d/sync" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            readJson((d) => {
                global._box3dSync = global._box3dSync || {};
                const propagated = !!(d && d._propagated);
                let machine = String((d && d.machine) || "unknown").slice(0, 60);
                // v2293 -- stable per-box key. A LOCAL report defaults its machine name from render mode
                // ("this-wasm" / "this-fallback"), so the SAME box keyed differently across modes and looked like
                // two machines that "diverge". For a local post, key by this box's real identity name instead,
                // and drop stale placeholder rows so an earlier fallback run can't masquerade as a 2nd machine.
                if (!propagated) {
                    let idName = ""; try { idName = (fabric.identity() || {}).name || ""; } catch (e) {}
                    if (idName && /^(this-wasm|this-fallback|unknown)?$/i.test(machine)) machine = idName.slice(0, 60);
                    for (const k of Object.keys(global._box3dSync)) { if (/^(this-wasm|this-fallback|unknown)$/i.test(k)) delete global._box3dSync[k]; }
                }
                const rec = { hash: String((d && d.hash) || ""), checkpoints: Array.isArray(d && d.checkpoints) ? d.checkpoints.map(String).slice(0, 16) : [], mode: String((d && d.mode) || ""), at: Date.now() };
                global._box3dSync[machine] = rec;
                sendJson({ ok: true, machine });
                // v2293 -- P2P PROPAGATION (depth-1). This is what makes the cross-machine check actually
                // cross-machine: a LOCAL report is pushed to every peer so BOTH boxes' tables show BOTH hashes
                // and can compare. Peers receive _propagated:true and store WITHOUT re-fanning, so it cannot
                // cascade (the same discipline that fixed the whoami fork-bomb). Each box runs the check once;
                // then both show 2 rows and a real SYNCHRONIZED / DIVERGED verdict -- no shared server.
                // v2301 -- push to the ROSTER directly, NOT fabric.livePeers(): livePeers probes /fabric/whoami
                // (not public), which 401s on a passworded box, so the report never crossed and both boxes sat
                // at "1 so far" forever -- exactly the bug the pull hit before v2295. /box3d/sync is LAN-trusted,
                // so a direct POST to each roster peer lands even when the boxes are passworded.
                if (!propagated && rec.hash) {
                    (async () => {
                        let roster = [];
                        try { roster = (fabric.peers() || []).map((u) => String(u).replace(/\/+$/, "")).filter((b) => /^https?:\/\//.test(b)); } catch (e) {}
                        roster = Array.from(new Set(roster));
                        const body = JSON.stringify({ machine, hash: rec.hash, checkpoints: rec.checkpoints, mode: rec.mode, _propagated: true });
                        await Promise.all(roster.map(async (base) => {
                            try { await fetch(base + "/box3d/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body, signal: AbortSignal.timeout(4000) }); } catch (e) {}
                        }));
                    })();
                }
            });
            return;
        }
        // v2509 -- THE SECOND TIER. A hash says THAT two machines disagree; it cannot say WHERE. Checkpoints
        // bracket it to 150 ticks. A RECORDING pinpoints the frame, because box3d embeds its own state hashes as
        // it records and b3RecPlayer reports the first that fails on replay.
        //
        // WHY THIS IS A SEPARATE TIER AND NOT JUST "SEND RECORDINGS": a hash is 8 bytes and a recording is ~100 KB.
        // Sending one every sync would be absurd. So: hash for DETECTION (cheap, always), recording for DIAGNOSIS
        // (expensive, only once something is already known to be wrong). The page only uploads after a divergence.
        //
        // The server cannot make the recording itself -- box3dLoader.js wants the browser's WASM -- so the PAGE
        // records and posts the bytes, and a peer fetches and adjudicates. Same shape as /box3d/artifact handing a
        // built wasm to a peer.
        if (p === "/box3d/recording" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            const machine = String(new URL(req.url, "http://x").searchParams.get("machine") || "unknown").slice(0, 60);
            const chunks = [];
            let total = 0;
            let aborted = false;
            req.on("data", (c) => {
                total += c.length;
                // A recording of the canonical scenario is ~100-300 KB. Anything past 8 MB is not that, and an
                // unbounded upload into a global is how a box runs out of memory because someone typo'd a curl.
                if (total > 8 * 1024 * 1024) { aborted = true; try { req.destroy(); } catch (e) {} return; }
                chunks.push(c);
            });
            req.on("end", () => {
                if (aborted) { sendJson({ ok: false, error: "recording too large (>8MB)" }); return; }
                global._box3dRec = global._box3dRec || {};
                // One per machine, newest wins. These are diagnostic artifacts, not history: keeping every
                // recording a page ever posted would grow without bound for no benefit.
                global._box3dRec[machine] = { bytes: Buffer.concat(chunks), at: Date.now() };
                sendJson({ ok: true, machine, bytes: total });
            });
            return;
        }
        if (p === "/box3d/recording" && req.method === "GET") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            const q = new URL(req.url, "http://x").searchParams;
            const store = global._box3dRec || {};
            const want = q.get("machine");
            if (!want) {
                // No machine named: list what is on offer, so a page can show a picker rather than guess a name.
                sendJson({ ok: true, machines: Object.entries(store).map(([m, r]) => ({ machine: m, bytes: r.bytes.length, at: r.at })) });
                return;
            }
            const rec = store[want];
            if (!rec) { res.writeHead(404, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "no recording from " + want })); return; }
            res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Length": rec.bytes.length, "Cache-Control": "no-store" });
            res.end(rec.bytes);
            return;
        }
        if (p === "/box3d/sync" && req.method === "GET") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            const reports = global._box3dSync || {};
            const withHash = Object.entries(reports).map(([m, r]) => ({ machine: m, hash: r.hash, checkpoints: r.checkpoints || [], mode: r.mode })).filter((r) => r.hash);
            const synchronized = withHash.length >= 2 && withHash.every((r) => r.hash === withHash[0].hash);
            let divergedAt = null;
            if (!synchronized && withHash.length >= 2) {
                const cpLens = withHash.map((r) => r.checkpoints.length).filter((n) => n > 0);
                const cpLen = cpLens.length ? Math.min.apply(null, cpLens) : 0;
                for (let i = 0; i < cpLen; i++) { const c0 = withHash[0].checkpoints[i]; if (!withHash.every((r) => r.checkpoints[i] === c0)) { divergedAt = i; break; } }
            }
            const mixedModes = new Set(withHash.map((r) => r.mode).filter(Boolean)).size > 1;
            sendJson({ ok: true, reports, synchronized, divergedAt, mixedModes, count: withHash.length });
            return;
        }
    }
    return NEXT;
};
