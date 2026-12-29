// WebGLEngine/ai-bridge/idleTrainingWorker.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/idleTraining-selfcheck.mjs.
//
// ONE TRY OF A BACKGROUND TRAINING, in a process of its own at the lowest priority (brain/idleTraining.mjs attempt). ai-bridge/idleTrainingBridge.js starts it and sends { id, picks, against, n, share }; then "pause" and "go".
// It works in slices of about 20 ms (one learning step of a network may take longer) and rests between them so that it uses `share` of one processor core, sends { at } now and then and { done } or { failed } at the end, and ends if the bridge is gone.
"use strict";
import os from "node:os";
import { attempt } from "../brain/idleTraining.mjs";

if (process.send) {
    try { os.setPriority(os.constants.priority.PRIORITY_LOW); } catch { /* not allowed here: it still rests */ }
    let paused = false, wake = null; const rest = (ms) => new Promise((f) => setTimeout(f, ms));
    process.on("disconnect", () => process.exit(0));
    process.on("message", async (m) => {
        if (m === "pause") { paused = true; return; } if (m === "go") { paused = false; if (wake) wake(); return; }
        try {
            const it = attempt(m.id, m.picks, m.against, m.n); let told = 0;
            for (;;) {
                while (paused) await new Promise((f) => { wake = f; }); const from = performance.now(); let r; do r = it.next(); while (!r.done && performance.now() - from < 20);
                if (r.done) { process.send({ done: r.value }, () => process.exit(0)); return; }
                if (r.value - told >= 0.02) { told = r.value; process.send({ at: told }); } await rest(((performance.now() - from) * (1 - m.share)) / m.share);
            }
        } catch (e) { process.send({ failed: String((e && e.message) || e).slice(0, 200) }, () => process.exit(1)); }
    });
}
