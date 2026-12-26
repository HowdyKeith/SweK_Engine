// WebGLEngine/tools/ship/avatarDuet-selfcheck.mjs -- 2026-12-23
//
// The gate for two avatars talking: ui/duet.mjs (who speaks, what they are told, when it ends), avatar-duet.html (the bodies) and its place in the panel.
// Run: node tools/ship/avatarDuet-selfcheck.mjs (about 15 s; one headless page). No AI is asked and no voice is heard: /ai/chat is stood in for.
// Broken on copies 2026-12-23, each caught: no end to a conversation, a tag left in, the pack's distance ignored, one AI for both, nobody answers, the mouth not
// passed on, a stop not heard while one thinks, a stale answer said, nobody waiting for the person, the named one not next.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as D from "../../ui/duet.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify; let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
{
    const l = D.readLine("[feeling: warm] [move: bow] Shall we? [together: High Five]");
    ok("!! a line gives its words, feeling, move and what the two do together, with every tag off; an unknown one is none", J([l.text, l.feeling, l.move, l.together]) === J(["Shall we?", "warm", "bow", "highfive"]) && D.readLine("Hi. [together: explode]").together === null && D.readLine("Hi. [together: explode]").text === "Hi." && D.readLine("[together: constructor] x").together === null, J(l));
    const cat = JSON.parse(fs.readFileSync(path.join(ENG, "vendor/emotes/pack/catalog.json"))), pairs = cat.emotes.filter((e) => e.type === "pair").map((e) => e.id).sort();
    ok("!! the things they do together are exactly the pack's six pairs, and the prompt offers each", J(Object.values(D.TOGETHER).sort()) === J(pairs) && Object.keys(D.TOGETHER).every((k) => D.systemFor(D.CAST[0], D.CAST[1]).includes(k)), J(pairs));
    const log = [], mk = (reply) => D.createDuet({ ask: async (who, s, p) => { log.push(["ask", who, s, p]); return reply(who, log); }, say: async (who, x) => { log.push(["say", who, x.text]); }, act: async (n, who) => { log.push(["act", n, who]); } });
    const r = await mk((who) => ({ ok: true, text: who ? "[together: duel] No." : "Yes." })).run("tea", 4), kinds = log.map((x) => x[0] + x[1]).join();
    ok("!! they take turns, each hearing all that was said, and a thing together is done after its line", kinds === "ask0,say0,ask1,say1,actQuickDraw,ask0,say0,ask1,say1,actQuickDraw" && log[5][3].includes("Ada: Yes.\nBo: No.") && log[2][2].startsWith("You are Bo.") && r.error === null && r.lines.length === 4, kinds);
    log.length = 0; const many = await mk(() => ({ ok: true, text: "And?" })).run("tea", 999); ok("!! a conversation has an end whatever is asked for", many.lines.length === D.MAX_TURNS, String(many.lines.length));
    log.length = 0; const bad = await mk((w) => (w ? { ok: false, error: "no key" } : { ok: true, text: "Hi." })).run("tea", 6); ok("!! a failed reply ends it with the reason, and nobody speaks for it", bad.error === "no key" && bad.lines.length === 1);
    // a person joins in
    { const C = D.CAST, say = ["Hey Bo, what now?", "Ada and Bo!", "Boat trip?", "ADA: hi"].map((t) => D.spokenTo(t, C)), c = D.castOf([{ name: "  Zoe ", about: "" }, { name: "zoe" }]); ok("!! who a line is said to is the one it names, as a word of its own; a description left empty is the usual one, and two of one name are told apart", J(say) === J([1, null, null, 0]) && c[0].name === "Zoe" && c[0].about === C[0].about && c[1].name === "zoe 2", J([say, c.map((x) => x.name)])); }
    log.length = 0; let e; e = D.createDuet({ ask: async (who, s, p) => { log.push([who, p]); return { ok: true, text: "Line." }; }, say: async () => { if (log.length === 1) e.join("Ada, why?"); }, act: async () => {} }); const j1 = await e.run("tea", 2), seq = j1.lines.map((l) => l.name).join();
    ok("!! a person who speaks is answered next, by the one they named, and both get to answer", seq === "Ada,Guest,Ada,Bo" && log[1][1].includes("Guest: Ada, why?"), seq);
    const j2 = e.join("More?"), r2 = await e.run("tea", 2, { more: true }); ok("!! when they had finished, the same conversation is taken up again", j2 === false && r2.lines.length === 7 && r2.lines[4].text === "More?" && log.at(-1)[1].includes("Guest: Ada, why?"), r2.lines.map((l) => l.name).join());
    log.length = 0; let k, first = true; k = D.createDuet({ ask: async (who, s, p) => { log.push(p); if (first) { first = false; k.join("Wait!"); } return { ok: true, text: "L" + log.length }; }, say: async () => {}, act: async () => {} }); const j3 = await k.run("tea", 2); ok("!! a reply that was thought out before the person spoke is thrown away, not said", j3.lines.map((l) => l.text).join() === "Wait!,L2,L3", j3.lines.map((l) => l.text).join());
    { let n = 0; const h = D.createDuet({ ask: async () => ({ ok: true, text: "Line." }), say: async () => { n++; }, act: async () => {} }); h.hold(); const p = h.run("tea", 2); await new Promise((r) => setTimeout(r, 30)); const quiet = n; h.release(); await p; const s = D.createDuet({ ask: async () => ({ ok: true, text: "x" }), say: async () => { n++; }, act: async () => {} }); s.hold(); const q = s.run("tea", 2); s.stop(); const done = await q; ok("!! while the person is speaking nobody else does, and stopping then does stop", quiet === 0 && n === 2 && done.lines.length === 0, J([quiet, n])); }
    log.length = 0; let d; d = mk(() => { d.stop(); return { ok: true, text: "Late." }; }); const st = await d.run("tea", 6); ok("!! stopping while one thinks: the reply is not said and no other is asked for", st.lines.length === 0 && log.length === 1);
}
const FIVE = JSON.parse(fs.readFileSync(path.join(ENG, "vendor/emotes/pack/catalog.json"))).emotes.find((e) => e.id === "HighFlyers").spacing;
const script = `async () => { const out = {}, wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 20000) => { const t = performance.now(); for (;;) { let v; try { v = f(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await wait(15); } };
    const open = async (u) => { const f = document.createElement("iframe"); f.style.cssText = "width:640px;height:420px"; f.src = u; document.body.appendChild(f); await new Promise((r) => f.onload = r); await until(() => f.contentDocument.body.dataset.duet); return f; };
    const f = await open("/avatar-duet.html?quick=1"), w = f.contentWindow, d = w.document, $ = (id) => d.getElementById(id), data = d.body.dataset; out.ready = data.duet;
    const T = await w.eval('import("three")'), at = (i, n) => { const v = new T.Vector3(); w.duet.both[i].root.updateMatrixWorld(true); return w.duet.both[i].root.getObjectByName(n).getWorldPosition(v); }, hands = () => Math.min(...["hand_l", "hand_r"].flatMap((a) => ["hand_l", "hand_r"].map((b) => at(0, a).distanceTo(at(1, b)))));
    out.apart = [at(0, "head").z > 0.4, at(1, "head").z < -0.4, hands()]; let least = 9; const done = w.duet.together("HighFlyers"); let over = false; done.then(() => { over = true; }); while (!over) { const h = hands(); if (h < least) { least = h; out.gap = w.duet.both[0].root.position.z - w.duet.both[1].root.position.z; } await wait(12); } out.touch = least;
    $("voice").checked = false; const lines = []; new w.MutationObserver(() => lines.push(data.line)).observe(d.body, { attributes: true, attributeFilter: ["data-line"] });
    const asked = [], real = w.fetch.bind(w); w.fetch = (u, o) => { if (String(u) !== "/ai/chat") return real(u, o); const b = JSON.parse(o.body); asked.push(b.provider); return Promise.resolve(new Response(JSON.stringify(asked.length > 2 ? { ok: false, error: "gemini_key_missing" } : { ok: true, text: "[feeling: delighted] [move: wave] <b>Hi</b>" }))); };
    $("ai1").selectedIndex = 1; let bubble = ""; new w.MutationObserver(() => { if (/Hi/.test($("b0").textContent)) bubble = $("b0").innerHTML; }).observe($("b0"), { childList: true }); $("go").click(); out.locked = $("go").disabled && !$("stop").disabled; await until(() => data.busy === "" && asked.length > 2);
    out.asked = [...asked]; out.want = [$("ai0").value, $("ai1").value, $("ai0").value]; out.lines = [...lines]; out.bubble = bubble; out.why = $("say").textContent; out.free = !$("go").disabled;
    // joining in on the page, typed and then aloud
    asked.length = 0; w.fetch = (u, o) => { if (String(u) === "/stt/detect" || String(u) === "/whisper/status") return Promise.resolve(new Response('{"reachable":false}')); if (String(u) !== "/ai/chat") return real(u, o); const b = JSON.parse(o.body); asked.push(b); return Promise.resolve(new Response(JSON.stringify({ ok: true, text: "Sure." }))); };
    $("name1").value = "Max"; $("name1").dispatchEvent(new w.Event("change")); $("mine").value = "Max, are you there?"; $("tell").click(); await until(() => asked.length > 1 && data.busy === ""); out.joined = [asked.map((a) => a.system.slice(8, 11)).join(), /Guest: Max, are you there/.test(asked[0].prompt), $("n1").textContent, $("mine").value, JSON.parse(localStorage.getItem("swek.duet.cast"))[1].name]; localStorage.removeItem("swek.duet.cast");
    let rec = null; w.SpeechRecognition = w.webkitSpeechRecognition = class { start() { rec = this; } stop() {} abort() {} }; $("mic").click(); await until(() => rec); out.held = $("mic").getAttribute("aria-pressed"); rec.onresult({ results: [[{ transcript: "Ada, sing" }]] }); rec.onend(); await until(() => asked.length > 3 && data.busy === ""); out.aloud = [/Guest: Ada, sing/.test(asked[2].prompt), asked[2].system.slice(8, 11), $("mic").getAttribute("aria-pressed")];
    // in the panel
    f.remove(); const g = await open("/avatar-duet.html?embed=1"), v = g.contentWindow, gd = g.contentDocument, send = (m) => v.postMessage(m, location.origin); out.bar = v.getComputedStyle(gd.getElementById("bar")).display; await until(() => gd.body.dataset.ai === "ready");
    send({ type: "swek:ai", activity: "idle", feeling: "angry", move: null }); out.angry = !!(await until(() => v.duet.both[0].doing, 4000)) && v.duet.both[0].doing; out.other = !!(await until(() => v.duet.both[1].doing === "NotMe", 5000));
    send({ type: "swek:talking", on: true }); send({ type: "swek:mouth", level: 1 }); out.mouth = !!(await until(() => v.duet.both[0].mouth > 0.9, 3000)); send({ type: "swek:talking", on: false }); out.shut = !!(await until(() => v.duet.both[0].mouth === 0, 3000));
    send({ type: "swek:ai", activity: "idle", feeling: "delighted", move: null }); out.five = !!(await until(() => gd.body.dataset.together === "HighFlyers", 6000)); return out; }`;
