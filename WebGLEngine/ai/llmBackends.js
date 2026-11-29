// FILE: ai/llmBackends.js -- the named local LLM backends the engine can talk to (2026-11-29). The gate is ai/llmBackends-selfcheck.mjs.
//
// A backend is a protocol dialect (ai/OllamaClient.js: "ollama" = native /api/*, "openai" = OpenAI-compatible /v1/*), an address, and -- for a server that
// serves exactly one model under a fixed name -- that name. Ollama and LlamaStash keep whatever address the user set (only the dialect changes, as v919 did);
// openset-llm brings its own address and model name, and leaving it for another backend puts the default address back (an Ollama on :8080 is not a thing).
//
// openset-llm: github.com/opensetlabs/openset-llm -- a patched llama.cpp running PrismML's ternary Bonsai 27B, MIT code, weights from Hugging Face (~7.3 GB).
// It serves an OpenAI-compatible API at http://127.0.0.1:8080/v1 under the model name "openset-llm". x86-64 Linux or Windows WSL2, 8 GB RAM minimum (16 comfortable),
// full speed only with AVX-512. Read from its README on 2026-11-29; nothing of it is vendored here.
// Pure: no DOM, no fetch, no storage.
"use strict";

export const DEFAULT_LLM_URL = "http://localhost:11434";

export const LLM_BACKENDS = Object.freeze([
    Object.freeze({ id: "ollama", label: "Ollama", dialect: "ollama", url: null, model: null,
        hint: "Ollama, native /api/* (default :11434)." }),
    Object.freeze({ id: "llamastash", label: "LlamaStash", dialect: "openai", url: null, model: null,
        hint: "OpenAI-compatible /v1/* on the same address (LlamaStash, LM Studio, raw llama-server)." }),
    Object.freeze({ id: "openset-llm", label: "openset-llm", dialect: "openai", url: "http://127.0.0.1:8080", model: "openset-llm",
        hint: "opensetlabs/openset-llm: OpenAI-compatible /v1/* on :8080, one model (Ternary Bonsai 27B). Start it with ./serve (Linux or WSL2)." }),
]);

const OWN_URLS = new Set(LLM_BACKENDS.filter((b) => b.url).map((b) => b.url));
const norm = (u) => (typeof u === "string" ? u.replace(/\/+$/, "") : u);

/** The backend named `id`, or null. */
export function backendById(id) { return LLM_BACKENDS.find((b) => b.id === id) || null; }

/**
 * What switching to backend `id` sets, from the client's current { baseUrl }: { dialect, baseUrl, backendModel }. A backend with its own address takes it; one
 * without keeps the current address, unless that address is another backend's own (then the default comes back). Throws on an unknown id.
 */
export function planBackend(id, { baseUrl } = {}) {
    const b = backendById(id);
    if (!b) throw new Error(`llmBackends.planBackend: no backend ${JSON.stringify(id)} (known: ${LLM_BACKENDS.map((x) => x.id).join(", ")})`);
    const cur = norm(baseUrl) || DEFAULT_LLM_URL;
    return { dialect: b.dialect, baseUrl: b.url ? b.url : OWN_URLS.has(cur) ? DEFAULT_LLM_URL : cur, backendModel: b.model };
}

/** Which backend the client's { dialect, backendModel } is on: the one whose model it carries, else Ollama or LlamaStash by dialect. */
export function currentBackendId({ dialect, backendModel } = {}) {
    if (backendModel) { const b = LLM_BACKENDS.find((x) => x.model === backendModel); if (b) return b.id; }
    return dialect === "openai" ? "llamastash" : "ollama";
}

/** The model name a request sends: the backend's fixed model when it has one (a one-model server), else the caller's choice, else the client's. */
export function requestModel(backendModel, optsModel, clientModel) { return backendModel || optsModel || clientModel; }
