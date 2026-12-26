// WebGLEngine/ui/labWorker.mjs -- 2026-12-24 -- RUNS AN EXPERIMENT FOR THE LAB'S YARD IN AVATAR TOWN (world/labYard.mjs), in a thread of its own so that the heavy ones do not slow the walking.
//
// One worker, one experiment at a time. In: { do: "start", run, id, set } | { do: "set", name, value } | { do: "again" } | { do: "folk", bodies } | { do: "rest", on }. Out: { run, points, look?,
// things, status, params, steps } sixty times a second for a small one and fifteen for a big one, or { run, error }. The points' buffer is given away, not copied. Imports are relative, because a page's
// import map does not reach a worker. A page nobody is looking at slows its own timers but not a worker's, so an experiment goes on for the friends who are watching it.
"use strict";
import { SCENES } from "../physics/labBench.mjs";
import { createRun } from "../world/labYard.mjs";

let run = null, name = "", bodies = [], resting = false, last = performance.now(), sent = 0, told = 0, look = null, status = "";
const tell = (now, more = {}) => {
    const points = run.points(), l = run.look(), out = { run: name, points, things: run.things(), params: { ...run.params }, steps: run.steps, hits: run.hits, status, ...more }; if (l !== look) { look = l; out.look = l; }
    if (now - told > 220 || more.fresh) { told = now; out.status = status = run.status(); } sent = now; postMessage(out, [points.buffer]);
};
onmessage = ({ data: d }) => {
    try {
        if (d.do === "start") { name = d.run; look = null; status = ""; run = createRun(SCENES, d.id, d.set); last = performance.now(); if (!run) { postMessage({ run: name, error: "there is no experiment called " + d.id }); return; } tell(last, { fresh: true }); }
        else if (d.do === "set" && run) run.set(d.name, d.value); else if (d.do === "again" && run) run.again(); else if (d.do === "folk") bodies = d.bodies || []; else if (d.do === "rest") { resting = !!d.on; last = performance.now(); }
    } catch (e) { run = null; postMessage({ run: name, error: String((e && e.message) || e) }); }
};
setInterval(() => {
    if (!run || resting) return; const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now; run.step(dt, bodies, 24, () => performance.now());
    if (now - sent >= (run.count() > 700 ? 64 : 15)) tell(now);
}, 16);
