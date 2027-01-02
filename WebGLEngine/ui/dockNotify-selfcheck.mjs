// ui/dockNotify-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node ui/dockNotify-selfcheck.mjs   (about 13 s, most of it the live half in Chromium waiting out a card's 4 s close; the live half skips cleanly without Chromium)
//
// THE GATE OF ui/dockNotify.js (the dock's notification cards) AND ui/peerRequestNotify.js (its first source: a peer job request waiting for approval), AND THEIR HOOKS IN ui/dockedGauges.js AND
// ui/pageGauges.js. Keith, 2026-12-08: "will i have to approve each new requests manually each time you want to initate a request? In SweK Engine with the main render window, we could have a popup window
// notification that there was a request waiting for approval. that and any other notification window we want to pop up, we could send through the gauge/avatar mini dock" -- "with approve and reject
// buttons on the popup". The bridge's routes are graded in tools/ship/peerJobsBridge-selfcheck.mjs (section 11), `pending` and `approve --digest` in tools/ship/peerJobs-selfcheck.mjs (13 and 15).
//   1 PURE (the card of a request, the words of an answer, where the stack hangs)   2 THE DOCKS START IT   3 LIVE, IN CHROMIUM, AGAINST A STUB BRIDGE
// NOT CHECKED, said plainly: the real server's trust decision (a stub answers here) and the real dock's look (a stand-in dock element is used, the docks are graded by their own gates).
// SABOTAGE LOG (2026-12-08, one mutant at a time in the real tree, each restored and sha-checked; every count is the second run, against this gate as it stands, each with its pass/fail line printed):
//   E1 the card keyed by its id alone 8 red | E2 Approve posts the id without the digest 2 | E3 a closed key shown again 2 | E4 withdraw() takes down a card mid-action or showing its answer 3 |
//   E5 a 403 does not stop the asker 1 | E6 the buttons not disabled while an action runs 2 | E7 the robot waves on every look 2 | E8 the stack hung at the dock's bottom, not 8 px under 2 |
//   E9 a second asker per page 2 | E10 the render view's dock does not start the asker 1 | E11 a runner turned off leaves its cards up 1 | E12 the buttons not enabled again after a failed action 1 |
//   E13 show() never updates a card in place 1 | E14 dismiss() not remembered 2 | E15 keys() always empty 3 | E16 window.swekDockNotify's show not the module's own 1 | E17 withdraw() does nothing 2.
//   FIRST RUN: E12 SURVIVED. The peer asker re-shows its cards at every look (250 ms here), which rebuilt the buttons enabled and hid the lost line; in use it looks once a minute, so a failed
//   Approve's buttons would have stayed dead until then. The failed-action row now reads it on a card no poller re-shows. E1 went red but the gate THREW (the click helper found no card): the helpers
//   now click nothing on a missing card. E13-E17 came with the any-page row, which names the module's API (show, withdraw, dismiss, keys) for definitionGates.
// RUN NOW PASS (2026-12-11, the card's ticks and the peer card's RUN NOW; safe2.py, one at a time in the real tree, restored and sha-checked): 12 mutants, 12 red. V1 Approve sends no preempt 2 |
//   V2 the session button sends none 1 | V3 a request that asked is sent it again 1 | V4 a tick on every kind 1 | V5 the asked tick not locked 1 | V6 the action handed no state 2 | V7 ticks never drawn 2 |
//   V8 the person's choice lost on an update 2 | V9 a locked tick changeable 1 | V10 an empty tick row shown 1 | V11 the ticks under the buttons 1 | V12 the change never marked 2.
"use strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL } from "../tools/ship/playwrightResolve.mjs";
import { noComments } from "../tools/ship/sourceScan.mjs";
import { cardOf, grantCardOf, outcomeLine, KEY_PREFIX, GRANT_KEY, POLL_MS } from "./peerRequestNotify.js";
import { stackTop, DONE_CLOSE_MS, STACK_ID } from "./dockNotify.js";
import { until } from "../tools/ship/askPage.mjs";

