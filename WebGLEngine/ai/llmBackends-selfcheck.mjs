// WebGLEngine/ai/llmBackends-selfcheck.mjs -- the gate of ai/llmBackends.js and of ai/OllamaClient.js's named-backend switch (2026-11-29, the openset-llm option).
//
// Pure rows on the module; then the client in node with localStorage and fetch stubbed (no server is reached): switching to openset-llm sets the OpenAI dialect,
// http://127.0.0.1:8080 and the model name every request sends, persists, survives a new client, and leaving it puts the default address back; and the three places
// a user picks a backend (the LLM panel, the settings hub, main.js's llm.*) offer it. NOT CHECKED HERE: a real openset-llm server (none in the cloud session), and
// whether it allows a browser on another origin to call it (CORS) -- that is the user's to see on their machine.
// 2026-12-16, rows 10-15: Magnitude (magnitudedev/magnitude), an address and no fixed model, known by its address; its CLI's auto-install entry. NOT CHECKED HERE:
// a real Magnitude server, its installer run (the cloud session did not run it), and whether it allows a browser page on another origin (CORS; its docs say nothing).
// 2026-12-23, rows 16-25: Dory (NVIDIA Nemotron-Labs Dory 2.0 4B), one model that thinks before it answers unless told not to; its start script; the re-probe that overwrote the
// user's stored Ollama model when a one-model server came up late; and the 3D prompt written for the model saved for Ollama (openset-llm had both too). NOT CHECKED HERE: a real server -- see the llm-backend-dory entry in tools/ship/nextRounds.mjs.
// SABOTAGED 2026-12-23, each alone in a separate copy, EVERY ONE RED BY NAME: D1 Dory on :8080 4 (16, 18, 21, 22) | D2 no fixed model 5 (16, 18, 20, 22, 23) | D3 not marked as thinking 3
//   (16, 17, 18) | D4 thinking on by default 1 (17) | D5 the caller's stops sent while thinking 2 (17, 18) | D6 a code fence sent as a stop 1 (17) | D7 the extras sent to every backend 2
//   (17, 19) | D8 the client never adds them 1 (18) | D9 setThink not stored 1 (18) | D10 not read back 1 (18) | D11 the re-probe overwrites the stored model again 1 (20) | D12 it never
//   picks an installed one 1 (20) | D13 the hub leaves Dory out 1 (9) | D14 the hub's fallback without its address 1 (21) | D15 the hub's toggle ignoring the client 1 (21) | D16 the hub
//   reading Dory back as LlamaStash 2 (14, 21) | D17 the panel saying 'ollama serve' for every backend 1 (21) | D18 llm.useDory picking openset-llm 1 (21) | the start script: D19 another
//   port, D20 another model name, D21 open to the network, D22 a moving branch, D23 the .bat dropping the options, D24 Windows line ends, D26 and D27 the .bat's two answers read with 'if errorlevel 1', 1 each (22) |
//   D25 the 3D prompt as it was, picked by the model saved for Ollama 1 (23) | D28 the thinking not capped 2 (17, 18) | D29 no room for the thinking in the length 2 (17, 18) |
//   the bridge: D30 no Dory in it, D31 thinking left on, D32 another address, D33 the request's model sent, D34 no length limit, D35 a server still loading reported as an http code, 1 each (24) |
//   D36 the voice chat's list without it, D37 its note calling it a cloud provider, 1 each (25).
// SABOTAGED 2026-12-16, each restored byte-identical, EVERY ONE RED BY NAME: M1 Magnitude on :10101 3 | M2 a fixed model 'magnitude' 3 | M3 not known by its address 2 | M4 getBackend
//   without the address 1 | M5 the hub leaves it out 1 | M6 llm.useMagnitude picking LlamaStash 1 | M7 autoRun on 1 | M8 a 150 MB estimate (over the cap) 1 | M9 detected under cli/ 1 |
//   M10 the script fetched, not run 1 | M11 known by address on the Ollama dialect 1 | M12 a trailing slash defeating it 1 | M13 the hub's fallback without its address 1.
// SABOTAGED 2026-11-29, each alone on a backup copy and restored, EVERY ONE RED BY NAME on the first pass: L1 openset-llm on :8081 6 | L2 openset-llm without its model 7 | L3 the caller's
//   model before the backend's 2 (3, 5) | L4 leaving openset-llm keeps :8080 2 (2, 7) | L5 the choice not stored 3 | L6 a reload forgets it 1 (6) | L7 setDialect keeps the fixed model 1 (8) |
//   L8 the request ignores the backend's model 1 (5) | L9 the panel leaves openset-llm out 1 (9) | L10 the settings hub leaves it out 1 (9) | L11 no llm.useOpensetLlm 1 (9).
"use strict";

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..");
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const calls = [];
globalThis.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), body: init.body ? JSON.parse(init.body) : null });
    if (String(url).endsWith("/v1/models")) return new Response(JSON.stringify({ data: [{ id: "openset-llm" }] }), { status: 200, headers: { "Content-Type": "application/json" } });
    if (String(url).endsWith("/v1/chat/completions")) {
        const sse = `data: ${JSON.stringify({ choices: [{ delta: { content: "The fleet " } }] })}\n\ndata: ${JSON.stringify({ choices: [{ delta: { content: "turns." } }] })}\n\ndata: [DONE]\n\n`;
        return new Response(sse, { status: 200, headers: { "Content-Type": "text/event-stream" } });
    }
    return new Response("not found", { status: 404 });
};

