// WebGLEngine/ai-bridge/routes/clients.js -- 2026-12-30 -- /clients ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { wss }) {

    // v728 — enumerate connected WS clients (for the phone's "target device"
    // pulldown). Returns each client's id, role, label, ip, ua snippet,
    // and how long it's been connected. Skips closed sockets.
    if (req.method === "GET" && req.url === "/clients") {
        const list = [];
        const now = Date.now();
        for (const c of wss.clients) {
            if (c.readyState !== 1 /* OPEN */) continue;
            list.push({
                id:        c._clientId    || "unknown",
                role:      c._clientRole  || "unknown",
                device:    c._clientDevice || c._clientRole || "unknown",
                label:     c._clientLabel || "unnamed",
                ip:        (c._clientIp || "").replace(/^::ffff:/, ""),
                ua:        (c._clientUA || "").slice(0, 80),
                ageMs:     now - (c._connectedAt || now),
            });
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, clients: list, count: list.length }));
        return;
    }

    // v1942 — HTML-fragment sibling of /clients for the htmx conversion of clients.html. The JSON route
    // above stays for any other consumer; this one server-renders the device rows so the page can use a
    // declarative hx-get poll instead of hand-rolled fetch + innerHTML. Same data, same CSS classes.
    if (req.method === "GET" && req.url.split("?")[0] === "/clients/fragment") {
        const now = Date.now();
        const list = [];
        for (const c of wss.clients) {
            if (c.readyState !== 1) continue;
            list.push({ role: c._clientRole || "unknown", device: c._clientDevice || c._clientRole || "unknown", label: c._clientLabel || "unnamed", ip: (c._clientIp || "").replace(/^::ffff:/, ""), ua: (c._clientUA || "").slice(0, 80), ageMs: now - (c._connectedAt || now) });
        }
        const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
        const ICON = { pc: "\uD83D\uDCBB", phone: "\uD83D\uDCF1", shield: "\uD83D\uDCFA", unknown: "\u2753" };
        const SHIELD_OPEN = [["\uD83E\uDDD1\u200D\uD83D\uDE80 Avatar", "/avatarstage.html"], ["\uD83C\uDFA5 Cameras", "/cams.html"], ["\uD83E\uDDF1 Wall", "/wall.html"], ["\uD83D\uDEF0\uFE0F Hub", "/hub.html"]];
        const fmtAge = (ms) => { const s = Math.floor(ms / 1000); if (s < 60) return s + "s"; const m = Math.floor(s / 60); if (m < 60) return m + "m"; const h = Math.floor(m / 60); return h + "h " + (m % 60) + "m"; };
        const by = { pc: 0, phone: 0, shield: 0, unknown: 0 };
        list.forEach(c => { by[c.device] = (by[c.device] || 0) + 1; });
        const rank = { shield: 0, phone: 1, pc: 2, unknown: 3 };
        list.sort((a, b) => ((rank[a.device] ?? 9) - (rank[b.device] ?? 9)) || (a.ageMs - b.ageMs));
        // out-of-band swap updates the header counts in the same response; the main body is the list.
        let html = '<span id="counts" class="counts" hx-swap-oob="true"><span class="dot"></span><b>' + list.length + '</b> connected &nbsp; \uD83D\uDCBB ' + (by.pc || 0) + ' &nbsp; \uD83D\uDCF1 ' + (by.phone || 0) + ' &nbsp; \uD83D\uDCFA ' + (by.shield || 0) + '</span>';
        if (!list.length) { html += '<div id="empty">No clients connected right now. Open the engine, a phone view, or the Android TV Device and they\'ll appear here.</div>'; }
        else html += list.map(c => {
            const dev = c.device || "unknown";
            const acts = dev === "shield" ? '<div class="acts">' + SHIELD_OPEN.map(o => '<button data-ip="' + esc(c.ip) + '" data-path="' + esc(o[1]) + '">' + o[0] + '</button>').join("") + '</div>' : "";
            return '<div class="dev ' + dev + '"><div class="top"><span class="ic">' + (ICON[dev] || "\u2753") + '</span>' +
                '<div><div class="nm">' + esc(c.label) + '</div><div class="meta">' + esc(c.ip || "?") + ' \u00b7 up ' + fmtAge(c.ageMs) + (c.role && c.role !== dev ? ' \u00b7 ' + esc(c.role) : '') + '</div></div>' +
                '<span class="tag">' + esc(dev) + '</span></div>' + acts +
                (c.ua ? '<div class="ua">' + esc(c.ua) + '</div>' : '') + '</div>';
        }).join("");
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" });
        res.end(html);
        return;
    }
    return NEXT;
};
