// WebGLEngine/ai-bridge/routes/runtime.js -- 2026-12-30 -- /runtime ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 2 places, so there are 2 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { __dirname, fs, JSONH, live, os, path }) {
    if (req.method === "GET" && req.url === "/runtime") {
        const isBun = typeof Bun !== "undefined" || !!(process.versions && process.versions.bun);
        let bunAvail = isBun;
        if (!bunAvail) { try { require("child_process").execSync(process.platform === "win32" ? "where bun" : "which bun", { stdio: "ignore", timeout: 3000, windowsHide: true }); bunAvail = true; } catch {} }
        // v1202 — probe optional deps ONCE and cache. These 11 sync require()s ran
        // on EVERY /runtime call, blocking the single-threaded event loop long
        // enough that the very next POST /runtime/prefer queued behind it — so the
        // settings card sat on "Bun: checking..." / "saving..." forever. Cached now.
        if (!live._runtimeFeatureCache) {
            const probe = (name) => { try { require(name); return { ok: true }; } catch (e) { return { ok: false, error: String((e && e.message) || e).slice(0, 140) }; } };
            const features = {
                "discord.js":        probe("discord.js"),
                "@discordjs/voice":  probe("@discordjs/voice"),
                "ffmpeg-static":     probe("ffmpeg-static"),
                "libsodium-wrappers": probe("libsodium-wrappers"),
                "opusscript":        probe("opusscript"),
                "openrgb-sdk":       probe("openrgb-sdk"),
                "mqtt":              probe("mqtt"),
                "aedes":             probe("aedes"),
                "bonjour-service":   probe("bonjour-service"),
                "selfsigned":        probe("selfsigned"),
                "ws":                probe("ws"),
            };
            live._runtimeFeatureCache = { features, degraded: Object.keys(features).filter(k => !features[k].ok) };
        }
        const features = live._runtimeFeatureCache.features, degraded = live._runtimeFeatureCache.degraded;
        res.writeHead(200, JSONH);
        res.end(JSON.stringify({
            runtime: isBun ? "bun" : "node",
            version: isBun ? (process.versions.bun || "?") : process.versions.node,
            node: process.versions.node || null,
            bun: (process.versions && process.versions.bun) || null,
            useBun: (fs.existsSync(path.join(os.homedir(), ".voxelbridge", "use_bun.flag")) || fs.existsSync(path.join(__dirname, "use_bun.flag"))),
            bunAvailable: bunAvail,
            features,
            degraded,
            voiceReady: features["@discordjs/voice"].ok && features["discord.js"].ok,
        }));
        return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { __dirname, ENGINE_ROOT, fs, JSONH, os, path, sendJson }) {
    // v3967 -- RUN tools/ship/bunSurface.mjs UNDER A NAMED RUNTIME AND HAND BACK ITS JSON.
    //
    // The point of that tool is COMPARISON: the same probes under Node and under Bun, where a difference is the
    // answer and a shared failure is the box. Doing that by hand means two terminals and a diff, on a rig that
    // is usually being driven from a browser -- so the page gets a button and this is what it calls.
    //
    // *** THE RUNTIME IS AN ALLOWLIST, NOT A PARAMETER. *** It picks between two fixed spellings and spawns one
    // fixed script. A route that took a command, or an interpreter path, from the query string would be a
    // remote shell wearing a diagnostic's clothes -- and this box exposes a tunnel.
    if (req.method === "GET" && req.url.split("?")[0] === "/runtime/surface") {
        const want = new URL(req.url, "http://x").searchParams.get("rt") === "bun" ? "bun" : "node";
        const script = path.join(ENGINE_ROOT, "tools", "ship", "bunSurface.mjs");
        if (!fs.existsSync(script)) { sendJson({ ok: false, error: "tools/ship/bunSurface.mjs is not in this tree" }); return; }
        // `node` is THIS process's own executable rather than the name "node": a box can be running the bridge
        // under a Node that is not the one on PATH, and the surface of the runtime serving this page is the one
        // the page is asking about. For bun there is no such handle, so the PATH name is all there is -- and a
        // box without bun gets a clean "not installed" instead of a spawn error nobody can read.
        const cmd = want === "bun" ? "bun" : process.execPath;
        require("child_process").execFile(cmd, [script, "--json"], { timeout: 120000, windowsHide: true, maxBuffer: 4 * 1024 * 1024 },
            (err, stdout, stderr) => {
                if (err && !stdout) {
                    sendJson({ ok: false, runtime: want,
                               error: want === "bun" && /ENOENT|not found/i.test(String(err.message || ""))
                                   ? "bun is not on PATH on this box -- install it, or run the Node column only"
                                   : String((err && err.message) || err).slice(0, 300) });
                    return;
                }
                try { sendJson(Object.assign({ ok: true }, JSON.parse(stdout))); }
                catch (e) { sendJson({ ok: false, runtime: want, error: "bunSurface did not return JSON", out: String(stdout).slice(0, 400), err: String(stderr).slice(0, 200) }); }
            });
        return;
    }
    // v3997 -- RUN tools/roundhouse/runtimeBench.mjs UNDER A NAMED RUNTIME AND HAND BACK ITS JSON.
    //
    // A SECOND FIXED ROUTE RATHER THAN A SCRIPT PARAMETER ON THE FIRST ONE, and that is the whole design note.
    // /runtime/surface's own header says "THE RUNTIME IS AN ALLOWLIST, NOT A PARAMETER... a route that took a
    // command, or an interpreter path, from the query string would be a remote shell wearing a diagnostic's
    // clothes". Adding `&script=` to it would have been exactly that, so the script stays hardcoded here too and
    // the only thing the caller chooses is which of two spellings to spawn.
    //
    // WHAT IT MEASURES IS NOT WHAT bunSurface MEASURES. That tool asks "does this work"; this one asks "how
    // fast, and do the two runtimes agree on the answer" -- and the measured result is that they trade places
    // depending on the shape of the inner loop, so a single number would be false in both directions.
    if (req.method === "GET" && req.url.split("?")[0] === "/runtime/bench") {
        const want = new URL(req.url, "http://x").searchParams.get("rt") === "bun" ? "bun" : "node";
        const script = path.join(ENGINE_ROOT, "tools", "roundhouse", "runtimeBench.mjs");
        if (!fs.existsSync(script)) { sendJson({ ok: false, error: "tools/roundhouse/runtimeBench.mjs is not in this tree" }); return; }
        const cmd = want === "bun" ? "bun" : process.execPath;
        require("child_process").execFile(cmd, [script, "--json"], { timeout: 300000, windowsHide: true, maxBuffer: 4 * 1024 * 1024 },
            (err, stdout, stderr) => {
                if (err && !stdout) {
                    sendJson({ ok: false, runtime: want,
                               error: want === "bun" && /ENOENT|not found/i.test(String(err.message || ""))
                                   ? "bun is not on PATH on this box -- install it, or run the Node column only"
                                   : String((err && err.message) || err).slice(0, 300) });
                    return;
                }
                try { sendJson(Object.assign({ ok: true }, JSON.parse(stdout))); }
                catch (e) { sendJson({ ok: false, runtime: want, error: "runtimeBench did not return JSON", out: String(stdout).slice(0, 400), err: String(stderr).slice(0, 200) }); }
            });
        return;
    }
    // v4006 -- WHICH OF BUN'S ADVERTISED NATIVE APIS ARE ACTUALLY ON THIS BOX, AND WOULD ANY OF THEM SAVE US
    // A DEPENDENCY. A THIRD FIXED ROUTE, for the same reason /runtime/bench is one: /runtime/surface's header
    // forbids taking a script from the query string, so each probe gets its own route and the caller's only
    // choice remains which of two allowlisted spellings to spawn.
    //
    // Keith asked for "a test Bun.WebView page" after reading that Bun 1.4 ships a native Playwright
    // replacement. THE HONEST PAGE IS A PROBE: on the bun this tree has, Bun.WebView is UNDEFINED, and a page
    // that "used" it would either be a mock or would throw on load and teach the reader the feature is BROKEN
    // rather than ABSENT. Those are different facts and this tree has a standing rule about the pair.
    if (req.method === "GET" && req.url.split("?")[0] === "/runtime/native") {
        const want = new URL(req.url, "http://x").searchParams.get("rt") === "bun" ? "bun" : "node";
        const script = path.join(ENGINE_ROOT, "tools", "ship", "bunNative.mjs");
        if (!fs.existsSync(script)) { sendJson({ ok: false, error: "tools/ship/bunNative.mjs is not in this tree" }); return; }
        const cmd = want === "bun" ? "bun" : process.execPath;
        require("child_process").execFile(cmd, [script, "--json"], { timeout: 60000, windowsHide: true, maxBuffer: 4 * 1024 * 1024 },
            (err, stdout, stderr) => {
                if (err && !stdout) {
                    sendJson({ ok: false, runtime: want,
                               error: want === "bun" && /ENOENT|not found/i.test(String(err.message || ""))
                                   ? "bun is not on PATH on this box -- install it, or read the Node column only"
                                   : String((err && err.message) || err).slice(0, 300) });
                    return;
                }
                try { sendJson(Object.assign({ ok: true }, JSON.parse(stdout))); }
                catch (e) { sendJson({ ok: false, runtime: want, error: "bunNative did not return JSON", out: String(stdout).slice(0, 400), err: String(stderr).slice(0, 200) }); }
            });
        return;
    }
    if (req.method === "GET" && req.url === "/runtime/prefer") {
        res.writeHead(200, JSONH);
        res.end(JSON.stringify({ useBun: (fs.existsSync(path.join(os.homedir(), ".voxelbridge", "use_bun.flag")) || fs.existsSync(path.join(__dirname, "use_bun.flag"))) }));
        return;
    }
    if (req.method === "POST" && req.url === "/runtime/prefer") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 512) req.destroy(); });
        req.on("end", () => {
            let j = {}; try { j = JSON.parse(body || "{}"); } catch {}
            // v1562 - persist in ~/.voxelbridge so the Bun/Node choice survives a self-update; also
            // mirror the in-tree flag for the packager/showcase exporters that read it.
            const persistDir = path.join(os.homedir(), ".voxelbridge");
            const flags = [path.join(persistDir, "use_bun.flag"), path.join(__dirname, "use_bun.flag")];
            const note = "# Presence of this file selects Bun for the ai-bridge boot (if bun is on PATH). Delete to use Node. Managed by Settings -> Runtime.\n";
            try { fs.mkdirSync(persistDir, { recursive: true }); } catch {}
            for (const flag of flags) { try { if (j.useBun) fs.writeFileSync(flag, note); else if (fs.existsSync(flag)) fs.unlinkSync(flag); } catch (e) {} }
            res.writeHead(200, JSONH);
            res.end(JSON.stringify({ ok: true, useBun: fs.existsSync(flags[0]) || fs.existsSync(flags[1]) }));
        });
        return;
    }
    return NEXT;
};
