// WebGLEngine/ui/plantGrower.mjs -- 2026-12-31 -- asks ui/plantWorker.mjs for plants, and remembers the last few. grower.grow(recipe) -> Promise of what world/plantForge.mjs's forge gives.
"use strict";
export function createGrower({ options = {}, keep = 24, make = () => new Worker(new URL("./plantWorker.mjs", import.meta.url), { type: "module" }) } = {}) {
    let worker = null, id = 0; const waits = new Map(), had = new Map();
    const start = () => { worker = make(); worker.onmessage = ({ data }) => { const w = waits.get(data.id); if (!w) return; waits.delete(data.id); if (data.plant) w.done(data.plant); else w.fail(new Error(data.error)); }; worker.onerror = (e) => { for (const w of waits.values()) w.fail(new Error(e.message || "the plants' worker could not start")); waits.clear(); worker = null; }; };
    return {
        grow(recipe) { if (had.has(recipe)) return had.get(recipe); if (!worker) start(); const p = new Promise((done, fail) => { waits.set(++id, { done, fail }); worker.postMessage({ id, recipe, options }); }); had.set(recipe, p); p.catch(() => had.delete(recipe)); if (had.size > keep) had.delete(had.keys().next().value); return p; },
        stop() { if (worker) worker.terminate(); worker = null; for (const w of waits.values()) w.fail(new Error("stopped")); waits.clear(); had.clear(); },
    };
}
