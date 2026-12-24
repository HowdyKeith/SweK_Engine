"use strict";
// WebGLEngine/ai-bridge/routes/github.js -- 2026-12-24 -- THE /github/* ROUTES, OUT OF ai-bridge/server.js.
//
// server.js is one request handler of a megabyte, so any two chats that add a route meet in it. This is the first family out: 38 routes, moved as they stood, their comments with them.
// WHAT MAKES IT A MOVE AND NOT A CHANGE: every one of them tests for a path under /github/, nothing else in the handler answers one, and they were already in this order. The work is
// in githubBridge.js, as before; what they lean on is handed in. TO MOVE ANOTHER FAMILY: the same shape, one file per first word of the path, called where its first route stood.
// Gate: tools/ship/bridgeRoutes-selfcheck.mjs.
//
// `routes` runs off its end, and answers false, only when nothing matched; a route that matched has returned nothing.
module.exports = function githubRoutes(req, res, tools) { return req.url.startsWith("/github/") && routes(req, res, tools) !== false; };

function routes(req, res, { sendJson, readJson, githubBridge, _isTrustedReq }) {
    // v1126 — GitHub manager (your repos: list, version alert, publish releases).
    // v2528 -- which of these repos has a page you can actually click? Asks github.io, not the API: the API needs
    // a token and reports what is CONFIGURED, which will say "enabled" while the site 404s from a failed build.
    // A link that confidently points at a 404 is worse than no link. 10-minute cache; ?force=1 to re-probe.
    if (req.method === "POST" && req.url.startsWith("/github/pages")) {
        readJson((d) => {
            const list = Array.isArray(d && d.repos) ? d.repos.slice(0, 40) : [];
            const force = /[?&]force=1/.test(req.url);
            githubBridge.pagesFor(list, force).then((r) => sendJson({ ok: true, pages: r }))
                .catch((e) => sendJson({ ok: false, error: String((e && e.message) || e) }));
        });
        return;
    }
    if (req.method === "GET" && req.url === "/github/config") { sendJson(githubBridge.status()); return; }
    if (req.method === "POST" && req.url === "/github/config") { readJson(d => sendJson(githubBridge.setConfig(d || {}))); return; }
    // v2504 -- publish a whole folder as ONE commit, via the Git Data API. No git binary, no credential helper,
    // no working directory: the token the panel already holds is the only credential. _isTrustedReq because this
    // reads any path on the machine and writes it to the public internet, which is not something a remote viewer
    // through the tunnel gets to ask for.
    if (req.method === "POST" && req.url === "/github/folder/preview") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; }
        readJson(d => sendJson(githubBridge.previewFolder(d || {})));
        return;
    }
    if (req.method === "POST" && req.url === "/github/folder/publish") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; }
        readJson(d => { githubBridge.publishFolder(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); });
        return;
    }
    if (req.method === "GET" && req.url === "/github/repos") { githubBridge.listRepos().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/github/release") { const repo = new URLSearchParams(req.url.split("?")[1] || "").get("repo"); githubBridge.latestRelease(repo).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/github/versioncheck") { const repo = new URLSearchParams(req.url.split("?")[1] || "").get("repo"); githubBridge.versionCheck(repo).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    // v1977 — update notifications across all monitored repos (new-release detection vs a seen-tags store)
    if (req.method === "GET" && req.url.split("?")[0] === "/github/updates") { const force = new URLSearchParams(req.url.split("?")[1] || "").get("force") === "1"; githubBridge.updates(force).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/github/updates/seen") { readJson(d => githubBridge.markUpdatesSeen((d && d.repo) || null).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/github/release") { readJson(d => githubBridge.createRelease(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/github/upload") { readJson(d => githubBridge.uploadAsset(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/github/publish") { readJson(d => githubBridge.publishVersion(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/github/publish-engine") { readJson(d => githubBridge.publishEngineBuild(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    // v3941 -- the only route from "pushed to GitHub" to "running here". See cloneEngineSource: the release
    // path cannot deliver a version the local tree does not already have.
    // v4450 -- the ship ritual's step 7, reachable from the panel that cuts the release. The refresh needs the
    // rig's token (which lives in ~/.voxelbridge/github.json, not in the environment), so it goes through the
    // bridge rather than spawning tools/ship/refreshReleases.mjs; the check is offline and reads the same
    // releaseLedger.mjs module the gate reads, so the panel and the gate cannot answer differently.
    if (req.method === "POST" && req.url === "/github/ledger/refresh") { readJson(d => githubBridge.ledgerRefresh(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "GET" && req.url === "/github/ledger/check") { githubBridge.ledgerCheck().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/github/clone-source") { readJson(d => githubBridge.cloneEngineSource(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    // v1640 — GitHub-as-peer: monitored repos shown in the Server-Mode peer panel with their latest version.
    if (req.method === "GET" && req.url.split("?")[0] === "/github/peers") { const force = new URLSearchParams(req.url.split("?")[1] || "").get("force") === "1"; githubBridge.peerRepos(force).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url === "/github/peer-config") { sendJson(githubBridge.peerConfig()); return; }
    if (req.method === "POST" && req.url === "/github/peer-config") { readJson(d => sendJson(githubBridge.setPeerConfig(d || {}))); return; }
    if (req.method === "POST" && req.url === "/github/peer-add") { readJson(d => sendJson(githubBridge.addMonitorRepo((d || {}).repo))); return; }
    if (req.method === "POST" && req.url === "/github/peer-remove") { readJson(d => sendJson(githubBridge.removeMonitorRepo((d || {}).repo))); return; }
    // v1128 — full repo management
    if (req.method === "GET" && req.url.split("?")[0] === "/github/preview") { const repo = new URLSearchParams(req.url.split("?")[1] || "").get("repo"); githubBridge.repoPreview(repo).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url === "/github/whoami") { githubBridge.whoami().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url === "/github/ratelimit") { githubBridge.rateLimit().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/github/repo/create") { readJson(d => githubBridge.createRepo(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/github/repo/update") { readJson(d => githubBridge.updateRepo(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/github/repo/delete") { readJson(d => githubBridge.deleteRepo(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/github/releases") { const q = new URLSearchParams(req.url.split("?")[1] || ""); githubBridge.listReleases({ repo: q.get("repo") }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/github/release/delete") { readJson(d => githubBridge.deleteRelease(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/github/issues") { const q = new URLSearchParams(req.url.split("?")[1] || ""); githubBridge.listIssues({ repo: q.get("repo"), state: q.get("state") }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/github/issue/create") { readJson(d => githubBridge.createIssue(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/github/issue/close") { readJson(d => githubBridge.closeIssue(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/github/commits") { const q = new URLSearchParams(req.url.split("?")[1] || ""); githubBridge.listCommits({ repo: q.get("repo"), branch: q.get("branch") }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    // v4133 -- branches WITH their head-commit date and an inferred version, so the clone button can offer a
    // choice instead of silently taking the default branch. See githubBridge.listSourceBranches on why the
    // version is a GUESS here and authoritative only after the clone.
    if (req.method === "GET" && req.url.split("?")[0] === "/github/source-branches") { const q = new URLSearchParams(req.url.split("?")[1] || ""); githubBridge.listSourceBranches({ repo: q.get("repo"), limit: q.get("limit") }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/github/branches") { const q = new URLSearchParams(req.url.split("?")[1] || ""); githubBridge.listBranches({ repo: q.get("repo") }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/github/file/get") { readJson(d => githubBridge.getFile(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/github/file/put") { readJson(d => githubBridge.putFile(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    return false;
}
