// ui/peerKeyNotify-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). (~0.2s)
// THE KEY REQUEST CARD (ui/peerKeyNotify.js) AND ITS HOOKS IN ui/dockedGauges.js AND ui/pageGauges.js. The server's routes are graded in ai-bridge/peerKeyShare-selfcheck.mjs.
// Pure, with a fake fetch, a fake dock and a fake prompt; the dock's look is ui/dockNotify-selfcheck.mjs's.
// Sabotage log (2026-12-10, each in a scratch copy, restored after):
//   S1 Approve posts without asking for the code               -> "a cancelled prompt sends nothing" red by name
//   S2 the card is never withdrawn when its request is gone     -> "a request gone from the list is withdrawn" red by name
//   S3 a 403 does not stop the asker                            -> "a 403 stops it for good" red by name
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cardOf, startPeerKeyNotify, KEY_PREFIX, POLL_MS } from "./peerKeyNotify.js";

let fails = 0; const ok = (name, cond, detail) => { console.log((cond ? "  PASS  " : "  FAIL  ") + name + (cond || detail === undefined ? "" : "  -- " + detail)); if (!cond) fails++; };
const req = { id: "a".repeat(32), name: "MacBook", addr: "192.168.1.50", expiresInS: 540 };

console.log("1. the card");
{
    const posts = []; const post = async (u, b) => { posts.push([u, b]); return u.endsWith("approve") ? (b.code === "K7QX2-M9RTD" ? { ok: true } : { ok: false, message: "that is not the code" }) : { ok: true }; };
    let c = cardOf(req, post, async () => "K7QX2-M9RTD");
    ok("titled with the asker, keyed by the request id, Approve and Reject", c.key === KEY_PREFIX + req.id && /MacBook asks/.test(c.title) && c.actions.map((a) => a.label).join() === "Approve,Reject" && /9 min left/.test(c.lines[0]));
    let r = await c.actions[0].run();
    ok("Approve asks for the code and posts it with the id", r.ok && posts[0][0] === "/peerkey/approve" && posts[0][1].id === req.id && posts[0][1].code === "K7QX2-M9RTD");
    posts.length = 0; c = cardOf(req, post, async () => null); r = await c.actions[0].run();
    ok("a cancelled prompt sends nothing", !r.ok && posts.length === 0 && /no code/.test(r.text));
    posts.length = 0; c = cardOf(req, post, async () => "  "); r = await c.actions[0].run();
    ok("an empty code sends nothing", !r.ok && posts.length === 0);
    c = cardOf(req, post, async () => "WRONG-CODE0"); r = await c.actions[0].run();
    ok("a wrong code: the server's words on the card", !r.ok && r.text === "that is not the code");
    posts.length = 0; r = await cardOf(req, post, async () => "x").actions[1].run();
    ok("Reject posts the id to /peerkey/reject", r.ok && posts[0][0] === "/peerkey/reject" && posts[0][1].id === req.id && !("code" in posts[0][1]));
}

console.log("\n2. the asker");
{
    const shown = new Map(), withdrawn = [];
    const notify = { show: (c) => shown.set(c.key, c), withdraw: (k) => { withdrawn.push(k); shown.delete(k); }, keys: () => [...shown.keys()] };
    let list = [req], status = 200, asked = 0;
    const fetchFn = async (u) => { asked++; return { status, json: async () => ({ ok: true, hasKey: true, requests: list }) }; };
    globalThis.window = {}; globalThis.document = { visibilityState: "visible", addEventListener() {} };
    const st = startPeerKeyNotify({ fetchFn, notify, pollMs: 5, ask: async () => null });
    await new Promise((r) => setTimeout(r, 20));
    ok("a waiting request becomes a card", shown.has(KEY_PREFIX + req.id));
    ok("one asker per page", startPeerKeyNotify({ fetchFn, notify }) === st);
    list = []; await new Promise((r) => setTimeout(r, 30));
    ok("a request gone from the list is withdrawn", !shown.has(KEY_PREFIX + req.id) && withdrawn.includes(KEY_PREFIX + req.id));
    status = 403; await new Promise((r) => setTimeout(r, 30)); const n = asked; await new Promise((r) => setTimeout(r, 30));
    ok("a 403 stops it for good", st.stopped === 403 && asked === n);
    ok("it polls every 15 s by default (a request lives ten minutes)", POLL_MS === 15000);
    delete globalThis.window; delete globalThis.document;
}

console.log("\n3. the docks start it");
{
    const here = path.dirname(fileURLToPath(import.meta.url)), hook = 'try { import("./peerKeyNotify.js").then((m) => m.startPeerKeyNotify()).catch(() => {}); } catch (e) {}';
    for (const f of ["dockedGauges.js", "pageGauges.js"]) ok(f + " starts it, on its own line, so nothing in it can stop the dock", fs.readFileSync(path.join(here, f), "utf8").includes(hook));
}

console.log(fails ? `\n${fails} FAILED` : "\nALL GREEN");
process.exit(fails ? 1 : 0);
