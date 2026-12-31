// WebGLEngine/ai-bridge/routes/auth.js -- 2026-12-30 -- /auth ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _assignName, _cookie, _flyPeerDoor, _idleSessions, _idleValid, _isLan, _isLocalReq, _isRemoteReq, _isTrustedReq, _remoteBlocked, _remoteSeen, _secureCookie, _sessionNames, _sessions, _touchIdle, _tvPeerDoor, _tvPeerNear, atHome, AUTH_PUBLIC, authEnabled, authLanExempt, disableAuth, fromHere, IDLE_DEF_MS, IDLE_MAX_MS, IDLE_MIN_MS, newIdleSession, newSession, reqAuthed, setLanExempt, setPassword, tunnelVisitor, verifyPw }) {

    // ===== v961 — auth routes + gate (no-op until a password is set) =========
    {
        const ap = (req.url || "").split("?")[0];
        const J = (obj, code = 200, extra = {}) => { res.writeHead(code, Object.assign({ "Content-Type": "application/json" }, extra)); res.end(JSON.stringify(obj)); };
        const body = (cb) => { let b = ""; req.on("data", c => { b += c; if (b.length > 4096) b = b.slice(0, 4096); }); req.on("end", () => { let o = {}; try { o = JSON.parse(b || "{}"); } catch {} cb(o); }); };

        if (ap === "/auth/status") {
            // v3246 -- *** THIS REPORTED reqAuthed AND THE SERVER ENFORCES _isTrustedReq. ***
            // 182 routes gate on _isTrustedReq -- local OR authed OR (LAN and exempt). This endpoint answered
            // the NARROW question, so server.html asked "am I trusted?" and got back "do you have a session?".
            // On the host machine that is FALSE while every control on the page WORKS, which is why the lock
            // showed on localhost and nothing ever refused: TWO FUNCTIONS, ONE ENFORCING AND ONE REPORTING,
            // NEVER COMPARED. The policy did not need widening -- it was already what Keith wanted and the
            // status endpoint was the only thing that disagreed with it.
            //
            // `sessionAuthed` is kept BESIDE it because they are different facts: "trusted" decides what you can
            // do, "has a session" decides whether the unlock button has anything to unlock. Collapsing them is
            // how this started.
            const it = _cookie(req, "ve_idle"); const iv = it && _idleValid(it); const is = it && _idleSessions.get(it); return J({ ok: true, enabled: authEnabled(), authed: _isTrustedReq(req), sessionAuthed: reqAuthed(req), lanExempt: authLanExempt(), local: _isLocalReq(req), idleUnlocked: !!iv, idleExpiresInMs: iv && is ? Math.max(0, is.exp - Date.now()) : 0 }); }
        // 2026-12-25 -- nor may another website that is open in the owner's browser: it asks from this computer too, and could have set the password, or switched it off and so let a tunnel's visitors in
        if (req.method === "POST" && /^\/auth\/(setup|disable|lanexempt)$/.test(ap) && !(tunnelVisitor.viaTunnel(req) ? fromHere(req) : atHome(req))) return J({ ok: false, error: "only from this bridge's own pages" }, 403);
        // 2026-12-24 -- with no password set reqAuthed says yes to everybody, so a tunnel's visitor could set the password, or open the LAN, for the machine's owner
        if (req.method === "POST" && (ap === "/auth/setup" || ap === "/auth/lanexempt") && tunnelVisitor.viaTunnel(req) && !authEnabled()) return J({ ok: false, error: "set from the host machine" }, 403);
        if (req.method === "POST" && ap === "/auth/lanexempt") {
            if (!_isLocalReq(req) && !reqAuthed(req)) return J({ ok: false, error: "set from the host machine" }, 403);
            return body(d => J(setLanExempt(!!d.on)));
        }
        if (req.method === "POST" && ap === "/render/band") {   // v2719 -- a mesh peer renders a slice for a distributed render; the coordinator verifies it by recompute (handoff pattern like /box3d/artifact)
            return body(async d => { try { const { handleRenderBand } = await import("../../tools/render/renderRPC.js"); J(handleRenderBand(d)); } catch (e) { J({ ok: false, error: String(e && e.message || e) }, 500); } });
        }
        if (req.method === "POST" && ap === "/auth/login") {
            return body(d => {
                if (!authEnabled()) return J({ ok: true, enabled: false });
                if (!verifyPw(d.password)) return J({ ok: false, error: "wrong password" }, 401);
                const s = newSession();
                const nm = _assignName(d && d.name);   // v1683 — name the remote SweK peer ("Hiring Agent", deduped)
                try { _sessionNames.set(s.token, nm); } catch {}
                try { if (_isRemoteReq(req)) { const ip = req.headers["cf-connecting-ip"] || req.headers["cf-ray"] || "remote"; _remoteSeen.set(ip, { ip, lastSeen: Date.now(), ua: (req.headers["user-agent"] || "").slice(0, 80), name: nm }); console.log("[auth] remote login: " + nm); } } catch {}
                const secure = _secureCookie(req);
                return J({ ok: true, name: nm }, 200, { "Set-Cookie": `ve_session=${s.token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(s.ttl / 1000)}${secure}` });
            });
        }
        if (req.method === "POST" && ap === "/auth/logout") {
            const t = _cookie(req, "ve_session"); if (t) _sessions.delete(t);
            return J({ ok: true }, 200, { "Set-Cookie": `ve_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${_secureCookie(req)}` });
        }
        // v1989 — server.html "unlock this page" button. A remote SweK peer types the
        // engine password and gets FULL button/demo permissions on the page, via an
        // IDLE session that auto-expires after inactivity (default 10 min, capped 1h).
        // Separate from /auth/login so the normal 12h session is unaffected; the page
        // pings /auth/ping to keep it alive while in use and can /auth/lock to drop it.
        if (req.method === "POST" && ap === "/auth/unlock") {
            return body(d => {
                if (!authEnabled()) return J({ ok: true, enabled: false, note: "no password set on this engine — controls are already open" });
                if (!verifyPw(d && d.password)) return J({ ok: false, error: "wrong password" }, 401);
                const idleMs = Math.max(IDLE_MIN_MS, Math.min(IDLE_MAX_MS, (d && +d.idleMs) || IDLE_DEF_MS));
                const s = newIdleSession(idleMs, (d && d.name) || "");
                try { if (_isRemoteReq(req)) { const ip = req.headers["cf-connecting-ip"] || "remote"; _remoteSeen.set(ip, { ip, lastSeen: Date.now(), ua: (req.headers["user-agent"] || "").slice(0, 80), name: s.name || "unlocked" }); console.log("[auth] page unlocked (idle " + Math.round(idleMs / 60000) + "m) by " + (s.name || ip)); } } catch {}
                return J({ ok: true, idleMs: s.idleMs }, 200, { "Set-Cookie": `ve_idle=${s.token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(s.idleMs / 1000)}${_secureCookie(req)}` });
            });
        }
        if (ap === "/auth/ping") {   // keep-alive + report remaining idle time
            const it = _cookie(req, "ve_idle");
            const s = it && _idleSessions.get(it);
            if (s && _touchIdle(it)) return J({ ok: true, unlocked: true, idleMs: s.idleMs, expiresInMs: Math.max(0, s.exp - Date.now()) }, 200, { "Set-Cookie": `ve_idle=${it}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(s.idleMs / 1000)}${_secureCookie(req)}` });
            return J({ ok: true, unlocked: reqAuthed(req), idle: false });
        }
        if (req.method === "POST" && ap === "/auth/lock") {
            const it = _cookie(req, "ve_idle"); if (it) _idleSessions.delete(it);
            return J({ ok: true }, 200, { "Set-Cookie": `ve_idle=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${_secureCookie(req)}` });
        }
        if (req.method === "POST" && ap === "/auth/setup") {
            // First-time setup must come from localhost; changing it later needs a valid session.
            if (!_isLocalReq(req) && !reqAuthed(req)) return J({ ok: false, error: "setup must be done from the host machine (localhost) before enabling remote access" }, 403);
            return body(d => { const r = setPassword(d.password); return J(r, r.ok ? 200 : 400); });
        }
        if (req.method === "POST" && ap === "/auth/disable") {
            // localhost can always disable (host-machine failsafe — never locks you out)
            if (!reqAuthed(req) && !_isLocalReq(req)) return J({ ok: false }, 401);
            return J(disableAuth());
        }
        // Gate everything else once enabled — but NEVER the host machine, and not the
        // local network when LAN-exempt is on, so you can't lock yourself out locally.
        if (authEnabled() && !reqAuthed(req) && !AUTH_PUBLIC.has(ap) && !((_tvPeerDoor.has(ap) || _flyPeerDoor.has(ap)) && _tvPeerNear(req)) && !_isLocalReq(req) && !(authLanExempt() && _isLan(req))) {
            if (req.method === "GET" && (req.headers.accept || "").includes("text/html")) { res.writeHead(302, { Location: "/login.html" }); res.end(); return; }
            return J({ ok: false, error: "auth required — log in at /login.html" }, 401);
        }
        // v1683 — Hiring-Agent lockdown: authed-but-remote sessions stay inside the SweK web pages.
        if (_remoteBlocked(req)) { return J({ ok: false, error: "not available to remote sessions" }, 403); }
    }
    return NEXT;
};
