// WebGLEngine/tools/ship/aiFeeling-selfcheck.mjs -- 2026-12-23
//
// The gate for the AI picking the avatar's look: ui/aiFeeling.mjs (the prompt, the tag, the signal, the ask), the relay in
// ui/avatarSwitch.js, ui/visiDrive.mjs's share of it, "The AI" in server.html's chat panel, and the four other avatars that
// answer the signal (ui/avatarFeelings.mjs): the Ultron orb, the talking head, the AI presence orb and the SVG robot.
// Run: node tools/ship/aiFeeling-selfcheck.mjs (several seconds; two headless pages). No model is called: section 3 stands a
// small server where Ollama would be, and section 5 answers /ai/chat inside the page. Whether a real model obeys the
// prompt is NOT checked here.
//
// SABOTAGED 2026-12-23, each red by name and restored: F1 a feeling not checked against the list; F2 the system prompt not
// sent; F3 the relay drops swek:ai; F4 the voice's end always looks warm; F5 speakAloud private to its block again (the
// state before this round); F6 swek:talking not sent (likewise); F7 a message for the AI taking the peers' route.
// AND FOR THE OTHER FOUR AVATARS, the same day, each red: G1 a feeling never let go; G3 the head not handed the signal; G4 the
// robot answering its own error (it recurses); G5 the robot not asked to move; G6 the presence orb ignoring the relay; G7 the
// presence drive running over a state somebody else set; G8 random moves painting over the AI's feeling; G9 the Ultron colour stuck.
// AND FOR A SMALL MODEL ON THIS COMPUTER (Dory), 2026-12-24, each red: H1 a feeling as the tag's key not taken; H2 a feeling alone in brackets not taken; H3 the full stop behind a tag left;
// H4 only a tag at the very start taken; H5 a listed word inside a sentence taken; H6 the last feeling winning; H7 the last move winning; H8 no space where a tag stood; H9 Dory not offered;
// H10 its error shown with the code in front; H11 no example in the prompt. H7 and H11 went unnoticed at first, and each has a row now.
// NOT CHECKED: that the colour handed to the orb's renderer is the one the page reports; it was looked at, not gated.
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as A from "../../ui/aiFeeling.mjs";
import * as DR from "../../ui/visiDrive.mjs";
import * as F from "../../ui/avatarFeelings.mjs";
import { createUltronDrive } from "../../ui/openUltronDrive.mjs";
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
// What NVIDIA's Dory 2.0 4B wrote on 2026-12-23, asked through this prompt on this machine: each kind of tag once, the sentences shortened.
const D = [["[neutral] WebGL is a JavaScript API.", "neutral", "WebGL is a JavaScript API."], ["[neutral: neutral] I cannot say for sure.", "neutral", "I cannot say for sure."], ["[calm: calm] I don't have any secrets.", "calm", "I don't have any secrets."], ["[feeling: calm]. Why did the robot cross the road?", "calm", "Why did the robot cross the road?"],
    ["[feeling: curious] What are your goals? [feeling: calm] Do you have a project in mind?", "curious", "What are your goals? Do you have a project in mind?"], ["[curious] What are you working on? [neutral] I need to know your goal. [warm] Let's talk about it.", "curious", "What are you working on? I need to know your goal. Let's talk about it."], ["I can't say. [feeling: unsure]", "unsure", "I can't say."]];
ok("!! *** a small local model's tags are read too: a word for the key, no key, a full stop behind it, one before every sentence, one at the end; the first feeling and the first move count, and none is left to be read aloud ***", D.every(([s, f, t]) => J(R(s)) === J([f, t])) && A.readReply("[feeling: calm]. [move: nod]. Don't panic. [move: wave]").move === "nod", J(D.map(([s]) => R(s)).filter((r, i) => J(r) !== J(D[i].slice(1)))));
const EX = /For example: "([^"]+)"/.exec(A.SYSTEM);
ok("the prompt shows one whole reply, and it is one this reader takes: a small model copies what it is shown", !!EX && J(R(EX[1])) === J(["warm", "Welcome back."]));
ok("...a listed word in brackets inside a sentence is part of the sentence, and what stood between two lines still does", J(R("[feeling: delighted] I can [wave], [bow] and [cheer].")) === J(["delighted", "I can [wave], [bow] and [cheer]."]) && J(R("Press [jump] to jump.")) === J([null, "Press [jump] to jump."]) && J(R("One.\n[feeling: calm] Two.[warm] Three.")) === J(["calm", "One.\nTwo. Three."]));
ok("!! only known words pass the signal, and nothing else rides along", J(A.cleanSignal({ activity: "thinking", feeling: "x", text: "secret" })) === J({ activity: "thinking", feeling: null, move: null }) && A.cleanSignal({ activity: "speaking" }) === null && A.cleanSignal({ feeling: "constructor" }) === null && A.cleanSignal(null) === null);

