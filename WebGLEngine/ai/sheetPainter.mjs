// WebGLEngine/ai/sheetPainter.mjs -- 2026-12-23. Has a picture repainted to a description, by an image generator this machine already runs: OllamaDiffuser
// through the bridge's /diffuser/generate, or ComfyUI through /comfyui/*. Both are asked for image-to-image: the drawing goes in with the words, and
// `strength` is how far they may leave it (0 not at all, 1 altogether). Nothing leaves this machine unless a person has pointed ComfyUI somewhere else.
// NOT CHECKED against either program running: the gate answers as they do, from the bridge's own code and ComfyUI's published node names.
import { ComfyUIClient } from "./ComfyUIClient.js";

/** What is asked for: the person's words, and what the picture is, so the four sides stay four sides. */
export const promptFor = (words) => `${words.trim().replace(/[.\s]+$/, "")}. A turnaround sheet of one and the same subject on a plain grey background: front view, left side, back view, right side, in a two by two grid, same scale, same materials and colours in every view, flat even lighting, no text`;
export const AVOID = "text, watermark, frame, scenery, extra limbs, different subject in each view, strong shadows, cropped";

const post = async (url, body, signal) => { const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal }); const j = await r.json().catch(() => null); if (!j) throw new Error("the bridge answered HTTP " + r.status); if (!r.ok || !j.ok) throw new Error(j.error || "HTTP " + r.status); return j; };
/** What can paint here, now: [{ id, label, models, guides }], and in `why` what is wrong with each one that cannot. */
export async function findPainters({ comfy = new ComfyUIClient() } = {}) {
    const painters = [], why = [];
    await Promise.all([
        (async () => { try { const r = await fetch("/diffuser/state"); if (!r.ok) throw 0; const s = await r.json(); if (s.running) painters.push({ id: "diffuser", label: "OllamaDiffuser" + (s.model ? " (" + s.model + ")" : ""), models: [], guides: [] }); else why.push("OllamaDiffuser is not running; server.html's Ollama panel starts it"); } catch (e) { why.push("the bridge does not answer for OllamaDiffuser"); } })(),
        (async () => {
            if (!(await comfy.probe(true).catch(() => false))) return why.push("ComfyUI is not running"); const info = await comfy.listObjectInfo(), list = (n, k) => { const v = info?.[n]?.input?.required?.[k]?.[0]; return Array.isArray(v) ? v : []; }, models = list("CheckpointLoaderSimple", "ckpt_name");
            if (models.length) painters.push({ id: "comfyui", label: "ComfyUI", models, guides: list("ControlNetLoader", "control_net_name").filter((n) => /depth|union/i.test(n)), comfy }); else why.push("ComfyUI has no checkpoint to paint with (models/checkpoints is empty)");
        })(),
    ]);
    return { painters: painters.sort((a, b) => a.id.localeCompare(b.id)), why };
}

/** ComfyUI's graph for it. guide: a depth ControlNet's file name, which then holds the shape by the depth picture. */
export function comfyGraph({ image, depth = null, model, guide = null, prompt, strength, seed, steps = 26 }) {
    const g = { 1: { class_type: "CheckpointLoaderSimple", inputs: { ckpt_name: model } }, 2: { class_type: "LoadImage", inputs: { image } }, 3: { class_type: "VAEEncode", inputs: { pixels: ["2", 0], vae: ["1", 2] } }, 4: { class_type: "CLIPTextEncode", inputs: { text: prompt, clip: ["1", 1] } }, 5: { class_type: "CLIPTextEncode", inputs: { text: AVOID, clip: ["1", 1] } },
        6: { class_type: "KSampler", inputs: { model: ["1", 0], positive: ["4", 0], negative: ["5", 0], latent_image: ["3", 0], seed, steps, cfg: 6.5, sampler_name: "euler", scheduler: "normal", denoise: strength } }, 7: { class_type: "VAEDecode", inputs: { samples: ["6", 0], vae: ["1", 2] } }, 8: { class_type: "SaveImage", inputs: { images: ["7", 0], filename_prefix: "swek_paint" } } };
    if (guide && depth) { g[9] = { class_type: "ControlNetLoader", inputs: { control_net_name: guide } }; g[10] = { class_type: "LoadImage", inputs: { image: depth } }; g[11] = { class_type: "ControlNetApply", inputs: { conditioning: ["4", 0], control_net: ["9", 0], image: ["10", 0], strength: 0.7 } }; g[6].inputs.positive = ["11", 0]; }
    return g;
}

/** Repaints. picture, depth: PNG blobs of size x size. Resolves to a blob; throws with a reason a person can read. */
export async function repaint(painter, { picture, depth = null, words, strength = 0.65, model = null, guide = null, seed = Math.floor(Math.random() * 1e9), size = 1024, signal, onNote = () => {} }) {
    const prompt = promptFor(words);
    if (painter.id === "diffuser") {
        const referenceImage = await new Promise((yes, no) => { const f = new FileReader(); f.onload = () => yes(f.result); f.onerror = () => no(new Error("the drawing could not be read")); f.readAsDataURL(picture); });
        const j = await post("/diffuser/generate", { prompt, referenceImage, strength, seed: 1 + (seed % 99999), width: size, height: size }, signal); if (!j.images?.[0]) throw new Error("OllamaDiffuser sent no picture"); const r = await fetch(j.images[0]); return r.blob();
    }
    const c = painter.comfy, name = "swek_paint_" + seed, sent = await c.uploadImage(picture, name + ".png"), sentDepth = guide && depth ? await c.uploadImage(depth, name + "_depth.png") : null; if (!sent?.name || (guide && depth && !sentDepth?.name)) throw new Error("ComfyUI did not take the drawing");
    const where = (u) => (u.subfolder ? u.subfolder + "/" : "") + u.name, r = await fetch(c.baseUrl + "/prompt", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ client_id: c.clientId, prompt: comfyGraph({ image: where(sent), depth: sentDepth && where(sentDepth), model: model || painter.models[0], guide, prompt, strength, seed }) }), signal }), j = await r.json().catch(() => null);
    if (!r.ok || !j?.prompt_id) { const at = j?.node_errors && Object.values(j.node_errors)[0]; throw new Error("ComfyUI refused it: " + (at?.errors?.[0]?.details || at?.errors?.[0]?.message || j?.error?.message || "HTTP " + r.status)); }
    for (const t0 = Date.now(); ;) {
        await new Promise((ok, no) => { const t = setTimeout(ok, 700); signal?.addEventListener("abort", () => { clearTimeout(t); no(new DOMException("stopped", "AbortError")); }, { once: true }); }); const h = await fetch(c.baseUrl + "/history/" + j.prompt_id, { signal }), all = h.ok ? await h.json() : {}, e = all[j.prompt_id]; onNote(Math.round((Date.now() - t0) / 1000));
        if (e) { const im = Object.values(e.outputs || {}).flatMap((o) => o.images || [])[0]; if (!im) throw new Error("ComfyUI could not paint it: " + (c._extractExecutionError(e) || "it sent no picture")); const p = await fetch(c.artifactUrl(im), { signal }); if (!p.ok) throw new Error("ComfyUI's picture could not be fetched: HTTP " + p.status); return p.blob(); }
        if (Date.now() - t0 > 15 * 60000) throw new Error("ComfyUI had not finished after 15 minutes");
    }
}
