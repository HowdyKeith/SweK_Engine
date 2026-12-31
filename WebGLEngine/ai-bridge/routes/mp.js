// WebGLEngine/ai-bridge/routes/mp.js -- 2026-12-30 -- /mp ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { BOMB_COOLDOWN_MS, broadcastSharedOgre, getSessionLeaderboardSnapshot, live, makePlayerId, PLAYER_MAX_HP, players, recordSessionDamage, respawnTimers, scheduleNextWave, sharedOgre, WAVE_HP_GROWTH, wss }) {

    // ---------------------------------------------------------------
    // ROUND 152 — multiplayer REST surface for Excel observers.
    //
    // VBA / Excel can't speak WebSocket without external libraries,
    // so the canonical multiplayer state and actions are exposed as
    // HTTP for any non-WS client. The endpoints mirror the WebSocket
    // protocol: state is what's broadcast on ogre:state, announce
    // creates a player_id, bomb fires the same fan-out a WS damage
    // would. Excel polls /mp/state every ~500ms, posts bombs via
    // /mp/bomb. WebSocket clients (the browser tabs) receive bomb
    // events as ogre:bomb broadcasts so they can render the explosion
    // in real time alongside the OGRE.
    // ---------------------------------------------------------------

    // GET /mp/state — full multiplayer snapshot for HTTP polling
    if (req.method === "GET" && req.url === "/mp/state") {
        const interpPos = sharedOgre.active ? {
            x: sharedOgre.pos.x, y: sharedOgre.pos.y, z: sharedOgre.pos.z,
            yaw: sharedOgre.yaw, targetId: sharedOgre.targetId,
        } : null;
        const playerList = Array.from(players.entries()).map(([id, p]) => ({
            playerId: id,
            name: p.name || "anon",
            color: p.color || "#9cf",
            pos: p.pos || { x: 0, y: 0, z: 0 },
            hp: p.hp != null ? p.hp : PLAYER_MAX_HP,
            maxHp: p.maxHp || PLAYER_MAX_HP,
            alive: p.alive !== false,
            observerOnly: !!p.observerOnly,
        }));
        const waveCd = live.pendingNextWave ? {
            nextWave: sharedOgre.wave + 1,
            nextMaxHp: Math.round(sharedOgre.ogreMaxHp * WAVE_HP_GROWTH),
        } : null;
        res.writeHead(200, {
            "Content-Type": "application/json",
            "Cache-Control": "no-store",
        });
        res.end(JSON.stringify({
            ogre: {
                active:    sharedOgre.active,
                hp:        sharedOgre.ogreHp,
                maxHp:     sharedOgre.ogreMaxHp,
                wave:      sharedOgre.wave,
                pos:       interpPos,
                contributors: Array.from(sharedOgre.contributors.entries())
                    .map(([pid, dmg]) => ({ playerId: pid, damage: dmg })),
            },
            players: playerList,
            leaderboard: getSessionLeaderboardSnapshot(),
            waveCountdown: waveCd,
            serverTime: Date.now(),
        }));
        return;
    }

    // POST /mp/announce { name, color, observerOnly? }
    //   Creates a player entry. Returns { playerId } that the caller
    //   uses on subsequent /mp/bomb posts. observerOnly=true means the
    //   OGRE won't target this player (they're a spectator who can
    //   still influence the game via bombs).
    if (req.method === "POST" && req.url === "/mp/announce") {
        let body = "";
        req.on("data", c => body += c);
        req.on("end", () => {
            let payload;
            try { payload = body ? JSON.parse(body) : {}; }
            catch {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "invalid JSON" }));
                return;
            }
            const pid = makePlayerId();
            const entry = {
                name:  String(payload.name  || "Observer").slice(0, 32),
                color: String(payload.color || "#fc4").slice(0, 20),
                pos:   { x: 0, y: 0, z: 0 },
                yaw:   0,
                hp:    PLAYER_MAX_HP,
                maxHp: PLAYER_MAX_HP,
                alive: true,
                deaths: 0,
                observerOnly: !!payload.observerOnly,
                lastUpdate: Date.now(),
            };
            players.set(pid, entry);
            // Fan out to WS clients so the existing player rendering sees them
            const joinPayload = JSON.stringify({
                type: "player:join",
                playerId: pid,
                name: entry.name,
                color: entry.color,
                observerOnly: entry.observerOnly,
            });
            for (const c of wss.clients) {
                if (c.readyState === 1) c.send(joinPayload);
            }
            console.log(`[relay] HTTP announce: ${pid} as ${entry.name} (observer=${entry.observerOnly})`);
            res.writeHead(200, {
                "Content-Type": "application/json",
            });
            res.end(JSON.stringify({ ok: true, playerId: pid }));
        });
        return;
    }

    // POST /mp/bomb { playerId, x, z, damage?, radius? }
    //   Drops a bomb at world position (x, z). If the OGRE is within
    //   radius, applies proximity-falloff damage and folds it into the
    //   bomber's contributor record (so it counts on the leaderboard).
    //   Broadcasts ogre:bomb to every WS client so browser tabs can
    //   render the explosion FX and any per-player damage feedback.
    //   Rate-limited per player to one bomb per 4 seconds.
    if (req.method === "POST" && req.url === "/mp/bomb") {
        let body = "";
        req.on("data", c => body += c);
        req.on("end", () => {
            let payload;
            try { payload = body ? JSON.parse(body) : {}; }
            catch {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "invalid JSON" }));
                return;
            }
            const pid    = String(payload.playerId || "");
            const x      = +payload.x || 0;
            const z      = +payload.z || 0;
            const damage = Math.max(1, Math.min(200, +payload.damage || 60));
            const radius = Math.max(1, Math.min(40, +payload.radius || 8));

            const p = players.get(pid);
            if (!p) {
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "unknown playerId" }));
                return;
            }
            // Rate limit — 4s between bombs per player
            const now = Date.now();
            const lastBomb = p.lastBombAt || 0;
            if (now - lastBomb < BOMB_COOLDOWN_MS) {
                res.writeHead(429, { "Content-Type": "application/json" });
                res.end(JSON.stringify({
                    ok: false, error: "cooldown",
                    cooldownMsRemaining: BOMB_COOLDOWN_MS - (now - lastBomb),
                }));
                return;
            }
            p.lastBombAt = now;

            // Apply OGRE damage with linear falloff from blast center
            let dealtToOgre = 0;
            if (sharedOgre.active) {
                const dx = sharedOgre.pos.x - x;
                const dz = sharedOgre.pos.z - z;
                const d  = Math.hypot(dx, dz);
                if (d <= radius) {
                    dealtToOgre = damage * (1 - d / radius);
                    const prev = sharedOgre.ogreHp;
                    sharedOgre.ogreHp = Math.max(0, sharedOgre.ogreHp - dealtToOgre);
                    const applied = prev - sharedOgre.ogreHp;
                    sharedOgre.contributors.set(
                        pid,
                        (sharedOgre.contributors.get(pid) || 0) + applied
                    );
                    if (prev > 0 && sharedOgre.ogreHp <= 0) {
                        const breakdown = Array.from(sharedOgre.contributors.entries())
                            .map(([id, dmg]) => ({ playerId: id, damage: dmg }))
                            .sort((a, b) => b.damage - a.damage);
                        recordSessionDamage(breakdown);
                        const killPayload = JSON.stringify({
                            type: "ogre:killed",
                            wave: sharedOgre.wave,
                            contributors: breakdown,
                            leaderboard: getSessionLeaderboardSnapshot(),
                        });
                        for (const c of wss.clients) {
                            if (c.readyState === 1) c.send(killPayload);
                        }
                        scheduleNextWave(sharedOgre.wave, sharedOgre.ogreMaxHp);
                        sharedOgre.active = false;
                    }
                }
            }

            // Fan out the explosion event so WebGL tabs render FX
            const bombPayload = JSON.stringify({
                type: "ogre:bomb",
                fromPlayerId: pid,
                fromName: p.name,
                x, z,
                radius, damage,
                dealtToOgre,
                hitOgre: dealtToOgre > 0,
                at: now,
            });
            for (const c of wss.clients) {
                if (c.readyState === 1) c.send(bombPayload);
            }
            // Always broadcast new OGRE state so HUDs update
            broadcastSharedOgre();

            console.log(`[relay] BOMB by ${pid} (${p.name}) at (${x.toFixed(1)}, ${z.toFixed(1)}) r=${radius} → ${dealtToOgre.toFixed(1)} dmg to OGRE`);
            res.writeHead(200, {
                "Content-Type": "application/json",
            });
            res.end(JSON.stringify({
                ok: true,
                hitOgre: dealtToOgre > 0,
                dealtToOgre,
                ogreHp: sharedOgre.ogreHp,
            }));
        });
        return;
    }

    // POST /mp/leave { playerId } — explicit cleanup for HTTP clients
    //   (WebSocket clients use the close event). Excel calls this on
    //   workbook close or when the observer unsubscribes.
    if (req.method === "POST" && req.url === "/mp/leave") {
        let body = "";
        req.on("data", c => body += c);
        req.on("end", () => {
            let payload;
            try { payload = body ? JSON.parse(body) : {}; } catch { payload = {}; }
            const pid = String(payload.playerId || "");
            if (players.has(pid)) {
                players.delete(pid);
                if (respawnTimers.has(pid)) {
                    clearTimeout(respawnTimers.get(pid));
                    respawnTimers.delete(pid);
                }
                const leavePayload = JSON.stringify({ type: "player:leave", playerId: pid });
                for (const c of wss.clients) {
                    if (c.readyState === 1) c.send(leavePayload);
                }
                console.log(`[relay] HTTP leave: ${pid}`);
            }
            res.writeHead(200, {
                "Content-Type": "application/json",
            });
            res.end(JSON.stringify({ ok: true }));
        });
        return;
    }
    return NEXT;
};