// 2. the ask
const ask = async (reply, opts = {}) => { const sent = [], ev = [];
    const r = await A.askAi("hello", { provider: "claude", ...opts, emit: (t, d) => ev.push([t, d]), fetch: async (u, o) => { sent.push([u, JSON.parse(o.body)]); if (reply instanceof Error) throw reply; return { json: async () => reply }; } });
    return { r, sent, ev: ev.map(([t, d]) => t + ":" + (d.move || `${d.activity}/${d.feeling}`)) }; };
{
    const g = await ask({ ok: true, text: "[feeling: curious] What is it?" }), k = await ask({ ok: false, error: "no_key_for_claude" }), n = await ask(new Error("down")), e = await ask({ ok: true, text: "[feeling: warm]" });
    ok("!! a question thinks, then shows the feeling the reply named; the text comes back clean; the provider gets the system prompt", J(g.r) === J({ ok: true, text: "What is it?", feeling: "curious", move: null }) && J(g.ev) === J(["swek:ai:thinking/null", "swek:ai:idle/curious"]) &&
        g.sent[0][0] === "/ai/chat" && g.sent[0][1].provider === "claude" && g.sent[0][1].prompt === "hello" && g.sent[0][1].system === A.SYSTEM && !("model" in g.sent[0][1]), J(g.ev));
    const err = J(["swek:ai:thinking/null", "swek:ai:idle/null", "swek:move:error"]);
    ok("!! a failure stops the thinking and is the error move; a missing key says which variable to set, by the name ai-bridge/aiCreds.js reads; a dead bridge and an empty reply are failures too", [k, n, e].every((x) => x.r.ok === false && J(x.ev) === err) && A.explain("dory_unreachable: Dory is not running at X. Start it with Y.", "dory") === "Dory is not running at X. Start it with Y." && A.PROVIDERS.includes("dory") && /ANTHROPIC_API_KEY/.test(k.r.error) && ["gemini", "claude", "openai", "grok"].every((p) => { const v = /[A-Z]+_API_KEY/.exec(A.explain("no_key_for_" + p, p)); return v && fs.readFileSync(path.join(ENG, "ai-bridge/aiCreds.js"), "utf8").includes(`${p}:`) && new RegExp(`${p}:\\s+"${v[0]}"`).test(fs.readFileSync(path.join(ENG, "ai-bridge/aiCreds.js"), "utf8")); }) && /did not answer/.test(n.r.error), k.r.error);
}

// 3. through the bridge's own provider code, to a server standing where Ollama would be
{
    let got = null;
    const srv = http.createServer((q, s) => { let b = ""; q.on("data", (c) => b += c); q.on("end", () => { got = JSON.parse(b); s.end(J({ message: { content: "[feeling: docile] As you wish." } })); }); });
    await new Promise((r) => srv.listen(0, "127.0.0.1", r));
    const { chat } = createRequire(import.meta.url)("../../ai-bridge/aiProviders.js");
    const r = await A.askAi("sit", { provider: "ollama", model: "m", emit() {}, fetch: async (u, o) => { const j = JSON.parse(o.body); const out = await chat(j.provider, j.prompt, { ...j, ollamaHost: "http://127.0.0.1:" + srv.address().port }); return { json: async () => out }; } });
    srv.close();
    ok("!! ai-bridge/aiProviders.js carries the prompt to the model as its system message and the tagged reply back", J(r) === J({ ok: true, text: "As you wish.", feeling: "docile", move: null }) && got.model === "m" && got.messages[0].role === "system" && got.messages[0].content === A.SYSTEM && got.messages[1].content === "sit");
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
    d.ai({ activity: "idle", feeling: "angry" }, 0); d.move("cheer"); const kept = st(); d.move("error");
    ok("the SVG robot's random moves do not paint over the AI's feeling, and an error does", kept === "idle:angry~" && st() === "idle:startled~", J([kept, st()]));
    visi.feel(null);
}

