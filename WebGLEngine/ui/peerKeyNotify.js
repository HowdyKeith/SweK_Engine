// ui/peerKeyNotify.js -- UNNUMBERED (the version is chosen at ship time)
//
// THE KEY REQUEST CARD (2026-12-10, after the key handover in ai-bridge/peerKeyShare.js: a new SweK box asks this one for the peer-jobs signing key, and until now the request
// was only seen on server.html's Brain Job Runner panel). Asks GET /peerkey/pending every POLL_MS while the page is open and shown; that route answers only a browser on THIS
// computer, so a page opened from another machine gets 403 and stops asking. Each waiting request becomes a dock card (ui/dockNotify.js):
//   Approve -- asks for the code the requesting computer shows (a prompt: the dock's cards have no text fields), then POST /peerkey/approve { id, code }. A wrong code drops the
//              request on the server; the card says so. Cancelling the prompt sends nothing.
//   Reject  -- POST /peerkey/reject { id }.
// A card whose request is gone (approved, rejected, expired) is withdrawn. ONE asker per page (window.__swekPeerKeyNotify).
"use strict";
import { dockNotify } from "./dockNotify.js";

export const POLL_MS = 15000;          // a request lives ten minutes; a minute's poll would eat a tenth of it
export const KEY_PREFIX = "peerkey:";

/** The card for one waiting request (pure: `post` reaches the server, `ask` is the prompt). */
export function cardOf(req, post, ask) {
    const approve = { label: "Approve", kind: "go", run: async () => {
        const code = await ask(`Type the code shown on ${req.name} (like ABCDE-FGHJK). Approve only if you started this request on that computer.`);
        if (code === null || code === undefined || !String(code).trim()) return { ok: false, text: "not approved: no code typed" };
        const r = await post("/peerkey/approve", { id: req.id, code: String(code).trim() });
        return { ok: !!r.ok, text: r.ok ? `approved: the key is on its way to ${req.name}` : (r.message || "not approved") };
    } };
    const reject = { label: "Reject", kind: "stop", run: async () => { const r = await post("/peerkey/reject", { id: req.id }); return { ok: !!r.ok, text: r.ok ? "rejected" : (r.message || "not rejected") }; } };
    return { key: KEY_PREFIX + req.id, title: `${req.name} asks for this computer's peer-jobs signing key`,
             lines: [`from ${req.addr}; ${Math.max(1, Math.round((req.expiresInS || 0) / 60))} min left`, "Whoever holds the key can sign jobs every runner will run."], actions: [approve, reject] };
}
async function postJson(fetchFn, url, body) {
    try {
        const r = await fetchFn(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store" });
        let j = null; try { j = await r.json(); } catch (e) {}
        return j && typeof j === "object" ? j : { ok: false, message: "the server answered " + r.status };
    } catch (e) { return { ok: false, message: "the server could not be reached" }; }
}
/** Starts the one asker of this page (a second call returns the first). { stopped, ticks } tell a gate what it did. */
export function startPeerKeyNotify({ fetchFn = (typeof fetch === "function" ? fetch.bind(globalThis) : null), notify = dockNotify, pollMs = POLL_MS,
                                     ask = (msg) => Promise.resolve(typeof window !== "undefined" && window.prompt ? window.prompt(msg) : null) } = {}) {
    if (typeof window === "undefined" || !fetchFn) return null;
    if (window.__swekPeerKeyNotify) return window.__swekPeerKeyNotify;
    const st = { stopped: 0, ticks: 0, timer: 0, busy: false };
    window.__swekPeerKeyNotify = st;
    const post = (url, body) => postJson(fetchFn, url, body);
    const mine = () => notify.keys().filter((k) => k.startsWith(KEY_PREFIX));
    const again = () => { st.timer = setTimeout(tick, pollMs); };
    async function look() {
        st.ticks++;
        let r = null; try { r = await fetchFn("/peerkey/pending", { cache: "no-store" }); } catch (e) { return true; }
        if (r.status === 403 || r.status === 404) { st.stopped = r.status; return false; }
        let j = null; try { j = await r.json(); } catch (e) {}
        if (j && j.ok === true && Array.isArray(j.requests)) {
            const want = new Set();
            for (const q of j.requests) { const c = cardOf(q, post, ask); want.add(c.key); notify.show(c); }
            for (const k of mine()) if (!want.has(k)) notify.withdraw(k);
        }
        return true;
    }
    async function tick() {
        clearTimeout(st.timer);
        if (st.busy || st.stopped) return;
        if (typeof document !== "undefined" && document.visibilityState === "hidden") return again();
        st.busy = true; let more = true;
        try { more = await look(); } finally { st.busy = false; }
        if (more) again();
    }
    try { document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") tick(); }); } catch (e) {}
    tick();
    return st;
}
