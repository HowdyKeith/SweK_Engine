// WebGLEngine/world/treeAhead.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/treeAhead-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 23 (committed at df77f2c42, before this file existed).
//
// THE SWAYING TREE, WORKED OUT AHEAD OF TIME IN A THREAD OF ITS OWN. How the wind has bent it (world/swayTree.mjs) and the shade it lays (world/treeShade.mjs) hang on nothing but the wind, the sun and the time, so the page can ask for the next steps' while
// it does something else. The thread runs the same functions, so the words are the same. What nobody asked for in time is worked out on the spot. world/treeAheadWorker.mjs is the thread's own end. No node import, no DOM.
"use strict";
import { poseTree, PART } from "./swayTree.mjs";
import { layShade } from "./treeShade.mjs";

/** The tree in the wind `blow` (swayTree's windOn) at time t: { parts, map (layShade's, or null without `sunDir`), got (the share of the sun each part gets, or null) }. `back`: { parts, words, got } to use again. */
export function treeNow(blow, t, sunDir = null, back = {}) {
    const parts = poseTree(blow, t, back.parts || null), n = parts.length / PART, got = sunDir ? (back.got && back.got.length === n ? back.got : new Float32Array(n)) : null; return { parts, map: sunDir ? layShade(parts, sunDir, back.words || null, got) : null, got };
}
/** The thread's side: a function that takes what createTreeAhead posts and gives { answer, move (the buffers to hand over) }, or null for a new tree. */
export function treeThread() {
    let blow = null, id = -1; const idle = []; return (q) => {
        if (q.blow) { blow = q.blow; id = q.id; idle.length = 0; return null; } if (q.back) idle.push(q.back); if (q.id !== id) return null;   // a tree that is gone
        const back = idle.pop() || {}, x = treeNow(blow, q.t, q.sunDir, back), move = [x.parts.buffer]; if (x.map) move.push(x.map.words.buffer, x.got.buffer); return { answer: { id, t: q.t, sunDir: q.sunDir, ...x }, move };
    };
}
/**
 * createTreeAhead(worker) -> { get(blow, times, sunDir), close(), counts }. get gives treeNow's answer for times[0], or a promise of it when it is on its way, and has the later times worked out meanwhile. An answer's words are good until the next get. `worker`: { postMessage(message, buffers), onmessage, onerror, terminate() };
 * without one, or once it has failed, everything is worked out on the spot. counts: { ahead, here }: how many came from the thread and how many did not.
 */
export function createTreeAhead(worker = null) {
    let blow = null, id = 0, last = null, spare = null; const asked = new Map(), counts = { ahead: 0, here: 0 }, key = (t, d) => `${t} ${d ? d.join() : ""}`, wordsOf = (x) => ({ parts: x.parts, words: x.map && x.map.words, got: x.got });
    const fail = () => { worker = null; for (const a of asked.values()) if (a.tell) a.tell(treeNow(a.blow, a.t, a.sunDir)); asked.clear(); };
    if (worker) { worker.onerror = fail; worker.onmessageerror = fail; worker.onmessage = ({ data }) => { if (data.error) { fail(); return; } const a = data.id === id && asked.get(key(data.t, data.sunDir)); if (!a) return; a.answer = data; if (a.tell) a.tell(data); }; }
    const post = (m) => { try { const b = m.back; worker.postMessage(m, b ? [b.parts, b.words, b.got].filter(Boolean).map((w) => w.buffer) : []); return true; } catch (e) { fail(); return false; } };
    return { counts, close() { if (worker && worker.terminate) worker.terminate(); fail(); }, get(now, times, sunDir = null) {
        const [t] = times; if (last) { spare = wordsOf(last); last = null; } if (now !== blow) { blow = now; asked.clear(); id++; if (worker) post({ blow, id }); } const mine = asked.get(key(t, sunDir)); asked.delete(key(t, sunDir)); for (const [k, a] of asked) if (a.t < t) asked.delete(k);
        if (worker) for (const s of times.slice(1)) if (!asked.has(key(s, sunDir))) { const back = spare; spare = null; asked.set(key(s, sunDir), { blow, t: s, sunDir }); if (!post({ id, t: s, sunDir, back })) break; }
        if (mine && mine.answer) { counts.ahead++; return (last = mine.answer); } if (mine && worker) { counts.ahead++; return new Promise((tell) => { asked.set(key(t, sunDir), mine); mine.tell = (x) => { asked.delete(key(t, sunDir)); tell((last = x)); }; }); }
        counts.here++; const back = spare || {}; spare = null; return (last = treeNow(blow, t, sunDir, back));
    } };
}