const B = await import("./llmBackends.js");
const { OllamaClient } = await import("./OllamaClient.js");
const rows = [];
const row = async (name, fn) => { let ok = false, detail = ""; try { const r = await fn(); ok = r === true || (r && r.ok === true); detail = r && r.detail ? r.detail : ""; } catch (e) { detail = "threw: " + e.message; } rows.push({ name, ok, detail }); };
const J = JSON.stringify;

await row("1 THE BACKENDS: Ollama and LlamaStash keep the user's address; openset-llm is OpenAI-compatible at http://127.0.0.1:8080 with the model 'openset-llm'", () =>
    J(B.LLM_BACKENDS.map((b) => b.id)) === J(["ollama", "llamastash", "openset-llm", "dory", "magnitude"]) && Object.isFrozen(B.LLM_BACKENDS) && B.LLM_BACKENDS.every((b) => Object.isFrozen(b) && b.label && b.hint)
    && B.backendById("ollama").dialect === "ollama" && B.backendById("ollama").url === null && B.backendById("llamastash").dialect === "openai" && B.backendById("llamastash").url === null
    && B.backendById("openset-llm").dialect === "openai" && B.backendById("openset-llm").url === "http://127.0.0.1:8080" && B.backendById("openset-llm").model === "openset-llm"
    && B.DEFAULT_LLM_URL === "http://localhost:11434" && B.backendById("nope") === null);
await row("2 planBackend: openset-llm brings its address and model; Ollama and LlamaStash keep a user's own address but give the default back from openset-llm's; an unknown id refused", () => {
    const a = B.planBackend("openset-llm", { baseUrl: "http://localhost:11434" }), b = B.planBackend("ollama", { baseUrl: "http://127.0.0.1:8080/" }), c = B.planBackend("llamastash", { baseUrl: "http://10.0.0.5:11434" });
    const d = B.planBackend("llamastash", { baseUrl: "http://127.0.0.1:8080" }), e = B.planBackend("ollama", {});
    let bad = null; try { B.planBackend("gpt", {}); } catch (x) { bad = x.message; }
    return { ok: J(a) === J({ dialect: "openai", baseUrl: "http://127.0.0.1:8080", backendModel: "openset-llm" }) && J(b) === J({ dialect: "ollama", baseUrl: "http://localhost:11434", backendModel: null })
        && J(c) === J({ dialect: "openai", baseUrl: "http://10.0.0.5:11434", backendModel: null }) && d.baseUrl === "http://localhost:11434" && e.baseUrl === "http://localhost:11434" && /no backend "gpt"/.test(bad || ""), detail: J([a, b, c]) };
});
await row("3 currentBackendId and requestModel: the fixed model names the backend and wins every request; otherwise the dialect names it and the caller's model, then the client's, is sent", () =>
    B.currentBackendId({ dialect: "openai", backendModel: "openset-llm" }) === "openset-llm" && B.currentBackendId({ dialect: "openai", backendModel: null }) === "llamastash" && B.currentBackendId({ dialect: "ollama" }) === "ollama"
    && B.requestModel("openset-llm", "deepseek-coder", "llama3.2") === "openset-llm" && B.requestModel(null, "deepseek-coder", "llama3.2") === "deepseek-coder" && B.requestModel(null, undefined, "llama3.2") === "llama3.2");

