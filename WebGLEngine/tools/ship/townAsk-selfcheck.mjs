// WebGLEngine/tools/ship/townAsk-selfcheck.mjs -- 2026-12-30 -- the gate for what Ada and Bo do with your lamps and what they remember: world/townAsk.mjs, ui/townMinds.mjs, and both in avatar-town.html.
// Run: node tools/ship/townAsk-selfcheck.mjs (one headless page). The AI is stood in for and the lamps are the pretend ones. NOT TRIED: a real lamp, and how well a real AI marks what to remember.
"use strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { plan, outcome } from "../../world/townAsk.mjs";
import { pretendHome } from "../../world/townHome.mjs";
import { createMind, TOWN_KEYS } from "../../ui/avatarMind.mjs";
import { createTownMinds } from "../../ui/townMinds.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify; let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }

console.log("1. what is said, made into wishes");
{
    const L = (await pretendHome().list()).lamps, m = (id, name, more = {}) => ({ ...L[0], id, name, ...more }); L.push(m("a", "Living Room Ceiling"), m("b", "Living Room Corner"), m("c", "Kitchen Light"), { ...L[3], id: "d", name: "Living Room TV" });
    const w = (t, l = L) => { const p = plan(t, l); return !p ? "talk" : p.wishes ? p.wishes.map((x) => `${x.name} ${x.what} ${x.value}`).join("; ") + (p.ask ? " ?" : "") : "says"; };
    const WANT = { "Ada, dim the living room": "Living Room Ceiling level 35; Living Room Corner level 35", "dim the living room to 20%": "Living Room Ceiling level 20; Living Room Corner level 20", "Bo, please switch the hall light on": "Hall light power true", "make the desk lamp cooler": "Desk lamp kelvin 3800", "make the colour lamp blue": "Colour lamp color 0,0,255", "set the desk lamp to half": "Desk lamp level 50", "close the blind": "Window blind open false", "start film night": "Film night run null", "turn off the living room TV": "Living Room TV power false", "set the heating to 20 degrees": "Heating warmth 20" };
    for (const [t, x] of Object.entries(WANT)) ok(`!! "${t}"`, w(t) === x, w(t));
    const talk = ["How are you?", "What is on in town?", "Don't turn off the lights", "Do not turn the hall light off", "Turn on the hall light, but do not dim it", "Turn off the hall light, don't you think?", "I turned the hall light off yesterday", "Turn on the music", "Come on", "Turn it off", "If it rains, turn on the hall light", "I left the kitchen light on"]; ok("!! talk stays talk, a no is no wish, and neither is a story or an if", talk.every((t) => w(t) === "talk"), J(talk.filter((t) => w(t) !== "talk")));
    ok("!! what is under a red cover wants a yes, and says so in its wish", w("turn off the freezer") === "Freezer plug power false ?" && plan("turn off the freezer", L).wishes[0].sure === true, w("turn off the freezer"));
    const all = plan("turn everything off", L); ok("!! \"everything\" never takes in what is under a cover, the heating or a scene", all.wishes.length > 5 && ["Radio plug", "Fan", "Hall light"].every((n) => all.wishes.some((x) => x.name === n)) && !all.wishes.some((x) => /Freezer|Heating|Film/.test(x.name)), J(all.wishes.map((x) => x.name)));
    ok("!! a warmth that may have been heard wrong is asked about", w("set the heating to 28 degrees") === "Heating warmth 28 ?" && w("set the heating to 90 degrees") === "says", J([w("set the heating to 28 degrees"), w("set the heating to 90 degrees")]));
    ok("to dim a room does not light what is dark in it", w("dim the living room", L.map((l) => (l.id === "b" ? { ...l, on: false, level: 0 } : l))) === "Living Room Ceiling level 35"); ok("one of many is asked for by name, and what is not there is said", /Which one/.test(plan("dim the light", L).say) && /bathroom/.test(plan("turn on the bathroom light", L).say));
    ok("a wish holds only what that lamp can do", L.every((l) => ["on", "off"].every((v) => { const p = plan(`turn ${v} the ${l.name}`, L); return !p || !p.wishes || p.wishes.every((x) => L.find((q) => q.id === x.id).can.includes(x.what)); })) && w("dim the hall light") === "says");
    const p = plan("switch the hall light on", L), at = (more) => outcome(p, L.map((l) => (l.name === "Hall light" ? { ...l, ...more } : l)), false); ok("!! \"Done\" is said when the lamp says so, and not before", at({ waiting: true }) === null && at({ on: false }) === null && at({ on: true }).ok && !at({ note: "did not answer" }).ok && !outcome(p, L, true).ok, J([at({ on: true }), outcome(p, L, true)]));
}

