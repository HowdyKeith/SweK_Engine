// WebGLEngine/ai-bridge/routes/brew.js -- 2026-12-30 -- /brew ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _isTrustedReq, brewFormulaBridge, buildName, fs, githubBridge, path, readJson, sendJson, sysadminBridge }) {
    // v1818 — generate a Homebrew formula for `brew install swek-engine`. Computes the
    // real sha256 of the latest engine zip in the Downloads folder and emits the Ruby
    // formula + the tap/install commands + the one-time publishing steps.
    // v1819 — one-button steps 1-3: publish a GitHub release with the engine zip,
    // create the public homebrew-swek tap repo (if absent), and commit the formula.
    // Each step reports clearly; if the GitHub token is missing it returns needsToken
    // with a deep-link to the GitHub Manager settings section instead of failing opaquely.
    if (req.method === "POST" && req.url.split("?")[0] === "/brew/publish-tap") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson((d) => {
            (async () => {
                const steps = [];
                const push = (k, ok, msg) => steps.push({ step: k, ok, msg });
                try {
                    d = d || {};
                    // 0. token / owner present?
                    const gstat = githubBridge.status();
                    if (!gstat || !gstat.hasToken) {
                        sendJson({ ok: false, needsToken: true, settingsLink: "/index.html?forceEngine=1&settings=githubManager",
                            error: "A GitHub personal access token (repo scope) is required to publish. Add it in Settings → GitHub Manager." });
                        return;
                    }
                    const owner = gstat.owner || "HowdyKeith";
                    const engineRepo = (d.engineRepo || gstat.engineRepo || "SweK-Engine");

                    // locate the newest engine zip in Downloads
                    let zipPath = d.zipPath;
                    if (!zipPath) {
                        const dlDir = (function(){ try { return sysadminBridge.downloadsDir(); } catch(e){ return path.join(require("os").homedir(), "Downloads"); } })();
                        let newest = null, newestV = -1;
                        try { for (const f of fs.readdirSync(dlDir)) { const p2 = buildName.parseBuildZip(f); if (p2 && p2.version > newestV) { newestV = p2.version; newest = path.join(dlDir, f); } } } catch (e) {}
                        zipPath = newest;
                    }
                    if (!zipPath) { sendJson({ ok: false, error: "no EngineProject_vNNNN.zip found in Downloads to publish" }, 404); return; }
                    const verMatch = String(zipPath).match(/(?:SweK_Engine|EngineProject)_v(\d+)\.zip/i);
                    const version = (d.version || (verMatch && verMatch[1]) || "0").toString().replace(/^v/, "");
                    const tag = "v" + version;
                    const assetName = "EngineProject_v" + version + ".zip";

                    // STEP 1 — publish the release + upload the zip as an asset
                    let dlUrl = "https://github.com/" + owner + "/" + engineRepo + "/releases/download/" + tag + "/" + assetName;
                    const rel = await githubBridge.createRelease({ repo: engineRepo, tag, name: "SweK Engine " + tag, body: "SweK Engine " + tag + " — auto-published for Homebrew." });
                    if (!rel.ok) {
                        // a release for this tag may already exist — that's fine, we can still attach/point to it
                        push("release", false, "release: " + (rel.error || "failed") + " (continuing — tag may already exist)");
                    } else {
                        const up = await githubBridge.uploadAsset({ repo: engineRepo, releaseId: rel.id, uploadUrl: rel.uploadUrl, filePath: zipPath });
                        if (up.ok && up.url) { dlUrl = up.url; push("release", true, "published " + tag + " + uploaded " + assetName); }
                        else push("release", false, "release made, asset upload: " + (up.error || "failed") + " — the formula URL assumes the standard release-asset path");
                    }

                    // build the formula now that we know the real URL + sha
                    const gen = await brewFormulaBridge.generateFromZip({ zipPath, url: dlUrl, version, owner });
                    if (!gen.ok) { sendJson({ ok: false, error: "formula generation failed: " + gen.error, steps }, 200); return; }

                    // STEP 2 — create the homebrew-swek tap repo (idempotent: ignore "already exists")
                    const tapRepo = "homebrew-swek";
                    const cr = await githubBridge.createRepo({ name: tapRepo, description: "Homebrew tap for the SweK Engine", priv: false, autoInit: true });
                    if (cr.ok) push("tap-repo", true, "created public repo " + owner + "/" + tapRepo);
                    else if (/exist|already/i.test(cr.error || "")) push("tap-repo", true, "tap repo " + owner + "/" + tapRepo + " already exists");
                    else push("tap-repo", false, "tap repo: " + (cr.error || "failed"));

                    // STEP 3 — commit Formula/swek-engine.rb (update if it already exists)
                    let existingSha = null;
                    try { const ex = await githubBridge.getFile({ repo: tapRepo, path: "Formula/swek-engine.rb" }); if (ex.ok) existingSha = ex.sha; } catch (e) {}
                    const pf = await githubBridge.putFile({ repo: tapRepo, path: "Formula/swek-engine.rb", content: gen.formula, message: "swek-engine " + tag, sha: existingSha || undefined });
                    if (pf.ok) push("formula", true, "committed Formula/swek-engine.rb (" + tag + ")");
                    else push("formula", false, "commit formula: " + (pf.error || "failed"));

                    const allOk = steps.every((s) => s.ok);
                    sendJson({
                        ok: allOk, version, tag, owner, downloadUrl: dlUrl, sha256: gen.sha256,
                        tap: owner.toLowerCase() + "/swek",
                        installCommands: ["brew tap " + owner.toLowerCase() + "/swek", "brew install swek-engine"],
                        formula: gen.formula, steps,
                    });
                } catch (e) { sendJson({ ok: false, error: String(e && e.message || e), steps }, 500); }
            })();
        });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/brew/formula") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson((d) => {
            (async () => {
                try {
                    d = d || {};
                    let zipPath = d.zipPath;
                    // default: newest EngineProject_vNNNN.zip in the user's Downloads
                    if (!zipPath) {
                        const dlDir = (function(){ try { return sysadminBridge.downloadsDir(); } catch(e){ return path.join(require("os").homedir(), "Downloads"); } })();
                        let newest = null, newestV = -1;
                        try {
                            for (const f of fs.readdirSync(dlDir)) {
                                const m = f.match(buildName.ZIP_RE);
                                if (m && parseInt(m[1], 10) > newestV) { newestV = parseInt(m[1], 10); newest = path.join(dlDir, f); }
                            }
                        } catch (e) {}
                        zipPath = newest;
                    }
                    if (!zipPath) { sendJson({ ok: false, error: "no EngineProject zip found in Downloads — publish/build one first" }, 404); return; }
                    const owner = (d.owner || "HowdyKeith");
                    const r = await brewFormulaBridge.generateFromZip({ zipPath, url: d.url, version: d.version, owner });
                    sendJson(r);
                } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
            })();
        });
        return;
    }
    return NEXT;
};