store.clear(); store.set("voxelengine.ollamaModel", "llama3.2");
const c1 = new OllamaClient();
await row("4 !! THE CLIENT SWITCHES TO openset-llm: OpenAI dialect, http://127.0.0.1:8080, getBackend says so, and the choice is stored -- the user's own narrative model is left as it was", () => {
    const before = { d: c1.getDialect(), u: c1.baseUrl, b: c1.getBackend() }, r = c1.useBackend("openset-llm");
    return { ok: before.b === "ollama" && r === "openset-llm" && c1.getDialect() === "openai" && c1.baseUrl === "http://127.0.0.1:8080" && c1.getBackend() === "openset-llm" && c1.model === "llama3.2"
        && store.get("voxelengine.llmBackend") === "openset-llm" && store.get("voxelengine.llmDialect") === "openai" && store.get("voxelengine.ollamaUrl") === "http://127.0.0.1:8080" && store.get("voxelengine.ollamaModel") === "llama3.2",
        detail: J({ before, after: { d: c1.getDialect(), u: c1.baseUrl, b: c1.getBackend() } }) };
});
await row("5 !! A REQUEST GOES TO openset-llm's /v1/chat/completions WITH ITS MODEL NAME, even when the caller names another model, and the streamed reply comes back as the text", async () => {
    calls.length = 0;
    const text = await c1.generate("Narrate the fleet.", { model: "deepseek-coder" });
    const chat = calls.find((x) => x.url.endsWith("/v1/chat/completions"));
    return { ok: !!chat && chat.url === "http://127.0.0.1:8080/v1/chat/completions" && chat.body.model === "openset-llm" && typeof text === "string" && /The fleet\s*turns\./.test(text), detail: J({ urls: calls.map((x) => x.url), model: chat && chat.body.model, text }) };
});
await row("6 the choice SURVIVES A RELOAD: a new client reads openset-llm back (dialect, address and model name)", () => {
    const c2 = new OllamaClient();
    return { ok: c2.getBackend() === "openset-llm" && c2.baseUrl === "http://127.0.0.1:8080" && c2.getDialect() === "openai" && c2.backendModel === "openset-llm", detail: J({ b: c2.getBackend(), u: c2.baseUrl }) };
});
await row("7 !! LEAVING openset-llm: Ollama brings the default address back and drops the fixed model (requests send the user's model again); an unknown backend changes nothing", async () => {
    const bad = c1.useBackend("gpt-9"), keep = { d: c1.getDialect(), u: c1.baseUrl };
    c1.useBackend("ollama");
    const okOllama = c1.getDialect() === "ollama" && c1.baseUrl === "http://localhost:11434" && c1.getBackend() === "ollama" && c1.backendModel === null && store.get("voxelengine.llmBackend") === "ollama";
    c1.useBackend("llamastash"); calls.length = 0; await c1.generate("again");
    const chat = calls.find((x) => x.url.endsWith("/v1/chat/completions"));
    return { ok: bad === false && keep.u === "http://127.0.0.1:8080" && keep.d === "openai" && okOllama && c1.getBackend() === "llamastash" && c1.baseUrl === "http://localhost:11434" && !!chat && chat.body.model === "llama3.2",
        detail: J({ bad, u: c1.baseUrl, model: chat && chat.body.model }) };
});
await row("8 a direct setDialect('ollama') while on openset-llm leaves the backend too (no request carries 'openset-llm' to Ollama), and a reload does not bring it back", () => {
    store.clear(); const c3 = new OllamaClient(); c3.useBackend("openset-llm"); c3.setDialect("ollama");
    const c4 = new OllamaClient();
    return { ok: c3.backendModel === null && c3.getBackend() === "ollama" && !store.has("voxelengine.llmBackend") && c4.backendModel === null && c4.getBackend() === "ollama", detail: J({ b3: c3.getBackend(), b4: c4.getBackend() }) };
});
await row("9 THE USER CAN PICK IT in all three places: the LLM panel builds a button per backend (openset-llm among them) and switches through useBackend; the settings hub offers it and sets it through useBackend; main.js has llm.useOpensetLlm()", () => {
    const panel = fs.readFileSync(path.join(ENG, "ui", "ollamaPanel.js"), "utf8"), hub = fs.readFileSync(path.join(ENG, "ui", "settingsHub.js"), "utf8"), main = fs.readFileSync(path.join(ENG, "main.js"), "utf8");
    return /import \{ LLM_BACKENDS \} from "\.\.\/ai\/llmBackends\.js"/.test(panel) && /for \(const b of LLM_BACKENDS\) \{ const btn = mkDialectBtn\(b\.id, b\.label\)/.test(panel) && /this\.ollama\.useBackend\(key\)/.test(panel)
        && /options: \["ollama", "llamastash", "openset-llm", "dory", "magnitude"\]/.test(hub) && /o\.useBackend\(v\)/.test(hub) && /useOpensetLlm: \(\) => \{ ollama\.useBackend\("openset-llm"\)/.test(main) && /useOllama: +\(\) => \{ ollama\.useBackend\("ollama"\)/.test(main);
});

// 2026-12-16 -- Magnitude (magnitudedev/magnitude): an address, no fixed model
await row("10 MAGNITUDE: OpenAI-compatible at http://127.0.0.1:10100/inference (the client appends /v1/*), NO fixed model; planBackend brings its address, leaving it gives the default back", () => {
    const m = B.backendById("magnitude"), a = B.planBackend("magnitude", { baseUrl: "http://localhost:11434" }), b = B.planBackend("llamastash", { baseUrl: "http://127.0.0.1:10100/inference" }), c = B.planBackend("ollama", { baseUrl: "http://127.0.0.1:10100/inference/" });
    return { ok: !!m && m.label === "Magnitude" && m.dialect === "openai" && m.url === "http://127.0.0.1:10100/inference" && m.model === null && /10100/.test(m.hint)
        && J(a) === J({ dialect: "openai", baseUrl: "http://127.0.0.1:10100/inference", backendModel: null }) && b.baseUrl === "http://localhost:11434" && c.baseUrl === "http://localhost:11434", detail: J([a, b, c]) };
});
await row("11 !! currentBackendId knows Magnitude BY ITS ADDRESS (it has no model to be known by), a trailing slash or not; the same address on the Ollama dialect is not Magnitude; LlamaStash on any other address stays LlamaStash", () =>
    B.currentBackendId({ dialect: "openai", backendModel: null, baseUrl: "http://127.0.0.1:10100/inference" }) === "magnitude" && B.currentBackendId({ dialect: "openai", baseUrl: "http://127.0.0.1:10100/inference/" }) === "magnitude"
    && B.currentBackendId({ dialect: "ollama", baseUrl: "http://127.0.0.1:10100/inference" }) === "ollama" && B.currentBackendId({ dialect: "openai", baseUrl: "http://localhost:11434" }) === "llamastash"
    && B.currentBackendId({ dialect: "openai", baseUrl: "http://127.0.0.1:8080" }) === "llamastash" && B.currentBackendId({ dialect: "openai", backendModel: "openset-llm", baseUrl: "http://127.0.0.1:10100/inference" }) === "openset-llm");
await row("12 !! THE CLIENT ON MAGNITUDE: a request goes to http://127.0.0.1:10100/inference/v1/chat/completions with the CALLER's model (then the client's), getBackend says magnitude, and a reload keeps it", async () => {
    store.clear(); store.set("voxelengine.ollamaModel", "qwen3-8b");
    const c5 = new OllamaClient(), r = c5.useBackend("magnitude"); calls.length = 0;
    await c5.generate("Narrate the fleet.", { model: "deepseek-v4" }); const chat1 = calls.find((x) => x.url.endsWith("/v1/chat/completions"));
    calls.length = 0; await c5.generate("again"); const chat2 = calls.find((x) => x.url.endsWith("/v1/chat/completions"));
    const c6 = new OllamaClient();
    return { ok: r === "magnitude" && c5.getBackend() === "magnitude" && c5.getDialect() === "openai" && c5.backendModel === null && !!chat1 && chat1.url === "http://127.0.0.1:10100/inference/v1/chat/completions"
        && chat1.body.model === "deepseek-v4" && !!chat2 && chat2.body.model === "qwen3-8b" && c6.getBackend() === "magnitude" && c6.baseUrl === "http://127.0.0.1:10100/inference" && store.get("voxelengine.llmBackend") === "magnitude",
        detail: J({ u1: chat1 && chat1.url, m1: chat1 && chat1.body.model, m2: chat2 && chat2.body.model, b6: c6.getBackend() }) };
});
await row("13 !! LEAVING MAGNITUDE for LlamaStash or Ollama puts the default address back (no request to :10100 under another backend's name)", () => {
    store.clear(); const c7 = new OllamaClient(); c7.useBackend("magnitude"); c7.useBackend("llamastash");
    const u1 = c7.baseUrl, b1 = c7.getBackend(); c7.useBackend("magnitude"); c7.useBackend("ollama");
    return { ok: u1 === "http://localhost:11434" && b1 === "llamastash" && c7.baseUrl === "http://localhost:11434" && c7.getBackend() === "ollama", detail: J({ u1, b1, u2: c7.baseUrl }) };
});
await row("14 THE USER CAN PICK MAGNITUDE: the panel's buttons come from LLM_BACKENDS (row 9), the settings hub offers it and falls back to its address with no client, main.js has llm.useMagnitude()", () => {
    const hub = fs.readFileSync(path.join(ENG, "ui", "settingsHub.js"), "utf8"), main = fs.readFileSync(path.join(ENG, "main.js"), "utf8");
    return /if \(saved === "openset-llm" \|\| saved === "dory" \|\| saved === "magnitude"\) return saved;/.test(hub) && /if \(v === "magnitude"\) ctx\.flags\?\.set\("voxelengine\.ollamaUrl", "http:\/\/127\.0\.0\.1:10100\/inference"\);/.test(hub)
        && /useMagnitude: +\(\) => \{ ollama\.useBackend\("magnitude"\)/.test(main);
});
await row("15 !! MAGNITUDE AUTO-INSTALLS: ai-bridge/autoInstall.js has it as an app (eligible under the default 100 MB cap, never autoRun), installed by its publisher's own script on each platform, detected at the CLI's and the apps' own paths", async () => {
    const { createRequire } = await import("node:module"), req = createRequire(import.meta.url), A = req("../ai-bridge/autoInstall.js"), e = A.REGISTRY.find((x) => x.id === "magnitude");
    const paths = (e && e.detect.paths) || [], j = paths.join("|").replace(/\\/g, "/");
    return { ok: !!e && e.tier === "app" && !e.autoRun && e.install.kind === "cmd" && e.est.downloadMB <= A.DEFAULT_CAP_MB && e.est.downloadMB >= 89
        && J(e.install.unix) === J(["sh", "-c", "curl -fsSL https://magnitude.dev/install.sh | sh"]) && J(e.install.win) === J(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", "irm https://magnitude.dev/install.ps1 | iex"])
        && e.detect.kind === "files" && /\.magnitude\/bin\/magnitude$/m.test(paths[0].replace(/\\/g, "/")) && /Programs\/Magnitude CLI\/magnitude\.exe/.test(j) && /Programs\/Magnitude\/Magnitude\.exe/.test(j)
        && /\/Applications\/Magnitude\.app/.test(j) && /\/usr\/lib\/magnitude-desktop\/resources\/magnitude/.test(j) && /\bmagnitude\b/.test(e.powers) && /:10100/.test(e.powers), detail: J({ tier: e && e.tier, mb: e && e.est.downloadMB }) };
});

// 2026-12-23 -- Dory (NVIDIA Nemotron-Labs Dory 2.0 4B): one model, and it thinks before it answers unless the request says not to
const CAPTION = { temperature: 0.85, num_predict: 30, stop: ["\n", "."] };   // what NarrativeEngine asks for
const lastChat = () => calls.filter((x) => x.url.endsWith("/v1/chat/completions")).at(-1);
await row("16 DORY: OpenAI-compatible at http://127.0.0.1:8081 (8080 is openset-llm's) with the model 'dory', the only backend marked as one that thinks; known by its model on a custom address too; leaving it gives the default address back", () => {
    const d = B.backendById("dory"), a = B.planBackend("dory", { baseUrl: "http://localhost:11434" }), b = B.planBackend("ollama", { baseUrl: "http://127.0.0.1:8081" });
    return { ok: !!d && d.label === "Dory" && J(a) === J({ dialect: "openai", baseUrl: "http://127.0.0.1:8081", backendModel: "dory" }) && b.baseUrl === "http://localhost:11434"
        && J(B.LLM_BACKENDS.filter((x) => x.thinks).map((x) => x.id)) === J(["dory"]) && B.currentBackendId({ dialect: "openai", backendModel: "dory", baseUrl: "http://10.0.0.5:8081" }) === "dory", detail: J([a, b]) };
});
await row("17 !! requestExtras: Dory is told whether to think; NOT thinking, the caller's length and stops go along (a code fence never does); THINKING, it gets THINK_LIMIT tokens for that on top of the caller's length, and the stops, which would end it, stay behind; any other backend gets nothing", () => {
    const off = B.requestExtras("dory", CAPTION), on = B.requestExtras("dory", { ...CAPTION, think: true }), bare = B.requestExtras("dory"), obj = B.requestExtras("dory", { stop: ["\n\n\n", "```"] });
    return { ok: J(off) === J({ chat_template_kwargs: { enable_thinking: false }, max_tokens: 30, stop: ["\n", "."] }) && J(on) === J({ chat_template_kwargs: { enable_thinking: true }, reasoning_budget_tokens: 512, max_tokens: 542 }) && B.THINK_LIMIT === 512
        && J(B.requestExtras("dory", { think: true })) === J({ chat_template_kwargs: { enable_thinking: true }, reasoning_budget_tokens: 512 })
        && J(bare) === J({ chat_template_kwargs: { enable_thinking: false } }) && J(obj.stop) === J(["\n\n\n"]) && !("stop" in B.requestExtras("dory", { stop: ["```"] }))
        && ["ollama", "llamastash", "openset-llm", "magnitude", "nope"].every((id) => J(B.requestExtras(id, { ...CAPTION, think: true })) === "{}"), detail: J([off, on]) };
});
await row("18 !! THE CLIENT ON DORY: a caption goes to http://127.0.0.1:8081 as model 'dory' with thinking off and its limits; setThink(true) turns thinking on, capped, with room for it and without the stops, and both choices survive a reload", async () => {
    store.clear(); const c = new OllamaClient(), r = c.useBackend("dory"); calls.length = 0;
    await c.generate("Narrate the fleet.", CAPTION); const off = lastChat();
    c.setThink(true); const again = new OllamaClient(); await again.generate("Narrate the fleet.", CAPTION); const on = lastChat();
    return { ok: r === "dory" && off.url === "http://127.0.0.1:8081/v1/chat/completions" && off.body.model === "dory" && off.body.chat_template_kwargs.enable_thinking === false && off.body.max_tokens === 30 && J(off.body.stop) === J(["\n", "."])
        && again.getBackend() === "dory" && again.think === true && on.body.chat_template_kwargs.enable_thinking === true && on.body.reasoning_budget_tokens === 512 && !("reasoning_budget_tokens" in off.body) && on.body.max_tokens === 542 && !("stop" in on.body), detail: J({ off: off.body, on: on.body }) };
});
await row("19 !! NO OTHER BACKEND'S REQUEST CHANGES, even with thinking left on: model, messages, stream and temperature, as before", async () => {
    const seen = {};
    for (const id of ["llamastash", "openset-llm", "magnitude"]) { store.clear(); const c = new OllamaClient(); c.setThink(true); c.useBackend(id); calls.length = 0; await c.generate("x", CAPTION); seen[id] = Object.keys(lastChat().body).join(); }
    return { ok: Object.values(seen).every((k) => k === "model,messages,stream,temperature"), detail: J(seen) };
});
await row("20 !! A ONE-MODEL SERVER THAT COMES UP LATE leaves the user's stored Ollama model alone (the re-probe used to replace it with the server's own name); on plain Ollama-style servers it still picks an installed one", async () => {
    const real = globalThis.fetch, after = {};
    for (const id of ["openset-llm", "dory", "llamastash"]) {
        store.clear(); store.set("voxelengine.ollamaModel", "gemma3:4b"); const c = new OllamaClient(); c.useBackend(id);
        globalThis.fetch = async () => { throw new TypeError("fetch failed"); }; const warn = console.warn, log = console.log; console.warn = console.log = () => {};
        try { await c.generate("x"); globalThis.fetch = real; c.startAutoReprobe(5); for (let i = 0; i < 100 && c.available === false; i++) await new Promise((r) => setTimeout(r, 5)); } finally { c.stopAutoReprobe(); globalThis.fetch = real; console.warn = warn; console.log = log; }
        after[id] = { model: store.get("voxelengine.ollamaModel"), back: c.available !== false };
    }
    return { ok: after["openset-llm"].model === "gemma3:4b" && after.dory.model === "gemma3:4b" && after.llamastash.model === "openset-llm" && Object.values(after).every((x) => x.back), detail: J(after) };
});
await row("21 THE USER CAN PICK DORY AND ITS THINKING: the settings hub sets the backend, address and thinking with no client and through the client; the panel says how to start the backend that is not answering; main.js has llm.useDory() and llm.think()", async () => {
    const { buildSettingsSchema } = await import("../ui/settingsHub.js"), { OllamaPanel } = await import("../ui/ollamaPanel.js"), main = fs.readFileSync(path.join(ENG, "main.js"), "utf8");
    const saved = new Map(), flags = { get: (k) => saved.get(k) ?? null, set: (k, v) => saved.set(k, String(v)) }, found = {};
    const walk = (x) => { for (const v of Array.isArray(x) ? x : Object.values(x)) if (v && typeof v === "object") { if (v.id === "llmDialect" || v.id === "llmThink") found[v.id] = v; walk(v); } };
    walk(buildSettingsSchema({ flags })); const { llmDialect: pick, llmThink: think } = found;
    pick.set("dory"); const alone = [pick.get(), saved.get("voxelengine.ollamaUrl"), think.get()]; think.set(true); alone.push(saved.get("voxelengine.llmThink"), think.get());
    store.clear(); const c = new OllamaClient(); globalThis.window = { _ollama: c }; let through; try { pick.set("dory"); think.set(true); through = [c.getBackend(), c.baseUrl, c.think, pick.get(), think.get()]; } finally { delete globalThis.window; }
    const offline = (id) => { const s = { currentRow: {}, listEl: {} }; OllamaPanel.prototype._renderOllamaOffline.call({ ollama: { getBackend: () => id }, _ollamaSection: s }); return s.currentRow.innerHTML; };
    return { ok: J(alone) === J(["dory", "http://127.0.0.1:8081", false, "1", true]) && J(through) === J(["dory", "http://127.0.0.1:8081", true, "dory", true])
        && /Dory is not answering/.test(offline("dory")) && /START_DORY\.bat/.test(offline("dory")) && !/ollama serve/.test(offline("dory")) && /ollama serve/.test(offline("ollama"))
        && /useDory: +\(\) => \{ ollama\.useBackend\("dory"\)/.test(main) && /think: +\(on = true\) => ollama\.setThink\(on\)/.test(main), detail: J({ alone, through }) };
});
await row("22 THE START SCRIPT SERVES WHAT THE BACKEND ASKS FOR: tools/dory-serve.sh has its port and model name, this computer only, and a pinned source and model; Root Utils/START_DORY.bat runs that script and reads EVERY exit code but 0 as a failure (wsl.exe's own are -1, which 'if errorlevel 1' misses); both files exist where the hint says", () => {
    const sh = fs.readFileSync(path.join(ENG, "tools", "dory-serve.sh"), "utf8"), bat = fs.readFileSync(path.join(ENG, "..", "Root Utils", "START_DORY.bat"), "utf8"), d = B.backendById("dory");
    const port = (sh.match(/^PORT=(\d+)$/m) || [])[1], alias = (sh.match(/--alias (\S+)/) || [])[1];
    return { ok: d.url === "http://127.0.0.1:" + port && d.model === alias && /--host 127\.0\.0\.1 --port "\$PORT"/.test(sh) && /DORY_COMMIT:-[0-9a-f]{40}\}/.test(sh) && /\/resolve\/[0-9a-f]{40}\//.test(sh) && /^MODEL_SHA256="[0-9a-f]{64}"$/m.test(sh)
        && !sh.includes("\r") && /cd \/d "%~dp0\.\.\\WebGLEngine\\tools"/.test(bat) && /wsl\.exe %DISTRO% -e bash \.\/dory-serve\.sh %\*/.test(bat)
        && /^if "%errorlevel%"=="0" set "DISTRO=-d Ubuntu-24\.04"\r$/m.test(bat) && /^if not "%errorlevel%"=="0" \(\r$/m.test(bat) && /START_DORY\.bat/.test(d.hint) && /tools\/dory-serve\.sh/.test(d.hint), detail: J({ port, alias }) };
});
await row("23 !! A 3D OBJECT IS ASKED FOR IN THE WORDS OF THE MODEL THAT ANSWERS: with a Blender-Python model (C3D) saved for Ollama, Dory and openset-llm are still asked for OBJ text; a server that gets the saved model's name is asked for Python", async () => {
    const asked = {}, warn = console.warn, log = console.log; console.warn = console.log = () => {};
    try {
        for (const id of ["dory", "openset-llm", "llamastash"]) {
            store.clear(); store.set("voxelengine.ollamaObjModel", "joshuaokolo/C3Dv0:latest"); const c = new OllamaClient(); c.useBackend(id); calls.length = 0;
            await c.generateOBJ("a small tower"); const b = lastChat().body, text = b.messages.map((m) => m.content).join("\n");
            asked[id] = b.model + (/bpy\./.test(text) ? " python" : /Wavefront OBJ/.test(text) ? " obj" : " neither");
        }
    } finally { console.warn = warn; console.log = log; }
    return { ok: asked.dory === "dory obj" && asked["openset-llm"] === "openset-llm obj" && asked.llamastash === "joshuaokolo/C3Dv0:latest python", detail: J(asked) };
});
await row("24 THE BRIDGE'S DORY IS THE PAGE'S DORY: /ai/chat's 'dory' goes to the backend's address and model with thinking off and a length limit, whatever model the request names; DORY_URL moves it; a server that is still loading, one that refuses and one that is not running are told apart", async () => {
    const { createRequire } = await import("node:module"), P = createRequire(import.meta.url)("../ai-bridge/aiProviders.js"), d = B.backendById("dory"), real = globalThis.fetch, was = process.env.DORY_URL, seen = [];
    let out, loading, refused, gone;
    try {
        delete process.env.DORY_URL; globalThis.fetch = async (url, init) => { seen.push({ url, body: JSON.parse(init.body) }); return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: " Hello. " } }] }) }; };
        out = await P.chat("dory", "Hi", { system: "Be brief.", model: "llama3.2" }); process.env.DORY_URL = "http://10.0.0.5:9000/"; await P.chat("dory", "Hi");
        globalThis.fetch = async () => ({ ok: false, status: 503, json: async () => ({ error: { message: "Loading model" } }) }); loading = await P.chat("dory", "Hi");
        globalThis.fetch = async () => ({ ok: false, status: 400, json: async () => ({ error: { message: "too long" } }) }); refused = await P.chat("dory", "Hi");
        globalThis.fetch = async () => { throw new TypeError("fetch failed"); }; gone = await P.chat("dory", "Hi");
    } finally { globalThis.fetch = real; if (was === undefined) delete process.env.DORY_URL; else process.env.DORY_URL = was; }
    const { url, body } = seen[0] || { body: {} };
    return { ok: url === d.url + "/v1/chat/completions" && body.model === d.model && body.stream === false && J(body.messages) === J([{ role: "system", content: "Be brief." }, { role: "user", content: "Hi" }])
        && J(body.chat_template_kwargs) === J(B.requestExtras("dory").chat_template_kwargs) && body.max_tokens === 1024 && out.ok && out.text === "Hello." && seen[1].url === "http://10.0.0.5:9000/v1/chat/completions"
        && loading.ok === false && /^dory_loading: .*still starting/.test(loading.error) && refused.error === "dory_http_400: too long" && /^dory_unreachable: .*START_DORY\.bat/.test(gone.error), detail: J({ url, body, moved: seen[1]?.url, loading: loading?.error, gone: gone?.error }) };
});
await row("25 THE VOICE CHAT OFFERS DORY, and its note says how to start it rather than that it needs a cloud key", () => {
    const main = fs.readFileSync(path.join(ENG, "main.js"), "utf8"), list = (main.match(/of \[(\["ollama", "Ollama \(local, offline\)"\].*?)\]\) \{/) || [])[1] || "";
    return { ok: /\["dory", "[^"]*Dory[^"]*"\]/.test(list) && /p === "dory" \? "[^"]*START_DORY\.bat[^"]*" : "Cloud provider/.test(main), detail: list.slice(0, 330) };
});

for (const r of rows) console.log(`  ${r.ok ? "PASS" : "FAIL"} ${r.name}${r.detail ? " -- " + r.detail : ""}`);
const red = rows.filter((r) => !r.ok).length;
console.log(`[llmBackends-selfcheck] ${red ? red + " of " + rows.length + " checks FAIL" : "all " + rows.length + " checks pass"}`);
process.exit(red ? 1 : 0);