// 4b. what the other four do with it
{
    const rest = A.FEELINGS.filter((f) => f !== "neutral").sort(), keys = (o) => J(Object.keys(o).sort());
    const hues = Object.values(F.ORB_HUES).sort((a, b) => a - b), gap = Math.min(...hues.map((h, i) => (hues[(i + 1) % hues.length] - h + 360) % 360));
    ok("!! the head has a face and the Ultron orb a colour for every feeling but neutral, no two alike; the robot's moves are for known feelings", keys(F.HEAD_FACES) === J(rest) && keys(F.ORB_HUES) === J(rest) && new Set(Object.values(F.HEAD_FACES).map(J)).size === 10 && gap >= 20 && Object.keys(F.ROBOT_MOVES).every((f) => rest.includes(f)), `closest hues ${gap} degrees`);
    const h = F.createFeelingHold(), s = [];
    h.ai({ activity: "idle", feeling: "warm" }, 0); s.push(h.at(7999)); h.talking(true, 7999); s.push(h.at(1e6)); h.talking(false, 1e6); s.push(h.at(1e6 + DR.LOOK_S * 1000 - 1), h.at(1e6 + DR.LOOK_S * 1000));
    h.ai({ activity: "idle", feeling: "warm" }, 2e6); s.push(h.at(2e6 + DR.AI_LOOK_S * 1000)); h.ai({ activity: "idle", feeling: "warm" }, 3e6); h.ai({ activity: "thinking", feeling: null }, 3e6 + 1); s.push(h.at(3e6 + 2));
    ok("!! a feeling is held through the voice and a little after, runs out unspoken, and a new question clears it", J(s) === J(["warm", "warm", "warm", null, null, null]), J(s));
    const tint = F.createOrbTint(), own = "#ff2a1f"; let c = tint(own, null, 0.016); const first = c;
    for (let i = 0; i < 120; i++) c = tint(own, "calm", 0.016); const calm = c; for (let i = 0; i < 200; i++) c = tint(own, null, 0.016);
    ok("!! the orb wears exactly the viewer's accent, turns blue for calm, and comes back to exactly that accent", first === own && c === own && /^#33[a-f0-9]{2}ff$/.test(calm), J([first, calm, c]));
    const u = createUltronDrive(), ph = []; for (const f of [() => u.ai("thinking", 0), () => u.ai("idle", 1), () => u.talking(true, 2), () => u.ai("idle", 3)]) { f(); ph.push(u.inputs(4).orb.phase); }
    ok("the Ultron drive thinks and stops, and an idle AI does not cut off a voice", J(ph) === J(["thinking", "idle", "speaking", "speaking"]), J(ph));
    const m = { state: "idle", setState(x) { this.state = x; } }, p = F.createPresenceDrive(m), q = [], go = (f) => { f(); q.push(m.state); };
    go(() => p.ai({ activity: "thinking" }, 0)); go(() => p.ai({ activity: "idle" }, 10)); go(() => p.tick(10 + F.REPLY_MS)); go(() => p.tick(10 + F.REPLY_MS + F.SUCCESS_MS));
    go(() => p.talking(true, 9000)); go(() => p.error(9001)); go(() => p.tick(9001 + F.ERROR_MS)); go(() => p.talking(false, 20000)); go(() => { m.state = "searching"; p.tick(9e9); });
    ok("!! the presence orb thinks, responds, succeeds and rests; an error during a voice goes back to responding; a state somebody else set is left alone", J(q) === J(["thinking", "responding", "success", "idle", "responding", "error", "responding", "success", "searching"]), J(q));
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
// 6. the four in the panel's own switch: signals on the host window, read back off each mounted avatar
const FOUR = `async () => {
    const { mountAvatarSwitch } = await import("/ui/avatarSwitch.js"), { createSwekRobot } = await import("/ui/swekRobot.js");
    const until = async (f, ms = 20000) => { const t = performance.now(); for (;;) { let v; try { v = f(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await new Promise((r) => setTimeout(r, 30)); } };
    const host = document.createElement("div"); document.body.appendChild(host);
    const sw = mountAvatarSwitch({ host, makeSvg: (o) => createSwekRobot({ ...o, pollBrain: false }), width: 220, height: 220, store: { getItem: () => "svg", setItem() {} } });
    const say = (t, d) => dispatchEvent(new CustomEvent(t, { detail: d })), ai = (activity, feeling = null) => say("swek:ai", { activity, feeling }), out = {}, win = () => host.querySelector("iframe").contentWindow, body = () => win().document.body.dataset;
    const seen = async (f, want) => (await until(() => f() === want, 6000)) ? want : String(f());
    await until(() => host.querySelector(".swekRobot")); const bot = host.querySelector(".swekRobot"), fx = () => [...bot.classList].filter((c) => /^fx-|botErr/.test(c)).join();
    let errors = 0; addEventListener("swek:move", (e) => { if (e.detail.move === "error") errors++; });
    out.svg = []; ai("idle", "delighted"); out.svg.push(fx()); ai("idle", "warm"); out.svg.push(fx()); ai("idle", "angry"); out.svg.push(fx()); say("swek:move", { move: "error", from: "ai" }); out.svg.push(fx(), errors);
    await sw.set("ultron"); await until(() => body().state || body().orb === "unavailable"); const own = body().accent; out.ultron = [body().orb];
    ai("thinking"); out.ultron.push(await seen(() => body().state, "normal")); ai("idle", "calm"); out.ultron.push(await seen(() => body().feeling, "calm"), !!(await until(() => /^#33[a-f0-9]{2}ff$/.test(body().accent), 6000)), own);
    say("swek:talking", { on: true }); out.ultron.push(await seen(() => body().state, "speak")); say("swek:talking", { on: false });
    await sw.set("thead"); await until(() => body().ai === "ready"); const poses = []; { const h = win().sweKHead, c = h.channels, t = h.talk; h.channels = (x, s) => { poses.push(x); return c(x, s); }; h.talk = (s) => { poses.push("talk"); return t(s); }; }
    ai("idle", "delighted"); await until(() => poses.length, 4000); say("swek:talking", { on: true }); await until(() => poses.includes("talk"), 4000); say("swek:talking", { on: false }); out.head = [body().feeling, JSON.stringify(poses[0]), poses.includes("talk")]; out.back = !!(await until(() => poses.at(-1) === null, 6000));
    await sw.set("orb"); await until(() => body().state); out.orb = [];
    ai("thinking"); out.orb.push(await seen(() => body().state, "thinking")); ai("idle", "warm"); out.orb.push(await seen(() => body().state, "responding")); say("swek:move", { move: "error", from: "ai" }); out.orb.push(await seen(() => body().state, "error"));
    out.gone = bot.isConnected;
    return out;
}`;
const four = await runInEngineOrigin({ engineRoot: ENG, script: FOUR, timeoutMs: 100000 });
if (four.skipped) console.log(`  ----  the four avatars were not mounted: ${four.reason}`);
else {
    const x = four.result || {};
    ok("!! the SVG robot cheers for delighted, waves for warm, does nothing new for angry, and turns red once when the AI fails", J(x.svg) === J(["fx-cheer", "fx-wave", "fx-wave", "botErr", 2]), J({ ok: four.ok, reason: four.reason, svg: x.svg }));
    ok("!! the Ultron orb thinks (upstream names that state 'normal'), turns from its red to blue for calm, and speaks", J(x.ultron) === J(["running", "normal", "calm", true, "#ff2a1f", "speak"]), J(x.ultron));
    ok("!! the talking head makes the delighted face, talks with the voice, and goes back to its own face after it", J(x.head) === J(["delighted", J(F.HEAD_FACES.delighted), true]) && x.back === true, J([x.head, x.back]));
    ok("!! the AI presence orb thinks, responds, and shows the error", J(x.orb) === J(["thinking", "responding", "error"]), J(x.orb));
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
