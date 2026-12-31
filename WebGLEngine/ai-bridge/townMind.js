// WebGLEngine/ai-bridge/townMind.js -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- /town/mind: what the GPU brain on its pedestal in Avatar Town shows (world/townMind.mjs): the brain's last map made small, and whether it is at work.
//
// brain(): gpuBrainBridge.js's mailbox. A map is made small once, when it is new, and only when somebody asks; whoever has it already is told so. WHAT GOES OUT IS THE SMALL MAP AND NOTHING ELSE: not the name of the card or the computer, which the
// brain's own posts carry. Gate: tools/ship/townMind-selfcheck.mjs.
"use strict";
const path = require("node:path"), { pathToFileURL } = require("node:url"); let R = null; const rules = import(pathToFileURL(path.join(__dirname, "..", "world", "townMind.mjs")).href).then((m) => (R = m));
function createTownMind({ brain, alive = () => false, now = Date.now } = {}) {
    let was = null, stamp = null, full = 0, rev = 0, map = null, at = 0;
    return {
        async look({ rev: have } = {}) {
            await rules; const b = brain() || {}, f = b.field || null, s = b.stats || {}, t = now(), mark = f ? `${f.ts}|${s.lastFieldAt || 0}` : null;
            if (f !== was || mark !== stamp) { const first = was === null; was = f; stamp = mark; map = R.smaller(f); rev = Math.max(rev + 1, t); at = !f ? 0 : s.lastFieldAt && s.lastFieldAt !== full ? s.lastFieldAt : t; full = s.lastFieldAt || 0; if (first && f && Number.isFinite(f.ts)) at = Math.max(s.lastFieldAt || 0, Math.min(t, f.ts)); }   // one that only adds to the map (a brain with half the work) sets no time: then it is when it was seen
            const o = { ok: true, state: R.stateOf({ at, now: t, map: !!map, alive: !!alive() }), rev }; return Number.isFinite(have) && have === rev ? { ...o, same: true } : { ...o, map };
        },
    };
}
const heardMind = (j) => (R ? R.heardMind(j) : { ok: false, error: "just a moment" });
module.exports = { createTownMind, heardMind, ready: rules };
