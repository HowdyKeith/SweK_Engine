// WebGLEngine/ai-bridge/townMind.js -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- /town/mind: what the GPU brain on its pedestal in Avatar Town shows (world/townMind.mjs): the brain's last map made small, and whether it is at work.
//
// brain(): gpuBrainBridge.js's mailbox. A map is made small once, when it is new, and only when somebody asks; whoever has it already is told so. WHAT GOES OUT IS THE SMALL MAP AND NOTHING ELSE: not the name of the card or the computer, which the
// brain's own posts carry. Gate: tools/ship/townMind-selfcheck.mjs.
// 2026-12-31 -- and the town itself for the brain to map (world/townGround.mjs): ask() puts it where a game puts its world, and only when no game has done so for QUIET ms. Of a map of the town the ways go out too, for the robots. Gate: tools/ship/townGround-selfcheck.mjs.
"use strict";
const path = require("node:path"), { pathToFileURL } = require("node:url"); let R = null, G = null; const file = (n) => import(pathToFileURL(path.join(__dirname, "..", "world", n)).href), rules = Promise.all([file("townMind.mjs"), file("townGround.mjs")]).then(([m, g]) => { G = g; R = m; });
const QUIET = 15000;
function createTownMind({ brain, alive = () => false, now = Date.now } = {}) {
    let mine = null, ways = null, was = null, stamp = null, full = 0, rev = 0, map = null, at = 0;
    return {
        async look({ rev: have } = {}) {
            await rules; const b = brain() || {}, f = b.field || null, s = b.stats || {}, t = now(), mark = f ? `${f.ts}|${s.lastFieldAt || 0}` : null;
            if (f !== was || mark !== stamp) { const first = was === null; was = f; stamp = mark; map = R.smaller(f); ways = G.pack(G.waysOf(f)); rev = Math.max(rev + 1, t); at = !f ? 0 : s.lastFieldAt && s.lastFieldAt !== full ? s.lastFieldAt : t; full = s.lastFieldAt || 0; if (first && f && Number.isFinite(f.ts)) at = Math.max(s.lastFieldAt || 0, Math.min(t, f.ts)); }   // one that only adds to the map (a brain with half the work) sets no time: then it is when it was seen
            const o = { ok: true, state: R.stateOf({ at, now: t, map: !!map, alive: !!alive() }), rev }; return Number.isFinite(have) && have === rev ? { ...o, same: true } : { ...o, map, ...(ways ? { ground: ways } : {}) };
        },
        /** The owner's page: the town as it stands, and where the robots are to go. */
        async ask(d) {
            await rules; const a = G.heardAsk(d), b = brain(), t = now(); if (!a) return [{ ok: false, error: "that is no map of the town" }, 400]; if (!b) return [{ ok: false, error: "there is no brain here" }, 503];
            if (b.snapshot && b.snapshot !== mine && t - ((b.stats && b.stats.lastSnapAt) || 0) < QUIET) return [{ ok: true, taken: false, why: "game" }, 200];
            mine = G.snapshotOf(a, Math.max(t, mine ? mine.ts + 1 : 0)); b.snapshot = mine; /* not lastSnapAt: that is when a game last spoke, and server.html tells by it whether one does */ return [{ ok: true, taken: true }, 200];
        },
    };
}
const heardMind = (j) => (R ? R.heardMind(j) : { ok: false, error: "just a moment" });
module.exports = { createTownMind, heardMind, ready: rules };
