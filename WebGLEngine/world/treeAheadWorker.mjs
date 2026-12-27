// WebGLEngine/world/treeAheadWorker.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/treeAhead-selfcheck.mjs.
//
// The thread's end of world/treeAhead.mjs: it answers each question with the tree at that time and hands the words over without copying them. A question that throws is answered with { error }, and the page then works everything out by itself.
"use strict";
import { treeThread } from "./treeAhead.mjs";

const take = treeThread(); addEventListener("message", (e) => { try { const r = take(e.data); if (r) postMessage(r.answer, r.move); } catch (err) { postMessage({ error: String((err && err.message) || err).slice(0, 200) }); } });
