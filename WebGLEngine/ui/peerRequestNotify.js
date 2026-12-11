// ui/peerRequestNotify.js -- UNNUMBERED (the version is chosen at ship time)
//
// THE PEER JOB REQUEST CARD (Keith, 2026-12-08: "will i have to approve each new requests manually each time you want to initate a request? In SweK Engine with the main render window, we could have a
// popup window notification that there was a request waiting for approval" -- and then: "with approve and reject buttons on the popup").
//
// Asks the SweK server's peer job bridge (GET /peerjobs/requests, ai-bridge/peerJobsBridge.js, owner-only) every POLL_MS while the page is open and shown. Each waiting request becomes a card on the dock
// (ui/dockNotify.js) in the words `node tools/ship/peerJobsCmd.mjs approve` uses, with
//   Approve -- POST /peerjobs/approve { id, digest }: the digest is of the request exactly as this card shows it; the bridge signs that ONE request, and only while it still hashes to the digest
//              (a request that changed after the card was drawn is refused, never signed unseen);
//   Reject  -- POST /peerjobs/reject { id }.
//   Approve for this session (2026-12-09, Keith: "also have a 'Session Approval'") -- POST /peerjobs/approve { id, digest, session: true }: approves this one AND lets the runner sign
//              the same asker's later gate and verify requests on the same branch for 8 hours. While one is in force a card says so, with Revoke (POST /peerjobs/revoke).
// A request that cannot be approved (it fails the queue's checks, or was cancelled) gets a card with its reasons and Reject alone. A card whose request is gone from the list is withdrawn.
// A page the server does not trust (403) or a server without the bridge (404) stops asking for good; a runner that is off answers "not active", nothing is shown and nothing is run on the server.
// ONE asker per page, however many docks start it (window.__swekPeerRequestNotify).
"use strict";
import { dockNotify } from "./dockNotify.js";

export const POLL_MS = 60000;
export const KEY_PREFIX = "peerjob:";
export const GRANT_KEY = "peerjob-grants:";

/** The card for the session approvals in force, or null when there are none. Its key carries them, so a new or changed grant is a new card. */
export function grantCardOf(grants, post) {
    const live = Array.isArray(grants) ? grants.filter((g) => g && g.by && Array.isArray(g.branches)) : [];
    if (!live.length) return null;
    return { key: GRANT_KEY + live.map((g) => g.by + "@" + g.branches.join(",") + "@" + g.expires).join("|"), title: "Session approval in force: these peer requests are signed without asking",
             lines: live.map((g) => `${g.by} on ${g.branches.join(", ")} (${(g.kinds || []).join(" and ")}), until ${g.expires}`),
             actions: [{ label: "Revoke", kind: "stop", run: async () => { const r = await post("/peerjobs/revoke", {}); return { ok: !!r.ok, text: outcomeLine(r.out) || r.message || (r.ok ? "revoked" : "not revoked") }; } }] };
}
/** The last line of a command's output that says what happened (APPROVED / NOT approved / rejected / NOT rejected), else its last line. */
export function outcomeLine(out) {
    const ls = String(out || "").split("\n").map((l) => l.trim()).filter(Boolean);
    const said = ls.filter((l) => /^(APPROVED|NOT approved|SESSION APPROVED|NO session approval|rejected|NOT rejected|revoked|no request )/.test(l));
    return (said.length ? said[said.length - 1] : ls[ls.length - 1]) || "";
}
/** The card for one waiting request (pure: `post` is how a button reaches the bridge). Its key carries the digest, so a changed request is a new card. */
export function cardOf(req, post) {
    const name = req.id || req.file;
    const key = KEY_PREFIX + name + ":" + (req.digest || "none");
    // 2026-12-11 (Keith: "a RUN NOW tick ... on the dock's approval card"): ticked, Approve signs it as a run-now job (approve --preempt); a request that asked to be one shows it ticked and locked
    const runNow = (t) => !!(t && t.runNow) && req.preempt !== true ? { preempt: true } : {};
    const approve = { label: "Approve", kind: "go", run: async (t) => { const r = await post("/peerjobs/approve", { id: req.id, digest: req.digest, ...runNow(t) }); return { ok: !!r.ok, text: outcomeLine(r.out) || r.message || (r.ok ? "approved" : "not approved") }; } };
    const reject = { label: "Reject", kind: "stop", run: async () => { const r = await post("/peerjobs/reject", { id: req.id }); return { ok: !!r.ok, text: outcomeLine(r.out) || r.message || (r.ok ? "rejected" : "not rejected") }; } };
    const session = { label: "Approve for this session (8 h)", kind: "go", run: async (t) => { const r = await post("/peerjobs/approve", { id: req.id, digest: req.digest, session: true, ...runNow(t) }); return { ok: !!r.ok, text: outcomeLine(r.out) || r.message || (r.ok ? "approved for the session" : "not approved") }; } };
    return req.approvable
        ? { key, title: `Peer job request ${name} is waiting for your approval`, lines: req.lines || [],
            ticks: req.kind === "gate" || req.kind === "verify" ? [{ id: "runNow", label: "RUN NOW", checked: req.preempt === true, locked: req.preempt === true, title: "A peer running a long job (rounds, study, selftest) stops it, pauses it on the queue (no attempt counted), runs this one, and the paused job resumes later" }] : [],
            actions: req.kind === "gate" || req.kind === "verify" ? [approve, session, reject] : [approve, reject] }
        : { key, title: `Peer job request ${name} cannot be approved`, lines: req.lines || [], actions: req.id ? [reject] : [] };
}
async function postJson(fetchFn, url, body) {
    try {
        const r = await fetchFn(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store" });
        let j = null; try { j = await r.json(); } catch (e) {}
        return j && typeof j === "object" ? j : { ok: false, message: "the server answered " + r.status };
    } catch (e) { return { ok: false, message: "the server could not be reached" }; }
}
/** Starts the one asker of this page (a second call returns the first). { stopped, ticks } tell a gate what it did. */
export function startPeerRequestNotify({ fetchFn = (typeof fetch === "function" ? fetch.bind(globalThis) : null), notify = dockNotify, pollMs = POLL_MS } = {}) {
    if (typeof window === "undefined" || !fetchFn) return null;
    if (window.__swekPeerRequestNotify) return window.__swekPeerRequestNotify;
    const st = { stopped: 0, ticks: 0, timer: 0, busy: false };
    window.__swekPeerRequestNotify = st;
    const post = (url, body) => postJson(fetchFn, url, body);
    const mine = () => notify.keys().filter((k) => k.startsWith(KEY_PREFIX) || k.startsWith(GRANT_KEY));
    const again = () => { st.timer = setTimeout(tick, pollMs); };
    async function look() {
        st.ticks++;
        let r = null; try { r = await fetchFn("/peerjobs/requests", { cache: "no-store" }); } catch (e) { return true; }
        if (r.status === 403 || r.status === 404) { st.stopped = r.status; return false; }
        let j = null; try { j = await r.json(); } catch (e) {}
        if (j && j.active === true && j.ok === true && Array.isArray(j.requests)) {
            const want = new Set();
            for (const q of j.requests) { const c = cardOf(q, post); want.add(c.key); notify.show(c); }
            const gc = grantCardOf(j.grants, post); if (gc) { want.add(gc.key); notify.show(gc); }
            for (const k of mine()) if (!want.has(k)) notify.withdraw(k);
        } else if (j && j.active === false) for (const k of mine()) notify.withdraw(k);
        return true;
    }
    // one look at a time: a tab shown again while a look is out does not start a second loop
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
