// FILE: ai/llmBackends.js -- the named local LLM backends the engine can talk to (2026-11-29). The gate is ai/llmBackends-selfcheck.mjs.
//
// A backend is a protocol dialect (ai/OllamaClient.js: "ollama" = native /api/*, "openai" = OpenAI-compatible /v1/*), an address, and -- for a server that
// serves exactly one model under a fixed name -- that name. Ollama and LlamaStash keep whatever address the user set (only the dialect changes, as v919 did);
// openset-llm brings its own address and model name, and leaving it for another backend puts the default address back (an Ollama on :8080 is not a thing).
//
// openset-llm: github.com/opensetlabs/openset-llm -- a patched llama.cpp running PrismML's ternary Bonsai 27B, MIT code, weights from Hugging Face (~7.3 GB).
// It serves an OpenAI-compatible API at http://127.0.0.1:8080/v1 under the model name "openset-llm". x86-64 Linux or Windows WSL2, 8 GB RAM minimum (16 comfortable),
// full speed only with AVX-512. Read from its README on 2026-11-29; nothing of it is vendored here.
// magnitude (2026-12-16): github.com/magnitudedev/magnitude -- a local inference engine (Apache 2.0) that spreads a model over GPU, RAM and SSD. While its
// desktop app or `magnitude serve` runs it serves an OpenAI-compatible API at http://127.0.0.1:10100/inference/v1 (and Anthropic-compatible at
// /inference/anthropic), no key needed from this computer. It serves ANY model it has downloaded, under the id GET /inference/v1/models lists, so it brings an
// address but no model name: the user's own model choice is sent. The client appends /v1/*, so the address here ends at /inference. Read from its docs
// (docs.magnitude.dev, api/overview and api/endpoints) on 2026-12-16; its CLI installs through ai-bridge/autoInstall.js ("magnitude"). Nothing of it is vendored.
// dory (2026-12-23): NVIDIA's Nemotron-Labs Dory 2.0 4B (text only, OpenMDW 1.1) behind llama-server. No llama.cpp release knows its architecture yet, so tools/dory-serve.sh
// builds the branch NVIDIA's model card pins, downloads the model and starts it on :8081 (8080 is openset-llm's and the plain llama-server's) -- on Linux, or on Windows through
// WSL2 with "Root Utils/START_DORY.bat". Dory THINKS BEFORE IT ANSWERS unless the request says not to, and the engine shows only the answer: see requestExtras.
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
    Object.freeze({ id: "dory", label: "Dory", dialect: "openai", url: "http://127.0.0.1:8081", model: "dory", thinks: true,
        hint: "NVIDIA Dory 2.0 4B: OpenAI-compatible /v1/* on :8081, one model. Good at captions and levels, poor at 3D objects. Start it with Root Utils\\START_DORY.bat (Windows, through WSL2) or tools/dory-serve.sh (Linux)." }),
    Object.freeze({ id: "magnitude", label: "Magnitude", dialect: "openai", url: "http://127.0.0.1:10100/inference", model: null,
        hint: "magnitudedev/magnitude: OpenAI-compatible on :10100/inference/v1, any model it has downloaded (pick it by its id). Start the app or `magnitude serve`." }),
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

/**
 * Which backend the client's { dialect, backendModel, baseUrl } is on: the one whose model it carries; else (2026-12-16, Magnitude) an OpenAI-dialect client on
 * the own address of a backend with no fixed model is on that backend; else Ollama or LlamaStash by dialect.
 */
export function currentBackendId({ dialect, backendModel, baseUrl } = {}) {
    if (backendModel) { const b = LLM_BACKENDS.find((x) => x.model === backendModel); if (b) return b.id; }
    if (dialect === "openai" && baseUrl) { const u = norm(baseUrl), b = LLM_BACKENDS.find((x) => x.url && !x.model && x.dialect === "openai" && x.url === u); if (b) return b.id; }
    return dialect === "openai" ? "llamastash" : "ollama";
}

/**
 * The most tokens a backend may think before it has to answer. Measured on the real Dory, 2026-12-23: without it, still counting a one-line caption's letters after 1500; and on four
 * processor cores shared with the engine page it writes 1.6 a second, so 1024 would outlast the client's ten minutes (DEFAULT_TIMEOUT_MS). 512 does not.
 */
export const THINK_LIMIT = 512;

/** The model name a request sends: the backend's fixed model when it has one (a one-model server), else the caller's choice, else the client's. */
export function requestModel(backendModel, optsModel, clientModel) { return backendModel || optsModel || clientModel; }

/**
 * What a request to backend `id` carries beyond its model, messages and temperature: nothing, except for a backend that thinks (Dory). There `think` decides whether it does, and
 * the caller's own limits (num_predict, stop) go along. The server applies them to the thinking too (a 30-token caption came back empty, measured on llama-server), so with thinking on
 * the length grows by THINK_LIMIT, which is all the thinking gets, and the stops stay behind. A code fence is never sent as a stop: a reply that opens with one would end there, and
 * generateOBJ strips fences itself.
 */
export function requestExtras(id, { think = false, num_predict, stop } = {}) {
    if (!backendById(id)?.thinks) return {};
    const extras = { chat_template_kwargs: { enable_thinking: !!think } };
    if (think) extras.reasoning_budget_tokens = THINK_LIMIT;
    if (Number.isFinite(num_predict)) extras.max_tokens = num_predict + (think ? THINK_LIMIT : 0);
    const stops = think ? [] : (stop || []).filter((s) => s !== "```");
    if (stops.length) extras.stop = stops;
    return extras;
}