console.log("2. what each remembers");
{
    const kept = new Map(), store = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)), removeItem: (k) => kept.delete(k) }, fresh = () => { const mind = createMind({ store }); return [createTownMinds({ store, mind, names: ["Ada", "Bo"] }), mind]; }, [a, mind] = fresh(); mind.set({ you: "Sam", name: "Orla", about: "You are a pirate." });
    a.said(0, "I have a dog", "Lovely!", ["has a dog"]); const [b, m2] = fresh(); ok("!! on the next visit Ada knows, and Bo does not", b.knows(0) && !b.knows(1) && /has a dog/.test(b.system(0)) && !/dog/.test(b.system(1)) && b.lines(0)[0].you === "I have a dog", J([b.of(0).facts, b.of(1).facts]));
    ok("your name comes along, and the avatar's own character does not", b.you() === "Sam" && !/pirate|Orla/.test(b.system(0))); b.drop(0, "has a dog"); ok("!! what you take out is out", !/dog/.test(b.system(0).replace(/I have a dog/g, "")) && !b.of(0).facts.length);
    b.said(1, "x", "y", ["likes tea"]); b.keep(false); const n = kept.get(TOWN_KEYS[0]); b.said(0, "secret", "ok", ["a secret"]); ok("!! with remembering off nothing is written or used, and this visit's talk still holds", kept.get(TOWN_KEYS[0]) === n && !b.knows(1) && !/tea/.test(b.system(1)) && b.lines(0).at(-1).you === "secret");
    b.keep(true); b.forget(0); ok("one forgets, the other does not", !b.knows(0) && b.knows(1)); m2.forget(); ok("!! \"Forget me\" in the SweK chat empties these two as well", !fresh()[0].knows(1) && !kept.has(TOWN_KEYS[1]));
}

console.log("3. in the town");
const script = `async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 40000) => { const t = performance.now(); for (;;) { let v; try { v = f(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await wait(40); } }, out = {}; localStorage.setItem("swek.avatarMind", JSON.stringify({ you: "Sam" }));
    const visit = async (work) => { const f = document.createElement("iframe"); f.style.cssText = "width:1000px;height:640px"; f.src = "/avatar-town.html"; document.body.appendChild(f); await new Promise((r) => f.onload = r); const w = f.contentWindow, d = w.document, $ = (id) => d.getElementById(id), D = d.body.dataset; await until(() => D.town); const T = w.town; T.frame.off = true; if ($("voice").checked) $("voice").click();
        const sent = [], real = w.fetch.bind(w); w.fetch = (x, o) => { if (String(x) === "/ai/chat") { sent.push(JSON.parse(o.body)); return Promise.resolve(new w.Response(JSON.stringify({ ok: true, text: "[feeling: warm] What a good dog! [remember: has a dog called Rex]" }))); } if (String(x) === "/town/home") return Promise.resolve(new w.Response(JSON.stringify({ ok: true, yours: true, shared: false, lamps: [], more: 0, left: 0, from: [] }))); return real(x, o); };
        const tell = async (t) => { $("words").value = t; $("talk").querySelector("form").requestSubmit(); await wait(60); await until(() => !$("send").disabled, 20000); }, meet = () => { T.me().x = 5.2; T.me().z = 8.6; T.tick(0.03); d.body.dispatchEvent(new w.KeyboardEvent("keydown", { code: "Enter", key: "Enter", bubbles: true, cancelable: true })); }; await until(() => T.house || D.home, 8000); meet(); const r = await work({ w, d, $, D, T, sent, tell, A: T.folk[0] }); f.remove(); return r; };
    out.one = await visit(async ({ $, D, T, sent, tell, A }) => { const o = { hello: A.bubble.textContent }; await tell("I have a dog called Rex"); o.asked = sent.length; o.panel = $("known").textContent; await tell("Ada, turn on the hall light"); await wait(250); T.tick(0.03); o.lamp = [D.said, sent.length, D.homeLit]; await tell("Turn off the freezer"); o.ask = D.said; await tell("no"); o.no = D.said; await tell("Turn off the freezer"); await tell("yes"); o.yes = [D.said, sent.length]; return o; });
    out.two = await visit(async ({ $, sent, tell, A }) => { const o = { hello: A.bubble.textContent }; await tell("What do you know of me?"); o.knows = [/called Rex/.test(sent[0].system), /I have a dog/.test(sent[0].prompt), !/Hall light/i.test(JSON.stringify(sent[0]))]; $("known").querySelector("summary").click(); [...$("known").querySelectorAll("button")].find((b) => /Forget: /.test(b.getAttribute("aria-label"))).click(); o.dropped = JSON.parse(localStorage.getItem("swek.town.mind.0")).facts; return o; }); return out; }`;
const b = await runInEngineOrigin({ engineRoot: ENG, script, timeoutMs: 150000 });
if (b.skipped) console.log(`  ----  the browser rows were not run: ${b.reason}`);
else {
    const x = b.result || {}, o = x.one || {}, t = x.two || {}; ok("the first time, Ada greets you by your name", /Hello, Sam!/.test(o.hello || ""), J(o.hello) + (b.ok ? "" : b.reason));
    ok("!! what she was told is shown under the talk", o.asked === 1 && /has a dog called Rex/.test(o.panel || ""), J([o.asked, o.panel])); ok("!! a lamp is switched without asking any AI, and she says that these only pretend", o.lamp && /^Done\..*only pretend/.test(o.lamp[0]) && o.lamp[1] === 1 && /Hall light/.test(o.lamp[2]), J(o.lamp));
    ok("!! the freezer waits for your yes; a no leaves it", /are you sure/.test(o.ask || "") && /leave it/.test(o.no || "") && o.yes && /^Done/.test(o.yes[0]) && o.yes[1] === 1, J([o.ask, o.no, o.yes]));
    ok("!! on your next visit she knows you, and the lamps' names went to no AI", /Hello again, Sam!/.test(t.hello || "") && J(t.knows) === J([true, true, true]), J([t.hello, t.knows])); ok("the cross takes a memory out", J(t.dropped) === "[]", J(t.dropped));
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
