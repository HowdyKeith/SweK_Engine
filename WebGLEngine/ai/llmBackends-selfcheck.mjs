// WebGLEngine/ai/llmBackends-selfcheck.mjs -- the gate of ai/llmBackends.js and of ai/OllamaClient.js's named-backend switch (2026-11-29, the openset-llm option).
//
// Pure rows on the module; then the client in node with localStorage and fetch stubbed (no server is reached): switching to openset-llm sets the OpenAI dialect,
// http://127.0.0.1:8080 and the model name every request sends, persists, survives a new client, and leaving it puts the default address back; and the three places
// a user picks a backend (the LLM panel, the settings hub, main.js's llm.*) offer it. NOT CHECKED HERE: a real openset-llm server (none in the cloud session), and
// whether it allows a browser on another origin to call it (CORS) -- that is the user's to see on their machine.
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
    J(B.LLM_BACKENDS.map((b) => b.id)) === J(["ollama", "llamastash", "openset-llm"]) && Object.isFrozen(B.LLM_BACKENDS) && B.LLM_BACKENDS.every((b) => Object.isFrozen(b) && b.label && b.hint)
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
        && /options: \["ollama", "llamastash", "openset-llm"\]/.test(hub) && /o\.useBackend\(v\)/.test(hub) && /useOpensetLlm: \(\) => \{ ollama\.useBackend\("openset-llm"\)/.test(main) && /useOllama: +\(\) => \{ ollama\.useBackend\("ollama"\)/.test(main);
});

for (const r of rows) console.log(`  ${r.ok ? "PASS" : "FAIL"} ${r.name}${r.detail ? " -- " + r.detail : ""}`);
const red = rows.filter((r) => !r.ok).length;
console.log(`[llmBackends-selfcheck] ${red ? red + " of " + rows.length + " checks FAIL" : "all " + rows.length + " checks pass"}`);
process.exit(red ? 1 : 0);