const require_ = createRequire(import.meta.url);
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const J = JSON.stringify;
let fails = 0, finished = false;
const died = (e) => { console.log("  FAIL  !! THE GATE THREW before it finished: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)); process.exitCode = 1; };
process.on("uncaughtException", died); process.on("unhandledRejection", died);
process.on("exit", () => { if (!finished) { console.log("  FAIL  !! THE GATE ENDED BEFORE IT FINISHED"); process.exitCode = 1; } });
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const report = (l) => console.log("  ----  " + l);
const D1 = "a".repeat(64), D2 = "b".repeat(64), D3 = "c".repeat(64);
const LINES = ["gate     tools/ship/x-selfcheck.mjs, killed after 600 s (the default)", "commit   " + "1".repeat(40), "asked by session-1 at 2026-12-08T10:00:00Z", 'target   {"gpu":"any"}'];

console.log("dockNotify-selfcheck -- the dock's cards, and the peer job request waiting for approval\n");

console.log("1. PURE");
{
    const posts = [], post = async (url, body) => { posts.push([url, body]); return url.endsWith("approve") ? { ok: true, out: "request gate-x\n  that is  abc\n  APPROVED: jobs/gate-x.json, signed\n" } : { ok: false, message: "the server answered 409" }; };
    const c = cardOf({ id: "gate-x", file: "gate-x.json", digest: D1, approvable: true, lines: LINES }, post), bad = cardOf({ id: "gate-y", file: "gate-y.json", digest: D2, approvable: false, lines: ["refused  e1"] }, post), junk = cardOf({ id: null, file: "junk.json", digest: null, approvable: false, lines: [] }, post);
    const ra = await c.actions[0].run(), rr = await c.actions[1].run();
    ok("!! an approvable request is a card keyed by its id AND its digest (a changed request is a new card), titled as waiting for approval, its lines as the command gave them, with Approve (go) then Reject (stop)",
        c.key === KEY_PREFIX + "gate-x:" + D1 && c.title === "Peer job request gate-x is waiting for your approval" && J(c.lines) === J(LINES) && J(c.actions.map((a) => [a.label, a.kind])) === J([["Approve", "go"], ["Reject", "stop"]]), c.key);
    ok("!! Approve POSTs /peerjobs/approve with the id AND the digest of what the card shows, and answers with the command's own outcome line; Reject POSTs /peerjobs/reject with the id alone, and a refusal keeps the server's words",
        J(posts[0]) === J(["/peerjobs/approve", { id: "gate-x", digest: D1 }]) && ra.ok === true && ra.text === "APPROVED: jobs/gate-x.json, signed" && J(posts[1]) === J(["/peerjobs/reject", { id: "gate-x" }]) && rr.ok === false && rr.text === "the server answered 409", J(posts));
    ok("!! a request that cannot be approved is a card titled so, with its reasons and Reject ALONE; one with no id (a file that is not JSON) has no button at all",
        bad.title === "Peer job request gate-y cannot be approved" && J(bad.actions.map((a) => a.label)) === J(["Reject"]) && J(bad.lines) === J(["refused  e1"]) && junk.key === KEY_PREFIX + "junk.json:none" && junk.actions.length === 0 && junk.title === "Peer job request junk.json cannot be approved");
    ok("!! outcomeLine is the LAST line saying what happened (APPROVED / NOT approved / rejected / NOT rejected / no request ...), else the last line; blank lines and spaces do not count",
        outcomeLine("a\n  APPROVED: x\n  tail\n") === "APPROVED: x" && outcomeLine("  NOT approved: changed\n") === "NOT approved: changed" && outcomeLine("rejected gate-x\n") === "rejected gate-x" && outcomeLine("no request gate-x is waiting\n\n") === "no request gate-x is waiting" &&
        outcomeLine("one\ntwo\n\n") === "two" && outcomeLine("") === "" && outcomeLine(undefined) === "");
    // 2026-12-09: the session approval (Keith: "also have a 'Session Approval'"): a gate or verify request's card carries a third button, between Approve and Reject; a grant in force is its own card with Revoke
    const cs = cardOf({ id: "gate-x", file: "gate-x.json", digest: D1, approvable: true, kind: "gate", lines: LINES }, post), cr = cardOf({ id: "rounds-x", file: "rounds-x.json", digest: D1, approvable: true, kind: "rounds", lines: LINES }, post);
    const before = posts.length, rs = await cs.actions[1].run();
    const GR = [{ by: "session-1", branches: ["origin/work"], kinds: ["gate", "verify"], expires: "2026-12-09T18:00:00.000Z", from: "gate-x" }], gc = grantCardOf(GR, post), rv = await gc.actions[0].run();
    ok("!! a gate or verify request's card offers Approve, Approve for this session (8 h), Reject; the session button POSTs the id, the digest AND session: true; any other kind has no session button; a grant in force is a card naming the asker, branch and end, with Revoke POSTing /peerjobs/revoke; none in force, no card",
        J(cs.actions.map((a) => a.label)) === J(["Approve", "Approve for this session (8 h)", "Reject"]) && J(cr.actions.map((a) => a.label)) === J(["Approve", "Reject"]) &&
        J(posts[before]) === J(["/peerjobs/approve", { id: "gate-x", digest: D1, session: true }]) && rs.ok === true && gc.key.startsWith(GRANT_KEY) && /session-1 on origin\/work \(gate and verify\), until 2026-12-09T18:00:00\.000Z/.test(gc.lines[0]) &&
        J(gc.actions.map((a) => a.label)) === J(["Revoke"]) && J(posts[before + 1]) === J(["/peerjobs/revoke", {}]) && grantCardOf([], post) === null && grantCardOf(undefined, post) === null, J(posts.slice(before)));
    // 2026-12-11 (Keith: "a RUN NOW tick ... on the dock's approval card"): a gate or verify request's card carries a RUN NOW tick; ticked, either Approve sends preempt: true
    const p0 = posts.length, ct = cardOf({ id: "gate-x", file: "gate-x.json", digest: D1, approvable: true, kind: "gate", lines: LINES }, post), cv = cardOf({ id: "verify-x", file: "verify-x.json", digest: D1, approvable: true, kind: "verify", lines: LINES }, post);
    const cp = cardOf({ id: "gate-p", file: "gate-p.json", digest: D1, approvable: true, kind: "gate", preempt: true, lines: LINES }, post), cr2 = cardOf({ id: "rounds-x", file: "rounds-x.json", digest: D1, approvable: true, kind: "rounds", lines: LINES }, post);
    await ct.actions[0].run({ runNow: true }); await ct.actions[1].run({ runNow: true }); await ct.actions[0].run({ runNow: false }); await ct.actions[0].run(); await cp.actions[0].run({ runNow: true });
    ok("!! a gate or verify request's card has ONE tick, RUN NOW, unticked; ticked, Approve and Approve for this session POST preempt: true as well (nothing else changes); unticked or with no state, nothing extra; a request that ASKED to be run-now shows it ticked and locked and sends nothing extra (its spec says so); a rounds request has no tick",
        J(ct.ticks.map((t) => [t.id, t.label, t.checked, t.locked])) === J([["runNow", "RUN NOW", false, false]]) && cv.ticks.length === 1 && J(cp.ticks.map((t) => [t.checked, t.locked])) === J([[true, true]]) && J(cr2.ticks) === "[]" &&
        J(posts.slice(p0)) === J([["/peerjobs/approve", { id: "gate-x", digest: D1, preempt: true }], ["/peerjobs/approve", { id: "gate-x", digest: D1, session: true, preempt: true }], ["/peerjobs/approve", { id: "gate-x", digest: D1 }], ["/peerjobs/approve", { id: "gate-x", digest: D1 }], ["/peerjobs/approve", { id: "gate-p", digest: D1 }]]),
        J(posts.slice(p0)));
    ok("!! the stack hangs 8 px under a dock that is shown (its bottom, rounded), and 12 px from the top of the window when there is no dock or it has no height; a card closes 4 s after an action that went through; the page asks once a minute",
        stackTop({ bottom: 80.4, height: 80 }) === 88 && stackTop(null) === 12 && stackTop({ bottom: 0, height: 0 }) === 12 && DONE_CLOSE_MS === 4000 && POLL_MS === 60000 && STACK_ID === "swekDockNotify");
}

console.log("\n2. THE DOCKS START IT");
{
    const hook = 'try { import("./peerRequestNotify.js").then((m) => m.startPeerRequestNotify()).catch(() => {}); } catch (e) {}';
    const dg = noComments(fs.readFileSync(path.join(ENG, "ui", "dockedGauges.js"), "utf8")), pg = noComments(fs.readFileSync(path.join(ENG, "ui", "pageGauges.js"), "utf8"));   // noComments keeps the strings (codeOnly blanks them, and the hook is one)
    const after = (src, anchor) => src.indexOf(anchor) > -1 && src.indexOf(hook) > src.indexOf(anchor);
    ok("!! the render view's dock (ui/dockedGauges.js) and every other page's dock (ui/pageGauges.js) each start the asker ONCE, after the dock is on the page, by a dynamic import whose failure is caught (nothing in the cards can stop a dock)",
        dg.split(hook).length === 2 && pg.split(hook).length === 2 && after(dg, "document.body.appendChild(_root);") && after(pg, "window.swekPageGauges = {"));
}

console.log("\n3. LIVE, IN CHROMIUM, AGAINST A STUB BRIDGE");
{
    const { chromium, from } = resolvePlaywright(require_);
    const skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
    if (skip) report("live half SKIPPED -- " + skip);
    else {
        // the stub bridge: what /peerjobs/requests answers is set by the gate; every call is counted and every POST kept
        const S = { mode: "list", list: [], gets: 0, posts: [], approve: { code: 200, body: { ok: true, out: "request gate-x\n  APPROVED: jobs/gate-x.json, signed\n" } } };
        const req = (id, digest, approvable = true) => ({ id, file: id + ".json", digest, errors: approvable ? [] : ["e1"], approvable, kind: "gate", lines: approvable ? LINES : ["refused  e1"] });
        const srv = http.createServer((rq, rs) => {
            const u = decodeURIComponent(rq.url.split("?")[0]);
            const send = (code, o) => { rs.writeHead(code, { "Content-Type": "application/json" }); rs.end(J(o)); };
            if (u === "/") { rs.writeHead(200, { "Content-Type": "text/html" }); return rs.end('<!doctype html><body style="margin:0"><div id="swekPageGauges" style="position:fixed;top:0;left:50%;transform:translateX(-50%);width:300px;height:80px;background:#123"></div><script type="module">window.__plays=[];window.swekPageGauges={robot:()=>({play:(n)=>window.__plays.push(n)})};const m=await import("/ui/peerRequestNotify.js");window.__st=m.startPeerRequestNotify({pollMs:250});window.__st2=m.startPeerRequestNotify({pollMs:250});</script></body>'); }
            if (u === "/peerjobs/requests") { S.gets++; if (S.mode === "forbid") return send(403, { ok: false, error: "forbidden" }); if (S.mode === "off") return send(200, { ok: true, active: false, requests: [], why: "the runner is off" }); return send(200, { ok: true, active: true, asOf: null, requests: S.list }); }
            if (u === "/peerjobs/approve" || u === "/peerjobs/reject") { let b = ""; rq.on("data", (x) => { b += x; }); rq.on("end", () => { S.posts.push([u, rq.method, rq.headers["content-type"], b]); if (u.endsWith("approve")) send(S.approve.code, S.approve.body); else send(200, { ok: true, out: "rejected " + JSON.parse(b).id + "\n" }); }); return; }
            let body = null; try { body = fs.readFileSync(path.join(ENG, u)); } catch {}
            if (body) { rs.writeHead(200, { "Content-Type": /\.m?js$/.test(u) ? "text/javascript" : "application/octet-stream" }); rs.end(body); } else { rs.writeHead(404); rs.end(); }
        });
        await new Promise((r) => srv.listen(0, "127.0.0.1", r));
        const base = "http://127.0.0.1:" + srv.address().port + "/";
        const browser = await chromium.launch({ executablePath: HEADLESS_SHELL || undefined });
        try {
            const page = await browser.newPage(), errs = []; page.on("pageerror", (e) => errs.push(String(e)));
            const cards = () => page.evaluate(() => [...document.querySelectorAll("#swekDockNotify .swekDockCard")].map((c) => ({ key: c.dataset.key, title: c.querySelector(".swekDockCardTitle").textContent, lines: c.querySelector(".swekDockCardLines").textContent,
                buttons: [...c.querySelectorAll(".swekDockCardActions button")].map((b) => [b.textContent, b.disabled]), status: c.querySelector(".swekDockCardStatus").textContent })));
            const card = async (key) => (await cards()).find((c) => c.key === key) || null;
            // a card or button that is not there clicks nothing (its row goes red): it never throws, so the gate always reaches its pass/fail line
            const click = (key, label) => page.evaluate(([k, l]) => { const c = [...document.querySelectorAll("#swekDockNotify .swekDockCard")].find((x) => x.dataset.key === k), b = c && [...c.querySelectorAll(".swekDockCardActions button")].find((x) => x.textContent === l); if (b) b.click(); return !!b; }, [key, label]);
            const K1 = KEY_PREFIX + "gate-x:" + D1, K2 = KEY_PREFIX + "gate-y:" + D2, K3 = KEY_PREFIX + "gate-x:" + D3;
            S.list = [req("gate-x", D1), req("gate-y", D2, false)];
            await page.goto(base, { waitUntil: "load" }); await until(async () => [await cards(), await page.evaluate(() => window.__plays.length)], ([c, n]) => c.length === 2 && n === 2, 700);
            const c1 = await card(K1), c2 = await card(K2), top = await page.evaluate(() => document.getElementById("swekDockNotify").style.top), plays = await page.evaluate(() => window.__plays.slice()), one = await page.evaluate(() => window.__st === window.__st2 && window.__swekPeerRequestNotify === window.__st);
            const g0 = S.gets; await page.waitForTimeout(1000); const perSec = S.gets - g0;
            ok("!! a waiting request shows as a card hung 8 px under the dock (88 px for an 80 px dock at the top), in the words the bridge gave, with Approve and Reject; one that cannot be approved shows with Reject alone; the robot waves once per NEW card (not per look)",
                !!c1 && c1.title === "Peer job request gate-x is waiting for your approval" && c1.lines === LINES.join("\n") && J(c1.buttons) === J([["Approve", false], ["Approve for this session (8 h)", false], ["Reject", false]]) && !!c2 && J(c2.buttons) === J([["Reject", false]]) && top === "88px" && J(plays) === J(["wave", "wave"]),
                J({ top, plays, cards: (await cards()).map((c) => c.key.slice(0, 16)) }));
            ok("!! ONE asker per page however many docks start it (the second start returns the first), and it looks every pollMs (250 ms here: 3 to 5 looks a second, not twice that)", one && perSec >= 3 && perSec <= 5, "looks in one second: " + perSec);
            S.approve = { code: 409, body: { ok: false, out: "request gate-x\n  NOT approved: this is not the request that was shown (it changed since, or another was shown): nothing signed\n" } };
            await click(K1, "Approve"); const f1 = await until(() => card(K1), (c) => c && /NOT approved/.test(c.status) && c.buttons.every((b) => !b[1]), 400);
            ok("!! an Approve the bridge refuses leaves the card UP, with the command's words and its buttons usable again; the POST was JSON carrying exactly the id and the digest the card was drawn with",
                !!f1 && f1.status === "NOT approved: this is not the request that was shown (it changed since, or another was shown): nothing signed" && J(f1.buttons) === J([["Approve", false], ["Approve for this session (8 h)", false], ["Reject", false]]) &&
                J(S.posts[0]) === J(["/peerjobs/approve", "POST", "application/json", J({ id: "gate-x", digest: D1 })]), J(S.posts[0]));
            S.approve = { code: 200, body: { ok: true, out: "request gate-x\n  APPROVED: jobs/gate-x.json, signed\n" } }; let slow = null; S.approve.delay = true;
            await click(K1, "Approve"); const during = await card(K1); const done1 = await until(() => card(K1), (c) => c && /^APPROVED/.test(c.status), 400); S.list = [req("gate-y", D2, false)];
            await page.waitForTimeout(DONE_CLOSE_MS - 300); const still = await card(K1); const gone = await until(() => card(K1), (c) => c === null, 900);
            ok("!! an Approve that goes through: every button waits while it runs, the card says the command's outcome, STAYS while the answer shows (even after the request leaves the list), and closes 4 s after",
                !!during && during.buttons.every((b) => b[1] === true) && !!done1 && done1.status === "APPROVED: jobs/gate-x.json, signed" && !!still && gone === null, J({ during: during && during.buttons, done: done1 && done1.status, still: !!still, gone }));
            S.list = [req("gate-x", D3), req("gate-y", D2, false)]; const k3 = await until(() => card(K3), (c) => !!c, 500);
            await page.evaluate((k) => { const c = [...document.querySelectorAll("#swekDockNotify .swekDockCard")].find((x) => x.dataset.key === k); if (c) c.querySelector(".swekDockCardClose").click(); }, K2);
            await page.waitForTimeout(600); const closedStays = await card(K2), k3still = await card(K3);
            ok("!! a request asked again with a DIFFERENT digest is a NEW card (never the old one approved under new words); the x closes a card unanswered and it is NOT shown again on this page while it is still waiting",
                !!k3 && !!k3still && closedStays === null && S.list.some((r) => r.id === "gate-y"), J((await cards()).map((c) => c.key.slice(0, 20))));
            await click(K3, "Reject"); const rj = await until(() => card(K3), (c) => c && /^rejected/.test(c.status), 300); S.list = [];
            await page.waitForTimeout(500); const keep = await card(K3);
            ok("!! Reject POSTs the id alone and the card says the command's words; a card whose request left the list while its answer shows is kept until its close",
                J(S.posts[S.posts.length - 1]) === J(["/peerjobs/reject", "POST", "application/json", J({ id: "gate-x" })]) && !!rj && rj.status === "rejected gate-x" && !!keep, J(S.posts[S.posts.length - 1]));
            const comes = (k) => until(() => card(k), (c) => !!c, 500), goes = (k) => until(() => card(k), (c) => c === null, 500);
            S.list = [req("gate-z", D1)]; const z1 = await comes(KEY_PREFIX + "gate-z:" + D1); S.mode = "off"; const z2 = await goes(KEY_PREFIX + "gate-z:" + D1);
            S.mode = "list"; S.list = [req("gate-w", D2)]; const w1 = await comes(KEY_PREFIX + "gate-w:" + D2); S.list = []; const w2 = await goes(KEY_PREFIX + "gate-w:" + D2);
            ok("!! a runner that turns OFF (not active) takes every waiting card down, and a request that leaves the list takes its card down (a card nobody acted on)", !!z1 && z2 === null && !!w1 && w2 === null);
            // ANY OTHER SOURCE: the module's own API, driven the way a page other than the peer asker would use it (Keith: "that and any other notification window we want to pop up")
            const api = await page.evaluate(async () => {
                const m = await import("/ui/dockNotify.js"), n = () => document.querySelectorAll("#swekDockNotify .swekDockCard").length;   // after the import nothing below yields, so no timer lands mid-row
                const before = n(), w0 = window.__plays.length, o = {};
                o.same = window.swekDockNotify.show === m.show && window.swekDockNotify.dismiss === m.dismiss && window.swekDockNotify.withdraw === m.withdraw && window.swekDockNotify.keys === m.keys;
                const el = m.show({ key: "note:1", title: "A", lines: ["one"] });
                o.first = !!el && n() - before === 1 && m.keys().includes("note:1") && el.querySelectorAll(".swekDockCardActions button").length === 0;
                const el2 = m.show({ key: "note:1", title: "B", lines: ["two", "three"], actions: [{ label: "OK", kind: "plain", run: async () => ({ ok: true, text: "fine" }) }] });
                o.inPlace = el2 === el && n() - before === 1 && el.querySelector(".swekDockCardTitle").textContent === "B" && el.querySelector(".swekDockCardLines").textContent === "two\nthree" && el.querySelectorAll(".swekDockCardActions button").length === 1;
                o.wavesAfterUpdate = window.__plays.length - w0;
                m.withdraw("note:1"); o.withdrawn = !m.keys().includes("note:1") && n() === before;
                o.back = !!m.show({ key: "note:1", title: "C" }) && m.keys().includes("note:1") && n() - before === 1; o.wavesAfterBack = window.__plays.length - w0;
                m.dismiss("note:1"); o.dismissed = !m.keys().includes("note:1") && n() === before && m.show({ key: "note:1", title: "D" }) === null && !m.keys().includes("note:1") && n() === before;
                o.noKey = m.show({ title: "no key" }) === null && m.show({ key: "" }) === null && n() === before;
                // an action that fails and then goes through, on a card no poller re-shows (the peer cards are redrawn every look, which re-made their buttons and hid a lost re-enable).
                // The waits below let timers run, so only this card is read from here on.
                let calls = 0;
                const e2 = m.show({ key: "note:2", title: "T", actions: [{ label: "Try", kind: "go", run: async () => (++calls === 1 ? { ok: false, text: "not this time" } : { ok: true, text: "done it" }) }] });
                const btn = () => e2.querySelector(".swekDockCardActions button"), said = () => e2.querySelector(".swekDockCardStatus").textContent, tick = () => new Promise((r) => setTimeout(r, 50));
                btn().click(); await tick(); o.failedThenUsable = said() === "not this time" && btn().disabled === false;
                btn().click(); await tick(); o.wentThenDone = said() === "done it" && btn().disabled === true && calls === 2;
                btn().click(); await tick(); o.notTwice = calls === 2;
                m.withdraw("note:2"); o.answerStays = m.keys().includes("note:2");
                m.dismiss("note:2");
                // 2026-12-11: ticks -- drawn above the buttons, handed to the action as { id: checked }; a tick the person changed keeps their choice through an update in place; a locked one is checked and disabled
                let got = null; const tk = (o2) => m.show({ key: "note:3", title: "K", ticks: [{ id: "runNow", label: "RUN NOW", checked: false }, { id: "fixed", label: "F", checked: true, locked: true }, ...(o2 || [])], actions: [{ label: "Go", kind: "go", run: async (st) => { got = st; return { ok: false, text: "kept" }; } }] });
                const e3 = tk(), box = (id) => e3.querySelector(`.swekDockCardTicks input[data-tick="${id}"]`);
                o.tickDrawn = !!box("runNow") && box("runNow").checked === false && box("fixed").checked === true && box("fixed").disabled === true && e3.querySelector(".swekDockCardTicks").nextElementSibling === e3.querySelector(".swekDockCardActions") && e3.querySelector(".swekDockCardTicks label").textContent === "RUN NOW";
                box("runNow").click(); tk(); o.keptThroughUpdate = box("runNow").checked === true && box("fixed").checked === true;
                e3.querySelector(".swekDockCardActions button").click(); await tick(); o.handed = JSON.stringify(got) === JSON.stringify({ runNow: true, fixed: true }) && box("fixed").disabled === true && box("runNow").disabled === false;
                const e4 = m.show({ key: "note:4", title: "N" }); o.noTicksHidden = e4.querySelector(".swekDockCardTicks").style.display === "none";
                m.dismiss("note:3"); m.dismiss("note:4");
                return o;
            });
            ok("!! ANY page can hang its own card on the dock: show() puts up a card by its key (no buttons when it has no actions), show() again with that key UPDATES it in place (one card, one wave), withdraw() takes it down and it may come back (a new wave), dismiss() takes it down for good on this page, keys() is what is up, a card with no key is refused, and window.swekDockNotify is the same API",
                api.same && api.first && api.inPlace && api.wavesAfterUpdate === 1 && api.withdrawn && api.back && api.wavesAfterBack === 2 && api.dismissed && api.noKey, J(api));
            ok("!! an action that FAILS leaves its card with the words and its buttons usable again; one that goes through says so, leaves every button waiting (it runs once, a second click does nothing), and withdraw() does not take its answer down",
                api.failedThenUsable && api.wentThenDone && api.notTwice && api.answerStays, J({ failedThenUsable: api.failedThenUsable, wentThenDone: api.wentThenDone, notTwice: api.notTwice, answerStays: api.answerStays }));
            ok("!! (2026-12-11) a card's TICKS: drawn above its buttons, a locked one checked and disabled; a tick the person changed keeps their choice when the card is updated in place; the action is handed every tick's state; a card with no ticks shows no tick row",
                api.tickDrawn && api.keptThroughUpdate && api.handed && api.noTicksHidden, J({ tickDrawn: api.tickDrawn, keptThroughUpdate: api.keptThroughUpdate, handed: api.handed, noTicksHidden: api.noTicksHidden }));
            // the peer card itself, re-shown by its asker at every look: the person ticks RUN NOW, a look or two later presses Approve, and the stub bridge receives preempt: true
            const KR = KEY_PREFIX + "gate-r:" + D3; S.approve = { code: 200, body: { ok: true, out: "  APPROVED: jobs/gate-r.json, signed, RUN NOW\n" } }; S.list = [req("gate-r", D3)]; await until(() => card(KR), (c) => !!c, 600);
            await page.evaluate((k) => { const c = [...document.querySelectorAll("#swekDockNotify .swekDockCard")].find((x) => x.dataset.key === k), b = c && c.querySelector('.swekDockCardTicks input[data-tick="runNow"]'); if (b) b.click(); }, KR);
            await page.waitForTimeout(700); const stillTicked = await page.evaluate((k) => { const c = [...document.querySelectorAll("#swekDockNotify .swekDockCard")].find((x) => x.dataset.key === k), b = c && c.querySelector('.swekDockCardTicks input[data-tick="runNow"]'); return !!(b && b.checked); }, KR);
            const np = S.posts.length; await click(KR, "Approve"); const rc = await until(() => card(KR), (c) => c && /RUN NOW/.test(c.status || ""), 400), sent = S.posts.slice(np); S.list = [];
            ok("!! the peer card's RUN NOW, live: ticked, it STAYS ticked while the asker re-shows the card every look, and Approve then POSTs { id, digest, preempt: true }; the card shows the command's \"RUN NOW\" outcome",
                stillTicked && sent.length === 1 && J(JSON.parse(sent[0][3])) === J({ id: "gate-r", digest: D3, preempt: true }) && !!rc && /RUN NOW/.test(rc.status || ""), J({ stillTicked, sent: sent.map((x) => x[3]), status: rc && rc.status }));
            ok("!! no page error on the way", errs.length === 0, errs.join(" | ").slice(0, 300));
            await page.close(); const p2 = await browser.newPage(); S.mode = "forbid"; S.gets = 0; await p2.goto(base, { waitUntil: "load" }); await p2.waitForTimeout(1200);
            const st2 = await p2.evaluate(() => ({ stopped: window.__st.stopped, cards: document.querySelectorAll("#swekDockNotify .swekDockCard").length }));
            ok("!! a page the server does not trust (403) asks ONCE and stops for good, showing nothing", S.gets === 1 && st2.stopped === 403 && st2.cards === 0, J({ gets: S.gets, ...st2 }));
        } finally { await browser.close(); srv.close(); }
    }
}
console.log(`\n${fails ? "SOME CHECKS FAILED: " + fails : "all checks pass"}`);
finished = true; if (fails) process.exitCode = 1;
