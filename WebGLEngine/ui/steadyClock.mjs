// WebGLEngine/ui/steadyClock.mjs -- 2026-12-25 -- A CLOCK THAT GOES ON WHILE ITS PAGE IS OUT OF SIGHT. A browser slows a hidden page's timers to one a second, and after five minutes to one a minute; a worker's it
// leaves alone. In Avatar Town that is just when it matters: whoever shares a window on the big screen has that window before the town, and a page that says nothing for nine seconds is taken for gone
// (ai-bridge/routes/town.js). town-brain.html keeps its own time the same way. Where there is no worker the page's timers have to do. Gate: tools/ship/screenLink-selfcheck.mjs.
"use strict";
export function createSteadyClock({ Worker: W = globalThis.Worker } = {}) {
    const due = new Map(); let n = 0, w = null, u = ""; try { u = URL.createObjectURL(new Blob(["onmessage = (e) => setTimeout(() => postMessage(e.data[0]), e.data[1])"], { type: "text/javascript" })); w = new W(u); w.onmessage = (e) => { const f = due.get(e.data); if (f) { due.delete(e.data); f(); } }; } catch (e) { w = null; }
    const after = (ms, f) => { const id = ++n; if (w) { due.set(id, f); w.postMessage([id, ms]); return () => due.delete(id); } const t = setTimeout(() => { due.delete(id); f(); }, ms); due.set(id, t); return () => { clearTimeout(t); due.delete(id); }; };
    return { /** Calls f in ms; gives what calls it off. */ after, pause: (ms) => new Promise((done) => after(ms, done)), get steady() { return !!w; }, stop() { if (w) w.terminate(); else for (const t of due.values()) clearTimeout(t); due.clear(); if (u) URL.revokeObjectURL(u); w = null; u = ""; } };
}
