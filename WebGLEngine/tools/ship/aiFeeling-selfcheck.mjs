// WebGLEngine/tools/ship/aiFeeling-selfcheck.mjs -- 2026-12-23
//
// The gate for the AI picking the avatar's look: ui/aiFeeling.mjs (the prompt, the tag, the signal, the ask), the relay in
// ui/avatarSwitch.js, ui/visiDrive.mjs's share of it, and "The AI" in server.html's chat panel.
// Run: node tools/ship/aiFeeling-selfcheck.mjs (several seconds; one headless page). No model is called: section 3 stands a
// small server where Ollama would be, and section 5 answers /ai/chat inside the page. Whether a real model obeys the
// prompt is NOT checked here.
//
// SABOTAGED 2026-12-23, each red by name and restored: F1 a feeling not checked against the list; F2 the system prompt not
// sent; F3 the relay drops swek:ai; F4 the voice's end always looks warm; F5 speakAloud private to its block again (the
// state before this round); F6 swek:talking not sent (likewise); F7 a message for the AI taking the peers' route.
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as A from "../../ui/aiFeeling.mjs";
import * as DR from "../../ui/visiDrive.mjs";
import { FEELING_NAMES } from "../../vendor/visi/feelings.mjs";
import { nearestFeeling } from "../../vendor/visi/pad.mjs";
import { createVisi } from "../../vendor/visi/state.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }

// 1. the tag
const R = (s) => { const r = A.readReply(s); return [r.feeling, r.text]; };
ok("!! the words the AI is offered are Visi's eleven feelings, and every one of them is in the prompt", J([...A.FEELINGS]) === J([...FEELING_NAMES]) && A.FEELINGS.every((f) => A.SYSTEM.includes(f)));
ok("!! the tag is read and taken off, however a model dresses it", [["[feeling: delighted] Hi!", "delighted", "Hi!"], ["  [Feeling: WARM]\nHello.", "warm", "Hello."], ["**[feeling: angry]** No.", "angry", "No."], ["[mood=\"unsure\"] Hm.", "unsure", "Hm."]]
    .every(([s, f, t]) => J(R(s)) === J([f, t])));
ok("!! no feeling is guessed: no tag, or a word not on the list, is null, and an unknown tag is still not shown to the reader", J(R("I am so angry!")) === J([null, "I am so angry!"]) && J(R("[feeling: furious] No.")) === J([null, "No."]) && J(R("[feeling: __proto__] x")) === J([null, "x"]) && J(R(null)) === J([null, ""]));
ok("a tag later in the text, or another bracket at the front, is left alone", J(R("See [feeling: warm] here")) === J([null, "See [feeling: warm] here"]) && J(R("[1] First")) === J([null, "[1] First"]));
ok("!! only known words pass the signal, and nothing else rides along", J(A.cleanSignal({ activity: "thinking", feeling: "x", text: "secret" })) === J({ activity: "thinking", feeling: null }) && A.cleanSignal({ activity: "speaking" }) === null && A.cleanSignal({ feeling: "constructor" }) === null && A.cleanSignal(null) === null);

