// WebGLEngine/ai-bridge/routes/gen.js -- 2026-12-30 -- /gen ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { genClaim, genComplete, live, promoteAssetToAvatar, pushAvatarEvent, readJson, saveGenQueue, sendJson }) {

    // ---------------------------------------------------------------
    // Round 164 — system stats. Combines:
    //   1. nvidia-smi  → GPU util %, VRAM used/total, temperature
    //   2. /api/ps     → which Ollama models are loaded + size_vram
    //                    (0 = CPU, non-zero = on GPU)
    //   3. process.cpuUsage() relative delta → CPU % of THIS bridge
    //                    (rough sanity check)
    //
    // The motivation: when generation is slow, you want to know IF the
    // GPU is being used at all. The user has a 1070 Ti (8GB) but our
    // logs showed gemma3:4b running at 1-2 tok/s — that's CPU speed.
    // size_vram=0 in /api/ps would confirm Ollama is CPU-only. Same
    // story for the diffuser when its log said `Using device: cpu`.
    //
    // Returns:
    //   { ok, gpu: { utilPct, memUsedMB, memTotalMB, tempC, name }|null,
    //     ollamaModels: [{ name, size, size_vram, on_gpu }]|null,
    //     diffuser: { running, pid, model } }
    // ---------------------------------------------------------------
    // v886 — generic gauge state. A single in-memory bag of named gauge
    // values that ANY source can push to: VBA bridge, PowerShell/Python
    // listener, a Discord sync, a Google-Sheets poller, etc. The demo-chrome
    // status panel reads it via GET /gauge/state and merges it with the
    // local browser readings (battery) + /system/stats (cpu/ram/gpu). This
    // keeps the push side dead simple — one endpoint, key/value/max/label —
    // and avoids a bespoke channel per source.
    //   Each entry: { value:Number, max:Number, label:String, isCount:Bool, ts }
    // v930 — this routes region has neither readJson nor reply in scope (both live
    // in the kaggle-routes scope, long closed). Surrounding routes use raw res, so
    // define local helpers. (v929 swapped readJson→inline but still called reply,
    // which is ALSO undefined here → /avatar/set still crashed the server on the
    // startup publish. This is the real fix, boot-tested end to end.)
    // v1214 — readJson/sendJson now defined once at the top of the handler (above).
    // v948 — Generation scheduler. Bridge holds the queue; the PC engine drains it.
    if (req.method === "POST" && req.url === "/gen/queue") {
        readJson(d => {
            const type = String(d?.type || "voxel");
            // v1144 — mesh lane: one job carrying the source photo + chosen engine.
            if (type === "mesh") {
                const img = String(d?.imageBase64 || "");
                if (!img) { sendJson({ ok: false, error: "mesh job needs an imageBase64 (the source photo)" }); return; }
                const id = "gen_" + Date.now().toString(36) + "_" + (++live._genJobSeq);
                live.genQueue.jobs.push({ id, _seq: live._genJobSeq, prompt: String(d?.name || "model").slice(0, 60), type: "mesh", engine: String(d?.engine || "kaggle-trellis2"), imageBase64: img, dim: parseInt(d?.dim, 10) || 128, status: "queued", ts: Date.now(), startedAt: 0, doneAt: 0, error: null, resultId: null });
                saveGenQueue();
                sendJson({ ok: true, added: 1, ids: [id] });
                return;
            }
            const prompts = Array.isArray(d?.prompts) ? d.prompts : (d?.prompt != null ? [d.prompt] : []);
            const ids = [];
            for (let p of prompts) {
                p = String(p == null ? "" : p).trim(); if (!p) continue;
                const id = "gen_" + Date.now().toString(36) + "_" + (++live._genJobSeq);
                live.genQueue.jobs.push({ id, _seq: live._genJobSeq, prompt: p, type, status: "queued", ts: Date.now(), startedAt: 0, doneAt: 0, error: null, resultId: null });
                ids.push(id);
            }
            saveGenQueue();
            sendJson({ ok: true, added: ids.length, ids });
        });
        return;
    }
    if (req.method === "GET" && req.url === "/gen/queue") {
        sendJson({ ok: true, paused: live.genQueue.paused, jobs: live.genQueue.jobs });
        return;
    }
    if (req.method === "POST" && req.url === "/gen/claim") {
        readJson(d => {
            const kinds = (d && Array.isArray(d.kinds) && d.kinds.length) ? d.kinds : null;   // null = any (back-compat)
            const r = genClaim(kinds);
            sendJson({ ok: true, job: r.job || null, reason: r.reason });
        });
        return;
    }
    if (req.method === "POST" && req.url === "/gen/complete") {
        readJson(d => {
            const job = live.genQueue.jobs.find(x => x.id === d?.id);   // capture type before genComplete flips status
            const done = genComplete(d?.id, !!d?.ok, d?.resultId || null, d?.error || null);
            // v1339 — auto-set a finished mesh as the live avatar (opt-in via /gen/auto-avatar)
            if (done && live.genQueue.autoAvatar && job && job.type === "mesh" && d?.ok && d?.resultId) {
                try { const r = promoteAssetToAvatar(d.resultId); if (r && r.ok) { try { pushAvatarEvent({ kind: "toast", title: "\uD83E\uDDD1\u200D\uD83D\uDE80 New avatar", message: r.name || "generated model", level: "" }); } catch {} } } catch {}
            }
            sendJson(done ? { ok: true } : { ok: false, error: "job not found" });
        });
        return;
    }
    if (req.method === "GET"  && req.url === "/gen/auto-avatar") { sendJson({ ok: true, on: !!live.genQueue.autoAvatar }); return; }
    if (req.method === "POST" && req.url === "/gen/auto-avatar") { readJson(d => { live.genQueue.autoAvatar = !!(d && d.on); saveGenQueue(); sendJson({ ok: true, on: live.genQueue.autoAvatar }); }); return; }
    if (req.method === "POST" && req.url === "/gen/cancel") {
        readJson(d => {
            const before = live.genQueue.jobs.length;
            live.genQueue.jobs = live.genQueue.jobs.filter(x => x.id !== d?.id);
            saveGenQueue(); sendJson({ ok: true, removed: before - live.genQueue.jobs.length });
        });
        return;
    }
    if (req.method === "POST" && req.url === "/gen/clear") {
        readJson(d => {
            const which = String(d?.which || "done");
            if (which === "all") live.genQueue.jobs = live.genQueue.jobs.filter(j => j.status === "running");
            else live.genQueue.jobs = live.genQueue.jobs.filter(j => j.status !== "done" && j.status !== "error");
            saveGenQueue(); sendJson({ ok: true, remaining: live.genQueue.jobs.length });
        });
        return;
    }
    if (req.method === "POST" && req.url === "/gen/pause") {
        readJson(d => { live.genQueue.paused = !!d?.paused; saveGenQueue(); sendJson({ ok: true, paused: live.genQueue.paused }); });
        return;
    }
    return NEXT;
};
