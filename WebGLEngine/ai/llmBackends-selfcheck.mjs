// WebGLEngine/ai/llmBackends-selfcheck.mjs -- the gate of ai/llmBackends.js and of ai/OllamaClient.js's named-backend switch (2026-11-29, the openset-llm option).
//
// Pure rows on the module; then the client in node with localStorage and fetch stubbed (no server is reached): switching to openset-llm sets the OpenAI dialect,
// http://127.0.0.1:8080 and the model name every request sends, persists, survives a new client, and leaving it puts the default address back; and the three places
// a user picks a backend (the LLM panel, the settings hub, main.js's llm.*) offer it. NOT CHECKED HERE: a real openset-llm server (none in the cloud session), and
// whether it allows a browser on another origin to call it (CORS) -- that is the user's to see on their machine.
// 2026-12-16, rows 10-15: Magnitude (magnitudedev/magnitude), an address and no fixed model, known by its address; its CLI's auto-install entry. NOT CHECKED HERE:
// a real Magnitude server, its installer run (the cloud session did not run it), and whether it allows a browser page on another origin (CORS; its docs say nothing).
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
    J(B.LLM_BACKENDS.map((b) => b.id)) === J(["ollama", "llamastash", "openset-llm", "magnitude"]) && Object.isFrozen(B.LLM_BACKENDS) && B.LLM_BACKENDS.every((b) => Object.isFrozen(b) && b.label && b.hint)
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
        && /options: \["ollama", "llamastash", "openset-llm", "magnitude"\]/.test(hub) && /o\.useBackend\(v\)/.test(hub) && /useOpensetLlm: \(\) => \{ ollama\.useBackend\("openset-llm"\)/.test(main) && /useOllama: +\(\) => \{ ollama\.useBackend\("ollama"\)/.test(main);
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
    return /if \(saved === "openset-llm" \|\| saved === "magnitude"\) return saved;/.test(hub) && /if \(v === "magnitude"\) ctx\.flags\?\.set\("voxelengine\.ollamaUrl", "http:\/\/127\.0\.0\.1:10100\/inference"\);/.test(hub)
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

for (const r of rows) console.log(`  ${r.ok ? "PASS" : "FAIL"} ${r.name}${r.detail ? " -- " + r.detail : ""}`);
const red = rows.filter((r) => !r.ok).length;
console.log(`[llmBackends-selfcheck] ${red ? red + " of " + rows.length + " checks FAIL" : "all " + rows.length + " checks pass"}`);
process.exit(red ? 1 : 0);