// 2. the ask
const ask = async (reply, opts = {}) => { const sent = [], ev = [];
    const r = await A.askAi("hello", { provider: "claude", ...opts, emit: (t, d) => ev.push([t, d]), fetch: async (u, o) => { sent.push([u, JSON.parse(o.body)]); if (reply instanceof Error) throw reply; return { json: async () => reply }; } });
    return { r, sent, ev: ev.map(([t, d]) => t + ":" + (d.move || `${d.activity}/${d.feeling}`)) }; };
{
    const g = await ask({ ok: true, text: "[feeling: curious] What is it?" }), k = await ask({ ok: false, error: "no_key_for_claude" }), n = await ask(new Error("down")), e = await ask({ ok: true, text: "[feeling: warm]" });
    ok("!! a question thinks, then shows the feeling the reply named; the text comes back clean; the provider gets the system prompt", J(g.r) === J({ ok: true, text: "What is it?", feeling: "curious" }) && J(g.ev) === J(["swek:ai:thinking/null", "swek:ai:idle/curious"]) &&
        g.sent[0][0] === "/ai/chat" && g.sent[0][1].provider === "claude" && g.sent[0][1].prompt === "hello" && g.sent[0][1].system === A.SYSTEM && !("model" in g.sent[0][1]), J(g.ev));
    const err = J(["swek:ai:thinking/null", "swek:ai:idle/null", "swek:move:error"]);
    ok("!! a failure stops the thinking and is the error move; a missing key says which variable to set, by the name ai-bridge/aiCreds.js reads; a dead bridge and an empty reply are failures too", [k, n, e].every((x) => x.r.ok === false && J(x.ev) === err) && /ANTHROPIC_API_KEY/.test(k.r.error) && ["gemini", "claude", "openai", "grok"].every((p) => { const v = /[A-Z]+_API_KEY/.exec(A.explain("no_key_for_" + p, p)); return v && fs.readFileSync(path.join(ENG, "ai-bridge/aiCreds.js"), "utf8").includes(`${p}:`) && new RegExp(`${p}:\\s+"${v[0]}"`).test(fs.readFileSync(path.join(ENG, "ai-bridge/aiCreds.js"), "utf8")); }) && /did not answer/.test(n.r.error), k.r.error);
}

// 3. through the bridge's own provider code, to a server standing where Ollama would be
{
    let got = null;
    const srv = http.createServer((q, s) => { let b = ""; q.on("data", (c) => b += c); q.on("end", () => { got = JSON.parse(b); s.end(J({ message: { content: "[feeling: docile] As you wish." } })); }); });
    await new Promise((r) => srv.listen(0, "127.0.0.1", r));
    const { chat } = createRequire(import.meta.url)("../../ai-bridge/aiProviders.js");
    const r = await A.askAi("sit", { provider: "ollama", model: "m", emit() {}, fetch: async (u, o) => { const j = JSON.parse(o.body); const out = await chat(j.provider, j.prompt, { ...j, ollamaHost: "http://127.0.0.1:" + srv.address().port }); return { json: async () => out }; } });
    srv.close();
    ok("!! ai-bridge/aiProviders.js carries the prompt to the model as its system message and the tagged reply back", J(r) === J({ ok: true, text: "As you wish.", feeling: "docile" }) && got.model === "m" && got.messages[0].role === "system" && got.messages[0].content === A.SYSTEM && got.messages[1].content === "sit");
}

// 4. what Visi does with it
{
    const visi = createVisi({ figure: "visitor" }), d = DR.createVisiDrive(visi), seq = [], st = () => visi.state.activity + ":" + (visi.state.feeling ? nearestFeeling(visi.state.feeling) + (visi.state.feeling.until === null ? "" : "~") : "-");
    const step = (f) => { f(); seq.push(st()); };
    step(() => d.ai({ activity: "thinking", feeling: null }, 0)); step(() => d.ai({ activity: "idle", feeling: "curious" }, 1000));
    step(() => d.talking(true)); step(() => { d.tick(60000); }); step(() => d.talking(false)); step(() => { d.talking(true); }); step(() => d.talking(false));
    ok("!! Visi thinks; shows the AI's feeling for a while (~); holds it as long as the voice lasts; keeps it, not the usual warm look, when the voice ends; and the next voice is an ordinary one",
        J(seq) === J(["thinking:-", "idle:curious~", "speaking:curious", "speaking:curious", "idle:curious~", "speaking:curious~", "idle:warm~"]), J(seq));
    d.ai({ activity: "idle", feeling: "angry" }, 0); d.tick(DR.AI_LOOK_S * 1000); d.talking(true); d.talking(false);
    ok("a feeling nobody spoke runs out after AI_LOOK_S and does not colour a later voice", st() === "idle:warm~", st());
    visi.feel(null);
}

