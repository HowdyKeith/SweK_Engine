// WebGLEngine/ai-bridge/routes/petfbi.js -- 2026-12-30 -- /petfbi ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 3 places, so there are 3 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part2 = function (req, res, { mapsBridge, petfbiBridge, readJson, sendJson }) {
    // v1629 — geocode an address and pin it onto a PetFBI report.
    if (req.method === "POST" && req.url.split("?")[0] === "/petfbi/locate") {
        readJson(async (d) => { try {
            d = d || {}; const id = String(d.id || ""), address = String(d.address || "").trim();
            if (!id || !address) { sendJson({ ok: false, error: "id and address required" }, 400); return; }
            const g = await mapsBridge.geocode(address);
            if (!g.ok) { sendJson(g, 200); return; }
            const loc = { lat: g.lat, lng: g.lng, address: g.formatted || address };
            const u0 = petfbiBridge.update(id, { loc });
            const u = (u0 && typeof u0.then === "function") ? await u0 : u0;
            sendJson({ ok: !!(u && u.ok), loc, report: u && u.report });
        } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 200); } });
        return;
    }
    return NEXT;
};

exports.part3 = function (req, res, { parseReportBoardEmail, petfbiBridge, petfbiPipeline, readJson, sendJson }) {
    // v2091 — flatten a PetFBI report email into the Lost Pet Board's report shape.
    // The Outlook "petfbi" rule (or a manual POST) sends raw email text; we return
    // the minimal report the Supabase board consumes: title, petType, sex (drives
    // the FB-post gender), status (Lost/Found->new, Reunited->archived), reportId
    // (dedupe key), location, link. This mirrors parsePetFbiEmail() in petfbi-board.html.
    // v2094 -- PetFBI post pipeline (steps 2-6). Reads the sheet snapshot.
    //   /petfbi/compose  {report}        -> composed post text + routed pages (NO network)
    //   /petfbi/assemble {report,fetch}  -> full handoff: text + downloaded image paths + gps + pages
    //   /petfbi/sheets                   -> the current snapshot (for the board to display/inspect)
    if (req.method === "GET" && req.url.split("?")[0] === "/petfbi/sheets") {
        try { sendJson({ ok: true, sheets: petfbiPipeline.sheets() }); }
        catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/petfbi/compose") {
        readJson((d) => {
            try {
                const report = (d && d.report) || d || {};
                const composed = petfbiPipeline.composePost(report);
                const pages = petfbiPipeline.routePages(report);
                sendJson({ ok: !!composed.ok, text: composed.ok ? composed.text : null,
                    templateUsed: composed.ok ? `${composed.status}/${composed.type}` : null,
                    pages: pages.map(p => ({ role: p.role, fbPage: p.fbPage, fbURL: p.fbURL, fbPageID: p.fbPageID, images: p.images })),
                    error: composed.ok ? null : composed.error });
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
        });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/petfbi/assemble") {
        readJson(async (d) => {
            try {
                const report = (d && d.report) || d || {};
                const opts = { fetch: !(d && d.fetch === false) };
                const out = await petfbiPipeline.assemble(report, opts);
                sendJson(out);
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
        });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/petfbi/board-ingest") {
        readJson((d) => {
            try {
                const raw = String((d && (d.text || d.body || d.email)) || "");
                const rep = parseReportBoardEmail(raw);
                sendJson(rep.ok ? { ok: true, report: rep } : { ok: false, error: "could not parse (need a title + Pet FBI Report ID)", partial: rep });
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
        });
        return;
    }
    if (req.method === "GET" && req.url === "/petfbi/config") { sendJson(petfbiBridge.status()); return; }
    if (req.method === "GET" && req.url === "/petfbi/counts") { sendJson(petfbiBridge.emailCounts()); return; }
    if (req.method === "GET" && req.url === "/petfbi/mailer") { sendJson(petfbiBridge.mailerStatus()); return; }
    if (req.method === "GET" && req.url === "/petfbi/admins") { petfbiBridge.listAdmins().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    // v1181 — workbook manager (setup wizard / admins / templates)
    if (req.method === "GET" && req.url === "/petfbi/wb/status") { petfbiBridge.wbStatus().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url.startsWith("/petfbi/wb/lookup-id")) { const nm = new URL(req.url, "http://x").searchParams.get("name") || ""; petfbiBridge.lookupPageId(nm).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url === "/petfbi/wb/info") { sendJson(petfbiBridge.wbInfo()); return; }
    if (req.method === "GET" && req.url.startsWith("/petfbi/wb/pages")) { const st = new URL(req.url, "http://x").searchParams.get("state") || ""; petfbiBridge.wbListPages({ state: st }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url === "/petfbi/wb/admins") { petfbiBridge.wbListAdmins().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url === "/petfbi/wb/templates") { petfbiBridge.wbGetTemplates().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/petfbi/wb/init") { readJson(d => petfbiBridge.wbInit(d).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/petfbi/wb/add-page") { readJson(d => petfbiBridge.wbAddPage(d).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/petfbi/wb/add-admin") { readJson(d => petfbiBridge.wbAddAdmin(d).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/petfbi/wb/templates") { readJson(d => petfbiBridge.wbSetTemplates(d).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/petfbi/wb/del-row") { readJson(d => petfbiBridge.wbDelRow(d).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/petfbi/wb/path") { readJson(d => sendJson(petfbiBridge.setXlsPath((d || {}).path))); return; }
    return NEXT;
};

exports.part4 = function (req, res, { _fireHookOnOk, petfbiBridge, readJson, sendJson }) {
    if (req.method === "POST" && req.url && req.url.startsWith("/petfbi/")) {
        const op = req.url.slice("/petfbi/".length).split("?")[0];
        readJson(d => {
            d = d || {};
            const done = p => Promise.resolve(p).then(sendJson).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }));
            switch (op) {
                case "assemble": return done(petfbiBridge.assemble(d));   // v1019 — report text -> ready FB post packet (+add:true to put it on the board)
                case "autochain": return done(_fireHookOnOk("petfbi.assembled", petfbiBridge.autoChain(d), r => r.report || r.packet || r)); // v1030 — paste URL -> grab -> assemble -> route -> email -> board
                case "process":  return done(petfbiBridge.processInbox(d));   // v1121 — read inbox -> assemble -> (route/admins) -> optional email
                case "autopoll": return sendJson(petfbiBridge.autoPoll(d));   // v1121 — toggle/configure inbox auto-trigger
                case "autostatus": return sendJson(petfbiBridge.autoStatus());
                case "forgetseen": return sendJson(petfbiBridge.forgetSeen());
                case "emailed":  return done(petfbiBridge.markEmailed(d.id, d.to));   // v1021 — bump cached email count
                case "send":     return done(_fireHookOnOk("petfbi.emailed", petfbiBridge.sendEmail(d.id), r => ({ id: d.id, attached: r.attached || 0 }))); // v1022 — actually send via SMTP/Outlook
                case "fbkit":    return done(petfbiBridge.fbKit(d.id));   // v1989 — one-click Facebook post kit: caption + downloaded pet photo + map, ready to attach
                case "mailer":   return sendJson(petfbiBridge.setMailer(d));            // v1022 — configure transport
                case "add":     return done(_fireHookOnOk("petfbi.assembled", petfbiBridge.add(d), r => r.report || r));
                case "claim":   return done(petfbiBridge.claim(d.id, d.who));
                case "unclaim": return done(petfbiBridge.unclaim(d.id, d.who));
                case "posted":  return done(_fireHookOnOk("report.posted", petfbiBridge.markPosted(d.id, d.who), r => ({ id: d.id, by: d.who || null })));
                case "update":  return done(petfbiBridge.update(d.id, d));
                case "remove":  return done(petfbiBridge.remove(d.id));
                case "config":  return sendJson(petfbiBridge.setConfig(d));
                default:        return sendJson({ ok: false, error: "unknown petfbi op '" + op + "'" }, 404);
            }
        });
        return;
    }
    return NEXT;
};