const r = await runInEngineOrigin({ engineRoot: ENG, script, timeoutMs: 100000 });
if (r.skipped) console.log(`  ----  the browser rows were not run: ${r.reason}`);
else {
    const x = r.result || {};
    ok("!! both figures stand facing each other, Ada at +Z and Bo at -Z", x.ready === "ready" && x.apart && x.apart[0] && x.apart[1], J(x.apart) + (r.ok ? "" : r.reason));
    ok("!! in the high five their hands meet, which needs the pack's own distance and facing", x.touch < 0.2 && x.apart[2] > 0.5 && Math.abs(x.gap - FIVE) < 0.02, J([x.touch, x.gap, FIVE]));
    ok("!! each is asked for with the AI picked for it, and its feeling and move reach the page", J(x.asked) === J(x.want) && x.want[0] !== x.want[1] && J(x.lines) === J(["0:delighted:wave:", "1:delighted:wave:"]), J([x.asked, x.lines]));
    ok("!! what an AI says is shown as text, never as markup", /&lt;b&gt;Hi/.test(x.bubble), x.bubble);
    ok("a reply that fails ends it and says why; the buttons lock while it runs and come back", /They stopped: /.test(x.why) && x.locked === true && x.free === true, x.why);
    ok("!! what a person types goes to the one they name, under the name given on the page, and is remembered", J(x.joined) === J(["Max,Ada", true, "Max", "", "Max"]), J(x.joined));
    ok("!! and what they say out loud does the same", x.held === "true" && J(x.aloud) === J([true, "Ada", "false"]), J([x.held, x.aloud]));
    ok("!! in the panel the controls are gone, the left one acts on the AI's feeling and the other answers it", x.bar === "none" && !!x.angry && x.other === true, J([x.bar, x.angry, x.other]));
    ok("!! the voice moves the left one, and stops with it; good news is a high five", x.mouth === true && x.shut === true && x.five === true, J([x.mouth, x.shut, x.five]));
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
