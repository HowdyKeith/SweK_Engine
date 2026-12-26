// WebGLEngine/ai-bridge/labRunWorker.mjs -- 2026-12-24 -- the thread ai-bridge/labRun.js starts for one run of the Physics Lab's AI tests: { scene, ids } in; { done } before each, then { runs } or { error } out.
//
// The body of the loop is what fingerprintBridge.js's /roundhouse/lab-scene-run ran in the bridge's own thread, moved here as it was with its notes. IT REPORTS AND IT NEVER SETS ANYTHING:
// proposers.mjs has exactly one function that can set a knob, and it is not imported here. The answer goes back as text because evidence may hold anything a proposer cares to put in it.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parentPort, workerData } from "node:worker_threads";
import * as P from "../physics/proposers.mjs";
import * as K from "../physics/knobRegistry.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), { scene, ids } = workerData;
try {
    P.resetRegistry(); K.registerAll(); K.registerSlow();
    const runs = [];
    for (const id of ids) {
        parentPort.postMessage({ done: runs.length });
        const p = P.getProposer(id); if (!p) throw new Error("the lab has no test called " + id);
        // v4527 -- a proposer whose adjudicator needs a wasm (the race's box3d) declares ready(); awaited
        // here, once, so the synchronous adjudicate() below never refuses for want of it.
        if (typeof p.ready === "function") await p.ready();
        const t0 = Date.now();
        const r = P.runProposer(id);
        // v4527 -- THE ACCEPTED RESULT IS STORED AS THE THING THAT WAS ACCEPTED. A proposer that supplies
        // replay(candidate) gets its record written beside the lab's other state (or wherever
        // SWEK_LAB_REPLAY_DIR points, which is how the gate keeps the tree clean), and the route
        // reports where and what -- the fingerprint the page can hold a playback to. Still nothing
        // is APPLIED: a stored log is a record, not a knob value.
        let replay = null;
        if (typeof p.replay === "function" && r.accepted !== null) {
            try {
                const rec = p.replay(r.accepted);
                const dir = process.env.SWEK_LAB_REPLAY_DIR || path.join(HERE, "..", "tools", "roundhouse", "lab-replays");
                fs.mkdirSync(dir, { recursive: true });
                const file = path.join(dir, scene + ".json"), text = JSON.stringify(rec);
                fs.writeFileSync(file, text);
                replay = { stored: file, bytes: text.length, fingerprint: rec.fingerprint, ticks: rec.ticks, seed: rec.seed, seconds: rec.seconds, knob: rec.knob };
            } catch (e) { replay = { error: String((e && e.message) || e) }; }
        }
        runs.push({
            replay,
            id, tier: r.tier, knobs: p.knobs, notes: p.notes, ms: Date.now() - t0,
            tried: r.tried, adjudicated: r.adjudicated,
            greedy: r.best, greedyScore: r.bestScore, greedyVerdict: r.verdict,
            accepted: r.accepted, acceptedScore: r.acceptedScore, acceptedRank: r.acceptedRank,
            acceptedVerdict: r.acceptedVerdict,
            scored: r.scored.map((s) => ({ candidate: s.candidate, score: s.score,
                                           pass: s.verdict ? s.verdict.pass : null })),
        });
    }
    parentPort.postMessage({ runs: JSON.stringify(runs) });
} catch (e) { parentPort.postMessage({ error: String((e && e.message) || e) }); }
