// WebGLEngine/ai-bridge/curriculumWorker.mjs -- 2026-12-24 -- the thread ai-bridge/labRun.js starts for one curriculum run: { slow } in; { phase } after each census, then { done } or { error } out.
//
// The slow census walks the whole tree for minutes. In the bridge's own thread that computer answered nobody until it had finished, so no other computer could learn how far it was: the count
// was kept, and there was nobody to ask. The run itself is tools/roundhouse/curriculum.mjs, which cannot write anything; /curriculum/run in server.js still owns the marker the fleet reads.
import { parentPort, workerData } from "node:worker_threads";
import { propose } from "../tools/roundhouse/curriculum.mjs";
try { const r = await propose({ slow: workerData.slow === true, onPhase: (phase) => parentPort.postMessage({ phase }) }); parentPort.postMessage({ done: JSON.stringify(r) }); }
catch (e) { parentPort.postMessage({ error: String((e && e.message) || e) }); }
