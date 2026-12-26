// WebGLEngine/ai-bridge/labRun.js -- 2026-12-24 -- THE PHYSICS LAB'S AI TESTS, RUN BESIDE THE BRIDGE AND NOT IN IT.
//
// fingerprintBridge.js's /roundhouse/lab-scene-run used to run its proposers in the bridge's own thread. Most take under a second; the cloth scene's three take minutes each, and for as long as
// one of them ran the bridge answered nobody: friends in Avatar Town stood still and a guest's brain lost its town. The work is the same, in a thread of its own (labRunWorker.mjs) that is
// started for each run and gone when it ends. One at a time, in the order they were asked for; the same question asked again while it is waiting or running gets the same answer and is not run
// twice. The thread is given the environment as it stands when it starts, so SWEK_NEDO_CLOTH_STEPS and SWEK_LAB_REPLAY_DIR mean what they did. Nothing here can apply a value: the thread
// reports what a proposer found, and fingerprintBridge.js says why no more than that. What was run last, and what is running, is what the board in the town's lab yard shows (state()).
// Gate: tools/ship/townLab-selfcheck.mjs; the route itself: ai-bridge/tools/lab-scene-run-selfcheck.mjs.
"use strict";
const path = require("path"), { Worker } = require("worker_threads");

const WAITING = 6, asked = new Map(); let tail = Promise.resolve(), waiting = 0, running = null, last = null;

/** One piece of work in a thread of its own. take(message) returns true once it has answered; the thread's own error, or its end without an answer, is the refusal. */
function thread(file, workerData, take) {
    return new Promise((yes, no) => {
        let said = false; const w = new Worker(path.join(__dirname, file), { workerData });
        w.on("message", (m) => { if (m && m.error) { said = true; no(new Error(m.error)); } else if (take(m || {}, yes)) said = true; });
        w.on("error", (e) => { said = true; no(e); }); w.on("exit", (code) => { if (!said) no(new Error("the test stopped before it answered (code " + code + ")")); });
    });
}
/** One run of the lab's own tests. Resolves to what labRunWorker.mjs answers for these proposers. */
const once = (scene, ids, onDone) => thread("labRunWorker.mjs", { scene, ids }, (m, yes) => { if (!m.runs) { onDone(m.done || 0); return false; } yes(JSON.parse(m.runs)); return true; });
/** The curriculum (tools/roundhouse/curriculum.mjs), whose slow census takes minutes. onPhase as propose() has it: called after each census. */
const curriculum = (slow, onPhase) => thread("curriculumWorker.mjs", { slow: !!slow }, (m, yes) => { if (m.phase) { onPhase(m.phase); return false; } if (!m.done) return false; yes(JSON.parse(m.done)); return true; });
/** What the board wants to know of a run, without where on this computer anything was stored. */
const brief = (r) => ({ id: r.id, knobs: r.knobs, tried: r.tried, adjudicated: r.adjudicated, greedy: r.greedy, greedyPass: !!(r.greedyVerdict && r.greedyVerdict.pass), why: String((r.greedyVerdict && r.greedyVerdict.evidence && r.greedyVerdict.evidence.reason) || (r.greedyVerdict && r.greedyVerdict.reason) || "").slice(0, 400), accepted: r.accepted === undefined ? null : r.accepted, law: String((r.acceptedVerdict && r.acceptedVerdict.evidence && r.acceptedVerdict.evidence.law) || "").slice(0, 300), scored: (r.scored || []).slice(0, 12).map((s) => ({ candidate: s.candidate, pass: s.pass })) });

/** Runs these proposers for a scene, after whatever is already waiting. Refuses when too much is. */
function run(scene, sheet, ids) {
    const key = scene + "/" + ids.join(); if (asked.has(key)) return asked.get(key); if (waiting >= WAITING) return Promise.reject(Object.assign(new Error("the lab's AI has " + waiting + " tests to do already; ask again when one of them is done"), { busy: true }));
    waiting++; const mine = tail.then(async () => {
        waiting--; const from = Date.now(); running = { scene, sheet, from, done: 0, of: ids.length }; try { const runs = await once(scene, ids, (n) => { if (running) running.done = n; }); last = { scene, sheet, at: Date.now(), ms: Date.now() - from, runs: runs.map(brief) }; return runs; }
        catch (e) { last = { scene, sheet, at: Date.now(), ms: Date.now() - from, runs: [], error: String((e && e.message) || e).slice(0, 300) }; throw e; } finally { running = null; asked.delete(key); }
    }); asked.set(key, mine); tail = mine.catch(() => {}); return mine;
}
/** { running: { scene, sheet, ms } | null, waiting, last: { scene, sheet, ago, ms, runs, error? } | null } */
const state = (now = Date.now()) => ({ running: running && { scene: running.scene, sheet: running.sheet, ms: now - running.from }, waiting, last: last && (({ at, ...more }) => ({ ...more, ago: now - at }))(last) });
/** The run as tools/roundhouse/activity.mjs reads one, for the computers that ask this one what it is doing (/fabric/whoami). null when nothing is running. */
const doing = () => running && { device: "lab AI: " + running.scene, unit: "test", round: running.done, maxRounds: running.of, startedAt: running.from };
module.exports = { run, state, doing, curriculum, WAITING };