// 5. the whole way, on server.html: ask the AI in the chat panel, and the avatar in the panel shows it
const SCRIPT = `async () => {
    localStorage.setItem("swek.serverAvatarMode", "visi"); localStorage.setItem("voxelengine.sttProvider", "claude");
    const until = async (f, ms = 25000) => { const t = performance.now(); for (;;) { let v; try { v = f(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await new Promise((r) => setTimeout(r, 50)); } };
    const f = document.createElement("iframe"); f.style.cssText = "width:1200px;height:800px"; f.src = "/server.html"; document.body.appendChild(f);
    await new Promise((r) => f.onload = r);
    const w = f.contentWindow, d = w.document, $ = (id) => d.getElementById(id);
    const face = await until(() => { const v = d.querySelector('iframe[src*="visi-avatar"]'); return v && v.contentDocument.body.dataset.visi === "running" && v.contentDocument.body.dataset; });
    if (!face || !await until(() => $("chatAi").options.length)) return { face: !!face };
    const now = () => face.activity + "/" + face.feeling, urls = [], out = { picker: $("chatAi").value, hidden: $("chatAi").style.display };
    let release, reply; const real = w.fetch.bind(w);
    w.fetch = (u, o) => { if (String(u) === "/ai/chat") { urls.push([String(u), o.body]); return new Promise((r) => { release = () => r(new Response(JSON.stringify(reply))); }); } if (o && o.method === "POST") urls.push([String(u)]); return real(u, o); };
    let u = null; Object.defineProperty(w, "speechSynthesis", { configurable: true, value: { cancel() {}, speak(x) { u = x; }, speaking: false, pending: false } });
    const ask = async (text, r) => { reply = r; release = null; $("chatText").value = text; $("chatSend").click(); await until(() => release && face.activity === "thinking", 4000); const t = now(); release(); await until(() => face.activity === "idle", 4000); await new Promise((q) => setTimeout(q, 150)); return [t, now(), $("chatLog").lastElementChild.textContent]; };
    $("chatTo").value = "ai"; $("chatTo").onchange(); out.shown = $("chatAi").style.display;
    out.muted = await ask("hi", { ok: true, text: "[feeling: delighted] <b>Hello</b>!" }); out.silent = u === null; out.html = $("chatLog").innerHTML.includes("<b>");
    $("tickMute").click(); await new Promise((q) => setTimeout(q, 100)); u = null;
    out.loud = await ask("and?", { ok: true, text: "[feeling: angry] Enough." }); out.said = u && u.text;
    u.onstart(); await new Promise((q) => setTimeout(q, 100)); out.speaking = now(); u.onend(); await new Promise((q) => setTimeout(q, 100)); out.after = now();
    out.failed = await ask("x", { ok: false, error: "no_key_for_claude" });
    out.system = JSON.parse(urls[0][1]).system.includes("[feeling: NAME]"); out.posts = urls.map((x) => x[0]).filter((x) => /chat/.test(x));
    return out;
}`;
const run = await runInEngineOrigin({ engineRoot: ENG, script: SCRIPT, timeoutMs: 90000 });
if (run.skipped) console.log(`  ----  the browser rows were not run: ${run.reason}`);
else {
    const x = run.result || {};
    ok("!! on server.html, asking \"The AI\" makes the face think, then wear the feeling the reply named; the log shows the text without its tag, and as text", run.ok && J(x.muted) === J(["thinking/neutral", "idle/delighted", "AI (claude): <b>Hello</b>!"]) && x.html === false && x.system === true, J({ ok: run.ok, reason: run.reason, muted: x.muted, html: x.html }));
    ok("!! while the page is muted nothing is spoken; unmuted, the reply is spoken, the face speaks with the AI's feeling, and keeps it when the voice stops", x.silent === true && x.said === "Enough." && x.speaking === "speaking/angry" && x.after === "idle/angry", J({ said: x.said, speaking: x.speaking, after: x.after }));
    ok("!! a failure startles the face and the log says what to do", x.failed && x.failed[1] === "idle/startled" && /there is no key for claude/.test(x.failed[2]), J(x.failed));
    ok("!! nothing asked of the AI is posted to a peer: /ai/chat is the only chat route called; the AI picker shows only when the AI is chosen, on the voice chat's own choice", J(x.posts) === J(["/ai/chat", "/ai/chat", "/ai/chat"]) && x.picker === "claude" && x.hidden === "none" && x.shown === "", J([x.posts, x.picker, x.hidden, x.shown]));
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
